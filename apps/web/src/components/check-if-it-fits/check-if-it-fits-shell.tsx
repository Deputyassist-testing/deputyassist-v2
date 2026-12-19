"use client";

import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCheckIfItFits } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
	SgdsIconButton,
	SgdsTextarea,
} from "../../lib/sgds/dynamic-components";
import { ChatProgress } from "./chat-progress";
import {
	AssistantReply,
	DEFAULT_HELP_TURN,
	GetHelpContext,
	type HelpTurn,
	PeopleWhoCanHelpCard,
	UserMessage,
} from "./chat-turns";
import {
	LeftNavSidebar,
	type MedicalReportSubTaskStatus,
	type OrdersAndDocumentsSubTaskStatus,
	type RelevantPersonsSubTaskStatus,
	type YourDetailsSubTaskStatus,
} from "./left-nav";
import { SwipeCard } from "./swipe-card";

export type {
	MedicalReportSubTaskStatus,
	OrdersAndDocumentsSubTaskStatus,
	RelevantPersonsSubTaskStatus,
	YourDetailsSubTaskStatus,
} from "./left-nav";

export const tileStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "16px",
	width: "100%",
	padding: "24px",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "8px",
	backgroundColor: "var(--sgds-surface-default)",
};

export const cardStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "24px",
	width: "100%",
	padding: "24px",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "20px",
	backgroundColor: "var(--sgds-surface-default)",
};

// SgdsLink's own default colour token (--sgds-link-color-default) is blue
// (--sgds-blue-600), not this app's purple primary — every SgdsLink needs
// this override to match the Figma file's purple link colour.
export const sgdsLinkStyle = {
	"--sgds-link-color-default": "var(--sgds-primary-color-default)",
	"--sgds-link-color-emphasis": "var(--sgds-primary-surface-emphasis)",
} as CSSProperties;

// Lovable's ".da-scrim::before": transparent at the top, solid white 80px
// down where the composer starts, across the whole chat area (100cqw of
// <main>), not just the 720px column.
const composerScrimStyle: CSSProperties = {
	position: "absolute",
	bottom: "100%",
	left: "50%",
	width: "100cqw",
	height: "80px",
	transform: "translateX(-50%)",
	pointerEvents: "none",
	background:
		"linear-gradient(to bottom, transparent 0, color-mix(in srgb, var(--sgds-surface-default, #fff) 10%, transparent) 16px, color-mix(in srgb, var(--sgds-surface-default, #fff) 30%, transparent) 32px, color-mix(in srgb, var(--sgds-surface-default, #fff) 60%, transparent) 48px, color-mix(in srgb, var(--sgds-surface-default, #fff) 88%, transparent) 64px, var(--sgds-surface-default, #fff) 80px)",
};

/** Which of the 4 steps the user is on — drives the sidebar stepper. */
export type SidebarStage =
	| "check-if-it-fits"
	| "prepare-4-things"
	| "what-happens-now"
	| "preview-and-submit";

const STAGE_NUMBER: Record<SidebarStage, 1 | 2 | 3 | 4> = {
	"check-if-it-fits": 1,
	"prepare-4-things": 2,
	"what-happens-now": 3,
	"preview-and-submit": 4,
};

/** Prototype reply for anything typed in the chat box. */
const TYPED_REPLY =
	"Thanks. This prototype cannot answer typed questions yet. Choose “Get help from a person” if you need help now.";

export function CheckIfItFitsShell({
	chatMessage,
	userMessage,
	progressSectionLabel = "CHECK IF IT FITS",
	progressLabel,
	progressValue,
	sidebarStage = "check-if-it-fits",
	medicalReportStatus = "not-started",
	yourDetailsStatus = "not-started",
	relevantPersonsStatus = "not-started",
	ordersAndDocumentsStatus = "not-started",
	beforeProgress,
	progressPlacement = "chat",
	progressSegments,
	animateIntro = false,
	chatGap = 24,
	composerAttach = false,
	working,
	children,
}: {
	/** Leave out for screens with no Deputyship helper message (e.g. S08e topic pages). */
	chatMessage?: ReactNode;
	userMessage?: ReactNode;
	progressSectionLabel?: string;
	progressLabel: string;
	progressValue: number;
	sidebarStage?: SidebarStage;
	medicalReportStatus?: MedicalReportSubTaskStatus;
	yourDetailsStatus?: YourDetailsSubTaskStatus;
	relevantPersonsStatus?: RelevantPersonsSubTaskStatus;
	ordersAndDocumentsStatus?: OrdersAndDocumentsSubTaskStatus;
	beforeProgress?: ReactNode;
	/**
	 * "chat": the progress bar sits in the chat, between Deputyship helper's reply
	 * and the question card (Figma S04-2 onwards; Jes's stepper rule: never
	 * pinned). "top-bar": the older pinned placement, kept for screens not yet
	 * moved over.
	 */
	/*
	 * "chat-top": the progress bar is the first thing in the chat column,
	 * above the user's message (Figma Get the medical report, S06a to S06f).
	 * It scrolls with the chat; it is not pinned.
	 */
	progressPlacement?: "top-bar" | "chat" | "chat-top" | "none";
	/** Equal segments in the bar (7 on the Check if it fits questions). */
	progressSegments?: number;
	/** Typing dots, then the reply, then the progress bar and card fade in. */
	animateIntro?: boolean;
	/** Space between chat turns. 24 by default; 48 on the S06 screens. */
	chatGap?: number;
	/** Paperclip button in the composer (Figma "DA/Composer compact", Attach on for steps 2 to 5). */
	composerAttach?: boolean;
	/**
	 * While set, this shows in place of Deputyship helper's reply and the card
	 * (the working indicator), and Send is disabled.
	 */
	working?: ReactNode;
	children: ReactNode;
}) {
	const { isSendingMessage, submitComposerMessage } = useCheckIfItFits();
	const [composerValue, setComposerValue] = useState("");
	const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
	const [introDone, setIntroDone] = useState(
		!animateIntro || chatMessage == null,
	);
	const [helpOpen, setHelpOpen] = useState(false);
	const [helpTurn, setHelpTurn] = useState<HelpTurn>(DEFAULT_HELP_TURN);
	const [helpReplyDone, setHelpReplyDone] = useState(false);
	const helpTurnRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const returnFromHelp = useRef(false);
	// Typed messages stack under the card like a chat (Figma "Interaction rules").
	const [typedTurns, setTypedTurns] = useState<string[]>([]);
	const lastTypedRef = useRef<HTMLDivElement>(null);

	// "Get help from a person" opens the help reply in the chat (Figma H1), from
	// the sidebar button or any in-page link. Opening it again while it is open
	// just brings it back into view.
	const openHelp = useCallback(
		(turn?: HelpTurn) => {
			if (helpOpen) {
				helpTurnRef.current?.scrollIntoView({
					block: "start",
					behavior: "smooth",
				});
				return;
			}
			setHelpTurn(turn ?? DEFAULT_HELP_TURN);
			setHelpReplyDone(false);
			setHelpOpen(true);
		},
		[helpOpen],
	);

	const closeHelp = useCallback(() => {
		returnFromHelp.current = true;
		setHelpOpen(false);
	}, []);

	useEffect(() => {
		if (helpOpen) {
			helpTurnRef.current?.scrollIntoView({
				block: "start",
				behavior: "smooth",
			});
			return;
		}
		if (returnFromHelp.current) {
			returnFromHelp.current = false;
			// Back to the question: focus its heading so keyboard and screen
			// reader users land where they left off.
			const heading =
				contentRef.current?.querySelector<HTMLElement>(
					"[data-question-heading]",
				) ?? contentRef.current?.querySelector<HTMLElement>("h2, h3");
			if (heading) {
				if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
				heading.focus({ preventScroll: true });
				heading.scrollIntoView({ block: "center" });
			}
		}
	}, [helpOpen]);

	useEffect(() => {
		if (typedTurns.length === 0) return;
		lastTypedRef.current?.scrollIntoView({
			block: "start",
			behavior: prefersReducedMotion() ? "auto" : "smooth",
		});
	}, [typedTurns.length]);

	const handleComposerSubmit = async () => {
		if (composerValue.trim().length === 0) {
			return;
		}
		const message = composerValue.trim();
		await submitComposerMessage(composerValue);
		setComposerValue("");
		setTypedTurns((previous) => [...previous, message]);
	};

	const progressBlock = (
		<ChatProgress
			sectionLabel={progressSectionLabel}
			stepLabel={progressLabel}
			value={progressValue}
			segments={progressSegments}
		/>
	);

	return (
		<GetHelpContext.Provider value={{ openHelp }}>
			<div
				style={{
					display: "flex",
					flex: "none",
					height: "calc(100vh - 28px)",
					overflow: "hidden",
				}}
			>
				<LeftNavSidebar
					currentStep={STAGE_NUMBER[sidebarStage]}
					prepare={{
						medicalReportStatus,
						yourDetailsStatus,
						relevantPersonsStatus,
						ordersAndDocumentsStatus,
					}}
					collapsed={sidebarCollapsed}
					onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
					onHelp={() => openHelp()}
				/>

				<main
					style={{
						containerType: "inline-size",
						flex: "1 0 0",
						display: "flex",
						flexDirection: "column",
						minWidth: 0,
						height: "100%",
					}}
				>
					{/* Top bar (page header + step label + progress bar) is pinned at the
            top; only the chat below it scrolls. */}
					<div
						style={{
							flex: "none",
							backgroundColor: "var(--sgds-surface-default)",
							borderBottom: "1px solid var(--sgds-border-color-muted)",
						}}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								padding: "0 32px",
								height: "64px",
							}}
						>
							<div
								style={{ display: "flex", alignItems: "center", gap: "10px" }}
							>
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
							<div
								style={{ display: "flex", alignItems: "center", gap: "16px" }}
							>
								<SgdsBadge variant="success" outlined>
									Saved 2:14pm
								</SgdsBadge>
								<SgdsButton variant="ghost" ariaLabel="Save and exit">
									<SgdsIcon slot="leftIcon" name="save" />
									Save and exit
								</SgdsButton>
							</div>
						</div>

						{progressPlacement === "top-bar" ? (
							<div
								style={{
									display: "flex",
									justifyContent: "center",
									padding: "12px 20px 16px",
								}}
							>
								<div style={{ width: "100%", maxWidth: "720px" }}>
									{progressBlock}
								</div>
							</div>
						) : null}
					</div>

					<div
						style={{
							flex: "1 1 0",
							minHeight: 0,
							overflowY: "auto",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							// Bottom padding clears the composer fade, so the end of the
							// card is not faded out when scrolled all the way down.
							padding: "24px 20px 64px",
						}}
					>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: `${chatGap}px`,
								width: "100%",
								maxWidth: "720px",
							}}
						>
							{beforeProgress}
							{progressPlacement === "chat-top" ? progressBlock : null}
							{userMessage ? (
								<div style={{ display: "flex", justifyContent: "flex-end" }}>
									<div
										style={{
											backgroundColor: "var(--sgds-neutral-surface-muted)",
											borderRadius: "16px",
											padding: "12px 16px",
											maxWidth: "80%",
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

							{working ? (
								working
							) : chatMessage == null ? null : (
								<AssistantReply
									animate={animateIntro}
									onDone={() => setIntroDone(true)}
								>
									{chatMessage}
								</AssistantReply>
							)}

							{working ? null : helpOpen ? (
								<div
									ref={helpTurnRef}
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "24px",
									}}
								>
									<UserMessage animate>{helpTurn.userMessage}</UserMessage>
									<AssistantReply animate onDone={() => setHelpReplyDone(true)}>
										{helpTurn.reply}
									</AssistantReply>
									{helpReplyDone ? (
										<>
											{helpTurn.card}
											<PeopleWhoCanHelpCard
												cardStyle={cardStyle}
												onBack={closeHelp}
												backLabel={helpTurn.backLabel}
												takeFocus={!helpTurn.card}
											/>
										</>
									) : null}
								</div>
							) : introDone ? (
								<div
									ref={contentRef}
									className={animateIntro ? "da-fade-in" : undefined}
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "24px",
									}}
								>
									{progressPlacement === "chat" ? progressBlock : null}
									<SwipeCard>{children}</SwipeCard>
								</div>
							) : null}

							{typedTurns.length > 0 ? (
								<div
									role="log"
									aria-label="Your messages"
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "24px",
									}}
								>
									{typedTurns.map((message, index) => (
										<div
											// biome-ignore lint/suspicious/noArrayIndexKey: turns never reorder
											key={index}
											ref={
												index === typedTurns.length - 1
													? lastTypedRef
													: undefined
											}
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "24px",
											}}
										>
											<UserMessage animate>{message}</UserMessage>
											<AssistantReply animate>{TYPED_REPLY}</AssistantReply>
										</div>
									))}
								</div>
							) : null}
						</div>
					</div>

					{/* Lovable "da-scrim": an 80px eased fade above the composer, the full
              width of the chat area, so text scrolling under it fades out
              instead of being cut off. */}
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "4px",
							flex: "none",
							width: "100%",
							maxWidth: "720px",
							margin: "0 auto 24px",
							position: "relative",
							padding: "0 20px",
						}}
					>
						<div aria-hidden="true" style={composerScrimStyle} />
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
							{composerAttach ? (
								// PLACEHOLDER — confirm against Figma: the file has no
								// accessible name for the paperclip button.
								<SgdsIconButton
									name="paperclip"
									variant="ghost"
									tone="neutral"
									ariaLabel="Attach a file"
								/>
							) : null}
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
									aria-label="Type your answer, or ask a question"
									placeholder="Type your answer, or ask a question…"
									resize="auto"
									rows={1}
									value={composerValue}
									onSgdsInput={(event) =>
										setComposerValue(
											(event.target as HTMLTextAreaElement).value,
										)
									}
								/>
							</div>
							<SgdsIconButton
								name="arrow-up"
								ariaLabel="Send message"
								disabled={
									composerValue.trim().length === 0 ||
									isSendingMessage ||
									Boolean(working)
								}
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
							Deputyship helper guides you through the form. It cannot give legal
							advice.
						</p>
					</div>
				</main>
			</div>
		</GetHelpContext.Provider>
	);
}
