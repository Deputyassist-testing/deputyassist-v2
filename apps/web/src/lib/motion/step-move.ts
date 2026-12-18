/*
 * Left nav step easing (Figma "Interaction · Left nav step easing
 * (30 Nov 2026)", section "DA components · Left nav", Local assets page).
 *
 * When the user picks a step in the left nav (a Done step, or "Pick up where
 * you left off"):
 * - the purple Current circle slides along the line from the old step to the
 *   new one (up for an earlier step, down for a later one), 320ms, standard
 *   easing. It shows the new step's number the whole way, so the number is
 *   never missing (fix, 30 Nov: the number used to fade in after landing).
 * - the new step's sub-steps open (height from 0, 280ms), then ease in one
 *   by one: each fades in and rises 4px, 160ms, 40ms apart, starting 80ms in.
 *   The old step's sub-steps close (height, 240ms).
 *
 * When the user picks another sub-step in the same step (a Done sub-step, or
 * "Pick up where you left off"), the "You are here" dashed marker slides up
 * or down the sub-step list to it (240ms, standard easing). The new
 * sub-step's status ("You are here") fades in when the marker lands.
 * - if the nav switched between expanded and collapsed, or the old circle was
 *   off screen, the new circle fades and scales in instead (200ms).
 * - reduced motion: nothing moves.
 *
 * Each screen renders its own shell, so the left nav remounts on every
 * navigation. Where the circle was is kept in module state, which survives
 * client-side navigation (same pattern as swipe.ts and chat-stack.ts). It is
 * recorded when a left-nav link is clicked, so moving on through the chat
 * (Continue) does not trigger the motion.
 */

import { prefersReducedMotion } from "./swipe";

export const STEP_MOVE_MS = 320;
export const SUBSTEPS_OPEN_MS = 280;
export const SUBSTEPS_CLOSE_MS = 240;
export const ARRIVE_MS = 200;
/** Sub-steps ease in one by one when a step opens. */
export const SUBSTEP_IN_MS = 160;
export const SUBSTEP_IN_FIRST_DELAY_MS = 80;
export const SUBSTEP_IN_GAP_MS = 40;
export const SUBSTEP_IN_RISE_PX = 4;
/** "You are here" marker sliding between sub-steps of one step. */
export const SUBSTEP_MOVE_MS = 240;
export const SUBSTEP_STATUS_FADE_MS = 120;

/** Same curves as globals.css --ease-standard / --ease-enter. */
const EASE_STANDARD = "cubic-bezier(0.2, 0, 0, 1)";
const EASE_ENTER = "cubic-bezier(0, 0, 0.2, 1)";
const standard = cubicBezier(0.2, 0, 0, 1);

/** A click older than this (e.g. a long read of the leaving modal) is ignored. */
const CLICK_WINDOW_MS = 30_000;
/** Give up waiting for the new circle (SGDS parts load client-side). */
const WAIT_MS = 1_000;

type Snapshot = {
	step: number;
	collapsed: boolean;
	top: number;
	left: number;
	frameHeight: number;
	/** Height of the old step's text column, sub-steps included. */
	bodyHeight: number;
	/** The "You are here" sub-step marker, if a sub-step was current. */
	sub: { key: string; top: number; left: number } | null;
};

let last: Snapshot | null = null;
let clickedAt = 0;

const markerSelector = '[data-step-marker][data-state="current"]';
const subMarkerSelector = '[data-substep-marker][data-state="current"]';

/** Start delay of the nth sub-step easing in (0-based). */
export function substepInDelay(index: number) {
	return SUBSTEP_IN_FIRST_DELAY_MS + index * SUBSTEP_IN_GAP_MS;
}

/**
 * Sub-steps ease in one by one: fade in and rise a little. They outlast the
 * circle move, so they clear themselves when done rather than being cancelled
 * with the rest of the motion.
 */
function staggerIn(list: Element) {
	Array.from(list.children).forEach((item, index) => {
		const a = item.animate(
			[
				{ opacity: 0, transform: `translateY(${SUBSTEP_IN_RISE_PX}px)` },
				{ opacity: 1, transform: "translateY(0)" },
			],
			{
				duration: SUBSTEP_IN_MS,
				delay: substepInDelay(index),
				easing: EASE_ENTER,
				fill: "both",
			},
		);
		a.onfinish = () => a.cancel();
	});
}

function relativeRect(frame: HTMLElement, el: Element) {
	const f = frame.getBoundingClientRect();
	const r = el.getBoundingClientRect();
	return { top: r.top - f.top, left: r.left - f.left, frame: f };
}

/** Called when a left-nav link is clicked: remember where the circle is. */
export function markStepNavClick(frame: HTMLElement, collapsed: boolean) {
	const marker = frame.querySelector<HTMLElement>(markerSelector);
	if (!marker) {
		last = null;
		clickedAt = 0;
		return;
	}
	const step = Number(marker.dataset.stepMarker);
	const { top, left, frame: f } = relativeRect(frame, marker);
	const body = frame.querySelector<HTMLElement>(`[data-step-body="${step}"]`);
	const subMarker = frame.querySelector<HTMLElement>(subMarkerSelector);
	let sub: Snapshot["sub"] = null;
	if (subMarker && subMarker.getBoundingClientRect().width > 0) {
		const r = relativeRect(frame, subMarker);
		sub = {
			key: subMarker.dataset.substepMarker ?? "",
			top: r.top,
			left: r.left,
		};
	}
	last = {
		step,
		collapsed,
		top,
		left,
		frameHeight: f.height,
		bodyHeight: body?.offsetHeight ?? 0,
		sub,
	};
	clickedAt = Date.now();
}

/**
 * Run on mount of the left nav. Returns a cleanup that stops the motion.
 * `frame` is the .da-left-nav element (position: relative).
 */
export function runStepMove(
	frame: HTMLElement,
	currentStep: number,
	collapsed: boolean,
): () => void {
	const snap = last;
	// The click this run belongs to. Clean-up only clears that click, never a
	// newer one (leaving a page that just played the motion used to wipe the
	// next click, so a second move in a row did not play).
	const myClick = clickedAt;
	const fresh = clickedAt > 0 && Date.now() - clickedAt < CLICK_WINDOW_MS;
	if (!snap || !fresh || prefersReducedMotion()) {
		if (snap?.step === currentStep) clickedAt = 0;
		return () => {};
	}
	if (snap.step === currentStep) {
		return runSubStepMove(frame, snap, collapsed, myClick);
	}

	// Hide the new circle and the new sub-steps until the motion starts.
	frame.dataset.stepMove = "pending";
	const startedAt = performance.now();
	const anims: Animation[] = [];
	let overlay: HTMLElement | null = null;
	let raf = 0;
	let done = false;

	const finish = () => {
		if (done) return;
		done = true;
		cancelAnimationFrame(raf);
		overlay?.remove();
		delete frame.dataset.stepMove;
		// Back to the normal CSS state (sub-steps open, old step at its height).
		for (const a of anims) a.cancel();
	};

	const arrive = (marker: HTMLElement) => {
		if (clickedAt === myClick) clickedAt = 0;
		finish();
		marker.animate(
			[
				{ opacity: 0, transform: "scale(0.8)" },
				{ opacity: 1, transform: "scale(1)" },
			],
			{ duration: ARRIVE_MS, easing: EASE_ENTER },
		);
		const list = frame.querySelector(
			`[data-substeps-for="${currentStep}"]`,
		)?.firstElementChild;
		if (list) staggerIn(list);
	};

	const start = (marker: HTMLElement) => {
		const offScreen = snap.top < -32 || snap.top > snap.frameHeight;
		if (snap.collapsed !== collapsed || offScreen) {
			arrive(marker);
			return;
		}

		// New step's sub-steps open.
		const opening = frame.querySelector<HTMLElement>(
			`[data-substeps-for="${currentStep}"]`,
		);
		if (opening) {
			anims.push(
				opening.animate(
					[{ height: "0px" }, { height: `${opening.scrollHeight}px` }],
					{
						duration: SUBSTEPS_OPEN_MS,
						easing: EASE_STANDARD,
						fill: "forwards",
					},
				),
			);
			const list = opening.firstElementChild;
			if (list) staggerIn(list);
		}

		// Old step's sub-steps close: its column shrinks from its old height.
		const closing = frame.querySelector<HTMLElement>(
			`[data-step-body="${snap.step}"]`,
		);
		if (closing && snap.bodyHeight > closing.offsetHeight + 1) {
			anims.push(
				closing.animate(
					[
						{ height: `${snap.bodyHeight}px` },
						{ height: `${closing.offsetHeight}px` },
					],
					{ duration: SUBSTEPS_CLOSE_MS, easing: EASE_STANDARD, fill: "both" },
				),
			);
		}

		overlay = document.createElement("span");
		overlay.className = "da-step-move-circle";
		overlay.setAttribute("aria-hidden", "true");
		// Carry the new step's number the whole way, so it is never missing.
		overlay.textContent = String(currentStep);
		frame.appendChild(overlay);

		const t0 = performance.now();
		const tick = (now: number) => {
			// Follow the new circle live: sub-steps opening or closing above it
			// move it while the circle travels.
			const to = relativeRect(frame, marker);
			const p = Math.min(1, (now - t0) / STEP_MOVE_MS);
			const e = standard(p);
			const x = snap.left + (to.left - snap.left) * e;
			const y = snap.top + (to.top - snap.top) * e;
			if (overlay) overlay.style.transform = `translate(${x}px, ${y}px)`;
			if (p < 1) {
				raf = requestAnimationFrame(tick);
			} else {
				if (clickedAt === myClick) clickedAt = 0;
				finish();
			}
		};
		tick(t0);
	};

	// Wait for the new circle to be on screen (the SGDS accordion that holds it
	// loads client-side). requestAnimationFrame runs before paint, so the user
	// never sees the end state first.
	const wait = () => {
		if (done) return;
		const marker = frame.querySelector<HTMLElement>(markerSelector);
		if (marker && marker.getBoundingClientRect().width > 0) {
			start(marker);
		} else if (performance.now() - startedAt > WAIT_MS) {
			if (clickedAt === myClick) clickedAt = 0;
			finish();
		} else {
			raf = requestAnimationFrame(wait);
		}
	};
	wait();

	return () => {
		// React strict mode (dev) unmounts and remounts at once: keep the click
		// so the second mount can play it. A real navigation away ends it.
		if (performance.now() - startedAt > 50 && clickedAt === myClick) {
			if (clickedAt === myClick) clickedAt = 0;
		}
		finish();
	};
}

/**
 * Same step, another sub-step: the "You are here" dashed marker slides from
 * the sub-step the user left to the one they picked (up or down the list).
 * The old sub-step shows its own state at once; the new sub-step's status
 * fades in when the marker lands.
 */
function runSubStepMove(
	frame: HTMLElement,
	snap: Snapshot,
	collapsed: boolean,
	myClick: number,
): () => void {
	const from = snap.sub;
	if (!from || snap.collapsed !== collapsed) {
		clickedAt = 0;
		return () => {};
	}
	const clearClick = () => {
		if (clickedAt === myClick) clickedAt = 0;
	};

	frame.dataset.substepMove = "pending";
	const startedAt = performance.now();
	let overlay: HTMLElement | null = null;
	let raf = 0;
	let done = false;

	const finish = () => {
		if (done) return;
		done = true;
		cancelAnimationFrame(raf);
		overlay?.remove();
		delete frame.dataset.substepMove;
	};

	const start = (marker: HTMLElement) => {
		const offScreen = from.top < -32 || from.top > frame.offsetHeight;
		if (marker.dataset.substepMarker === from.key || offScreen) {
			clearClick();
			finish();
			return;
		}
		// A copy of the new marker travels; the real one stays hidden until it
		// lands.
		const copy = marker.cloneNode(true) as HTMLElement;
		copy.removeAttribute("data-substep-marker");
		copy.removeAttribute("data-state");
		copy.className = "da-substep-move-marker";
		frame.appendChild(copy);
		overlay = copy;

		const status = marker
			.closest("[data-substep]")
			?.querySelector<HTMLElement>("[data-substep-status]");

		const t0 = performance.now();
		const tick = (now: number) => {
			const to = relativeRect(frame, marker);
			const p = Math.min(1, (now - t0) / SUBSTEP_MOVE_MS);
			const e = standard(p);
			const x = from.left + (to.left - from.left) * e;
			const y = from.top + (to.top - from.top) * e;
			copy.style.transform = `translate(${x}px, ${y}px)`;
			if (p < 1) {
				raf = requestAnimationFrame(tick);
			} else {
				clearClick();
				finish();
				status?.animate([{ opacity: 0 }, { opacity: 1 }], {
					duration: SUBSTEP_STATUS_FADE_MS,
					easing: EASE_ENTER,
				});
			}
		};
		tick(t0);
	};

	const wait = () => {
		if (done) return;
		const marker = frame.querySelector<HTMLElement>(subMarkerSelector);
		if (marker && marker.getBoundingClientRect().width > 0) {
			start(marker);
		} else if (performance.now() - startedAt > WAIT_MS) {
			clearClick();
			finish();
		} else {
			raf = requestAnimationFrame(wait);
		}
	};
	wait();

	return () => {
		// React strict mode (dev) remounts at once: keep the click so the second
		// mount can play it. A real navigation away ends it.
		if (performance.now() - startedAt > 50) clearClick();
		finish();
	};
}

/** Solver for a CSS cubic-bezier(x1, y1, x2, y2) timing curve. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
	const cx = 3 * x1;
	const bx = 3 * (x2 - x1) - cx;
	const ax = 1 - cx - bx;
	const cy = 3 * y1;
	const by = 3 * (y2 - y1) - cy;
	const ay = 1 - cy - by;
	const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t;
	const sampleY = (t: number) => ((ay * t + by) * t + cy) * t;
	const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
	return (x: number) => {
		if (x <= 0) return 0;
		if (x >= 1) return 1;
		let t = x;
		for (let i = 0; i < 8; i++) {
			const err = sampleX(t) - x;
			const d = slopeX(t);
			if (Math.abs(err) < 1e-5) break;
			if (Math.abs(d) < 1e-6) break;
			t -= err / d;
		}
		// Fall back to bisection if Newton's method wandered off.
		if (t < 0 || t > 1 || Math.abs(sampleX(t) - x) > 1e-3) {
			let lo = 0;
			let hi = 1;
			t = x;
			for (let i = 0; i < 30; i++) {
				const v = sampleX(t);
				if (Math.abs(v - x) < 1e-5) break;
				if (v < x) lo = t;
				else hi = t;
				t = (lo + hi) / 2;
			}
		}
		return sampleY(t);
	};
}

export const __test = { cubicBezier, substepInDelay };
