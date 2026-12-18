"use client";

import { useState } from "react";
import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { QuestionNavigation } from "../../../components/check-if-it-fits/question-navigation";
import { TileCheckboxGroup } from "../../../components/check-if-it-fits/tile-options";
import {
	type Task,
	useCheckIfItFits,
} from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	nextQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import {
	TASK_OPTIONS,
	TASK_OPTIONS_SHOWN_FIRST,
} from "../../../lib/check-if-it-fits/task-options";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select at least one thing you need to do.";

const alertLinkStyle = {
	display: "block",
	border: "none",
	background: "none",
	padding: 0,
	font: "inherit",
	fontSize: "14px",
	lineHeight: "20px",
	color: "var(--sgds-primary-color-default)",
	textDecoration: "underline",
	textUnderlineOffset: "3px",
	cursor: "pointer",
} as const;

export function TasksPageContent() {
	const swipe = useSwipeNavigation();
	const { tasks, setTasks, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (tasks.length === 0) {
			setShowError(true);
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "tasks"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage="Thank you."
			{...questionProgress(waysToApply, "tasks")}
		>
			<div style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h2
						style={{
							fontSize: "24px",
							lineHeight: "28px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						What do you need to do for the patient?
					</h2>
					<p
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Select all that apply.
					</p>
				</div>

				<TileCheckboxGroup
					name="tasks"
					ariaLabel="What do you need to do for the patient?"
					value={tasks}
					onChange={(value) => {
						setTasks(value as Task[]);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[...TASK_OPTIONS]}
					shownFirst={TASK_OPTIONS_SHOWN_FIRST}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					<span style={{ display: "block" }}>
						This helps us show the orders that match what you need. You will
						choose them later.
					</span>
					{/* Figma: the link sits inside the alert, 16px under the text. */}
					<button
						type="button"
						style={{ ...alertLinkStyle, marginTop: "16px" }}
						onClick={() => swipe.forward("/check-if-it-fits/preview-orders")}
					>
						Preview the orders (optional)
					</button>
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "tasks")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
