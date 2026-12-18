import { describe, expect, it } from "vitest";
import type { IfamsFormData, IfamsPersonRow } from "./ifams-form-data";
import {
	describePersonsTold,
	formatSubmittedDate,
	formatSubmittedTime,
	relevantPersonsTold,
} from "./ifams-submission";

const row = (over: Partial<IfamsPersonRow>): IfamsPersonRow => ({
	name: "David Tan",
	relationshipCode: "REL601",
	relationshipText: "Brother",
	dob: "",
	contact: "91234567",
	reasonCode: "",
	reasonText: "",
	idType: "SP",
	idNo: "",
	email: "david@example.com",
	successor: false,
	...over,
});

const data = (over: Partial<IfamsFormData["relevantPersons"]>) =>
	({
		relevantPersons: {
			father: undefined,
			mother: undefined,
			spouse: [],
			children: [],
			siblings: [],
			other: [],
			additionalInformation: "",
			confirmed: true,
			...over,
		},
	}) as unknown as IfamsFormData;

describe("relevantPersonsTold", () => {
	it("lists people who can give consent and how they are reached", () => {
		const told = relevantPersonsTold(
			data({
				siblings: [
					row({}),
					row({ name: "Mary Tan", contact: "" }),
					row({ name: "Gone", reasonCode: "DIE" }),
					row({ name: "No contact", contact: "", email: "" }),
				],
			}),
		);
		expect(told).toEqual([
			{ name: "David Tan", how: "by email and SMS" },
			{ name: "Mary Tan", how: "by email" },
		]);
		expect(describePersonsTold(told)).toBe(
			"David Tan (by email and SMS) · Mary Tan (by email)",
		);
	});
	it("copes with no data", () => {
		expect(relevantPersonsTold(undefined)).toEqual([]);
		expect(describePersonsTold([])).toBe("No one needs to be told");
	});
});

describe("date and time text", () => {
	it("writes the date and 12-hour time the way the Figma frames do", () => {
		expect(formatSubmittedDate(new Date(2026, 9, 21, 14, 41))).toBe(
			"21 October 2026",
		);
		expect(formatSubmittedTime(new Date(2026, 9, 21, 14, 41))).toBe("2:41pm");
		expect(formatSubmittedTime(new Date(2026, 9, 21, 0, 5))).toBe("12:05am");
		expect(formatSubmittedTime(new Date(2026, 9, 21, 12, 0))).toBe("12:00pm");
	});
});
