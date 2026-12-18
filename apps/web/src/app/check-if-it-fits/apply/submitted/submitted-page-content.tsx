"use client";

import { useEffect, useState } from "react";
import { ApplyShell } from "../../../../components/check-if-it-fits/apply-shell";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { IfamsPane } from "../../../../components/check-if-it-fits/ifams-pane";
import { NumberedSteps } from "../../../../components/check-if-it-fits/numbered-steps";
import {
	PART5_DOCUMENT_ROWS,
	type PreviewDocumentKey,
} from "../../../../lib/check-if-it-fits/apply-preview";
import {
	isBankStatementNeeded,
	useBankStatementsNeeded,
} from "../../../../lib/check-if-it-fits/bank-statements-needed";
import { useDocuments } from "../../../../lib/check-if-it-fits/documents-state";
import {
	consentStepText,
	lateDocumentsText,
	thingsLeftText,
} from "../../../../lib/check-if-it-fits/submitted-logic";
import { useIfamsFormData } from "../../../../lib/check-if-it-fits/use-ifams-form-data";
import { downloadIfamsPdf } from "../../../../lib/ifams/ifams-pdf-client";
import {
	formatSubmittedDate,
	formatSubmittedTime,
	loadSubmission,
	relevantPersonsTold,
} from "../../../../lib/ifams/ifams-submission";
import {
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
} from "../../../../lib/sgds/dynamic-components";

const SUBMITTED_SRC = "/ifams/submitted?embedded=1";

const headingStyle = {
	fontSize: "22px",
	lineHeight: "30px",
	fontWeight: 600,
	color: "var(--sgds-color-default)",
	margin: 0,
} as const;

export function SubmittedPageContent() {
	const { documents } = useDocuments();
	const bank = useBankStatementsNeeded();
	const formData = useIfamsFormData();
	const [submittedAt, setSubmittedAt] = useState<Date | undefined>();
	const [paneOpen, setPaneOpen] = useState(true);
	const [expanded, setExpanded] = useState(false);
	const [focusPane, setFocusPane] = useState(false);
	const [downloading, setDownloading] = useState(false);
	const [printNote, setPrintNote] = useState(false);

	useEffect(() => {
		setSubmittedAt(loadSubmission());
	}, []);

	const missingTitles = PART5_DOCUMENT_ROWS.filter(
		(row) =>
			isBankStatementNeeded(row.key, bank.slots) &&
			!documents[row.key as PreviewDocumentKey].added,
	).map((row) => row.title);
	const lateDocuments = lateDocumentsText(missingTitles);
	const consent = consentStepText(relevantPersonsTold(formData));

	// PLACEHOLDER — confirm against Figma: the filing fee amount and when it is
	// due come from iFAMS, so the line points to iFAMS (as the Figma frame does).
	const todo = [
		{
			title: "Pay the filing fee.",
			body: "After everyone has given consent. You will see the amount on iFAMS.",
		},
		...(lateDocuments
			? [{ title: "Send the documents you still need.", body: lateDocuments }]
			: []),
	];
	const next = [
		...(consent
			? [{ title: "The others are asked to give consent.", body: consent }]
			: []),
		{
			title: "The court looks at your application.",
			body: "It can ask for more information, or ask you to come to a hearing.",
		},
	];

	const when = submittedAt
		? `${formatSubmittedDate(submittedAt)}, ${formatSubmittedTime(submittedAt)}`
		: "today";

	const handleDownload = async () => {
		setDownloading(true);
		setPrintNote(false);
		try {
			setPrintNote((await downloadIfamsPdf()) === "print-dialog");
		} finally {
			setDownloading(false);
		}
	};

	return (
		<ApplyShell
			step={4}
			done
			hideSaveAndExit
			progressLabel="STEP 4 OF 4 · DONE"
			progressRight="Submitted"
			progressValue={100}
			headerStatus={
				submittedAt
					? `Submitted ${formatSubmittedTime(submittedAt)}`
					: "Submitted"
			}
			paneExpanded={expanded}
			chatMessage={`Well done. We submitted your application on iFAMS for you. The court has it now. ${thingsLeftText(lateDocuments !== undefined)}`}
			pane={
				paneOpen ? (
					<IfamsPane
						src={SUBMITTED_SRC}
						frameTitle="iFAMS: Application submitted"
						expanded={expanded}
						onToggleExpanded={() => setExpanded((value) => !value)}
						onClose={() => {
							setPaneOpen(false);
							setExpanded(false);
							setFocusPane(false);
						}}
						focusOnMount={focusPane}
					/>
				) : undefined
			}
		>
			<div style={cardStyle}>
				<SgdsAlert
					show
					variant="success"
					outlined
					title="Your application is submitted"
				>
					{/* PLACEHOLDER — confirm against Figma: Figma says "You submitted your application"; reworded because we submit for the user (decision D). The application number is shown on the iFAMS acknowledgement. */}
					{`We submitted your application on iFAMS on ${when}. Your application number is on the iFAMS acknowledgement${paneOpen ? ", on the right" : ""}.`}
				</SgdsAlert>

				<h2 style={headingStyle}>What you need to do</h2>
				<NumberedSteps steps={todo} />

				<h2 style={headingStyle}>What happens next</h2>
				<NumberedSteps steps={next} />

				{printNote ? (
					<p
						style={{
							fontSize: "14px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						We could not make the PDF here, so your browser’s print window
						opened. Choose “Save as PDF” there.
					</p>
				) : null}

				<div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
					<SgdsButton
						variant="primary"
						ariaLabel="Download a copy (PDF)"
						disabled={downloading}
						onClick={handleDownload}
					>
						<SgdsIcon slot="leftIcon" name="download" />
						{downloading ? "Preparing PDF" : "Download a copy (PDF)"}
					</SgdsButton>
					{paneOpen ? null : (
						<SgdsButton
							variant="outline"
							ariaLabel="Open iFAMS"
							onClick={() => {
								setPaneOpen(true);
								setFocusPane(true);
							}}
						>
							Open iFAMS
						</SgdsButton>
					)}
				</div>
			</div>
		</ApplyShell>
	);
}
