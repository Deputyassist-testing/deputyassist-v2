"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useMedicalReportGuide } from "../../lib/check-if-it-fits/medical-report-guide-state";
import {
	clearWorkingArrival,
	markWorkingArrival,
	peekWorkingArrival,
} from "../../lib/motion/arrival";
import {
	chatStackFor,
	clearChatStack,
	pushCurrentChatTurn,
	setCurrentChatTurn,
} from "../../lib/motion/chat-stack";
import {
	clearEnterClass,
	prefersReducedMotion,
	swipeOut,
} from "../../lib/motion/swipe";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { PastTurns } from "./chat-turns";
import { ChatWorkingIndicator } from "./chat-working-indicator";
import {
	CheckIfItFitsShell,
	type MedicalReportSubTaskStatus,
	type OrdersAndDocumentsSubTaskStatus,
	type RelevantPersonsSubTaskStatus,
	type YourDetailsSubTaskStatus,
} from "./check-if-it-fits-shell";

/*
 * Shell for every screen in Get the medical report (Figma section
 * "Get the medical report · S06a to S06f", page "[Jes WIP] After UT report").
 *
 * Layout from Figma's "Chat column": 48px between turns, in this order:
 * optional "Back to My plan" (ghost), progress, the user's echoed message,
 * Deputyship helper's reply, then the card(s), also 48px apart. The composer has
 * the paperclip (Attach on in step 2).
 *
 * Working arrival (Figma "S06 · Loading" frames and the Motion table): after
 * "Start here", the 3 "what the doctor said" buttons or "Add report", the
 * user's message shows with the working indicator about 45% down; the reply
 * and the card then replace it (fade 120ms). The prototype uses a timed
 * 1.2s wait; real timing follows the reply.
 */

const WORKING_MS = 1200;

export const MEDICAL_REPORT_ROUTES = {
	plan: "/check-if-it-fits/medical-report-guide/plan",
	guide: (step: number) =>
		`/check-if-it-fits/medical-report-guide/get-the-report/step-${step}`,
	fileItYourself: (step: number) =>
		`/check-if-it-fits/medical-report-guide/file-it-yourself/step-${step}`,
	mayNotNeedDeputy: (step: number) =>
		`/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-${step}`,
	upload: "/check-if-it-fits/medical-report-guide/upload",
} as const;

/**
 * Go to the next screen through the working indicator: the card swipes out
 * (left), then the next screen shows the echoed message and "Working on
 * your answer" before the reply.
 */
export function useWorkingNavigation() {
	const router = useRouter();
	/**
	 * `stack: true` keeps the turn on screen above the next one (the reply
	 * depends on what the user just said). Without it the stack is cleared.
	 */
	return (href: string, options?: { stack?: boolean }) => {
		if (options?.stack) pushCurrentChatTurn();
		else clearChatStack();
		const from =
			typeof document !== "undefined" ? document.activeElement : null;
		swipeOut(from, "forward", () => {
			// The reply and card fade in after the indicator; no swipe-in.
			clearEnterClass();
			markWorkingArrival();
			router.push(href);
		});
	};
}

export function MedicalReportGuideShell({
	chatMessage,
	userMessage,
	progressSectionLabel = "GET THE MEDICAL REPORT",
	progressLabel = "0 of 4 done",
	progressValue = 0,
	medicalReportStatus = "you-are-here",
	yourDetailsStatus = "not-started",
	relevantPersonsStatus = "not-started",
	ordersAndDocumentsStatus = "not-started",
	showBackToPlan = false,
	cardLabel,
	children,
}: {
	chatMessage: ReactNode;
	userMessage?: ReactNode;
	progressSectionLabel?: string;
	progressLabel?: string;
	progressValue?: number;
	medicalReportStatus?: MedicalReportSubTaskStatus;
	yourDetailsStatus?: YourDetailsSubTaskStatus;
	relevantPersonsStatus?: RelevantPersonsSubTaskStatus;
	ordersAndDocumentsStatus?: OrdersAndDocumentsSubTaskStatus;
	showBackToPlan?: boolean;
	/** One line standing in for the card when this turn is stacked. */
	cardLabel?: string;
	children: ReactNode;
}) {
	const router = useRouter();
	const pathname = usePathname();
	const { setPlanUserMessage } = useMedicalReportGuide();
	const turnAnchorRef = useRef<HTMLDivElement>(null);
	const [pastTurns] = useState(() => chatStackFor(pathname));
	const [arrivedWorking] = useState(peekWorkingArrival);
	const [working, setWorking] = useState(arrivedWorking);

	// Register the turn on screen so the next stacked click can keep it.
	useEffect(() => {
		if (pathname.endsWith("/plan")) {
			clearChatStack();
			setCurrentChatTurn(null);
			return;
		}
		setCurrentChatTurn({
			fromPath: pathname,
			userMessage,
			reply: chatMessage,
			cardLabel,
		});
	}, [pathname, userMessage, chatMessage, cardLabel]);

	// A stacked turn: bring the new turn into view. When the working indicator
	// is done, move focus to the card title so keyboard and screen reader users
	// land on the new reply.
	const hasPast = pastTurns.length > 0;
	useEffect(() => {
		if (!hasPast) return;
		turnAnchorRef.current?.scrollIntoView({
			block: "start",
			behavior: working || prefersReducedMotion() ? "auto" : "smooth",
		});
		if (!working) {
			const heading = document.querySelector<HTMLElement>(
				"[data-card] h2, [data-card] h3",
			);
			if (heading) {
				if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
				heading.focus({ preventScroll: true });
			}
		}
	}, [hasPast, working]);

	useEffect(() => {
		clearWorkingArrival();
		if (!arrivedWorking) return;
		const timer = window.setTimeout(() => setWorking(false), WORKING_MS);
		return () => window.clearTimeout(timer);
	}, [arrivedWorking]);

	return (
		<CheckIfItFitsShell
			chatMessage={
				<span className={arrivedWorking ? "da-fade-120" : undefined}>
					{chatMessage}
				</span>
			}
			userMessage={userMessage}
			progressSectionLabel={progressSectionLabel}
			progressLabel={progressLabel}
			progressValue={progressValue}
			progressPlacement="chat-top"
			chatGap={48}
			composerAttach
			sidebarStage="prepare-4-things"
			medicalReportStatus={medicalReportStatus}
			yourDetailsStatus={yourDetailsStatus}
			relevantPersonsStatus={relevantPersonsStatus}
			ordersAndDocumentsStatus={ordersAndDocumentsStatus}
			working={working ? <ChatWorkingIndicator /> : undefined}
			beforeProgress={
				<>
					<PastTurns turns={pastTurns} />
					{pastTurns.length > 0 ? <div ref={turnAnchorRef} /> : null}
					{showBackToPlan ? (
						<div>
							<SgdsButton
								variant="ghost"
								ariaLabel="Back to My plan"
								onClick={() => {
									setPlanUserMessage("Back to My plan");
									router.push(MEDICAL_REPORT_ROUTES.plan);
								}}
							>
								<SgdsIcon slot="leftIcon" name="arrow-left" />
								Back to My plan
							</SgdsButton>
						</div>
					) : null}
				</>
			}
		>
			<div
				className={arrivedWorking ? "da-fade-120" : undefined}
				style={{ display: "flex", flexDirection: "column", gap: "48px" }}
			>
				{children}
			</div>
		</CheckIfItFitsShell>
	);
}
