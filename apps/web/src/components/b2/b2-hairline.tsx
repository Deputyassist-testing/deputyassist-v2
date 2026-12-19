"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import clipboard from "../../lib/b2/hairline/clipboard.js";
import familyTree from "../../lib/b2/hairline/family-tree.js";
import HL from "../../lib/b2/hairline/kernel.js";

/**
 * Moving Hairline graphic for the purple card on B2 Home (19 Dec 2026).
 * Figma: Hairline / clipboard 5263:60615, Hairline / family tree 5346:8543.
 *
 * - Decorative: hidden from screen readers, like the static SVG it replaces (alt="").
 * - Answers the pointer (hover or touch). It also plays one short pass on its own
 *   when it first comes into view (about 3 seconds, under the 5 seconds of WCAG 2.2.2),
 *   then rests. No loop.
 * - Reduced motion: the kernel lands every move at once, and the short pass is skipped.
 * - Colours: the hairline greys swapped for SGDS product primary shades of the same
 *   lightness, as in the static SVGs (handoff 18 Dec).
 */
const FIGURES = { clipboard, "family-tree": familyTree } as const;
export type B2HairlineName = keyof typeof FIGURES;

const PURPLE = {
	"--hairline-plate": "var(--sgds-surface-default, #ffffff)",
	"--hairline-hi": "#4d34bf", // sgds/product/primary/700
	"--hairline-edge": "#b2a5f8", // primary/400
	"--hairline-mid": "#cdc2fa", // primary/300
	"--hairline-lo": "#e2dcfc", // primary/200
} as CSSProperties;

export function B2Hairline({ name }: { name: B2HairlineName }) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const stage = ref.current;
		if (!stage) return;
		const figure = FIGURES[name];
		HL.inject(document);
		const svg = HL.mk(
			"svg",
			{ viewBox: "0 0 400 320", "aria-hidden": "true" },
			stage,
		);
		const read = { textContent: "rest" };
		const handle = figure.mount({ stage, svg, read }, figure.range[1]);

		// One short pass when it first comes into view: move to the first stop, rest there, leave.
		let intro: { stop: () => void } | null = null;
		const reduced = window.matchMedia(
			"(prefers-reduced-motion: reduce)",
		).matches;
		const first =
			("intro" in figure ? figure.intro : null) ??
			figure.tour.find((p) => p !== null);
		if (!reduced && first) {
			intro = HL.tour(stage, [first, null], (i: number) => {
				if (i === 1) {
					intro?.stop();
					intro = null;
				}
			});
		}

		return () => {
			intro?.stop();
			handle.destroy();
			svg.remove();
		};
	}, [name]);

	return (
		<div
			ref={ref}
			data-hairline={name}
			aria-hidden="true"
			style={{ ...PURPLE, width: "400px", height: "320px", flexShrink: 0 }}
		/>
	);
}
