"use client";

import { useRouter } from "next/navigation";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { OrdersGuideShell } from "../../../../components/check-if-it-fits/orders-guide-shell";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import { SgdsButton } from "../../../../lib/sgds/dynamic-components";

/**
 * S08i "Which should I pick?" (node 3038:47842). Reached from the "Which
 * orders should I choose?" link on the Bank-accounts order-picking screen.
 * Deputyship helper explicitly declines to choose orders for the user (legal
 * advice boundary), gives one concrete example of why 2 orders go together,
 * then lists 4 "People who can help" orgs and 2 bottom actions.
 */
export function HelpPageContent() {
	const router = useRouter();
	const { relationship } = useCheckIfItFits();

	const orgs = [
		{
			title: "Legal Aid Bureau",
			description: "Legal advice on your application, if you are eligible.",
		},

		{
			title: "Family Justice Courts helpdesk",
			description: "Questions about your case.",
		},
		{
			title: "Social worker at the nursing home or hospital",
			description: "Help with the medical report and caregiving support.",
		},
		// MINDS ADAP shows only when the applicant is the patient's parent (S04-1).
		...(relationship === "parent"
			? [
					{
						title: "MINDS ADAP",
						description:
							"Help for parents of adult children with intellectual disability.",
					},
				]
			: []),
	];

	return (
		<OrdersGuideShell
			chatMessage={
				<>
					We cannot choose orders for you, as this would be legal advice. The
					court looks at why you need each order. &ldquo;Close an old account
					and move the money to the new one&rdquo; moves the patient&rsquo;s
					money into the new account, and &ldquo;Open a new bank account for the
					patient&rdquo; creates it. So these two orders go together.
				</>
			}
			userMessage="Which orders should I choose?"
			progressLabel="Choose the orders"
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
						PEOPLE WHO CAN HELP
					</p>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Deputyship helper can explain the process. These organisations can give
						advice about your situation.
					</p>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					{orgs.map((org) => (
						<div
							key={org.title}
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "2px",
								width: "100%",
								padding: "16px 14px",
								borderRadius: "10px",
								border: "1px solid var(--sgds-border-color-muted)",
							}}
						>
							<p
								style={{
									fontSize: "16px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								{org.title}
							</p>
							<p
								style={{
									fontSize: "14px",
									color: "var(--sgds-color-subtle)",
									margin: 0,
								}}
							>
								{org.description}
							</p>
						</div>
					))}
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Share a summary of my progress"
						onClick={() => {
							// PLACEHOLDER — confirm against Figma. No destination for
							// this action is defined anywhere in the file reviewed for
							// this build; staying on this page rather than 404ing.
						}}
					>
						Share a summary of my progress
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="I will continue by myself"
						onClick={() =>
							router.push("/check-if-it-fits/orders/choose/bank-accounts")
						}
					>
						I will continue by myself
					</SgdsButton>
				</div>
			</div>
		</OrdersGuideShell>
	);
}
