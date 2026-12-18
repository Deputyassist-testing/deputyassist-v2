import { describe, expect, it } from "vitest";
import { medicalReportDates } from "../check-if-it-fits/apply-logic";
import {
	applicantRelationshipCodeFor,
	buildIfamsFormData,
	type IfamsBuildInput,
	parseAddress,
	parseDate,
} from "./ifams-form-data";
import { ageFromBirthDate } from "./ifams-page6";
import { requiredDocuments } from "./ifams-page7";
import { hashOf, isValidNricFin, isValidPassport } from "./ifams-shared";

describe("parseDate", () => {
	it("reads worded and numeric dates", () => {
		expect(parseDate("2 August 1951")).toEqual({
			day: "02",
			month: "08",
			year: "1951",
		});
		expect(parseDate("2/8/1951")).toEqual({
			day: "02",
			month: "08",
			year: "1951",
		});
	});
	it("gives an empty date for anything else", () => {
		expect(parseDate("soon")).toEqual({ day: "", month: "", year: "" });
	});
});

describe("parseAddress", () => {
	it("splits a Singapore address into the iFAMS boxes", () => {
		expect(
			parseAddress("Blk 123 Tampines Street 11, #05-67, Singapore 521123"),
		).toEqual({
			postalCode: "521123",
			block: "123",
			street: "Tampines Street 11",
			floor: "05",
			unit: "67",
			building: "",
		});
	});
	it("returns empty boxes for empty text", () => {
		expect(parseAddress("").postalCode).toBe("");
	});
});

describe("medicalReportDates", () => {
	it("ends 6 months after it was filed", () => {
		expect(medicalReportDates({ day: 20, month: 10, year: 2026 })).toEqual({
			filedText: "20 Oct 2026",
			endText: "20 Apr 2027",
			filedLongText: "20 October 2026",
			endLongText: "20 April 2027",
			filedSlash: "20/10/2026",
		});
	});
	it("does not roll into the next month at month end", () => {
		expect(medicalReportDates({ day: 31, month: 8, year: 2026 }).endText).toBe(
			"28 Feb 2027",
		);
	});
});

describe("isValidNricFin", () => {
	it("checks the final letter", () => {
		expect(isValidNricFin("S1234567D")).toBe(true);
		expect(isValidNricFin("S1234567A")).toBe(false);
		expect(isValidNricFin("1234567D")).toBe(false);
	});
	it("accepts a passport shape", () => {
		expect(isValidPassport("E1234567")).toBe(true);
		expect(isValidPassport("12")).toBe(false);
	});
});

describe("hashOf", () => {
	it("changes when the answers change", () => {
		const a = hashOf(undefined);
		expect(hashOf(undefined)).toBe(a);
		expect(
			hashOf({ version: 1 } as unknown as Parameters<typeof hashOf>[0]),
		).not.toBe(a);
	});
});

describe("ageFromBirthDate", () => {
	const today = new Date(2026, 10, 24);
	it("counts whole years", () => {
		expect(ageFromBirthDate("24", "11", "2000", today)).toBe("26");
		expect(ageFromBirthDate("25", "11", "2000", today)).toBe("25");
	});
	it("is empty when the date is incomplete", () => {
		expect(ageFromBirthDate("", "11", "2000", today)).toBe("");
	});
});

describe("requiredDocuments", () => {
	it("lists the birth certificate, death certificates and the catch-all", () => {
		expect(requiredDocuments("REL402", ["Tan Ah Kow"])).toEqual([
			"Applicant's Birth Certificate",
			"Tan Ah Kow's Death Certificate",
			"All other documents which may be relevant to this application",
		]);
	});
	it("only has the catch-all without a relationship", () => {
		expect(requiredDocuments(undefined, [])).toHaveLength(1);
	});
});

describe("applicantRelationshipCodeFor", () => {
	it("follows the salutation for sex", () => {
		expect(applicantRelationshipCodeFor("child", "", "Ms")).toBe("REL402");
		expect(applicantRelationshipCodeFor("child", "", "Mr")).toBe("REL401");
	});
	it("uses the S04-1 follow-up answer when there is one", () => {
		expect(applicantRelationshipCodeFor("child", "son", "Ms")).toBe("REL401");
		expect(applicantRelationshipCodeFor("parent", "mother", "Mr")).toBe(
			"REL201",
		);
		expect(
			applicantRelationshipCodeFor("husband-or-wife", "husband", "Ms"),
		).toBe("REL101");
		expect(
			applicantRelationshipCodeFor("brother-or-sister", "sister", "Mr"),
		).toBe("REL602");
		expect(applicantRelationshipCodeFor("other-relative", "nephew", "Ms")).toBe(
			"REL803",
		);
		expect(
			applicantRelationshipCodeFor("other", "professional-deputy", "Ms"),
		).toBe("");
	});
});

describe("buildIfamsFormData", () => {
	const input: IfamsBuildInput = {
		applicant: {
			salutation: "Ms",
			name: "Rachel Tan",
			nric: "S1234123A",
			dateOfBirth: "14 March 1984",
			nationality: "Singapore citizen",
			address: "Blk 123 Tampines Street 11, #05-67, Singapore 521123",
			email: "rachel.tan@example.com",
			mobile: "9123 4567",
		},
		applicantRelationshipCode: "REL402",
		applyingWithAnotherPerson: false,
		otherApplicantIdType: "",
		otherApplicantId: "",
		isDeputyElsewhere: false,
		person: {
			salutation: "Mdm",
			name: "Tan Mei Ling",
			idType: "NRIC",
			nric: "S4123456B",
			dateOfBirth: "2 August 1951",
			nationality: "Singapore citizen",
			address: "Blk 123 Tampines Street 11, #05-67, Singapore 521123",
			addressSameAsApplicant: true,
			inCareHome: false,
			careHomeName: "",
		},
		existingCourtOrder: false,
		orders: ["open-new-account", "take-out-monthly-amount"],
		repeatAccounts: [],
		medicalReport: { reference: "MR 123/2026", filedOn: "20/10/2026" },
		relevant: {
			father: undefined,
			mother: undefined,
			spouse: undefined,
			children: [],
			siblings: [],
			otherFamily: [],
			additionalInformation: "",
			declarationsConfirmed: true,
		},
		answers: [{ title: "Why?", answer: "Dementia." }],
	};

	it("maps the applicant and the person", () => {
		const data = buildIfamsFormData(input);
		expect(data.applicant.mobile).toBe("91234567");
		expect(data.applicant.dob.year).toBe("1984");
		expect(data.applicant.address.postalCode).toBe("521123");
		expect(data.patient.dob).toEqual({ day: "02", month: "08", year: "1951" });
		expect(data.patient.id).toBe("S4123456B");
		expect(data.application.medicalReportLabel).toContain("MR 123/2026");
		expect(data.relevantPersons.confirmed).toBe(true);
	});

	it("ticks the bank group and only the orders the mock form has", () => {
		const data = buildIfamsFormData(input);
		expect(data.application.mainPowerIds).toHaveLength(1);
		// "Take out a monthly amount" has no matching order in the mock form.
		expect(data.application.powerIds).toEqual(["ifams4e44453d"]);
	});

	it("puts the answers in the information box", () => {
		expect(
			buildIfamsFormData(input).application.informationInRespect,
		).toContain("Dementia.");
	});
});
