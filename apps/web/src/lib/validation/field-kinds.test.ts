import { describe, expect, it } from "vitest";
import { FIELD_KINDS, fieldKindForIdType, validateField } from "./field-kinds";
import { isValidNricFin } from "./nric";

describe("isValidNricFin (checksum)", () => {
	it("accepts a correct check letter for every prefix", () => {
		for (const value of [
			"S1234567D",
			"T1234567J",
			"F1234567N",
			"G1234567X",
			"M1234567X",
		]) {
			expect(isValidNricFin(value)).toBe(true);
		}
	});

	it("ignores case and spaces around the number", () => {
		expect(isValidNricFin("  s1234567d ")).toBe(true);
	});

	it("rejects a wrong check letter", () => {
		expect(isValidNricFin("S1234567A")).toBe(false);
		expect(isValidNricFin("F1234567A")).toBe(false);
	});

	it("rejects a single mistyped digit", () => {
		expect(isValidNricFin("S1234568D")).toBe(false);
	});

	it("rejects the wrong shape", () => {
		for (const value of ["", "S123", "1234567D", "S12345678D", "A1234567D"]) {
			expect(isValidNricFin(value)).toBe(false);
		}
	});
});

describe("validateField", () => {
	it("returns nothing for an empty value (required is each screen's call)", () => {
		expect(validateField("nric", "")).toBeUndefined();
		expect(validateField("email", "   ")).toBeUndefined();
	});

	it("returns nothing when there is no kind", () => {
		expect(validateField(undefined, "anything")).toBeUndefined();
	});

	it("checks the NRIC checksum", () => {
		expect(validateField("nric", "S1234567D")).toBeUndefined();
		expect(validateField("nric", "S1234567A")).toBe(FIELD_KINDS.nric.error);
	});

	it("only accepts S or T for an NRIC, and F, G or M for a FIN", () => {
		expect(validateField("nric", "T1234567J")).toBeUndefined();
		expect(validateField("nric", "F1234567N")).toBe(FIELD_KINDS.nric.error);
		expect(validateField("nric", "M1234567X")).toBe(FIELD_KINDS.nric.error);
		expect(validateField("fin", "G1234567X")).toBeUndefined();
		expect(validateField("fin", "M1234567X")).toBeUndefined();
		expect(validateField("fin", "S1234567D")).toBe(FIELD_KINDS.fin.error);
		expect(validateField("fin", "T1234567J")).toBe(FIELD_KINDS.fin.error);
	});

	it("checks the FIN checksum", () => {
		expect(validateField("fin", "F1234567N")).toBeUndefined();
		expect(validateField("fin", "F1234567A")).toBe(FIELD_KINDS.fin.error);
	});

	it("accepts an 8-digit mobile number starting with 8 or 9", () => {
		for (const value of ["91234567", "81234567", "9123 4567", " 8123 4567 "]) {
			expect(validateField("mobile", value)).toBeUndefined();
		}
	});

	it("rejects a mobile number that is the wrong length or starts with another digit", () => {
		for (const value of [
			"6123 4567",
			"71234567",
			"9123456",
			"912345678",
			"9123abcd",
			"+6591234567",
		]) {
			expect(validateField("mobile", value)).toBe(FIELD_KINDS.mobile.error);
		}
	});

	it("uses the designer's error wording", () => {
		expect(FIELD_KINDS.nric.error).toBe("Please enter a valid NRIC");
		expect(FIELD_KINDS.mobile.error).toBe("Please enter a valid mobile number");
	});

	it("accepts passport numbers of 6 to 9 letters or digits, from any country", () => {
		for (const value of [
			"K1234567A",
			"E1234567Z",
			" k1234567a ",
			"AB123456",
			"123456",
		]) {
			expect(validateField("passport", value)).toBeUndefined();
		}
	});

	it("rejects passport numbers that are too short, too long or have symbols", () => {
		for (const value of ["A1234", "A123456789", "K1234-567", "K1234 567"]) {
			expect(validateField("passport", value)).toBe(FIELD_KINDS.passport.error);
		}
	});

	it("checks the email format", () => {
		expect(validateField("email", "name@example.com")).toBeUndefined();
		expect(validateField("email", "name@example")).toBe(
			FIELD_KINDS.email.error,
		);
		expect(validateField("email", "na me@example.com")).toBe(
			FIELD_KINDS.email.error,
		);
	});
});

describe("fieldKindForIdType", () => {
	it("maps NRIC, FIN and passport", () => {
		expect(fieldKindForIdType("nric")).toBe("nric");
		expect(fieldKindForIdType("fin")).toBe("fin");
		expect(fieldKindForIdType("passport")).toBe("passport");
		expect(fieldKindForIdType("")).toBeUndefined();
	});
});
