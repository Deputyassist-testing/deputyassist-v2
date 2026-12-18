"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
	PastTurns,
	UserMessage,
} from "../../../../components/check-if-it-fits/chat-turns";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import {
	cardSectionHeadingStyle,
	DocumentRowButton,
	DocumentRowCard,
} from "../../../../components/check-if-it-fits/document-row-card";
import { DocumentsShell } from "../../../../components/check-if-it-fits/documents-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { useBankStatementsNeeded } from "../../../../lib/check-if-it-fits/bank-statements-needed";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	countDocumentsAdded,
	documentsSummaryText,
	useDocuments,
} from "../../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import { useSuccessorDocuments } from "../../../../lib/check-if-it-fits/successor-deputies";
import { SgdsAlert, SgdsButton } from "../../../../lib/sgds/dynamic-components";

/*
 * The "3 of 4 done" summary, one route with in-page states (Figma section
 * "Documents and waiting · S09a to S09j", 3989:72868):
 * - S09e · 3 of 4 done: waiting for the report (3989:73293)
 * - S09e · Loading · Checking the report status (3989:74481) and
 *   S09e · Loading · After "See status" (3989:75544): the button shows the
 *   SGDS loading state, the other card buttons are disabled, then S09d.
 * - S09f-1 · Report filed: select "See status" (3989:73557), the same screen
 *   after "Continue while I wait" on S09d, and its loading state (3989:75099).
 * - S09f-2 · After "See status": report filed message (3989:73696): the
 *   "A few days later · 20 Oct 2026" divider stands in for the time skip.
 * - S09f · Ready to fill in the form (3989:73839): arriving when the report
 *   is already filed. Nothing in Figma links to it (to confirm).
 *
 * iFAMS only tells us "Not filed yet" or "Filed" (Austin), so nothing here
 * suggests a state in between.
 */

/** Prototype only: how long the status check takes. */
const CHECK_STATUS_MS = 1500;

const dividerLineStyle = {
	flex: "1 0 0",
	height: "1px",
	backgroundColor: "var(--sgds-primary-border-color-muted, #e1dafa)",
};

function TimeSkipDivider() {
	return (
		<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
			<span style={dividerLineStyle} />
			<span
				style={{
					fontSize: "14px",
					lineHeight: "20px",
					color: "var(--sgds-color-default)",
					whiteSpace: "nowrap",
				}}
			>
				A few days later · 20 Oct 2026
			</span>
			<span style={dividerLineStyle} />
		</div>
	);
}

const WAITING_MESSAGE =
	"You have completed the preparation. Once the doctor files the medical report, you can start the form.";

export function ReadyPageContent() {
	const router = useRouter();
	const { otherDeputy } = useCheckIfItFits();
	const { documents, reportStatusChecks, recordReportStatusCheck } =
		useDocuments();
	const { reportFiled, markReportFiled } = useMedicalReportGuide();
	const [isCheckingStatus, setIsCheckingStatus] = useState(false);
	// Set when the report turns filed on this visit (S09f-2), as opposed to
	// arriving with it already filed (S09f).
	const [justFiled, setJustFiled] = useState(false);
	const timer = useRef<number | null>(null);
	const dividerRef = useRef<HTMLDivElement>(null);

	useEffect(
		() => () => {
			if (timer.current) window.clearTimeout(timer.current);
		},
		[],
	);

	// S09f-2: scroll the divider to the top of the chat and move focus to
	// the "Good news" message.
	useEffect(() => {
		if (!justFiled) return;
		const divider = dividerRef.current;
		if (!divider) return;
		divider.scrollIntoView({ block: "start", behavior: "smooth" });
		const reply = divider.parentElement?.querySelector<HTMLElement>("p");
		if (reply) {
			reply.tabIndex = -1;
			reply.focus({ preventScroll: true });
		}
	}, [justFiled]);

	const bank = useBankStatementsNeeded();
	const successorRows = useSuccessorDocuments();
	const counts = countDocumentsAdded(
		documents,
		otherDeputy === "yes",
		bank.slots,
		successorRows.map((row) => row.key),
	);

	const handleCheckStatus = () => {
		if (isCheckingStatus) return;
		setIsCheckingStatus(true);
		timer.current = window.setTimeout(() => {
			setIsCheckingStatus(false);
			if (reportStatusChecks === 0) {
				// First check: not filed yet → S09d.
				recordReportStatusCheck();
				router.push("/check-if-it-fits/documents/medical-report-status");
				return;
			}
			// Later check: stands in for the time skip → S09f-2.
			recordReportStatusCheck();
			markReportFiled();
			setJustFiled(true);
		}, CHECK_STATUS_MS);
	};

	const isFiled = reportFiled;
	const busy = isCheckingStatus;

	const chatMessage = justFiled
		? "The doctor has filed the medical report. iFAMS sent you an SMS with the report number MR 123/2026 (sample)."
		: isFiled
			? "The doctor has filed the medical report. You can now start the form."
			: WAITING_MESSAGE;

	return (
		<DocumentsShell
			chatMessage={chatMessage}
			beforeProgress={
				justFiled ? (
					// Stacked: the "waiting" turn stays above (read-only), then what the
					// user pressed, then the time skip and the "Good news" reply.
					<div
						style={{ display: "flex", flexDirection: "column", gap: "48px" }}
					>
						<PastTurns
							turns={[
								{
									reply: WAITING_MESSAGE,
									cardLabel: "Step 3 done · Waiting for the medical report",
								},
							]}
						/>
						<UserMessage>See status</UserMessage>
						<div ref={dividerRef}>
							<TimeSkipDivider />
						</div>
					</div>
				) : null
			}
			progressSectionLabel="STEP 2 · PREPARE 4 THINGS"
			progressLabel={
				isFiled ? "Ready to fill in the form" : "Waiting for the medical report"
			}
			progressValue={100}
			// S09f-2 has no progress row in Figma; S09f and S09e do.
			progressPlacement={justFiled ? "none" : "chat"}
			medicalReportStatus={isFiled ? "filed" : "not-filed-yet"}
			ordersAndDocumentsStatus="done"
		>
			<section aria-labelledby="ready-title" aria-busy={busy} style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "14px",
							lineHeight: "21px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						STEP 3 DONE
					</p>
					<h2
						id="ready-title"
						data-question-heading
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{isFiled
							? "You are ready to fill in the form"
							: "Three of four things are done. Next, wait for the doctor to file the medical report."}
					</h2>
					<p
						style={{
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{isFiled
							? "You can edit any of this later. You can start the form now."
							: "You can start the form once the doctor has filed the medical report. iFAMS sends you an SMS with the report number."}
					</p>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h3 style={cardSectionHeadingStyle}>WHAT YOU HAVE DONE</h3>
					{/*
            PLACEHOLDER — confirm against Figma: "Your answers", "Relevant
            persons" and "Orders you chose" use Figma's sample copy ("Tan Mei
            Hua cannot be reached", "3 orders") rather than live answers.
            Logged in designer-to-dev-handoff.md.
          */}
					<div
						style={{ display: "flex", flexDirection: "column", gap: "12px" }}
					>
						<DocumentRowCard
							title="Your answers"
							description="Saved. One thing needs follow-up: Tan Mei Hua cannot be reached."
							badgeLabel="Saved"
							badgeVariant="neutral"
							action={
								<DocumentRowButton
									label="Review"
									ariaLabel="Review your answers"
									disabled={busy}
									onClick={() =>
										router.push("/check-if-it-fits/your-details/applicant")
									}
								/>
							}
						/>
						<DocumentRowCard
							title="Relevant persons"
							description="David Tan gets a consent link. Tan Mei Hua cannot be reached. Sunrise Nursing Home gets a notice."
							badgeLabel="Follow-up needed"
							badgeVariant="warning"
							action={
								<DocumentRowButton
									label="Review"
									ariaLabel="Review relevant persons"
									disabled={busy}
									onClick={() =>
										router.push("/check-if-it-fits/relevant-persons/overview")
									}
								/>
							}
						/>
						<DocumentRowCard
							title="Orders you chose"
							description="3 orders. You can still edit them."
							badgeLabel="Done"
							badgeVariant="success"
							action={
								<DocumentRowButton
									label="Review"
									ariaLabel="Review the orders you chose"
									disabled={busy}
									onClick={() => router.push("/check-if-it-fits/orders/check")}
								/>
							}
						/>
						<DocumentRowCard
							title="Documents"
							description={documentsSummaryText(counts, "summary")}
							badgeLabel={`${counts.addedCount} of ${counts.totalCount}`}
							badgeVariant={
								counts.addedCount === counts.totalCount ? "success" : "warning"
							}
							action={
								<DocumentRowButton
									label="Add more"
									ariaLabel="Add more documents"
									plusIcon
									disabled={busy}
									onClick={() =>
										router.push("/check-if-it-fits/documents/overview")
									}
								/>
							}
						/>
						<DocumentRowCard
							title="Medical report"
							description={
								isFiled
									? "Filed by the doctor on 20 Oct 2026. Report number MR 123/2026 (sample). Valid for six months."
									: "Not filed yet. iFAMS sends you an SMS with the report number when the doctor files it."
							}
							badgeLabel={isFiled ? "Filed" : "Not filed yet"}
							badgeVariant={isFiled ? "success" : "warning"}
							action={
								isFiled ? (
									<DocumentRowButton
										label="See report"
										ariaLabel="See the medical report"
										onClick={() =>
											router.push(
												"/check-if-it-fits/documents/medical-report-status",
											)
										}
									/>
								) : (
									<DocumentRowButton
										label="See status"
										ariaLabel={
											isCheckingStatus
												? "Checking the report status"
												: "See status of the medical report"
										}
										loading={isCheckingStatus}
										onClick={handleCheckStatus}
									/>
								)
							}
						/>
					</div>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h3 style={cardSectionHeadingStyle}>WHAT CARRIES INTO THE FORM</h3>
					<SgdsAlert show variant="neutral" outlined>
						<InfoIcon slot="icon" />
						{isFiled
							? "Your answers, the people you listed, the orders you chose, and the report number will fill in the form for you. You only need to check them."
							: "Your answers, the people you listed, and the orders you chose will fill in the form for you. You only need to check them. You can start once the doctor has filed the medical report and you have its number."}
					</SgdsAlert>
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back to My plan"
						disabled={busy}
						onClick={() =>
							router.push("/check-if-it-fits/medical-report-guide/plan")
						}
					>
						Back to My plan
					</SgdsButton>
					{isFiled ? (
						<SgdsButton
							variant="primary"
							ariaLabel="Start the application on iFAMS"
							onClick={() => router.push("/check-if-it-fits/apply/start")}
						>
							Start the application on iFAMS
						</SgdsButton>
					) : (
						<SgdsButton
							variant="primary"
							ariaLabel={
								isCheckingStatus
									? "Checking the report status"
									: "See report status"
							}
							loading={isCheckingStatus}
							onClick={handleCheckStatus}
						>
							See report status
						</SgdsButton>
					)}
				</div>
			</section>
		</DocumentsShell>
	);
}
