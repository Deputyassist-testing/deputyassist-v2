"use client";

import { SgdsButton } from "../../lib/sgds/dynamic-components";

/**
 * "The court may want to know more" reminder (P2-08, FB-075; Figma S07c-2
 * 5087:52828 and S07c 5087:53210). It sits under a Family consent reason box
 * after the user presses Add. AI never writes or changes the user's text: the
 * panel only reminds them what to cover. `role="status"` announces it politely
 * and focus does not move.
 */
export function AddMorePrompt({
	topics,
	onContinue,
	onAdd,
}: {
	topics: string[];
	onContinue: () => void;
	onAdd: () => void;
}) {
	return (
		<section
			role="status"
			aria-label="The court may want to know more"
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				padding: "16px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
				backgroundColor: "var(--sgds-surface-default)",
			}}
		>
			<strong style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}>
				The court may want to know more
			</strong>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				Based on what you said earlier, the court may want to know more about
				this:
			</p>
			<ul
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
					paddingLeft: "20px",
				}}
			>
				{topics.map((topic) => (
					<li key={topic}>{topic}</li>
				))}
			</ul>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				Do you want to add it? This is a reminder. It is not legal advice.
			</p>
			<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
				<SgdsButton
					variant="outline"
					size="sm"
					ariaLabel="Continue without adding"
					onClick={onContinue}
				>
					Continue without adding
				</SgdsButton>
				<SgdsButton
					variant="primary"
					size="sm"
					ariaLabel="Add to my answer"
					onClick={onAdd}
				>
					Add to my answer
				</SgdsButton>
			</div>
		</section>
	);
}

export const NOT_INVOLVED_PROMPT_TOPICS = [
	"When this person last had contact with the patient",
	"Whether they share any bank accounts or property with the patient",
];
export const CANNOT_REACH_PROMPT_TOPICS = [
	"How you tried to reach them, such as by phone, email, or letter",
	"When you last tried",
];
