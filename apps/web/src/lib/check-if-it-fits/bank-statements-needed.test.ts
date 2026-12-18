import { describe, expect, it } from "vitest";
import {
	bankStatementsNeeded,
	isBankStatementNeeded,
} from "./bank-statements-needed";
import { emptyRepeatAccount } from "./orders-state";

const none = new Set<string>();

describe("bankStatementsNeeded", () => {
	it("needs none when no bank orders are picked", () => {
		const result = bankStatementsNeeded(none, {}, [emptyRepeatAccount()]);
		expect(result).toEqual({ accounts: 0, slots: 0, ordersUsing: 0 });
	});

	it("needs none for orders that only use the new account", () => {
		const picked = new Set([
			"open-new-account",
			"put-money-into-new-account",
			"set-up-giro",
		]);
		expect(bankStatementsNeeded(picked, {}, []).slots).toBe(0);
	});

	it("needs one statement per distinct existing account", () => {
		const picked = new Set(["take-out-one-off-amount", "fixed-deposit"]);
		const entries = {
			"take-out-one-off-amount": [{ bank: "dbs", accountNumber: "123 456" }],
			"fixed-deposit": [{ bank: "dbs", accountNumber: "123456" }],
		};
		const result = bankStatementsNeeded(picked, entries, []);
		expect(result.accounts).toBe(1);
		expect(result.slots).toBe(1);
		expect(result.ordersUsing).toBe(2);
	});

	it("caps the slots at 2", () => {
		const picked = new Set(["stop-giro"]);
		const entries = {
			"stop-giro": [
				{ bank: "dbs", accountNumber: "1" },
				{ bank: "ocbc", accountNumber: "2" },
				{ bank: "uob", accountNumber: "3" },
			],
		};
		const result = bankStatementsNeeded(picked, entries, []);
		expect(result.accounts).toBe(3);
		expect(result.slots).toBe(2);
	});

	it("reads the accounts of the close-and-move order from repeatAccounts", () => {
		const account = {
			...emptyRepeatAccount(),
			bank: "dbs",
			accountNumber: "999",
		};
		const result = bankStatementsNeeded(
			new Set(["close-and-move-to-new"]),
			{},
			[account],
		);
		expect(result.slots).toBe(1);
	});
});

describe("isBankStatementNeeded", () => {
	it("shows the slots the orders need and always the other documents", () => {
		expect(isBankStatementNeeded("bank-statement-1", 0)).toBe(false);
		expect(isBankStatementNeeded("bank-statement-1", 1)).toBe(true);
		expect(isBankStatementNeeded("bank-statement-2", 1)).toBe(false);
		expect(isBankStatementNeeded("bank-statement-2", 2)).toBe(true);
		expect(isBankStatementNeeded("nric", 0)).toBe(true);
	});
});
