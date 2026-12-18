"use client";

import {
	CheckIfItFitsShell,
	cardStyle,
} from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import { GlossaryTerm } from "../../../components/check-if-it-fits/glossary-term";
import { InfoIcon } from "../../../components/check-if-it-fits/info-icon";
import { GLOSSARY_TERMS } from "../../../lib/check-if-it-fits/glossary";
import { useSwipeNavigation } from "../../../lib/motion/swipe";
import { useTabSlide } from "../../../lib/motion/tab-slide";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsTab,
	SgdsTabGroup,
	SgdsTabPanel,
} from "../../../lib/sgds/dynamic-components";

type OrderGroup = {
	label: string;
	orderCount: number;
	items?: string[];
};

type OrderTab = {
	name: string;
	label: string;
	groups: OrderGroup[];
};

// Order item text for every group is from the "What users see at each step"
// FigJam board (fileKey y7STezTDpPOsr2AtyBMsQL, node 1:5176 and its branches
// — the "Press group <name>" cards), which spells out each group's order
// list. "P" in that board is the patient; swapped to "the patient"/"the
// patient's" to match this file's existing voice. Bank accounts is the one
// group that was also confirmed against the live rendered design (node
// 3512:56008) and is left as-is.
const TABS: OrderTab[] = [
	{
		name: "money-and-property",
		label: "Money and property",
		groups: [
			{
				label: "Bank accounts",
				orderCount: 9,
				// Order from Figma "S04-9 · State · Bank accounts open" (1 Dec).
				items: [
					"Open a new bank account for the patient",
					"Put the patient’s money into the new account",
					"Set up GIRO and online banking",
					"Stop automatic payments from the patient’s account",
					"Close an old account and move the money to the new one",
					"Close an account and move the money to another account",
					"Take out a one-off amount from the patient’s account",
					"Take out a set amount each month",
					"Put the patient’s money in a fixed deposit",
				],
			},
			{
				label: "Home and property",
				orderCount: 6,
				items: [
					"Look after the patient’s property",
					"Rent out the patient’s HDB flat",
					"Rent out the patient’s private property",
					"Update land records after a co-owner dies",
					"Replace the title document for the patient’s property",
					"Renovate the patient’s home",
				],
			},
			{
				label: "CPF",
				orderCount: 2,
				items: [
					"Manage the patient’s CPF",
					"Get the patient’s CPF information",
				],
			},
			{
				label: "Insurance and trust",
				orderCount: 9,
				items: [
					"Pay the patient’s insurance premiums",
					"Buy medical or accident insurance for the patient",
					"Buy another insurance policy for the patient",
					"Cancel the patient’s insurance policy",
					"Claim on the patient’s insurance",
					"Claim under the Dependants’ Protection Scheme",
					"Apply for MediShield Life for the patient",
					"Set up a trust for the patient with SNTC",
					"Put the patient’s money in the SNTC trust",
				],
			},
			{
				label: "Credit card, shares and motor vehicle",
				orderCount: 3,
				items: [
					"Cancel the patient’s credit card",
					"Sell the patient’s shares",
					"Sell the patient’s vehicle",
				],
			},
			{
				label: "Debts",
				orderCount: 1,
				items: ["Pay the patient's debts"],
			},
			{
				label: "Government benefits and agencies",
				orderCount: 1,
				items: ["Deal with government agencies for the patient"],
			},
			{
				label: "Tax and work",
				orderCount: 1,
				items: ["Sign job contracts for the patient"],
			},
			{
				// P1-01 (8 Dec): new group, Figma "S04-9 · Group open · Information
				// about the patient".
				label: "Information about the patient",
				orderCount: 1,
				items: ["Find out about the patient’s money and property"],
			},
			{
				// P1-02 (9 Dec): moved from Care and daily life, Figma 4925:46700.
				label: "Singpass",
				orderCount: 1,
				items: ["Use the patient's Singpass"],
			},
		],
	},
	{
		name: "care-and-daily-life",
		label: "Care and daily life",
		groups: [
			{
				label: "Where the patient lives",
				orderCount: 1,
				items: ["Decide where the patient lives"],
			},
			{
				label: "Care services",
				orderCount: 2,
				items: [
					"Decide on the patient's care services",
					"Arrange day care for the patient",
				],
			},
			{
				label: "Medical and dental treatment",
				orderCount: 1,
				items: ["Agree to medical and dental treatment for the patient"],
			},
			{
				label: "Overseas travel",
				orderCount: 1,
				items: ["Decide on the patient's overseas travel"],
			},
		],
	},
	{
		name: "court-cases",
		label: "Court cases",
		groups: [
			{
				label: "Court cases",
				orderCount: 2,
				items: [
					"Represent the patient in court",
					"Handle a court case for the patient",
				],
			},
			{
				label: "Something not listed",
				orderCount: 1,
				items: ["Ask for something not listed"],
			},
		],
	},
];

function OrderGroupAccordion({ groups }: { groups: OrderGroup[] }) {
	return (
		<SgdsAccordion variant="border" density="compact">
			{groups.map((group) => (
				<SgdsAccordionItem key={group.label} ariaLabel={group.label}>
					<div slot="header">{group.label}</div>
					<SgdsBadge slot="badge" variant="neutral" outlined>
						{group.orderCount} {group.orderCount === 1 ? "order" : "orders"}
					</SgdsBadge>
					<div slot="content">
						{group.items ? (
							<ul style={{ margin: 0, paddingLeft: "21px" }}>
								{group.items.map((item) => (
									<li
										key={item}
										style={{ fontSize: "16px", lineHeight: "24px" }}
									>
										{item}
									</li>
								))}
							</ul>
						) : null}
					</div>
				</SgdsAccordionItem>
			))}
		</SgdsAccordion>
	);
}

const TAB_NAMES = TABS.map((tab) => tab.name);

export function PreviewOrdersPageContent() {
	const onTabShow = useTabSlide(TAB_NAMES);
	const swipe = useSwipeNavigation();
	return (
		<CheckIfItFitsShell
			chatMessage="Here are the orders you can ask the court for. Review the orders, then go back."
			progressLabel="Preview the orders"
			progressValue={75}
		>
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
						PREVIEW THE{" "}
						<GlossaryTerm
							size="sm"
							term="ORDERS"
							tooltipText={GLOSSARY_TERMS.order}
						/>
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
						What the court can allow you to do
					</h2>
				</div>

				<SgdsAlert show variant="neutral" outlined title="What is an order?">
					<InfoIcon slot="icon" />
					An order is written permission from the court. It says what you can do
					for the patient. For example, close their bank account. You ask the
					court for each thing you need to do.
				</SgdsAlert>

				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Here are all the orders you can ask the court for. They are grouped by
					topic, the same way as on iFAMS. Choose a topic, then open a group to
					see its orders.
				</p>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					You do not need to choose now. You will choose your orders later.
				</p>

				<SgdsTabGroup onSgdsTabShow={onTabShow}>
					{TABS.map((tab, index) => (
						<SgdsTab
							key={tab.name}
							slot="nav"
							panel={tab.name}
							active={index === 0}
						>
							{tab.label}
						</SgdsTab>
					))}
					{TABS.map((tab, index) => (
						<SgdsTabPanel key={tab.name} name={tab.name} active={index === 0}>
							<OrderGroupAccordion groups={tab.groups} />
						</SgdsTabPanel>
					))}
				</SgdsTabGroup>

				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					Money you take out plus what you sell must add up to $80,000 or less.
					For anything not on this list, such as selling their flat, you need
					the standard application.
				</SgdsAlert>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="primary"
						ariaLabel="Back"
						onClick={() => {
							// Go back to wherever the user came from (the tasks question or
							// the compare-and-choose screen). If this page was opened
							// directly, fall back to the tasks question.
							if (window.history.length > 1) {
								swipe.backInHistory();
							} else {
								swipe.back("/check-if-it-fits/tasks");
							}
						}}
					>
						Back
					</SgdsButton>
				</div>
			</div>
		</CheckIfItFitsShell>
	);
}
