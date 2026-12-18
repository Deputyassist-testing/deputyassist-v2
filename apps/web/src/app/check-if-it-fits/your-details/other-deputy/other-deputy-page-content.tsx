"use client";

import { useState } from "react";
import {
	cardStyle,
	sgdsLinkStyle,
} from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { QuestionNavigation } from "../../../../components/check-if-it-fits/question-navigation";
import { TileRadioGroup } from "../../../../components/check-if-it-fits/tile-options";
import {
	DATE_OF_BIRTH_ERROR,
	DATE_OF_BIRTH_FUTURE_ERROR,
	FULL_NAME_REQUIRED_ERROR,
	focusFirstError,
	ID_TYPE_OPTIONS,
	idNumberFieldLabel,
	idNumberHint,
	isFutureDate,
	SALUTATION_ERROR,
	SALUTATION_OPTIONS,
	theirIdNumberRequiredError,
} from "../../../../components/check-if-it-fits/your-details-field-options";
import { YourDetailsGuideShell } from "../../../../components/check-if-it-fits/your-details-guide-shell";
import {
	DateField,
	SelectField,
	TextField,
} from "../../../../components/form/fields";
import {
	type DecisionModeAnswer,
	useYourDetails,
} from "../../../../lib/check-if-it-fits/your-details-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { SgdsLink } from "../../../../lib/sgds/dynamic-components";
import {
	fieldKindForIdType,
	validateField,
} from "../../../../lib/validation/field-kinds";

const RELATIONSHIP_OPTIONS = [
	{ value: "child", label: "Child" },
	{ value: "parent", label: "Parent" },
	{ value: "husband-or-wife", label: "Husband or wife" },
	{ value: "brother-or-sister", label: "Brother or sister" },
	{ value: "other-relative", label: "Other relative" },
	{ value: "other", label: "Someone else" },
];
const RELATIONSHIP_ERROR = "Select how they are related to the patient.";

const OTHER_DEPUTY_FIELD_ORDER = [
	{ key: "salutation", name: "otherDeputySalutation" },
	{ key: "fullName", name: "otherDeputyFullName" },
	{ key: "relationship", name: "otherDeputyRelationship" },
	{ key: "idNumber", name: "otherDeputyIdNumber" },
	{ key: "dateOfBirth", name: "otherDeputyDateOfBirth" },
	{ key: "contact", name: "otherDeputyEmail" },
	{ key: "mobile", name: "otherDeputyMobile" },
	{ key: "decisionMode", name: "otherDeputyDecisionMode" },
];

const CONTACT_REQUIRED_ERROR = "Add an email address or a mobile number.";
const DECISION_MODE_ERROR =
	"Select how you and the other deputy will make decisions.";

export function OtherDeputyPageContent() {
	const swipe = useSwipeNavigation();
	const { otherDeputy, setOtherDeputy, markDone } = useYourDetails();
	const [errors, setErrors] = useState<Record<string, string | undefined>>({});

	const handleContinue = () => {
		const nextErrors: Record<string, string | undefined> = {};
		if (otherDeputy.salutation === "") nextErrors.salutation = SALUTATION_ERROR;
		if (otherDeputy.fullName.trim() === "")
			nextErrors.fullName = FULL_NAME_REQUIRED_ERROR;
		if (otherDeputy.relationship === "")
			nextErrors.relationship = RELATIONSHIP_ERROR;
		if (otherDeputy.idNumber.trim() === "")
			nextErrors.idNumber = theirIdNumberRequiredError(otherDeputy.idType);
		else
			nextErrors.idNumber = validateField(
				fieldKindForIdType(otherDeputy.idType),
				otherDeputy.idNumber,
			);
		if (otherDeputy.dateOfBirth.trim() === "") {
			nextErrors.dateOfBirth = DATE_OF_BIRTH_ERROR;
		} else if (isFutureDate(otherDeputy.dateOfBirth)) {
			nextErrors.dateOfBirth = DATE_OF_BIRTH_FUTURE_ERROR;
		}
		const hasEmail = otherDeputy.email.trim() !== "";
		const hasMobile = otherDeputy.mobile.trim() !== "";
		if (!hasEmail && !hasMobile) {
			nextErrors.contact = CONTACT_REQUIRED_ERROR;
		} else {
			nextErrors.mobile = validateField("mobile", otherDeputy.mobile);
		}
		if (otherDeputy.decisionMode === "")
			nextErrors.decisionMode = DECISION_MODE_ERROR;

		if (Object.values(nextErrors).some(Boolean)) {
			setErrors(nextErrors);
			focusFirstError(OTHER_DEPUTY_FIELD_ORDER, nextErrors);
			return;
		}

		markDone();
		swipe.forward("/check-if-it-fits/medical-report-guide/plan");
	};

	return (
		<YourDetailsGuideShell
			chatMessage="Now add the other deputy’s details."
			progressLabel="Step 3 of 3"
			progressValue={100}
		>
			<div style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						STEP 3 OF 3
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add the other deputy’s details
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Ask the other deputy for these if you do not have them. They must
						also meet the four requirements.
					</p>
				</div>

				<SelectField
					label="Salutation"
					name="otherDeputySalutation"
					value={otherDeputy.salutation}
					onChange={(value) => {
						setOtherDeputy({ salutation: value });
						setErrors((prev) => ({ ...prev, salutation: undefined }));
					}}
					options={SALUTATION_OPTIONS}
					invalid={Boolean(errors.salutation)}
					invalidFeedback={errors.salutation}
				/>
				<TextField
					label="Full name, as on their ID"
					name="otherDeputyFullName"
					value={otherDeputy.fullName}
					onChange={(value) => {
						setOtherDeputy({ fullName: value });
						setErrors((prev) => ({ ...prev, fullName: undefined }));
					}}
					invalid={Boolean(errors.fullName)}
					invalidFeedback={errors.fullName}
				/>
				<SelectField
					label="How are they related to the patient?"
					name="otherDeputyRelationship"
					value={otherDeputy.relationship}
					onChange={(value) => {
						setOtherDeputy({ relationship: value });
						setErrors((prev) => ({ ...prev, relationship: undefined }));
					}}
					options={RELATIONSHIP_OPTIONS}
					invalid={Boolean(errors.relationship)}
					invalidFeedback={errors.relationship}
				/>
				<div style={{ display: "flex", gap: "12px" }}>
					<div style={{ width: "200px", flexShrink: 0 }}>
						<SelectField
							label="ID type"
							name="otherDeputyIdType"
							value={otherDeputy.idType}
							onChange={(value) => {
								if (value === otherDeputy.idType) return;
								// Figma S06h/S06i: changing the ID type clears the number.
								setOtherDeputy({ idType: value, idNumber: "" });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							options={ID_TYPE_OPTIONS}
						/>
					</div>
					<div style={{ flex: "1 0 0" }}>
						<TextField
							label={idNumberFieldLabel(otherDeputy.idType)}
							name="otherDeputyIdNumber"
							value={otherDeputy.idNumber}
							onChange={(value) => {
								setOtherDeputy({ idNumber: value });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							hintText={idNumberHint(otherDeputy.idType)}
							kind={fieldKindForIdType(otherDeputy.idType)}
							invalid={Boolean(errors.idNumber)}
							invalidFeedback={errors.idNumber}
						/>
					</div>
				</div>
				<DateField
					label="Date of birth"
					name="otherDeputyDateOfBirth"
					value={otherDeputy.dateOfBirth}
					onChange={(value) => {
						setOtherDeputy({ dateOfBirth: value });
						setErrors((prev) => ({ ...prev, dateOfBirth: undefined }));
					}}
					invalid={Boolean(errors.dateOfBirth)}
					invalidFeedback={errors.dateOfBirth}
				/>
				<TextField
					label="Email address"
					name="otherDeputyEmail"
					value={otherDeputy.email}
					onChange={(value) => {
						setOtherDeputy({ email: value });
						setErrors((prev) => ({ ...prev, contact: undefined }));
					}}
					hintText={
						errors.contact
							? undefined
							: "Add an email address, a mobile number, or both. The court may contact them about the application."
					}
					invalid={Boolean(errors.contact)}
					invalidFeedback={errors.contact}
				/>
				<TextField
					label="Mobile number"
					name="otherDeputyMobile"
					kind="mobile"
					value={otherDeputy.mobile}
					onChange={(value) => {
						setOtherDeputy({ mobile: value });
						setErrors((prev) => ({
							...prev,
							contact: undefined,
							mobile: undefined,
						}));
					}}
					invalid={Boolean(errors.mobile)}
					invalidFeedback={errors.mobile}
				/>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "16px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						How will you and the other deputy make decisions?
					</p>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Together only: you must both agree on every decision. The court
						calls this “jointly”.
						<br />
						Together or on your own: either of you can decide alone. The court
						calls this “jointly and severally”.
					</p>
					<SgdsLink style={sgdsLinkStyle}>
						<a
							href="https://ask.gov.sg/sgcourts/questions/cmjtcty0p00d58sfxbqh7qlr5"
							target="_blank"
							rel="noopener noreferrer"
						>
							Can the court appoint more than one deputy? (Ask.gov)
						</a>
					</SgdsLink>
					<TileRadioGroup
						name="otherDeputyDecisionMode"
						ariaLabel="How will you and the other deputy make decisions?"
						value={otherDeputy.decisionMode}
						onChange={(value) => {
							setOtherDeputy({ decisionMode: value as DecisionModeAnswer });
							setErrors((prev) => ({ ...prev, decisionMode: undefined }));
						}}
						error={errors.decisionMode}
						controlPosition="end"
						labelWeight={600}
						options={[
							{ value: "jointly", label: "Together only" },
							{
								value: "jointly-and-severally",
								label: "Together or on your own",
							},
						]}
					/>
				</div>

				<QuestionNavigation
					backHref="/check-if-it-fits/your-details/person"
					onContinue={handleContinue}
					continueLabel="Save and continue"
				/>
			</div>
		</YourDetailsGuideShell>
	);
}
