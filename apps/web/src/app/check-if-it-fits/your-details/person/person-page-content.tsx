"use client";

import { useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { CITIZENSHIP_COUNTRY_OPTIONS } from "../../../../components/check-if-it-fits/citizenship-country-options";
import { QuestionNavigation } from "../../../../components/check-if-it-fits/question-navigation";
import { TileRadioGroup } from "../../../../components/check-if-it-fits/tile-options";
import {
	CITIZEN_OF_ERROR,
	CITIZEN_OF_LABEL,
	CITIZEN_OF_PLACEHOLDER,
	DATE_OF_BIRTH_ERROR,
	DATE_OF_BIRTH_FUTURE_ERROR,
	FULL_NAME_REQUIRED_ERROR,
	focusFirstError,
	ID_TYPE_OPTIONS,
	idNumberFieldLabel,
	idNumberHint,
	idNumberRequiredError,
	isFutureDate,
	NATIONALITY_ERROR,
	NATIONALITY_OPTIONS,
	SALUTATION_ERROR,
	SALUTATION_OPTIONS,
	yourDetailsProgress,
} from "../../../../components/check-if-it-fits/your-details-field-options";
import { YourDetailsGuideShell } from "../../../../components/check-if-it-fits/your-details-guide-shell";
import {
	ComboBoxField,
	DateField,
	SelectField,
	TextField,
} from "../../../../components/form/fields";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	type SameAddressAnswer,
	useYourDetails,
} from "../../../../lib/check-if-it-fits/your-details-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import {
	fieldKindForIdType,
	validateField,
} from "../../../../lib/validation/field-kinds";

const APPLICANT_HOME_ADDRESS =
	"Blk 123 Tampines Street 11, #05-67, Singapore 521123";

const PERSON_FIELD_ORDER = [
	{ key: "salutation", name: "personSalutation" },
	{ key: "fullName", name: "personFullName" },
	{ key: "idNumber", name: "personIdNumber" },
	{ key: "dateOfBirth", name: "personDateOfBirth" },
	{ key: "nationality", name: "personNationality" },
	{ key: "citizenOf", name: "personCitizenOf" },
	{ key: "sameAddress", name: "personSameAddress" },
	{ key: "postalCode", name: "personPostalCode" },
	{ key: "blockAndStreet", name: "personBlockAndStreet" },
];

const SAME_ADDRESS_ERROR = "Select if their address is the same as yours.";
const POSTAL_CODE_ERROR = "Enter a 6-digit postal code.";
const BLOCK_AND_STREET_ERROR = "Enter the block and street name.";

export function PersonPageContent() {
	const swipe = useSwipeNavigation();
	const { otherDeputy } = useCheckIfItFits();
	const { person, setPerson, markDone } = useYourDetails();
	const [errors, setErrors] = useState<Record<string, string | undefined>>({});

	const totalSteps = otherDeputy === "yes" ? 3 : 2;

	const handleContinue = () => {
		const nextErrors: Record<string, string | undefined> = {};
		if (person.salutation === "") nextErrors.salutation = SALUTATION_ERROR;
		if (person.fullName.trim() === "")
			nextErrors.fullName = FULL_NAME_REQUIRED_ERROR;
		if (person.idNumber.trim() === "")
			nextErrors.idNumber = idNumberRequiredError(person.idType);
		else
			nextErrors.idNumber = validateField(
				fieldKindForIdType(person.idType),
				person.idNumber,
			);
		if (person.dateOfBirth.trim() === "") {
			nextErrors.dateOfBirth = DATE_OF_BIRTH_ERROR;
		} else if (isFutureDate(person.dateOfBirth)) {
			nextErrors.dateOfBirth = DATE_OF_BIRTH_FUTURE_ERROR;
		}
		if (person.nationality === "") nextErrors.nationality = NATIONALITY_ERROR;
		if (person.nationality === "other" && person.citizenOf === "")
			nextErrors.citizenOf = CITIZEN_OF_ERROR;
		if (person.sameAddress === "") nextErrors.sameAddress = SAME_ADDRESS_ERROR;
		if (person.sameAddress === "no") {
			if (person.postalCode.trim() === "")
				nextErrors.postalCode = POSTAL_CODE_ERROR;
			if (person.blockAndStreet.trim() === "")
				nextErrors.blockAndStreet = BLOCK_AND_STREET_ERROR;
		}

		if (Object.values(nextErrors).some(Boolean)) {
			setErrors(nextErrors);
			focusFirstError(PERSON_FIELD_ORDER, nextErrors);
			return;
		}

		if (otherDeputy === "yes") {
			swipe.forward("/check-if-it-fits/your-details/other-deputy");
			return;
		}
		markDone();
		swipe.forward("/check-if-it-fits/medical-report-guide/plan");
	};

	return (
		<YourDetailsGuideShell
			chatMessage="Now add the patient’s details."
			progressLabel={`Step 2 of ${totalSteps}`}
			progressValue={yourDetailsProgress(2, totalSteps)}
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
						STEP 2 OF {totalSteps}
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add the patient’s details
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Copy these from the patient’s ID. Singpass cannot fill them in for
						you.
					</p>
				</div>

				<SelectField
					label="Salutation"
					name="personSalutation"
					value={person.salutation}
					onChange={(value) => {
						setPerson({ salutation: value });
						setErrors((prev) => ({ ...prev, salutation: undefined }));
					}}
					options={SALUTATION_OPTIONS}
					invalid={Boolean(errors.salutation)}
					invalidFeedback={errors.salutation}
				/>
				<TextField
					label="Full name, as on their ID"
					name="personFullName"
					value={person.fullName}
					onChange={(value) => {
						setPerson({ fullName: value });
						setErrors((prev) => ({ ...prev, fullName: undefined }));
					}}
					invalid={Boolean(errors.fullName)}
					invalidFeedback={errors.fullName}
				/>
				<div style={{ display: "flex", gap: "12px" }}>
					<div style={{ width: "200px", flexShrink: 0 }}>
						<SelectField
							label="ID type"
							name="personIdType"
							value={person.idType}
							onChange={(value) => {
								if (value === person.idType) return;
								// Figma S06h: changing the ID type clears the number.
								setPerson({ idType: value, idNumber: "" });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							options={ID_TYPE_OPTIONS}
						/>
					</div>
					<div style={{ flex: "1 0 0" }}>
						<TextField
							label={idNumberFieldLabel(person.idType)}
							name="personIdNumber"
							value={person.idNumber}
							onChange={(value) => {
								setPerson({ idNumber: value });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							hintText={idNumberHint(person.idType)}
							kind={fieldKindForIdType(person.idType)}
							invalid={Boolean(errors.idNumber)}
							invalidFeedback={errors.idNumber}
						/>
					</div>
				</div>
				<DateField
					label="Date of birth"
					name="personDateOfBirth"
					value={person.dateOfBirth}
					onChange={(value) => {
						setPerson({ dateOfBirth: value });
						setErrors((prev) => ({ ...prev, dateOfBirth: undefined }));
					}}
					invalid={Boolean(errors.dateOfBirth)}
					invalidFeedback={errors.dateOfBirth}
				/>
				<SelectField
					label="Nationality"
					name="personNationality"
					value={person.nationality}
					onChange={(value) => {
						setPerson({
							nationality: value,
							...(value === "other" ? {} : { citizenOf: "" }),
						});
						setErrors((prev) => ({
							...prev,
							nationality: undefined,
							citizenOf: undefined,
						}));
					}}
					options={NATIONALITY_OPTIONS}
					invalid={Boolean(errors.nationality)}
					invalidFeedback={errors.nationality}
				/>
				{person.nationality === "other" && (
					<ComboBoxField
						label={CITIZEN_OF_LABEL}
						name="personCitizenOf"
						value={person.citizenOf}
						onChange={(value) => {
							setPerson({ citizenOf: value });
							setErrors((prev) => ({ ...prev, citizenOf: undefined }));
						}}
						options={CITIZENSHIP_COUNTRY_OPTIONS}
						placeholder={CITIZEN_OF_PLACEHOLDER}
						invalid={Boolean(errors.citizenOf)}
						invalidFeedback={errors.citizenOf}
					/>
				)}

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "16px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Is their home address the same as yours?
					</p>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Your address: {APPLICANT_HOME_ADDRESS}
					</p>
					<TileRadioGroup
						name="personSameAddress"
						ariaLabel="Is their home address the same as yours?"
						value={person.sameAddress}
						onChange={(value) => {
							setPerson({ sameAddress: value as SameAddressAnswer });
							setErrors((prev) => ({
								...prev,
								sameAddress: undefined,
								postalCode: undefined,
								blockAndStreet: undefined,
							}));
						}}
						error={errors.sameAddress}
						controlPosition="end"
						labelWeight={600}
						revealVariant="flat"
						options={[
							{ value: "yes", label: "Yes, it is the same" },
							{
								value: "no",
								label: "No, it is different",
								reveal: (
									<>
										<TextField
											label="Postal code"
											name="personPostalCode"
											value={person.postalCode}
											onChange={(value) => {
												setPerson({ postalCode: value });
												setErrors((prev) => ({
													...prev,
													postalCode: undefined,
												}));
											}}
											invalid={Boolean(errors.postalCode)}
											invalidFeedback={errors.postalCode}
										/>
										<TextField
											label="Block and street name"
											name="personBlockAndStreet"
											value={person.blockAndStreet}
											onChange={(value) => {
												setPerson({ blockAndStreet: value });
												setErrors((prev) => ({
													...prev,
													blockAndStreet: undefined,
												}));
											}}
											invalid={Boolean(errors.blockAndStreet)}
											invalidFeedback={errors.blockAndStreet}
										/>
										<TextField
											label="Unit number (optional)"
											name="personUnitNumber"
											value={person.unitNumber}
											onChange={(value) => setPerson({ unitNumber: value })}
										/>
									</>
								),
							},
						]}
					/>
				</div>

				<QuestionNavigation
					backHref="/check-if-it-fits/your-details/applicant"
					onContinue={handleContinue}
					continueLabel="Save and continue"
				/>
			</div>
		</YourDetailsGuideShell>
	);
}
