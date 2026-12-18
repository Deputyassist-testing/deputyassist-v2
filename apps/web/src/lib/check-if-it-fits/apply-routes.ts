/**
 * Routes of the "Apply on iFAMS" steps and the rule for coming back to the
 * preview after an Edit. Pure, so it can be tested and handed to the dev.
 */

export const APPLY_ROUTES = {
	start: "/check-if-it-fits/apply/start",
	part1: "/check-if-it-fits/apply/part-1",
	part2: "/check-if-it-fits/apply/part-2",
	part3: "/check-if-it-fits/apply/part-3",
	part4: "/check-if-it-fits/apply/part-4",
	part5Questions: "/check-if-it-fits/apply/part-5-questions",
	part5Documents: "/check-if-it-fits/apply/part-5-documents",
	part6: "/check-if-it-fits/apply/part-6",
	step4: "/check-if-it-fits/apply/step-4",
	preview: "/check-if-it-fits/apply/preview",
	openingIfams: "/check-if-it-fits/apply/opening-ifams",
	submit: "/check-if-it-fits/apply/submit",
	submitted: "/check-if-it-fits/apply/submitted",
	medicalReport: "/check-if-it-fits/medical-report-guide/plan",
} as const;

const RETURN_PARAM = "returnTo";
const RETURN_VALUE = "preview";

/** The parts the preview's Edit buttons can open. */
export type PreviewSectionId =
	| "application-details"
	| "your-details"
	| "person-details"
	| "relevant-persons"
	| "orders"
	| "medical-report";

const SECTION_ROUTES: Record<PreviewSectionId, string> = {
	"application-details": APPLY_ROUTES.part1,
	"your-details": APPLY_ROUTES.part2,
	"person-details": APPLY_ROUTES.part3,
	"relevant-persons": APPLY_ROUTES.part4,
	orders: APPLY_ROUTES.part5Questions,
	"medical-report": APPLY_ROUTES.part6,
};

/** True when the page was opened from the preview's Edit button. `search` is `location.search`. */
export function isReturningToPreview(search: string): boolean {
	return new URLSearchParams(search).get(RETURN_PARAM) === RETURN_VALUE;
}

/** Where the preview's Edit button for a section goes. */
export function editRouteFor(section: PreviewSectionId): string {
	return `${SECTION_ROUTES[section]}?${RETURN_PARAM}=${RETURN_VALUE}`;
}

/**
 * Where a Back / Save-and-continue button goes.
 * Normal visit: the usual `target`. Opened from the preview: back to the
 * preview, except when `keepEditing` is set (Part 5 has 2 screens, so the
 * first one passes on to the second and keeps the return marker).
 */
export function routeAfter(
	target: string,
	search: string,
	options: { keepEditing?: boolean } = {},
): string {
	if (!isReturningToPreview(search)) return target;
	if (options.keepEditing) return `${target}?${RETURN_PARAM}=${RETURN_VALUE}`;
	return APPLY_ROUTES.preview;
}

/** Where "Go to step 2" takes the user, and how they come back to Part 5 after saving. */
export const STEP_2_RETURN_VALUE = "apply-part-5";

export function step2EditRoute(topicSlug: string): string {
	return `/check-if-it-fits/orders/choose/${topicSlug}?${RETURN_PARAM}=${STEP_2_RETURN_VALUE}`;
}

/** True when a step 2 topic page was opened from Part 5's "Edit". */
export function isReturningToPart5(search: string): boolean {
	return new URLSearchParams(search).get(RETURN_PARAM) === STEP_2_RETURN_VALUE;
}
