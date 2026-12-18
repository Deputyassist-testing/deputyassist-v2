"use client";

import { useState } from "react";
import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { QuestionNavigation } from "../../../components/check-if-it-fits/question-navigation";
import {
	groupForRelationship,
	isRelationshipAnswered,
	RelationshipQuestion,
} from "../../../components/check-if-it-fits/relationship-reveals";
import { useCheckIfItFits } from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	isFourQuestionRoute,
	nextQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

export function RelationshipPageContent() {
	const swipe = useSwipeNavigation();
	const {
		relationship,
		setRelationship,
		relationshipReveals,
		updateRelationshipReveals,
		relationshipGroup,
		setRelationshipGroup,
		waysToApply,
	} = useCheckIfItFits();
	const [showErrors, setShowErrors] = useState(false);
	const group = relationshipGroup || groupForRelationship(relationship);

	const handleContinue = () => {
		if (!isRelationshipAnswered(group, relationship, relationshipReveals)) {
			setShowErrors(true);
			return;
		}
		// S04-1E: only for "Friend, in-law, or someone else", not for a
		// professional deputy (Figma label 5157:55802).
		if (
			relationship === "other" &&
			relationshipReveals.otherPerson === "others"
		) {
			swipe.forward("/check-if-it-fits/may-not-fit?from=relationship");
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "relationship"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage={
				isFourQuestionRoute(waysToApply)
					? "You chose the simplified application. I will ask you four questions to prepare it."
					: "I will ask you seven questions. Choose the answer that applies to you. You will then review your answers and choose how to apply."
			}
			{...questionProgress(waysToApply, "relationship")}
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
						How are you related to the patient?
					</h2>
					<p
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						The patient is the one who needs a deputy.
					</p>
				</div>

				<RelationshipQuestion
					group={group}
					relationship={relationship}
					reveals={relationshipReveals}
					showErrors={showErrors}
					onChange={(answer) => {
						if (answer.group !== group) setShowErrors(false);
						setRelationshipGroup(answer.group);
						setRelationship(answer.relationship);
						updateRelationshipReveals(answer.reveals);
					}}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					This tells us which close family members the court needs to know
					about. Only{" "}
					<GlossaryTerm
						size="sm"
						term="specified persons"
						tooltipText={GLOSSARY_TERMS["specified-persons"]}
					/>{" "}
					can make the simplified application.
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "relationship")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
