"use client";

import { useRouter } from "next/navigation";
import {
	APPLY_ROUTES,
	routeAfter,
} from "../../lib/check-if-it-fits/apply-routes";
import { swipeOut } from "../../lib/motion/swipe";

/** Steps 3 and 4 in order, to tell a Back move from a Continue move. */
const ORDER: string[] = Object.values(APPLY_ROUTES);

/**
 * Back / Save-and-continue for the "check what we filled in" parts. Normally
 * goes where the screen says; when the part was opened from the preview's
 * Edit button (`?returnTo=preview`) it goes back to the preview instead.
 *
 * Steps 3 and 4 swipe between cards (Figma "Interaction rules · Swipe vs
 * chat stacking", 30 Nov): left when moving on, right when going back.
 */
export function useApplyRouting() {
	const router = useRouter();
	return {
		go: (target: string, options: { keepEditing?: boolean } = {}) => {
			const href = routeAfter(target, window.location.search, options);
			const from = ORDER.indexOf(window.location.pathname);
			const to = ORDER.indexOf(href.split("?")[0]);
			const direction = from >= 0 && to >= 0 && to < from ? "back" : "forward";
			swipeOut(document.activeElement, direction, () => router.push(href));
		},
	};
}
