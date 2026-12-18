/**
 * Which items in the left panel ("the path") can be clicked, and where they go.
 * Pure, so it can be tested and handed to the dev as it is.
 *
 * Rules (designer, 27 Nov 2026):
 * - Only finished steps and sub-steps are links. The step the user is on, and
 *   every step still ahead, are plain text.
 * - Going back to a finished step shows a summary of the answers.
 * - From steps 3 and 4 (Apply on iFAMS), going back to Stage 1 (steps 1 and 2)
 *   first shows a "you are leaving iFAMS" modal.
 * - Once everything is submitted, nothing is a link.
 */

import {
	APPLY_ROUTES,
	editRouteFor,
	type PreviewSectionId,
} from "./apply-routes";

/** Which "you are leaving" modal to show before following a link. */
export type LeaveWarning = "step-1" | "step-2" | "preview";

export type PathLink = {
	href: string;
	/** A step the user has been to but looked away from: "pick up where you left off". */
	resume?: boolean;
	/** Show this modal first. Only set when the user is leaving the iFAMS steps. */
	warn?: LeaveWarning;
};

/** Where the summary of the answers for each finished step lives. */
export const STEP_1_SUMMARY_ROUTE = "/check-if-it-fits/compare-choose";
/**
 * Step 2 opens its summary in the chat ("My next step"): S09f "You are ready
 * to fill in the form", which lists all four Prepare things. It used to open
 * My plan, which switched the user to the My plan tab (bug, 1 Dec 2026).
 */
export const STEP_2_SUMMARY_ROUTE = "/check-if-it-fits/documents/ready";

/** The four "Prepare four things" sub-steps, by label. */
export const PREPARE_SUB_STEP_ROUTES: Record<string, string> = {
	"Medical report": APPLY_ROUTES.medicalReport,
	"Your details": "/check-if-it-fits/your-details/applicant",
	"Relevant persons": "/check-if-it-fits/relevant-persons/overview",
	"Orders and documents": "/check-if-it-fits/orders/choose",
};

/** The 6 form parts of step 3, in order. */
const FORM_PARTS: { section: PreviewSectionId; route: string }[] = [
	{ section: "application-details", route: APPLY_ROUTES.part1 },
	{ section: "your-details", route: APPLY_ROUTES.part2 },
	{ section: "person-details", route: APPLY_ROUTES.part3 },
	{ section: "relevant-persons", route: APPLY_ROUTES.part4 },
	{ section: "orders", route: APPLY_ROUTES.part5Questions },
	{ section: "medical-report", route: APPLY_ROUTES.part6 },
];

export type PathLinkContext = {
	currentStep: 1 | 2 | 3 | 4;
	/**
	 * How far the user got and the last page they were on in each step. Lets a
	 * step they have started, but are not on now, link back to where they left.
	 */
	resume?: {
		furthestStep: 1 | 2 | 3 | 4;
		routes: Partial<Record<number, string>>;
	};
	/** Step 4 sub-step the user is on. */
	step4Task?: "preview" | "submit";
	/** Everything submitted. */
	done?: boolean;
};

type ItemState = "current" | "done" | "not-started" | "waiting";

const clickable = (state: ItemState, ctx: PathLinkContext) =>
	!ctx.done && (state === "done" || state === "waiting");

/**
 * Link for a step the user reached before but is not on now (for example step 2
 * while they look back at step 1). Not for finished steps, which use stepLink.
 */
export function resumeLink(
	number: number,
	state: ItemState,
	ctx: PathLinkContext,
): PathLink | undefined {
	if (ctx.done || state !== "not-started" || !ctx.resume) return undefined;
	if (number > ctx.resume.furthestStep) return undefined;
	const href = ctx.resume.routes[number];
	return href ? { href, resume: true } : undefined;
}

/** Link for a whole step (its title and number). */
export function stepLink(
	number: number,
	state: ItemState,
	ctx: PathLinkContext,
): PathLink | undefined {
	if (!clickable(state, ctx)) return undefined;
	const inApply = ctx.currentStep >= 3;
	switch (number) {
		case 1:
			return {
				href: STEP_1_SUMMARY_ROUTE,
				warn: inApply ? "step-1" : undefined,
			};
		case 2:
			return {
				href: STEP_2_SUMMARY_ROUTE,
				warn: inApply ? "step-2" : undefined,
			};
		case 3:
			// Finished step 3, seen from step 4: back to part 1, then to the preview.
			return { href: editRouteFor("application-details") };
		default:
			return undefined;
	}
}

/** Link for a sub-step: a Prepare task, a form part, or a step 4 task. */
export function subStepLink(
	stepNumber: number,
	index: number,
	label: string,
	state: ItemState,
	ctx: PathLinkContext,
): PathLink | undefined {
	if (!clickable(state, ctx)) return undefined;
	if (stepNumber === 2) {
		const href = PREPARE_SUB_STEP_ROUTES[label];
		return href ? { href } : undefined;
	}
	if (stepNumber === 3) {
		const part = FORM_PARTS[index];
		if (!part) return undefined;
		// On step 4 the user comes back to the preview after changing a part.
		return {
			href: ctx.currentStep === 4 ? editRouteFor(part.section) : part.route,
		};
	}
	if (stepNumber === 4 && index === 0) {
		return {
			href: APPLY_ROUTES.preview,
			warn: ctx.step4Task === "submit" ? "preview" : undefined,
		};
	}
	return undefined;
}
