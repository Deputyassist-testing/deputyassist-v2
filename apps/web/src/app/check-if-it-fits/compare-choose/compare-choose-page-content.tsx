"use client";

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import {
	type HelpTurn,
	useGetHelp,
} from "../../../components/check-if-it-fits/chat-turns";
import {
	CheckIfItFitsShell,
	cardStyle,
	sgdsLinkStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { EditAnswerDrawer } from "../../../components/check-if-it-fits/edit-answer-drawer";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { QuestionErrorText } from "../../../components/check-if-it-fits/question-error";
import { QuestionNavigation } from "../../../components/check-if-it-fits/question-navigation";
import {
	groupForRelationship,
	isRelationshipAnswered,
	RelationshipQuestion,
	relationshipYouSaid,
} from "../../../components/check-if-it-fits/relationship-reveals";
import {
	TileCheckboxGroup,
	TileRadioGroup,
} from "../../../components/check-if-it-fits/tile-options";
import {
	type ApplicationChoice,
	type AssetsAnswer,
	type ConsentAnswer,
	type CpfAnswer,
	type MedicalReportAnswer,
	type OtherDeputyAnswer,
	type Relationship,
	type Task,
	useCheckIfItFits,
} from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	ASSETS_LIMIT,
	CPF_LIMIT,
	isFourQuestionRoute,
	stepTwoStartRoute,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import {
	TASK_LABEL,
	TASK_OPTIONS,
} from "../../../lib/check-if-it-fits/task-options";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsBadge,
	SgdsIcon,
	SgdsLink,
	SgdsTable,
	SgdsTableCell,
	SgdsTableHead,
	SgdsTableRow,
} from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select which application you want to make.";

const STANDARD_CHOSEN_TURN: HelpTurn = {
	userMessage: "Standard application",
	reply:
		"You chose the standard application. You make it through the court. You cannot make it on Deputyship helper. Many people use a lawyer. These people can help you start.",
	backLabel: "Back to the comparison",
};

const HELP_DECIDING_TURN: HelpTurn = {
	userMessage: "I need help deciding",
	reply:
		"We cannot choose for you. You decide which application to make. These people can help you decide.",
	backLabel: "Back to the comparison",
};
const MISSING_ANSWERS_MESSAGE =
	"Answer all the questions above before you continue.";

const tableCellDividerStyle: CSSProperties = {
	borderBottom:
		"var(--sgds-border-width-1) solid var(--sgds-border-color-muted)",
};

const editLinkStyle: CSSProperties = {
	display: "inline-flex",
	alignItems: "center",
	gap: "4px",
	color: "var(--sgds-primary-color-default)",
	fontSize: "14px",
	fontWeight: 600,
	background: "none",
	border: "none",
	padding: 0,
	cursor: "pointer",
};

function StepNumber({ value }: { value: number }) {
	return (
		<span
			style={{
				width: "32px",
				height: "32px",
				flexShrink: 0,
				borderRadius: "16px",
				backgroundColor: "var(--sgds-primary-color-default)",
				color: "var(--sgds-color-fixed-light, white)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				fontSize: "16px",
				fontWeight: 600,
			}}
		>
			{value}
		</span>
	);
}

type Row = {
	key: string;
	label: ReactNode;
	youSaid: ReactNode;
	isMissing?: boolean;
	simplified: ReactNode;
	standard: ReactNode;
	editField?: EditField;
};

export type EditField =
	| "relationship"
	| "consent"
	| "tasks"
	| "assets"
	| "cpf"
	| "requirements"
	| "otherDeputy"
	| "medicalReport";

type EditFieldConfig = {
	ariaLabel: string;
	title: string;
	type: "radio" | "checkbox";
	options: { value: string; label: string }[];
};

// Edit-drawer config is Figma-confirmed from node 3642:71497 ("S05-v3 ·
// State · Edit drawer open (Assets you plan to manage)") — each row's
// aria-label and title match that frame and its source question screen.
// The relationship edit shows the same two-step question as Question 1
// (RelationshipQuestion, 9 Dec), so the options below are not rendered.
const EDIT_FIELD_CONFIG: Record<EditField, EditFieldConfig> = {
	relationship: {
		ariaLabel: "Edit who you are applying for",
		title: "How are you related to the patient?",
		type: "radio",
		options: [
			{ value: "child", label: "I am their child" },
			{ value: "parent", label: "I am their parent" },
			{ value: "husband-or-wife", label: "I am their husband or wife" },
			{ value: "brother-or-sister", label: "I am their brother or sister" },
			{ value: "other-relative", label: "I am another relative" },
			{ value: "other", label: "I am their friend, in-law, or someone else" },
		],
	},
	consent: {
		ariaLabel: "Edit close family consent",
		title: "Will the relevant persons give consent for you to apply?",
		type: "radio",
		options: [
			{ value: "all-consent", label: "Yes, they will all give consent" },
			{
				value: "someone-wont-consent",
				label: "Someone will not give consent",
			},
			{
				value: "someone-not-involved",
				label: "Someone is not involved in the patient's care at all",
			},
			{
				value: "someone-unreachable",
				label: "Someone cannot be reached",
			},
			{ value: "not-asked-yet", label: "I have not asked them yet" },
			{ value: "no-close-family", label: "They have no relevant persons" },
		],
	},
	tasks: {
		ariaLabel: "Edit what you need to do",
		title: "What do you need to do for the patient?",
		type: "checkbox",
		options: TASK_OPTIONS.map((option) => ({ ...option })),
	},
	assets: {
		ariaLabel: "Edit assets you plan to manage",
		title:
			"What is the total value of the assets you will manage for the patient?",
		type: "radio",
		options: [
			{ value: "80k-or-less", label: `${ASSETS_LIMIT} or less` },
			{ value: "more-than-80k", label: `More than ${ASSETS_LIMIT}` },
			{ value: "not-sure", label: "I am not sure" },
		],
	},
	requirements: {
		ariaLabel: "Edit requirements",
		title: "Do you meet all four requirements?",
		type: "radio",
		options: [
			{ value: "yes", label: "Yes, I meet all four requirements" },
			{ value: "no", label: "No, I do not meet one or more of them" },
		],
	},
	otherDeputy: {
		ariaLabel: "Edit another deputy",
		title: "Will anyone else be a deputy with you?",
		type: "radio",
		options: [
			{ value: "no", label: "No, I will be the only deputy" },
			{ value: "yes", label: "Yes" },
		],
	},
	medicalReport: {
		ariaLabel: "Edit medical report",
		title: "Do you have the patient's medical report yet?",
		type: "radio",
		options: [
			{ value: "have-it", label: "Yes, I have it" },
			{ value: "doctor-preparing", label: "A doctor is preparing it" },
			{ value: "not-yet", label: "No, I do not have it yet" },
		],
	},
	cpf: {
		ariaLabel: "Edit money from CPF",
		title:
			"Apart from their regular payouts, how much of the patient's CPF do you plan to manage?",
		type: "radio",
		options: [
			{ value: "60k-or-less", label: `${CPF_LIMIT} or less` },
			{ value: "more-than-60k", label: `More than ${CPF_LIMIT}` },
			{ value: "not-sure", label: "I am not sure" },
		],
	},
};

const CONSENT_YOU_SAID_LABEL: Record<ConsentAnswer, string> = {
	"all-consent": "Yes, they will all give consent",
	"someone-wont-consent": "Someone will not give consent",
	"someone-not-involved":
		"Someone is not involved in the patient's care at all",
	"someone-unreachable": "Someone cannot be reached",
	"not-asked-yet": "I have not asked them yet",
	"no-close-family": "They have no relevant persons",
	"": "",
};

const TASK_YOU_SAID_LABEL: Record<Task, string> = TASK_LABEL;

const ASSETS_YOU_SAID_LABEL: Record<AssetsAnswer, string> = {
	"80k-or-less": `${ASSETS_LIMIT} or less`,
	"more-than-80k": `More than ${ASSETS_LIMIT}`,
	"not-sure": "I am not sure",
	"": "",
};

const CPF_YOU_SAID_LABEL: Record<CpfAnswer, string> = {
	"60k-or-less": `${CPF_LIMIT} or less`,
	"more-than-60k": `More than ${CPF_LIMIT}`,
	"not-sure": "I am not sure",
	"": "",
};

const REQUIREMENTS_YOU_SAID_LABEL: Record<"yes" | "no", string> = {
	yes: "I meet all four requirements",
	no: "I do not meet one or more of them",
};

const OTHER_DEPUTY_YOU_SAID_LABEL: Record<OtherDeputyAnswer, string> = {
	no: "No, I will be the only deputy",
	yes: "Yes",
	"": "",
};

const MEDICAL_REPORT_YOU_SAID_LABEL: Record<MedicalReportAnswer, string> = {
	"have-it": "Yes, I have it",
	"doctor-preparing": "A doctor is preparing it",
	"not-yet": "No, I do not have it yet",
	"": "",
};

type OtherAnswer = {
	key: string;
	label: ReactNode;
	value: string;
	editField: EditField;
};

export function CompareChoosePageContent() {
	const swipe = useSwipeNavigation();
	const {
		applicationChoice,
		setApplicationChoice,
		relationship,
		setRelationship,
		consent,
		setConsent,
		tasks,
		setTasks,
		assets,
		setAssets,
		cpf,
		setCpf,
		relationshipReveals,
		updateRelationshipReveals,
		relationshipGroup,
		setRelationshipGroup,
		medicalReport,
		setMedicalReport,
		otherDeputy,
		setOtherDeputy,
		requirementsMet,
		setRequirementsMet,
		waysToApply,
	} = useCheckIfItFits();
	const [showError, setShowError] = useState(false);
	const [showRevealError, setShowRevealError] = useState(false);
	const [showMissingError, setShowMissingError] = useState(false);
	const [openEditField, setOpenEditField] = useState<EditField | null>(null);

	const relationshipGroupValue =
		relationshipGroup || groupForRelationship(relationship);
	const relationshipAnswered = isRelationshipAnswered(
		relationshipGroupValue,
		relationship,
		relationshipReveals,
	);

	// After "All four apply" on S04-10, the assets, CPF and consent questions
	// are not asked. This page is then only reached from the left panel, as the
	// step 1 summary, so those rows do not count as missing.
	const skippedQuestions = isFourQuestionRoute(waysToApply);
	const notAnswered = skippedQuestions ? null : "Not answered yet";

	const hasMissingAnswers =
		!relationshipAnswered ||
		tasks.length === 0 ||
		(!skippedQuestions && (consent === "" || assets === "" || cpf === ""));

	const handleContinue = (openHelp: (turn: HelpTurn) => void) => {
		if (applicationChoice === "") {
			setShowError(true);
			return;
		}
		// Figma S05-v3 states (4097:32776, 4097:32967): Standard and "I need help
		// deciding" do not go on to step 2. They open a reply in the chat with
		// the people who can help, and "Back to the comparison" brings the table back.
		if (applicationChoice === "standard") {
			openHelp(STANDARD_CHOSEN_TURN);
			return;
		}
		if (applicationChoice === "help-deciding") {
			openHelp(HELP_DECIDING_TURN);
			return;
		}
		if (hasMissingAnswers) {
			setShowMissingError(true);
			return;
		}
		swipe.forward(stepTwoStartRoute(medicalReport));
	};

	const rows: Row[] = [
		{
			key: "who",
			label: "Who can apply",
			youSaid:
				relationshipYouSaid(
					relationshipGroupValue,
					relationship,
					relationshipReveals,
				) || "Not answered yet",
			isMissing: !relationshipAnswered,
			simplified:
				"Specified persons only. For example, a husband, wife, child, parent, brother, sister, grandchild, or professional deputy",
			standard:
				"Anyone aged 21 or older who has the patient's best interests at heart",
			editField: "relationship",
		},
		{
			key: "consent",
			label: "Consent",
			youSaid: CONSENT_YOU_SAID_LABEL[consent] || notAnswered,
			isMissing: consent === "",
			simplified:
				"People who have an interest in the patient's care, property, and affairs give consent.",
			standard: "Needed if someone says no",
			editField: "consent",
		},
		{
			key: "orders",
			label: (
				<GlossaryTerm
					size="sm"
					weight={600}
					term="Orders"
					tooltipText={GLOSSARY_TERMS.order}
				/>
			),
			youSaid:
				tasks.length > 0
					? tasks.map((task) => TASK_YOU_SAID_LABEL[task]).join(", ")
					: "Not answered yet",
			isMissing: tasks.length === 0,
			simplified: (
				<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
					<span>Only orders on the simplified list</span>
					<SgdsLink size="sm" style={sgdsLinkStyle}>
						<a
							href="/check-if-it-fits/preview-orders"
							onClick={(event) => {
								// In-app navigation keeps the answers; a plain <a href> would
								// reload the page and wipe them.
								event.preventDefault();
								swipe.forward("/check-if-it-fits/preview-orders");
							}}
						>
							Preview the orders (optional)
						</a>
					</SgdsLink>
				</div>
			),
			standard: "Any orders, including those not on the list",
			editField: "tasks",
		},
		{
			key: "assets",
			label: "Assets you plan to manage",
			youSaid: ASSETS_YOU_SAID_LABEL[assets] || notAnswered,
			isMissing: assets === "",
			simplified: `${ASSETS_LIMIT} or less in total`,
			standard: `More than ${ASSETS_LIMIT}`,
			editField: "assets",
		},
		{
			key: "cpf",
			label: "Money from CPF",
			youSaid: CPF_YOU_SAID_LABEL[cpf] || notAnswered,
			isMissing: cpf === "",
			simplified: `Up to ${CPF_LIMIT}`,
			standard: `More than ${CPF_LIMIT}`,
			editField: "cpf",
		},
		{
			key: "how",
			label: "How you apply",
			youSaid: null,
			simplified: (
				<>
					Online on{" "}
					<GlossaryTerm
						size="sm"
						fitLine
						term="iFAMS"
						tooltipText={GLOSSARY_TERMS.ifams}
					/>
					, on your own
				</>
			),
			standard: "Through the court. Many people use a lawyer.",
		},
		{
			key: "read-more",
			label: "Read more",
			youSaid: null,
			simplified: (
				<SgdsLink size="sm" style={sgdsLinkStyle}>
					<a
						href="https://www.judiciary.gov.sg/family/file-simplified-deputyship-application"
						target="_blank"
						rel="noopener noreferrer"
					>
						Simplified application
					</a>
				</SgdsLink>
			),
			standard: (
				<SgdsLink size="sm" style={sgdsLinkStyle}>
					<a
						href="https://www.judiciary.gov.sg/family/file-deputyship-application-standard"
						target="_blank"
						rel="noopener noreferrer"
					>
						Standard application
					</a>
				</SgdsLink>
			),
		},
	];

	const otherAnswers: OtherAnswer[] = [
		{
			key: "requirements",
			label: "Requirements",
			value: REQUIREMENTS_YOU_SAID_LABEL[requirementsMet],
			editField: "requirements",
		},
		{
			key: "other-deputy",
			// The span keeps the space before the term: as direct children of the
			// table head (a flex box) the trailing space is dropped, giving
			// "Anotherdeputy". The term is semibold to match the Figma row header.
			label: (
				<span>
					Another{" "}
					<GlossaryTerm
						size="sm"
						weight={600}
						term="deputy"
						tooltipText="A deputy is a person the court appoints to make decisions for someone who cannot decide for themselves."
					/>
				</span>
			),
			value: OTHER_DEPUTY_YOU_SAID_LABEL[otherDeputy] || "Not answered yet",
			editField: "otherDeputy",
		},
		{
			key: "medical-report",
			label: (
				<GlossaryTerm
					size="sm"
					weight={600}
					term="Medical report"
					tooltipText="The medical report (Form 61) is a doctor's written assessment of whether the patient can still make their own decisions."
				/>
			),
			value: MEDICAL_REPORT_YOU_SAID_LABEL[medicalReport] || "Not answered yet",
			editField: "medicalReport",
		},
	];

	const closeEditDrawer = () => {
		setOpenEditField(null);
		setShowRevealError(false);
	};

	const handleSaveEdit = () => {
		if (openEditField === "relationship" && !relationshipAnswered) {
			setShowRevealError(true);
			return;
		}
		closeEditDrawer();
	};

	const editConfig = openEditField ? EDIT_FIELD_CONFIG[openEditField] : null;

	const editFieldValue = (field: EditField): string | string[] => {
		switch (field) {
			case "relationship":
				return relationship;
			case "consent":
				return consent;
			case "tasks":
				return tasks;
			case "assets":
				return assets;
			case "cpf":
				return cpf;
			case "requirements":
				return requirementsMet;
			case "otherDeputy":
				return otherDeputy;
			case "medicalReport":
				return medicalReport;
			default:
				return "";
		}
	};

	const setEditFieldValue = (field: EditField, value: string | string[]) => {
		switch (field) {
			case "relationship":
				setRelationship(value as Relationship);
				break;
			case "consent":
				setConsent(value as ConsentAnswer);
				break;
			case "tasks":
				setTasks(value as Task[]);
				break;
			case "assets":
				setAssets(value as AssetsAnswer);
				break;
			case "cpf":
				setCpf(value as CpfAnswer);
				break;
			case "requirements":
				setRequirementsMet(value as "yes" | "no");
				break;
			case "otherDeputy":
				setOtherDeputy(value as OtherDeputyAnswer);
				break;
			case "medicalReport":
				setMedicalReport(value as MedicalReportAnswer);
				break;
			default:
				break;
		}
		setShowMissingError(false);
	};

	return (
		<CheckIfItFitsShell
			chatMessage="Compare the two ways to apply, next to what you told us. Then choose one."
			progressLabel="Choose your application"
			progressValue={100}
		>
			<div style={cardStyle}>
				<div style={{ display: "flex", gap: "16px" }}>
					<StepNumber value={1} />
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "4px",
							flex: "1 0 0",
						}}
					>
						<h2
							style={{
								fontSize: "24px",
								lineHeight: "28px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							Compare the two ways to apply
						</h2>
						<p
							style={{
								fontSize: "16px",
								color: "var(--sgds-color-subtle)",
								margin: 0,
							}}
						>
							Review this table first. You will choose in part 2.
						</p>
					</div>
				</div>

				<div style={{ overflowX: "auto", width: "100%" }}>
					<SgdsTable tableBorder layout="fixed">
						<SgdsTableRow>
							<SgdsTableHead />
							<SgdsTableHead>Simplified application</SgdsTableHead>
							<SgdsTableHead>Standard application</SgdsTableHead>
						</SgdsTableRow>
						{rows.map((row, index) => {
							const isLastRow = index === rows.length - 1;
							const dividerStyle = isLastRow
								? undefined
								: tableCellDividerStyle;
							return (
								<SgdsTableRow key={row.key}>
									<SgdsTableHead
										style={isLastRow ? { borderBottom: "none" } : undefined}
									>
										<div
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "4px",
											}}
										>
											<span>{row.label}</span>
											{row.youSaid ? (
												<span
													style={{
														fontSize: "14px",
														fontWeight: 400,
														color: row.isMissing
															? "var(--sgds-danger-color-default)"
															: "var(--sgds-color-subtle)",
													}}
												>
													You said: {row.youSaid}
												</span>
											) : null}
											{row.editField ? (
												<button
													type="button"
													style={editLinkStyle}
													aria-label={
														EDIT_FIELD_CONFIG[row.editField].ariaLabel
													}
													onClick={() =>
														setOpenEditField(row.editField ?? null)
													}
												>
													<SgdsIcon name="edit" size="sm" />
													Edit
												</button>
											) : null}
										</div>
									</SgdsTableHead>
									<SgdsTableCell style={dividerStyle}>
										<div style={{ fontSize: "14px" }}>{row.simplified}</div>
									</SgdsTableCell>
									<SgdsTableCell style={dividerStyle}>
										<div style={{ fontSize: "14px" }}>{row.standard}</div>
									</SgdsTableCell>
								</SgdsTableRow>
							);
						})}
					</SgdsTable>
				</div>
				{showMissingError ? (
					<QuestionErrorText message={MISSING_ANSWERS_MESSAGE} />
				) : null}

				<SgdsAccordion density="compact" variant="border">
					<SgdsAccordionItem last-of-type="" ariaLabel="Your other answers">
						<div slot="header">Your other answers</div>
						<SgdsBadge slot="badge" variant="neutral" outlined>
							3 answers
						</SgdsBadge>
						<div slot="content">
							<SgdsTable tableBorder layout="fixed">
								{otherAnswers.map((answer, index) => {
									const isLastRow = index === otherAnswers.length - 1;
									const dividerStyle = isLastRow
										? undefined
										: tableCellDividerStyle;
									return (
										<SgdsTableRow key={answer.key}>
											<SgdsTableHead
												style={{
													...(isLastRow ? { borderBottom: "none" } : null),
													...(index === 0 ? { width: "40%" } : null),
												}}
											>
												{answer.label}
											</SgdsTableHead>
											<SgdsTableCell style={dividerStyle}>
												{answer.value}
											</SgdsTableCell>
											<SgdsTableCell
												style={{
													...dividerStyle,
													textAlign: "right",
													...(index === 0 ? { width: "88px" } : null),
												}}
											>
												<button
													type="button"
													style={editLinkStyle}
													aria-label={
														EDIT_FIELD_CONFIG[answer.editField].ariaLabel
													}
													onClick={() => setOpenEditField(answer.editField)}
												>
													<SgdsIcon name="edit" size="sm" />
													Edit
												</button>
											</SgdsTableCell>
										</SgdsTableRow>
									);
								})}
							</SgdsTable>
						</div>
					</SgdsAccordionItem>
				</SgdsAccordion>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "24px",
						padding: "24px",
						borderRadius: "16px",
						backgroundColor: "var(--da-colour-brand-100)",
						border: "1px solid var(--sgds-border-color-muted)",
					}}
				>
					<div style={{ display: "flex", gap: "16px" }}>
						<StepNumber value={2} />
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "4px",
								flex: "1 0 0",
							}}
						>
							<h2
								style={{
									fontSize: "24px",
									lineHeight: "28px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								Which application do you want to make?
							</h2>
							<p
								style={{
									fontSize: "16px",
									color: "var(--sgds-color-subtle)",
									margin: 0,
								}}
							>
								Choose one to continue.
							</p>
						</div>
					</div>

					<TileRadioGroup
						name="applicationChoice"
						ariaLabel="Which application do you want to make?"
						value={applicationChoice}
						onChange={(value) => {
							setApplicationChoice(value as ApplicationChoice);
							setShowError(false);
						}}
						error={showError ? ERROR_MESSAGE : undefined}
						controlPosition="end"
						labelWeight={600}
						options={[
							{ value: "simplified", label: "Simplified application" },
							{ value: "standard", label: "Standard application" },
							{ value: "help-deciding", label: "I need help deciding" },
						]}
					/>

					<SgdsAlert show variant="neutral" outlined>
						<InfoIcon slot="icon" />
						<div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
							<p style={{ margin: 0, fontSize: "14px", lineHeight: "20px" }}>
								You choose which application to make. The court decides if it
								can go ahead.
							</p>
							<p style={{ margin: 0, fontSize: "14px", lineHeight: "20px" }}>
								If you cannot reach someone, you tell the court why later, when
								you add your family.
							</p>
						</div>
					</SgdsAlert>
				</div>

				<ChooseNavigation onContinue={handleContinue} />
			</div>

			<EditAnswerDrawer
				open={openEditField !== null}
				onClose={closeEditDrawer}
				onSave={handleSaveEdit}
				ariaLabel={editConfig?.ariaLabel ?? "Edit answer"}
				title={editConfig?.title ?? ""}
			>
				{openEditField === "relationship" ? (
					<RelationshipQuestion
						group={relationshipGroupValue}
						relationship={relationship}
						reveals={relationshipReveals}
						showErrors={showRevealError}
						onChange={(answer) => {
							if (answer.group !== relationshipGroupValue) {
								setShowRevealError(false);
							}
							setRelationshipGroup(answer.group);
							setRelationship(answer.relationship);
							updateRelationshipReveals(answer.reveals);
							setShowMissingError(false);
						}}
					/>
				) : openEditField && editConfig ? (
					editConfig.type === "checkbox" ? (
						<TileCheckboxGroup
							name={`edit-${openEditField}`}
							ariaLabel={editConfig.title}
							value={editFieldValue(openEditField) as string[]}
							onChange={(value) => setEditFieldValue(openEditField, value)}
							options={editConfig.options}
							controlPosition="end"
							labelWeight={600}
						/>
					) : (
						<TileRadioGroup
							name={`edit-${openEditField}`}
							ariaLabel={editConfig.title}
							value={editFieldValue(openEditField) as string}
							controlPosition="end"
							labelWeight={600}
							onChange={(value) => {
								setEditFieldValue(openEditField, value);
								setShowRevealError(false);
							}}
							options={editConfig.options}
						/>
					)
				) : null}
			</EditAnswerDrawer>
		</CheckIfItFitsShell>
	);
}

/**
 * Back / Continue for S05-v3. Lives inside the shell so it can open the
 * "Standard application" and "I need help deciding" replies in the chat.
 */
function ChooseNavigation({
	onContinue,
}: {
	onContinue: (openHelp: (turn: HelpTurn) => void) => void;
}) {
	const { openHelp } = useGetHelp();
	return (
		<QuestionNavigation
			backHref="/check-if-it-fits/medical-report"
			onContinue={() => onContinue(openHelp)}
		/>
	);
}
