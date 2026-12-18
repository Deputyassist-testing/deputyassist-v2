import {
	bankLabel,
	type EntryValues,
	formatMoney,
	INSURER_OPTIONS,
	type OrderDef,
	type OrderField,
} from "./orders-catalog";

/**
 * The applicant's answers for one ticked order, as label / value rows for
 * the "DA · Answers panel" (Figma 4910:46526, 8 Dec 2026). One panel per
 * entry (e.g. "Account 1", "Account 2").
 */
export type AnswerRow = { label: string; value: string };
export type AnswerPanelData = { heading?: string; rows: AnswerRow[] };

/** The fields of a "close and move to the new account" account. */
export type AccountAnswer = {
	bank: string;
	bankOther: string;
	accountNumber: string;
	share: string;
};

function fieldValue(field: OrderField, values: EntryValues): string {
	const raw = (values[field.key] ?? "").trim();
	if (raw === "") return "";
	switch (field.kind) {
		case "bank":
			return bankLabel(raw, values[`${field.key}Other`] ?? "");
		case "insurer":
			return (
				INSURER_OPTIONS.find((option) => option.value === raw)?.label ?? raw
			);
		case "money":
			return formatMoney(raw);
		case "percent":
			return `${raw}%`;
		default:
			return raw;
	}
}

/** Is this account filled in enough to show? */
export function accountIsComplete(account: AccountAnswer): boolean {
	return (
		bankLabel(account.bank, account.bankOther).trim() !== "" &&
		account.accountNumber.trim() !== ""
	);
}

/**
 * Panels for the "Close an old account and move the money to the new one"
 * accounts. `withShare` adds the "Patient's share" row (S08g and the S08e
 * "Orders you ticked" list); A5 shows bank and account number only.
 */
export function accountPanels(
	accounts: AccountAnswer[],
	{ withShare }: { withShare: boolean },
): AnswerPanelData[] {
	return accounts
		.map((account, index) => ({ account, index }))
		.filter(({ account }) => accountIsComplete(account))
		.map(({ account, index }) => ({
			heading: `Account ${index + 1}`,
			rows: [
				{ label: "Bank", value: bankLabel(account.bank, account.bankOther) },
				{ label: "Account number", value: account.accountNumber.trim() },
				...(withShare
					? [
							{
								label: "Patient’s share",
								value: `${account.share.trim() || "100"}%`,
							},
						]
					: []),
			],
		}));
}

/**
 * Panels for an order with typed details (bank, amount, policy and so on),
 * built from its field labels. Empty entries are skipped. Repeatable orders
 * get a heading per entry ("Policy 1"); others get one panel, no heading.
 */
export function entryPanels(
	def: OrderDef,
	entries: EntryValues[] | undefined,
): AnswerPanelData[] {
	if (!def.rows || !entries) return [];
	// GUESS — Figma only draws panels for the bank accounts. A second headed
	// row (e.g. "Account to move the money to") gets "To …" labels so the two
	// banks can be told apart.
	let headedRows = 0;
	const fields = def.rows.flatMap((row) => {
		if (row.heading) headedRows += 1;
		if (!row.heading || headedRows === 1) return row.fields;
		return row.fields.map((field) => ({
			...field,
			label: `To ${field.label.charAt(0).toLowerCase()}${field.label.slice(1)}`,
		}));
	});
	return entries
		.map((values, index) => ({ values, index }))
		.map(({ values, index }) => ({
			heading: def.repeat ? `${def.repeat} ${index + 1}` : undefined,
			rows: fields
				.map((field) => ({
					label: field.label,
					value: fieldValue(field, values),
				}))
				.filter((row) => row.value !== ""),
		}))
		.filter((panel) => panel.rows.length > 0);
}
