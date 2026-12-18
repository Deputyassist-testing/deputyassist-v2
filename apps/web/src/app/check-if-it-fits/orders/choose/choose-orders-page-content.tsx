"use client";

import { useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { OrdersGuideShell } from "../../../../components/check-if-it-fits/orders-guide-shell";
import { QuestionErrorBanner } from "../../../../components/check-if-it-fits/question-error";
import { YourOrdersBox } from "../../../../components/check-if-it-fits/your-orders-box";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	ordersInTopic,
	suggestedRanks,
	TABS,
	TOPICS,
	type TopicDef,
} from "../../../../lib/check-if-it-fits/orders-catalog";
import { useOrders } from "../../../../lib/check-if-it-fits/orders-state";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { useTabSlide } from "../../../../lib/motion/tab-slide";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
	SgdsTab,
	SgdsTabGroup,
	SgdsTabPanel,
} from "../../../../lib/sgds/dynamic-components";

function topicBadge(topic: TopicDef, picked: number) {
	const total = ordersInTopic(topic.slug).length;
	if (picked > 0) {
		return {
			variant: "primary" as const,
			text: `${picked} of ${total} selected`,
		};
	}
	return {
		variant: "neutral" as const,
		text: `${total} ${total === 1 ? "order" : "orders"}`,
	};
}

/** One row of the topic list. Opens that topic's own page (not a dropdown). */
function TopicRow({
	topic,
	picked,
	suggested,
	isLast,
	onOpen,
}: {
	topic: TopicDef;
	picked: number;
	suggested: boolean;
	isLast: boolean;
	onOpen: () => void;
}) {
	const badge = topicBadge(topic, picked);
	return (
		<button
			type="button"
			aria-label={`${topic.label}, ${badge.text}${suggested ? ", to consider" : ""}. Open this topic`}
			onClick={onOpen}
			style={{
				display: "flex",
				alignItems: "center",
				gap: "16px",
				width: "100%",
				padding: "16px",
				background: "none",
				border: "none",
				borderBottom: isLast
					? "none"
					: "1px solid var(--sgds-border-color-muted)",
				cursor: "pointer",
				textAlign: "left",
				font: "inherit",
			}}
		>
			<span
				style={{
					flex: "1 0 0",
					fontSize: "16px",
					fontWeight: 600,
					lineHeight: "20px",
					color: "var(--sgds-color-default)",
				}}
			>
				{topic.label}
			</span>
			{suggested ? (
				<SgdsBadge variant="cyan" outlined>
					To consider
				</SgdsBadge>
			) : null}
			<SgdsBadge variant={badge.variant} outlined>
				{badge.text}
			</SgdsBadge>
			<SgdsIcon name="chevron-right" size="md" />
		</button>
	);
}

const TAB_NAMES = TABS.map((tab) => tab.name);

export function ChooseOrdersPageContent() {
	const onTabShow = useTabSlide(TAB_NAMES);
	const swipe = useSwipeNavigation();
	const { tasks } = useCheckIfItFits();
	const { pickedOrders, markReviewedSelection } = useOrders();
	const [showError, setShowError] = useState(false);
	const pickedCount = pickedOrders.size;
	const ranks = suggestedRanks(tasks);
	const pickedIn = (topic: TopicDef) =>
		ordersInTopic(topic.slug).filter((order) => pickedOrders.has(order.id))
			.length;
	const tabPicked = (tab: string) =>
		TOPICS.filter((topic) => topic.tab === tab).reduce(
			(sum, topic) => sum + pickedIn(topic),
			0,
		);

	const handleReviewSelection = () => {
		markReviewedSelection();
		if (pickedCount === 0) {
			setShowError(true);
			return;
		}
		swipe.forward("/check-if-it-fits/orders/check");
	};

	const showEmptyError = showError && pickedCount === 0;

	return (
		<OrdersGuideShell
			chatMessage="Step 2 of 3: choose the orders."
			progressLabel="Choose the orders"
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
						ORDERS · STEP 2 OF 3
					</p>
					<h2
						style={{
							fontSize: "22px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Choose the orders you need
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						The orders you pick are what you ask the court for. The court
						decides. Pick a tab, then open a group to tick the orders you need.
						Topics marked &quot;To consider&quot; match what you told us in
						Check if it fits.
					</p>
				</div>

				{showEmptyError ? (
					<QuestionErrorBanner message="Pick at least one order to continue." />
				) : null}

				<YourOrdersBox showError={showEmptyError} />

				<SgdsTabGroup onSgdsTabShow={onTabShow}>
					{TABS.map((tab) => (
						<SgdsTab
							key={tab.name}
							slot="nav"
							panel={tab.name}
							active={tab.name === TABS[0].name ? true : undefined}
						>
							{tab.label}
							{tabPicked(tab.name) > 0 ? ` (${tabPicked(tab.name)})` : ""}
						</SgdsTab>
					))}

					{TABS.map((tab) => {
						const topics = TOPICS.filter((topic) => topic.tab === tab.name);
						return (
							<SgdsTabPanel key={tab.name} name={tab.name}>
								<div
									style={{
										border: "1px solid var(--sgds-border-color-muted)",
										borderRadius: "12px",
										overflow: "hidden",
									}}
								>
									{topics.map((topic, topicIndex) => (
										<TopicRow
											key={topic.slug}
											topic={topic}
											picked={pickedIn(topic)}
											suggested={ordersInTopic(topic.slug).some((order) =>
												ranks.has(order.id),
											)}
											isLast={topicIndex === topics.length - 1}
											onOpen={() =>
												swipe.forward(
													`/check-if-it-fits/orders/choose/${topic.slug}`,
												)
											}
										/>
									))}
								</div>
							</SgdsTabPanel>
						);
					})}
				</SgdsTabGroup>

				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					Money you take out plus what you sell must add up to $80,000 or less.
					To do something not on this list, such as sell their flat, you need
					the standard application.
				</SgdsAlert>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						onClick={() => swipe.back("/check-if-it-fits/orders/duties")}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Review my selection"
						onClick={handleReviewSelection}
					>
						Review my selection
					</SgdsButton>
				</div>
			</div>
		</OrdersGuideShell>
	);
}
