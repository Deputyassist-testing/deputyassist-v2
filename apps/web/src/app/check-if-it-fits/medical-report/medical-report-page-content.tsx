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
	isFourQuestionRoute,
	lastQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select if you have the medical report.";

export function MedicalReportPageContent() {
	const swipe = useSwipeNavigation();
	const { medicalReport, setMedicalReport, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (medicalReport === "") {
			setShowError(true);
			return;
		}
		swipe.forward(lastQuestionRoute(waysToApply, medicalReport));
	};

	return (
		<CheckIfItFitsShell
			chatMessage={
				isFourQuestionRoute(waysToApply)
					? "This is the last question. Next, you will prepare four things for your application."
					: "This is the last question. Next, you will compare the two ways to apply, then choose one."
			}
			{...questionProgress(waysToApply, "medical-report")}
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
					Do you have the patient&apos;s{" "}
					<GlossaryTerm
						size="heading"
						term="medical report"
						tooltipText={GLOSSARY_TERMS["medical-report"]}
					/>{" "}
					yet?
				</h2>

				<TileRadioGroup
					name="medicalReport"
					ariaLabel="Do you have the patient's medical report yet?"
					value={medicalReport}
					onChange={(value) => {
						setMedicalReport(value as typeof medicalReport);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: "have-it", label: "Yes, I have it" },
						{ value: "doctor-preparing", label: "A doctor is preparing it" },
						{ value: "not-yet", label: "No, I do not have it yet" },
					]}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					<span style={{ display: "block" }}>
						This tells us where to start in step 2, Get the medical report. Your
						answer does not change which application you can make.
					</span>
					<span style={{ display: "block" }}>
						If you have the report, check that it is less than six months old.
					</span>
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "medical-report")}
					onContinue={handleContinue}
					continueLabel="Continue"
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
