"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { clearEnterClass, peekEnterClass } from "../../lib/motion/swipe";

/**
 * Wraps a screen's card so Continue / Back can swipe it out, and so the next
 * card slides in from the matching side (see lib/motion/swipe.ts).
 *
 * After a swipe in, focus moves to the question heading (Figma note on S04-1:
 * "Focus goes to the question heading"), so keyboard and screen reader users
 * start on the new question.
 */
export function SwipeCard({ children }: { children: ReactNode }) {
	// Read once on mount; cleared in an effect so React's dev double-render
	// cannot lose it.
	const [enterClass] = useState(peekEnterClass);
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		clearEnterClass();
		if (!enterClass) return;
		const heading =
			ref.current?.querySelector<HTMLElement>("[data-question-heading]") ??
			ref.current?.querySelector<HTMLElement>("h2");
		if (heading) {
			if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
			heading.style.outline = "none";
			heading.focus({ preventScroll: true });
		}
	}, [enterClass]);

	return (
		<div ref={ref} data-card className={enterClass || undefined}>
			{children}
		</div>
	);
}
