"use client";

import type { CSSProperties } from "react";
import type { AnswerPanelData } from "../../lib/check-if-it-fits/order-answers";

// "DA · Answers panel" and "DA · Answer row" (Figma local components
// 4910:46526 and 4910:46523, 8 Dec 2026). The applicant's own answers
// (e.g. bank and account number) sit in a grey panel so they look different
// from our order description. Grey fill = the accordion header grey. Radius
// 8, padding 12 / 16, gap 8. Heading 14 semibold; rows: label 14 regular
// grey in a 140px column, value 14 medium default colour.

const panelStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "8px",
	padding: "12px 16px",
	borderRadius: "8px",
	backgroundColor: "var(--sgds-bg-alternate, #f7f7f7)",
};

const headingStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: "20px",
	fontWeight: 600,
	color: "var(--sgds-color-default)",
	margin: 0,
};

const labelStyle: CSSProperties = {
	flex: "0 0 140px",
	fontSize: "14px",
	lineHeight: "20px",
	color: "var(--sgds-color-subtle)",
};

const valueStyle: CSSProperties = {
	flex: "1 1 0",
	minWidth: 0,
	fontSize: "14px",
	lineHeight: "20px",
	fontWeight: 500,
	color: "var(--sgds-color-default)",
	overflowWrap: "anywhere",
};

export function AnswersPanel({ heading, rows }: AnswerPanelData) {
	return (
		<div style={panelStyle}>
			{heading ? <p style={headingStyle}>{heading}</p> : null}
			<dl
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "8px",
					margin: 0,
				}}
			>
				{rows.map((row) => (
					<div key={row.label} style={{ display: "flex", gap: "16px" }}>
						<dt style={labelStyle}>{row.label}</dt>
						<dd style={{ ...valueStyle, margin: 0 }}>{row.value}</dd>
					</div>
				))}
			</dl>
		</div>
	);
}

/** Panels stacked under an order description: 10px below it, 6px apart. */
export function AnswersPanels({ panels }: { panels: AnswerPanelData[] }) {
	if (panels.length === 0) return null;
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "6px",
				marginTop: "8px",
			}}
		>
			{panels.map((panel, index) => (
				<AnswersPanel
					// biome-ignore lint/suspicious/noArrayIndexKey: panels have no id
					key={`${panel.heading ?? "panel"}-${index}`}
					heading={panel.heading}
					rows={panel.rows}
				/>
			))}
		</div>
	);
}
