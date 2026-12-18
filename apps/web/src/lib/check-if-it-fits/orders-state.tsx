"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { type EntryValues, orderDef } from "./orders-catalog";

export type OrdersStatus = "not-started" | "in-progress" | "done";

/**
 * Every pickable order under "Bank accounts" (the only topic fully specified
 * in the Figma file — see S08e/S08h/S08k/S08l/S08m). Grouped the same way as
 * the Figma source: group 1 "Set up the patient's new account", group 2
 * "Take money out of an existing account", group 3 "Close or change an
 * existing account".
 */
export type BankAccountsOrderId =
	| "open-new-account"
	| "put-money-into-new-account"
	| "set-up-giro"
	| "take-out-one-off-amount"
	| "take-out-monthly-amount"
	| "close-and-move-to-new"
	| "close-and-move-to-another"
	| "fixed-deposit"
	| "stop-giro";

export const BANK_ACCOUNTS_ORDER_IDS: BankAccountsOrderId[] = [
	"open-new-account",
	"put-money-into-new-account",
	// Not on the iFAMS form, so it ticks nothing there (see handoff doc).
	"set-up-giro",
	"take-out-one-off-amount",
	"take-out-monthly-amount",
	"close-and-move-to-new",
	"close-and-move-to-another",
	"fixed-deposit",
	"stop-giro",
];

/** One repeatable "Account N" sub-form under the "Close an old account and move the money to the new one" order (S08k/S08l/S08m). */
export type RepeatAccount = {
	id: string;
	bank: string;
	/** Typed bank name when "Others" is picked. */
	bankOther: string;
	accountNumber: string;
	/** Patient's share, as a string so an empty field doesn't coerce to 0. */
	share: string;
	reason: string;
	othersConsent: boolean;
};

export function emptyRepeatAccount(): RepeatAccount {
	return {
		id: `account-${Math.random().toString(36).slice(2)}`,
		bank: "",
		bankOther: "",
		accountNumber: "",
		share: "100",
		reason: "",
		othersConsent: false,
	};
}

type OrdersContextValue = {
	status: OrdersStatus;
	markInProgress: () => void;
	markDone: () => void;

	/** S08a: whether the "I have read what a deputy must do" tile is ticked. */
	dutiesAcknowledged: boolean;
	setDutiesAcknowledged: (value: boolean) => void;

	/** Every ticked order, across all topics (ids from orders-catalog). */
	pickedOrders: Set<string>;
	toggleOrder: (id: string, checked: boolean) => void;
	/** Just the ticked Bank accounts orders. Older screens (preview, Part 5, iFAMS) read this. */
	bankAccountsOrders: Set<BankAccountsOrderId>;
	toggleBankAccountsOrder: (id: BankAccountsOrderId, checked: boolean) => void;

	/** Filled-in details for each ticked order ("Account 1", "Policy 2", ...). */
	entries: Record<string, EntryValues[]>;
	updateEntry: (
		orderId: string,
		index: number,
		value: Partial<EntryValues>,
	) => void;
	addEntry: (orderId: string) => void;
	removeEntry: (orderId: string, index: number) => void;

	/** "Why do you need these orders?" answer, one per topic. */
	whyByTopic: Record<string, string>;
	setWhy: (topic: string, value: string) => void;

	/** Repeat-account rows for "Close an old account and move the money to the new one". */
	repeatAccounts: RepeatAccount[];
	addRepeatAccount: () => void;
	updateRepeatAccount: (id: string, value: Partial<RepeatAccount>) => void;
	removeRepeatAccount: (id: string) => void;

	/** Which order's "See court wording" drawer is open, if any. */
	courtWordingOrderId: string | null;
	setCourtWordingOrderId: (id: string | null) => void;

	/** Whether "Review my selection" / "Continue" has been clicked at least once, to gate the 0-orders-picked error. */
	hasReviewedSelection: boolean;
	markReviewedSelection: () => void;
};

const OrdersContext = createContext<OrdersContextValue | undefined>(undefined);

export function OrdersProvider({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<OrdersStatus>("not-started");
	const [dutiesAcknowledged, setDutiesAcknowledged] = useState(false);
	const [pickedOrders, setPickedOrders] = useState<Set<string>>(new Set());
	const [entries, setEntries] = useState<Record<string, EntryValues[]>>({});
	const [whyByTopic, setWhyByTopic] = useState<Record<string, string>>({});
	const [repeatAccounts, setRepeatAccounts] = useState<RepeatAccount[]>([
		emptyRepeatAccount(),
	]);
	const [courtWordingOrderId, setCourtWordingOrderId] = useState<string | null>(
		null,
	);
	const [hasReviewedSelection, setHasReviewedSelection] = useState(false);

	const markInProgress = useCallback(() => {
		setStatus((previous) => (previous === "done" ? previous : "in-progress"));
	}, []);
	const markDone = useCallback(() => setStatus("done"), []);

	const toggleOrder = useCallback((id: string, checked: boolean) => {
		setPickedOrders((previous) => {
			const next = new Set(previous);
			if (checked) {
				next.add(id);
			} else {
				next.delete(id);
			}
			return next;
		});
		if (checked) {
			// Start with one empty entry for orders that ask for details.
			const def = orderDef(id);
			if (def.rows) {
				setEntries((previous) =>
					previous[id]?.length ? previous : { ...previous, [id]: [{}] },
				);
			}
		}
	}, []);

	const bankAccountsOrders = useMemo(() => {
		const ids = new Set<BankAccountsOrderId>();
		for (const id of BANK_ACCOUNTS_ORDER_IDS) {
			if (pickedOrders.has(id)) ids.add(id);
		}
		return ids;
	}, [pickedOrders]);
	const toggleBankAccountsOrder = toggleOrder as (
		id: BankAccountsOrderId,
		checked: boolean,
	) => void;

	const updateEntry = useCallback(
		(orderId: string, index: number, value: Partial<EntryValues>) => {
			setEntries((previous) => {
				const list = [...(previous[orderId] ?? [])];
				list[index] = { ...(list[index] ?? {}), ...value } as EntryValues;
				return { ...previous, [orderId]: list };
			});
		},
		[],
	);
	const addEntry = useCallback((orderId: string) => {
		setEntries((previous) => ({
			...previous,
			[orderId]: [...(previous[orderId] ?? []), {}],
		}));
	}, []);
	const removeEntry = useCallback((orderId: string, index: number) => {
		setEntries((previous) => ({
			...previous,
			[orderId]: (previous[orderId] ?? []).filter((_, i) => i !== index),
		}));
	}, []);
	const setWhy = useCallback((topic: string, value: string) => {
		setWhyByTopic((previous) => ({ ...previous, [topic]: value }));
	}, []);

	const addRepeatAccount = useCallback(() => {
		setRepeatAccounts((previous) => [...previous, emptyRepeatAccount()]);
	}, []);
	const updateRepeatAccount = useCallback(
		(id: string, value: Partial<RepeatAccount>) => {
			setRepeatAccounts((previous) =>
				previous.map((account) =>
					account.id === id ? { ...account, ...value } : account,
				),
			);
		},
		[],
	);
	const removeRepeatAccount = useCallback((id: string) => {
		setRepeatAccounts((previous) =>
			previous.filter((account) => account.id !== id),
		);
	}, []);

	const markReviewedSelection = useCallback(
		() => setHasReviewedSelection(true),
		[],
	);

	const contextValue = useMemo<OrdersContextValue>(
		() => ({
			status,
			markInProgress,
			markDone,
			dutiesAcknowledged,
			setDutiesAcknowledged,
			pickedOrders,
			toggleOrder,
			bankAccountsOrders,
			toggleBankAccountsOrder,
			entries,
			updateEntry,
			addEntry,
			removeEntry,
			whyByTopic,
			setWhy,
			repeatAccounts,
			addRepeatAccount,
			updateRepeatAccount,
			removeRepeatAccount,
			courtWordingOrderId,
			setCourtWordingOrderId,
			hasReviewedSelection,
			markReviewedSelection,
		}),
		[
			status,
			markInProgress,
			markDone,
			dutiesAcknowledged,
			pickedOrders,
			toggleOrder,
			bankAccountsOrders,
			toggleBankAccountsOrder,
			entries,
			updateEntry,
			addEntry,
			removeEntry,
			whyByTopic,
			setWhy,
			repeatAccounts,
			addRepeatAccount,
			updateRepeatAccount,
			removeRepeatAccount,
			courtWordingOrderId,
			hasReviewedSelection,
			markReviewedSelection,
		],
	);

	return (
		<OrdersContext.Provider value={contextValue}>
			{children}
		</OrdersContext.Provider>
	);
}

export function useOrders(): OrdersContextValue {
	const contextValue = useContext(OrdersContext);
	if (contextValue === undefined) {
		throw new Error("useOrders must be used within an OrdersProvider");
	}
	return contextValue;
}
