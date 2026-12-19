"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
	AssistantReply,
	UserMessage,
} from "../../../../components/check-if-it-fits/chat-turns";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { DocumentAddFileCard } from "../../../../components/check-if-it-fits/document-add-file-card";
import {
	BANK_STATEMENT_TITLE,
	bankStatementHelperText,
	DOCUMENT_DEFINITIONS,
	getAddFileCopy,
	HOW_TO_GET_IT,
	type HowToGetItKey,
} from "../../../../components/check-if-it-fits/document-field-options";
import {
	cardSectionHeadingStyle,
	cardSectionTextStyle,
	DocumentFileList,
	DocumentRowButton,
	DocumentRowCard,
	DocumentRowLink,
} from "../../../../components/check-if-it-fits/document-row-card";
import { DocumentsShell } from "../../../../components/check-if-it-fits/documents-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { NumberedSteps } from "../../../../components/check-if-it-fits/numbered-steps";
import { useBankStatementsNeeded } from "../../../../lib/check-if-it-fits/bank-statements-needed";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	countDocumentsAdded,
	type DocumentKey,
	documentFiles,
	documentsSummaryText,
	useDocuments,
} from "../../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import { useSuccessorDocuments } from "../../../../lib/check-if-it-fits/successor-deputies";
import { SgdsAlert, SgdsButton } from "../../../../lib/sgds/dynamic-components";

/*
 * Documents and waiting · Add your documents (Figma page "[Jes WIP] After UT
 * report", section 3989:72868):
 * - S09a first visit (3989:72869), S09b coming back (3989:73139),
 *   S09a · State · 2 deputies (3989:75682).
 * - "Add file" / "Replace" swaps in the S09c card in place (3989:73023). No
 *   new chat turn; only Deputyship helper's line and the step label change.
 * - "How to get it" on the bank and CPF rows opens a short help reply in
 *   the chat (4097:32142, 4097:32430), like Get help.
 * - "See status" on the Medical report row shows the SGDS loading state for
 *   about 1.5s, other card buttons disabled (3989:75238, 3989:75391), then
 *   opens S09d (not filed yet) or S09f-2 (filed).
 */

/** Prototype only: how long "See status" checks iFAMS. */
const SEE_STATUS_MS = 1500;

function HowToGetItView({
	howToKey,
	onBack,
}: {
	howToKey: HowToGetItKey;
	onBack: () => void;
}) {
	const copy = HOW_TO_GET_IT[howToKey];
	const [replyDone, setReplyDone] = useState(false);
	const turnRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		turnRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
	}, []);

	return (
		<div
			ref={turnRef}
			style={{ display: "flex", flexDirection: "column", gap: "24px" }}
		>
			<UserMessage animate>{copy.userMessage}</UserMessage>
			<AssistantReply animate onDone={() => setReplyDone(true)}>
				{copy.reply}
			</AssistantReply>
			{replyDone ? (
				<section
					aria-labelledby="how-to-get-it-title"
					className="da-fade-in"
					style={cardStyle}
				>
					<h2
						id="how-to-get-it-title"
						data-question-heading
						style={{
							...cardSectionHeadingStyle,
							color: "var(--sgds-color-subtle)",
						}}
					>
						{copy.heading}
					</h2>
					<NumberedSteps size="sm" steps={copy.steps} />
					<div>
						<SgdsButton
							variant="primary"
							ariaLabel="Back to my documents"
							onClick={onBack}
						>
							Back to my documents
						</SgdsButton>
					</div>
				</section>
			) : null}
		</div>
	);
}

export function DocumentsOverviewPageContent() {
	const router = useRouter();
	const { otherDeputy } = useCheckIfItFits();
	const {
		documents,
		saveDocumentFiles,
		activeDocumentKey,
		setActiveDocumentKey,
		hasContinuedDocuments,
		markContinuedDocuments,
	} = useDocuments();
	const { reportFiled } = useMedicalReportGuide();
	const hasTwoDeputies = otherDeputy === "yes";
	const [howToKey, setHowToKey] = useState<HowToGetItKey | null>(null);
	const [isCheckingStatus, setIsCheckingStatus] = useState(false);
	const statusTimer = useRef<number | null>(null);

	useEffect(
		() => () => {
			if (statusTimer.current) window.clearTimeout(statusTimer.current);
		},
		[],
	);

	const bank = useBankStatementsNeeded();
	const successorRows = useSuccessorDocuments();
	const counts = countDocumentsAdded(
		documents,
		hasTwoDeputies,
		bank.slots,
		successorRows.map((row) => row.key),
	);
	const medicalReportStatus = reportFiled ? "filed" : "not-filed-yet";

	const chatMessage = hasContinuedDocuments
		? "You have added some of your documents. Add the rest when you have them. You can continue now."
		: "Next, add your documents. Add what you have now. You can add the rest later.";

	const handleSeeStatus = () => {
		setIsCheckingStatus(true);
		statusTimer.current = window.setTimeout(() => {
			router.push(
				reportFiled
					? "/check-if-it-fits/documents/ready"
					: "/check-if-it-fits/documents/medical-report-status",
			);
		}, SEE_STATUS_MS);
	};

	const handleContinue = () => {
		markContinuedDocuments();
		router.push("/check-if-it-fits/documents/ready");
	};

	// After "Add a file" closes, the documents card fades back in (Figma
	// Documents Motion table: swaps in place inside the card, 200ms fade).
	const addFileWasOpen = useRef(false);
	if (activeDocumentKey !== null) addFileWasOpen.current = true;

	// S09c · Add a file, in place of the documents card.
	if (activeDocumentKey !== null) {
		const addFileCopy = getAddFileCopy(activeDocumentKey, successorRows);
		return (
			<DocumentsShell
				chatMessage={addFileCopy.chatMessage}
				progressSectionLabel="ORDERS AND DOCUMENTS"
				progressLabel="Add a file"
				progressValue={100}
				medicalReportStatus={medicalReportStatus}
			>
				<DocumentAddFileCard
					key={activeDocumentKey}
					copy={addFileCopy}
					initialFiles={documentFiles(documents, activeDocumentKey).files}
					onCancel={() => setActiveDocumentKey(null)}
					onSaved={(files) => {
						saveDocumentFiles(activeDocumentKey, files);
						setActiveDocumentKey(null);
					}}
				/>
			</DocumentsShell>
		);
	}

	// "How to get it" help reply (bank and CPF rows).
	if (howToKey !== null) {
		return (
			<DocumentsShell
				chatMessage={chatMessage}
				progressSectionLabel="ORDERS AND DOCUMENTS"
				progressLabel="Add your documents"
				progressValue={100}
				progressPlacement="none"
				medicalReportStatus={medicalReportStatus}
			>
				<HowToGetItView
					key={howToKey}
					howToKey={howToKey}
					onBack={() => setHowToKey(null)}
				/>
			</DocumentsShell>
		);
	}

	const busy = isCheckingStatus;

	const addNowDefinitions = DOCUMENT_DEFINITIONS.filter(
		(definition) =>
			definition.section === "ADD NOW IF YOU HAVE IT" &&
			(definition.key !== "other-deputy-birth-certificate" || hasTwoDeputies),
	);
	const cpfDefinition = DOCUMENT_DEFINITIONS.find(
		(definition) => definition.key === "cpf-statement",
	);

	const renderSingleDocument = (
		key: DocumentKey,
		title: string,
		helperText: string,
		howTo?: HowToGetItKey,
	) => {
		const file = documentFiles(documents, key);
		return (
			<DocumentRowCard
				key={key}
				title={title}
				description={
					file.files.length > 0 ? (
						<DocumentFileList files={file.files} />
					) : (
						helperText
					)
				}
				link={
					howTo ? (
						<DocumentRowLink disabled={busy} onClick={() => setHowToKey(howTo)}>
							How to get it
						</DocumentRowLink>
					) : undefined
				}
				badgeLabel={file.added ? "Added" : "Not added"}
				badgeVariant={file.added ? "success" : "neutral"}
				action={
					<DocumentRowButton
						label={file.added ? "Replace" : "Add file"}
						ariaLabel={
							file.added ? `Replace ${title}` : `Add file for ${title}`
						}
						plusIcon={!file.added}
						disabled={busy}
						onClick={() => setActiveDocumentKey(key)}
					/>
				}
			/>
		);
	};

	const bank1 = documents["bank-statement-1"].added;
	const bank2 = documents["bank-statement-2"].added;
	const bankFiles = [
		...documents["bank-statement-1"].files,
		...documents["bank-statement-2"].files,
	];
	// One slot when the orders name one account, two when they name two or more.
	const bankAllAdded = bank.slots >= 2 ? bank1 && bank2 : bank1;
	const bankPartial = bank.slots >= 2 && bank1 !== bank2;
	const bankHelperText = bankStatementHelperText(bank.ordersUsing);

	return (
		<DocumentsShell
			chatMessage={chatMessage}
			progressSectionLabel="ORDERS AND DOCUMENTS"
			progressLabel="Add your documents"
			progressValue={100}
			medicalReportStatus={medicalReportStatus}
		>
			<section
				aria-labelledby="documents-title"
				aria-busy={busy}
				className={addFileWasOpen.current ? "da-fade-200" : undefined}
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
						YOUR DOCUMENTS
					</p>
					<h2
						id="documents-title"
						data-question-heading
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add your documents
					</h2>
					<p
						style={{
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add a scan or photo of each one. You do not need everything now.
						Some take a few days to get.
					</p>
				</div>

				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					{documentsSummaryText(counts, "overview")}
				</SgdsAlert>

				<div style={{ display: "flex", flexDirection: "column", gap: "32px" }}>
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<h3 style={cardSectionHeadingStyle}>ADD NOW IF YOU HAVE IT</h3>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "12px" }}
						>
							{addNowDefinitions.map((definition) =>
								renderSingleDocument(
									definition.key,
									definition.title,
									definition.helperText,
								),
							)}
							{/* S09a · State · Successor deputy documents (5063:52349). */}
							{successorRows.map((row) =>
								renderSingleDocument(row.key, row.title, row.helperText),
							)}
						</div>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<h3 style={cardSectionHeadingStyle}>START NOW, ADD LATER</h3>
						<p style={cardSectionTextStyle}>
							These can take a few days. Ask for them today.
						</p>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "12px" }}
						>
							{bank.slots > 0 ? (
								<DocumentRowCard
									title={BANK_STATEMENT_TITLE}
									description={
										<>
											{bankPartial ? (
												<>
													1 of 2 accounts added. Add the other one when you have
													it.
													<br />
													{bankHelperText}
												</>
											) : (
												bankHelperText
											)}
											{bankFiles.length > 0 ? (
												<div style={{ marginTop: "8px" }}>
													<DocumentFileList files={bankFiles} />
												</div>
											) : null}
										</>
									}
									link={
										<DocumentRowLink
											disabled={busy}
											onClick={() => setHowToKey("bank")}
										>
											How to get it
										</DocumentRowLink>
									}
									badgeLabel={
										bankAllAdded
											? "Added"
											: bankPartial
												? "1 of 2 added"
												: "Not added"
									}
									badgeVariant={
										bankAllAdded
											? "success"
											: bankPartial
												? "warning"
												: "neutral"
									}
									action={
										<DocumentRowButton
											label={bankAllAdded ? "Replace" : "Add file"}
											ariaLabel={
												bankAllAdded
													? `Replace ${BANK_STATEMENT_TITLE}`
													: `Add file for ${BANK_STATEMENT_TITLE}`
											}
											plusIcon={!bankAllAdded}
											disabled={busy}
											onClick={() =>
												setActiveDocumentKey(
													bank.slots >= 2 && bank1 && !bank2
														? "bank-statement-2"
														: "bank-statement-1",
												)
											}
										/>
									}
								/>
							) : null}
							{cpfDefinition
								? renderSingleDocument(
										cpfDefinition.key,
										cpfDefinition.title,
										cpfDefinition.helperText,
										"cpf",
									)
								: null}
						</div>
					</div>

					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<h3 style={cardSectionHeadingStyle}>COMES LATER</h3>
						<DocumentRowCard
							title="Medical report (Form 61)"
							description="The doctor files it on iFAMS. You do not need to add it here."
							badgeLabel={reportFiled ? "Filed" : "Not filed yet"}
							badgeVariant={reportFiled ? "success" : "warning"}
							action={
								<DocumentRowButton
									label="See status"
									ariaLabel={
										isCheckingStatus
											? "Checking the report status"
											: "See status of the medical report"
									}
									loading={isCheckingStatus}
									onClick={isCheckingStatus ? undefined : handleSeeStatus}
								/>
							}
						/>
					</div>
				</div>

				{/* SgdsAlert's title is plain text, so the bold line with the
            "My documents" link sits in the body. */}
				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					<span
						style={{ display: "flex", flexDirection: "column", gap: "4px" }}
					>
						<span
							style={{ fontSize: "16px", lineHeight: "20px", fontWeight: 600 }}
						>
							Your files are saved in{" "}
							<button
								type="button"
								onClick={() => router.push("/check-if-it-fits/my-documents")}
								style={{
									padding: 0,
									border: 0,
									background: "none",
									font: "inherit",
									color: "var(--sgds-primary-color-default)",
									textDecoration: "underline",
									cursor: "pointer",
								}}
							>
								My documents
							</button>
						</span>
						<span>
							You can add, view or change your files in My documents at any
							time.
						</span>
					</span>
				</SgdsAlert>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						disabled={busy}
						onClick={() => router.push("/check-if-it-fits/orders/check")}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Continue"
						disabled={busy}
						onClick={handleContinue}
					>
						Continue
					</SgdsButton>
				</div>
			</section>
		</DocumentsShell>
	);
}
