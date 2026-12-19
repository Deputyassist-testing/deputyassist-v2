"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { useGetHelp } from "../../../components/check-if-it-fits/chat-turns";
import {
	CheckIfItFitsShell,
	cardStyle,
	sgdsLinkStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { QuestionNavigation } from "../../../components/check-if-it-fits/question-navigation";
import { standardApplicationTurn } from "../../../components/check-if-it-fits/standard-application-card";
import { TileRadioGroup } from "../../../components/check-if-it-fits/tile-options";
import {
	useCheckIfItFits,
	type WaysToApplyAnswer,
} from "../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	ASSETS_LIMIT,
	CPF_LIMIT,
} from "../../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsLink,
	SgdsTable,
	SgdsTableCell,
	SgdsTableHead,
	SgdsTableRow,
} from "../../../lib/sgds/dynamic-components";

// S04-10 · Two ways to apply (Figma 5156:54361, error 5157:55062). Comes after
// S04-2 "Yes". Not counted as a question. P2-29 (FB-001, FB-061).

const QUESTION = "Which one describes you?";
const ERROR_MESSAGE = "Select the answer that describes you.";
const NOT_APPLY_LABEL =
	"One or more do not apply. Show me the standard application.";

const cellTextStyle: CSSProperties = {
	margin: 0,
	fontSize: "14px",
	lineHeight: "20px",
};

const dividerStyle: CSSProperties = {
	borderBottom:
		"var(--sgds-border-width-1) solid var(--sgds-border-color-muted)",
};

export function TwoWaysPageContent() {
	return (
		<CheckIfItFitsShell
			chatMessage="There are two ways to apply. Read what each one needs, then choose."
			progressLabel="Two ways to apply"
			progressValue={0}
		>
			<TwoWaysCard />
		</CheckIfItFitsShell>
	);
}

function TwoWaysCard() {
	const swipe = useSwipeNavigation();
	const { openHelp } = useGetHelp();
	const { waysToApply, setWaysToApply, setApplicationChoice } =
		useCheckIfItFits();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (waysToApply === "") {
			setShowError(true);
			return;
		}
		if (waysToApply === "not-apply") {
			openHelp(standardApplicationTurn(NOT_APPLY_LABEL));
			return;
		}
		if (waysToApply === "all-apply") setApplicationChoice("simplified");
		swipe.forward("/check-if-it-fits/relationship");
	};

	const conditions = [
		{
			title: "1. Who you are",
			body: (
				<p style={cellTextStyle}>
					You are a{" "}
					<span style={{ whiteSpace: "nowrap" }}>
						<GlossaryTerm
							size="sm"
							fitLine
							term="specified person"
							tooltipText={GLOSSARY_TERMS["specified-persons"]}
						/>
						,
					</span>{" "}
					such as the patient's husband, wife, child, parent, brother, or
					sister. Or you are a professional deputy. In-laws, stepchildren, and
					godchildren are not included.
				</p>
			),
		},
		{
			title: "2. Money",
			body: (
				<p style={cellTextStyle}>
					The{" "}
					<GlossaryTerm
						size="sm"
						fitLine
						term="assets"
						tooltipText={GLOSSARY_TERMS.assets}
					/>{" "}
					you will manage are {ASSETS_LIMIT} or less in total. You can also
					manage up to {CPF_LIMIT} from their{" "}
					<span style={{ whiteSpace: "nowrap" }}>
						<GlossaryTerm
							size="sm"
							fitLine
							term="CPF"
							tooltipText={GLOSSARY_TERMS.cpf}
						/>
						,
					</span>{" "}
					on top of their regular payouts.
				</p>
			),
		},
		{
			title: "3. What you need to do",
			body: (
				<>
					<p style={cellTextStyle}>
						What you need to do is on the court's simplified list of{" "}
						<span style={{ whiteSpace: "nowrap" }}>
							<GlossaryTerm
								size="sm"
								fitLine
								term="orders"
								tooltipText={GLOSSARY_TERMS.order}
							/>
							.
						</span>{" "}
						Selling a home is not on the list.
					</p>
					<SgdsLink size="sm" style={sgdsLinkStyle}>
						<a
							href="/check-if-it-fits/preview-orders"
							onClick={(event) => {
								// In-app navigation keeps the answers; a plain <a href> would
								// reload the page and wipe them.
								event.preventDefault();
								swipe.forward("/check-if-it-fits/preview-orders");
							}}
						>
							Preview the orders (optional)
						</a>
					</SgdsLink>
				</>
			),
		},
		{
			title: "4. Family",
			body: (
				<p style={cellTextStyle}>
					No one close to the patient objects to you applying.
				</p>
			),
		},
	];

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
					data-question-heading
					style={{
						fontSize: "24px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Two ways to apply
				</h2>
				<p
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Deputyship helper helps you make the simplified application. You make it
					online, and you can do it on your own. It has four conditions.
				</p>
				<SgdsLink size="sm" style={sgdsLinkStyle}>
					<a
						href="https://www.judiciary.gov.sg/family/file-simplified-deputyship-application"
						target="_blank"
						rel="noopener noreferrer"
					>
						What the simplified application is
					</a>
				</SgdsLink>
			</div>

			<SgdsTable tableBorder layout="fixed">
				{conditions.map((condition, index) => {
					const isLastRow = index === conditions.length - 1;
					return (
						<SgdsTableRow key={condition.title}>
							<SgdsTableHead
								style={{
									verticalAlign: "top",
									...(isLastRow ? { borderBottom: "none" } : null),
								}}
							>
								{condition.title}
							</SgdsTableHead>
							<SgdsTableCell style={isLastRow ? undefined : dividerStyle}>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "12px",
									}}
								>
									{condition.body}
								</div>
							</SgdsTableCell>
						</SgdsTableRow>
					);
				})}
			</SgdsTable>

			<SgdsAlert
				show
				variant="neutral"
				outlined
				title="If one or more do not apply"
			>
				<InfoIcon slot="icon" />
				<span style={{ display: "block" }}>
					The standard application can cover more money, other orders, and cases
					where someone objects. You apply through the court, and many people
					use a lawyer.
				</span>
				<SgdsLink
					size="sm"
					style={{ ...sgdsLinkStyle, display: "block", marginTop: "16px" }}
				>
					<a
						href="https://www.judiciary.gov.sg/family/file-deputyship-application-standard"
						target="_blank"
						rel="noopener noreferrer"
					>
						What the standard application is
					</a>
				</SgdsLink>
			</SgdsAlert>

			<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
				<h3
					style={{
						fontSize: "20px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{QUESTION}
				</h3>
				<TileRadioGroup
					name="waysToApply"
					ariaLabel={QUESTION}
					value={waysToApply}
					onChange={(value) => {
						if (value !== waysToApply) {
							// "All four apply" sets the simplified application. Changing
							// the answer clears it, so S05-v3 opens with nothing chosen.
							setApplicationChoice("");
						}
						setWaysToApply(value as WaysToApplyAnswer);
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{
							value: "all-apply",
							label:
								"All four apply. I want to make the simplified application.",
						},
						{ value: "not-apply", label: NOT_APPLY_LABEL },
						{
							value: "not-sure",
							label: "I am not sure. Ask me a few questions.",
						},
					]}
				/>
			</div>

			<QuestionNavigation
				backHref="/before-you-start"
				onContinue={handleContinue}
			/>
		</div>
	);
}
