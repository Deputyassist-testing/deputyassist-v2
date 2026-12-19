"use client";

import type { CSSProperties, ReactNode } from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";

/*
 * Chat-turn building blocks shared by every Deputyship helper screen.
 *
 * Interaction model ported from the Lovable prototype (src/routes/start.tsx,
 * ChatMotion.tsx): a Deputyship helper reply shows typing dots first, then the
 * text, then whatever sits under it (progress bar, question card). People who
 * ask for reduced motion get everything at once.
 */

const TYPING_DELAY_MILLISECONDS = 700;

export function usePrefersReducedMotion(): boolean {
	const [reduced, setReduced] = useState(false);
	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		setReduced(query.matches);
		const onChange = () => setReduced(query.matches);
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);
	return reduced;
}

/** Deputyship helper avatar + name row, as in Figma's "Assistant message". */
function AssistantName() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
			<span
				aria-hidden="true"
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
			<strong style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}>
				Deputyship helper
			</strong>
		</div>
	);
}

function TypingDots() {
	return (
		<span
			role="status"
			aria-label="Deputyship helper is typing"
			className="da-typing"
			style={{ display: "inline-flex", gap: "4px", padding: "8px 0" }}
		>
			<span />
			<span />
			<span />
		</span>
	);
}

/**
 * One Deputyship helper reply. When `animate` is on, typing dots show first, then
 * the text fades in and `onDone` fires so the caller can reveal what comes
 * next. With `animate` off (or reduced motion) the text shows at once.
 */
export function AssistantReply({
	children,
	animate = false,
	onDone,
}: {
	children: ReactNode;
	animate?: boolean;
	onDone?: () => void;
}) {
	const reducedMotion = usePrefersReducedMotion();
	const shouldAnimate = animate && !reducedMotion;
	const [typing, setTyping] = useState(shouldAnimate);
	const onDoneRef = useRef(onDone);
	onDoneRef.current = onDone;

	useEffect(() => {
		if (!shouldAnimate) {
			setTyping(false);
			onDoneRef.current?.();
			return;
		}
		setTyping(true);
		const timer = window.setTimeout(() => {
			setTyping(false);
			onDoneRef.current?.();
		}, TYPING_DELAY_MILLISECONDS);
		return () => window.clearTimeout(timer);
	}, [shouldAnimate]);

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
			<AssistantName />
			{typing ? (
				<TypingDots />
			) : (
				<p
					className={shouldAnimate ? "da-fade-in" : undefined}
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{children}
				</p>
			)}
		</div>
	);
}

/** Right-aligned grey bubble echoing what the user picked or typed. */
export function UserMessage({
	children,
	animate = false,
}: {
	children: ReactNode;
	animate?: boolean;
}) {
	return (
		<div
			className={animate ? "da-fade-in" : undefined}
			style={{ display: "flex", justifyContent: "flex-end" }}
		>
			<div
				style={{
					backgroundColor: "var(--sgds-surface-default)",
					border: "1px solid var(--sgds-border-color-muted)",
					borderRadius: "12px",
					padding: "8px 16px",
					maxWidth: "80%",
				}}
			>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					<span style={visuallyHidden}>You said: </span>
					{children}
				</p>
			</div>
		</div>
	);
}

export const visuallyHidden = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: 0,
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0,
} as const;

/* ------------------------------------------------------------------ */
/* Get help from a person (Figma H1)                                    */
/* ------------------------------------------------------------------ */

/**
 * What the help turn says. The default is Figma H1 (sidebar "Get help from a
 * person"); S05-v3 passes its own for "Standard application" (4097:32776)
 * and "I need help deciding" (4097:32967).
 */
export type HelpTurn = {
	userMessage: string;
	reply: string;
	backLabel: string;
	/** A card shown between the reply and "People who can help". */
	card?: ReactNode;
};

export const DEFAULT_HELP_TURN: HelpTurn = {
	userMessage: "Get help from a person",
	reply:
		"Here are people who can help you. You can come back to this question at any time.",
	backLabel: "Back to the question",
};

type GetHelpContextValue = { openHelp: (turn?: HelpTurn) => void };

export const GetHelpContext = createContext<GetHelpContextValue>({
	openHelp: () => {},
});

/**
 * Opens the "Get help from a person" reply in the chat. Works from the
 * sidebar button and from in-page links (e.g. S04-2's Doctor's view row).
 */
export function useGetHelp(): GetHelpContextValue {
	return useContext(GetHelpContext);
}

const HELP_ROWS: Array<{ title: string; description: string }> = [
	{
		title: "Legal Aid Bureau",
		description: "Legal advice on your application, if you are eligible.",
	},
	{
		title: "Family Justice Courts helpdesk",
		description: "Questions about your case.",
	},
	{
		title: "Medical social worker at the hospital",
		description: "Help with the medical report and caregiving support.",
	},
];

/** The "People who can help" card shown under the help reply (Figma H1). */
export function PeopleWhoCanHelpCard({
	cardStyle,
	onBack,
	backLabel = DEFAULT_HELP_TURN.backLabel,
	takeFocus = true,
}: {
	cardStyle: CSSProperties;
	onBack: () => void;
	backLabel?: string;
	/** Off when a card above it takes the focus instead (S04-10 standard). */
	takeFocus?: boolean;
}) {
	const headingRef = useRef<HTMLHeadingElement>(null);

	// Lovable behaviour: focus moves to the card so screen reader users land
	// on the help content straight away.
	useEffect(() => {
		if (takeFocus) headingRef.current?.focus({ preventScroll: true });
	}, [takeFocus]);

	return (
		<section className="da-fade-in" style={cardStyle} data-help-card>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<h2
					ref={headingRef}
					tabIndex={-1}
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						textTransform: "uppercase",
						margin: 0,
						outline: "none",
					}}
				>
					People who can help
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					Deputyship helper can explain the process. These organisations can give
					advice about your situation.
				</p>
			</div>
			<ul
				style={{
					listStyle: "none",
					margin: 0,
					padding: 0,
					display: "flex",
					flexDirection: "column",
					gap: "12px",
				}}
			>
				{HELP_ROWS.map((row) => (
					<li
						key={row.title}
						style={{
							// SGDS reboot adds a top and bottom margin to every <li>.
							margin: 0,
							border: "1px solid var(--sgds-border-color-muted)",
							borderRadius: "8px",
							padding: "12px 16px",
							display: "flex",
							flexDirection: "column",
							gap: "2px",
						}}
					>
						<h3
							style={{
								fontSize: "16px",
								lineHeight: "24px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{row.title}
						</h3>
						<p
							style={{
								fontSize: "14px",
								lineHeight: "20px",
								color: "var(--sgds-color-subtle)",
								margin: 0,
							}}
						>
							{row.description}
						</p>
					</li>
				))}
			</ul>
			<div>
				<SgdsButton variant="primary" ariaLabel={backLabel} onClick={onBack}>
					{backLabel}
				</SgdsButton>
			</div>
		</section>
	);
}

/**
 * Earlier turns in a stacked chat. Read-only: the user's message, the reply,
 * and one line standing in for the card. Sits in a log region so screen
 * readers treat it as earlier conversation, not new content.
 */
export function PastTurns({
	turns,
	gap = 48,
}: {
	turns: {
		userMessage?: ReactNode;
		reply: ReactNode;
		cardLabel?: string;
	}[];
	gap?: number;
}) {
	if (turns.length === 0) return null;
	return (
		<div
			role="log"
			aria-label="Earlier in this chat"
			style={{ display: "flex", flexDirection: "column", gap: `${gap}px` }}
		>
			{turns.map((turn, index) => (
				<div
					// biome-ignore lint/suspicious/noArrayIndexKey: turns never reorder
					key={index}
					style={{ display: "flex", flexDirection: "column", gap: "24px" }}
				>
					{turn.userMessage ? (
						<UserMessage>{turn.userMessage}</UserMessage>
					) : null}
					<AssistantReply>{turn.reply}</AssistantReply>
					{turn.cardLabel ? (
						<div
							style={{
								backgroundColor: "var(--sgds-neutral-surface-muted)",
								border: "1px solid var(--sgds-border-color-muted)",
								borderRadius: "12px",
								padding: "12px 16px",
								fontSize: "14px",
								color: "var(--sgds-color-subtle)",
							}}
						>
							{turn.cardLabel}
						</div>
					) : null}
				</div>
			))}
		</div>
	);
}
