"use client";

import type { CSSProperties, ReactNode } from "react";
import {
	SgdsAlert,
	SgdsCheckbox,
	SgdsIcon,
	SgdsRadio,
	SgdsRadioGroup,
} from "../../lib/sgds/dynamic-components";
import { TextareaField, TextField } from "../form/fields";
import {
	AddMorePrompt,
	CANNOT_REACH_PROMPT_TOPICS,
	NOT_INVOLVED_PROMPT_TOPICS,
} from "./add-more-prompt";
import { ExpandIn } from "./expand-in";
import { InfoIcon } from "./info-icon";
import {
	CANNOT_GIVE_CONSENT_REASON_OPTIONS,
	CANNOT_REACH_REASON_OPTIONS,
	LACKS_CAPACITY_NOTE,
	NOT_INVOLVED_NOTE,
	PRACTICE_DIRECTION_CHECKBOX_LABEL,
	PRACTICE_DIRECTION_CONFIRM_ERROR,
	PRACTICE_DIRECTION_WARNING_BODY,
	PRACTICE_DIRECTION_WARNING_TITLE,
	SUCCESSOR_DEPUTY_OPTIONS,
	SUCCESSOR_DEPUTY_ORDER_OPTIONS,
} from "./relevant-persons-field-options";
import { followUpPanelStyle, TileRadioGroup } from "./tile-options";

/**
 * "Panel · Follow-up questions" (Figma, 9 Dec 2026): follow-up questions
 * opened by an answer sit in a grey panel with a purple left line, 12px
 * under the tiles, 24px between questions. Eases open like before.
 */
function FollowUpPanel({ children }: { children: ReactNode }) {
	return (
		<ExpandIn>
			<div style={followUpPanelStyle}>{children}</div>
		</ExpandIn>
	);
}

type ConsentFieldsPerson = {
	canGiveConsent: "yes" | "no" | "";
	email: string;
	mobile: string;
	cannotGiveConsentReason: string;
	cannotReachReason: string;
	anotherReasonText: string;
	whatTriedText: string;
	notInvolvedText: string;
	practiceDirectionChecked: boolean;
	successorDeputy: "yes" | "no" | "";
	successorDeputyOrder: "first" | "second" | "";
};

const questionStyle: CSSProperties = {
	fontSize: "16px",
	fontWeight: 600,
	color: "var(--sgds-form-color-default)",
	margin: 0,
};

const questionHintStyle: CSSProperties = {
	fontSize: "14px",
	color: "var(--sgds-color-default)",
	margin: 0,
};

/**
 * A question answered with a plain SGDS Radio group (no tiles) — Figma S07c
 * "Why can they not give consent?" and "Why can you not reach [name]?".
 * `children` renders right under one option (S07c-1 "Tell us the reason").
 */
function PlainRadioQuestion({
	name,
	question,
	hint,
	value,
	options,
	onChange,
	error,
	revealUnder,
}: {
	name: string;
	question: string;
	hint?: string;
	value: string;
	options: { value: string; label: string }[];
	onChange: (value: string) => void;
	error?: string;
	revealUnder?: { value: string; content: ReactNode };
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
				<p style={questionStyle}>{question}</p>
				{hint ? <p style={questionHintStyle}>{hint}</p> : null}
			</div>
			<SgdsRadioGroup
				name={name}
				aria-label={question}
				value={value}
				required
				invalid={Boolean(error) && value === ""}
				hasFeedback={Boolean(error)}
				invalidFeedback={error}
				onSgdsChange={(event) => {
					// After a failed submit, the first click can reach the group with
					// no value (seen 9 Dec, also before these changes). Ignore it so
					// the answer is not wiped; the next click selects as normal.
					if (event.detail.value === undefined) return;
					onChange(event.detail.value as string);
				}}
			>
				{options.map((option) => (
					<SgdsRadio
						key={option.value}
						value={option.value}
						checked={value === option.value}
					>
						{option.label}
					</SgdsRadio>
				))}
			</SgdsRadioGroup>
			{revealUnder && value === revealUnder.value ? (
				<ExpandIn>{revealUnder.content}</ExpandIn>
			) : null}
		</div>
	);
}

/**
 * Shared consent question + reveals used by every add/edit person form
 * (sibling, parent, child) — Figma S07b, S07c, S07c-1 and the successor
 * deputy state. Nothing is picked at first; Yes shows email, mobile and the
 * successor deputy question; No shows the 6 iFAMS reasons, and "I cannot
 * reach them" adds the reach reasons and "What did you try" below them.
 */
export function RelevantPersonConsentFields({
	personName,
	person,
	onChange,
	errors,
	setErrors,
	showSuccessorDeputy = false,
	successorQuestionError,
	successorPlaceError,
	addMorePrompt = null,
}: {
	personName: string;
	person: ConsentFieldsPerson;
	onChange: (value: Partial<ConsentFieldsPerson>) => void;
	errors: Record<string, string | undefined>;
	setErrors: (
		updater: (
			previous: Record<string, string | undefined>,
		) => Record<string, string | undefined>,
	) => void;
	showSuccessorDeputy?: boolean;
	/** P2-05: picked Yes, but both successor deputy places are gone. */
	successorQuestionError?: string;
	/** P2-05: picked a successor deputy place that someone else holds. */
	successorPlaceError?: string;
	/** P2-08: which reason box shows the "add more" reminder (null = none). */
	addMorePrompt?: {
		box: "not-involved" | "cannot-reach";
		onContinue: () => void;
		onAdd: () => void;
	} | null;
}) {
	// One error shows under the email box: a wrong format, or "add an email or
	// a mobile number" when both are empty.
	const emailError = errors.email ?? errors.contactInfo;
	const clearError = (key: string) =>
		setErrors((prev) => ({ ...prev, [key]: undefined }));

	const yesContactFields = (
		<>
			<TextField
				label="Email address"
				name="personEmail"
				kind="email"
				value={person.email}
				onChange={(value) => {
					onChange({ email: value });
					clearError("contactInfo");
					clearError("email");
				}}
				hintText="Add an email address, a mobile number, or both. The court uses them to send the consent link. For example, name@example.com."
				invalid={Boolean(emailError)}
				invalidFeedback={emailError}
			/>
			<TextField
				label="Mobile number"
				name="personMobile"
				kind="mobile"
				value={person.mobile}
				onChange={(value) => {
					onChange({ mobile: value });
					clearError("contactInfo");
					clearError("mobile");
				}}
				hintText="For example, 9123 4567."
				invalid={Boolean(errors.mobile)}
				invalidFeedback={errors.mobile}
			/>
		</>
	);

	const successorQuestion = (
		<>
			{showSuccessorDeputy ? (
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p style={questionStyle}>
						Should this person take over as deputy if you can no longer act as
						deputy? (optional)
					</p>
					<p style={questionHintStyle}>
						This is called a successor deputy. They must meet the same four
						requirements as a deputy. You can name up to two: a first and a
						second. The court decides if this person can take over.
					</p>
					<TileRadioGroup
						name="successorDeputy"
						ariaLabel="Should this person take over as deputy if you can no longer act as deputy?"
						required={false}
						value={person.successorDeputy}
						controlPosition="end"
						labelWeight={600}
						onChange={(value) => {
							onChange({
								successorDeputy: value as "yes" | "no",
								successorDeputyOrder:
									value === "yes" ? person.successorDeputyOrder : "",
							});
							clearError("successorDeputyOrder");
						}}
						answerError={successorQuestionError}
						options={SUCCESSOR_DEPUTY_OPTIONS}
					/>
					{/* No First / Second question when both places are gone (5063:51199). */}
					{person.successorDeputy === "yes" && !successorQuestionError ? (
						<FollowUpPanel>
							<div
								style={{ display: "flex", flexDirection: "column", gap: "8px" }}
							>
								<p style={questionStyle}>First or second successor deputy?</p>
								<TileRadioGroup
									name="successorDeputyOrder"
									ariaLabel="First or second successor deputy?"
									required={false}
									value={person.successorDeputyOrder}
									controlPosition="end"
									labelWeight={600}
									onChange={(value) => {
										onChange({
											successorDeputyOrder: value as "first" | "second",
										});
										clearError("successorDeputyOrder");
									}}
									error={errors.successorDeputyOrder}
									answerError={successorPlaceError}
									options={SUCCESSOR_DEPUTY_ORDER_OPTIONS}
								/>
							</div>
						</FollowUpPanel>
					) : null}
				</div>
			) : null}
		</>
	);

	const noReveal = (
		<>
			<PlainRadioQuestion
				name="cannotGiveConsentReason"
				question="Why can they not give consent?"
				hint="Select the main reason."
				value={person.cannotGiveConsentReason}
				options={CANNOT_GIVE_CONSENT_REASON_OPTIONS}
				onChange={(value) => {
					onChange({
						cannotGiveConsentReason: value,
						cannotReachReason: "",
						anotherReasonText: "",
					});
					clearError("cannotGiveConsentReason");
					clearError("whatTriedText");
					clearError("notInvolvedText");
				}}
				error={errors.cannotGiveConsentReason}
			/>
			{person.cannotGiveConsentReason === "cannot-reach" ? (
				<ExpandIn gap="24px">
					<>
						<PlainRadioQuestion
							name="cannotReachReason"
							question={`Why can you not reach ${personName}?`}
							hint="Select the closest reason. The court may ask about this later."
							value={person.cannotReachReason}
							options={CANNOT_REACH_REASON_OPTIONS}
							onChange={(value) => {
								onChange({ cannotReachReason: value, anotherReasonText: "" });
								clearError("cannotReachReason");
							}}
							error={errors.cannotReachReason}
							revealUnder={{
								value: "another-reason",
								content: (
									<TextareaField
										label="Tell us the reason"
										name="anotherReasonText"
										value={person.anotherReasonText}
										onChange={(value) => {
											onChange({ anotherReasonText: value });
											clearError("anotherReasonText");
										}}
										hintText="For example, “They moved and did not leave a new address.”"
										invalid={Boolean(errors.anotherReasonText)}
										invalidFeedback={errors.anotherReasonText}
									/>
								),
							}}
						/>
						<TextareaField
							label="What did you try, and when?"
							name="whatTriedText"
							value={person.whatTriedText}
							onChange={(value) => {
								onChange({ whatTriedText: value });
								clearError("whatTriedText");
							}}
							hintText="For example, “Called their old number in March. Asked our cousins.” The court may ask about this."
							invalid={Boolean(errors.whatTriedText)}
							invalidFeedback={errors.whatTriedText}
						/>
						{addMorePrompt?.box === "cannot-reach" ? (
							<AddMorePrompt
								topics={CANNOT_REACH_PROMPT_TOPICS}
								onContinue={addMorePrompt.onContinue}
								onAdd={addMorePrompt.onAdd}
							/>
						) : null}
					</>
				</ExpandIn>
			) : null}
			{person.cannotGiveConsentReason === "cannot-make-decisions" ? (
				<ExpandIn>
					<SgdsAlert show variant="neutral" outlined>
						<InfoIcon slot="icon" />
						{LACKS_CAPACITY_NOTE}
					</SgdsAlert>
				</ExpandIn>
			) : null}
			{/* P2-02 (15 Dec): note + required reason box (Figma S07c-2, 5013:61681). */}
			{person.cannotGiveConsentReason === "not-involved" ? (
				<ExpandIn gap="24px">
					<>
						<SgdsAlert show variant="neutral" outlined>
							<InfoIcon slot="icon" />
							{NOT_INVOLVED_NOTE}
						</SgdsAlert>
						<TextareaField
							label="Tell us why they are not involved"
							name="notInvolvedText"
							value={person.notInvolvedText}
							onChange={(value) => {
								onChange({ notInvolvedText: value });
								clearError("notInvolvedText");
							}}
							hintText="For example, when you last had contact, and whether they share any bank accounts or property with the patient."
							invalid={Boolean(errors.notInvolvedText)}
							invalidFeedback={errors.notInvolvedText}
						/>
						{addMorePrompt?.box === "not-involved" ? (
							<AddMorePrompt
								topics={NOT_INVOLVED_PROMPT_TOPICS}
								onContinue={addMorePrompt.onContinue}
								onAdd={addMorePrompt.onAdd}
							/>
						) : null}
					</>
				</ExpandIn>
			) : null}
			{/* P2-04 (15 Dec): inline warning, not a pop-up (Figma S07c-4, 5053:49882). */}
			{person.cannotGiveConsentReason === "court-rules" ? (
				<ExpandIn gap="16px">
					<>
						<SgdsAlert
							show
							variant="warning"
							outlined
							title={PRACTICE_DIRECTION_WARNING_TITLE}
						>
							<SgdsIcon slot="icon" name="exclamation-triangle-fill" />
							{PRACTICE_DIRECTION_WARNING_BODY}
						</SgdsAlert>
						<SgdsCheckbox
							name="practiceDirectionChecked"
							checked={person.practiceDirectionChecked}
							required
							hasFeedback="both"
							invalid={Boolean(errors.practiceDirectionChecked)}
							invalidFeedback={PRACTICE_DIRECTION_CONFIRM_ERROR}
							onSgdsChange={(event) => {
								const checked = (
									event.target as HTMLInputElement & { checked: boolean }
								).checked;
								onChange({ practiceDirectionChecked: checked });
								if (checked) clearError("practiceDirectionChecked");
							}}
						>
							{PRACTICE_DIRECTION_CHECKBOX_LABEL}
						</SgdsCheckbox>
					</>
				</ExpandIn>
			) : null}
		</>
	);

	// Figma S07b / S07c: the follow-up fields sit below both tiles (not between
	// them), so they render after the tile group rather than as a tile reveal.
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
			{/* Figma 9 Dec: the follow-ups sit in a panel 12px under both tiles. */}
			<div style={{ display: "flex", flexDirection: "column" }}>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p style={questionStyle}>Can this person give consent?</p>
					<TileRadioGroup
						name="canGiveConsent"
						ariaLabel="Can this person give consent?"
						value={person.canGiveConsent}
						controlPosition="end"
						labelWeight={600}
						onChange={(value) => {
							onChange({ canGiveConsent: value as "yes" | "no" });
							clearError("canGiveConsent");
						}}
						error={errors.canGiveConsent}
						errorPosition="below"
						options={[
							{ value: "yes", label: "Yes, they can give consent" },
							{ value: "no", label: "No, they cannot give consent" },
						]}
					/>
				</div>
				{person.canGiveConsent === "yes" ? (
					<FollowUpPanel>{yesContactFields}</FollowUpPanel>
				) : null}
				{person.canGiveConsent === "no" ? (
					<FollowUpPanel>{noReveal}</FollowUpPanel>
				) : null}
			</div>
			{person.canGiveConsent === "yes" && showSuccessorDeputy ? (
				<ExpandIn>{successorQuestion}</ExpandIn>
			) : null}
		</div>
	);
}
