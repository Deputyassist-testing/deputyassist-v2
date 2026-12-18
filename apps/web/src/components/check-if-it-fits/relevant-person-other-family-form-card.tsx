"use client";

import { useState } from "react";
import type { RelevantPerson } from "../../lib/check-if-it-fits/relevant-persons-state";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { validateField } from "../../lib/validation/field-kinds";
import { TextField } from "../form/fields";
import { cardStyle } from "./check-if-it-fits-shell";
import { FULL_NAME_REQUIRED_ERROR } from "./relevant-persons-field-options";

// PLACEHOLDER — confirm against Figma: no dedicated screen exists for this
// group's add-person flow. See docs/specs/missing-aria-labels.md.
export function RelevantPersonOtherFamilyFormCard({
	person,
	onChange,
	onCancel,
	onSubmit,
	onRemove,
}: {
	person: RelevantPerson;
	onChange: (value: Partial<RelevantPerson>) => void;
	onCancel: () => void;
	onSubmit: () => void;
	/** Edit only: "Remove this person" under a divider, same as Figma S07e. */
	onRemove?: () => void;
}) {
	const [errors, setErrors] = useState<Record<string, string | undefined>>({});

	const handleSubmit = () => {
		const nextErrors: Record<string, string | undefined> = {};
		if (person.fullName.trim() === "")
			nextErrors.fullName = FULL_NAME_REQUIRED_ERROR;
		nextErrors.email = validateField("email", person.email);
		nextErrors.mobile = validateField("mobile", person.mobile);

		if (Object.values(nextErrors).some(Boolean)) {
			setErrors(nextErrors);
			return;
		}
		onSubmit();
	};

	return (
		// Figma Family consent Motion table: the card swaps in place with a
		// 200ms ease-out fade.
		<div className="da-fade-200" style={cardStyle}>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					RELEVANT PERSONS · STEP 1 OF 2
				</p>
				<h2
					style={{
						fontSize: "22px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Add a person
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					For example, an uncle, aunt, nephew or niece. They get a notice — they
					do not need to give consent.
				</p>
			</div>

			<TextField
				label="Full name"
				name="otherFamilyFullName"
				value={person.fullName}
				onChange={(value) => {
					onChange({ fullName: value });
					setErrors((prev) => ({ ...prev, fullName: undefined }));
				}}
				invalid={Boolean(errors.fullName)}
				invalidFeedback={errors.fullName}
			/>
			<TextField
				label="How are they related to the patient? (optional)"
				name="otherFamilyRelationship"
				value={person.relationshipLabel}
				onChange={(value) => onChange({ relationshipLabel: value })}
				hintText="For example, uncle, aunt, nephew or niece."
			/>
			<TextField
				label="Email address (optional)"
				name="otherFamilyEmail"
				kind="email"
				value={person.email}
				onChange={(value) => {
					onChange({ email: value });
					setErrors((prev) => ({ ...prev, email: undefined }));
				}}
				invalid={Boolean(errors.email)}
				invalidFeedback={errors.email}
			/>
			<TextField
				label="Mobile number (optional)"
				name="otherFamilyMobile"
				kind="mobile"
				value={person.mobile}
				onChange={(value) => {
					onChange({ mobile: value });
					setErrors((prev) => ({ ...prev, mobile: undefined }));
				}}
				invalid={Boolean(errors.mobile)}
				invalidFeedback={errors.mobile}
			/>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton variant="outline" ariaLabel="Cancel" onClick={onCancel}>
					Cancel
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Add person"
					onClick={handleSubmit}
				>
					<SgdsIcon slot="leftIcon" name="plus" />
					Add person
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
