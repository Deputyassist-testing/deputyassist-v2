import type { Task } from "./check-if-it-fits-state";

/**
 * Every order on S08b / S08e, for all 15 topics. Source: Figma section
 * "Orders · S08a to S08m" (3989:69909), screens "S08e v3 · Topic open · …"
 * and "S08e v3 · State · All orders ticked, with details · …" (27 Nov 2026).
 * Field lists come from the iFAMS sandbox, Part 1 "Application details".
 * Court wording for every order is in orders-court-wording.ts.
 */

export type FieldKind =
	| "text"
	| "bank"
	| "insurer"
	| "money"
	| "percent"
	| "textarea";

export type OrderField = {
	key: string;
	label: string;
	kind: FieldKind;
	/** Narrow fields (bank, amounts) sit side by side with the next field. */
	narrow?: boolean;
};

export type FieldRow = {
	/** Small heading above the row (e.g. "Account to close"). */
	heading?: string;
	fields: OrderField[];
};

export type EntryValues = Record<string, string>;

export type OrderDef = {
	id: string;
	topic: string;
	/** Index into the topic's groups. */
	group: number;
	title: string;
	description: string;
	/** Line breaks ("\n") show as new lines. */
	/** Medium-weight line under the description. */
	hint?: string;
	/** Fields asked once this order is ticked. None = nothing to fill in. */
	rows?: FieldRow[];
	/** Label for each repeated entry ("Account" → "Account 1"). Set = repeatable. */
	repeat?: string;
	/** Alert shown once, after the entries (e.g. joint account note). */
	entriesNote?: string;
	/** One line per entry for the "Orders you ticked" summary. */
	summary?: (values: EntryValues) => string;
};

export type OrderGroupDef = {
	/** Numbered heading. Omit when the topic has a single group. */
	label?: string;
	/** Note shown once, after the group's orders. */
	note?: string;
};

export type TopicDef = {
	slug: string;
	label: string;
	tab: "money-and-property" | "care-and-daily-life" | "court-cases";
	/** Small heading above the topic title on its page. */
	eyebrow: string;
	groups: OrderGroupDef[];
	why: {
		title: string;
		noun: string;
		bullets: string[];
		/** Example answer, shown as hint text under the box. Different for each topic. */
		example: string;
	};
};

/* ------------------------------------------------------------------ */
/* Option lists                                                         */
/* ------------------------------------------------------------------ */

// Sample list (Figma S08e v3 "Bank dropdown open"). Check against the iFAMS
// list. "Others" is always last and opens a "Name of the bank" box.
export const BANK_OPTIONS = [
	{ value: "dbs", label: "DBS Bank" },
	{ value: "posb", label: "POSB" },
	{ value: "ocbc", label: "OCBC" },
	{ value: "uob", label: "UOB" },
	{ value: "standard-chartered", label: "Standard Chartered" },
	{ value: "others", label: "Others" },
];
export const BANK_OTHERS_VALUE = "others";

// Sample list from the Figma examples. Not the full iFAMS insurer list.
export const INSURER_OPTIONS = [
	{ value: "aia", label: "AIA" },
	{ value: "great-eastern", label: "Great Eastern" },
	{ value: "income", label: "Income Insurance" },
	{ value: "manulife", label: "Manulife" },
	{ value: "prudential", label: "Prudential" },
];

export function bankLabel(value: string, other = ""): string {
	if (value === BANK_OTHERS_VALUE) return other.trim();
	return BANK_OPTIONS.find((option) => option.value === value)?.label ?? value;
}

function insurerLabel(value: string): string {
	return (
		INSURER_OPTIONS.find((option) => option.value === value)?.label ?? value
	);
}

export function formatMoney(value: string): string {
	const numeric = Number(value.replace(/,/g, ""));
	if (!Number.isFinite(numeric) || value.trim() === "") return value.trim();
	return `$${numeric.toLocaleString("en-SG")}`;
}

/* ------------------------------------------------------------------ */
/* Field shortcuts                                                      */
/* ------------------------------------------------------------------ */

const bankField = (key = "bank"): OrderField => ({
	key,
	label: "Bank",
	kind: "bank",
	narrow: true,
});
const accountField = (key = "accountNumber"): OrderField => ({
	key,
	label: "Account number",
	kind: "text",
});
const bankRow = (
	heading?: string,
	bank = "bank",
	account = "accountNumber",
): FieldRow => ({
	heading,
	fields: [bankField(bank), accountField(account)],
});
const insurerRow = (second: OrderField): FieldRow => ({
	fields: [
		{ key: "insurer", label: "Insurer", kind: "insurer", narrow: true },
		second,
	],
});
const policyNumber: OrderField = {
	key: "policyNumber",
	label: "Policy number",
	kind: "text",
};
const addressRow = (label = "Property address"): FieldRow => ({
	fields: [{ key: "address", label, kind: "text" }],
});
const moneyRow = (key: string, label: string): FieldRow => ({
	fields: [{ key, label, kind: "money", narrow: true }],
});

const bankSummary = (v: EntryValues) =>
	`${bankLabel(v.bank ?? "", v.bankOther)}, account ${v.accountNumber ?? ""}`;
const policySummary = (v: EntryValues) =>
	`${insurerLabel(v.insurer ?? "")}, policy ${v.policyNumber ?? ""}`;

/* ------------------------------------------------------------------ */
/* Topics                                                               */
/* ------------------------------------------------------------------ */

export const TOPICS: TopicDef[] = [
	{
		slug: "bank-accounts",
		label: "Bank accounts",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [
			{
				label: "1. Set up the patient's new account",
				note: "None of these orders needs a document. Open the account only after the court gives you the Order of Court.",
			},
			{ label: "2. Take money out of an existing account" },
			{ label: "3. Close or change an existing account" },
		],
		why: {
			title: "Why do you need these bank account orders?",
			noun: "bank account",
			bullets: [
				"The patient's expenses, and how often you pay them",
				"Their bank accounts and other assets",
				"Why you need each order you ticked here",
			],
			example:
				"For example, the patient can no longer manage their money. I need to pay their medical bills and day care fees every month, and their insurance every year.",
		},
	},
	{
		slug: "home-and-property",
		label: "Home and property",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [
			{ label: "1. Rent out the patient's property" },
			{ label: "2. Look after the patient's property" },
		],
		why: {
			title: "Why do you need these home and property orders?",
			noun: "home and property",
			bullets: [
				"Who owns the property, and each owner's share",
				"Why you need to rent out, repair or renovate it",
				"How much the work will cost, and who pays",
			],
			example:
				"For example, the patient's HDB flat has been empty since they moved in with me. I plan to rent it out for about $2,500 a month to pay for their care.",
		},
	},
	{
		slug: "cpf",
		label: "CPF",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need these CPF orders?",
			noun: "CPF",
			bullets: [
				"The patient's CPF accounts and what is in them",
				"What you need to do with their CPF, and why",
			],
			example:
				"For example, the patient's hospital bills can be paid partly from their MediSave. I need to see their CPF balances and apply to use the money for their care.",
		},
	},
	{
		slug: "insurance-and-trust",
		label: "Insurance and trust",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{ label: "1. Insurance" }, { label: "2. Special Needs Trust" }],
		why: {
			title: "Why do you need these insurance and trust orders?",
			noun: "insurance and trust",
			bullets: [
				"The policies: insurer, what they cover and the premiums",
				"Why you need to buy, cancel or claim on them",
				"The SNTC trust, if any, and how much money goes into it",
			],
			example:
				"For example, the patient's yearly insurance premium of $1,200 is due in March. I also need to claim on their hospital policy for their recent stay.",
		},
	},
	{
		slug: "credit-card-shares-and-car",
		label: "Credit card, shares and motor vehicle",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need these credit card, shares and car orders?",
			noun: "credit card, shares and car",
			bullets: [
				"The patient's credit card, and any amount still owed",
				"The shares to sell: company, number of shares, price, and why",
				"The car, and the price you plan to sell it for",
			],
			example:
				"For example, the patient can no longer drive, and the motor vehicle costs money to keep. I want to sell it, and cancel their credit card so that no new charges build up.",
		},
	},
	{
		slug: "debts",
		label: "Debts",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need this debt order?",
			noun: "debt",
			bullets: [
				"The patient's money, and what they owe",
				"Who they owe, how much, and since when",
			],
			example:
				"For example, I have paid $3,000 of the patient's hospital bills since January. I need to pay myself back, and pay what they still owe the hospital.",
		},
	},
	{
		slug: "government-benefits-and-agencies",
		label: "Government benefits and agencies",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need this government agency order?",
			noun: "government benefits and agencies",
			bullets: [
				"Which agencies you need to deal with",
				"What you need to apply for, and why",
			],
			example:
				"For example, I need to apply for ComCare and the Home Caregiving Grant for the patient. The money will help pay for their daily care.",
		},
	},
	{
		slug: "tax-and-work",
		label: "Tax and work",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need this tax and work order?",
			noun: "tax and work",
			bullets: [
				"The job and its terms, such as pay and hours",
				"Why the job is in the patient's best interests",
			],
			example:
				"For example, the patient can still do simple work at a sheltered workshop. The job is three hours a day and helps them stay active.",
		},
	},
	{
		// P1-01 (FB-018), 8 Dec 2026: Figma "S08e v3 · Topic open · Information
		// about the patient" (4903:46378). A Practice Direction category, not an
		// option on the iFAMS form.
		slug: "information-about-the-patient",
		label: "Information about the patient",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			// GUESS — Figma has no "why" box frame for this topic yet. Wording
			// follows the other topics; listed in the handoff doc.
			title: "Why do you need this order on information about the patient?",
			noun: "information about the patient",
			bullets: [
				"What you do not know yet about the patient's money and property",
				"Who you need to ask, such as banks or agencies",
			],
			example:
				"For example, I need to find out what money and property the patient has, so I can plan how to look after it.",
		},
	},
	{
		// New topic, 30 Nov 2026. Not on the iFAMS form yet (Judiciary to check).
		// P1-02 (FB-017), 9 Dec 2026: moved from Care and daily life to Money and
		// property, after Information about the patient (Figma 4854:90240).
		slug: "singpass",
		label: "Singpass",
		tab: "money-and-property",
		eyebrow: "MONEY AND PROPERTY",
		groups: [{}],
		why: {
			title: "Why do you need this Singpass order?",
			noun: "Singpass",
			bullets: [
				"Which agencies you need to deal with for the patient, and why",
				"What you need to do on the patient's Singpass",
			],
			example:
				"For example, I need to use the patient's Singpass to apply for government grants for them, and to check their CPF and HDB records online.",
		},
	},
	{
		slug: "where-the-patient-lives",
		label: "Where the patient lives",
		tab: "care-and-daily-life",
		eyebrow: "CARE AND DAILY LIFE",
		groups: [{}],
		why: {
			title: "Why do you need this order on where the patient lives?",
			noun: "where the patient lives",
			bullets: [
				"Where the patient lives now, and who with",
				"Where they need to live, and why",
			],
			example:
				"For example, the patient lives alone and has fallen twice this year. I want them to move in with me so that I can look after them.",
		},
	},
	{
		slug: "care-services",
		label: "Care services",
		tab: "care-and-daily-life",
		eyebrow: "CARE AND DAILY LIFE",
		groups: [{}],
		why: {
			title: "Why do you need these care services orders?",
			noun: "care services",
			bullets: [
				"The care the patient needs now",
				"Which care services you plan to use, and why",
			],
			example:
				"For example, the patient needs help to bathe and eat, and I work in the day. I plan to send them to a day care centre on weekdays.",
		},
	},
	{
		slug: "medical-and-dental-treatment",
		label: "Medical and dental treatment",
		tab: "care-and-daily-life",
		eyebrow: "CARE AND DAILY LIFE",
		groups: [{}],
		why: {
			title: "Why do you need this medical and dental treatment order?",
			noun: "medical and dental treatment",
			bullets: [
				"The patient's health needs",
				"The check-ups or treatment they may need",
			],
			example:
				"For example, the patient needs regular check-ups and may need a tooth removed. They cannot understand the treatment well enough to agree to it.",
		},
	},
	{
		slug: "overseas-travel",
		label: "Overseas travel",
		tab: "care-and-daily-life",
		eyebrow: "CARE AND DAILY LIFE",
		groups: [{}],
		why: {
			title: "Why do you need this overseas travel order?",
			noun: "overseas travel",
			bullets: [
				"Where the patient needs to travel, and why",
				"Who will travel with them",
			],
			example:
				"For example, the patient's family lives in Kuala Lumpur. I want to take them to visit their family twice a year, and I will travel with them.",
		},
	},
	{
		slug: "court-cases",
		label: "Court cases",
		tab: "court-cases",
		eyebrow: "COURT CASES AND OTHERS",
		groups: [{}],
		why: {
			title: "Why do you need this court case order?",
			noun: "court case",
			bullets: [
				"What the court case is about",
				"Where the case is now, and what you need to do in it",
			],
			example:
				"For example, the patient was in a road accident and has a claim against the other driver. I need to act for them in this court case.",
		},
	},
	{
		slug: "something-not-listed",
		label: "Something not listed",
		tab: "court-cases",
		eyebrow: "COURT CASES AND OTHERS",
		groups: [{}],
		why: {
			title: "Why do you need this order?",
			noun: "other",
			bullets: [
				"What you need to do for the patient",
				"Why none of the listed orders covers it",
			],
			example:
				"For example, I need to end the lease on the shop unit the patient rents. None of the listed orders covers this.",
		},
	},
];

export const TABS: Array<{ name: TopicDef["tab"]; label: string }> = [
	{ name: "money-and-property", label: "Money and property" },
	{ name: "care-and-daily-life", label: "Care and daily life" },
	{ name: "court-cases", label: "Court cases" },
];

/* ------------------------------------------------------------------ */
/* Orders                                                               */
/* ------------------------------------------------------------------ */

export const ORDERS: OrderDef[] = [
	/* Bank accounts */
	{
		id: "open-new-account",
		topic: "bank-accounts",
		group: 0,
		title: "Open a new bank account for the patient",
		description:
			// P1-04 (FB-022), 8 Dec 2026: the Order of Court's 6-month rule sits
			// on its own line, same style as the description ("\n" = line break).
			"An account in the patient's name only. All money for the patient, such as CPF money or Government grants, goes into it.\nYou must open it within 6 months of getting the Order of Court.",
	},
	{
		id: "put-money-into-new-account",
		topic: "bank-accounts",
		group: 0,
		title: "Put the patient’s money into the new account",
		description: "All money the patient receives goes into the new account.",
		hint: "Pick this together with “Open a new bank account for the patient”.",
	},
	{
		// Not on the iFAMS form yet (Judiciary to check). Added 30 Nov 2026.
		id: "set-up-giro",
		topic: "bank-accounts",
		group: 0,
		title: "Set up GIRO and online banking",
		description:
			"Set up and manage GIRO and internet banking on the new account, to pay for the patient's expenses and upkeep.",
	},
	{
		id: "stop-giro",
		topic: "bank-accounts",
		group: 0,
		title: "Stop automatic payments from the patient’s account",
		description:
			"Cancel GIRO, standing instructions and other direct debits from the patient's account.",
		rows: [bankRow()],
		repeat: "Account",
		summary: bankSummary,
	},
	{
		id: "take-out-one-off-amount",
		topic: "bank-accounts",
		group: 1,
		title: "Take out a one-off amount from the patient’s account",
		description:
			"Take out up to a set amount once, to pay for the patient's expenses. The money goes into the new account.",
		rows: [bankRow(), moneyRow("amount", "Amount to take out")],
		repeat: "Account",
		entriesNote: "For a joint account, you need the other holder's agreement.",
		summary: (v) => `${formatMoney(v.amount ?? "")} from ${bankSummary(v)}`,
	},
	{
		// Back in the Deputyship helper Glossary (1r), added to Figma 1 Dec 2026.
		// Not on the mock iFAMS form, so it ticks nothing there (handoff doc).
		id: "take-out-monthly-amount",
		topic: "bank-accounts",
		group: 1,
		title: "Take out a set amount each month",
		description:
			"Take out up to a set amount each month from the patient's account, to pay for the patient's expenses.",
		rows: [bankRow(), moneyRow("amount", "Most you can take out each month")],
		repeat: "Account",
		entriesNote: "For a joint account, you need the other holder's agreement.",
		summary: (v) =>
			`Up to ${formatMoney(v.amount ?? "")} a month from ${bankSummary(v)}`,
	},
	{
		id: "close-and-move-to-new",
		topic: "bank-accounts",
		group: 2,
		title: "Close an old account and move the money to the new one",
		// P1-04, 8 Dec 2026: 6-month rule on its own line.
		description:
			"The patient's share of the money moves to the new account.\nYou must close it within 6 months of getting the Order of Court.",
		// Filled in with the RepeatAccountForm (bank, account number, share %,
		// and the under-100% reason). Its answers live in `repeatAccounts`.
	},
	{
		id: "close-and-move-to-another",
		topic: "bank-accounts",
		group: 2,
		title: "Close an account and move the money to another account",
		description:
			"The patient's share of the money moves to another account the patient already has, not the new account. The court allows this only in special cases.",
		rows: [
			bankRow("Account to close"),
			{
				fields: [
					{
						key: "share",
						label: "Patient's share",
						kind: "percent",
						narrow: true,
					},
				],
			},
			bankRow("Account to move the money to", "toBank", "toAccountNumber"),
		],
		repeat: "Account",
		summary: (v) =>
			`${bankSummary(v)}, to ${bankLabel(v.toBank ?? "", v.toBankOther)}, account ${v.toAccountNumber ?? ""}. Share ${v.share || "100"}%`,
	},
	{
		id: "fixed-deposit",
		topic: "bank-accounts",
		group: 2,
		title: "Put the patient’s money in a fixed deposit",
		description:
			"Money in the patient's account goes into a fixed deposit. When it ends, the money and interest go back to the same account.",
		rows: [bankRow()],
		repeat: "Account",
		summary: bankSummary,
	},

	/* Home and property */
	{
		id: "home-rent-hdb",
		topic: "home-and-property",
		group: 0,
		title: "Rent out the patient’s HDB flat",
		description:
			"Apply to HDB for approval to rent out the patient's flat. If others own the flat too, you need their agreement.",
		rows: [addressRow("HDB flat address")],
		summary: (v) => v.address ?? "",
	},
	{
		id: "home-rent-private",
		topic: "home-and-property",
		group: 0,
		title: "Rent out the patient’s private property",
		description:
			"Rent out the patient's property if no laws or rules stop it, and apply to the authorities if needed. If others own it too, you need their agreement.",
		rows: [addressRow()],
		repeat: "Property",
		summary: (v) => v.address ?? "",
	},
	{
		id: "home-land-records",
		topic: "home-and-property",
		group: 1,
		title: "Update land records after a co-owner dies",
		description:
			"Lodge a Notice of Death with the Singapore Land Authority (SLA) for the patient's property. Use this if a co-owner of the property has died.",
		rows: [addressRow()],
		repeat: "Property",
		summary: (v) => v.address ?? "",
	},
	{
		id: "home-title",
		topic: "home-and-property",
		group: 1,
		title: "Replace the title document for the patient’s property",
		description:
			"Apply for a new Certificate of Title for the patient's property, and sign the documents needed.",
		rows: [addressRow()],
		repeat: "Property",
		summary: (v) => v.address ?? "",
	},
	{
		id: "home-look-after",
		topic: "home-and-property",
		group: 1,
		title: "Look after the patient’s property",
		description:
			"Manage the care and upkeep of the patient's property. This does not let you sell it.",
	},
	{
		id: "home-renovate",
		topic: "home-and-property",
		group: 1,
		title: "Renovate the patient’s home",
		description:
			"Decide on upgrades or renovation of the patient's property, up to a spending limit.",
		rows: [addressRow(), moneyRow("amount", "Most you will spend")],
		summary: (v) =>
			`Up to ${formatMoney(v.amount ?? "")} for ${v.address ?? ""}`,
	},

	/* CPF */
	{
		id: "cpf-handle",
		topic: "cpf",
		group: 0,
		title: "Manage the patient’s CPF",
		description:
			"Deal with CPF Board for the patient: collect documents, get information (including nomination details), act on CPF matters and schemes, and receive CPF money. You cannot give the patient's CPF money to anyone as a gift. You can receive up to $60,000, not counting regular payouts.",
	},
	{
		id: "cpf-see",
		topic: "cpf",
		group: 0,
		title: "Get the patient’s CPF information",
		description:
			"Get information from CPF Board about the patient's CPF accounts.",
	},

	/* Insurance and trust */
	{
		id: "ins-premiums",
		topic: "insurance-and-trust",
		group: 0,
		title: "Pay the patient’s insurance premiums",
		description:
			"Use the patient's money to pay the premiums on a policy, up to a yearly limit.",
		rows: [insurerRow(policyNumber)],
		repeat: "Policy",
		summary: policySummary,
	},
	{
		id: "ins-buy-medical",
		topic: "insurance-and-trust",
		group: 0,
		title: "Buy medical or accident insurance for the patient",
		description:
			"Buy a medical or personal accident policy for the patient. You pay for it with your own money, not the patient's.",
	},
	{
		id: "ins-buy-another",
		topic: "insurance-and-trust",
		group: 0,
		title: "Buy another insurance policy for the patient",
		description:
			"Buy a named policy for the patient. The patient's money can pay the premiums and related costs.",
		rows: [
			insurerRow({
				key: "policyName",
				label: "Name of the policy",
				kind: "text",
			}),
		],
		repeat: "Policy",
		summary: (v) => `${insurerLabel(v.insurer ?? "")}, ${v.policyName ?? ""}`,
	},
	{
		id: "ins-cancel",
		topic: "insurance-and-trust",
		group: 0,
		title: "Cancel the patient’s insurance policy",
		description:
			"Cancel the patient's policy for its cash value. You can do this only if the cash value is below the amount you state.",
		rows: [
			insurerRow(policyNumber),
			moneyRow("amount", "Payout if cancelled, up to"),
		],
		repeat: "Policy",
		summary: (v) => `${policySummary(v)}, up to ${formatMoney(v.amount ?? "")}`,
	},
	{
		id: "ins-claim",
		topic: "insurance-and-trust",
		group: 0,
		title: "Claim on the patient’s insurance",
		description:
			"Claim money owed to the patient under a policy. The claim must be below the amount you state.",
		rows: [
			insurerRow(policyNumber),
			moneyRow("amount", "Amount to claim, up to"),
		],
		repeat: "Policy",
		summary: (v) => `${policySummary(v)}, up to ${formatMoney(v.amount ?? "")}`,
	},
	{
		id: "ins-dps",
		topic: "insurance-and-trust",
		group: 0,
		title: "Claim under the Dependants’ Protection Scheme",
		description:
			"Claim money owed to the patient under the Dependants' Protection Scheme (DPS).",
		rows: [
			{
				fields: [
					{ key: "policyNumber", label: "DPS policy number", kind: "text" },
				],
			},
		],
		summary: (v) => `DPS policy ${v.policyNumber ?? ""}`,
	},
	{
		id: "ins-medishield",
		topic: "insurance-and-trust",
		group: 0,
		title: "Apply for MediShield Life for the patient",
		description:
			"Make the applications the patient needs under MediShield Life.",
	},
	{
		id: "sntc-setup",
		topic: "insurance-and-trust",
		group: 1,
		title: "Set up a trust for the patient with SNTC",
		description:
			"Apply to the Special Needs Trust Company (SNTC) to set up a trust for the patient.",
	},
	{
		id: "sntc-put-money",
		topic: "insurance-and-trust",
		group: 1,
		title: "Put the patient’s money in the SNTC trust",
		description:
			"Move the patient's money into the patient's trust account with SNTC, if SNTC agrees.",
		rows: [
			{
				fields: [
					{
						key: "accountNumber",
						label: "SNTC trust account number",
						kind: "text",
					},
				],
			},
		],
		summary: (v) => `SNTC trust account ${v.accountNumber ?? ""}`,
	},

	/* Credit card, shares and car */
	{
		id: "cc-cancel",
		topic: "credit-card-shares-and-car",
		group: 0,
		title: "Cancel the patient’s credit card",
		description: "Close the patient's credit card account.",
		rows: [
			{
				fields: [
					bankField(),
					{ key: "last4", label: "Last 4 digits of the card", kind: "text" },
				],
			},
		],
		repeat: "Card",
		summary: (v) =>
			`${bankLabel(v.bank ?? "", v.bankOther)} card ending ${v.last4 ?? ""}`,
	},
	{
		id: "shares-sell",
		topic: "credit-card-shares-and-car",
		group: 0,
		title: "Sell the patient’s shares",
		description: "Sell shares held in the patient's CDP account.",
		rows: [
			{
				fields: [
					{ key: "company", label: "Company", kind: "text" },
					{
						key: "shares",
						label: "Number of shares",
						kind: "text",
						narrow: true,
					},
				],
			},
			{ fields: [{ key: "cdp", label: "CDP account number", kind: "text" }] },
		],
		summary: (v) =>
			`${v.shares ?? ""} ${v.company ?? ""} shares, CDP account ${v.cdp ?? ""}`,
	},
	{
		id: "car-sell",
		topic: "credit-card-shares-and-car",
		group: 0,
		title: "Sell the patient’s vehicle",
		description:
			"Sell the patient's car or other vehicle for no less than a minimum price.",
		rows: [
			{ fields: [{ key: "plate", label: "Vehicle number", kind: "text" }] },
		],
		repeat: "Vehicle",
		summary: (v) => v.plate ?? "",
	},

	/* Debts */
	{
		id: "debts-pay",
		topic: "debts",
		group: 0,
		title: "Pay the patient’s debts",
		description:
			"Pay money the patient owes. If you paid for the patient's expenses yourself, pick this to get paid back.",
		rows: [
			{
				fields: [
					{ key: "amount", label: "Amount owed", kind: "money", narrow: true },
					{ key: "owedTo", label: "Who it is owed to", kind: "text" },
				],
			},
		],
		repeat: "Debt",
		summary: (v) => `${formatMoney(v.amount ?? "")} to ${v.owedTo ?? ""}`,
	},

	/* Government, tax, care, travel */
	{
		id: "gov-agencies",
		topic: "government-benefits-and-agencies",
		group: 0,
		title: "Deal with government agencies for the patient",
		description:
			"With the agency's approval, apply to and deal with government agencies for the patient, as the patient could if they were able to decide. For example, GST Vouchers or AIC grants. Any money received goes into the new account.",
	},
	{
		id: "tax-work-contracts",
		topic: "tax-and-work",
		group: 0,
		title: "Sign job contracts for the patient",
		description:
			"Sign employment contracts for the patient. The terms must be fair and in the patient's best interests, and the patient's pay must go to the patient.",
	},
	{
		// P1-01, 8 Dec 2026 (Figma 4903:46378).
		id: "info-about-patient",
		topic: "information-about-the-patient",
		group: 0,
		title: "Find out about the patient’s money and property",
		description:
			"Ask banks, agencies and others for information about the patient and what they own, so you know what needs to be managed.",
	},
	{
		id: "where-lives",
		topic: "where-the-patient-lives",
		group: 0,
		title: "Decide where the patient lives",
		description:
			"Decide where and with whom the patient lives. The patient must stay in Singapore.",
	},
	{
		id: "care-services",
		topic: "care-services",
		group: 0,
		title: "Decide on the patient’s care services",
		description:
			"Choose care services for the patient, and complain about them if needed.",
	},
	{
		id: "care-day-care",
		topic: "care-services",
		group: 0,
		title: "Arrange day care for the patient",
		description: "Arrange day care services for the patient.",
	},
	{
		id: "medical-dental",
		topic: "medical-and-dental-treatment",
		group: 0,
		title: "Agree to medical and dental treatment for the patient",
		description:
			"Give consent for check-ups and treatment by doctors and dentists, on the patient's behalf.",
	},
	{
		id: "overseas-travel",
		topic: "overseas-travel",
		group: 0,
		title: "Decide on the patient’s overseas travel",
		description: "Make decisions about the patient's travel overseas.",
	},

	{
		// Not on the iFAMS form yet (Judiciary to check). Added 30 Nov 2026.
		id: "use-singpass",
		topic: "singpass",
		group: 0,
		title: "Use the patient’s Singpass",
		description:
			"With approval from the authorities, use the patient's Singpass to deal with government, statutory or welfare agencies for the patient. You must follow the rules set by Singpass.",
	},

	/* Court cases and others */
	{
		// 4a. In the Deputyship helper Glossary, added to Figma 1 Dec 2026. No court
		// wording in the glossary yet, so the row has no "See court wording".
		id: "represent-in-court",
		topic: "court-cases",
		group: 0,
		title: "Represent the patient in court",
		description: "Represent the patient in legal proceedings.",
	},
	{
		id: "court-case",
		topic: "court-cases",
		group: 0,
		title: "Handle a court case for the patient",
		description:
			"Start or take part in a court case in the patient's name or for the patient.",
		rows: [
			{
				fields: [
					{ key: "about", label: "What the court case is about", kind: "text" },
				],
			},
		],
		repeat: "Court case",
		summary: (v) => v.about ?? "",
	},
	{
		id: "other-not-listed",
		topic: "something-not-listed",
		group: 0,
		title: "Ask for something not listed",
		description:
			"Ask the court to let you do something else for the patient that is not on this list.",
		rows: [
			{
				fields: [
					{
						key: "describe",
						label: "Describe the order you need",
						kind: "textarea",
					},
				],
			},
		],
		repeat: "Order",
		summary: (v) => v.describe ?? "",
	},
];

/* ------------------------------------------------------------------ */
/* Suggested orders                                                     */
/* ------------------------------------------------------------------ */

// "Handoff · S04-3 · Options and suggested orders" (4306:36100, 26 Nov).
// Each list is in the order the suggested orders sit at the top of a group.
// Never worded as "recommended" (Judiciary). Judiciary to OK the sets.
export const SUGGESTED_BY_TASK: Record<Task, string[]> = {
	bank_bills: [
		"open-new-account",
		"put-money-into-new-account",
		"close-and-move-to-new",
		"take-out-one-off-amount",
		"stop-giro",
	],
	cpf_gov: ["cpf-handle", "cpf-see", "gov-agencies"],
	care: ["where-lives", "care-services", "medical-dental"],
	home: ["home-look-after", "home-rent-hdb", "home-rent-private", "home-title"],
	insurance: ["ins-premiums", "ins-claim", "ins-cancel"],
	shares_car: ["cc-cancel", "shares-sell", "car-sell"],
	debts: ["debts-pay"],
	work: ["tax-work-contracts"],
	overseas: ["overseas-travel"],
	court: ["court-case"],
	other: ["other-not-listed"],
};

/** Suggested order ids (with their rank, lower = nearer the top) for the answers given. */
export function suggestedRanks(tasks: Task[]): Map<string, number> {
	const ranks = new Map<string, number>();
	for (const task of tasks) {
		(SUGGESTED_BY_TASK[task] ?? []).forEach((id, index) => {
			const previous = ranks.get(id);
			if (previous === undefined || index < previous) ranks.set(id, index);
		});
	}
	return ranks;
}

/* ------------------------------------------------------------------ */
/* Lookups                                                              */
/* ------------------------------------------------------------------ */

export function orderDef(id: string): OrderDef {
	const found = ORDERS.find((order) => order.id === id);
	if (!found) throw new Error(`Unknown order id: ${id}`);
	return found;
}

export function topicDef(slug: string): TopicDef | undefined {
	return TOPICS.find((topic) => topic.slug === slug);
}

export function ordersInTopic(slug: string): OrderDef[] {
	return ORDERS.filter((order) => order.topic === slug);
}

export function nextTopic(slug: string): TopicDef | undefined {
	const index = TOPICS.findIndex((topic) => topic.slug === slug);
	return index >= 0 ? TOPICS[index + 1] : undefined;
}

export function topicOfOrder(id: string): TopicDef {
	const topic = topicDef(orderDef(id).topic);
	if (!topic) throw new Error(`Order ${id} has no topic`);
	return topic;
}

/* ------------------------------------------------------------------ */
/* Court wording                                                        */
/* ------------------------------------------------------------------ */

// Content for all 39 orders lives in orders-court-wording.ts (Figma
// "Slot content · Court wording · [order]", 30 Nov 2026).
export type { GlossaryEntry } from "./orders-court-wording";
export { COURT_WORDING, COURT_WORDING_INTRO } from "./orders-court-wording";
