"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { QuestionErrorText } from "../../../../components/check-if-it-fits/question-error";
import { RelevantPersonsGuideShell } from "../../../../components/check-if-it-fits/relevant-persons-guide-shell";
import { TileCheckboxGroup } from "../../../../components/check-if-it-fits/tile-options";
import { TextareaField } from "../../../../components/form/fields";
import { useRelevantPersons } from "../../../../lib/check-if-it-fits/relevant-persons-state";
import { SgdsAlert, SgdsButton } from "../../../../lib/sgds/dynamic-components";

const DECLARATIONS = [
	{
		value: "no-other-spouse",
		label:
			"I declare that the patient has no living spouse, other than any spouse named in this application.",
	},
	{
		value: "no-other-children",
		label:
			"I declare that the patient has no living children, other than those named in this application.",
	},
	{
		value: "no-other-siblings",
		label:
			"I declare that the patient has no living siblings, other than those named in this application.",
	},
	{
		value: "no-other-relevant-persons",
		label:
			"I declare that there are no relevant persons with an interest in the patient’s welfare, other than those named in this application.",
	},
	{
		value: "share-application",
		label:
			"I agree that this application form, and any supporting documents filed with it, may be given to the relevant persons named in this application. I understand that the court will email the relevant persons whose email addresses I have provided. The court will then give them access to this application form and any supporting documents filed with it.",
	},
];

const DECLARATION_ERROR = "Tick all five boxes to continue.";

export function CheckAndConfirmPageContent() {
	const router = useRouter();
	const { additionalInformation, setAdditionalInformation, markDone } =
		useRelevantPersons();
	const [checkedDeclarations, setCheckedDeclarations] = useState<string[]>([]);
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (checkedDeclarations.length < DECLARATIONS.length) {
			setShowError(true);
			return;
		}
		markDone();
		// Figma S07d → S08a. Other "Prepare 4 things" sections return to My
		// plan instead; logged in the handoff doc.
		router.push("/check-if-it-fits/orders/duties");
	};

	return (
		<RelevantPersonsGuideShell
			chatMessage="Step 2 of 2: check and confirm."
			progressLabel="Check and confirm"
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
						RELEVANT PERSONS · STEP 2 OF 2
					</p>
					<h2
						style={{
							fontSize: "22px",
							lineHeight: "28px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Check and confirm
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add anything else the court should know. Then read and confirm the
						declaration.
					</p>
				</div>

				<TextareaField
					label="Additional information (optional)"
					name="additionalInformation"
					value={additionalInformation}
					onChange={setAdditionalInformation}
					hintText="Tell the court anything else about their family. For example, why a relative is not in touch."
				/>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "16px",
						padding: "24px",
						borderRadius: "16px",
						backgroundColor: "var(--da-colour-brand-100)",
						border: "1px solid var(--sgds-border-color-muted)",
					}}
				>
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<h3
							style={{
								fontSize: "24px",
								lineHeight: "32px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							Declaration
						</h3>
						<p
							style={{
								fontSize: "16px",
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							Read each statement and tick the box to confirm that it is true.
							You need to tick all five boxes to continue.
						</p>
					</div>
					<TileCheckboxGroup
						name="declarations"
						ariaLabel="Declaration"
						value={checkedDeclarations}
						onChange={(value) => {
							setCheckedDeclarations(value);
							setShowError(false);
						}}
						hasFeedback={showError}
						invalidFeedback={DECLARATION_ERROR}
						options={DECLARATIONS}
						controlPosition="end"
					/>
					{showError ? <QuestionErrorText message={DECLARATION_ERROR} /> : null}
				</div>

				<SgdsAlert show variant="neutral" outlined title="What happens next">
					<InfoIcon slot="icon" />
					After you submit, the court will send each person a link by email or
					SMS to give consent. You may tell them about this application first.
					This helps them know what to expect when the court contacts them.
				</SgdsAlert>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						onClick={() =>
							router.push("/check-if-it-fits/relevant-persons/overview")
						}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Continue"
						onClick={handleContinue}
					>
						Continue
					</SgdsButton>
				</div>
			</div>
		</RelevantPersonsGuideShell>
	);
}
