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
	ASSETS_LIMIT,
	CPF_LIMIT,
	nextQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select how much of their CPF you plan to manage.";

export function CpfPageContent() {
	const swipe = useSwipeNavigation();
	const { cpf, setCpf, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (cpf === "") {
			setShowError(true);
			return;
		}
		if (cpf === "more-than-60k") {
			swipe.forward("/check-if-it-fits/may-not-fit?from=cpf");
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "cpf"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage="Thank you."
			{...questionProgress(waysToApply, "cpf")}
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
					Apart from their regular payouts, how much of the patient&apos;s{" "}
					<GlossaryTerm
						size="heading"
						term="CPF"
						tooltipText={GLOSSARY_TERMS.cpf}
					/>{" "}
					do you plan to manage?
				</h2>

				<TileRadioGroup
					name="cpf"
					ariaLabel="Apart from their regular payouts, how much of the patient's CPF do you plan to manage?"
					value={cpf}
					onChange={(value) => {
						setCpf(value as typeof cpf);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: "60k-or-less", label: `${CPF_LIMIT} or less` },
						{ value: "more-than-60k", label: `More than ${CPF_LIMIT}` },
						{ value: "not-sure", label: "I am not sure" },
					]}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					With the simplified application, you can manage their regular CPF
					payouts, plus up to {CPF_LIMIT} more. This is on top of the{" "}
					{ASSETS_LIMIT} for other assets.
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "cpf")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
