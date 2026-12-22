import { describe, expect, it } from "vitest";
import { isInUtScope, NOT_IN_THIS_TEST_ROUTE } from "./ut-scope";

describe("isInUtScope (version A test screens)", () => {
	it.each([
		"/check-if-it-fits/medical-report-guide/plan",
		"/check-if-it-fits/medical-report-guide/plan/",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-1",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-4/",
		"/check-if-it-fits/my-plan/",
		"/check-if-it-fits/documents/medical-report-status/",
		NOT_IN_THIS_TEST_ROUTE,
		"/b2/",
		"/ut/a/",
	])("lets %s through", (path) => {
		expect(isInUtScope(path)).toBe(true);
	});

	it.each([
		"/check-if-it-fits/medical-report-guide/file-it-yourself/step-2",
		"/check-if-it-fits/your-details/applicant",
		"/check-if-it-fits/relevant-persons/overview/",
		"/check-if-it-fits/orders/duties",
		"/check-if-it-fits/my-documents/",
		"/check-if-it-fits/documents/overview",
		"/check-if-it-fits/medical-report-guide/upload/",
		"/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-1",
		"/check-if-it-fits/two-ways-to-apply",
		"/check-if-it-fits/apply/start",
		"/check-if-it-fits/medical-report-guide/get-the-report-extra",
	])("blocks %s", (path) => {
		expect(isInUtScope(path)).toBe(false);
	});
});
