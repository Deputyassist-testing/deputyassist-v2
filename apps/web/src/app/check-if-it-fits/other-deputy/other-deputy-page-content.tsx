"use client";

import { useState } from "react";
import {
	CheckIfItFitsShell,
	cardStyle,
	sgdsLinkStyle,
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
import { SgdsAlert, SgdsLink } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select if anyone else will be a deputy with you.";

export function OtherDeputyPageContent() {
	const swipe = useSwipeNavigation();
	const { otherDeputy, setOtherDeputy, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (otherDeputy === "") {
			setShowError(true);
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "other-deputy"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage="Thank you."
			{...questionProgress(waysToApply, "other-deputy")}
		>
			<div style={cardStyle}>
				<h2
					style={{
						fontSize: "24px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Will anyone else be a{" "}
					<GlossaryTerm
						size="heading"
						term="deputy"
						tooltipText={GLOSSARY_TERMS.deputy}
					/>{" "}
					with you?
				</h2>

				<TileRadioGroup
					name="otherDeputy"
					ariaLabel="Will anyone else be a deputy with you?"
					value={otherDeputy}
					onChange={(value) => {
						setOtherDeputy(value as typeof otherDeputy);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: "no", label: "No, I will be the only deputy" },
						{
							value: "yes",
							label: "Yes",
							// Figma "Conditional reveal" (5013:51214): 35px in from the tile,
							// 4px grey line, 20px gap to the text, 16px text.
							revealStyle: { marginLeft: "35px", minWidth: 0 },
							reveal: <OtherDeputyNeeds />,
						},
					]}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					{/* Figma S04-7 · State · Yes selected (5013:51214): plain text, no
					    glossary underlines in this box. The first two sentences only
					    show once "Yes" is picked. */}
					{otherDeputy === "yes"
						? "The court needs to know how you will make decisions: always together, or also on your own. We will ask about this later. "
						: null}
					The other deputy must be 21 or older. They must not be bankrupt,
					unless they have been discharged. For the simplified application, they
					must also be a specified person. You can have one other deputy at
					most, and name up to two successor deputies later.
				</SgdsAlert>

				<SgdsLink style={sgdsLinkStyle}>
					<a
						href="https://ask.gov.sg/sgcourts/questions/cmjtcty0p00d58sfxbqh7qlr5"
						target="_blank"
						rel="noopener noreferrer"
					>
						Can the court appoint more than one deputy? (Ask.gov)
					</a>
				</SgdsLink>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "other-deputy")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}

/** What shows under "Yes" (Figma S04-7 · State · Yes selected, 5013:51214). */
function OtherDeputyNeeds() {
	const itemStyle = { margin: 0 };
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "12px",
				fontSize: "16px",
				lineHeight: "24px",
				color: "var(--sgds-color-default)",
			}}
		>
			<p style={{ fontWeight: 600, margin: 0 }}>
				What we need from the other deputy
			</p>
			<p style={{ margin: 0 }}>
				You do not need these now. We ask for them later, in My plan.
			</p>
			<ul style={{ margin: 0, paddingLeft: "24px" }}>
				<li style={itemStyle}>Their identification number</li>
				<li style={itemStyle}>
					Their name, date of birth, and contact details
				</li>
				<li style={itemStyle}>
					Their birth certificate, to show how they are related to the patient
				</li>
				<li style={itemStyle}>
					How you and the other deputy will make decisions: always together (
					<GlossaryTerm
						term="jointly"
						fitLine
						tooltipText={GLOSSARY_TERMS.jointly}
					/>
					), or together or on your own (
					<GlossaryTerm
						term="jointly and severally"
						fitLine
						tooltipText={GLOSSARY_TERMS["jointly-and-severally"]}
					/>
					)
				</li>
			</ul>
		</div>
	);
}
