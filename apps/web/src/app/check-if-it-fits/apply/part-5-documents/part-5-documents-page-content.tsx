"use client";

import { useState } from "react";
import {
	ApplyButtons,
	ApplyCard,
	ApplyShell,
} from "../../../../components/check-if-it-fits/apply-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import {
	isBankStatementNeeded,
	useBankStatementsNeeded,
} from "../../../../lib/check-if-it-fits/bank-statements-needed";
import {
	type DocumentKey,
	useDocuments,
} from "../../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
} from "../../../../lib/sgds/dynamic-components";

type DocumentRow = {
	key: string;
	title: string;
	description?: string;
	documentKey?: DocumentKey;
};

const ROWS: DocumentRow[] = [
	{
		key: "birth-certificate",
		title: "Your birth certificate",
		description: "Shows how you are related to the patient",
		documentKey: "birth-certificate",
	},
	{ key: "nric", title: "The patient’s NRIC", documentKey: "nric" },
	{
		key: "cpf-statement",
		title: "The patient’s CPF statement",
		documentKey: "cpf-statement",
	},
	{
		key: "bank-statement-1",
		title: "Bank statement",
		description: "For the first account",
		documentKey: "bank-statement-1",
	},
	{
		key: "bank-statement-2",
		title: "Bank statement for the second account",
		documentKey: "bank-statement-2",
	},
];

function DocumentItem({
	title,
	description,
	badge,
}: {
	title: string;
	description?: string;
	badge: { label: string; variant: "success" | "warning" };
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
			<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
				<span style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}>
					{title}
				</span>
				{description ? (
					<span
						style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
					>
						{description}
					</span>
				) : null}
			</div>
			<SgdsBadge variant={badge.variant} outlined>
				{badge.label}
			</SgdsBadge>
		</div>
	);
}

export function Part5DocumentsPageContent() {
	const { go } = useApplyRouting();
	const { documents } = useDocuments();
	const bank = useBankStatementsNeeded();
	const { reportFiled } = useMedicalReportGuide();
	const [showPreview, setShowPreview] = useState(false);

	return (
		<ApplyShell
			part={5}
			chatMessage="Next, check your documents. iFAMS takes one file, so we will combine them for you."
		>
			<ApplyCard
				eyebrow="PART 5 OF 6 · SUPPORTING DOCUMENTS"
				title="Your documents"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					{ROWS.filter((row) => isBankStatementNeeded(row.key, bank.slots)).map(
						(row) => {
							const added = row.documentKey
								? documents[row.documentKey].added
								: false;
							return (
								<DocumentItem
									key={row.key}
									title={row.title}
									description={
										added
											? row.description
											: "Not added yet. You can send it later."
									}
									badge={
										added
											? { label: "Added", variant: "success" }
											: { label: "Send later", variant: "warning" }
									}
								/>
							);
						},
					)}
					<DocumentItem
						title="Medical report"
						description={
							reportFiled
								? "Filed with the court by the doctor"
								: "With the doctor. iFAMS sends you an SMS when it is filed."
						}
						badge={
							reportFiled
								? { label: "Filed", variant: "success" }
								: { label: "Not filed yet", variant: "warning" }
						}
					/>
				</div>

				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					We will combine these into one PDF, in this order. You can preview it
					before you continue.
				</p>
				<div>
					<SgdsButton
						variant="ghost"
						ariaLabel="Preview the combined file"
						onClick={() => setShowPreview((value) => !value)}
					>
						Preview the combined file
					</SgdsButton>
				</div>
				{showPreview ? (
					// PLACEHOLDER — confirm against Figma: no design for the combined-PDF preview.
					<SgdsAlert show variant="neutral" outlined>
						<InfoIcon slot="icon" />
						The preview of the combined PDF is not built yet.
					</SgdsAlert>
				) : null}

				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part5Questions, { keepEditing: true })}
					onNext={() => go(APPLY_ROUTES.part6)}
				/>
			</ApplyCard>
		</ApplyShell>
	);
}
