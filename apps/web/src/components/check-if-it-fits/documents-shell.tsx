"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useRelevantPersons } from "../../lib/check-if-it-fits/relevant-persons-state";
import { useYourDetails } from "../../lib/check-if-it-fits/your-details-state";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import type {
	MedicalReportSubTaskStatus,
	OrdersAndDocumentsSubTaskStatus,
} from "./check-if-it-fits-shell";
import { CheckIfItFitsShell } from "./check-if-it-fits-shell";

/**
 * Wraps CheckIfItFitsShell with the chat message and progress header shared
 * by every screen in the "Orders and documents" sub-flow (S09a-j). Unlike
 * MedicalReportGuideShell/YourDetailsGuideShell/RelevantPersonsGuideShell,
 * the "N of 4 done" progress label/value genuinely differs screen to screen
 * here (0/4 while adding documents, 3/4 while waiting on the report, 4/4
 * once it's filed) — the Figma file shows the sub-task counts changing
 * across S09a through S09f — so both are required props here rather than
 * defaulted.
 */
export function DocumentsShell({
	chatMessage,
	userMessage,
	progressSectionLabel,
	progressLabel,
	progressValue,
	medicalReportStatus = "not-filed-yet",
	ordersAndDocumentsStatus = "you-are-here",
	showBackToPlan = false,
	progressPlacement = "chat",
	beforeProgress,
	children,
}: {
	chatMessage: ReactNode;
	userMessage?: ReactNode;
	progressSectionLabel: string;
	progressLabel: string;
	progressValue: number;
	medicalReportStatus?: MedicalReportSubTaskStatus;
	ordersAndDocumentsStatus?: OrdersAndDocumentsSubTaskStatus;
	showBackToPlan?: boolean;
	progressPlacement?: "top-bar" | "chat" | "chat-top" | "none";
	/** Extra content shown first in the chat column (e.g. a time-skip divider). */
	beforeProgress?: ReactNode;
	children: ReactNode;
}) {
	const router = useRouter();

	// Real progress, not the normal path (repo QA #47).
	const { status: yourDetailsStatus } = useYourDetails();
	const { status: relevantPersonsStatus } = useRelevantPersons();
	return (
		<CheckIfItFitsShell
			chatMessage={chatMessage}
			userMessage={userMessage}
			progressSectionLabel={progressSectionLabel}
			progressLabel={progressLabel}
			progressValue={progressValue}
			sidebarStage="prepare-4-things"
			medicalReportStatus={medicalReportStatus}
			yourDetailsStatus={yourDetailsStatus === "done" ? "done" : "not-started"}
			relevantPersonsStatus={
				relevantPersonsStatus === "done" ? "done" : "not-started"
			}
			ordersAndDocumentsStatus={ordersAndDocumentsStatus}
			progressPlacement={progressPlacement}
			beforeProgress={
				showBackToPlan || beforeProgress ? (
					<>
						{showBackToPlan ? (
							<SgdsButton
								variant="ghost"
								ariaLabel="Back to My plan"
								onClick={() =>
									router.push("/check-if-it-fits/medical-report-guide/plan")
								}
							>
								<SgdsIcon slot="leftIcon" name="arrow-left" />
								Back to My plan
							</SgdsButton>
						) : null}
						{beforeProgress}
					</>
				) : null
			}
		>
			{children}
		</CheckIfItFitsShell>
	);
}
