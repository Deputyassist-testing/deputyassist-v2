"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";
import {
	ASSETS_LIMIT,
	CPF_LIMIT,
} from "../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../lib/check-if-it-fits/glossary";
import {
	SgdsLink,
	SgdsTable,
	SgdsTableCell,
	SgdsTableHead,
	SgdsTableRow,
} from "../../lib/sgds/dynamic-components";
import type { HelpTurn } from "./chat-turns";
import { cardStyle, sgdsLinkStyle } from "./check-if-it-fits-shell";
import { GlossaryTerm } from "./glossary-term";

// S04-10 · State · Standard application (Figma 5157:55322, 16 Dec 2026).
// Opens in the chat from "One or more do not apply" on S04-10, and from "See
// the standard application" on S04-1E and S04-4E. Back returns to that screen.

const cellTextStyle: CSSProperties = {
	margin: 0,
	fontSize: "14px",
	lineHeight: "20px",
};

const dividerStyle: CSSProperties = {
	borderBottom:
		"var(--sgds-border-width-1) solid var(--sgds-border-color-muted)",
};

const ROWS: { title: string; body: ReactNode; link?: ReactNode }[] = [
	{
		title: "Who can apply",
		body: "Anyone aged 21 or older who has the patient's best interests at heart.",
	},
	{
		title: "Money",
		body: (
			<>
				Any amount. This includes more than {ASSETS_LIMIT}, or more than{" "}
				{CPF_LIMIT} from{" "}
				<span style={{ whiteSpace: "nowrap" }}>
					<GlossaryTerm
						size="sm"
						fitLine
						term="CPF"
						tooltipText={GLOSSARY_TERMS.cpf}
					/>
					.
				</span>
			</>
		),
	},
	{
		title: "Orders",
		body: (
			<>
				Any{" "}
				<span style={{ whiteSpace: "nowrap" }}>
					<GlossaryTerm
						size="sm"
						fitLine
						term="orders"
						tooltipText={GLOSSARY_TERMS.order}
					/>
					,
				</span>{" "}
				including those not on the simplified list. For example, selling a home.
			</>
		),
	},
	{ title: "Family", body: "You can apply even if someone objects." },
	{
		title: "How you apply",
		body: "Through the court. Many people use a lawyer.",
		link: (
			<SgdsLink size="sm" style={sgdsLinkStyle}>
				{/* Figma has an LPA page on this link (left over from a copied row).
				    This is the standard application page used elsewhere on S04-10. */}
				<a
					href="https://www.judiciary.gov.sg/family/file-deputyship-application-standard"
					target="_blank"
					rel="noopener noreferrer"
				>
					How to make a standard application
				</a>
			</SgdsLink>
		),
	},
];

function StandardApplicationCard() {
	const headingRef = useRef<HTMLHeadingElement>(null);

	// Same as the help reply: focus lands on the new content.
	useEffect(() => {
		headingRef.current?.focus({ preventScroll: true });
	}, []);

	return (
		<section className="da-fade-in" style={cardStyle}>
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
					STANDARD APPLICATION
				</p>
				<h2
					ref={headingRef}
					tabIndex={-1}
					style={{
						fontSize: "24px",
						lineHeight: "28px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
						outline: "none",
					}}
				>
					What the standard application covers
				</h2>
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
							<SgdsTableCell style={isLastRow ? undefined : dividerStyle}>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "4px",
									}}
								>
									<p style={cellTextStyle}>{row.body}</p>
									{row.link}
								</div>
							</SgdsTableCell>
						</SgdsTableRow>
					);
				})}
			</SgdsTable>
		</section>
	);
}

/** The chat turn. `userMessage` repeats the answer or button they picked. */
export function standardApplicationTurn(userMessage: string): HelpTurn {
	return {
		userMessage,
		reply:
			"You make the standard application through the court. You cannot make it on Deputyship helper. Here is what it covers, and who can help you start.",
		backLabel: "Back",
		card: <StandardApplicationCard />,
	};
}
