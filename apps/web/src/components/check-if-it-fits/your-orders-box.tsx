"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import { useCheckIfItFits } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	orderDef,
	ordersInTopic,
	suggestedRanks,
	TABS,
	TOPICS,
} from "../../lib/check-if-it-fits/orders-catalog";
import { useOrders } from "../../lib/check-if-it-fits/orders-state";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";

/**
 * "Your orders" removable-tags summary box (S08b-open, node 3086:19157, and
 * its error state S08j-v2, node 3472:25872). Lists every ticked Bank
 * accounts order with a per-order "Remove" ghost-xs button, under a
 * "MONEY AND PROPERTY · BANK ACCOUNTS" group label, plus the footer hint
 * line about "Where the patient lives" (the one cross-topic answer link
 * confirmed in the Figma file — Care and daily life is not otherwise built
 * in this prototype, so that order itself is not pickable here; the line is
 * shown as informational text only, matching Figma's copy exactly).
 *
 * `showError` draws the 2px danger border and swaps the empty-state copy to
 * the error wording confirmed in S08j-v2 ("No orders picked yet. Open a
 * group below to tick an order.") — the caller is responsible for deciding
 * when that applies (after a "Review my selection"/"Continue" attempt with
 * nothing picked).
 */
export function YourOrdersBox({ showError = false }: { showError?: boolean }) {
	const { tasks } = useCheckIfItFits();
	const { pickedOrders, toggleOrder } = useOrders();
	// Figma S08b v2 shows this box collapsed by default, with a one-line summary.
	const [open, setOpen] = useState(false);
	const count = pickedOrders.size;
	const topicsPicked = TOPICS.map((topic) => ({
		topic,
		ids: ordersInTopic(topic.slug)
			.filter((order) => pickedOrders.has(order.id))
			.map((order) => order.id),
	})).filter((entry) => entry.ids.length > 0);
	const ranks = suggestedRanks(tasks);
	const linkedTopics = TOPICS.filter(
		(topic) =>
			!topicsPicked.some((entry) => entry.topic.slug === topic.slug) &&
			ordersInTopic(topic.slug).some((order) => ranks.has(order.id)),
	);
	const summaryLine = topicsPicked
		.map((entry) => `${entry.ids.length} in ${entry.topic.label}`)
		.join(", ");

	const boxStyle: CSSProperties = {
		display: "flex",
		flexDirection: "column",
		width: "100%",
		padding: "16px",
		borderRadius: "8px",
		border: showError
			? "2px solid var(--sgds-danger-border-color-default)"
			: "1px solid var(--sgds-border-color-muted)",
	};

	return (
		<div style={boxStyle} role={showError ? "alert" : undefined}>
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen((previous) => !previous)}
				style={{
					display: "flex",
					alignItems: "center",
					gap: "12px",
					width: "100%",
					background: "none",
					border: "none",
					padding: 0,
					cursor: "pointer",
					textAlign: "left",
				}}
			>
				<p
					style={{
						flex: "1 0 0",
						fontSize: "16px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Your orders ({count})
				</p>
				<SgdsIcon name={open ? "chevron-up" : "chevron-down"} size="sm" />
			</button>

			{/* Figma Orders Motion table: the box opens and closes with height +
          fade (da-collapse, globals.css section 9); the chevron flips at once.
          Both views stay mounted; inert keeps the hidden one out of reach. */}
			<div
				className="da-collapse"
				data-open={open ? "false" : "true"}
				inert={open}
			>
				<div className="da-collapse-inner">
					<div style={{ paddingTop: "12px" }}>
						<p
							style={{
								fontSize: "14px",
								color:
									showError && count === 0
										? "var(--sgds-danger-color-default)"
										: "var(--sgds-color-default)",
								opacity: showError && count === 0 ? 1 : 0.8,
								margin: 0,
							}}
						>
							{count === 0
								? showError
									? "No orders picked yet. Open a topic below to tick an order."
									: "No orders picked yet."
								: `${summaryLine}.`}
						</p>
					</div>
				</div>
			</div>
			<div
				className="da-collapse"
				data-open={open ? "true" : "false"}
				inert={!open}
			>
				<div className="da-collapse-inner">
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "12px",
							paddingTop: "12px",
						}}
					>
						{count === 0 ? (
							<p
								style={{
									fontSize: "14px",
									color: showError
										? "var(--sgds-danger-color-default)"
										: "var(--sgds-color-default)",
									opacity: showError ? 1 : 0.8,
									margin: 0,
								}}
							>
								{showError
									? "No orders picked yet. Open a topic below to tick an order."
									: "No orders picked yet."}
							</p>
						) : (
							<>
								{topicsPicked.map((entry) => {
									const tab = TABS.find(
										(candidate) => candidate.name === entry.topic.tab,
									);
									return (
										<div
											key={entry.topic.slug}
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "4px",
											}}
										>
											<p
												style={{
													fontSize: "12px",
													fontWeight: 500,
													color: "var(--sgds-color-default)",
													opacity: 0.75,
													letterSpacing: "0.48px",
													margin: 0,
													textTransform: "uppercase",
												}}
											>
												{tab?.label} · {entry.topic.label}
											</p>
											<div style={{ display: "flex", flexDirection: "column" }}>
												{entry.ids.map((id, index) => {
													const order = orderDef(id);
													return (
														<div
															key={id}
															style={{
																display: "flex",
																alignItems: "center",
																gap: "12px",
																width: "100%",
																padding: "8px 0",
																borderTop:
																	index === 0
																		? "none"
																		: "1px solid var(--sgds-border-color-muted)",
															}}
														>
															<SgdsIcon
																name="check-circle-fill"
																size="sm"
																style={{
																	color: "var(--sgds-primary-color-default)",
																}}
															/>
															<p
																style={{
																	flex: "1 0 0",
																	fontSize: "14px",
																	fontWeight: 600,
																	color: "var(--sgds-color-default)",
																	margin: 0,
																}}
															>
																{order.title}
															</p>
															<SgdsButton
																variant="ghost"
																size="xs"
																ariaLabel={`Remove ${order.title}`}
																onClick={() => toggleOrder(id, false)}
															>
																Remove
															</SgdsButton>
														</div>
													);
												})}
											</div>
										</div>
									);
								})}
							</>
						)}
						{count > 0 && linkedTopics.length > 0 ? (
							<p
								style={{
									fontSize: "14px",
									color: "var(--sgds-color-default)",
									opacity: 0.8,
									margin: 0,
								}}
							>
								Also linked to your answers:{" "}
								{linkedTopics.map((topic) => `"${topic.label}"`).join(", ")}.
							</p>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
