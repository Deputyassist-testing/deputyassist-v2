"use client";

import { useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { QuestionNavigation } from "../../../../components/check-if-it-fits/question-navigation";
import {
	focusFirstError,
	yourDetailsProgress,
} from "../../../../components/check-if-it-fits/your-details-field-options";
import { YourDetailsGuideShell } from "../../../../components/check-if-it-fits/your-details-guide-shell";
import { SelectField, TextField } from "../../../../components/form/fields";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import { useYourDetails } from "../../../../lib/check-if-it-fits/your-details-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { validateField } from "../../../../lib/validation/field-kinds";

const SALUTATION_OPTIONS = [
	{ value: "Mr", label: "Mr" },
	{ value: "Mrs", label: "Mrs" },
	{ value: "Ms", label: "Ms" },
	{ value: "Mdm", label: "Mdm" },
	{ value: "Dr", label: "Dr" },
];

const SALUTATION_ERROR = "Select a salutation.";
const EMAIL_REQUIRED_ERROR = "Enter your email address.";

export function ApplicantPageContent() {
	const swipe = useSwipeNavigation();
	const { otherDeputy } = useCheckIfItFits();
	const { applicant, setApplicant } = useYourDetails();
	const [showSalutationError, setShowSalutationError] = useState(false);
	const [emailError, setEmailError] = useState<string | null>(null);

	const totalSteps = otherDeputy === "yes" ? 3 : 2;

	const handleContinue = () => {
		let hasError = false;
		if (applicant.salutation === "") {
			setShowSalutationError(true);
			hasError = true;
		}
		const formatError = validateField("email", applicant.email);
		if (applicant.email.trim() === "") {
			setEmailError(EMAIL_REQUIRED_ERROR);
			hasError = true;
		} else if (formatError) {
			setEmailError(formatError);
			hasError = true;
		}
		if (hasError) {
			focusFirstError(
				[
					{ key: "salutation", name: "applicantSalutation" },
					{ key: "email", name: "applicantEmail" },
				],
				{
					salutation: applicant.salutation === "" ? "error" : undefined,
					email:
						applicant.email.trim() === "" || formatError ? "error" : undefined,
				},
			);
			return;
		}
		swipe.forward("/check-if-it-fits/your-details/person");
	};

	return (
		<YourDetailsGuideShell
			chatMessage="Check your details first. Most of them come from Singpass."
			progressLabel={`Step 1 of ${totalSteps}`}
			progressValue={yourDetailsProgress(1, totalSteps)}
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
						STEP 1 OF {totalSteps}
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Check your details
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						We filled these in from Singpass. Check them, then add what is
						missing.
					</p>
				</div>

				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					FROM SINGPASS AND MYINFO
				</p>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "8px",
						padding: "16px",
						border: "1px solid var(--sgds-border-color-muted)",
						borderRadius: "10px",
					}}
				>
					<InfoRow label="Name" value="Rachel Tan" />
					<InfoRow label="NRIC" value="S****123A" />
					<InfoRow label="Date of birth" value="14 March 1984" />
					<InfoRow label="Nationality" value="Singapore citizen" />
					<InfoRow label="Mobile number" value="9123 4567" />
					<InfoRow
						label="Home address"
						value="Blk 123 Tampines Street 11, #05-67, Singapore 521123"
					/>
					<p
						style={{
							fontSize: "14px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						To change these, update them in MyInfo.
					</p>
				</div>

				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					TO ADD
				</p>
				<SelectField
					label="Salutation"
					name="applicantSalutation"
					value={applicant.salutation}
					onChange={(value) => {
						setApplicant({ salutation: value });
						setShowSalutationError(false);
					}}
					options={SALUTATION_OPTIONS}
					invalid={showSalutationError}
					invalidFeedback={SALUTATION_ERROR}
				/>
				<TextField
					label="Email address"
					name="applicantEmail"
					kind="email"
					value={applicant.email}
					onChange={(value) => {
						setApplicant({ email: value });
						setEmailError(null);
					}}
					hintText={
						emailError
							? undefined
							: "The court uses this to contact you about your application."
					}
					invalid={emailError !== null}
					invalidFeedback={emailError ?? undefined}
				/>

				<QuestionNavigation
					backHref="/check-if-it-fits/medical-report-guide/plan"
					onContinue={handleContinue}
					continueLabel="Save and continue"
				/>
			</div>
		</YourDetailsGuideShell>
	);
}

function InfoRow({ label, value }: { label: string; value: string }) {
	return (
		<div style={{ display: "flex", gap: "12px" }}>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
					width: "120px",
					flexShrink: 0,
				}}
			>
				{label}
			</p>
			<p
				style={{
					fontSize: "16px",
					fontWeight: 500,
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{value}
			</p>
		</div>
	);
}
