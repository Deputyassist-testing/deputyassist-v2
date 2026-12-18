"use client";

import { useState } from "react";
import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { QuestionNavigation } from "../../../components/check-if-it-fits/question-navigation";
import { TileRadioGroup } from "../../../components/check-if-it-fits/tile-options";
import { useCheckIfItFits } from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	nextQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select if the relevant persons will give consent.";

const alertParagraphStyle = {
	margin: 0,
	fontSize: "14px",
	lineHeight: "20px",
} as const;

export function ConsentPageContent() {
	const swipe = useSwipeNavigation();
	const { consent, setConsent, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (consent === "") {
			setShowError(true);
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "consent"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage="The next question is about the patient's family."
			{...questionProgress(waysToApply, "consent")}
		>
			<div style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h2
						style={{
							fontSize: "24px",
							lineHeight: "28px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Will the{" "}
						<GlossaryTerm
							size="heading"
							term="relevant persons"
							tooltipText={GLOSSARY_TERMS["relevant-persons"]}
						/>{" "}
						give{" "}
						<GlossaryTerm
							size="heading"
							term="consent"
							tooltipText={GLOSSARY_TERMS.consent}
						/>{" "}
						for you to apply?
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						These are people with an interest in the patient&apos;s care, and
						their property and affairs. For example, their parents, husband or
						wife, children, siblings, uncles and aunts, cousins, nephews and
						nieces, and others aged 21 or older.
					</p>
				</div>

				<TileRadioGroup
					name="consent"
					ariaLabel="Will the relevant persons give consent for you to apply?"
					value={consent}
					onChange={(value) => {
						setConsent(value as typeof consent);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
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
						{
							value: "no-close-family",
							label: "They have no relevant persons",
						},
					]}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<p style={alertParagraphStyle}>
							The court needs to know if the people close to the patient agree
							with your application.
						</p>
						<p style={alertParagraphStyle}>
							If no one objects, your application can still go ahead.
						</p>
						<p style={alertParagraphStyle}>
							If you cannot reach someone, you can still go ahead. Tell the
							court why.
						</p>
						<p style={alertParagraphStyle}>
							Someone who visits the patient, even only on weekends, is involved
							in their care.
						</p>
					</div>
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "consent")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
