"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { CheckIfItFitsShell } from "./check-if-it-fits-shell";

/**
 * Wraps CheckIfItFitsShell with the chat message and progress header shared
 * by every screen inside the "Your details" guide (S06g/h/i) — only the
 * chat message text and step count differ between screens.
 */
export function YourDetailsGuideShell({
	chatMessage,
	userMessage,
	progressLabel,
	progressValue = 0,
	showBackToPlan = false,
	children,
}: {
	chatMessage: ReactNode;
	userMessage?: ReactNode;
	progressLabel: string;
	progressValue?: number;
	showBackToPlan?: boolean;
	children: ReactNode;
}) {
	const router = useRouter();

	return (
		<CheckIfItFitsShell
			chatMessage={chatMessage}
			userMessage={userMessage}
			progressSectionLabel="YOUR DETAILS"
			progressLabel={progressLabel}
			progressValue={progressValue}
			composerAttach
			sidebarStage="prepare-4-things"
			medicalReportStatus="not-filed-yet"
			yourDetailsStatus="you-are-here"
			beforeProgress={
				showBackToPlan ? (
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
				) : null
			}
		>
			{children}
		</CheckIfItFitsShell>
	);
}
