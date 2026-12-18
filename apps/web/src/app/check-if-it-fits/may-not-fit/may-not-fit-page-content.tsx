"use client";

import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { useGetHelp } from "../../../components/check-if-it-fits/chat-turns";
import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { standardApplicationTurn } from "../../../components/check-if-it-fits/standard-application-card";
import { useCheckIfItFits } from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	ASSETS_LIMIT,
	CPF_LIMIT,
	nextQuestionRoute,
	questionProgress,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { SgdsAlert, SgdsButton } from "../../../lib/sgds/dynamic-components";

// S04-1E (Figma 5157:55584, friend, in-law, or someone else) and S04-4E
// (5013:51374, assets or CPF over the limit). Same layout, different answer.

type FromQuestion = "relationship" | "assets" | "cpf";

const SEE_STANDARD_LABEL = "See the standard application";

const CHOOSE_LATER_NOTE =
	"You can still continue. You choose how to apply after the last question. Nothing is sent to the court yet.";

const VARIANTS: Record<
	FromQuestion,
	{ body: { key: string; text: ReactNode }[]; note: string }
> = {
	relationship: {
		body: [
			{
				key: "you-said",
				text: (
					<>
						You said you are the patient's friend, in-law, or someone else. Only{" "}
						<GlossaryTerm
							term="specified persons"
							fitLine
							tooltipText={GLOSSARY_TERMS["specified-persons"]}
						/>{" "}
						can make the simplified application.
					</>
				),
			},
			{
				key: "what-next",
				text: "A specified person can apply instead. Or you can make the standard application. You apply through the court, and many people use a lawyer.",
			},
		],
		note: "You can still continue. The court decides if your application can go ahead. Nothing is sent to the court yet.",
	},
	assets: {
		body: [
			{
				key: "you-said",
				text: `You said the assets you will manage are more than ${ASSETS_LIMIT}. The simplified application covers up to ${ASSETS_LIMIT} in total.`,
			},
			{
				key: "what-next",
				text: "For more than this, you need the standard application. You apply through the court, and many people use a lawyer.",
			},
		],
		note: CHOOSE_LATER_NOTE,
	},
	cpf: {
		// NOT Figma-confirmed — flow-spec.json marks this body copy as an
		// unresolved open question (OQ-16); use with caution until confirmed.
		body: [
			{
				key: "you-said",
				text: `You said the money you plan to get from their CPF is more than ${CPF_LIMIT}. The simplified application covers up to ${CPF_LIMIT} on top of the ${ASSETS_LIMIT} for other assets.`,
			},
			{
				key: "what-next",
				text: "For more than this, you need the standard application. You apply through the court, and many people use a lawyer.",
			},
		],
		note: CHOOSE_LATER_NOTE,
	},
};

function fromParam(value: string | null): FromQuestion {
	return value === "relationship" || value === "cpf" ? value : "assets";
}

export function MayNotFitPageContent() {
	const searchParams = useSearchParams();
	const { waysToApply } = useCheckIfItFits();
	const from = fromParam(searchParams.get("from"));

	return (
		<CheckIfItFitsShell
			chatMessage="From your answer, the simplified application may not fit."
			{...questionProgress(waysToApply, from)}
		>
			<MayNotFitCard from={from} />
		</CheckIfItFitsShell>
	);
}

function MayNotFitCard({ from }: { from: FromQuestion }) {
	const swipe = useSwipeNavigation();
	const { openHelp } = useGetHelp();
	const { waysToApply } = useCheckIfItFits();
	const variant = VARIANTS[from];

	return (
		<div style={cardStyle}>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					CHECK IF IT FITS
				</p>
				<h2
					style={{
						fontSize: "24px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					The simplified application may not fit
				</h2>
				{variant.body.map((paragraph) => (
					<p
						key={paragraph.key}
						style={{
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{paragraph.text}
					</p>
				))}
			</div>

			<SgdsAlert show variant="neutral" outlined>
				<InfoIcon slot="icon" />
				{variant.note}
			</SgdsAlert>

			<div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Change my answer"
					onClick={() => swipe.back(`/check-if-it-fits/${from}`)}
				>
					Change my answer
				</SgdsButton>
				<SgdsButton
					variant="outline"
					ariaLabel={SEE_STANDARD_LABEL}
					onClick={() => openHelp(standardApplicationTurn(SEE_STANDARD_LABEL))}
				>
					{SEE_STANDARD_LABEL}
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Continue"
					onClick={() => swipe.forward(nextQuestionRoute(waysToApply, from))}
				>
					Continue
				</SgdsButton>
			</div>
		</div>
	);
}
