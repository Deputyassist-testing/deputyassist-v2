import { type AnswerPanelData, accountPanels } from "./order-answers";
import { orderDef as orderMeta } from "./orders-catalog";
import type { BankAccountsOrderId } from "./orders-state";

/**
 * Pure rules for the "Preview your application" screen (Figma A5).
 * Kept free of React so they can be tested and handed to the dev as-is.
 */

export type PreviewRow = {
	label: string;
	value: string;
	/** Small note under the value (e.g. the merged Part 5 question). */
	note?: string;
};

/* ------------------------------------------------------------------ */
/* Relevant persons                                                     */
/* ------------------------------------------------------------------ */

export type PreviewPerson = {
	fullName: string;
	/** "Son", "Sister", "Father"… */
	relationshipLabel: string;
	alive: "yes" | "no" | "";
	canGiveConsent: "yes" | "no" | "";
	cannotGiveConsentReason: string;
	isApplicant?: boolean;
};

const SHORT_CONSENT_REASONS: Record<string, string> = {
	"cannot-make-decisions": "lacks mental capacity",
	"passed-away": "has passed away",
	"not-involved": "is not involved in the patient's care at all",
	"cannot-reach": "cannot reach them",
	"under-21": "is under 21",
	"court-rules": "consent is not needed under a practice direction",
};

/** "David Tan · gets a consent link" / "… · has passed away" / "… · cannot give consent: cannot reach them". */
export function describePreviewPerson(person: PreviewPerson): string {
	if (person.alive === "no") return `${person.fullName} · has passed away`;
	if (person.canGiveConsent === "no") {
		const reason =
			SHORT_CONSENT_REASONS[person.cannotGiveConsentReason] ?? "not given";
		return `${person.fullName} · cannot give consent: ${reason}`;
	}
	return `${person.fullName} · gets a consent link`;
}

export function relevantPersonRows(input: {
	father?: PreviewPerson;
	mother?: PreviewPerson;
	spouse?: PreviewPerson;
	children: PreviewPerson[];
	siblings: PreviewPerson[];
	otherFamily: PreviewPerson[];
	declarationsConfirmed: number;
	declarationsTotal: number;
}): PreviewRow[] {
	const named = (person: PreviewPerson | undefined) =>
		person && !person.isApplicant && person.fullName.trim() !== ""
			? person
			: undefined;
	const rows: PreviewRow[] = [];

	const parents = [named(input.father), named(input.mother)].filter(
		(p): p is PreviewPerson => p !== undefined,
	);
	if (parents.length === 2 && parents.every((p) => p.alive === "no")) {
		rows.push({ label: "Parents", value: "Both have passed away" });
	} else {
		for (const parent of parents) {
			rows.push({
				label: parent.relationshipLabel,
				value: describePreviewPerson(parent),
			});
		}
	}

	const spouse = named(input.spouse);
	if (spouse) {
		rows.push({ label: "Spouse", value: describePreviewPerson(spouse) });
	}
	for (const person of [...input.children, ...input.siblings]) {
		const listed = named(person);
		if (listed) {
			rows.push({
				label: listed.relationshipLabel,
				value: describePreviewPerson(listed),
			});
		}
	}

	const others = input.otherFamily.filter((p) => p.fullName.trim() !== "");
	rows.push({
		label: "Other relevant persons",
		value:
			others.length === 0
				? "None"
				: others
						.map((p) => `${p.fullName} · ${p.relationshipLabel.toLowerCase()}`)
						.join(", "),
	});

	rows.push({
		label: "Declarations",
		value:
			input.declarationsConfirmed === input.declarationsTotal
				? `All ${input.declarationsTotal} confirmed`
				: `${input.declarationsConfirmed} of ${input.declarationsTotal} confirmed`,
	});
	return rows;
}

/* ------------------------------------------------------------------ */
/* Orders and answers                                                   */
/* ------------------------------------------------------------------ */

export const ORDERS_GROUP_TITLE = "Bank accounts";

export type PreviewOrder = {
	title: string;
	description: string;
	/** The applicant's answers, shown in "Your answers" panels (8 Dec). */
	panels: AnswerPanelData[];
};

export function previewOrders(
	picked: BankAccountsOrderId[],
	accounts: Array<{
		bank: string;
		accountNumber: string;
		bankOther?: string;
		share?: string;
	}>,
): PreviewOrder[] {
	return picked.map((id) => {
		const meta = orderMeta(id);
		// Figma A5 (8 Dec): the account line moved out of the description into
		// an answers panel with Bank and Account number (no share).
		const panels =
			id === "close-and-move-to-new"
				? accountPanels(
						accounts.map((account) => ({
							bank: account.bank,
							bankOther: account.bankOther ?? "",
							accountNumber: account.accountNumber,
							share: account.share ?? "",
						})),
						{ withShare: false },
					)
				: [];
		return { title: meta.title, description: meta.description, panels };
	});
}

/** One of the court's 4 "Necessity for this application" rows in Part 5. */
export function previewNecessityRow(
	question: string,
	answer: string,
): PreviewRow {
	return { label: question, value: answer.trim() || "Not answered yet" };
}

/**
 * The "Why you need these orders" quote block: the step 2 answers joined into
 * one paragraph. Empty when none was answered.
 */
export function previewOrderReasons(answers: string[]): string {
	return answers
		.map((answer) => answer.trim())
		.filter((answer) => answer !== "")
		.join(" ");
}

/* ------------------------------------------------------------------ */
/* Documents                                                            */
/* ------------------------------------------------------------------ */

export type PreviewDocumentKey =
	| "birth-certificate"
	| "nric"
	| "cpf-statement"
	| "bank-statement-1"
	| "bank-statement-2";

/** Order and wording of the documents on the "Your documents" screen (and the preview). */
export const PART5_DOCUMENT_ROWS: Array<{
	key: PreviewDocumentKey;
	title: string;
	description?: string;
	/** How it reads inside "Your birth certificate, the patient’s NRIC and …". */
	inList: string;
}> = [
	{
		key: "birth-certificate",
		title: "Your birth certificate",
		description: "Shows how you are related to the patient",
		inList: "Your birth certificate",
	},
	{ key: "nric", title: "The patient’s NRIC", inList: "the patient’s NRIC" },
	{
		key: "cpf-statement",
		title: "The patient’s CPF statement",
		inList: "CPF statement",
	},
	{
		key: "bank-statement-1",
		title: "Bank statement",
		description: "For the first account",
		inList: "bank statement",
	},
	{
		key: "bank-statement-2",
		title: "Bank statement for the second account",
		inList: "bank statement",
	},
];

export type PreviewFile =
	| { kind: "combined"; name: string; detail: string }
	| { kind: "missing"; title: string };

function joinWithAnd(parts: string[]): string {
	if (parts.length <= 1) return parts.join("");
	return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** "Rachel Tan" → "Supporting-documents-Rachel-Tan.pdf". */
export function combinedFileName(applicantName: string): string {
	const slug = applicantName.trim().split(/\s+/).filter(Boolean).join("-");
	return `Supporting-documents${slug ? `-${slug}` : ""}.pdf`;
}

/**
 * Everything added is combined into one PDF (as the documents screen says);
 * each document not added yet is listed on its own.
 * PLACEHOLDER — confirm against Figma: the 3.2 MB size is the Figma sample.
 */
export function previewFiles(
	added: Record<PreviewDocumentKey, boolean>,
	applicantName: string,
	sizeLabel = "3.2 MB",
	/** Only these documents are asked for (bank statements follow the orders). Default: all. */
	needed: (key: PreviewDocumentKey) => boolean = () => true,
): PreviewFile[] {
	const rows = PART5_DOCUMENT_ROWS.filter((row) => needed(row.key));
	const present = rows.filter((row) => added[row.key]);
	const files: PreviewFile[] = [];
	if (present.length > 0) {
		const bankCount = present.filter((row) =>
			row.key.startsWith("bank-statement"),
		).length;
		const parts = present
			.filter((row) => !row.key.startsWith("bank-statement"))
			.map((row) => row.inList);
		if (bankCount > 0) {
			parts.push(
				`${bankCount} bank ${bankCount === 1 ? "statement" : "statements"}`,
			);
		}
		files.push({
			kind: "combined",
			name: combinedFileName(applicantName),
			detail: `PDF · ${sizeLabel} · ${joinWithAnd(parts)}`,
		});
	}
	for (const row of rows) {
		if (!added[row.key]) files.push({ kind: "missing", title: row.title });
	}
	return files;
}

/** "Mdm Tan Mei Ling" → "Tan Mei Ling": the preview header drops the salutation. */
export function nameWithoutSalutation(name: string): string {
	return name.replace(/^(mr|mrs|ms|mdm|miss|dr)\.?\s+/i, "").trim();
}

/* ------------------------------------------------------------------ */
/* Applicant                                                            */
/* ------------------------------------------------------------------ */

/**
 * "Child", "Parent"… from the step 1 answer.
 * PLACEHOLDER — confirm against Figma: when step 1 was skipped (a page opened
 * directly) the prototype shows the Figma sample, "Child".
 */
export function relationshipText(
	relationship: string,
	otherRelative: string,
): string {
	switch (relationship) {
		case "parent":
			return "Parent";
		case "husband-or-wife":
			return "Husband or wife";
		case "brother-or-sister":
			return "Brother or sister";
		case "other-relative":
			return otherRelative
				? `${otherRelative.charAt(0).toUpperCase()}${otherRelative.slice(1)}`
				: "Other relative";
		case "other":
			return "Other";
		default:
			return "Child";
	}
}

/** "Ms Rachel Tan (S****123A)". */
export function nameWithMaskedNric(
	salutation: string,
	name: string,
	maskedNric: string,
): string {
	return `${[salutation, name].filter((part) => part.trim() !== "").join(" ")} (${maskedNric})`;
}
