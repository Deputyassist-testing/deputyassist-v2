import { ORDERS, orderDef as orderMeta, TOPICS } from "./orders-catalog";
import type { BankAccountsOrderId } from "./orders-state";

/**
 * Pure rules for the "fill in the form" screens (steps 3 and 4). Kept free of
 * React so they can be unit-tested and handed to the dev as-is.
 */

/** Longest answer iFAMS accepts per Part 5 question.
 * PLACEHOLDER — confirm against Figma: Figma shows a "too long" state but does
 * not say the limit. 500 is a guess; see designer-to-dev-handoff.md. */
export const ANSWER_CHARACTER_LIMIT = 500;

/**
 * Shown when nobody has picked orders yet (for example a page is opened
 * directly), so the screens are never empty. PLACEHOLDER — see handoff doc.
 */
export const DEMO_PART5_ORDERS: BankAccountsOrderId[] = [
	"open-new-account",
	"put-money-into-new-account",
	"close-and-move-to-new",
];

/**
 * The medical report as the preview screens show it. The real filed date comes
 * from the doctor's filing; until then the prototype uses the Figma sample.
 * PLACEHOLDER — confirm against Figma.
 */
export const SAMPLE_MEDICAL_REPORT = {
	reference: "MR 123/2026",
	doctor: "Dr Lim Wei Ming",
	filedOn: { day: 20, month: 10, year: 2026 },
};

const LONG_MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

const MONTH_NAMES = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
];

/** The report lasts 6 months from the day it was filed: 20 Oct 2026 → 20 Apr 2027. */
export function medicalReportDates(filed = SAMPLE_MEDICAL_REPORT.filedOn): {
	filedText: string;
	endText: string;
	/** Same dates with the month written in full, as Part 6 shows them. */
	filedLongText: string;
	endLongText: string;
	filedSlash: string;
} {
	const end = new Date(Date.UTC(filed.year, filed.month - 1 + 6, filed.day));
	// 31 Aug + 6 months must not roll into the next month's start.
	if (end.getUTCDate() !== filed.day) end.setUTCDate(0);
	const text = (d: { day: number; month: number; year: number }) =>
		`${d.day} ${MONTH_NAMES[d.month - 1]} ${d.year}`;
	const longText = (d: { day: number; month: number; year: number }) =>
		`${d.day} ${LONG_MONTH_NAMES[d.month - 1]} ${d.year}`;
	const endDate = {
		day: end.getUTCDate(),
		month: end.getUTCMonth() + 1,
		year: end.getUTCFullYear(),
	};
	return {
		filedText: text(filed),
		endText: text(endDate),
		filedLongText: longText(filed),
		endLongText: longText(endDate),
		filedSlash: `${String(filed.day).padStart(2, "0")}/${String(filed.month).padStart(2, "0")}/${filed.year}`,
	};
}

export function isAnswerTooLong(text: string): boolean {
	return text.length > ANSWER_CHARACTER_LIMIT;
}

/** "S1234123A" → "S****123A" (first letter, four stars, last four characters). */
export function maskNric(nric: string): string {
	const value = nric.trim().toUpperCase();
	if (value.length < 6) {
		return value;
	}
	return `${value[0]}****${value.slice(-4)}`;
}

/**
 * PLACEHOLDER — confirm against Figma: Part 5 question 1 starts with the
 * applicant's own words from the start of the chat (Austin's comment on
 * A3d-v4). The prototype does not collect that free text yet, so this is the
 * Figma sample. See the handoff doc.
 */
export const PART5_REASON_PREFILL =
	"They have dementia. They cannot manage their money or pay their bills any more. I am their child and I look after them.";

/**
 * The court's 4 "Necessity for this application" questions (Judiciary,
 * 30 Nov 2026). Asked in Part 5, all required before submit. Court wording
 * is kept word for word. "reason" keeps its old id so question 1 still gets
 * the prefill from the start of the chat.
 */
export const NECESSITY_QUESTIONS = [
	{ id: "reason", title: "Why you need to take out this application?" },
	{
		id: "powers",
		title:
			"Why you are asking for the powers you selected in the “Orders” section earlier?",
		hint: "You told us why you need each order in step 2. You can see those answers below.",
	},
	{
		id: "intend",
		title:
			"What you intend to do if the Court grants you the powers you have asked for?",
	},
	{
		id: "best-interests",
		title:
			"How your intended course of action is in the patient’s best interests?",
	},
] as const;

export type NecessityQuestionId = (typeof NECESSITY_QUESTIONS)[number]["id"];

/**
 * P1-07 (FB-077), 9 Dec 2026: Deputyship helper asks the court's Q2 ("powers")
 * and Q3 ("intend") as one question, and puts the one answer in both iFAMS
 * fields (Figma A3d-v4 4854:99914; rule (6) in the Part 5 mapping table).
 * So Part 5 asks 3 questions; iFAMS and the A5 preview still show 4.
 * Judiciary to confirm: same answer in both fields, or "See above" in Q3.
 */
export const PART5_ASKED_QUESTIONS: ReadonlyArray<{
	id: Exclude<NecessityQuestionId, "intend">;
	title: string;
	hint?: string;
}> = [
	NECESSITY_QUESTIONS[0],
	{
		id: "powers",
		title:
			"Why you are asking for the powers you selected in the “Orders” section earlier, and what you intend to do if the Court grants them?",
		hint: "On iFAMS, the court asks this as 2 questions. We put your answer in both. You told us why you need each order in step 2. You can see those answers below.",
	},
	NECESSITY_QUESTIONS[3],
];

/** Note under question 3 on the A5 preview (Figma 4854:97526). */
export const MERGED_QUESTION_NOTE =
	"Same answer as question 2. In Deputyship helper, you answer these 2 questions as one.";

/**
 * The 4 necessity answers for iFAMS, with question 1 falling back to the
 * prefill. "intend" repeats the merged "powers" answer (P1-07).
 */
export function necessityAnswers(
	answers: Partial<Record<string, string>>,
): Record<NecessityQuestionId, string> {
	return {
		reason: answers.reason ?? PART5_REASON_PREFILL,
		powers: answers.powers ?? "",
		intend: answers.powers ?? "",
		"best-interests": answers["best-interests"] ?? "",
	};
}

export type Part5Question = {
	id:
		| NecessityQuestionId
		| "expenses"
		| "money-in"
		| "close-account"
		| "stop-giro";
	/** Question text without its number. */
	title: string;
	/** "For all 3 orders you picked" / "For: Open a new bank account…" */
	forLabel: string;
	/** Short instruction under the question, e.g. "Write 1 to 3 short sentences." */
	intro: string;
	/** "You can write about:" bullets. Empty for the quick-pick question. */
	points: string[];
	/** Lead-in before the bullets. Defaults to "You can write about:". */
	pointsLead?: string;
	placeholder: string;
	/** Tap-to-add costs (question 2 only). */
	quickOptions?: string[];
	orderIds: BankAccountsOrderId[];
};

const CLOSE_ORDER_IDS: BankAccountsOrderId[] = [
	"close-and-move-to-new",
	"close-and-move-to-another",
];
const TAKE_OUT_OR_PLACE_IDS: BankAccountsOrderId[] = [
	"take-out-one-off-amount",
	"take-out-monthly-amount",
	"fixed-deposit",
];

function forOrdersLabel(ids: BankAccountsOrderId[]): string {
	return `For: ${ids.map((id) => orderMeta(id).title).join(", ")}`;
}

/**
 * Part 5 questions, picked from the orders the user chose.
 * Question 1 is always asked. The rest only appear when a matching bank
 * account order was chosen. Orders from other topics (home, CPF…) are not
 * built yet, so they add no question.
 */
export function buildPart5Questions(
	picked: BankAccountsOrderId[],
	totalOrderCount: number = picked.length,
): Part5Question[] {
	const has = (ids: BankAccountsOrderId[]) =>
		ids.filter((id) => picked.includes(id));

	const questions: Part5Question[] = [
		{
			id: "reason",
			title: "Why does the patient need a deputy?",
			forLabel:
				totalOrderCount === 0
					? "For the orders you pick"
					: totalOrderCount === 1
						? "For the order you picked"
						: `For all ${totalOrderCount} orders you picked`,
			intro: "Add or change anything. Keep it to two to four short sentences.",
			pointsLead: "You can include:",
			points: [
				"Their condition",
				"What they can no longer do or decide",
				"How you are related and how you help them",
			],
			placeholder:
				"For example: They have dementia. They cannot manage their money or pay their bills any more. I am their child and I look after them.",
			orderIds: [...picked],
		},
	];

	const openNew = has(["open-new-account"]);
	if (openNew.length > 0) {
		questions.push({
			id: "expenses",
			title: "What bills or costs need to be paid from the patient's money?",
			forLabel: forOrdersLabel(openNew),
			intro: "Pick the costs that apply, or write your own.",
			points: ["What the bills or costs are", "How often you pay them"],
			placeholder:
				"For example: Their medical bills and day care fees every month, and their insurance every year.",
			quickOptions: [
				"Nursing home fees",
				"Medical bills",
				"Daily living costs",
				"Insurance",
			],
			orderIds: openNew,
		});
	}

	const moneyIn = has(["put-money-into-new-account"]);
	if (moneyIn.length > 0) {
		questions.push({
			id: "money-in",
			title: "Why should the patient's money go into the new account?",
			forLabel: forOrdersLabel(moneyIn),
			intro: "Write 1 to 3 short sentences.",
			points: [
				"What money they get, such as CPF payouts or a pension",
				"Why one account makes it easier to pay their bills",
			],
			placeholder:
				"For example: Their CPF payouts and pension go into the new account, so I can pay their bills from one place.",
			orderIds: moneyIn,
		});
	}

	const closeIds = has(CLOSE_ORDER_IDS);
	const takeOutIds = has(TAKE_OUT_OR_PLACE_IDS);
	if (closeIds.length > 0 || takeOutIds.length > 0) {
		const closing = closeIds.length > 0;
		questions.push({
			id: "close-account",
			title: closing
				? "Why do you need to close the old account?"
				: "Why do you need to take out or place the money?",
			forLabel: forOrdersLabel([...closeIds, ...takeOutIds]),
			intro: "Write 1 to 3 short sentences.",
			points: closing
				? [
						"Which account you will close",
						"What will happen to the money in it",
					]
				: [
						"Which account, and the amount if there is one",
						"What will happen to the money",
					],
			placeholder: closing
				? "For example: To move their savings into the new account, so I can pay their bills from one account."
				: "For example: I need to take out $2,000 a month from their savings to pay for their care.",
			orderIds: [...closeIds, ...takeOutIds],
		});
	}

	const giro = has(["stop-giro"]);
	if (giro.length > 0) {
		// PLACEHOLDER — confirm against Figma: no Figma frame for this question.
		questions.push({
			id: "stop-giro",
			title: "Why do you need to stop these automatic payments?",
			forLabel: forOrdersLabel(giro),
			intro: "Write 1 to 3 short sentences.",
			points: ["Which payments you will stop", "Why they are no longer needed"],
			placeholder:
				"For example: The gym membership is no longer used, and I will pay the other bills myself.",
			orderIds: giro,
		});
	}

	return questions;
}

/**
 * One line in Part 5 and the preview: a question plus the answer the user gave.
 * "reason" is the one question asked in Part 5. The rest are the "Why do you
 * need these orders?" answers from step 2, one per topic that has a ticked order.
 */
export type Part5Item = {
	id: string;
	title: string;
	answer: string;
	/** "For: Open a new bank account…". Only on the step 2 answers. */
	forLabel?: string;
	/** Step 2 topic slug, so Edit can send the user back to that topic. */
	topic?: string;
};

export const REASON_QUESTION_TITLE: string = NECESSITY_QUESTIONS[0].title;

/** Sample answers shown when nothing was picked in step 2 (a page opened directly). PLACEHOLDER — see handoff doc. */
const DEMO_ORDER_ANSWERS: Record<string, string> = {
	expenses:
		"Their medical bills and day care fees every month, and their insurance every year.",
	"money-in":
		"Their CPF payouts and pension go into the new account, so I can pay their bills from one place.",
	"close-account":
		"To move their savings into the new account, so I can pay their bills from one account.",
};

/**
 * The step 2 answers, one per topic that has a ticked order, in topic order.
 * With nothing ticked (for example after a page reload clears the orders) it
 * returns the three demo answers so the screens are never empty.
 */
export function buildOrderAnswerItems(
	pickedOrderIds: Iterable<string>,
	whyByTopic: Record<string, string>,
): Part5Item[] {
	const picked = new Set(pickedOrderIds);
	const items: Part5Item[] = [];
	for (const topic of TOPICS) {
		const orders = ORDERS.filter(
			(order) => order.topic === topic.slug && picked.has(order.id),
		);
		if (orders.length === 0) continue;
		items.push({
			id: `why:${topic.slug}`,
			title: topic.why.title,
			forLabel: `For: ${orders.map((order) => order.title).join(", ")}`,
			answer: whyByTopic[topic.slug] ?? "",
			topic: topic.slug,
		});
	}
	if (items.length > 0) return items;
	return buildPart5Questions([...DEMO_PART5_ORDERS])
		.slice(1)
		.map((question) => ({
			id: `demo:${question.id}`,
			title: question.title,
			forLabel: question.forLabel,
			answer: DEMO_ORDER_ANSWERS[question.id] ?? "",
			topic: "bank-accounts",
		}));
}

/** The court's 4 necessity questions (asked in Part 5) followed by the step 2 answers. Feeds the preview and the iFAMS "information" box. */
export function buildPart5Items(
	necessity: Record<NecessityQuestionId, string>,
	pickedOrderIds: Iterable<string>,
	whyByTopic: Record<string, string>,
): Part5Item[] {
	return [
		...NECESSITY_QUESTIONS.map((question) => ({
			id: question.id,
			title: question.title,
			answer: necessity[question.id],
		})),
		...buildOrderAnswerItems(pickedOrderIds, whyByTopic),
	];
}

export function isNecessityId(id: string): id is NecessityQuestionId {
	return NECESSITY_QUESTIONS.some((question) => question.id === id);
}

/** Fixes for the "Check my spelling" panel. Rule based, so the prototype is
 * predictable. The real product would call a language service. */
const SPELLING_RULES: Array<[RegExp, string]> = [
	[
		/\b(they) has dementia since (\d+) years? ago\b/gi,
		"$1 have had dementia for $2 years",
	],
	[/\bthey has\b/gi, "they have"],
	[/\bpay bill\b/gi, "pay their bills"],
	[/\bmanage money\b/gi, "manage their money"],
	[/\banymore\b/gi, "any more"],
	[/\bthere child\b/gi, "their child"],
	[/\bi take care of them\b/gi, "I take care of them"],
	[/\band take care of them\b/gi, "and I take care of them"],
	[/\brecieve\b/gi, "receive"],
	[/\bteh\b/gi, "the"],
	[/\bdefinately\b/gi, "definitely"],
	[/\bseperate\b/gi, "separate"],
	[/\bacount\b/gi, "account"],
	[/\bmoney's\b(?= are)/gi, "money is"],
	[/\bhospitol\b/gi, "hospital"],
];

function capitaliseSentences(text: string): string {
	return text.replace(
		/(^\s*|[.!?]\s+)([a-z])/g,
		(_match, lead: string, letter: string) => lead + letter.toUpperCase(),
	);
}

export function fixSpelling(text: string): string {
	let fixed = text.replace(/[ \t]{2,}/g, " ");
	for (const [pattern, replacement] of SPELLING_RULES) {
		fixed = fixed.replace(pattern, replacement);
	}
	fixed = capitaliseSentences(fixed);
	return fixed.replace(/\bi\b(?= )/g, "I");
}
