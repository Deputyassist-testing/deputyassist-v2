"use client";

import { useRouter } from "next/navigation";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import {
	cardSectionHeadingStyle,
	DocumentRowButton,
	DocumentRowCard,
	documentRowStyle,
} from "../../../../components/check-if-it-fits/document-row-card";
import { DocumentsShell } from "../../../../components/check-if-it-fits/documents-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { useDocuments } from "../../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import { UT_SCOPE_ON } from "../../../../lib/check-if-it-fits/ut-scope";
import { SgdsAlert, SgdsButton } from "../../../../lib/sgds/dynamic-components";

const linkRowStyle = {
	alignSelf: "flex-start",
	display: "inline-flex",
	alignItems: "center",
	gap: "4px",
	fontSize: "14px",
	lineHeight: "20px",
	color: "var(--sgds-primary-color-default)",
	textDecoration: "none",
} as const;

/**
 * S09d · Medical report: not filed yet (Figma 3989:73432).
 *
 * iFAMS only tells us "Not filed yet" or "Filed" (Austin), so there is no
 * in-between step here. The "filed" version is a guess: Figma has no
 * separate S09d for it (logged in designer-to-dev-handoff.md).
 */
export function MedicalReportStatusPageContent() {
	const router = useRouter();
	const { reportFiled } = useMedicalReportGuide();
	const { medicalReportCopyAdded } = useDocuments();

	return (
		<DocumentsShell
			chatMessage={
				reportFiled
					? "The doctor has filed the medical report. You can now start the form."
					: "Your medical report is not filed yet. You can continue with the other things."
			}
			progressSectionLabel="GET THE MEDICAL REPORT"
			progressLabel="Medical report"
			progressValue={100}
			medicalReportStatus="you-are-here"
			// UT build: nothing else is done, so the left menu stays at 0 of 4.
			ordersAndDocumentsStatus={UT_SCOPE_ON ? "not-started" : "done"}
		>
			{/* Figma Documents Motion table: after "See status" the next screen
          dissolves in, 200ms. */}
			<section
				aria-labelledby="status-title"
				className="da-fade-200"
				style={cardStyle}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "14px",
							lineHeight: "21px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						MEDICAL REPORT (FORM 61)
					</p>
					<h2
						id="status-title"
						data-question-heading
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{reportFiled
							? "The report is filed"
							: "The report is not filed yet"}
					</h2>
					<p
						style={{
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{reportFiled
							? "The doctor has filed the report on iFAMS."
							: "We can only see if the report is filed on iFAMS. You do not need to do anything now."}
					</p>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h3 style={cardSectionHeadingStyle}>STATUS</h3>
					<div
						style={{ display: "flex", flexDirection: "column", gap: "12px" }}
					>
						<DocumentRowCard
							title="Medical report (Form 61)"
							description={
								reportFiled
									? "Filed by the doctor on 20 Oct 2026. Report number MR 123/2026 (sample). Lasts 6 months."
									: "You saw the doctor on 6 October 2026."
							}
							badgeLabel={reportFiled ? "Filed" : "Not filed yet"}
							badgeVariant={reportFiled ? "success" : "warning"}
						/>
						{reportFiled ? null : (
							<SgdsAlert show variant="neutral" outlined>
								<InfoIcon slot="icon" />
								If the report is not filed after four weeks, call the clinic.
								Ask who is filing it and when.
							</SgdsAlert>
						)}
					</div>
				</div>

				{reportFiled ? null : (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<h3 style={cardSectionHeadingStyle}>HOW WE WILL TELL YOU</h3>
						<SgdsAlert show variant="neutral" outlined>
							<InfoIcon slot="icon" />
							iFAMS sends you an SMS with the medical report number when the
							doctor files it. Keep this number. You need it to start the
							application.
						</SgdsAlert>
					</div>
				)}

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h3 style={cardSectionHeadingStyle}>ALREADY HAVE A COPY?</h3>
					<div style={documentRowStyle}>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "4px",
								flex: "1 0 0",
								minWidth: 0,
							}}
						>
							<span
								style={{
									fontSize: "16px",
									lineHeight: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
								}}
							>
								I already have a copy of the report
							</span>
							<p
								style={{
									fontSize: "14px",
									lineHeight: "21px",
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								Adding a copy here does not file it with the court. If the
								doctor gave you the report instead of filing it, it must be
								filed on iFAMS. The doctor must swear it before a Commissioner
								for Oaths first. We will guide you.
							</p>
							{/* PLACEHOLDER — confirm against Figma: no destination is set
                  for this link. It opens the file-it-yourself guide. */}
							<a
								className="da-no-external-icon"
								href="/check-if-it-fits/medical-report-guide/file-it-yourself/step-1"
								style={linkRowStyle}
								onClick={(event) => {
									event.preventDefault();
									router.push(
										"/check-if-it-fits/medical-report-guide/file-it-yourself/step-1",
									);
								}}
							>
								How to file it yourself
								<svg
									aria-hidden="true"
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.5"
								>
									<path d="M9 3h4v4M13 3 7 9M11 9v3.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5H7" />
								</svg>
							</a>
						</div>
						<DocumentRowButton
							label={medicalReportCopyAdded ? "Replace my copy" : "Add my copy"}
							plusIcon={!medicalReportCopyAdded}
							onClick={() =>
								router.push(
									"/check-if-it-fits/documents/add-medical-report-copy",
								)
							}
						/>
					</div>
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						onClick={() => router.back()}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel={reportFiled ? "Continue" : "Continue while I wait"}
						onClick={() => router.push("/check-if-it-fits/documents/ready")}
					>
						{reportFiled ? "Continue" : "Continue while I wait"}
					</SgdsButton>
				</div>
			</section>
		</DocumentsShell>
	);
}
