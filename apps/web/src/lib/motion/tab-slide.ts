"use client";

import { useCallback, useRef } from "react";
import { prefersReducedMotion } from "./swipe";

/**
 * Tab switch slide (Figma Motion table, S04-9 and S08b v4, updated 20 Oct):
 * the new panel slides in 32px from the side of the picked tab and fades in
 * (250ms, ease-standard). SGDS already slides the underline. The old panel
 * hides at once. Reduced motion: no slide.
 *
 * Pass the tab names in their order and spread the returned handler on
 * SgdsTabGroup as `onSgdsTabShow`.
 */
export function useTabSlide(names: string[]) {
	const current = useRef(0);
	return useCallback(
		(event: Event) => {
			const name = (event as CustomEvent<{ name?: string }>).detail?.name;
			const next = name ? names.indexOf(name) : -1;
			if (next < 0) return;
			const previous = current.current;
			current.current = next;
			if (next === previous || prefersReducedMotion()) return;
			const panel = document.querySelector<HTMLElement>(
				`sgds-tab-panel[name="${name}"]`,
			);
			if (!panel) return;
			panel.classList.remove("da-tab-in-l", "da-tab-in-r");
			// Restart the animation if the same class is added again.
			void panel.offsetWidth;
			panel.classList.add(next > previous ? "da-tab-in-r" : "da-tab-in-l");
		},
		[names],
	);
}
