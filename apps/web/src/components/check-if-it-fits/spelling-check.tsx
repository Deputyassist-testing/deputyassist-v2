"use client";

import { useState } from "react";
import { fixSpelling } from "../../lib/check-if-it-fits/apply-logic";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { UserMessage } from "./chat-turns";

const CHECK_MILLISECONDS = 800;

const comparisonStyle = {
	fontSize: "16px",
	color: "var(--sgds-color-default)",
	margin: 0,
} as const;

type CheckTurn = {
	original: string;
	suggestion: { fixed: string; unchanged: boolean };
	outcome?: "used" | "kept";
};

export function SuggestedFixes({
	suggestion,
	original,
	onUse,
	onKeep,
}: {
	suggestion: { fixed: string; unchanged: boolean };
	/** When given, the user's own words show above the suggestion to compare. */
	original?: string;
	onUse: () => void;
	onKeep: () => void;
}) {
	return (
		<section
			aria-label="Suggested fixes"
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "12px",
				padding: "16px",
				border: "1px solid var(--sgds-primary-border-color-default)",
				borderRadius: "8px",
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<span
					style={{
						width: "28px",
						height: "28px",
						borderRadius: "18px",
						backgroundColor: "var(--sgds-primary-surface-emphasis)",
						color: "var(--sgds-color-fixed-light)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<SgdsIcon name="star-ai" size="sm" />
				</span>
				<strong
					style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}
				>
					Suggested fixes
				</strong>
			</div>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{suggestion.unchanged
					? "We found nothing to fix. Your spelling and grammar look fine."
					: "We only fixed spelling and grammar. We did not add to or change what you said. Check it before you use it."}
			</p>
			{suggestion.unchanged ? null : (
				<>
					{original !== undefined ? (
						<p style={comparisonStyle}>
							<strong>What you wrote:</strong> {original}
						</p>
					) : null}
					<p style={comparisonStyle}>
						{original !== undefined ? <strong>Suggested: </strong> : null}
						{suggestion.fixed}
					</p>
				</>
			)}
			<div style={{ display: "flex", gap: "12px" }}>
				{suggestion.unchanged ? (
					<SgdsButton variant="outline" ariaLabel="Close" onClick={onKeep}>
						Close
					</SgdsButton>
				) : (
					<>
						<SgdsButton
							variant="outline"
							ariaLabel="Use this version"
							onClick={onUse}
						>
							Use this version
						</SgdsButton>
						<SgdsButton variant="ghost" ariaLabel="Keep mine" onClick={onKeep}>
							Keep mine
						</SgdsButton>
					</>
				)}
			</div>
		</section>
	);
}

/**
 * "Check spelling and grammar" button plus the "Suggested fixes" panel, for a
 * free-text box. Only spelling and grammar are fixed (no AI-written answers).
 */
export function SpellingCheck({
	value,
	onUse,
	ariaLabel,
}: {
	value: string;
	onUse: (fixed: string) => void;
	ariaLabel: string;
}) {
	const [checking, setChecking] = useState(false);
	const [empty, setEmpty] = useState(false);
	// Stacked: every check stays on screen as read-only history, so the user can
	// compare what they wrote with what was suggested (Figma "Interaction rules").
	const [turns, setTurns] = useState<CheckTurn[]>([]);
	const open =
		turns.length > 0 && turns[turns.length - 1].outcome === undefined;

	const resolve = (outcome: "used" | "kept") =>
		setTurns((previous) =>
			previous.map((turn, index) =>
				index === previous.length - 1 ? { ...turn, outcome } : turn,
			),
		);

	const check = () => {
		if (value.trim() === "") {
			setEmpty(true);
			return;
		}
		setEmpty(false);
		setChecking(true);
		window.setTimeout(() => {
			const fixed = fixSpelling(value);
			setTurns((previous) => [
				...previous,
				{
					original: value,
					suggestion: { fixed, unchanged: fixed === value },
				},
			]);
			setChecking(false);
		}, CHECK_MILLISECONDS);
	};

	const last = turns[turns.length - 1];

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{turns.length > 0 ? (
				<div
					role="log"
					aria-label="Spelling and grammar checks"
					style={{ display: "flex", flexDirection: "column", gap: "16px" }}
				>
					{turns.map((turn, index) => {
						const isLive = open && index === turns.length - 1;
						return (
							<div
								// biome-ignore lint/suspicious/noArrayIndexKey: turns never reorder
								key={index}
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "12px",
								}}
							>
								<UserMessage>Check spelling and grammar</UserMessage>
								{isLive ? (
									<SuggestedFixes
										suggestion={turn.suggestion}
										original={turn.original}
										onUse={() => {
											onUse(turn.suggestion.fixed);
											resolve("used");
										}}
										onKeep={() => resolve("kept")}
									/>
								) : (
									<p
										style={{
											fontSize: "14px",
											color: "var(--sgds-color-subtle)",
											margin: 0,
										}}
									>
										{turn.suggestion.unchanged
											? "We found nothing to fix."
											: turn.outcome === "used"
												? `You used the suggested version: ${turn.suggestion.fixed}`
												: `You kept your version: ${turn.original}`}
									</p>
								)}
							</div>
						);
					})}
				</div>
			) : null}
			{open && last ? null : (
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel={ariaLabel}
						disabled={checking}
						onClick={check}
					>
						<SgdsIcon slot="leftIcon" name="star-ai" />
						{checking ? "Checking…" : "Check spelling and grammar"}
					</SgdsButton>
					{empty ? (
						<span
							role="status"
							style={{ fontSize: "14px", color: "var(--sgds-color-subtle)" }}
						>
							Write your answer first, then check it.
						</span>
					) : null}
				</div>
			)}
		</div>
	);
}
