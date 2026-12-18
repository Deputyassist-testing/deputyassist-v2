"use client";

import type { CSSProperties } from "react";
import { AnswersPanels } from "../../../../components/check-if-it-fits/answers-panel";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { SelectedBadge } from "../../../../components/check-if-it-fits/orders-group-accordion";
import { OrdersGuideShell } from "../../../../components/check-if-it-fits/orders-guide-shell";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	accountIsComplete,
	accountPanels,
	entryPanels,
} from "../../../../lib/check-if-it-fits/order-answers";
import {
	orderDef,
	ordersInTopic,
	suggestedRanks,
	TOPICS,
} from "../../../../lib/check-if-it-fits/orders-catalog";
import { useOrders } from "../../../../lib/check-if-it-fits/orders-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { SgdsButton, SgdsIcon } from "../../../../lib/sgds/dynamic-components";

const groupBoxStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	alignItems: "flex-start",
	width: "100%",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "12px",
	overflow: "hidden",
};

const groupHeaderStyle: CSSProperties = {
	display: "flex",
	gap: "16px",
	alignItems: "center",
	width: "100%",
	padding: "12px 16px",
	backgroundColor: "var(--sgds-bg-alternate, #f7f7f7)",
};

const subtleLine: CSSProperties = {
	fontSize: "14px",
	color: "var(--sgds-color-subtle)",
	margin: 0,
	whiteSpace: "pre-line",
};

export function CheckOrdersPageContent() {
	const swipe = useSwipeNavigation();
	const { tasks } = useCheckIfItFits();
	const { pickedOrders, entries, repeatAccounts, markDone } = useOrders();

	const pickedCount = pickedOrders.size;
	const topicsWithPicks = TOPICS.filter((topic) =>
		ordersInTopic(topic.slug).some((order) => pickedOrders.has(order.id)),
	);
	// Topics the earlier answers point to, with nothing ticked in them yet.
	const ranks = suggestedRanks(tasks);
	const linkedNotSelected = TOPICS.filter(
		(topic) =>
			!topicsWithPicks.includes(topic) &&
			ordersInTopic(topic.slug).some((order) => ranks.has(order.id)),
	);

	const handleEdit = (slug: string) => {
		swipe.back(`/check-if-it-fits/orders/choose/${slug}`);
	};

	const handleContinue = () => {
		markDone();
		swipe.forward("/check-if-it-fits/documents/overview");
	};

	return (
		<OrdersGuideShell
			chatMessage="Step 3 of 3: check your orders."
			progressLabel="Check your orders"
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
						ORDERS · STEP 3 OF 3
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Check the orders you selected
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						These go into your application. You can edit them now or later.
					</p>
				</div>

				<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					{pickedCount === 0 ? (
						<p
							style={{
								fontSize: "14px",
								color: "var(--sgds-color-default)",
								opacity: 0.8,
								margin: 0,
							}}
						>
							Nothing is picked yet.{" "}
							<button
								type="button"
								onClick={() => swipe.back("/check-if-it-fits/orders/choose")}
								style={{
									color: "var(--sgds-primary-color-default)",
									background: "none",
									border: "none",
									padding: 0,
									font: "inherit",
									cursor: "pointer",
									textDecoration: "underline",
								}}
							>
								Go back to choose the orders you need.
							</button>
						</p>
					) : (
						topicsWithPicks.map((topic) => {
							const orders = ordersInTopic(topic.slug);
							const picked = orders.filter((order) =>
								pickedOrders.has(order.id),
							);
							return (
								<div key={topic.slug} style={groupBoxStyle}>
									<div style={groupHeaderStyle}>
										<p
											style={{
												flex: "1 0 0",
												fontSize: "16px",
												fontWeight: 600,
												color: "var(--sgds-color-default)",
												margin: 0,
											}}
										>
											{topic.label}
										</p>
										<SelectedBadge
											picked={picked.length}
											total={orders.length}
											format="count"
										/>
										<SgdsIcon name="chevron-up" size="sm" />
									</div>
									{picked.map((order, orderIndex) => {
										const def = orderDef(order.id);
										// Applicant's answers go in the "Your answers" panel
										// (Figma S08g, 8 Dec). An account with missing details
										// keeps a plain line asking for them.
										const lines: string[] =
											def.id === "close-and-move-to-new"
												? repeatAccounts.flatMap((account, index) =>
														accountIsComplete(account)
															? []
															: [
																	`Account ${index + 1}: add the account details to continue.`,
																],
													)
												: [];
										const panels =
											def.id === "close-and-move-to-new"
												? accountPanels(repeatAccounts, { withShare: true })
												: entryPanels(def, entries[def.id]);
										return (
											<div
												key={order.id}
												style={{
													display: "flex",
													gap: "16px",
													alignItems: "center",
													width: "100%",
													padding: "16px",
													borderTop:
														orderIndex === 0
															? "none"
															: "1px solid var(--sgds-border-color-muted)",
												}}
											>
												<div
													style={{
														display: "flex",
														flexDirection: "column",
														gap: "2px",
														flex: "1 0 0",
														minWidth: 0,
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
														{order.title}
													</p>
													<p style={subtleLine}>{order.description}</p>
													{lines.map((line, lineIndex) => (
														// biome-ignore lint/suspicious/noArrayIndexKey: lines can repeat
														<p key={`${line}-${lineIndex}`} style={subtleLine}>
															{line}
														</p>
													))}
													<AnswersPanels panels={panels} />
												</div>
												<SgdsButton
													variant="ghost"
													size="sm"
													ariaLabel={`Edit "${order.title}"`}
													onClick={() => handleEdit(topic.slug)}
												>
													<SgdsIcon slot="leftIcon" name="pencil" />
													Edit
												</SgdsButton>
											</div>
										);
									})}
								</div>
							);
						})
					)}

					{linkedNotSelected.length > 0 ? (
						<div
							style={{ display: "flex", flexDirection: "column", gap: "8px" }}
						>
							<p
								style={{
									fontSize: "14px",
									fontWeight: 600,
									color: "var(--sgds-color-subtle)",
									margin: 0,
								}}
							>
								LINKED TO YOUR ANSWERS, NOT SELECTED
							</p>
							{linkedNotSelected.map((topic) => (
								<div key={topic.slug} style={groupBoxStyle}>
									<div style={groupHeaderStyle}>
										<p
											style={{
												flex: "1 0 0",
												fontSize: "16px",
												fontWeight: 600,
												color: "var(--sgds-color-default)",
												margin: 0,
											}}
										>
											{topic.label}
										</p>
										<SelectedBadge
											picked={0}
											total={ordersInTopic(topic.slug).length}
										/>
										<SgdsIcon name="chevron-down" size="sm" />
									</div>
								</div>
							))}
						</div>
					) : null}
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back to all orders"
						onClick={() => swipe.back("/check-if-it-fits/orders/choose")}
					>
						Back to all orders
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
		</OrdersGuideShell>
	);
}
