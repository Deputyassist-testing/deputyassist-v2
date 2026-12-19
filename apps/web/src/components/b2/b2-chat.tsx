"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { useB2 } from "../../lib/b2/b2-state";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsButton,
	SgdsIcon,
	SgdsIconButton,
} from "../../lib/sgds/dynamic-components";

/*
 * Ask Deputyship guide, bottom-right corner (Figma components "DA guided / Chat
 * button" 5244:55495, "DA guided / Chat window / Just opened" 5256:58360 and
 * "DA guided / Chat window" 5245:55899; open state frame 5354:10271).
 *
 * Motion (Interaction handover rows 4 to 6):
 * - Open: window grows from the bottom-right corner, opacity 0→1, scale
 *   0.96→1, 8px rise, 200ms ease-enter. Button fades out 120ms ease-exit.
 * - Close: 120ms ease-exit fade, scale 0.98, 8px down. Button back 200ms
 *   ease-enter after 60ms. Focus returns to the button.
 * - New messages fade in with a 4px rise, 200ms ease-enter.
 *
 * Answers are canned for the UT (guess, see handoff doc): the three
 * suggested questions have written answers; anything typed gets the same
 * holding reply the current prototype uses.
 */

const SUGGESTED: { question: string; answer: string }[] = [
	{
		question: "What is the medical report?",
		answer:
			"It is a report from a doctor about whether the patient can make their own decisions. The court needs it for a deputyship application. It is also called Form 61.",
	},
	{
		question: "Which doctor can write it?",
		answer:
			"Start with the doctor or clinic that already treats the patient. For example, their GP, polyclinic, hospital specialist, or Institute of Mental Health (IMH) doctor. The patient may not need a psychiatrist.",
	},
	{
		question: "How long does it take?",
		answer:
			"Usually 4 to 12 weeks, plus the waiting time for an appointment. You can do the other three things while you wait.",
	},
];

const TYPED_REPLY =
	"Thanks. This prototype cannot answer typed questions yet. Choose “Get help from a person” if you need help now.";

const HELP_REPLY =
	"You can talk to a person at ServiceSG. In this prototype, this is where we would connect you.";

const EASE_ENTER = "cubic-bezier(0, 0, 0.2, 1)";
const EASE_EXIT = "cubic-bezier(0.4, 0, 1, 1)";

const outlineSmall: CSSProperties = {
	alignSelf: "flex-start",
};

function FadeIn({ children }: { children: React.ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (prefersReducedMotion()) return;
		ref.current?.animate(
			[
				{ opacity: 0, transform: "translateY(4px)" },
				{ opacity: 1, transform: "none" },
			],
			{ duration: 200, easing: EASE_ENTER, fill: "backwards" },
		);
	}, []);
	return <div ref={ref}>{children}</div>;
}

/*
 * The chat button and window float in the bottom-right corner, 32px from the
 * edge. When the page is scrolled down to the footer, they stop 32px above
 * the footer and ride up with it, so they never sit on top of it (Jes, 19 Dec).
 */
const CORNER_GAP = 32;

function useBottomAboveFooter(): number {
	const [bottom, setBottom] = useState(CORNER_GAP);
	useEffect(() => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const footer = document.querySelector(".b2-root sgds-footer");
			if (!footer) return setBottom(CORNER_GAP);
			const footerTop = footer.getBoundingClientRect().top;
			const overlap = window.innerHeight - footerTop;
			setBottom(Math.max(CORNER_GAP, overlap + CORNER_GAP));
		};
		const schedule = () => {
			if (!frame) frame = window.requestAnimationFrame(update);
		};
		update();
		window.addEventListener("scroll", schedule, { passive: true });
		window.addEventListener("resize", schedule);
		// Page changes and accordions change the page height.
		const observer = new ResizeObserver(schedule);
		observer.observe(document.body);
		return () => {
			if (frame) window.cancelAnimationFrame(frame);
			window.removeEventListener("scroll", schedule);
			window.removeEventListener("resize", schedule);
			observer.disconnect();
		};
	}, []);
	return bottom;
}

export function B2Chat() {
	const bottom = useBottomAboveFooter();
	const { ready, chatOpen, setChatOpen, messages, addMessage, clearFollowUps } =
		useB2();
	const [mounted, setMounted] = useState(false);
	const [draft, setDraft] = useState("");
	const [thinking, setThinking] = useState(false);
	const windowRef = useRef<HTMLDivElement>(null);
	const buttonRef = useRef<HTMLDivElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const userOpened = useRef(false);

	// Window is in the DOM while open, and during the close animation.
	useEffect(() => {
		if (chatOpen) setMounted(true);
	}, [chatOpen]);

	// Open: animate the window in, move focus to the input.
	useEffect(() => {
		if (!chatOpen || !mounted) return;
		const win = windowRef.current;
		if (!win) return;
		if (userOpened.current) {
			inputRef.current?.focus();
			userOpened.current = false;
			if (!prefersReducedMotion()) {
				win.animate(
					[
						{ opacity: 0, transform: "translateY(8px) scale(0.96)" },
						{ opacity: 1, transform: "none" },
					],
					{ duration: 200, easing: EASE_ENTER },
				);
			}
		}
	}, [chatOpen, mounted]);

	// "Get help from a person" in the mobile top-bar menu opens the chat and
	// asks for a person, as the same button inside the chat does.
	useEffect(() => {
		const onHelp = () => {
			open();
			askForPerson("Get help from a person");
		};
		window.addEventListener("b2:get-help", onHelp);
		return () => window.removeEventListener("b2:get-help", onHelp);
	});

	// Escape closes.
	useEffect(() => {
		if (!chatOpen) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") close();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});

	// Keep the newest message in view if the reader was at the bottom.
	// biome-ignore lint/correctness/useExhaustiveDependencies: runs when messages change
	useEffect(() => {
		const list = listRef.current;
		if (!list) return;
		list.scrollTop = list.scrollHeight;
	}, [messages.length, thinking]);

	function open() {
		userOpened.current = true;
		const btn = buttonRef.current;
		if (btn && !prefersReducedMotion()) {
			btn.animate([{ opacity: 1 }, { opacity: 0 }], {
				duration: 120,
				easing: EASE_EXIT,
			});
		}
		setChatOpen(true);
	}

	function close() {
		const win = windowRef.current;
		const finish = () => {
			setChatOpen(false);
			setMounted(false);
			requestAnimationFrame(() => {
				const host = buttonRef.current?.querySelector("sgds-button");
				const inner = host?.shadowRoot?.querySelector("button");
				(inner ?? (host as HTMLElement | null))?.focus();
				if (buttonRef.current && !prefersReducedMotion()) {
					buttonRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
						duration: 200,
						delay: 60,
						easing: EASE_ENTER,
						fill: "backwards",
					});
				}
			});
		};
		if (!win || prefersReducedMotion()) {
			finish();
			return;
		}
		const anim = win.animate(
			[
				{ opacity: 1, transform: "none" },
				{ opacity: 0, transform: "translateY(8px) scale(0.98)" },
			],
			{ duration: 120, easing: EASE_EXIT, fill: "forwards" },
		);
		anim.onfinish = finish;
	}

	function ask(question: string, answer: string) {
		clearFollowUps();
		addMessage({ from: "user", text: question });
		setThinking(true);
		window.setTimeout(() => {
			setThinking(false);
			addMessage({ from: "assistant", text: answer, followUp: true });
		}, 600);
	}

	function askForPerson(label: string) {
		clearFollowUps();
		addMessage({ from: "user", text: label });
		setThinking(true);
		window.setTimeout(() => {
			setThinking(false);
			addMessage({ from: "assistant", text: HELP_REPLY });
		}, 600);
	}

	function submit(event: FormEvent) {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		setDraft("");
		const match = SUGGESTED.find(
			(s) => s.question.toLowerCase() === text.toLowerCase(),
		);
		ask(text, match ? match.answer : TYPED_REPLY);
	}

	if (!ready) return null;

	return (
		<>
			{!chatOpen ? (
				<div
					ref={buttonRef}
					className="b2-chat-float"
					style={{
						position: "fixed",
						right: "32px",
						bottom: `${bottom}px`,
						zIndex: 20,
						borderRadius: "999px",
						backgroundColor: "var(--sgds-surface-default)",
						boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.05)",
					}}
				>
					<SgdsButton
						variant="outline"
						className="b2-chat-button b2-only-desktop"
						onClick={open}
					>
						<SgdsIcon slot="leftIcon" name="star-ai" />
						Ask Deputyship guide
					</SgdsButton>
					{/* Mobile (below 768px, Jes 19 Dec): a round icon button. The
					    accessible name keeps the full label. */}
					<SgdsIconButton
						name="star-ai"
						variant="outline"
						tone="brand"
						size="lg"
						className="b2-chat-button b2-only-mobile"
						ariaLabel="Ask Deputyship guide"
						onClick={open}
					/>
				</div>
			) : null}

			{/* Mobile only (CSS): the page behind the chat sheet is dimmed;
			    selecting it closes the chat, like ×. */}
			{chatOpen ? (
				<div className="b2-chat-scrim" aria-hidden="true" onClick={close} />
			) : null}
			{mounted ? (
				<div
					ref={windowRef}
					className="b2-chat-window"
					role="dialog"
					aria-modal="false"
					aria-labelledby="b2-chat-title"
					style={{
						position: "fixed",
						right: "32px",
						bottom: `${bottom}px`,
						zIndex: 30,
						width: "400px",
						height: "600px",
						// Leave room for the sticky top bar (72px) above the window.
						maxHeight: `calc(100vh - ${bottom + 72 + 16}px)`,
						display: "flex",
						flexDirection: "column",
						transformOrigin: "bottom right",
						backgroundColor: "var(--sgds-surface-default)",
						border: "1px solid var(--sgds-border-color-muted)",
						borderRadius: "24px",
						boxShadow: "0px 4px 20px 0px rgba(0, 0, 0, 0.05)",
						overflow: "hidden",
					}}
				>
					{/* Header */}
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							padding: "16px 16px 16px 24px",
						}}
					>
						<span
							style={{
								display: "flex",
								color: "var(--sgds-primary-color-default)",
							}}
						>
							<SgdsIcon name="star-ai" size="md" />
						</span>
						<h2
							id="b2-chat-title"
							style={{
								flex: "1 0 0",
								margin: 0,
								fontSize: "16px",
								lineHeight: "24px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
							}}
						>
							Ask Deputyship guide
						</h2>
						{/* PLACEHOLDER — confirm against Figma: no accessible name for the close button. */}
						<button
							type="button"
							className="b2-chat-close"
							aria-label="Close Ask Deputyship guide"
							onClick={close}
						>
							<SgdsIcon name="cross" size="sm" />
						</button>
					</div>

					{/* Messages */}
					<div
						ref={listRef}
						aria-live="polite"
						style={{
							flex: "1 0 0",
							minHeight: 0,
							overflowY: "auto",
							display: "flex",
							flexDirection: "column",
							gap: "24px",
							padding: "8px 24px 16px",
						}}
					>
						{messages.length === 0 ? (
							<>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "8px",
									}}
								>
									<p
										style={{
											margin: 0,
											fontSize: "20px",
											lineHeight: "28px",
											fontWeight: 600,
											color: "var(--sgds-color-default)",
										}}
									>
										What would you like to know?
									</p>
									<p
										style={{
											margin: 0,
											fontSize: "16px",
											lineHeight: "24px",
											color: "var(--sgds-color-subtle)",
										}}
									>
										Ask about this page or any part of your application. Your
										answers are saved, and asking a question does not change
										them.
									</p>
								</div>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "8px",
									}}
								>
									<p
										style={{
											margin: 0,
											fontSize: "14px",
											lineHeight: "20px",
											color: "var(--sgds-color-subtle)",
										}}
									>
										You can ask:
									</p>
									{SUGGESTED.map((s) => (
										<SgdsButton
											key={s.question}
											variant="outline"
											size="sm"
											style={outlineSmall}
											onClick={() => ask(s.question, s.answer)}
										>
											{s.question}
										</SgdsButton>
									))}
								</div>
								<button
									type="button"
									className="b2-chat-help"
									onClick={() => askForPerson("Get help from a person")}
								>
									<SgdsIcon name="life-buoy" size="lg" />
									Get help from a person
								</button>
							</>
						) : (
							<>
								<p
									style={{
										margin: 0,
										fontSize: "14px",
										lineHeight: "20px",
										color: "var(--sgds-color-subtle)",
									}}
								>
									Your answers are saved. Asking a question does not change
									them.
								</p>
								{messages.map((m) =>
									m.from === "user" ? (
										<FadeIn key={m.id}>
											<div
												style={{ display: "flex", justifyContent: "flex-end" }}
											>
												<p
													style={{
														margin: 0,
														maxWidth: "85%",
														padding: "10px 16px",
														borderRadius: "20px",
														backgroundColor: "var(--sgds-bg-alternate)",
														fontSize: "16px",
														lineHeight: "24px",
														color: "var(--sgds-color-default)",
													}}
												>
													{m.text}
												</p>
											</div>
										</FadeIn>
									) : (
										<FadeIn key={m.id}>
											<div
												style={{
													display: "flex",
													flexDirection: "column",
													gap: "24px",
												}}
											>
												<p
													style={{
														margin: 0,
														fontSize: "16px",
														lineHeight: "24px",
														color: "var(--sgds-color-default)",
													}}
												>
													{m.text}
												</p>
												{m.followUp ? (
													<div
														style={{
															display: "flex",
															flexDirection: "column",
															gap: "12px",
														}}
													>
														<p
															style={{
																margin: 0,
																fontSize: "16px",
																lineHeight: "24px",
																fontWeight: 600,
																color: "var(--sgds-color-default)",
															}}
														>
															Did this answer your question?
														</p>
														<div style={{ display: "flex", gap: "12px" }}>
															<SgdsButton
																variant="outline"
																size="sm"
																onClick={() => clearFollowUps()}
															>
																Yes
															</SgdsButton>
															<SgdsButton
																variant="outline"
																size="sm"
																onClick={() =>
																	askForPerson("No, get help from a person")
																}
															>
																No, get help from a person
															</SgdsButton>
														</div>
													</div>
												) : null}
											</div>
										</FadeIn>
									),
								)}
								{thinking ? (
									<p
										style={{
											margin: 0,
											fontSize: "16px",
											lineHeight: "24px",
											color: "var(--sgds-color-subtle)",
										}}
									>
										<span aria-hidden="true">• • •</span>
										<span className="b2-sr-only">
											Deputyship guide is typing
										</span>
									</p>
								) : null}
							</>
						)}
					</div>

					{/* Composer */}
					<form
						onSubmit={submit}
						style={{
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: "12px",
							padding: "0 16px 16px",
						}}
					>
						<div className="b2-composer">
							<label htmlFor="b2-chat-input" className="b2-sr-only">
								Ask a question
							</label>
							<input
								ref={inputRef}
								id="b2-chat-input"
								type="text"
								placeholder="Ask a question"
								autoComplete="off"
								value={draft}
								onChange={(event) => setDraft(event.target.value)}
							/>
							{/* PLACEHOLDER — confirm against Figma: no accessible name for Send. */}
							<button
								type="submit"
								className="b2-composer-send"
								aria-label="Send"
								disabled={thinking}
							>
								<SgdsIcon name="arrow-up" size="md" />
							</button>
						</div>
						<p
							style={{
								margin: 0,
								fontSize: "14px",
								lineHeight: "20px",
								color: "var(--sgds-color-subtle)",
							}}
						>
							Deputyship guide cannot give legal advice.
						</p>
					</form>
				</div>
			) : null}
		</>
	);
}
