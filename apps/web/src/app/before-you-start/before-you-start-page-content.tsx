"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { useGetHelp } from "../../components/check-if-it-fits/chat-turns";
import {
	CheckIfItFitsShell,
	cardStyle,
	sgdsLinkStyle,
} from "../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../components/check-if-it-fits/info-icon";
import { TileRadioGroup } from "../../components/check-if-it-fits/tile-options";
import { useBeforeYouStart } from "../../lib/before-you-start/before-you-start-state";
import { TWO_WAYS_ROUTE } from "../../lib/check-if-it-fits/check-route";
import { GLOSSARY_TERMS } from "../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsLink,
	SgdsTable,
	SgdsTableCell,
	SgdsTableRow,
} from "../../lib/sgds/dynamic-components";

// S04-2 · Before you start — Figma node 5013:49559 on "[Jes WIP 14 Dec]
// After judges - second cut". States: Error 4090:23732, Term tooltip open 3989:61672,
// Get help from a person 4091:29249.

const ERROR_MESSAGE = "Select if you meet all four requirements.";

const dividerStyle: CSSProperties = {
	borderBottom:
		"var(--sgds-border-width-1) solid var(--sgds-border-color-muted)",
};

// Figma: two equal columns, 14px text, bold label on the left.
const labelCellStyle: CSSProperties = {
	width: "50%",
	verticalAlign: "top",
	fontSize: "14px",
	fontWeight: 600,
};
const valueCellStyle: CSSProperties = {
	width: "50%",
	verticalAlign: "top",
	fontSize: "14px",
};

// SgdsTableCell lays out its children as flex items, so inline text with a
// glossary button must sit inside one <p> to wrap as a sentence.
const cellTextStyle: CSSProperties = {
	margin: 0,
	fontSize: "14px",
	lineHeight: "20px",
	fontWeight: "inherit",
};

const cellStackStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	margin: 0,
};

// In-page action styled like a link (it opens the help reply, it does not
// leave the page, so it is a button, not an external SgdsLink).
const inlineActionStyle: CSSProperties = {
	border: "none",
	background: "none",
	padding: 0,
	font: "inherit",
	color: "var(--sgds-primary-color-default)",
	textDecoration: "underline",
	cursor: "pointer",
};

export function BeforeYouStartPageContent() {
	return (
		<CheckIfItFitsShell
			chatMessage="Check that you can apply before you start."
			progressLabel="Before you start"
			progressValue={0}
			progressPlacement="chat"
			animateIntro
		>
			<RequirementsCard />
		</CheckIfItFitsShell>
	);
}

function RequirementsCard() {
	const swipe = useSwipeNavigation();
	const { openHelp } = useGetHelp();
	const { requirementsMet, setRequirementsMet } = useBeforeYouStart();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (requirementsMet === "") {
			setShowError(true);
			return;
		}
		if (requirementsMet === "no") {
			// S04-2E · What you can do next
			swipe.forward("/check-if-it-fits/requirements-not-met");
			return;
		}
		// S04-10 · Two ways to apply (16 Dec)
		swipe.forward(TWO_WAYS_ROUTE);
	};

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
					Four requirements before you apply
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					These apply to both the simplified and the standard application. Read
					each one. Then tell us if you meet all four.
				</p>
			</div>

			<SgdsTable tableBorder>
				<SgdsTableRow>
					<SgdsTableCell style={{ ...labelCellStyle, ...dividerStyle }}>
						1. Age
					</SgdsTableCell>
					<SgdsTableCell style={{ ...valueCellStyle, ...dividerStyle }}>
						You are 21 years old or older. The patient is 18 years old or older.
					</SgdsTableCell>
				</SgdsTableRow>
				<SgdsTableRow>
					<SgdsTableCell style={{ ...labelCellStyle, ...dividerStyle }}>
						2. Bankruptcy
					</SgdsTableCell>
					<SgdsTableCell style={{ ...valueCellStyle, ...dividerStyle }}>
						<p style={cellTextStyle}>
							You are not bankrupt. If you were bankrupt before, your bankruptcy
							has been{" "}
							<span style={{ whiteSpace: "nowrap" }}>
								<GlossaryTerm
									size="sm"
									term="discharged"
									tooltipText={GLOSSARY_TERMS.discharged}
								/>
								.
							</span>
						</p>
					</SgdsTableCell>
				</SgdsTableRow>
				<SgdsTableRow>
					<SgdsTableCell style={{ ...labelCellStyle, ...dividerStyle }}>
						3. Medical assessment
					</SgdsTableCell>
					<SgdsTableCell style={{ ...valueCellStyle, ...dividerStyle }}>
						<div style={cellStackStyle}>
							<p style={cellTextStyle}>
								A doctor has confirmed, or will confirm, that the patient has
								lost mental capacity. This means they cannot understand,
								remember, weigh up, or communicate decisions. These can be about
								their personal welfare, or their property and affairs.
							</p>
							<p style={cellTextStyle}>
								Not sure?{" "}
								<button
									type="button"
									style={inlineActionStyle}
									onClick={() => openHelp()}
								>
									Get help from a person
								</button>
							</p>
							<SgdsLink size="sm" style={sgdsLinkStyle}>
								<a
									href="https://www.judiciary.gov.sg/family/before-applying-to-be-deputy"
									target="_blank"
									rel="noopener noreferrer"
								>
									What a medical report is
								</a>
							</SgdsLink>
						</div>
					</SgdsTableCell>
				</SgdsTableRow>
				<SgdsTableRow>
					<SgdsTableCell style={labelCellStyle}>
						<p style={cellTextStyle}>
							4. Lasting Power of Attorney{" "}
							<span style={{ whiteSpace: "nowrap" }}>
								(
								<GlossaryTerm
									size="sm"
									term="LPA"
									tooltipText={GLOSSARY_TERMS.lpa}
								/>
								)
							</span>{" "}
							and court{" "}
							<GlossaryTerm
								size="sm"
								term="orders"
								tooltipText={GLOSSARY_TERMS.order}
							/>
						</p>
					</SgdsTableCell>
					<SgdsTableCell style={valueCellStyle}>
						<div style={cellStackStyle}>
							<p style={cellTextStyle}>
								The patient has no valid LPA and no existing{" "}
								<span style={{ whiteSpace: "nowrap" }}>
									<GlossaryTerm
										size="sm"
										term="deputyship order"
										tooltipText={GLOSSARY_TERMS["deputyship-order"]}
									/>
									.
								</span>
							</p>
							<SgdsLink size="sm" style={sgdsLinkStyle}>
								<a
									href="https://www.msf.gov.sg/what-we-do/opg/about/the-office-of-the-public-guardian/opg-online-opgo/submit-a-search-request-ctc-application"
									target="_blank"
									rel="noopener noreferrer"
								>
									How to check if there is an LPA
								</a>
							</SgdsLink>
						</div>
					</SgdsTableCell>
				</SgdsTableRow>
			</SgdsTable>

			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				<h3
					data-question-heading
					style={{
						fontSize: "20px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Do you meet all four requirements?
				</h3>
				<TileRadioGroup
					name="requirementsMet"
					ariaLabel="Do you meet all four requirements?"
					value={requirementsMet}
					onChange={(value) => {
						setRequirementsMet(value as "yes" | "no");
						setShowError(false);
					}}
					error={showError ? ERROR_MESSAGE : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: "yes", label: "Yes, I meet all four requirements" },
						{ value: "no", label: "No, I do not meet one or more of them" },
					]}
				/>
			</div>

			<SgdsAlert show variant="neutral" outlined>
				<InfoIcon slot="icon" />
				Deputyship helper does not check if you meet these four requirements. Make
				sure you meet all four. Otherwise, the court may reject your
				application.
			</SgdsAlert>

			{/* Buttons stay active (Jes's button rule): Continue with no answer
          shows the error instead of being disabled. */}
			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Back"
					onClick={() => swipe.back("/welcome")}
				>
					Back
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Continue"
					onClick={handleContinue}
				>
					Continue
				</SgdsButton>
			</div>
		</div>
	);
}
