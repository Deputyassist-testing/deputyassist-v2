import { describe, expect, it } from "vitest";
import { stepLink, subStepLink } from "./path-links";

describe("stepLink", () => {
	it("is not a link for the current step or a step still ahead", () => {
		expect(stepLink(2, "current", { currentStep: 2 })).toBeUndefined();
		expect(stepLink(3, "not-started", { currentStep: 2 })).toBeUndefined();
	});

	it("links a finished step to its summary, with no warning on steps 1-2", () => {
		expect(stepLink(1, "done", { currentStep: 2 })).toEqual({
			href: "/check-if-it-fits/compare-choose",
			warn: undefined,
		});
	});

	it("warns before leaving iFAMS for steps 1 and 2", () => {
		expect(stepLink(1, "done", { currentStep: 3 })?.warn).toBe("step-1");
		expect(stepLink(2, "done", { currentStep: 4 })?.warn).toBe("step-2");
	});

	it("has no links once everything is submitted", () => {
		expect(stepLink(1, "done", { currentStep: 4, done: true })).toBeUndefined();
	});
});

describe("subStepLink", () => {
	it("links a finished Prepare task, and a waiting medical report", () => {
		expect(
			subStepLink(2, 1, "Your details", "done", { currentStep: 2 })?.href,
		).toBe("/check-if-it-fits/your-details/applicant");
		expect(
			subStepLink(2, 0, "Medical report", "waiting", { currentStep: 2 })?.href,
		).toBe("/check-if-it-fits/medical-report-guide/plan");
	});

	it("does not link the current or a not-started sub-step", () => {
		expect(
			subStepLink(2, 1, "Your details", "current", { currentStep: 2 }),
		).toBeUndefined();
		expect(
			subStepLink(2, 2, "Relevant persons", "not-started", { currentStep: 2 }),
		).toBeUndefined();
	});

	it("links a finished form part; on step 4 it returns to the preview", () => {
		expect(subStepLink(3, 1, "x", "done", { currentStep: 3 })?.href).toBe(
			"/check-if-it-fits/apply/part-2",
		);
		expect(subStepLink(3, 1, "x", "done", { currentStep: 4 })?.href).toBe(
			"/check-if-it-fits/apply/part-2?returnTo=preview",
		);
	});

	it("warns when going from Submit back to the preview", () => {
		expect(
			subStepLink(4, 0, "Preview", "done", {
				currentStep: 4,
				step4Task: "submit",
			})?.warn,
		).toBe("preview");
	});
});
