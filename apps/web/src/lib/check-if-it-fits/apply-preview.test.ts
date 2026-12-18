import { describe, expect, it } from "vitest";
import {
	combinedFileName,
	describePreviewPerson,
	nameWithMaskedNric,
	nameWithoutSalutation,
	type PreviewDocumentKey,
	type PreviewPerson,
	previewFiles,
	previewNecessityRow,
	previewOrderReasons,
	previewOrders,
	relationshipText,
	relevantPersonRows,
} from "./apply-preview";

const person = (extra: Partial<PreviewPerson>): PreviewPerson => ({
	fullName: "David Tan",
	relationshipLabel: "Son",
	alive: "yes",
	canGiveConsent: "yes",
	cannotGiveConsentReason: "",
	...extra,
});

describe("describePreviewPerson", () => {
	it("says a living person gets a consent link", () => {
		expect(describePreviewPerson(person({}))).toBe(
			"David Tan · gets a consent link",
		);
	});
	it("says who has passed away", () => {
		expect(describePreviewPerson(person({ alive: "no" }))).toBe(
			"David Tan · has passed away",
		);
	});
	it("gives the reason someone cannot give consent", () => {
		expect(
			describePreviewPerson(
				person({
					canGiveConsent: "no",
					cannotGiveConsentReason: "cannot-reach",
				}),
			),
		).toBe("David Tan · cannot give consent: cannot reach them");
	});
});

describe("relevantPersonRows", () => {
	const base = {
		children: [],
		siblings: [],
		otherFamily: [],
		declarationsConfirmed: 3,
		declarationsTotal: 3,
	};

	it("joins two deceased parents into one row", () => {
		const rows = relevantPersonRows({
			...base,
			father: person({ relationshipLabel: "Father", alive: "no" }),
			mother: person({ relationshipLabel: "Mother", alive: "no" }),
		});
		expect(rows[0]).toEqual({
			label: "Parents",
			value: "Both have passed away",
		});
	});

	it("lists parents one by one when one is alive", () => {
		const rows = relevantPersonRows({
			...base,
			father: person({ relationshipLabel: "Father", alive: "no" }),
			mother: person({ relationshipLabel: "Mother", fullName: "Mei Tan" }),
		});
		expect(rows.slice(0, 2).map((row) => row.label)).toEqual([
			"Father",
			"Mother",
		]);
	});

	it("skips the applicant and blank names, and ends with others and declarations", () => {
		const rows = relevantPersonRows({
			...base,
			children: [
				person({ isApplicant: true, fullName: "Rachel Tan" }),
				person({}),
			],
			siblings: [person({ fullName: "  " })],
			declarationsConfirmed: 2,
		});
		expect(rows).toEqual([
			{ label: "Son", value: "David Tan · gets a consent link" },
			{ label: "Other relevant persons", value: "None" },
			{ label: "Declarations", value: "2 of 3 confirmed" },
		]);
	});

	it("names other relevant persons", () => {
		const rows = relevantPersonRows({
			...base,
			otherFamily: [
				person({ fullName: "Lim Ah Hock", relationshipLabel: "Uncle" }),
			],
		});
		expect(rows[0].value).toBe("Lim Ah Hock · uncle");
		expect(rows[1].value).toBe("All 3 confirmed");
	});
});

describe("previewOrders", () => {
	it("puts the account details in a panel on the close-and-move order", () => {
		const orders = previewOrders(
			["open-new-account", "close-and-move-to-new"],
			[{ bank: "dbs", accountNumber: "012-3-456789" }],
		);
		expect(orders[0].panels).toEqual([]);
		expect(orders[1].description).not.toContain("Account 1");
		expect(orders[1].panels).toEqual([
			{
				heading: "Account 1",
				rows: [
					{ label: "Bank", value: "DBS Bank" },
					{ label: "Account number", value: "012-3-456789" },
				],
			},
		]);
	});

	it("shows no panel when the account is not filled in", () => {
		const [order] = previewOrders(
			["close-and-move-to-new"],
			[{ bank: "", accountNumber: "" }],
		);
		expect(order.panels).toEqual([]);
	});
});

describe("previewNecessityRow", () => {
	it("trims the answer and marks an empty one", () => {
		expect(previewNecessityRow("1. Q", "  They have dementia. ")).toEqual({
			label: "1. Q",
			value: "They have dementia.",
		});
		expect(previewNecessityRow("1. Q", "").value).toBe("Not answered yet");
	});
});

describe("previewOrderReasons", () => {
	it("joins the answers into one paragraph and skips empty ones", () => {
		expect(previewOrderReasons([" A. ", "", "B."])).toBe("A. B.");
		expect(previewOrderReasons(["", "  "])).toBe("");
	});
});

describe("previewFiles", () => {
	const none: Record<PreviewDocumentKey, boolean> = {
		"birth-certificate": false,
		nric: false,
		"cpf-statement": false,
		"bank-statement-1": false,
		"bank-statement-2": false,
	};

	it("combines what was added and lists the rest on their own", () => {
		const files = previewFiles(
			{
				...none,
				"birth-certificate": true,
				nric: true,
				"cpf-statement": true,
				"bank-statement-1": true,
			},
			"Rachel Tan",
		);
		expect(files).toEqual([
			{
				kind: "combined",
				name: "Supporting-documents-Rachel-Tan.pdf",
				detail:
					"PDF · 3.2 MB · Your birth certificate, the patient’s NRIC, CPF statement and 1 bank statement",
			},
			{ kind: "missing", title: "Bank statement for the second account" },
		]);
	});

	it("pluralises bank statements", () => {
		const [file] = previewFiles(
			{ ...none, "bank-statement-1": true, "bank-statement-2": true },
			"Rachel Tan",
		);
		expect(file).toMatchObject({
			detail: "PDF · 3.2 MB · 2 bank statements",
		});
	});

	it("makes no combined file when nothing was added", () => {
		const files = previewFiles(none, "Rachel Tan");
		expect(files).toHaveLength(5);
		expect(files.every((file) => file.kind === "missing")).toBe(true);
	});
});

describe("names and labels", () => {
	it("builds the combined file name", () => {
		expect(combinedFileName("Rachel  Tan")).toBe(
			"Supporting-documents-Rachel-Tan.pdf",
		);
		expect(combinedFileName("")).toBe("Supporting-documents.pdf");
	});
	it("drops a leading salutation", () => {
		expect(nameWithoutSalutation("Mdm Tan Mei Ling")).toBe("Tan Mei Ling");
		expect(nameWithoutSalutation("Tan Mei Ling")).toBe("Tan Mei Ling");
	});
	it("shows a name with its masked NRIC", () => {
		expect(nameWithMaskedNric("Ms", "Rachel Tan", "S****123A")).toBe(
			"Ms Rachel Tan (S****123A)",
		);
		expect(nameWithMaskedNric("", "Rachel Tan", "S****123A")).toBe(
			"Rachel Tan (S****123A)",
		);
	});
	it("words the relationship, defaulting to the Figma sample", () => {
		expect(relationshipText("child", "")).toBe("Child");
		expect(relationshipText("", "")).toBe("Child");
		expect(relationshipText("husband-or-wife", "")).toBe("Husband or wife");
		expect(relationshipText("other-relative", "niece")).toBe("Niece");
	});
});
