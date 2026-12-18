"use client";

import {
	ApplyButtons,
	ApplyCard,
	ApplyShell,
} from "../../../../components/check-if-it-fits/apply-shell";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import {
	medicalReportDates,
	SAMPLE_MEDICAL_REPORT,
} from "../../../../lib/check-if-it-fits/apply-logic";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import { SgdsBadge } from "../../../../lib/sgds/dynamic-components";

function InfoRow({
	title,
	description,
	badge,
}: {
	title: string;
	description: string;
	badge?: string;
}) {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "16px",
				padding: "16px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
			}}
		>
			{/* Figma A3f item: text block 40px tall (title 16/20, gap 4, detail 14/16). */}
			<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
				<span
					style={{
						fontSize: "16px",
						lineHeight: "20px",
						fontWeight: 500,
						color: "var(--sgds-color-default)",
					}}
				>
					{title}
				</span>
				<span
					style={{
						fontSize: "14px",
						lineHeight: "16px",
						color: "var(--sgds-color-default)",
					}}
				>
					{description}
				</span>
			</div>
			{badge ? (
				<SgdsBadge variant="success" outlined>
					{badge}
				</SgdsBadge>
			) : null}
		</div>
	);
}

/** A3f: Part 6, the medical report the doctor filed on iFAMS. */
export function Part6PageContent() {
	const { go } = useApplyRouting();
	// PLACEHOLDER — confirm against Figma: report number, doctor and dates are the Figma sample until the doctor's filing is recorded.
	const dates = medicalReportDates();

	return (
		<ApplyShell
			part={6}
			chatMessage="Last part. The doctor filed the medical report on iFAMS. We filled in part 6 from the report number iFAMS sent you."
		>
			<ApplyCard
				eyebrow="PART 6 OF 6 · MEDICAL REPORT"
				title="The medical report"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<InfoRow
						title="Medical report (Form 61)"
						description={`Filed on iFAMS by the doctor on ${dates.filedLongText}`}
						badge="Filed"
					/>
					<InfoRow
						title="Report number"
						description={`${SAMPLE_MEDICAL_REPORT.reference}. iFAMS sent it to you by SMS.`}
					/>
					<InfoRow
						title="Valid until"
						description={`${dates.endLongText}. Submit your application before then.`}
					/>
				</div>
				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part5Documents)}
					onNext={() => go(APPLY_ROUTES.step4)}
					nextLabel="These are correct"
				/>
			</ApplyCard>
		</ApplyShell>
	);
}
