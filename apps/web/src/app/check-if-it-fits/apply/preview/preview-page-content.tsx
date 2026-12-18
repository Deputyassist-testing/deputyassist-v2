"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ApplyShell } from "../../../../components/check-if-it-fits/apply-shell";
import {
	DocumentsBlock,
	OrdersGroup,
	PreviewHeader,
	PreviewRows,
	PreviewSection,
	previewCardStyle,
} from "../../../../components/check-if-it-fits/preview-card";
import { SwipeCard } from "../../../../components/check-if-it-fits/swipe-card";
import {
	buildPart5Items,
	DEMO_PART5_ORDERS,
	isNecessityId,
	MERGED_QUESTION_NOTE,
	maskNric,
	NECESSITY_QUESTIONS,
	necessityAnswers,
	SAMPLE_MEDICAL_REPORT,
} from "../../../../lib/check-if-it-fits/apply-logic";
import {
	nameWithMaskedNric,
	nameWithoutSalutation,
	ORDERS_GROUP_TITLE,
	type PreviewDocumentKey,
	type PreviewPerson,
	previewFiles,
	previewNecessityRow,
	previewOrderReasons,
	previewOrders,
	relationshipText,
	relevantPersonRows,
} from "../../../../lib/check-if-it-fits/apply-preview";
import {
	APPLY_ROUTES,
	editRouteFor,
	type PreviewSectionId,
} from "../../../../lib/check-if-it-fits/apply-routes";
import {
	MOCK_MYINFO,
	useApply,
} from "../../../../lib/check-if-it-fits/apply-state";
import { useApplyValues } from "../../../../lib/check-if-it-fits/apply-values";
import {
	isBankStatementNeeded,
	useBankStatementsNeeded,
} from "../../../../lib/check-if-it-fits/bank-statements-needed";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import { useDocuments } from "../../../../lib/check-if-it-fits/documents-state";
import {
	BANK_ACCOUNTS_ORDER_IDS,
	useOrders,
} from "../../../../lib/check-if-it-fits/orders-state";
import {
	type RelevantPerson,
	useRelevantPersons,
} from "../../../../lib/check-if-it-fits/relevant-persons-state";
import {
	type CopyEdits,
	readCopyEdits,
	resolvedAnswers,
	resolvedCopyValue,
	subscribeFormCopy,
} from "../../../../lib/ifams/ifams-form-copy";
import { buildInformationText } from "../../../../lib/ifams/ifams-form-data";
import { downloadIfamsPdf } from "../../../../lib/ifams/ifams-pdf-client";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { SgdsButton } from "../../../../lib/sgds/dynamic-components";

function asPreviewPerson(person: RelevantPerson): PreviewPerson {
	return {
		fullName: person.fullName,
		relationshipLabel: person.relationshipLabel,
		alive: person.alive,
		canGiveConsent: person.canGiveConsent,
		cannotGiveConsentReason: person.cannotGiveConsentReason,
		isApplicant: person.isApplicant,
	};
}

function rowText(rows: Array<{ key: string; value: string }>, key: string) {
	return rows.find((row) => row.key === key)?.value ?? "";
}

const necessityHeadingStyle = {
	fontSize: "16px",
	fontWeight: 600,
	lineHeight: "24px",
	color: "var(--sgds-color-default)",
	margin: 0,
} as const;

export function PreviewPageContent() {
	const router = useRouter();
	const swipe = useSwipeNavigation();
	const { contact, donee, usedMyinfo, answers } = useApply();
	const { part1Rows, part3Rows, personNric } = useApplyValues();
	const check = useCheckIfItFits();
	const relevant = useRelevantPersons();
	const orders = useOrders();
	const { documents } = useDocuments();
	const bank = useBankStatementsNeeded();
	const [downloading, setDownloading] = useState(false);
	const [printNote, setPrintNote] = useState(false);

	// The iFAMS copy is the master once iFAMS has opened (see ifams-form-copy.ts):
	// answers edited there show here, unless the chat changed them afterwards.
	const [copyEdits, setCopyEdits] = useState<CopyEdits>({});
	useEffect(() => {
		const read = () => setCopyEdits(readCopyEdits());
		read();
		return subscribeFormCopy(read);
	}, []);

	const edit = (section: PreviewSectionId) =>
		router.push(editRouteFor(section));

	const applicantAddress = usedMyinfo
		? MOCK_MYINFO.address
		: [
				contact.blockAndStreet,
				contact.unitNumber,
				contact.postalCode ? `Singapore ${contact.postalCode}` : "",
			]
				.filter(Boolean)
				.join(", ");

	const personName = resolvedCopyValue(
		copyEdits,
		"patientName",
		rowText(part3Rows, "person-name"),
	);
	const emailText = resolvedCopyValue(
		copyEdits,
		"applicantEmail",
		contact.email,
	);
	// iFAMS keeps the mobile number without spaces.
	const mobileFromIfams = resolvedCopyValue(
		copyEdits,
		"applicantMobile",
		contact.mobile.replace(/\s+/g, ""),
	);
	const mobileText =
		mobileFromIfams === contact.mobile.replace(/\s+/g, "")
			? contact.mobile
			: mobileFromIfams;
	const picked = BANK_ACCOUNTS_ORDER_IDS.filter((id) =>
		orders.bankAccountsOrders.has(id),
	);
	const shownOrders = picked.length > 0 ? picked : [...DEMO_PART5_ORDERS];
	const items = buildPart5Items(
		necessityAnswers(answers),
		orders.pickedOrders,
		orders.whyByTopic,
	);

	const shownAnswers = resolvedAnswers(
		copyEdits,
		items,
		Object.fromEntries(items.map((item) => [item.id, item.answer])),
		buildInformationText(
			items.map((item) => ({ title: item.title, answer: item.answer })),
		),
	);
	const orderReasons = previewOrderReasons(
		items
			.filter((item) => !isNecessityId(item.id))
			.map((item) => shownAnswers[item.id] ?? ""),
	);
	const added = Object.fromEntries(
		(
			[
				"birth-certificate",
				"nric",
				"cpf-statement",
				"bank-statement-1",
				"bank-statement-2",
			] as PreviewDocumentKey[]
		).map((key) => [key, documents[key].added]),
	) as Record<PreviewDocumentKey, boolean>;

	const handleDownload = async () => {
		setDownloading(true);
		setPrintNote(false);
		try {
			const outcome = await downloadIfamsPdf();
			setPrintNote(outcome === "print-dialog");
		} finally {
			setDownloading(false);
		}
	};

	return (
		<ApplyShell
			step={4}
			wide
			progressRight="Preview"
			chatMessage="This is your whole application, as the court will get it. Read each part. Select Edit to change anything. You can also download a PDF."
		>
			<SwipeCard>
				<div style={previewCardStyle}>
					<PreviewHeader
						eyebrow="YOUR APPLICATION · DRAFT, NOT SENT YET"
						title="Application for a deputy order"
						subtitle={`Family Justice Courts · for ${nameWithoutSalutation(personName)} · ${SAMPLE_MEDICAL_REPORT.reference}`}
						action={
							<SgdsButton
								variant="outline"
								ariaLabel="Download draft (PDF)"
								disabled={downloading}
								onClick={handleDownload}
							>
								<Image
									src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/download-icon.svg`}
									alt=""
									width={24}
									height={24}
									slot="leftIcon"
								/>
								{downloading ? "Preparing PDF" : "Download draft (PDF)"}
							</SgdsButton>
						}
					/>

					<PreviewSection
						title="1. Application details"
						editAriaLabel="Edit application details"
						onEdit={() => edit("application-details")}
					>
						<PreviewRows
							rows={[
								{
									label: "Number of applicants",
									value: rowText(part1Rows, "how-many"),
								},
								{
									label: "Existing court order for the patient",
									value: rowText(part1Rows, "court-order"),
								},
							]}
						/>
					</PreviewSection>

					<PreviewSection
						title="2. Your details"
						editAriaLabel="Edit your details"
						onEdit={() => edit("your-details")}
					>
						<PreviewRows
							rows={[
								{
									label: "Name",
									value: nameWithMaskedNric(
										contact.salutation,
										MOCK_MYINFO.name,
										maskNric(MOCK_MYINFO.nric),
									),
								},
								{
									label: "Relationship",
									value: relationshipText(
										check.relationship,
										check.relationshipReveals.otherRelative,
									),
								},
								{
									label: "Contact",
									value: [emailText, mobileText].filter(Boolean).join(" · "),
								},
								{ label: "Home address", value: applicantAddress },
								{
									label: "Deputy or LPA donee for someone else",
									value: donee === "yes" ? "Yes" : "No",
								},
							]}
						/>
					</PreviewSection>

					<PreviewSection
						title="3. The patient’s details"
						editAriaLabel="Edit the patient’s details"
						onEdit={() => edit("person-details")}
					>
						<PreviewRows
							rows={[
								{
									label: "Name",
									value: nameWithMaskedNric(
										rowText(part3Rows, "person-salutation"),
										personName,
										maskNric(personNric),
									),
								},
								{
									label: "Date of birth",
									value: rowText(part3Rows, "person-dob"),
								},
								{
									label: "Address",
									value: rowText(part3Rows, "person-address"),
								},
								{
									label: "Lives in a nursing home or care home",
									value: rowText(part3Rows, "care-home"),
								},
							]}
						/>
					</PreviewSection>

					<PreviewSection
						title="4. Relevant persons and consent"
						editAriaLabel="Edit relevant persons and consent"
						onEdit={() => edit("relevant-persons")}
					>
						<PreviewRows
							rows={relevantPersonRows({
								father: relevant.father && asPreviewPerson(relevant.father),
								mother: relevant.mother && asPreviewPerson(relevant.mother),
								spouse: relevant.spouse && asPreviewPerson(relevant.spouse),
								children: relevant.children.map(asPreviewPerson),
								siblings: relevant.siblings.map(asPreviewPerson),
								otherFamily: relevant.otherFamily.map(asPreviewPerson),
								declarationsConfirmed:
									relevant.declarations.filter(Boolean).length,
								declarationsTotal: relevant.declarations.length,
							})}
						/>
					</PreviewSection>

					<PreviewSection
						title="5. Why you need the orders"
						editAriaLabel="Edit why you need the orders"
						onEdit={() => edit("orders")}
					>
						<h4 style={necessityHeadingStyle}>
							Necessity for this application
						</h4>
						<PreviewRows
							// P1-07: iFAMS keeps 4 rows; Q3 repeats the merged Q2 answer.
							rows={NECESSITY_QUESTIONS.map((question, index) => ({
								...previewNecessityRow(
									`${index + 1}. ${question.title}`,
									shownAnswers[
										question.id === "intend" ? "powers" : question.id
									] ?? "",
								),
								note:
									question.id === "intend" ? MERGED_QUESTION_NOTE : undefined,
							}))}
						/>
						<OrdersGroup
							title={ORDERS_GROUP_TITLE}
							orders={previewOrders(shownOrders, orders.repeatAccounts)}
							why={orderReasons}
						/>
						<DocumentsBlock
							files={previewFiles(
								added,
								nameWithoutSalutation(MOCK_MYINFO.name),
								undefined,
								(key) => isBankStatementNeeded(key, bank.slots),
							)}
						/>
					</PreviewSection>

					<PreviewSection
						title="6. Medical report"
						editAriaLabel="Edit medical report"
						onEdit={() => edit("medical-report")}
						last
					>
						{/* PLACEHOLDER — confirm against Figma: doctor and report number are the Figma sample until the doctor's filing is recorded. */}
						<PreviewRows
							rows={[
								{ label: "Doctor", value: SAMPLE_MEDICAL_REPORT.doctor },
								{
									label: "Report number",
									value: `${SAMPLE_MEDICAL_REPORT.reference} · filed with the court`,
								},
							]}
						/>
					</PreviewSection>
				</div>
			</SwipeCard>

			<p
				style={{
					fontSize: "14px",
					lineHeight: "17px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				Select Edit to change a part. We take you to that part in the chat, then
				bring you back here. The PDF has all six parts and your document list.
				It is marked “Draft, not yet sent”.
				{printNote
					? " We could not make the PDF here, so your browser’s print window opened. Choose “Save as PDF” there."
					: ""}
			</p>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Back"
					onClick={() => swipe.back(APPLY_ROUTES.step4)}
				>
					Back
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Continue to submit on iFAMS"
					onClick={() => swipe.forward(APPLY_ROUTES.openingIfams)}
				>
					Continue to submit on iFAMS
				</SgdsButton>
			</div>
		</ApplyShell>
	);
}
