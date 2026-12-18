import { describe, expect, it } from "vitest";
import { buildPath } from "../../components/check-if-it-fits/left-nav";
import { resumeLink } from "./path-links";
import { type ResumeInfo, recordSubSteps, recordVisit } from "./progress-state";

const empty: ResumeInfo = { furthestStep: 1, routes: {} };

describe("recordVisit", () => {
	it("only moves the furthest step forward", () => {
		const at2 = recordVisit(empty, 2, "/check-if-it-fits/orders/choose");
		expect(
			recordVisit(at2, 1, "/check-if-it-fits/relationship").furthestStep,
		).toBe(2);
	});
	it("keeps the last working page for each step", () => {
		const a = recordVisit(empty, 2, "/check-if-it-fits/your-details/applicant");
		const b = recordVisit(a, 2, "/check-if-it-fits/orders/choose");
		expect(b.routes[2]).toBe("/check-if-it-fits/orders/choose");
	});
	it("does not save summary pages as a place to pick up from", () => {
		const a = recordVisit(empty, 2, "/check-if-it-fits/orders/choose");
		const b = recordVisit(a, 1, "/check-if-it-fits/compare-choose");
		expect(b.routes[1]).toBeUndefined();
		expect(recordVisit(a, 2, "/check-if-it-fits/my-plan").routes[2]).toBe(
			"/check-if-it-fits/orders/choose",
		);
	});
});

describe("going back to step 1 from step 2, then forward again", () => {
	const resume: ResumeInfo = {
		furthestStep: 2,
		routes: { 2: "/check-if-it-fits/orders/choose" },
	};
	it("links step 2 back to where the user left off", () => {
		expect(resumeLink(2, "not-started", { currentStep: 1, resume })).toEqual({
			href: "/check-if-it-fits/orders/choose",
			resume: true,
		});
	});
	it("does not link a step the user never reached", () => {
		expect(
			resumeLink(3, "not-started", { currentStep: 1, resume }),
		).toBeUndefined();
	});
	it("shows the cue in the left panel", () => {
		const [stage1] = buildPath({ currentStep: 1, resume });
		expect(stage1.steps[1].link?.href).toBe("/check-if-it-fits/orders/choose");
		expect(stage1.steps[1].status).toBe("Pick up where you left off");
	});
});

describe("going back to step 1 from step 3", () => {
	const resume: ResumeInfo = {
		furthestStep: 3,
		routes: {
			2: "/check-if-it-fits/orders/choose",
			3: "/check-if-it-fits/apply/part-3",
		},
	};
	it("shows step 2 as done, with its summary link", () => {
		const [stage1] = buildPath({ currentStep: 1, resume });
		expect(stage1.steps[1].state).toBe("done");
		expect(stage1.steps[1].link?.href).toBe(
			"/check-if-it-fits/documents/ready",
		);
		expect(stage1.steps[1].status).toBeUndefined();
	});
	it("shows step 3 as the one to pick up", () => {
		const [, stage2] = buildPath({ currentStep: 1, resume });
		expect(stage2.steps[0].state).toBe("not-started");
		expect(stage2.steps[0].link?.href).toBe("/check-if-it-fits/apply/part-3");
		expect(stage2.steps[0].status).toBe("Pick up where you left off");
	});
});

describe("jumping back to an earlier Prepare sub-step (30 Nov bug)", () => {
	// On Orders and documents: medical report waiting, details and persons done.
	const onOrders = recordSubSteps(
		empty,
		2,
		["waiting", "done", "done", "current"],
		"/check-if-it-fits/orders/choose",
	);
	// Your details screen gives its fixed statuses for the normal path.
	const yourDetailsScreen = {
		medicalReportStatus: "not-filed-yet",
		yourDetailsStatus: "you-are-here",
		relevantPersonsStatus: "not-started",
		ordersAndDocumentsStatus: "not-started",
	} as const;

	it("remembers the sub-step the user was on, with its page", () => {
		expect(onOrders.subSteps?.["2.3"]).toEqual({
			state: "visited",
			route: "/check-if-it-fits/orders/choose",
		});
		expect(onOrders.subSteps?.["2.2"]?.state).toBe("done");
	});

	it("does not move a sub-step backwards", () => {
		const back = recordSubSteps(
			onOrders,
			2,
			["waiting", "current", "not-started", "not-started"],
			"/check-if-it-fits/your-details/applicant",
		);
		expect(back.subSteps?.["2.1"]?.state).toBe("done");
		expect(back.subSteps?.["2.3"]?.state).toBe("visited");
	});

	it("keeps Relevant persons done and offers to pick up Orders", () => {
		const [stageOne] = buildPath({
			currentStep: 2,
			prepare: yourDetailsScreen,
			resume: { ...onOrders, furthestStep: 2 },
		});
		const subs = stageOne.steps[1]?.subSteps ?? [];
		expect(subs.map((s) => s.state)).toEqual([
			"waiting",
			"current",
			"done",
			"not-started",
		]);
		expect(subs[3]?.statusText).toBe("Pick up where you left off");
		expect(subs[3]?.link?.href).toBe("/check-if-it-fits/orders/choose");
		expect(subs[2]?.link).toBeDefined();
		expect(stageOne.steps[1]?.status).toBe("1 of 4 done");
	});
});
