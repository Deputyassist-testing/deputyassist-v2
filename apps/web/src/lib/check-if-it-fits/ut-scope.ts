/*
 * UT build (A/B test, version A · current layout). Only the "Get the medical
 * report" screens are in the test: Your plan, the guide steps 1 to 4, and
 * My plan with the status page for task 6 (Figma section 5347:65029).
 * Any other screen under /check-if-it-fits shows
 * the "This part is not in this test" page instead, so participants cannot
 * wander into the rest of the application. Set UT_SCOPE_ON to false to open
 * every screen again.
 */
export const UT_SCOPE_ON = true;

export const NOT_IN_THIS_TEST_ROUTE = "/check-if-it-fits/not-in-this-test";

/** Exact screens in the test. */
const IN_TEST_PAGES = [
	"/check-if-it-fits/medical-report-guide/plan", // S06a / S06b Your plan
	"/check-if-it-fits/my-plan", // P1 My plan, the way to the status page
	"/check-if-it-fits/documents/medical-report-status", // S09d status
	NOT_IN_THIS_TEST_ROUTE,
];

/** Screen groups in the test (every step under them). */
const IN_TEST_SECTIONS = [
	"/check-if-it-fits/medical-report-guide/get-the-report/", // steps 1 to 4
];

/** True when the screen at this path is part of the version A test. */
export function isInUtScope(pathname: string): boolean {
	if (!UT_SCOPE_ON) return true;
	const path = pathname.replace(/\/+$/, "") || "/";
	if (!path.startsWith("/check-if-it-fits")) return true;
	if (IN_TEST_PAGES.includes(path)) return true;
	return IN_TEST_SECTIONS.some((section) => `${path}/`.startsWith(section));
}
