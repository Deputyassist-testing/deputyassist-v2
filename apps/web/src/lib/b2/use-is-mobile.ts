"use client";

import { useSyncExternalStore } from "react";

/*
 * True below 768px, the B2 mobile breakpoint (Figma mobile section
 * 5414:12096, 390 wide). Layout changes are done in CSS (globals.css,
 * "B2 mobile") so the page is right on first paint; this hook is only for
 * the few things CSS cannot do, such as button order and fullWidth.
 */
const QUERY = "(max-width: 767px)";

function subscribe(onChange: () => void) {
	const list = window.matchMedia(QUERY);
	list.addEventListener("change", onChange);
	return () => list.removeEventListener("change", onChange);
}

export function useIsMobile(): boolean {
	return useSyncExternalStore(
		subscribe,
		() => window.matchMedia(QUERY).matches,
		() => false,
	);
}
