"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
	cardStyle,
	sgdsLinkStyle,
} from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { OrdersGuideShell } from "../../../../components/check-if-it-fits/orders-guide-shell";
import { QuestionErrorBanner } from "../../../../components/check-if-it-fits/question-error";
import { TileCheckbox } from "../../../../components/check-if-it-fits/tile-options";
import { useOrders } from "../../../../lib/check-if-it-fits/orders-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsLink,
} from "../../../../lib/sgds/dynamic-components";

// Exact bullet copy confirmed via S08a's error state (node 3472:26087,
// 3472:26139 "Duties list") — curly apostrophes kept as in the Figma text.
const DUTIES = [
	"Act in the patient’s best interests, and involve the patient where possible",
	"Only make the decisions the court allows",
	"Keep the patient’s money separate from yours",
	"Keep records and receipts of what you spend",
	"Send reports to the Office of the Public Guardian, such as a yearly report",
];

export function DutiesPageContent() {
	const router = useRouter();
	const swipe = useSwipeNavigation();
	const { dutiesAcknowledged, setDutiesAcknowledged, markInProgress } =
		useOrders();
	const [showError, setShowError] = useState(false);

	const handleContinue = () => {
		if (!dutiesAcknowledged) {
			setShowError(true);
			return;
		}
		markInProgress();
		swipe.forward("/check-if-it-fits/orders/choose");
	};

	return (
		<OrdersGuideShell
			chatMessage="There are three steps: read a deputy’s duties, choose the orders, then check them."
			progressLabel="A deputy’s duties"
			progressValue={50}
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
						ORDERS · STEP 1 OF 3
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						If the court makes you the patient’s deputy, you must:
					</h2>
				</div>

				{showError && !dutiesAcknowledged ? (
					<QuestionErrorBanner message="Tick the box to confirm you have read what a deputy must do." />
				) : null}

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "8px",
						width: "100%",
					}}
				>
					{DUTIES.map((duty) => (
						<p
							key={duty}
							style={{
								fontSize: "16px",
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							• {duty}
						</p>
					))}
				</div>

				<SgdsLink style={sgdsLinkStyle}>
					<a
						href="https://www.msf.gov.sg/api/media/96a03837-101c-45df-9512-d3482ca30f24.pdf"
						target="_blank"
						rel="noopener noreferrer"
					>
						Read all the duties of a deputy
					</a>
				</SgdsLink>

				<SgdsAlert
					show
					variant="neutral"
					outlined
					title="Duties and orders are different"
				>
					<InfoIcon slot="icon" />
					Duties apply to every deputy. Orders are what you ask the court for.
				</SgdsAlert>

				<TileCheckbox
					checked={dutiesAcknowledged}
					onChange={setDutiesAcknowledged}
					label="I have read what a deputy must do"
					ariaLabel="I have read what a deputy must do"
					labelWeight={600}
					hasError={showError && !dutiesAcknowledged}
				/>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						onClick={() =>
							router.push("/check-if-it-fits/medical-report-guide/plan")
						}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Show the orders"
						onClick={handleContinue}
					>
						Show the orders
					</SgdsButton>
				</div>
			</div>
		</OrdersGuideShell>
	);
}
