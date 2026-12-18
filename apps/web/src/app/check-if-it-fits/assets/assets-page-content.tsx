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
	nextQuestionRoute,
	previousQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert } from "../../../lib/sgds/dynamic-components";

const ERROR_MESSAGE = "Select the total value of the assets.";

export function AssetsPageContent() {
	const swipe = useSwipeNavigation();
	const { assets, setAssets, waysToApply } = useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (assets === "") {
			setShowError(true);
			return;
		}
		if (assets === "more-than-80k") {
			swipe.forward("/check-if-it-fits/may-not-fit?from=assets");
			return;
		}
		swipe.forward(nextQuestionRoute(waysToApply, "assets"));
	};

	return (
		<CheckIfItFitsShell
			chatMessage="The next two questions are about money."
			{...questionProgress(waysToApply, "assets")}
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
						What is the total value of the{" "}
						<GlossaryTerm
							size="heading"
							term="assets"
							tooltipText={GLOSSARY_TERMS.assets}
						/>{" "}
						you will manage for the patient?
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Only count what you will manage for them, such as money in their
						bank account for their care. Include insurance you will claim, and
						shares or a motor vehicle you will sell. Do not count assets you
						will leave untouched. Leave out their{" "}
						<span style={{ whiteSpace: "nowrap" }}>
							<GlossaryTerm term="CPF" tooltipText={GLOSSARY_TERMS.cpf} />.
						</span>{" "}
						We ask about it next.
					</p>
				</div>

				<TileRadioGroup
					name="assets"
					ariaLabel="What is the total value of the assets you will manage for the patient?"
					value={assets}
					onChange={(value) => {
						setAssets(value as typeof assets);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: "80k-or-less", label: `${ASSETS_LIMIT} or less` },
						{ value: "more-than-80k", label: `More than ${ASSETS_LIMIT}` },
						{ value: "not-sure", label: "I am not sure" },
					]}
				/>

				<SgdsAlert show variant="neutral" outlined title="Why we ask">
					<InfoIcon slot="icon" />
					The simplified application covers up to {ASSETS_LIMIT} in total. If
					the total is more than {ASSETS_LIMIT}, you need to make the standard
					application.
				</SgdsAlert>

				<QuestionNavigation
					backHref={previousQuestionRoute(waysToApply, "assets")}
					onContinue={handleContinue}
				/>
			</div>
		</CheckIfItFitsShell>
	);
}
