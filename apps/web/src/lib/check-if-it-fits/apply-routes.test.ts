import { describe, expect, it } from "vitest";
import {
	APPLY_ROUTES,
	editRouteFor,
	isReturningToPart5,
	isReturningToPreview,
	routeAfter,
	step2EditRoute,
} from "./apply-routes";

describe("isReturningToPreview", () => {
	it("is true only for returnTo=preview", () => {
		expect(isReturningToPreview("?returnTo=preview")).toBe(true);
		expect(isReturningToPreview("?myinfo=no&returnTo=preview")).toBe(true);
		expect(isReturningToPreview("")).toBe(false);
		expect(isReturningToPreview("?returnTo=other")).toBe(false);
	});
});

describe("editRouteFor", () => {
	it("opens each part with the return marker", () => {
		expect(editRouteFor("application-details")).toBe(
			`${APPLY_ROUTES.part1}?returnTo=preview`,
		);
		expect(editRouteFor("orders")).toBe(
			`${APPLY_ROUTES.part5Questions}?returnTo=preview`,
		);
	});

	it("opens the medical report (Part 6) with the return marker", () => {
		expect(editRouteFor("medical-report")).toBe(
			`${APPLY_ROUTES.part6}?returnTo=preview`,
		);
	});
});

describe("step 2 round trip from Part 5", () => {
	it("sends the user to the topic with its own return marker", () => {
		expect(step2EditRoute("bank-accounts")).toBe(
			"/check-if-it-fits/orders/choose/bank-accounts?returnTo=apply-part-5",
		);
	});

	it("only treats returnTo=apply-part-5 as coming back to Part 5", () => {
		expect(isReturningToPart5("?returnTo=apply-part-5")).toBe(true);
		expect(isReturningToPart5("?returnTo=preview")).toBe(false);
		expect(isReturningToPreview("?returnTo=apply-part-5")).toBe(false);
	});
});

describe("routeAfter", () => {
	it("keeps the normal route on a normal visit", () => {
		expect(routeAfter(APPLY_ROUTES.part2, "")).toBe(APPLY_ROUTES.part2);
	});

	it("goes back to the preview when opened from an Edit button", () => {
		expect(routeAfter(APPLY_ROUTES.part2, "?returnTo=preview")).toBe(
			APPLY_ROUTES.preview,
		);
	});

	it("passes the marker on between the two Part 5 screens", () => {
		expect(
			routeAfter(APPLY_ROUTES.part5Documents, "?returnTo=preview", {
				keepEditing: true,
			}),
		).toBe(`${APPLY_ROUTES.part5Documents}?returnTo=preview`);
	});
});
