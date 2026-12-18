import { describe, expect, it } from "vitest";
import { countDocumentsAdded, type DocumentKey } from "./documents-state";
import {
	emptyPerson,
	type RelevantPerson,
	type RelevantPersonKind,
} from "./relevant-persons-state";
import {
	SUCCESSORS_FULL_ERROR,
	successorDocuments,
	successorHoldersExcept,
	successorProblem,
} from "./successor-deputies";

function person(
	id: string,
	fullName: string,
	extra: Partial<RelevantPerson> = {},
	kind: RelevantPersonKind = "sibling",
): RelevantPerson {
	return {
		...emptyPerson(kind),
		id,
		fullName,
		canGiveConsent: "yes",
		...extra,
	};
}
const successor = (place: "first" | "second"): Partial<RelevantPerson> => ({
	successorDeputy: "yes",
	successorDeputyOrder: place,
});
const david = person("david", "David Tan", successor("first"), "child");
const grace = person("grace", "Grace Tan", successor("second"), "child");

describe("successorProblem", () => {
	it("asks for a place when Yes is picked without one", () => {
		const mei = person("mei", "Tan Mei Hua", { successorDeputy: "yes" });
		expect(successorProblem(mei, [])).toEqual({ missingPlace: true });
	});

	it("names the person who already holds the place", () => {
		const holders = successorHoldersExcept([david], "mei");
		expect(
			successorProblem(
				person("mei", "Tan Mei Hua", successor("first")),
				holders,
			).place,
		).toBe(
			"David Tan is already your first successor deputy. Select second, or change David Tan’s answer first.",
		);
		expect(
			successorProblem(
				person("mei", "Tan Mei Hua", successor("second")),
				holders,
			),
		).toEqual({});
	});

	it("stops a third successor deputy", () => {
		const holders = successorHoldersExcept([david, grace], "mei");
		const mei = person("mei", "Tan Mei Hua", { successorDeputy: "yes" });
		expect(successorProblem(mei, holders).question).toBe(SUCCESSORS_FULL_ERROR);
		expect(
			successorProblem({ ...mei, successorDeputy: "no" }, holders),
		).toEqual({});
	});

	it("does not count the person being edited", () => {
		const holders = successorHoldersExcept([david, grace], "david");
		expect(successorProblem(david, holders)).toEqual({});
	});

	it("frees the place of someone who can no longer give consent", () => {
		expect(
			successorHoldersExcept([{ ...david, canGiveConsent: "no" }], "mei"),
		).toEqual([]);
	});
});

describe("successorDocuments", () => {
	it("gives two rows a person, first successor deputy first", () => {
		const rows = successorDocuments([grace, david]);
		expect(rows.map((row) => row.title)).toEqual([
			"David Tan’s NRIC",
			"David Tan’s birth certificate",
			"Grace Tan’s NRIC",
			"Grace Tan’s birth certificate",
		]);
		expect(rows[0].helperText).toBe(
			"David Tan is your first successor deputy. A scan or photo of the front and back.",
		);
	});

	it("asks the patient's spouse for a marriage certificate", () => {
		const rows = successorDocuments([
			person("ak", "Tan Ah Kow", successor("first"), "spouse"),
		]);
		expect(rows[1].title).toBe("Tan Ah Kow’s marriage certificate");
	});

	it("drops the rows when the answer changes to No", () => {
		expect(
			successorDocuments([
				{ ...david, successorDeputy: "no", successorDeputyOrder: "" },
			]),
		).toEqual([]);
	});

	it("counts the rows in the documents total", () => {
		const none = { added: false, files: [] };
		const rows = successorDocuments([david]);
		const documents = {
			nric: none,
			"birth-certificate": none,
			"other-deputy-birth-certificate": none,
			"bank-statement-1": none,
			"bank-statement-2": none,
			"cpf-statement": none,
			[rows[0].key]: { added: true, files: [] },
		} as Record<DocumentKey, typeof none>;
		const counts = countDocumentsAdded(
			documents,
			false,
			1,
			rows.map((row) => row.key),
		);
		expect(counts.addedCount).toBe(1);
		expect(counts.totalCount).toBe(6);
	});
});
