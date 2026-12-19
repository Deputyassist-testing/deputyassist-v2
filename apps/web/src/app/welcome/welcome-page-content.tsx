"use client";

import { useEffect, useRef, useState } from "react";
import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../components/check-if-it-fits/info-icon";
import { NumberedSteps } from "../../components/check-if-it-fits/numbered-steps";
import { QuestionErrorBanner } from "../../components/check-if-it-fits/question-error";
import {
	ClickableTile,
	EndTileLabel,
	endControlBoxStyle,
	endTileStyle,
} from "../../components/check-if-it-fits/tile-options";
import { useSwipeNavigation } from "../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsCheckbox,
} from "../../lib/sgds/dynamic-components";

// S04-0 · Welcome to Deputyship helper — Figma node 4343:36212 on "[Jes WIP]
// After UT report". Error state 4343:36485. Figma note 4343:36292: shows
// once, after login; not counted as a question (no progress bar).
// "Start" with the box unticked shows the error.

const ERROR_MESSAGE = "Tick the box to confirm that you understand.";

const ACKNOWLEDGE_LABEL =
	"I understand that I need to check my details before I submit, and that Deputyship helper is not responsible for the court's decision.";

const THINGS_TO_KNOW = [
	{
		title: "Ask a question at any time",
		body: "If you have a question about the application, type it in the chat box.",
	},
	{
		title: "You check the form, then submit it here",
		body: "Deputyship helper uses your answers to fill in the form. Check it before you submit. When you select Submit, Deputyship helper submits it on iFAMS, the court's system, for you.",
	},
	{
		title: "Deputyship helper can make errors",
		body: "Check that all your details are correct before you submit. The court makes the final decision on your application.",
	},
];

export function WelcomePageContent() {
	return (
		<CheckIfItFitsShell
			chatMessage={
				<span style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<span
						style={{
							display: "block",
							fontSize: "24px",
							lineHeight: "32px",
							fontWeight: 600,
						}}
					>
						Hello, Rachel. Welcome to Deputyship helper.
					</span>
					<span style={{ display: "block", lineHeight: "24px" }}>
						I am your AI assistant. I will guide you through the simplified
						deputyship application, step by step.
					</span>
				</span>
			}
			progressLabel=""
			progressValue={0}
			progressPlacement="none"
			animateIntro
		>
			<ThingsToKnowCard />
		</CheckIfItFitsShell>
	);
}

function ThingsToKnowCard() {
	const swipe = useSwipeNavigation();
	const [understood, setUnderstood] = useState(false);
	const [showError, setShowError] = useState(false);
	const errorRef = useRef<HTMLDivElement>(null);
	const hasError = showError && !understood;

	// Focus moves to the error each time it appears (Figma note 3989:61890).
	useEffect(() => {
		if (hasError) errorRef.current?.focus();
	}, [hasError]);

	const handleStart = () => {
		if (!understood) {
			setShowError(true);
			return;
		}
		swipe.forward("/before-you-start");
	};

	return (
		<div style={cardStyle}>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					BEFORE WE START
				</p>
				<h2
					data-question-heading
					style={{
						fontSize: "24px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Three things to know about Deputyship helper
				</h2>
				<p
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Read these before you begin.
				</p>
			</div>

			<NumberedSteps steps={THINGS_TO_KNOW} size="sm" />

			{/* P1-10 (FB-006), Figma 4959:48491 on S04-0 (9 Dec): plain words
          note, same neutral outlined alert as the S04-2 note. */}
			<SgdsAlert show variant="neutral" outlined>
				<InfoIcon slot="icon" />
				We use plain words instead of legal words. Some wording is simplified
				and may not be legally precise.
			</SgdsAlert>

			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				{hasError ? (
					<QuestionErrorBanner ref={errorRef} message={ERROR_MESSAGE} />
				) : null}
				<ClickableTile
					selector="sgds-checkbox"
					style={endTileStyle(hasError, understood)}
				>
					<EndTileLabel label={ACKNOWLEDGE_LABEL} weight={600} />
					<span style={endControlBoxStyle}>
						<SgdsCheckbox
							ariaLabel={ACKNOWLEDGE_LABEL}
							checked={understood}
							onSgdsChange={(event) => {
								setUnderstood(event.detail.checked);
								setShowError(false);
							}}
						/>
					</span>
				</ClickableTile>
			</div>

			{/* Buttons stay active (Jes's button rule): the error explains what to fix. */}
			<div style={{ display: "flex" }}>
				<SgdsButton variant="primary" ariaLabel="Start" onClick={handleStart}>
					Start
				</SgdsButton>
			</div>
		</div>
	);
}
