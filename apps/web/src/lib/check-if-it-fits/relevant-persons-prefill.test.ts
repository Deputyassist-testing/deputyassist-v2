import { describe, expect, it } from "vitest";
import { myinfoPrefill } from "./relevant-persons-state";

// Myinfo returns the APPLICANT's own spouse and children only, so what is
// prefilled depends on who the applicant is to the patient.
describe("myinfoPrefill", () => {
	it("applying for a parent: only the applicant, under children", () => {
		const result = myinfoPrefill("child");
		expect(result.children).toHaveLength(1);
		expect(result.children[0].isApplicant).toBe(true);
		expect(result.spouse).toBeUndefined();
		expect(result.father).toBeUndefined();
		expect(result.mother).toBeUndefined();
		expect(result.siblings).toHaveLength(0);
	});

	it("applying for a spouse: the applicant as spouse, and Myinfo's children", () => {
		const result = myinfoPrefill("husband-or-wife");
		expect(result.spouse?.isApplicant).toBe(true);
		expect(result.children.length).toBeGreaterThan(0);
		expect(result.children.every((child) => child.fromMyinfo)).toBe(true);
		expect(result.children.some((child) => child.isApplicant)).toBe(false);
	});

	it("applying for a child: the applicant as their parent", () => {
		const result = myinfoPrefill("parent");
		expect(result.mother?.isApplicant ?? result.father?.isApplicant).toBe(true);
		expect(result.children).toHaveLength(0);
		expect(result.spouse).toBeUndefined();
	});

	it("applying for a sibling: the applicant as their sibling", () => {
		const result = myinfoPrefill("brother-or-sister");
		expect(result.siblings).toHaveLength(1);
		expect(result.siblings[0].isApplicant).toBe(true);
		expect(result.children).toHaveLength(0);
	});

	it("other relatives: nothing is prefilled", () => {
		for (const relationship of ["other-relative", "other"] as const) {
			const result = myinfoPrefill(relationship);
			expect(result.children).toHaveLength(0);
			expect(result.siblings).toHaveLength(0);
			expect(result.spouse).toBeUndefined();
		}
	});
});
