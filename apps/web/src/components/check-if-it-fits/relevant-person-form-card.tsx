"use client";

import { useEffect, useRef, useState } from "react";
import type { RelevantPerson } from "../../lib/check-if-it-fits/relevant-persons-state";
import {
	SUCCESSOR_PLACE_REQUIRED_ERROR,
	type SuccessorHolder,
	successorProblem,
} from "../../lib/check-if-it-fits/successor-deputies";
import {
	SgdsButton,
	SgdsCheckbox,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
import {
	fieldKindForIdType,
	validateField,
} from "../../lib/validation/field-kinds";
import { DateField, SelectField, TextField } from "../form/fields";
import { cardStyle } from "./check-if-it-fits-shell";
import { RelevantPersonConsentFields } from "./relevant-person-consent-fields";
import {
	ANOTHER_REASON_REQUIRED_ERROR,
	CAN_GIVE_CONSENT_REQUIRED_ERROR,
	CANNOT_GIVE_CONSENT_REASON_ERROR,
	CONTACT_INFO_REQUIRED_ERROR,
	cannotReachReasonError,
	FULL_NAME_REQUIRED_ERROR,
	idNumberOrNotSureError,
	NOT_INVOLVED_REQUIRED_ERROR,
	PRACTICE_DIRECTION_CONFIRM_ERROR,
	RELATIONSHIP_REQUIRED_ERROR,
	WHAT_TRIED_REQUIRED_ERROR,
} from "./relevant-persons-field-options";
import {
	ID_TYPE_OPTIONS,
	idNumberFieldLabel,
	idNumberHint,
} from "./your-details-field-options";

/**
 * Add/edit form for one relevant person (sibling, parent, child or spouse) —
 * Figma S07b-0 to S07c-1 (add a sibling), S07g (add a parent) and S07e /
 * S07e-1 (edit in the chat card). It opens in place inside the chat card;
 * focus goes to the form title. The submit button is never disabled: missing
 * answers show errors on the fields and focus moves to the first one.
 */
export function RelevantPersonFormCard({
	stepLabel = "RELEVANT PERSONS · STEP 1 OF 2",
	title,
	description,
	person,
	onChange,
	relationshipOptions,
	showSuccessorDeputy = false,
	successorHolders = [],
	submitLabel,
	submitIcon,
	onCancel,
	onSubmit,
	onRemove,
}: {
	stepLabel?: string;
	title: string;
	description: string;
	person: RelevantPerson;
	onChange: (value: Partial<RelevantPerson>) => void;
	relationshipOptions?: { value: string; label: string }[];
	showSuccessorDeputy?: boolean;
	/** Who else already holds a successor deputy place. */
	successorHolders?: SuccessorHolder[];
	submitLabel: string;
	/** Figma: add buttons have a plus icon; "Save changes" has none. */
	submitIcon?: string;
	onCancel: () => void;
	onSubmit: () => void;
	/** Edit only: shows "Remove this person" under a divider (Figma S07e). */
	onRemove?: () => void;
}) {
	const [errors, setErrors] = useState<Record<string, string | undefined>>({});
	const cardRef = useRef<HTMLDivElement>(null);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const personName = person.fullName.trim() || "this person";
	const successor = showSuccessorDeputy
		? successorProblem(person, successorHolders)
		: {};
	// P2-08: the "add more" reminder shows once per box, after Add is pressed.
	const [checking, setChecking] = useState(false);
	const [promptBox, setPromptBox] = useState<
		"not-involved" | "cannot-reach" | null
	>(null);
	const promptShownFor = useRef<Set<string>>(new Set());
	const checkTimer = useRef<number | undefined>(undefined);

	useEffect(() => () => window.clearTimeout(checkTimer.current), []);

	useEffect(() => {
		titleRef.current?.focus();
	}, []);

	const handleSubmit = () => {
		const nextErrors: Record<string, string | undefined> = {};
		if (person.fullName.trim() === "")
			nextErrors.fullName = FULL_NAME_REQUIRED_ERROR;
		if (relationshipOptions && person.relationshipLabel.trim() === "")
			nextErrors.relationship = RELATIONSHIP_REQUIRED_ERROR;
		if (person.canGiveConsent === "")
			nextErrors.canGiveConsent = CAN_GIVE_CONSENT_REQUIRED_ERROR;
		if (
			person.canGiveConsent === "yes" &&
			person.email.trim() === "" &&
			person.mobile.trim() === ""
		) {
			nextErrors.contactInfo = CONTACT_INFO_REQUIRED_ERROR;
		}
		if (person.canGiveConsent === "yes") {
			nextErrors.email = validateField("email", person.email);
			nextErrors.mobile = validateField("mobile", person.mobile);
		}
		// The ID number is needed unless "I am not sure" is ticked, and a
		// filled-in NRIC or FIN must pass the checksum.
		if (!person.idNumberNotSure) {
			nextErrors.idNumber =
				person.idNumber.trim() === ""
					? idNumberOrNotSureError(person.idType)
					: validateField(fieldKindForIdType(person.idType), person.idNumber);
		}
		// P2-05: the first two already show on the form (see `successor` below).
		if (successor.question) nextErrors.successorDeputy = successor.question;
		else if (successor.place) nextErrors.successorDeputyOrder = successor.place;
		else if (successor.missingPlace)
			nextErrors.successorDeputyOrder = SUCCESSOR_PLACE_REQUIRED_ERROR;
		if (person.canGiveConsent === "no") {
			if (person.cannotGiveConsentReason === "") {
				nextErrors.cannotGiveConsentReason = CANNOT_GIVE_CONSENT_REASON_ERROR;
			} else if (person.cannotGiveConsentReason === "cannot-reach") {
				if (person.cannotReachReason === "") {
					nextErrors.cannotReachReason = cannotReachReasonError(personName);
				} else if (
					person.cannotReachReason === "another-reason" &&
					person.anotherReasonText.trim() === ""
				) {
					nextErrors.anotherReasonText = ANOTHER_REASON_REQUIRED_ERROR;
				}
				if (person.whatTriedText.trim() === "") {
					nextErrors.whatTriedText = WHAT_TRIED_REQUIRED_ERROR;
				}
			} else if (
				person.cannotGiveConsentReason === "not-involved" &&
				person.notInvolvedText.trim() === ""
			) {
				nextErrors.notInvolvedText = NOT_INVOLVED_REQUIRED_ERROR;
			} else if (
				person.cannotGiveConsentReason === "court-rules" &&
				!person.practiceDirectionChecked
			) {
				nextErrors.practiceDirectionChecked = PRACTICE_DIRECTION_CONFIRM_ERROR;
			}
		}

		if (Object.values(nextErrors).some(Boolean)) {
			setErrors(nextErrors);
			// Focus the first field with an error once SGDS has re-rendered.
			window.setTimeout(() => {
				// Tiles have no invalid field to focus, so use their error line.
				const first = cardRef.current?.querySelector<HTMLElement>(
					"[invalid], [hasfeedback][invalid], [role=alert][tabindex]",
				);
				first?.focus();
				first?.scrollIntoView({ block: "center" });
			}, 50);
			return;
		}
		// P2-08 (Figma S07c-2 · Loading, 5087:53598): check the answer for 1.5
		// seconds, then remind once. Only the two Family consent reason boxes.
		const box =
			person.canGiveConsent === "no" &&
			(person.cannotGiveConsentReason === "not-involved" ||
				person.cannotGiveConsentReason === "cannot-reach")
				? person.cannotGiveConsentReason
				: null;
		if (box && !promptShownFor.current.has(box)) {
			promptShownFor.current.add(box);
			setChecking(true);
			checkTimer.current = window.setTimeout(() => {
				setChecking(false);
				setPromptBox(box);
			}, 1500);
			return;
		}
		onSubmit();
	};

	const addMorePrompt = promptBox
		? {
				box: promptBox,
				onContinue: onSubmit,
				onAdd: () => {
					setPromptBox(null);
					window.setTimeout(() => {
						cardRef.current
							?.querySelector<HTMLElement>(
								promptBox === "not-involved"
									? "[name=notInvolvedText]"
									: "[name=whatTriedText]",
							)
							?.focus();
					}, 0);
				},
			}
		: null;

	return (
		// Figma Family consent Motion table: card swaps in place, 200ms fade.
		<div ref={cardRef} className="da-fade-200" style={cardStyle}>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					{stepLabel}
				</p>
				<h2
					ref={titleRef}
					tabIndex={-1}
					style={{
						fontSize: "22px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
						outline: "none",
					}}
				>
					{title}
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					{description}
				</p>
			</div>

			<TextField
				label="Full name"
				name="relevantPersonFullName"
				value={person.fullName}
				onChange={(value) => {
					onChange({ fullName: value });
					setErrors((prev) => ({ ...prev, fullName: undefined }));
				}}
				invalid={Boolean(errors.fullName)}
				invalidFeedback={errors.fullName}
			/>

			{relationshipOptions ? (
				<SelectField
					label="How are they related to the patient?"
					name="relevantPersonRelationship"
					value={person.relationshipLabel}
					onChange={(value) => {
						onChange({ relationshipLabel: value });
						setErrors((prev) => ({ ...prev, relationship: undefined }));
					}}
					options={relationshipOptions}
					placeholder="Select"
					invalid={Boolean(errors.relationship)}
					invalidFeedback={errors.relationship}
				/>
			) : null}

			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<div style={{ display: "flex", gap: "12px" }}>
					<div style={{ width: "200px", flexShrink: 0 }}>
						<SelectField
							// Remount so the empty "Select" placeholder shows while ticked.
							key={person.idNumberNotSure ? "id-not-sure" : "id-known"}
							label="ID type"
							name="relevantPersonIdType"
							// Figma S07b-0 · State · ID not sure ticked (4934:47825, 9
							// Dec): both ID fields are disabled and empty while ticked.
							value={person.idNumberNotSure ? "" : person.idType}
							placeholder="Select"
							disabled={person.idNumberNotSure}
							onChange={(value) => {
								onChange({ idType: value as RelevantPerson["idType"] });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							options={ID_TYPE_OPTIONS}
						/>
					</div>
					<div style={{ flex: "1 0 0" }}>
						<TextField
							label={idNumberFieldLabel(person.idType)}
							name="relevantPersonIdNumber"
							value={person.idNumber}
							hintText={idNumberHint(person.idType)}
							kind={fieldKindForIdType(person.idType)}
							onChange={(value) => {
								onChange({ idNumber: value });
								setErrors((prev) => ({ ...prev, idNumber: undefined }));
							}}
							disabled={person.idNumberNotSure}
							invalid={Boolean(errors.idNumber)}
							invalidFeedback={errors.idNumber}
						/>
					</div>
				</div>
				<SgdsCheckbox
					name="relevantPersonIdNumberNotSure"
					checked={person.idNumberNotSure}
					onSgdsChange={(event) => {
						const checked = (
							event.target as HTMLInputElement & { checked: boolean }
						).checked;
						onChange({
							idNumberNotSure: checked,
							idNumber: checked ? "" : person.idNumber,
						});
						setErrors((prev) => ({ ...prev, idNumber: undefined }));
					}}
				>
					I am not sure
				</SgdsCheckbox>
			</div>

			<DateField
				label="Date of birth (optional)"
				name="relevantPersonDateOfBirth"
				value={person.dateOfBirth}
				onChange={(value) => onChange({ dateOfBirth: value })}
				hintText="We use this to calculate their age."
			/>

			<RelevantPersonConsentFields
				personName={personName}
				person={person}
				onChange={onChange}
				errors={errors}
				setErrors={setErrors}
				showSuccessorDeputy={showSuccessorDeputy}
				successorQuestionError={successor.question}
				successorPlaceError={successor.place}
				addMorePrompt={addMorePrompt}
			/>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton variant="outline" ariaLabel="Cancel" onClick={onCancel}>
					Cancel
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel={submitLabel}
					loading={checking}
					onClick={handleSubmit}
				>
					{submitIcon ? <SgdsIcon slot="leftIcon" name={submitIcon} /> : null}
					{submitLabel}
				</SgdsButton>
			</div>

			{onRemove ? (
				<div
					style={{
						borderTop: "1px solid var(--sgds-border-color-muted)",
						paddingTop: "16px",
					}}
				>
					<SgdsButton
						variant="ghost"
						tone="danger"
						ariaLabel="Remove this person"
						onClick={onRemove}
					>
						Remove this person
					</SgdsButton>
				</div>
			) : null}
		</div>
	);
}
