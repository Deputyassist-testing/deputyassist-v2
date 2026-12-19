"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useState } from "react";
import { useCheckIfItFits } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import type { PathLink } from "../../lib/check-if-it-fits/path-links";
import {
	SgdsBadge,
	SgdsButton,
	SgdsDrawer,
	SgdsIcon,
	SgdsIconButton,
	SgdsProgressBar,
	SgdsTextarea,
} from "../../lib/sgds/dynamic-components";
import { cardStyle } from "./check-if-it-fits-shell";
import {
	GoBackToStep1Modal,
	GoBackToStep2Modal,
	LeaveIfamsModal,
} from "./confirm-leave-modal";
import { LeftNavSidebar } from "./left-nav";
import { SwipeCard } from "./swipe-card";

/**
 * Shell for steps 3 and 4 ("Apply on iFAMS"). Figma frames 3512:69406 onwards:
 * collapsed icon rail with the 4-step path, the "Stage 2" strip under the top
 * bar, and the same pinned composer as steps 1 and 2 (with a paperclip).
 * The rail starts collapsed (as in Figma); the expand button opens the shared
 * left nav with Stage 2 and its sub-steps (DA/Left nav components, 4412:901).
 */

export const TOTAL_PARTS = 6;

const railItemStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	width: "40px",
	height: "40px",
	borderRadius: "var(--sgds-interactive-border-radius)",
	color: "var(--sgds-color-default)",
};

const STEP_LABELS = {
	3: "STEP 3 OF 4 · FILL IN THE FORM",
	4: "STEP 4 OF 4 · CHECK AND SUBMIT",
} as const;

export function ApplyShell({
	step = 3,
	part = 1,
	progressLabel,
	progressRight,
	progressValue,
	wide = false,
	chatMessage,
	userMessage,
	beforeProgress,
	compact = false,
	footerNote,
	pane,
	paneExpanded = false,
	headerStatus = "Saved 2:14pm",
	hideSaveAndExit = false,
	done = false,
	children,
}: {
	/** Step 3 (fill in the form) or step 4 (check and submit). Drives the rail and the progress row. */
	step?: 3 | 4;
	/** Which of the 6 form parts this screen is in (step 3 only: drives "Part N of 6" and the bar). */
	part?: number;
	/** Overrides the small purple label above the bar (for example "STEP 4 OF 4 · SUBMIT ON IFAMS"). */
	progressLabel?: string;
	/** Overrides the grey text at the right of the progress row ("Last step", "Preview"). */
	progressRight?: string;
	/** Overrides the bar fill, 0 to 100. */
	progressValue?: number;
	/** 880px chat column instead of 720px (the preview screen). */
	wide?: boolean;
	chatMessage?: ReactNode;
	userMessage?: ReactNode;
	/** Rendered above the progress row (e.g. "Back to My plan"). */
	beforeProgress?: ReactNode;
	/** Tighter gaps, as in the "What happens now" guide frames. */
	compact?: boolean;
	footerNote?: ReactNode;
	/**
	 * Split view (Figma A6-v2): the chat narrows to 480px and this slides in on
	 * the right (the iFAMS pane). Leave out for the normal centred column.
	 */
	pane?: ReactNode;
	/** The pane takes the whole width and the chat column is hidden (the pane's expand button). */
	paneExpanded?: boolean;
	/** Text of the green badge in the top bar ("Saved 2:14pm", "Submitted 2:41pm"). */
	headerStatus?: string;
	/** The loading frame has no "Save and exit" link. */
	hideSaveAndExit?: boolean;
	/** Everything is finished (Figma A7-v2): all four rail circles show as complete. */
	done?: boolean;
	children?: ReactNode;
}) {
	const { isSendingMessage, submitComposerMessage } = useCheckIfItFits();
	const [composerValue, setComposerValue] = useState("");
	// Figma steps 3–4 frames show the collapsed rail by default.
	const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
	// A left panel link that leaves the iFAMS steps waits here for the modal.
	const router = useRouter();
	const [leaving, setLeaving] = useState<PathLink | null>(null);
	const confirmLeave = () => {
		if (leaving) router.push(leaving.href);
		setLeaving(null);
	};
	// Figma: the step 4 frames use a different composer placeholder from step 3.
	const composerText =
		step === 4
			? "Type your answer, or ask a question…"
			: "Ask anything. Your answers stay saved.";

	const handleComposerSubmit = async () => {
		if (composerValue.trim().length === 0) {
			return;
		}
		await submitComposerMessage(composerValue);
		setComposerValue("");
	};

	const columnWidth = pane ? 480 : wide ? 880 : 720;
	const scrollArea = (
		<div
			style={{
				flex: "1 1 0",
				minHeight: 0,
				overflowY: "auto",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				padding: pane ? "24px 0" : "24px 32px",
			}}
		>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: compact ? "16px" : "48px",
					width: "100%",
					maxWidth: `${columnWidth}px`,
				}}
			>
				{beforeProgress}
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<div style={{ display: "flex", justifyContent: "space-between" }}>
						<span
							style={{
								fontSize: "14px",
								fontWeight: 600,
								color: "var(--sgds-primary-color-default)",
							}}
						>
							{progressLabel ?? STEP_LABELS[step]}
						</span>
						<span
							style={{
								fontSize: "14px",
								color: "var(--sgds-color-subtle)",
							}}
						>
							{progressRight ??
								(step === 4 ? "Last step" : `Part ${part} of ${TOTAL_PARTS}`)}
						</span>
					</div>
					{/* Figma frames draw the bar full; its note says it fills by
                  part, so the prototype fills it by part. */}
					<SgdsProgressBar
						value={
							progressValue ??
							(step === 4 ? 100 : Math.round((part / TOTAL_PARTS) * 100))
						}
						ariamin={0}
						ariamax={100}
						arialabel={
							step === 4
								? "Check and submit progress"
								: "Fill in the form progress"
						}
					/>
				</div>

				{userMessage ? (
					<div style={{ display: "flex", justifyContent: "flex-end" }}>
						<div
							style={{
								backgroundColor: "var(--sgds-neutral-surface-muted)",
								borderRadius: "16px",
								padding: "12px 16px",
							}}
						>
							<p
								style={{
									fontSize: "16px",
									color: "var(--sgds-color-default)",
									margin: 0,
									whiteSpace: "nowrap",
								}}
							>
								{userMessage}
							</p>
						</div>
					</div>
				) : null}

				{chatMessage ? (
					<AssistantMessage>{chatMessage}</AssistantMessage>
				) : null}

				{children}

				{footerNote ? (
					<p
						style={{
							fontSize: "14px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{footerNote}
					</p>
				) : null}
			</div>
		</div>
	);
	const composerArea = (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "4px",
				flex: "none",
				width: pane ? "100%" : `min(${columnWidth}px, calc(100% - 40px))`,
				margin: pane ? "16px 0 24px" : "16px auto 24px",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "4px",
					padding: "4px",
					border: "1px solid var(--sgds-border-color-muted)",
					borderRadius: "12px",
					backgroundColor: "white",
					boxShadow: "0px 4px 20px 0px rgba(0,0,0,0.05)",
				}}
			>
				<span
					style={{
						...railItemStyle,
						width: "48px",
						height: "48px",
						color: "var(--sgds-color-default)",
					}}
					aria-hidden="true"
				>
					<SgdsIcon name="paperclip" size="md" />
				</span>
				<div
					style={
						{
							flex: "1 0 0",
							"--sgds-dimension-136": "44px",
							"--sgds-form-border-width-default": "0",
							"--sgds-form-gap-md": "0",
						} as CSSProperties
					}
				>
					<SgdsTextarea
						aria-label={composerText}
						placeholder={composerText}
						resize="auto"
						rows={1}
						value={composerValue}
						onSgdsInput={(event) =>
							setComposerValue((event.target as HTMLTextAreaElement).value)
						}
					/>
				</div>
				<SgdsIconButton
					name="arrow-up"
					ariaLabel="Send message"
					disabled={composerValue.trim().length === 0 || isSendingMessage}
					onClick={handleComposerSubmit}
				/>
			</div>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-subtle)",
					textAlign: "center",
					margin: 0,
				}}
			>
				Deputyship helper guides you through the form. It cannot give legal advice.
			</p>
		</div>
	);

	return (
		<div
			style={{
				display: "flex",
				flex: "none",
				height: "calc(100vh - 28px)",
				overflow: "hidden",
			}}
		>
			<LeftNavSidebar
				currentStep={step}
				apply={{
					step,
					part,
					// The submit frames label the row "STEP 4 OF 4 · SUBMIT ON IFAMS".
					step4Task: progressLabel?.toUpperCase().includes("SUBMIT")
						? "submit"
						: "preview",
					done,
				}}
				collapsed={sidebarCollapsed}
				onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
				onLeave={setLeaving}
			/>

			<GoBackToStep1Modal
				open={leaving?.warn === "step-1"}
				onCancel={() => setLeaving(null)}
				onConfirm={confirmLeave}
			/>
			<GoBackToStep2Modal
				open={leaving?.warn === "step-2"}
				onCancel={() => setLeaving(null)}
				onConfirm={confirmLeave}
			/>
			<LeaveIfamsModal
				open={leaving?.warn === "preview"}
				onCancel={() => setLeaving(null)}
				onConfirm={confirmLeave}
			/>

			<main
				style={{
					flex: "1 0 0",
					display: "flex",
					flexDirection: "column",
					minWidth: 0,
					height: "100%",
				}}
			>
				<div
					style={{
						flex: "none",
						backgroundColor: "var(--sgds-surface-default)",
					}}
				>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							padding: "0 32px",
							height: "64px",
							borderBottom: "1px solid var(--sgds-border-color-muted)",
						}}
					>
						<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
							<SgdsIcon name="chat" size="lg" />
							<h1
								style={{
									fontSize: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								My next step
							</h1>
						</div>
						<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
							<SgdsBadge variant="success" outlined>
								{headerStatus}
							</SgdsBadge>
							{hideSaveAndExit ? null : (
								<SgdsButton variant="ghost" ariaLabel="Save and exit">
									<SgdsIcon slot="leftIcon" name="save" />
									Save and exit
								</SgdsButton>
							)}
						</div>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: "12px",
							height: "56px",
							padding: "0 32px",
							backgroundColor: "#faf9fe",
							borderBottom: "1px solid var(--sgds-border-color-muted)",
						}}
					>
						<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
							<SgdsBadge variant="neutral" outlined>
								Stage 2
							</SgdsBadge>
							<span
								style={{
									display: "inline-flex",
									alignItems: "center",
									gap: "8px",
									padding: "8px 16px",
									borderRadius: "20px",
									backgroundColor: "var(--sgds-primary-surface-emphasis)",
									color: "var(--sgds-color-fixed-light, white)",
									fontSize: "14px",
									fontWeight: 600,
								}}
							>
								<SgdsIcon name="shield-tick" size="sm" />
								Apply on iFAMS · steps 3 and 4
							</span>
						</div>
						<span
							style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
						>
							iFAMS is the court’s own system.
						</span>
					</div>
				</div>

				{pane ? (
					<div
						style={{
							flex: "1 1 0",
							minHeight: 0,
							display: "flex",
							gap: "24px",
							padding: "0 32px",
						}}
					>
						<div
							style={{
								width: `${columnWidth}px`,
								flex: "none",
								display: paneExpanded ? "none" : "flex",
								flexDirection: "column",
								minHeight: 0,
							}}
						>
							{scrollArea}
							{composerArea}
						</div>
						<div style={{ flex: "1 1 0", minWidth: 0, padding: "24px 0" }}>
							{pane}
						</div>
					</div>
				) : (
					<>
						{scrollArea}
						{composerArea}
					</>
				)}
			</main>
		</div>
	);
}

export function AssistantMessage({ children }: { children: ReactNode }) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
					style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
				>
					Deputyship helper
				</strong>
			</div>
			<p
				style={{
					fontSize: "16px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{children}
			</p>
		</div>
	);
}

/** White card with the small "PART N OF 6 · TITLE" label and a big heading. */
export function ApplyCard({
	eyebrow,
	title,
	children,
}: {
	eyebrow: string;
	title: string;
	children: ReactNode;
}) {
	return (
		<SwipeCard>
			<div style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
					<p
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{eyebrow}
					</p>
					<h2
						style={{
							fontSize: "24px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{title}
					</h2>
				</div>
				{children}
			</div>
		</SwipeCard>
	);
}

/** One "label / value / Edit" row of a check-what-we-filled-in card. */
export function ReviewRowItem({
	label,
	value,
	note,
	onEdit,
	editAriaLabel,
}: {
	label: string;
	value: string;
	note?: string;
	onEdit?: () => void;
	editAriaLabel?: string;
}) {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "16px",
				padding: "16px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
				<span style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}>
					{label}
				</span>
				<span style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}>
					{value}
				</span>
				{note ? (
					<span
						style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
					>
						{note}
					</span>
				) : null}
			</div>
			{onEdit ? (
				<SgdsButton
					variant="ghost"
					ariaLabel={editAriaLabel ?? `Edit ${label}`}
					onClick={onEdit}
				>
					<SgdsIcon slot="leftIcon" name="edit" />
					Edit
				</SgdsButton>
			) : null}
		</div>
	);
}

export function ApplyButtons({
	onBack,
	onNext,
	nextLabel = "These are correct",
	nextDisabled = false,
}: {
	onBack: () => void;
	onNext: () => void;
	nextLabel?: string;
	nextDisabled?: boolean;
}) {
	return (
		<div style={{ display: "flex", gap: "12px" }}>
			<SgdsButton variant="outline" ariaLabel="Back" onClick={onBack}>
				Back
			</SgdsButton>
			<SgdsButton
				variant="primary"
				ariaLabel={nextLabel}
				disabled={nextDisabled}
				onClick={onNext}
			>
				{nextLabel}
			</SgdsButton>
		</div>
	);
}

/** Three purple dots + a line of text, shown while Deputyship helper "works". */
export function WorkingIndicator({
	label = "Working on your answer",
	longWaitAfterMs,
	longWaitText,
}: {
	label?: string;
	longWaitAfterMs?: number;
	longWaitText?: string;
}) {
	const [waitedLong, setWaitedLong] = useState(false);
	useEffect(() => {
		if (!longWaitAfterMs) return;
		const timer = window.setTimeout(() => setWaitedLong(true), longWaitAfterMs);
		return () => window.clearTimeout(timer);
	}, [longWaitAfterMs]);

	return (
		<div
			role="status"
			aria-live="polite"
			style={{ display: "flex", flexDirection: "column", gap: "8px" }}
		>
			<style>{`@keyframes apply-working-dot{0%,80%,100%{opacity:.3}40%{opacity:1}}`}</style>
			<AssistantNameRow />
			<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
				<span style={{ display: "inline-flex", gap: "4px" }} aria-hidden="true">
					{[0, 1, 2].map((index) => (
						<span
							key={index}
							style={{
								width: "8px",
								height: "8px",
								borderRadius: "999px",
								backgroundColor: "var(--sgds-primary-color-default)",
								animation: "apply-working-dot 1.2s infinite",
								animationDelay: `${index * 0.2}s`,
							}}
						/>
					))}
				</span>
				<span style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}>
					{waitedLong && longWaitText ? longWaitText : label}
				</span>
			</div>
		</div>
	);
}

function AssistantNameRow() {
	return (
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
			<strong style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}>
				Deputyship helper
			</strong>
		</div>
	);
}

/** Side drawer used by every Edit button on these screens. */
export function ApplyEditDrawer({
	open,
	title,
	description,
	ariaLabel,
	onClose,
	onSave,
	children,
}: {
	open: boolean;
	title: string;
	description?: string;
	ariaLabel: string;
	onClose: () => void;
	onSave: () => void;
	children: ReactNode;
}) {
	return (
		<SgdsDrawer
			open={open}
			placement="end"
			ariaLabel={ariaLabel}
			onSgdsRequestClose={onClose}
		>
			<div slot="title">{title}</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
				{description ? (
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{description}
					</p>
				) : null}
				{children}
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Your other answers stay the same.
				</p>
			</div>
			<div slot="footer" style={{ display: "flex", gap: "12px" }}>
				<SgdsButton variant="outline" ariaLabel="Cancel" onClick={onClose}>
					Cancel
				</SgdsButton>
				<SgdsButton variant="primary" ariaLabel="Save answer" onClick={onSave}>
					Save answer
				</SgdsButton>
			</div>
		</SgdsDrawer>
	);
}
