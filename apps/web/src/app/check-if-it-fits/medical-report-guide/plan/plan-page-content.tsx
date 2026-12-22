"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import {
	MEDICAL_REPORT_ROUTES,
	MedicalReportGuideShell,
	useWorkingNavigation,
} from "../../../../components/check-if-it-fits/medical-report-guide-shell";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import { useOrders } from "../../../../lib/check-if-it-fits/orders-state";
import { useRelevantPersons } from "../../../../lib/check-if-it-fits/relevant-persons-state";
import { useYourDetails } from "../../../../lib/check-if-it-fits/your-details-state";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
} from "../../../../lib/sgds/dynamic-components";

/*
 * My plan: the 4 things to prepare in step 2. One route, three Figma frames:
 *
 * - S06a · Your plan: 4 things to prepare (3989:63740) — first arrival.
 * - S06a · State · Doctor is preparing it (4052:23929) — Q7 answer was
 *   "A doctor is preparing it": medical report shows "Not filed yet",
 *   Relevant persons is suggested next, Continue opens the guide at the
 *   "what the doctor said" step.
 * - S06b · Your plan: back while waiting for the doctor (3989:64386) —
 *   after "My doctor will file it on iFAMS" or "Back to My plan".
 *
 * Figma spacing: S06a cards are 16 apart, all with 24 padding. On S06b and
 * the doctor-preparing state the cards are 24 apart, and the Medical report,
 * Relevant persons and Orders cards have 16 top/bottom padding (Your details
 * keeps 24). Kept as drawn; flagged to the designer.
 */

type ButtonSpec = {
	label: string;
	variant: "primary" | "outline";
	onClick: () => void;
};

function TaskCard({
	title,
	badges,
	description,
	facts,
	button,
	paddingY = 24,
}: {
	title: string;
	badges: ReactNode;
	description: string;
	facts: string;
	button: ButtonSpec;
	paddingY?: 16 | 24;
}) {
	return (
		<section
			aria-label={title}
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "24px",
				width: "100%",
				padding: `${paddingY}px 24px`,
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "20px",
				backgroundColor: "var(--sgds-surface-default)",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "10px",
					flexWrap: "wrap",
				}}
			>
				<h3
					style={{
						fontSize: "20px",
						lineHeight: "26px",
						fontWeight: 600,
						letterSpacing: "-0.4px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</h3>
				{badges}
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				<p
					style={{
						fontSize: "16px",
						lineHeight: "22px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					{description}
				</p>
				<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
					<p
						style={{
							flex: "1 0 0",
							minWidth: 0,
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{facts}
					</p>
					<SgdsButton
						variant={button.variant}
						ariaLabel={`${button.label}: ${title}`}
						onClick={button.onClick}
					>
						{button.label}
					</SgdsButton>
				</div>
			</div>
		</section>
	);
}

const subtleAlertStyle = {
	// Figma's plan alerts use color-subtle for the title and body.
	"--sgds-body-color-default": "var(--sgds-color-subtle)",
} as CSSProperties;

function NotStartedBadge() {
	return (
		<SgdsBadge variant="neutral" outlined>
			Not started
		</SgdsBadge>
	);
}

function DoneBadge() {
	return (
		<SgdsBadge variant="success" outlined>
			Done
		</SgdsBadge>
	);
}

export function PlanPageContent() {
	const router = useRouter();
	const goWorking = useWorkingNavigation();
	const {
		planStatus,
		guideStartedOn,
		guideStep,
		planUserMessage,
		doctorWillFile,
		reportFiled,
	} = useMedicalReportGuide();
	const { medicalReport } = useCheckIfItFits();
	const {
		status: yourDetailsStatus,
		justSaved: yourDetailsJustSaved,
		clearJustSaved: clearYourDetailsJustSaved,
	} = useYourDetails();
	const { status: relevantPersonsStatus } = useRelevantPersons();
	const { status: ordersStatus } = useOrders();

	const isBackWhileWaiting = planStatus === "in-progress";
	const isDoctorPreparing =
		!isBackWhileWaiting && medicalReport === "doctor-preparing";
	const isFirstVisit = !isBackWhileWaiting && !isDoctorPreparing;

	const isYourDetailsDone = yourDetailsStatus === "done";
	const isRelevantPersonsDone = relevantPersonsStatus === "done";
	const isOrdersAndDocumentsDone = ordersStatus === "done";

	const doneCount = [
		reportFiled,
		isYourDetailsDone,
		isRelevantPersonsDone,
		isOrdersAndDocumentsDone,
	].filter(Boolean).length;

	const cardPaddingY = isFirstVisit ? 24 : 16;
	const relevantPersonsSuggested = !isFirstVisit && !isRelevantPersonsDone;

	const medicalReportCard = isFirstVisit ? (
		<TaskCard
			title="Medical report (Form 61)"
			badges={
				<>
					<SgdsBadge variant="primary" outlined>
						Suggested first
					</SgdsBadge>
					<NotStartedBadge />
				</>
			}
			description="A doctor checks if the patient can make their own decisions. The court needs this report."
			facts="Time: Usually 4 to 12 weeks, plus waiting time"
			button={{
				label: "Start here",
				variant: "primary",
				// The guide marks itself started when it opens. Marking it here
				// flipped this page to S06b for a moment before it moved on (repo
				// QA #1).
				onClick: () => goWorking(MEDICAL_REPORT_ROUTES.guide(1)),
			}}
		/>
	) : (
		<TaskCard
			title="Medical report (Form 61)"
			paddingY={cardPaddingY}
			badges={
				reportFiled ? (
					<SgdsBadge variant="success" outlined>
						Filed
					</SgdsBadge>
				) : (
					<SgdsBadge variant="warning" outlined>
						Not filed yet
					</SgdsBadge>
				)
			}
			description={
				reportFiled
					? // PLACEHOLDER — confirm against Figma: no card copy for after
						// "Add report".
						"You added the medical report (Form 61)."
					: isDoctorPreparing
						? "The doctor is preparing the report. After the visit, come back and tell us what the doctor said."
						: doctorWillFile
							? "Your doctor will file the report on iFAMS. You do not need to do anything for it now. You can check the status in My plan."
							: "You started the guide. Next: see the doctor. After the visit, come back and tell us what the doctor said."
			}
			facts={
				isDoctorPreparing || !guideStartedOn
					? "Time: Usually 4 to 12 weeks, plus waiting time"
					: `Started ${guideStartedOn} · Time: Usually 4 to 12 weeks, plus waiting time`
			}
			button={{
				// "Edit" reopens step 4, to change what the doctor said.
				label: reportFiled || doctorWillFile ? "Edit" : "Continue",
				variant: "outline",
				onClick: () =>
					reportFiled
						? router.push(MEDICAL_REPORT_ROUTES.upload)
						: // Doctor preparing: open at the "what the doctor said" step.
							// S06b: reopen at the last step seen.
							router.push(
								MEDICAL_REPORT_ROUTES.guide(isDoctorPreparing ? 4 : guideStep),
							),
			}}
		/>
	);

	// S06a: the alert sits 16px under the cards (same group). S06b: it is
	// its own chat block, 48px under the cards.
	const planAlert = isBackWhileWaiting ? (
		<SgdsAlert
			show
			variant="neutral"
			outlined
			title="Your medical report guide is saved"
			style={subtleAlertStyle}
		>
			<InfoIcon slot="icon" />
			{doctorWillFile
				? "Select Edit on the medical report to change what the doctor said. You need to submit and pay within six months of the report date."
				: "Select Continue on the medical report to go back to the guide, or tell us what the doctor said. The report is valid for 6 months."}
		</SgdsAlert>
	) : (
		<SgdsAlert
			show
			variant="neutral"
			outlined
			title="While you wait for the doctor"
			style={subtleAlertStyle}
		>
			<InfoIcon slot="icon" />
			{isDoctorPreparing
				? "You can start the other 3 things. The medical report is valid for 6 months. Start early so you can submit in time."
				: "You can start the other 3 things. The medical report is valid for 6 months. Start early so you can submit in time."}
		</SgdsAlert>
	);

	return (
		<MedicalReportGuideShell
			chatMessage={
				isYourDetailsDone && yourDetailsJustSaved
					? // S06j (Figma 3989:79520): back on My plan after Your details.
						`Your details and the patient’s details are saved. You can edit them any time before you apply. You have ${4 - doneCount} ${4 - doneCount === 1 ? "thing" : "things"} left to prepare.`
					: isBackWhileWaiting && reportFiled
						? // PLACEHOLDER — confirm against Figma: no S06b copy for after
							// "Add report"; this is a stand-in.
							"Your medical report is added. Start the other 3 things."
						: isBackWhileWaiting && doctorWillFile
							? "Your doctor will file the medical report on iFAMS. You do not need to do anything for it now. While you wait, start the other three things."
							: isBackWhileWaiting
								? "Your medical report is not filed yet. While you wait, start the other 3 things. You can go back to the guide any time."
								: isDoctorPreparing
									? "You said a doctor is preparing the medical report. While you wait, start the other 3 things."
									: "You have 4 things to prepare. Start with the medical report. It takes the longest. Do the other 3 while you wait."
			}
			userMessage={isBackWhileWaiting ? planUserMessage : undefined}
			progressSectionLabel="STEP 2 · PREPARE 4 THINGS"
			progressLabel={`${doneCount} of 4 done`}
			progressValue={(doneCount / 4) * 100}
			medicalReportStatus={
				reportFiled ? "filed" : isFirstVisit ? "not-started" : "not-filed-yet"
			}
			yourDetailsStatus={isYourDetailsDone ? "done" : "not-started"}
			relevantPersonsStatus={isRelevantPersonsDone ? "done" : "not-started"}
			ordersAndDocumentsStatus={
				isOrdersAndDocumentsDone ? "done" : "not-started"
			}
		>
			{/* Leaving My plan for any task ends the S06j "saved" reply. */}
			<div
				onClickCapture={(event) => {
					if ((event.target as HTMLElement).closest("sgds-button"))
						clearYourDetailsJustSaved();
				}}
				style={{
					display: "flex",
					flexDirection: "column",
					gap: isFirstVisit ? "16px" : "24px",
				}}
			>
				{medicalReportCard}
				<TaskCard
					title="Your details and the patient’s details"
					badges={isYourDetailsDone ? <DoneBadge /> : <NotStartedBadge />}
					description="Check your details from Singpass. Add the patient’s details from their NRIC."
					facts={
						isYourDetailsDone
							? "Saved. Edit them any time before you apply."
							: "Time: About 5 minutes"
					}
					button={{
						label: isYourDetailsDone ? "Edit" : "Start",
						variant: "outline",
						onClick: () =>
							router.push("/check-if-it-fits/your-details/applicant"),
					}}
				/>
				<TaskCard
					title="Relevant persons"
					paddingY={cardPaddingY}
					badges={
						isRelevantPersonsDone ? (
							<DoneBadge />
						) : relevantPersonsSuggested ? (
							<>
								<SgdsBadge variant="primary" outlined>
									Suggested next
								</SgdsBadge>
								<NotStartedBadge />
							</>
						) : (
							<NotStartedBadge />
						)
					}
					description="Tell us about the patient’s close family. The court will ask them to give consent."
					facts={
						isBackWhileWaiting
							? "Cost: Free · Time: About 10 minutes"
							: "Time: About 10 minutes"
					}
					button={{
						label: isRelevantPersonsDone ? "Edit" : "Start",
						variant: relevantPersonsSuggested ? "primary" : "outline",
						onClick: () =>
							router.push("/check-if-it-fits/relevant-persons/overview"),
					}}
				/>
				<TaskCard
					title="Orders and documents"
					paddingY={cardPaddingY}
					badges={
						isOrdersAndDocumentsDone ? <DoneBadge /> : <NotStartedBadge />
					}
					description="Choose what you need to do for the patient. Then get the documents."
					facts={
						isBackWhileWaiting
							? "Cost: Free · Time: About 20 minutes, plus finding documents"
							: "Time: About 20 minutes, plus finding documents"
					}
					button={{
						label: isOrdersAndDocumentsDone ? "Edit" : "Start",
						variant: "outline",
						onClick: () => router.push("/check-if-it-fits/orders/duties"),
					}}
				/>
				{isFirstVisit ? planAlert : null}
			</div>

			{isFirstVisit ? null : planAlert}
		</MedicalReportGuideShell>
	);
}
