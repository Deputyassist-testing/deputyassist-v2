"use client";

import type { ReactNode } from "react";
import { useYourDetails } from "../../lib/check-if-it-fits/your-details-state";
import { CheckIfItFitsShell } from "./check-if-it-fits-shell";

/**
 * Wraps CheckIfItFitsShell with the chat message and progress header shared
 * by every screen inside the "Relevant persons" guide (S07a-g) — only the
 * chat message text and step count differ between screens.
 */
export function RelevantPersonsGuideShell({
	chatMessage,
	userMessage,
	progressLabel,
	children,
}: {
	chatMessage: ReactNode;
	userMessage?: ReactNode;
	progressLabel: string;
	children: ReactNode;
}) {
	// Real progress, not the normal path (repo QA #47): Your details shows
	// Done only once the user has finished it.
	const { status: yourDetailsStatus } = useYourDetails();
	return (
		<CheckIfItFitsShell
			chatMessage={chatMessage}
			userMessage={userMessage}
			progressSectionLabel="RELEVANT PERSONS"
			progressLabel={progressLabel}
			// Figma S07a, S07b-0 and S07d all show the first quarter filled.
			progressValue={25}
			sidebarStage="prepare-4-things"
			medicalReportStatus="not-filed-yet"
			yourDetailsStatus={yourDetailsStatus === "done" ? "done" : "not-started"}
			relevantPersonsStatus="you-are-here"
		>
			{children}
		</CheckIfItFitsShell>
	);
}
