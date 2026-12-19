"use client";

import { notFound, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnswersPanels } from "../../../../../components/check-if-it-fits/answers-panel";
import {
	cardStyle,
	sgdsLinkStyle,
} from "../../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { CourtWordingDrawer } from "../../../../../components/check-if-it-fits/court-wording-drawer";
import { InfoIcon } from "../../../../../components/check-if-it-fits/info-icon";
import {
	entryHasErrors,
	SelectedBadge,
	TopicOrdersGroups,
} from "../../../../../components/check-if-it-fits/orders-group-accordion";
import { OrdersGuideShell } from "../../../../../components/check-if-it-fits/orders-guide-shell";
import { SpellingCheck } from "../../../../../components/check-if-it-fits/spelling-check";
import { TextareaField } from "../../../../../components/form/fields";
import {
	APPLY_ROUTES,
	isReturningToPart5,
} from "../../../../../lib/check-if-it-fits/apply-routes";
import { useCheckIfItFits } from "../../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	type AnswerPanelData,
	accountPanels,
	entryPanels,
} from "../../../../../lib/check-if-it-fits/order-answers";
import {
	BANK_OTHERS_VALUE,
	suggestedRanks as buildSuggestedRanks,
	COURT_WORDING,
	nextTopic,
	orderDef,
	ordersInTopic,
	topicDef,
} from "../../../../../lib/check-if-it-fits/orders-catalog";
import { useOrders } from "../../../../../lib/check-if-it-fits/orders-state";
import { useSwipeNavigation } from "../../../../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
	SgdsLink,
} from "../../../../../lib/sgds/dynamic-components";

const WHY_LIMIT = 500;

/** Collapsible list of the ticked orders and their details, above the "Why" box. */
function OrdersTickedSummary({
	label,
	lines,
}: {
	label: string;
	lines: Array<{ title: string; panels: AnswerPanelData[] }>;
}) {
	const [open, setOpen] = useState(true);
	return (
		<div
			style={{
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
				padding: "16px",
				display: "flex",
				flexDirection: "column",
				gap: "8px",
			}}
		>
			<button
				type="button"
				aria-expanded={open}
				onClick={() => setOpen((previous) => !previous)}
				style={{
					display: "flex",
					alignItems: "center",
					background: "none",
					border: "none",
					padding: 0,
					cursor: "pointer",
					font: "inherit",
					textAlign: "left",
				}}
			>
				<span style={{ flex: "1 0 0", fontSize: "14px", fontWeight: 600 }}>
					{label}
				</span>
				<SgdsIcon
					name="chevron-down"
					size="sm"
					className="da-chevron"
					data-open={open ? "true" : "false"}
				/>
			</button>
			{/* Eased open and close (da-collapse, globals.css section 9). */}
			<div
				className="da-collapse"
				data-open={open ? "true" : "false"}
				inert={!open}
			>
				<div
					className="da-collapse-inner"
					style={{ display: "flex", flexDirection: "column", gap: "8px" }}
				>
					{lines.map((line) => (
						<div key={line.title}>
							<p style={{ fontSize: "14px", fontWeight: 600, margin: 0 }}>
								{line.title}
							</p>
							<AnswersPanels panels={line.panels} />
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

/**
 * One order topic (S08e v3). Same page for all 14 topics: the topic's orders
 * are ticked here, each ticked order asks for its details, and the "Why do
 * you need these orders?" box sits at the end.
 */
export function TopicPageContent({ slug }: { slug: string }) {
	const router = useRouter();
	const swipe = useSwipeNavigation();
	const topic = topicDef(slug);
	if (!topic) notFound();

	const { tasks } = useCheckIfItFits();
	const {
		pickedOrders,
		entries,
		repeatAccounts,
		whyByTopic,
		setWhy,
		courtWordingOrderId,
		setCourtWordingOrderId,
	} = useOrders();
	const [showErrors, setShowErrors] = useState(false);

	const orders = ordersInTopic(slug);
	const picked = orders.filter((order) => pickedOrders.has(order.id));
	const ranks = buildSuggestedRanks(tasks);
	const next = nextTopic(slug);
	const why = whyByTopic[slug] ?? "";
	// Opened from Part 5's "Edit": saving brings the user back to Part 5.
	const backToAll = () =>
		swipe.back(
			isReturningToPart5(window.location.search)
				? APPLY_ROUTES.part5Questions
				: "/check-if-it-fits/orders/choose",
		);

	// Figma S08k: one line per thing to fix, shown in the error summary.
	const errorLines: string[] = [];
	for (const order of picked) {
		if (order.id === "close-and-move-to-new") {
			if (
				repeatAccounts.some(
					(account) =>
						account.bank === "" ||
						(account.bank === BANK_OTHERS_VALUE &&
							account.bankOther.trim() === ""),
				)
			) {
				errorLines.push("Choose a bank.");
			}
			if (
				repeatAccounts.some(
					(account) =>
						account.accountNumber.length > 0 &&
						!/^[0-9-]+$/.test(account.accountNumber),
				)
			) {
				errorLines.push("Use only numbers and dashes in the account number.");
			}
			if (
				repeatAccounts.some((account) => {
					if (account.share.length === 0) return false;
					const share = Number(account.share);
					return !Number.isFinite(share) || share < 1 || share > 100;
				})
			) {
				errorLines.push("Enter the patient’s share as a number from 1 to 100.");
			}
			continue;
		}
		if (!order.rows) continue;
		const list = entries[order.id] ?? [{}];
		if (list.some((values) => entryHasErrors(order, values))) {
			// PLACEHOLDER — confirm against Figma. S08k only shows the bank
			// account lines; this wording for other orders is a guess.
			errorLines.push(`Fill in the details for “${order.title}”.`);
		}
	}
	const hasDetailErrors = errorLines.length > 0;
	const whyMissing = picked.length > 0 && why.trim() === "";
	if (whyMissing) errorLines.push("Tell the court why you need these orders.");
	const errorSummaryRef = useRef<HTMLDivElement>(null);

	const save = (then: () => void) => {
		if (hasDetailErrors || whyMissing) {
			setShowErrors(true);
			requestAnimationFrame(() =>
				errorSummaryRef.current?.scrollIntoView({
					behavior: "smooth",
					block: "center",
				}),
			);
			return;
		}
		then();
	};

	const courtWordingOrder =
		courtWordingOrderId !== null ? orderDef(courtWordingOrderId) : null;
	// The panel keeps showing the last order while it slides out.
	const lastCourtWordingId = useRef<string | null>(null);
	if (courtWordingOrderId !== null) {
		lastCourtWordingId.current = courtWordingOrderId;
	}
	const lastCourtWordingOrder =
		lastCourtWordingId.current !== null
			? orderDef(lastCourtWordingId.current)
			: null;
	const lastCourtWording = lastCourtWordingOrder
		? COURT_WORDING[lastCourtWordingOrder.id]
		: undefined;

	return (
		<OrdersGuideShell
			/* Figma S08e v3: no Deputyship helper message; the card starts at the top. */
			progressLabel="Choose the orders"
			progressValue={75}
		>
			<div style={cardStyle}>
				<SgdsLink style={sgdsLinkStyle}>
					<a
						href="/check-if-it-fits/orders/choose"
						onClick={(event) => {
							event.preventDefault();
							backToAll();
						}}
					>
						Back to all orders
					</a>
				</SgdsLink>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{topic.eyebrow}
					</p>
					<div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
						<h2
							style={{
								fontSize: "22px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{topic.label}
						</h2>
						<SelectedBadge
							picked={picked.length}
							total={orders.length}
							format="orders"
						/>
					</div>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						Tick the orders you need. Nothing is ticked for you. Orders marked
						&quot;To consider&quot; match what you told us.
					</p>
				</div>

				{showErrors && errorLines.length > 0 ? (
					<div ref={errorSummaryRef}>
						<SgdsAlert
							show
							variant="danger"
							outlined
							title={`Fix ${errorLines.length} ${errorLines.length === 1 ? "thing" : "things"} to continue`}
						>
							<SgdsIcon slot="icon" name="exclamation-circle-fill" />
							<ol
								style={{
									margin: 0,
									paddingLeft: "20px",
									fontSize: "14px",
									lineHeight: "20px",
								}}
							>
								{errorLines.map((line) => (
									<li key={line} style={{ margin: 0 }}>
										{line}
									</li>
								))}
							</ol>
						</SgdsAlert>
					</div>
				) : null}

				<TopicOrdersGroups
					topic={topic}
					suggestedRanks={ranks}
					showErrors={showErrors}
				/>

				{picked.length > 0 ? (
					<div
						style={{ display: "flex", flexDirection: "column", gap: "12px" }}
					>
						<p
							style={{
								fontSize: "16px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{topic.why.title}
						</p>
						<p
							style={{
								fontSize: "14px",
								color: "var(--sgds-color-subtle)",
								margin: 0,
							}}
						>
							The court reads this. Write about all the {topic.why.noun} orders
							you ticked. You can write about:
						</p>
						<ul style={{ margin: 0, paddingLeft: "21px" }}>
							{topic.why.bullets.map((bullet) => (
								<li
									key={bullet}
									style={{ fontSize: "14px", lineHeight: "24px" }}
								>
									{bullet}
								</li>
							))}
						</ul>
						<OrdersTickedSummary
							label={`Orders you ticked in ${topic.label} (${picked.length})`}
							lines={picked.map((order) => {
								const def = orderDef(order.id);
								// Applicant's answers in the "Your answers" panel (Figma
								// S08e v3 "Orders you ticked", 8 Dec).
								const panels =
									def.id === "close-and-move-to-new"
										? accountPanels(repeatAccounts, { withShare: true })
										: entryPanels(def, entries[def.id]);
								return { title: def.title, panels };
							})}
						/>
						<TextareaField
							label={`Why you need these ${topic.why.noun} orders`}
							name={`why-${slug}`}
							value={why}
							onChange={(value) => setWhy(slug, value.slice(0, WHY_LIMIT))}
							// P2-23 (15 Dec): the example is hint text, not a placeholder.
							hintText={topic.why.example}
							maxLength={WHY_LIMIT}
							invalid={showErrors && whyMissing}
							invalidFeedback={
								showErrors && whyMissing
									? "Tell the court why you need these orders"
									: undefined
							}
						/>
						<SpellingCheck
							value={why}
							ariaLabel={`Check spelling and grammar for ${topic.label}`}
							onUse={(fixed) => setWhy(slug, fixed.slice(0, WHY_LIMIT))}
						/>
					</div>
				) : null}

				{/* PLACEHOLDER — confirm against Figma. S08i ("Which should I pick?")
        exists as its own screen, but no Figma capture shows where its entry
        link sits on this page, so it sits here, next to the summary line. */}
				<div>
					<SgdsButton
						variant="ghost"
						size="sm"
						ariaLabel="Which orders should I choose?"
						onClick={() => router.push("/check-if-it-fits/orders/help")}
					>
						Which orders should I choose?
					</SgdsButton>
				</div>

				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					Selected so far in {topic.label}: {picked.length}{" "}
					{picked.length === 1 ? "order" : "orders"}. You can change these
					later.
				</p>

				{next ? (
					<div style={{ display: "flex", justifyContent: "flex-start" }}>
						<SgdsButton
							variant="ghost"
							ariaLabel={`Next: ${next.label}`}
							onClick={() =>
								save(() =>
									swipe.forward(`/check-if-it-fits/orders/choose/${next.slug}`),
								)
							}
						>
							Next: {next.label}
							<SgdsIcon slot="rightIcon" name="arrow-right" />
						</SgdsButton>
					</div>
				) : null}

				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					Money you take out plus what you sell must add up to $80,000 or less.
					To do something not on this list, such as sell their flat, you need
					the standard application.
				</SgdsAlert>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="primary"
						ariaLabel="Save and return to all orders"
						onClick={() => save(backToAll)}
					>
						Save and return to all orders
					</SgdsButton>
				</div>
			</div>

			{/* Always on the page, so it can slide in and out. The last order
          stays as its content while it slides out. */}
			<CourtWordingDrawer
				open={Boolean(courtWordingOrder)}
				onClose={() => setCourtWordingOrderId(null)}
				orderTitle={lastCourtWordingOrder?.title ?? ""}
				content={lastCourtWording}
			/>
		</OrdersGuideShell>
	);
}
