import { describe, expect, it } from "vitest";
import {
	consentStepText,
	lateDocumentsText,
	thingsLeftText,
} from "./submitted-logic";

describe("consentStepText", () => {
	it("matches the Figma sentence for one person", () => {
		expect(
			consentStepText([{ name: "David Tan", how: "by email and SMS" }]),
		).toBe(
			"David Tan gets an email and SMS with a link to give consent on Singpass. You do not need to do anything.",
		);
		expect(consentStepText([{ name: "Mary Tan", how: "by SMS" }])).toContain(
			"gets an SMS",
		);
	});
	it("covers several people and none", () => {
		expect(
			consentStepText([
				{ name: "David Tan", how: "by email" },
				{ name: "Mary Tan", how: "by SMS" },
			]),
		).toContain("David Tan and Mary Tan each get a link");
		expect(consentStepText([])).toBeUndefined();
	});
});

describe("lateDocumentsText", () => {
	it("matches the Figma sentence for one missing document", () => {
		expect(lateDocumentsText(["Bank statement for the second account"])).toBe(
			"Bank statement for the second account. Send it on iFAMS when you have it. On iFAMS, these are called “late documents”.",
		);
	});
	it("lowercases the later items in a list", () => {
		expect(
			lateDocumentsText(["Your birth certificate", "The person’s NRIC"]),
		).toContain("Your birth certificate and the person’s NRIC.");
	});
	it("covers several and none", () => {
		expect(lateDocumentsText(["A", "B"])).toContain("Send them on iFAMS");
		expect(lateDocumentsText([])).toBeUndefined();
	});
});

describe("thingsLeftText", () => {
	it("counts the fee plus late documents", () => {
		expect(thingsLeftText(true)).toBe("There are 2 things left for you to do.");
		expect(thingsLeftText(false)).toBe("There is 1 thing left for you to do.");
	});
});
