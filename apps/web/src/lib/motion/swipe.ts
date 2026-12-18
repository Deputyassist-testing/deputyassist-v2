"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

/*
 * Card swipe between questions, ported from the Lovable build
 * (src/hooks/useChatSequence.ts → swipeOut / takeEnter, styles.css
 * "Stepper cards: swipe between cards").
 *
 * - Continue: the card slides 32px left and fades out (120ms, ease-exit),
 *   then the next card slides in from the right (200ms, ease-enter).
 * - Back: the same, mirrored.
 * - Reduced motion: no movement, the page just changes.
 *
 * The card is the shell's [data-card] wrapper. The direction for the next
 * card is kept in module state, which survives client-side navigation
 * (router.push), so the next page knows which side to enter from.
 */

export type SwipeDirection = "forward" | "back";

const SWIPE_OUT_MS = 120;

let nextEnter = "";
let swiping = false;

export function prefersReducedMotion(): boolean {
	return (
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

/** The class the next card should enter with (empty if none). */
export function peekEnterClass(): string {
	return nextEnter;
}

export function clearEnterClass(): void {
	nextEnter = "";
}

/**
 * Swipe the card that holds `from` out, then run `fn` (the navigation).
 * Extra clicks while a swipe is running are ignored.
 */
export function swipeOut(
	from: Element | null,
	direction: SwipeDirection,
	fn: () => void,
): void {
	if (swiping) return;
	const reduce = prefersReducedMotion();
	nextEnter = reduce
		? ""
		: direction === "forward"
			? "da-swipe-in-r"
			: "da-swipe-in-l";
	// Safari does not focus a button on click, so fall back to the page's card.
	const card =
		from?.closest<HTMLElement>("[data-card]") ??
		document.querySelector<HTMLElement>("[data-card]");
	if (!card || reduce) {
		fn();
		return;
	}
	swiping = true;
	// Hold the slot height so the composer below does not jump while the old
	// card is gone and the next page is loading.
	card.style.minHeight = `${card.offsetHeight}px`;
	card.inert = true;
	card.setAttribute("aria-hidden", "true");
	card.classList.remove("da-swipe-in-l", "da-swipe-in-r");
	card.classList.add(
		direction === "forward" ? "da-swipe-out-l" : "da-swipe-out-r",
	);
	window.setTimeout(() => {
		swiping = false;
		fn();
	}, SWIPE_OUT_MS);
}

/**
 * Navigation with the swipe. Call `forward(href)` from Continue (or any
 * button that moves on) and `back(href)` from Back. The card is found from
 * the button that has focus, i.e. the one just pressed.
 */
export function useSwipeNavigation() {
	const router = useRouter();
	const go = useCallback(
		(href: string, direction: SwipeDirection) => {
			const from =
				typeof document !== "undefined" ? document.activeElement : null;
			swipeOut(from, direction, () => router.push(href));
		},
		[router],
	);
	const backInHistory = useCallback(() => {
		const from =
			typeof document !== "undefined" ? document.activeElement : null;
		swipeOut(from, "back", () => router.back());
	}, [router]);
	return {
		forward: useCallback((href: string) => go(href, "forward"), [go]),
		back: useCallback((href: string) => go(href, "back"), [go]),
		/** Back to the previous page in history, with the back swipe. */
		backInHistory,
	};
}
