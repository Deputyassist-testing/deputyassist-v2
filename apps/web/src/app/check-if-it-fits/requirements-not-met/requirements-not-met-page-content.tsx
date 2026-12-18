"use client";

import type { CSSProperties, ReactNode } from "react";
import { useGetHelp } from "../../../components/check-if-it-fits/chat-turns";
import {
	CheckIfItFitsShell,
	cardStyle,
	sgdsLinkStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import {
	GLOSSARY_TERMS,
	type GlossaryTermId,
} from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsLink,
	SgdsTable,
	SgdsTableCell,
	SgdsTableHead,
	SgdsTableRow,
} from "../../../lib/sgds/dynamic-components";

const rowBodyStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "4px",
};

const tableCellDividerStyle: CSSProperties = {
	borderBottom:
		"var(--sgds-border-width-1) solid var(--sgds-border-color-muted)",
};

type Row = {
	title: string;
	body: ReactNode;
	link?: { label: string; href: string };
};

function Term({ term, id }: { term: string; id: GlossaryTermId }) {
	return (
		<GlossaryTerm
			size="sm"
			fitLine
			term={term}
			tooltipText={GLOSSARY_TERMS[id]}
		/>
	);
}

// Figma S04-2E (node 5013:50108): 6 rows. Glossary terms are 14px to match
// the table text.
const ROWS: Row[] = [
	{
		title: "You are under 21 or bankrupt",
		body: (
			<>
				You cannot be the <Term term="deputy" id="deputy" />. Someone else can
				apply if they meet all four.
			</>
		),
	},
	{
		title: "The patient is under 18",
		body: (
			<>
				You can apply once they turn 18. If they attend a special school, speak
				to the school.
			</>
		),
	},
	{
		title: "The doctor says they can still decide",
		body: (
			<>
				They may not need a deputy now. They may be able to make their own{" "}
				<span style={{ whiteSpace: "nowrap" }}>
					<Term term="LPA" id="lpa" />.
				</span>
			</>
		),
		link: { label: "Make an LPA", href: "https://opg-eservice.msf.gov.sg/" },
	},
	{
		title: "They have a valid LPA",
		body: (
			<>
				The person named in the LPA may be able to act for them. Check what the
				LPA covers.
			</>
		),
		link: {
			label: "How an LPA works",
			href: "https://www.msf.gov.sg/what-we-do/opg/lasting-power-of-attorney/what-is-a-lasting-power-of-attorney",
		},
	},
	{
		title: "You are already their deputy",
		body: (
			<>
				Ask the court to change or end your <Term term="order" id="order" />. A
				change is called a{" "}
				<span style={{ whiteSpace: "nowrap" }}>
					<Term term="variation" id="variation" />.
				</span>
			</>
		),
		link: {
			label: "How to apply for a variation",
			href: "https://ask.gov.sg/sgcourts/questions/cmjtd4rpk00dk8sfxxnwyoeht",
		},
	},
	{
		title: "Someone else is already their deputy",
		body: (
			<>
				Speak to their <Term term="deputy" id="deputy" /> first. Only they can
				ask the court to change their{" "}
				<span style={{ whiteSpace: "nowrap" }}>
					<Term term="order" id="order" />.
				</span>
			</>
		),
	},
];

export function RequirementsNotMetPageContent() {
	return (
		<CheckIfItFitsShell
			chatMessage="You do not meet one or more of the requirements. Here is what you can do."
			progressLabel="Before you start"
			progressValue={0}
		>
			<WhatYouCanDoNextCard />
		</CheckIfItFitsShell>
	);
}

function WhatYouCanDoNextCard() {
	const swipe = useSwipeNavigation();
	const { openHelp } = useGetHelp();
	return (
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
					BEFORE YOU START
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
					What you can do next
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Find the one that applies to you.
				</p>
			</div>

			<SgdsTable tableBorder layout="fixed">
				{ROWS.map((row, index) => {
					const isLastRow = index === ROWS.length - 1;
					return (
						<SgdsTableRow key={row.title}>
							<SgdsTableHead
								style={{
									verticalAlign: "top",
									...(isLastRow ? { borderBottom: "none" } : null),
								}}
							>
								{row.title}
							</SgdsTableHead>
							<SgdsTableCell
								style={isLastRow ? undefined : tableCellDividerStyle}
							>
								<div style={rowBodyStyle}>
									<p
										style={{ margin: 0, fontSize: "14px", lineHeight: "20px" }}
									>
										{row.body}
									</p>
									{row.link ? (
										<SgdsLink size="sm" style={sgdsLinkStyle}>
											<a
												href={row.link.href}
												target="_blank"
												rel="noopener noreferrer"
											>
												{row.link.label}
											</a>
										</SgdsLink>
									) : null}
								</div>
							</SgdsTableCell>
						</SgdsTableRow>
					);
				})}
			</SgdsTable>

			<SgdsAlert show variant="neutral" outlined>
				<InfoIcon slot="icon" />
				Not sure which one applies? A person can help you.
			</SgdsAlert>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Back to the requirements"
					onClick={() => swipe.back("/before-you-start")}
				>
					Back to the requirements
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Get help from a person"
					onClick={() => openHelp()}
				>
					Get help from a person
				</SgdsButton>
			</div>
		</div>
	);
}
