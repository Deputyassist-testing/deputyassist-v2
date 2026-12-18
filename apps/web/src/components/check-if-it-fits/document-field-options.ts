import type { DocumentKey } from "../../lib/check-if-it-fits/documents-state";
import type { SuccessorDocument } from "../../lib/check-if-it-fits/successor-deputies";

/** Static copy for each document row, shared by the Documents overview and the per-document "Add a file" card. */
export type DocumentDefinition = {
	key: DocumentKey;
	title: string;
	helperText: string;
	/** Section heading this document appears under on the overview (S09a/S09b). */
	section: "ADD NOW IF YOU HAVE IT" | "START NOW, ADD LATER";
	/** Whether a "How to get it" link appears next to this row (S09a shows it for the 2 "start now" documents). */
	hasHowToGetItLink: boolean;
};

export const DOCUMENT_DEFINITIONS: DocumentDefinition[] = [
	{
		key: "nric",
		title: "The patient’s NRIC",
		helperText: "A scan or photo of the front and back.",
		section: "ADD NOW IF YOU HAVE IT",
		hasHowToGetItLink: false,
	},
	{
		key: "birth-certificate",
		title: "Your birth certificate",
		helperText: "Shows how you are related to the patient.",
		section: "ADD NOW IF YOU HAVE IT",
		hasHowToGetItLink: false,
	},
	{
		key: "other-deputy-birth-certificate",
		title: "The other deputy’s birth certificate",
		helperText: "Shows how the other deputy is related to the patient.",
		section: "ADD NOW IF YOU HAVE IT",
		hasHowToGetItLink: false,
	},
	{
		key: "cpf-statement",
		title: "The patient’s CPF statement",
		helperText: "From CPF Board.",
		section: "START NOW, ADD LATER",
		hasHowToGetItLink: true,
	},
];

/**
 * The bank statement row is shown once on the overview (with a 2-account
 * progress badge) even though it tracks 2 separate underlying document
 * slots — see countDocumentsAdded() in documents-state.tsx.
 */
export const BANK_STATEMENT_TITLE =
	"Bank statement for each of the patient’s accounts";
const ORDER_COUNT_WORDS = [
	"",
	"one",
	"two",
	"three",
	"four",
	"five",
	"six",
	"seven",
	"eight",
	"nine",
	"ten",
];
/**
 * "Also used for your three orders." Figma shows three; the number now follows
 * the orders the user picked that need a statement (see
 * bank-statements-needed.ts).
 */
export function bankStatementHelperText(ordersUsing: number): string {
	if (ordersUsing <= 1) return "Also used for your order.";
	return `Also used for your ${ORDER_COUNT_WORDS[ordersUsing] ?? ordersUsing} orders.`;
}

/**
 * Copy for the "Add a file" card (S09c) that swaps in when a document's
 * "Add file"/"Replace" button is clicked. Figma only mocked this card up in
 * full for the birth certificate instance (node 3163:17044 and siblings) —
 * its title/chat message are taken verbatim from there. The other documents
 * reuse the same card shape, so their title/chat message below follow the
 * same "Add <document>" pattern.
 */
// PLACEHOLDER — confirm against Figma: no dedicated "Add a file" screen
// exists for nric / other-deputy-birth-certificate / bank-statement-* /
// cpf-statement specifically — logged in docs/specs/missing-aria-labels.md.
export type AddFileCopy = {
	title: string;
	chatMessage: string;
	/** Used in the "Add … before you save." error. */
	documentNoun: string;
};

export function getAddFileCopy(
	key: DocumentKey,
	successorDocuments: SuccessorDocument[] = [],
): AddFileCopy {
	const successor = successorDocuments.find((row) => row.key === key);
	if (successor) {
		return {
			title: `Add ${successor.title}`,
			documentNoun: successor.title,
			chatMessage: `Add ${successor.title}. A scan or photo is accepted.`,
		};
	}
	switch (key) {
		case "nric":
			return {
				title: "Add the patient’s NRIC",
				documentNoun: "the patient’s NRIC",
				chatMessage: "Add the patient’s NRIC. A scan or photo is accepted.",
			};
		case "birth-certificate":
			return {
				title: "Add your birth certificate",
				documentNoun: "your birth certificate",
				chatMessage: "Add your birth certificate. A scan or photo is accepted.",
			};
		case "other-deputy-birth-certificate":
			return {
				title: "Add the other deputy’s birth certificate",
				documentNoun: "the other deputy’s birth certificate",
				chatMessage:
					"Add the other deputy’s birth certificate. A scan or photo is accepted.",
			};
		case "bank-statement-1":
		case "bank-statement-2":
			return {
				title: "Add a bank statement",
				documentNoun: "a bank statement",
				chatMessage: "Add a bank statement. A scan or photo is accepted.",
			};
		case "cpf-statement":
			return {
				title: "Add the patient’s CPF statement",
				documentNoun: "the patient’s CPF statement",
				chatMessage:
					"Add the patient’s CPF statement. A scan or photo is accepted.",
			};
		default:
			return {
				title: "Add a file",
				documentNoun: "a file",
				chatMessage: "Add a file.",
			};
	}
}

/**
 * "How to get it" help replies on the bank and CPF rows (Figma
 * "S09a · State · How to get it · Bank statement" 4097:32142 and
 * "· CPF statement" 4097:32430). Figma notes the copy is still to be
 * checked against bank and CPF guidance (designer-to-dev-handoff.md).
 */
export type HowToGetItKey = "bank" | "cpf";

export const HOW_TO_GET_IT: Record<
	HowToGetItKey,
	{
		userMessage: string;
		reply: string;
		heading: string;
		steps: Array<{ title: string; body: string }>;
	}
> = {
	bank: {
		userMessage: "How to get the bank statement",
		reply:
			"Here is how to get the bank statement. You can come back to this any time.",
		heading: "HOW TO GET IT · BANK STATEMENT",
		steps: [
			{
				title: "Ask the bank",
				body: "Ask for the latest statement for each of the patient’s accounts. You can ask at a branch or call the bank.",
			},
			{
				title: "Add it here",
				body: "Take a scan or photo. Then select Add file on the Bank statement row.",
			},
			{
				title: "Cannot get it yet?",
				body: "You can continue without it. You can send it to the court later.",
			},
		],
	},
	cpf: {
		userMessage: "How to get the CPF statement",
		reply:
			"Here is how to get the CPF statement. You can come back to this any time.",
		heading: "HOW TO GET IT · CPF STATEMENT",
		steps: [
			{
				title: "Ask CPF Board",
				body: "Ask CPF Board for the patient’s latest CPF statement.",
			},
			{
				title: "Add it here",
				body: "Take a scan or photo. Then select Add file on the CPF statement row.",
			},
			{
				title: "Cannot get it yet?",
				body: "You can continue without it. You can send it to the court later.",
			},
		],
	},
};
