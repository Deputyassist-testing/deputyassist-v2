"use client";

import type { ReactNode } from "react";
import { useRelevantPersons } from "../../lib/check-if-it-fits/relevant-persons-state";
import { useYourDetails } from "../../lib/check-if-it-fits/your-details-state";
import { CheckIfItFitsShell } from "./check-if-it-fits-shell";

/**
 * Wraps CheckIfItFitsShell with the chat message and progress header shared
 * by every screen inside the "Orders" guide (S08a-m) — only the chat
 * message text, step label and progress value differ between screens.
 */
export function OrdersGuideShell({
	chatMessage,
	userMessage,
	progressLabel,
	progressValue,
	children,
}: {
	chatMessage?: ReactNode;
	userMessage?: ReactNode;
	progressLabel: string;
	progressValue: number;
	children: ReactNode;
}) {
	// Real progress, not the normal path (repo QA #47).
	const { status: yourDetailsStatus } = useYourDetails();
	const { status: relevantPersonsStatus } = useRelevantPersons();
	return (
		<CheckIfItFitsShell
			chatMessage={chatMessage}
			userMessage={userMessage}
			progressSectionLabel="ORDERS AND DOCUMENTS"
			progressLabel={progressLabel}
			progressValue={progressValue}
			sidebarStage="prepare-4-things"
			medicalReportStatus="not-filed-yet"
			yourDetailsStatus={yourDetailsStatus === "done" ? "done" : "not-started"}
			relevantPersonsStatus={
				relevantPersonsStatus === "done" ? "done" : "not-started"
			}
			ordersAndDocumentsStatus="you-are-here"
			// No "Back to My plan" on the Orders screens (Jes, 1 Dec; repo QA #7).
			// Topic pages and S08g use "Back to all orders" inside the card.
		>
			{children}
		</CheckIfItFitsShell>
	);
}
