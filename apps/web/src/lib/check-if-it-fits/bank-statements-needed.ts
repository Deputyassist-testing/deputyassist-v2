import type { DocumentKey } from "./documents-state";
import type { EntryValues } from "./orders-catalog";
import type { RepeatAccount } from "./orders-state";
import { useOrders } from "./orders-state";

/*
 * Which bank statements the user has to supply, worked out from the orders
 * they picked. A statement is needed for each existing account an order names:
 * stopping automatic payments, taking money out (one-off or monthly), closing
 * an account, a fixed deposit. Orders that only use the NEW account (open it,
 * put money in it, set up GIRO on it) name no existing account, so they need
 * no statement.
 *
 * GUESS, logged in designer-to-dev-handoff.md: which orders need a statement.
 *
 * The prototype has 2 bank statement slots (bank-statement-1 and -2), so the
 * count is capped at 2 even if more accounts are named.
 */

export const BANK_STATEMENT_SLOT_COUNT = 2;

/** Orders whose rows name an existing account (bank + account number). */
const ORDERS_WITH_ACCOUNT_ROWS = [
	"stop-giro",
	"take-out-one-off-amount",
	"take-out-monthly-amount",
	"close-and-move-to-another",
	"fixed-deposit",
];
/** This order keeps its accounts in `repeatAccounts` instead of `entries`. */
const REPEAT_ACCOUNT_ORDER = "close-and-move-to-new";

const accountKey = (bank: string, other: string, number: string) =>
	`${bank.trim().toLowerCase()}|${other.trim().toLowerCase()}|${number
		.replace(/\s+/g, "")
		.toLowerCase()}`;

export type BankStatementsNeeded = {
	/** Existing accounts named in the picked orders (same account counted once). */
	accounts: number;
	/** How many statement slots to show: 0, 1 or 2. */
	slots: number;
	/** How many picked orders use the statements ("Also used for your N orders"). */
	ordersUsing: number;
};

export function bankStatementsNeeded(
	pickedOrders: ReadonlySet<string>,
	entries: Record<string, EntryValues[]>,
	repeatAccounts: RepeatAccount[],
): BankStatementsNeeded {
	const accounts = new Set<string>();
	let ordersUsing = 0;

	for (const orderId of ORDERS_WITH_ACCOUNT_ROWS) {
		if (!pickedOrders.has(orderId)) continue;
		ordersUsing += 1;
		(entries[orderId] ?? [{}]).forEach((entry, index) => {
			const key = accountKey(
				entry.bank ?? "",
				entry.bankOther ?? "",
				entry.accountNumber ?? "",
			);
			// A row still empty counts as its own account, so it is not hidden
			// while the user is filling it in.
			accounts.add(key === "||" ? `blank-${orderId}-${index}` : key);
		});
	}

	if (pickedOrders.has(REPEAT_ACCOUNT_ORDER)) {
		ordersUsing += 1;
		repeatAccounts.forEach((account, index) => {
			const key = accountKey(
				account.bank,
				account.bankOther,
				account.accountNumber,
			);
			accounts.add(key === "||" ? `blank-repeat-${index}` : key);
		});
	}

	return {
		accounts: accounts.size,
		slots: Math.min(accounts.size, BANK_STATEMENT_SLOT_COUNT),
		ordersUsing,
	};
}

export function useBankStatementsNeeded(): BankStatementsNeeded {
	const { pickedOrders, entries, repeatAccounts } = useOrders();
	return bankStatementsNeeded(pickedOrders, entries, repeatAccounts);
}

/** Whether a document key is a bank statement slot the user must supply. */
export function isBankStatementNeeded(
	key: DocumentKey | string,
	slots: number,
): boolean {
	if (key === "bank-statement-1") return slots >= 1;
	if (key === "bank-statement-2") return slots >= 2;
	return true;
}
