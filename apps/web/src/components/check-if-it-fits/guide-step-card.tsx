"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { cardStyle } from "./check-if-it-fits-shell";

/*
 * Guide card used by S06c-v2, S06d-v2 and S06e-v2 (Figma "Guide card · …").
 *
 * One card, local step state (Figma handoff: "One card, local state").
 * Next / Back change the step in place, with a swipe: the step (number,
 * title, content) moves 32px left on Next and right on Back (120ms out,
 * ease-exit; 200ms in, ease-enter). The header, progress bar and buttons
 * stay still. No new chat message, no loading, and the chat does not
 * scroll. Focus moves to the step title and "Step n of N" is read out
 * (aria-live polite). Extra clicks during the swipe are ignored. Reduced
 * motion: the step swaps at once.
 *
 * Figma spacing: card padding 24, radius 20, 24 between header / step /
 * nav; header 12 between title row and bar; step 16 between number and
 * content and between content items.
 */

const SWIPE_OUT_MS = 120;

export type GuideStep = {
	title: string;
	content: ReactNode;
	/** Replaces "Next" on this step, e.g. step 4's "Upload medical report". */
	nextAction?: ReactNode;
	/**
	 * Shown under the step, above the nav (S06c Step 4: divider + "After the
	 * visit" buttons). Moves with the step.
	 */
	after?: ReactNode;
};

const stepNumberStyle: CSSProperties = {
	width: "32px",
	height: "32px",
	flexShrink: 0,
	borderRadius: "16px",
	backgroundColor: "var(--sgds-primary-surface-emphasis)",
	color: "var(--sgds-color-fixed-light, white)",
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	fontSize: "16px",
	lineHeight: "24px",
	fontWeight: 600,
};

export function GuideCard({
	cardTitle,
	steps,
	initialStep = 1,
	onStepChange,
}: {
	/** Card heading, e.g. "How to get the medical report". */
	cardTitle: string;
	steps: GuideStep[];
	initialStep?: number;
	/** Called with the step now showing (1-based). */
	onStepChange?: (step: number) => void;
}) {
	const totalSteps = steps.length;
	const [stepNumber, setStepNumber] = useState(
		Math.min(Math.max(initialStep, 1), totalSteps),
	);
	const [bodyClass, setBodyClass] = useState("");
	const swiping = useRef(false);
	const moved = useRef(false);
	const bodyRef = useRef<HTMLDivElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const onStepChangeRef = useRef(onStepChange);
	onStepChangeRef.current = onStepChange;

	useEffect(() => {
		onStepChangeRef.current?.(stepNumber);
		if (!moved.current) return;
		titleRef.current?.focus({ preventScroll: true });
	}, [stepNumber]);

	const go = (direction: "forward" | "back") => {
		if (swiping.current) return;
		const next = direction === "forward" ? stepNumber + 1 : stepNumber - 1;
		if (next < 1 || next > totalSteps) return;
		moved.current = true;
		if (prefersReducedMotion()) {
			setBodyClass("");
			setStepNumber(next);
			return;
		}
		swiping.current = true;
		setBodyClass(direction === "forward" ? "da-swipe-out-l" : "da-swipe-out-r");
		window.setTimeout(() => {
			setBodyClass(direction === "forward" ? "da-swipe-in-r" : "da-swipe-in-l");
			setStepNumber(next);
			swiping.current = false;
		}, SWIPE_OUT_MS);
	};

	const step = steps[stepNumber - 1];

	return (
		<div style={{ ...cardStyle, overflow: "hidden" }}>
			{/* Header: card heading + "Step N of M" + one segment per step. */}
			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "16px",
					}}
				>
					<h2
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{cardTitle}
					</h2>
					<span
						aria-live="polite"
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-default)",
							whiteSpace: "nowrap",
						}}
					>
						Step {stepNumber} of {totalSteps}
					</span>
				</div>
				<div
					role="progressbar"
					aria-label={`${cardTitle}: step ${stepNumber} of ${totalSteps}`}
					aria-valuemin={1}
					aria-valuemax={totalSteps}
					aria-valuenow={stepNumber}
					style={{ display: "flex", width: "100%" }}
				>
					{steps.map((guideStep, index) => (
						<span
							key={guideStep.title}
							style={{
								flex: "1 0 0",
								minWidth: 0,
								height: "4px",
								backgroundColor:
									index < stepNumber
										? "var(--sgds-primary-color-default)"
										: "var(--sgds-bg-translucent)",
								transition: "background-color 200ms ease-out",
							}}
						/>
					))}
				</div>
			</div>

			<div
				ref={bodyRef}
				key={stepNumber}
				className={bodyClass || undefined}
				style={{ display: "flex", flexDirection: "column", gap: "24px" }}
			>
				<div style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
					<span aria-hidden="true" style={stepNumberStyle}>
						{stepNumber}
					</span>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "16px",
							flex: "1 0 0",
							minWidth: 0,
						}}
					>
						<h3
							ref={titleRef}
							tabIndex={-1}
							data-question-heading
							style={{
								fontSize: "18px",
								lineHeight: "28px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
								outline: "none",
							}}
						>
							{step.title}
						</h3>
						{step.content}
					</div>
				</div>
				{step.after}
			</div>

			<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
				{stepNumber > 1 ? (
					<SgdsButton
						variant="ghost"
						ariaLabel="Back"
						onClick={() => go("back")}
					>
						<SgdsIcon slot="leftIcon" name="arrow-left" />
						Back
					</SgdsButton>
				) : null}
				{step.nextAction ??
					(stepNumber < totalSteps ? (
						<SgdsButton
							variant="outline"
							ariaLabel="Next"
							onClick={() => go("forward")}
						>
							Next
							<SgdsIcon slot="rightIcon" name="arrow-right" />
						</SgdsButton>
					) : null)}
			</div>
		</div>
	);
}

/** Bulleted list inside a guide step: 16/24, no gap between items. */
export function GuideBulletList({
	items,
	gap = 0,
}: {
	items: ReactNode[];
	/** Space under each item (4px in the "Make sure your report" list). */
	gap?: number;
}) {
	return (
		<ul
			style={{
				display: "flex",
				flexDirection: "column",
				gap: `${gap}px`,
				margin: 0,
				paddingLeft: "24px",
				fontSize: "16px",
				lineHeight: "24px",
				color: "var(--sgds-color-default)",
			}}
		>
			{items.map((item, index) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: items are static copy, order never changes
				<li key={index} style={{ margin: 0, lineHeight: "24px" }}>
					{item}
				</li>
			))}
		</ul>
	);
}

export function GuideParagraph({
	children,
	subtle = false,
	strong = false,
}: {
	children: ReactNode;
	/** Grey text (Figma S06d-v2 Step 3 uses color-subtle). */
	subtle?: boolean;
	/** Semibold lead-in, e.g. "Also tell them:". */
	strong?: boolean;
}) {
	return (
		<p
			style={{
				fontSize: "16px",
				lineHeight: "24px",
				fontWeight: strong ? 600 : 400,
				color: subtle
					? "var(--sgds-color-subtle)"
					: "var(--sgds-color-default)",
				margin: 0,
			}}
		>
			{children}
		</p>
	);
}

const panelStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	width: "100%",
	padding: "24px",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-primary-surface-muted)",
};

/**
 * "While you wait for the doctor" / "While the report is being sworn"
 * (Figma "While you wait panel"): purple muted panel, radius 12, padding 24,
 * 12 between items. Title 16/22 semibold subtle; body 16/22. Buttons go to
 * the other 3 tasks of step 2.
 */
export function WhileYouWaitPanel({
	title,
	description,
	descriptionTone = "default",
}: {
	title: string;
	description: string;
	/** S06c uses label color-default for the body; S06d uses color-subtle. */
	descriptionTone?: "default" | "subtle";
}) {
	const router = useRouter();

	return (
		<section aria-label={title} style={panelStyle}>
			<h3
				style={{
					fontSize: "16px",
					lineHeight: "22px",
					fontWeight: 600,
					color: "var(--sgds-color-subtle)",
					margin: 0,
				}}
			>
				{title}
			</h3>
			<p
				style={{
					fontSize: "16px",
					lineHeight: "22px",
					color:
						descriptionTone === "subtle"
							? "var(--sgds-color-subtle)"
							: "var(--sgds-label-color-default, #2a2a2a)",
					margin: 0,
				}}
			>
				{description}
			</p>
			<div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Start your details"
					onClick={() =>
						router.push("/check-if-it-fits/your-details/applicant")
					}
				>
					Start your details
				</SgdsButton>
				<SgdsButton
					variant="outline"
					ariaLabel="Start relevant persons"
					onClick={() =>
						router.push("/check-if-it-fits/relevant-persons/overview")
					}
				>
					Start relevant persons
				</SgdsButton>
				<SgdsButton
					variant="outline"
					ariaLabel="Start orders and documents"
					onClick={() => router.push("/check-if-it-fits/orders/duties")}
				>
					Start orders and documents
				</SgdsButton>
			</div>
		</section>
	);
}
