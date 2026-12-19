"use client";

/*
 * "Working" arrival for chat turns that need Deputyship helper to think first
 * (Figma "S06 · Loading" frames, Get the medical report).
 *
 * The button that leads to the next screen (e.g. "Start here", the 3 "what
 * the doctor said" buttons) calls `markWorkingArrival()` just before it
 * navigates. The next screen reads `peekWorkingArrival()` once on mount and
 * clears it in an effect (so React's dev double-render cannot lose it). If
 * it was set, the screen shows the user's echoed message plus the working
 * indicator first, then Deputyship helper's reply and the card.
 *
 * Kept in module state (like lib/motion/swipe.ts) so it survives
 * client-side navigation. A direct page load never shows the indicator.
 */

let pending = false;

export function markWorkingArrival(): void {
	pending = true;
}

export function peekWorkingArrival(): boolean {
	return pending;
}

export function clearWorkingArrival(): void {
	pending = false;
}
