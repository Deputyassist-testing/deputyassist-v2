"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import { SgdsTooltip } from "../../lib/sgds/dynamic-components";

// "heading" matches the 24px semibold question titles (Figma card header).
const TERM_SIZES = {
	sm: { fontSize: "14px", lineHeight: "20px", fontWeight: 400 },
	md: { fontSize: "16px", lineHeight: "24px", fontWeight: 400 },
	heading: { fontSize: "24px", lineHeight: "28px", fontWeight: 600 },
} as const;

/*
 * Fix for a flickering tooltip. SGDS renders the bubble inside the trigger's
 * inline box with no positioning, and only moves it into place (fixed) one
 * frame later. For that frame the bubble pushes the sentence around, the
 * term slides out from under the mouse, "mouseleave" closes the tooltip, the
 * text slides back, "mouseenter" opens it again — a loop that looks like two
 * tooltips jumping. Taking the bubble out of the flow from the first frame
 * stops it. The component exposes no CSS part, so the rule is added to its
 * shadow root.
 *
 * The same sheet fades the bubble in and out. SGDS only renders the bubble
 * while open, so fade-in is a CSS animation on mount. Fade-out needs the
 * bubble to stay a moment longer, so hide() is held back briefly (see
 * patchTooltip) while the bubble plays its exit animation.
 */
const FADE_IN_MS = 150;
const FADE_OUT_MS = 100;
const patched = new WeakSet<HTMLElement>();

function prefersReducedMotion(): boolean {
	return (
		typeof window !== "undefined" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

let bubbleSheet: CSSStyleSheet | null = null;
function bubbleFix(): CSSStyleSheet | null {
	if (typeof CSSStyleSheet === "undefined") return null;
	if (!bubbleSheet) {
		bubbleSheet = new CSSStyleSheet();
		bubbleSheet.replaceSync(
			".tooltip{position:fixed;top:0;left:0;pointer-events:none;" +
				`animation:da-tooltip-in ${FADE_IN_MS}ms cubic-bezier(0.16,1,0.3,1) both}` +
				".tooltip[data-leaving]{" +
				`animation:da-tooltip-out ${FADE_OUT_MS}ms cubic-bezier(0.4,0,1,1) both}` +
				"@keyframes da-tooltip-in{from{opacity:0}to{opacity:1}}" +
				"@keyframes da-tooltip-out{from{opacity:1}to{opacity:0}}" +
				// Respect "reduce motion": no fade, tooltip appears and goes at once.
				"@media (prefers-reduced-motion:reduce){" +
				".tooltip,.tooltip[data-leaving]{animation:none}}",
		);
	}
	return bubbleSheet;
}

export async function patchTooltip(host: HTMLElement | null) {
	const sheet = bubbleFix();
	if (!host || !sheet) return;
	await customElements.whenDefined("sgds-tooltip");
	const tooltip = host.querySelector("sgds-tooltip") as
		| (HTMLElement & {
				updateComplete?: Promise<unknown>;
				show: () => Promise<void>;
				hide: () => void;
		  })
		| null;
	await tooltip?.updateComplete;
	const root = tooltip?.shadowRoot;
	if (!tooltip || !root) return;
	if (!root.adoptedStyleSheets.includes(sheet)) {
		root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
	}

	// Fade out: let the bubble play its exit animation, then really hide it.
	// If the mouse comes back first, show() cancels the pending hide.
	if (patched.has(tooltip)) return;
	patched.add(tooltip);
	const originalShow = tooltip.show.bind(tooltip);
	const originalHide = tooltip.hide.bind(tooltip);
	let hideTimer: ReturnType<typeof setTimeout> | undefined;
	tooltip.show = () => {
		clearTimeout(hideTimer);
		hideTimer = undefined;
		root.querySelector(".tooltip")?.removeAttribute("data-leaving");
		return originalShow();
	};
	tooltip.hide = () => {
		const bubble = root.querySelector(".tooltip");
		if (!bubble || prefersReducedMotion()) return originalHide();
		bubble.setAttribute("data-leaving", "");
		clearTimeout(hideTimer);
		hideTimer = setTimeout(() => {
			hideTimer = undefined;
			originalHide();
		}, FADE_OUT_MS);
	};
}

export function GlossaryTerm({
	term,
	tooltipText,
	size = "md",
	weight,
	fitLine = false,
}: {
	term: ReactNode;
	tooltipText: string;
	/**
	 * SgdsTooltip resets its slot to 16px, so the term cannot inherit a smaller
	 * size from the sentence around it. Use "sm" inside 14px text (tables).
	 */
	size?: "sm" | "md" | "heading";
	/** Overrides the size's default weight, e.g. 600 inside a table row header. */
	weight?: 400 | 600;
	/**
	 * Keeps the term to its own line height (24px for "md"), so a wrapped line
	 * is not taller than the lines around it, as Figma draws lists with terms.
	 */
	fitLine?: boolean;
}) {
	const hostRef = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		// SgdsTooltip loads client-side, a moment after this mounts.
		const host = hostRef.current;
		void patchTooltip(host);
		const observer = new MutationObserver(() => void patchTooltip(host));
		if (host) observer.observe(host, { childList: true, subtree: true });
		return () => observer.disconnect();
	}, []);

	// SgdsTooltip's host is display: contents, so the whitespace in its shadow
	// template renders as real spaces around the term ("deputy ." / "( LPA )").
	// Zeroing the host font size removes those spaces; the term sets its own
	// size below and the tooltip bubble uses a different token.
	return (
		<span
			ref={hostRef}
			style={
				{
					// inline-block keeps the tooltip's own (zeroed) whitespace inside
					// this box, so a real space typed after the term is not swallowed.
					display: "inline-block",
					...(fitLine
						? {
								verticalAlign: "top",
								height: TERM_SIZES[size].lineHeight,
								lineHeight: TERM_SIZES[size].lineHeight,
							}
						: {}),
					"--sgds-font-size-label-md": "0px",
				} as CSSProperties
			}
		>
			<SgdsTooltip content={tooltipText} placement="top" trigger="hover focus">
				<button
					type="button"
					style={{
						border: "none",
						background: "none",
						padding: 0,
						font: "inherit",
						fontSize: TERM_SIZES[size].fontSize,
						lineHeight: TERM_SIZES[size].lineHeight,
						fontWeight: weight ?? TERM_SIZES[size].fontWeight,
						textUnderlineOffset: "3px",
						color: "var(--sgds-primary-color-default)",
						textDecoration: "underline dotted",
						cursor: "pointer",
					}}
				>
					{term}
				</button>
			</SgdsTooltip>
		</span>
	);
}
