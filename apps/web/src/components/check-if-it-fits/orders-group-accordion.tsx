"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import {
	BANK_OPTIONS,
	BANK_OTHERS_VALUE,
	COURT_WORDING,
	type EntryValues,
	type FieldKind,
	INSURER_OPTIONS,
	type OrderDef,
	type OrderField,
	orderDef,
	ordersInTopic,
	type TopicDef,
} from "../../lib/check-if-it-fits/orders-catalog";
import { useOrders } from "../../lib/check-if-it-fits/orders-state";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsCheckbox,
	SgdsIcon,
	SgdsIconButton,
} from "../../lib/sgds/dynamic-components";
import { SelectField, TextareaField, TextField } from "../form/fields";
import { DependencyAlert } from "./dependency-alert";
import { ExpandIn } from "./expand-in";
import { InfoIcon } from "./info-icon";
import { AddAnotherButton, RepeatAccountForm } from "./repeat-account-form";

// Only "Close an old account and move the money to the new one" has a
// confirmed dependency (S08h, node 3038:49350): it needs "Open a new bank
// account for the patient" ticked too, or the alert shown below appears.
const DEPENDENCY: Record<string, string | undefined> = {
	"close-and-move-to-new": "open-new-account",
};

const ACCOUNT_NUMBER_PATTERN = /^[0-9-]+$/;

/* ------------------------------------------------------------------ */
/* Checking the details                                                 */
/* ------------------------------------------------------------------ */

function fieldValue(field: OrderField, values: EntryValues): string {
	return values[field.key] ?? (field.kind === "percent" ? "100" : "");
}

function fieldError(
	field: OrderField,
	values: EntryValues,
): string | undefined {
	const value = fieldValue(field, values).trim();
	if (value === "") {
		const messages: Record<FieldKind, string> = {
			bank: "Select a bank",
			insurer: "Select an insurer",
			money: "Enter an amount",
			percent: "Enter 1 to 100",
			text: `Enter the ${field.label.toLowerCase()}`,
			textarea: `Enter the ${field.label.toLowerCase()}`,
		};
		return messages[field.kind];
	}
	if (
		field.key.toLowerCase().includes("accountnumber") &&
		!ACCOUNT_NUMBER_PATTERN.test(value)
	) {
		return "Use only numbers and dashes. For example, 012-3-456789";
	}
	if (
		field.kind === "money" &&
		!Number.isFinite(Number(value.replace(/,/g, "")))
	) {
		return "Use numbers only. Example: 5000";
	}
	if (field.kind === "percent") {
		const numeric = Number(value);
		if (!Number.isFinite(numeric) || numeric < 1 || numeric > 100) {
			return "Enter 1 to 100";
		}
	}
	if (field.kind === "bank" && value === BANK_OTHERS_VALUE) {
		if ((values[`${field.key}Other`] ?? "").trim() === "") return undefined; // shown on the "Name of the bank" box
	}
	return undefined;
}

/** True when an entry still has an empty or wrong field. Used by "Save and return". */
export function entryHasErrors(def: OrderDef, values: EntryValues): boolean {
	for (const row of def.rows ?? []) {
		for (const field of row.fields) {
			if (fieldError(field, values)) return true;
			if (
				field.kind === "bank" &&
				values[field.key] === BANK_OTHERS_VALUE &&
				(values[`${field.key}Other`] ?? "").trim() === ""
			) {
				return true;
			}
		}
	}
	return false;
}

/* ------------------------------------------------------------------ */
/* Styles                                                               */
/* ------------------------------------------------------------------ */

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
	border: "none",
	cursor: "pointer",
	textAlign: "left",
};

const orderRowStyle: CSSProperties = {
	display: "flex",
	gap: "16px",
	alignItems: "flex-start",
	width: "100%",
	padding: "16px",
	borderTop: "1px solid var(--sgds-border-color-muted)",
};

/**
 * Selected-count badge: neutral grey at 0, primary once something is picked.
 * - "of-total" (default, group headers and S08b topic rows): "N of M selected"
 * - "orders" (S08e topic title): "N orders selected"
 * - "count" (S08g "Orders you selected"): "N selected"
 */
export function SelectedBadge({
	picked,
	total,
	format = "of-total",
}: {
	picked: number;
	total: number;
	format?: "of-total" | "orders" | "count";
}) {
	const text =
		format === "orders"
			? `${picked} ${picked === 1 ? "order" : "orders"} selected`
			: format === "count"
				? `${picked} selected`
				: `${picked} of ${total} selected`;
	return (
		<SgdsBadge variant={picked > 0 ? "primary" : "neutral"} outlined>
			{text}
		</SgdsBadge>
	);
}

/* ------------------------------------------------------------------ */
/* One filled-in entry ("Account 1", "Policy 2", ...)                   */
/* ------------------------------------------------------------------ */

function EntryField({
	field,
	values,
	name,
	showErrors,
	onChange,
}: {
	field: OrderField;
	values: EntryValues;
	name: string;
	showErrors: boolean;
	onChange: (value: Partial<EntryValues>) => void;
}) {
	const value = fieldValue(field, values);
	const error = showErrors ? fieldError(field, values) : undefined;

	if (field.kind === "bank" || field.kind === "insurer") {
		const options = field.kind === "bank" ? BANK_OPTIONS : INSURER_OPTIONS;
		const otherKey = `${field.key}Other`;
		const otherEmpty = (values[otherKey] ?? "").trim() === "";
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				<SelectField
					label={field.label}
					name={name}
					value={value}
					onChange={(next) => onChange({ [field.key]: next })}
					options={options}
					placeholder={
						field.kind === "bank" ? "Select a bank" : "Select an insurer"
					}
					invalid={Boolean(error)}
					invalidFeedback={error}
				/>
				{field.kind === "bank" && value === BANK_OTHERS_VALUE ? (
					<TextField
						label="Name of the bank"
						name={`${name}-other`}
						value={values[otherKey] ?? ""}
						onChange={(next) => onChange({ [otherKey]: next })}
						invalid={showErrors && otherEmpty}
						invalidFeedback={
							showErrors && otherEmpty
								? "Enter the name of the bank"
								: undefined
						}
					/>
				) : null}
			</div>
		);
	}

	if (field.kind === "textarea") {
		return (
			<TextareaField
				label={field.label}
				name={name}
				value={value}
				onChange={(next) => onChange({ [field.key]: next })}
				invalid={Boolean(error)}
				invalidFeedback={error}
			/>
		);
	}

	const isAccount = field.key.toLowerCase().includes("accountnumber");
	return (
		<TextField
			label={field.label}
			name={name}
			prefix={field.kind === "money" ? "$" : undefined}
			suffix={field.kind === "percent" ? "%" : undefined}
			value={value}
			onChange={(next) => onChange({ [field.key]: next })}
			hintText={
				error ? undefined : isAccount ? "For example, 012-3-456789" : undefined
			}
			invalid={Boolean(error)}
			invalidFeedback={error}
		/>
	);
}

function EntryForm({
	def,
	values,
	index,
	canRemove,
	showErrors,
}: {
	def: OrderDef;
	values: EntryValues;
	index: number;
	canRemove: boolean;
	showErrors: boolean;
}) {
	const { updateEntry, removeEntry } = useOrders();
	const label = def.repeat ? `${def.repeat} ${index + 1}` : undefined;
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			{label ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<p
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						{label}
					</p>
				</div>
			) : null}
			{(def.rows ?? []).map((row, rowIndex) => (
				<div
					key={row.fields.map((field) => field.key).join("-")}
					style={{ display: "flex", flexDirection: "column", gap: "8px" }}
				>
					{row.heading ? (
						<p
							style={{
								fontSize: "14px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{row.heading}
						</p>
					) : null}
					<div
						style={{
							display: "flex",
							gap: "12px",
							alignItems: "flex-start",
							width: "100%",
						}}
					>
						{row.fields.map((field) => (
							<div
								key={field.key}
								style={
									field.narrow
										? { width: "200px", flexShrink: 0 }
										: { flex: "1 0 0", minWidth: 0 }
								}
							>
								<EntryField
									field={field}
									values={values}
									name={`${def.id}-${index}-${field.key}`}
									showErrors={showErrors}
									onChange={(value) => updateEntry(def.id, index, value)}
								/>
							</div>
						))}
						{rowIndex === 0 && canRemove && label ? (
							// Lines up with the input boxes (label and hint sit above them).
							<div style={{ paddingTop: "28px", flexShrink: 0 }}>
								<SgdsIconButton
									name="trash"
									variant="ghost"
									ariaLabel={`Remove ${label.toLowerCase()}`}
									onClick={() => removeEntry(def.id, index)}
								/>
							</div>
						) : null}
					</div>
				</div>
			))}
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* One order row                                                        */
/* ------------------------------------------------------------------ */

function OrderRow({
	orderId,
	suggested,
	showErrors,
}: {
	orderId: string;
	suggested: boolean;
	showErrors: boolean;
}) {
	const {
		pickedOrders,
		toggleOrder,
		entries,
		addEntry,
		repeatAccounts,
		addRepeatAccount,
		updateRepeatAccount,
		removeRepeatAccount,
		setCourtWordingOrderId,
	} = useOrders();

	const order = orderDef(orderId);
	const checked = pickedOrders.has(orderId);
	const requires = DEPENDENCY[orderId];
	const dependencyUnmet =
		checked && requires !== undefined && !pickedOrders.has(requires);
	const list = entries[orderId] ?? [{}];

	return (
		<div style={orderRowStyle}>
			<div style={{ paddingTop: "4px" }}>
				<SgdsCheckbox
					checked={checked}
					ariaLabel={order.title}
					onSgdsChange={(event) => toggleOrder(orderId, event.detail.checked)}
				/>
			</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "6px",
					flex: "1 0 0",
					minWidth: 0,
				}}
			>
				<div
					style={{
						display: "flex",
						gap: "8px",
						alignItems: "center",
						flexWrap: "wrap",
					}}
				>
					{suggested ? (
						<div style={{ flexBasis: "100%" }}>
							<SgdsBadge variant="cyan" outlined>
								To consider
							</SgdsBadge>
						</div>
					) : null}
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
				</div>
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
						whiteSpace: "pre-line",
					}}
				>
					{order.description}
				</p>
				{order.hint ? (
					<p
						style={{
							fontSize: "14px",
							fontWeight: 500,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{order.hint}
					</p>
				) : null}

				{dependencyUnmet && requires ? (
					<DependencyAlert
						title="This order needs another order first"
						body="This order moves money into the patient’s new bank account. Also pick “Open a new bank account for the patient”. Otherwise, the new account will not exist."
						linkLabel="Go to “Open a new bank account for the patient”"
						onGoToPrerequisite={() => toggleOrder(requires, true)}
					/>
				) : null}

				{checked && orderId === "close-and-move-to-new" ? (
					<ExpandIn>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "24px" }}
						>
							{repeatAccounts.map((account, index) => (
								<RepeatAccountForm
									key={account.id}
									account={account}
									index={index}
									canRemove={index > 0}
									showErrors={showErrors}
									onChange={(value) => updateRepeatAccount(account.id, value)}
									onRemove={() => removeRepeatAccount(account.id)}
								/>
							))}
							<AddAnotherButton label="account" onClick={addRepeatAccount} />
						</div>
					</ExpandIn>
				) : null}

				{checked && order.rows ? (
					<ExpandIn>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "24px" }}
						>
							{list.map((values, index) => (
								<EntryForm
									// biome-ignore lint/suspicious/noArrayIndexKey: entries have no id
									key={index}
									def={order}
									values={values}
									index={index}
									canRemove={index > 0}
									showErrors={showErrors}
								/>
							))}
							{order.entriesNote ? (
								<SgdsAlert show variant="neutral" outlined>
									{order.entriesNote}
								</SgdsAlert>
							) : null}
							{order.repeat ? (
								<AddAnotherButton
									label={order.repeat.toLowerCase()}
									onClick={() => addEntry(orderId)}
								/>
							) : null}
						</div>
					</ExpandIn>
				) : null}

				{/* Hidden when the glossary has no court wording yet (e.g. "Represent the patient in court"). */}
				{COURT_WORDING[orderId] ? (
					<div>
						<SgdsButton
							variant="ghost"
							size="xs"
							ariaLabel={`See court wording for ${order.title}`}
							onClick={() => setCourtWordingOrderId(orderId)}
						>
							See court wording
							<SgdsIcon slot="rightIcon" name="chevron-right" />
						</SgdsButton>
					</div>
				) : null}
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Groups                                                               */
/* ------------------------------------------------------------------ */

function OrdersGroup({
	label,
	note,
	orders,
	suggestedRanks,
	defaultOpen,
	showErrors,
}: {
	label?: string;
	note?: string;
	orders: OrderDef[];
	suggestedRanks: Map<string, number>;
	defaultOpen: boolean;
	showErrors: boolean;
}) {
	const { pickedOrders } = useOrders();
	const pickedCount = orders.filter((order) =>
		pickedOrders.has(order.id),
	).length;
	const [open, setOpen] = useState(defaultOpen);

	// Figma S08e v3: suggested orders keep their place in the court's groups
	// (catalog order); only the cyan badge marks them.
	const sorted = orders;

	return (
		<div style={groupBoxStyle}>
			{label ? (
				<button
					type="button"
					style={groupHeaderStyle}
					aria-expanded={open}
					onClick={() => setOpen((previous) => !previous)}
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
						{label}
					</p>
					<SelectedBadge picked={pickedCount} total={orders.length} />
					<SgdsIcon
						name="chevron-down"
						size="sm"
						className="da-chevron"
						data-open={open ? "true" : "false"}
					/>
				</button>
			) : null}
			{/* Opens and closes with an eased height (da-collapse, globals.css
          section 9), like "Show N more". Rows stay mounted so details typed
          in are kept; `inert` keeps a closed group out of the tab order and
          away from screen readers. A group with no header is always open. */}
			<div
				className="da-collapse"
				data-open={open || !label ? "true" : "false"}
				inert={!(open || !label)}
				style={{ width: "100%" }}
			>
				<div className="da-collapse-inner">
					{sorted.map((order, index) => (
						<div
							key={order.id}
							style={{
								width: "100%",
								borderTop: label || index > 0 ? undefined : "none",
							}}
						>
							<OrderRow
								orderId={order.id}
								suggested={suggestedRanks.has(order.id)}
								showErrors={showErrors}
							/>
						</div>
					))}
					{note ? (
						<div
							style={{
								padding: "16px",
								width: "100%",
								borderTop: "1px solid var(--sgds-border-color-muted)",
							}}
						>
							<SgdsAlert show variant="neutral" outlined>
								<InfoIcon slot="icon" />
								{note}
							</SgdsAlert>
						</div>
					) : null}
				</div>
			</div>
		</div>
	);
}

export function TopicOrdersGroups({
	topic,
	suggestedRanks,
	showErrors,
}: {
	topic: TopicDef;
	suggestedRanks: Map<string, number>;
	showErrors: boolean;
}) {
	const all = ordersInTopic(topic.slug);
	const anySuggested = all.some((order) => suggestedRanks.has(order.id));
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{topic.groups.map((group, index) => (
				<OrdersGroup
					// biome-ignore lint/suspicious/noArrayIndexKey: static list from the catalog
					key={index}
					label={group.label}
					note={group.note}
					orders={all.filter((order) => order.group === index)}
					suggestedRanks={suggestedRanks}
					// Figma S08e v3 label: "Groups with suggested orders open by
					// default". With no suggestions in the topic, open the first group.
					defaultOpen={
						topic.groups.length === 1 ||
						(anySuggested
							? all.some(
									(order) =>
										order.group === index && suggestedRanks.has(order.id),
								)
							: index === 0)
					}
					showErrors={showErrors}
				/>
			))}
		</div>
	);
}
