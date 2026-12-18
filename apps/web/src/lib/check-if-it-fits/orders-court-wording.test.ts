import { describe, expect, it } from "vitest";
import { ORDERS } from "./orders-catalog";
import { COURT_WORDING } from "./orders-court-wording";

describe("court wording panels", () => {
	it("has court wording for every order except 4a, and none extra", () => {
		const orderIds = ORDERS.map((order) => order.id).sort();
		expect(orderIds).toHaveLength(42);
		// "Represent the patient in court" has no court wording in the glossary yet.
		expect(Object.keys(COURT_WORDING).sort()).toEqual(
			orderIds.filter((id) => id !== "represent-in-court"),
		);
	});

	it("uses intro C only for the orders not on the iFAMS form", () => {
		const introC = Object.entries(COURT_WORDING)
			.filter(([, panel]) => panel.intro === "C")
			.map(([id]) => id)
			.sort();
		expect(introC).toEqual([
			"info-about-patient",
			"set-up-giro",
			"use-singpass",
		]);
	});

	it("hides 'What the words mean' only for day care and information about the patient", () => {
		const noTerms = Object.entries(COURT_WORDING)
			.filter(([, panel]) => panel.glossary.length === 0)
			.map(([id]) => id);
		expect(noTerms.sort()).toEqual(["care-day-care", "info-about-patient"]);
	});
});
