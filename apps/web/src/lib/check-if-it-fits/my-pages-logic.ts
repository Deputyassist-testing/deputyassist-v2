/**
 * Copy and rules for the two left-menu pages, "My plan" and "My documents"
 * (Figma section 4101:32527, handoff panel 4457:2). Pure, so it can be tested
 * and handed to the dev as it is. Strings are copied from Figma.
 */

import { TWO_WAYS_ROUTE } from "./check-route";

export type MyPlanState = "step-1" | "step-2" | "step-3" | "submitted";
export type MyDocumentsState = "none" | "some" | "ready" | "submitted";

export type TagTone = "success" | "warning" | "neutral";

export type PlanRow = {
	title: string;
	text: string;
	tag: string;
	tone: TagTone;
	/** One action link. Rows without one ("Later") have none. */
	action?: "continue" | "start" | "see-status" | "add-file";
};

export type PlanGroup = { heading: string; rows: PlanRow[] };

export type PlanNextStep = {
	title: string;
	text: string;
	button: string;
	/** "chat" goes to My next step (the chat), "apply" opens A1-v2, "download" is the PDF. */
	to: "chat" | "apply" | "download";
};

export type AllStepsStatus = "Done" | "In progress" | "Not started";

export type MyPlanContent = {
	heading: string;
	subheading: string;
	nextStep: PlanNextStep;
	groups: PlanGroup[];
	stepsDone: number;
	steps: [AllStepsStatus, AllStepsStatus, AllStepsStatus, AllStepsStatus];
};

export const STEP_NAMES = [
	"Check if it fits",
	"Prepare four things",
	"Fill in the form",
	"Check and submit",
] as const;

// PLACEHOLDER — confirm against Figma: sample data from the Figma frames.
export const SAMPLE_PERSON = "David Tan";
export const SUBMITTED_ON = "21 October 2026";
export const SUBMITTED_AT = "2:41pm";
export const SAVED_AT = "2:14pm";

export function myPlanContent(state: MyPlanState): MyPlanContent {
	switch (state) {
		case "step-1":
			return {
				heading: "You are on step 1 of 4",
				subheading:
					"Steps 1 and 2 are on Deputyship guide. Nothing is sent to the court yet.",
				nextStep: {
					title: "Check if it fits",
					text: "Answer 7 short questions. You are on question 2.",
					button: "Continue in My next step",
					to: "chat",
				},
				groups: [
					{
						heading: "To do now",
						rows: [
							{
								title: "Check if it fits",
								text: "5 questions left. About 5 minutes.",
								tag: "In progress",
								tone: "warning",
								action: "continue",
							},
						],
					},
					{
						heading: "Later, on iFAMS",
						rows: [
							{
								title: "Prepare four things",
								text: "The medical report, your details, relevant persons, and orders and documents.",
								tag: "Later",
								tone: "neutral",
							},
						],
					},
				],
				stepsDone: 0,
				steps: ["In progress", "Not started", "Not started", "Not started"],
			};
		case "step-2":
			return {
				heading: "You are on step 2 of 4",
				subheading:
					"Steps 1 and 2 are on Deputyship guide. Nothing is sent to the court yet.",
				nextStep: {
					title: "Prepare four things",
					text: "2 of 4 done. Add your documents while you wait for the medical report.",
					button: "Continue in My next step",
					to: "chat",
				},
				groups: [
					{
						heading: "Waiting on",
						rows: [
							{
								title: "Medical report",
								text: "Not filed yet. The doctor files it on iFAMS.",
								tag: "Not filed yet",
								tone: "warning",
								action: "see-status",
							},
						],
					},
					{
						heading: "To do now",
						rows: [
							{
								title: "Orders and documents",
								text: "Orders picked. 2 of 4 documents added.",
								tag: "In progress",
								tone: "warning",
								action: "continue",
							},
						],
					},
					{
						heading: "Later, on iFAMS",
						rows: [
							{
								title: "Consent from relevant persons",
								text: `After you submit, the court sends ${SAMPLE_PERSON} a link to give consent.`,
								tag: "Later",
								tone: "neutral",
							},
						],
					},
				],
				stepsDone: 1,
				steps: ["Done", "In progress", "Not started", "Not started"],
			};
		case "step-3":
			return {
				heading: "You are on step 3 of 4",
				subheading:
					"Steps 3 and 4 are on iFAMS, the court’s own system. We fill in the form with you.",
				nextStep: {
					title: "Fill in the form",
					text: "The doctor filed the medical report. Now we fill in the court’s form with you, one part at a time.",
					button: "Start my application",
					to: "apply",
				},
				groups: [
					{
						heading: "To do now",
						rows: [
							{
								title: "Fill in the form",
								text: "Six parts. We filled in most of it from your answers.",
								tag: "Not started",
								tone: "neutral",
								action: "start",
							},
						],
					},
					{
						heading: "Later, on iFAMS",
						rows: [
							{
								title: "Check and submit",
								text: "Preview your application, then submit it on iFAMS.",
								tag: "Later",
								tone: "neutral",
							},
						],
					},
				],
				stepsDone: 2,
				steps: ["Done", "Done", "Not started", "Not started"],
			};
		case "submitted":
			return {
				heading: "You submitted your application",
				subheading: `Submitted on iFAMS on ${SUBMITTED_ON}. The court has it now.`,
				nextStep: {
					title: "The court looks at your application",
					text: "It may ask you for more information, or ask you to come to court.",
					button: "Download your submitted iFAMS form (PDF)",
					to: "download",
				},
				groups: [
					{
						heading: "Waiting on",
						rows: [
							{
								title: "Consent from relevant persons",
								text: `${SAMPLE_PERSON} gets a link by email or SMS to give consent.`,
								tag: "Waiting",
								tone: "warning",
							},
						],
					},
					{
						heading: "To do now",
						rows: [
							{
								title: "Send the document you did not add",
								text: "Bank statement for the second account. The court may contact you for it.",
								tag: "Send later",
								tone: "warning",
								action: "add-file",
							},
						],
					},
					{
						heading: "Later",
						rows: [
							{
								title: "The court’s decision",
								text: "The court tells you its decision.",
								tag: "Later",
								tone: "neutral",
							},
						],
					},
				],
				stepsDone: 4,
				steps: ["Done", "Done", "Done", "Done"],
			};
	}
}

/**
 * UT build (A/B test): My plan on step 2 with the participant's real progress.
 * The Figma frame (step-2 above) is a sample with 2 of 4 things done. In the
 * test nothing but the medical report guide can be opened, so the other three
 * are always "Not started", as on Your plan (S06a / S06b). Row texts and times
 * are the ones on Your plan.
 */
export function utStepTwoContent(guideStarted: boolean): MyPlanContent {
	const base = myPlanContent("step-2");
	const notStarted = (title: string, text: string): PlanRow => ({
		title,
		text,
		tag: "Not started",
		tone: "neutral",
		action: "start",
	});
	const otherThree = [
		notStarted("Your details and the patient’s details", "About 5 minutes."),
		notStarted("Relevant persons", "About 10 minutes."),
		notStarted(
			"Orders and documents",
			"About 20 minutes, plus finding documents.",
		),
	];
	const waitingOn = base.groups.filter((g) => g.heading === "Waiting on");
	return {
		...base,
		nextStep: {
			...base.nextStep,
			text: guideStarted
				? "0 of 4 done. Do the other three while you wait for the medical report."
				: "0 of 4 done. Start with the medical report. It takes the longest.",
		},
		groups: [
			...(guideStarted ? waitingOn : []),
			{
				heading: "To do now",
				rows: guideStarted
					? otherThree
					: [
							notStarted(
								"Medical report",
								"Usually 4 to 12 weeks, plus waiting time.",
							),
							...otherThree,
						],
			},
			{
				heading: "Later, on iFAMS",
				rows: [
					{
						title: "Consent from relevant persons",
						text: "After you submit, the court sends them a link to give consent.",
						tag: "Later",
						tone: "neutral",
					},
				],
			},
		],
	};
}

/** "1 of 4 steps done" — counts steps, not the 4 things in step 2. */
export function stepsDoneText(done: number): string {
	return `${done} of 4 steps done`;
}

// ---------------------------------------------------------------------------
// My documents
// ---------------------------------------------------------------------------

export type DocRow = {
	title: string;
	text: string;
	tag: string;
	tone: TagTone;
	action?: "add-file" | "view" | "see-status";
};

export type DocGroup = { heading: string; rows: DocRow[] };

export type MyDocumentsContent = {
	intro: string;
	groups: DocGroup[];
};

const REPORT_NOT_FILED: DocRow = {
	title: "Medical report (Form 61)",
	text: "The doctor files it on iFAMS. You do not need to add it here.",
	tag: "Not filed yet",
	tone: "warning",
	action: "see-status",
};

const REPORT_FILED: DocRow = {
	title: "Medical report (Form 61)",
	text: "Filed by the doctor on 20 October 2026. Report number MR 123/2026.",
	tag: "Filed",
	tone: "success",
};

const INTRO =
	"Files for your application. Only you can see them until you submit on iFAMS.";

export function myDocumentsContent(
	state: MyDocumentsState,
): MyDocumentsContent {
	switch (state) {
		case "none":
			return {
				intro: INTRO,
				groups: [
					{
						heading: "Add now if you have it",
						rows: [
							{
								title: "The patient’s NRIC",
								text: "A scan or photo of the front and back.",
								tag: "Not added",
								tone: "neutral",
								action: "add-file",
							},
							{
								title: "Your birth certificate",
								text: "Shows how you are related to the patient.",
								tag: "Not added",
								tone: "neutral",
								action: "add-file",
							},
						],
					},
					{
						heading: "Start now, add later",
						rows: [
							{
								title: "Bank statements",
								text: "One for each of the patient’s accounts.",
								tag: "Not added",
								tone: "neutral",
								action: "add-file",
							},
							{
								title: "The patient’s CPF statement",
								text: "From CPF Board.",
								tag: "Not added",
								tone: "neutral",
								action: "add-file",
							},
						],
					},
					{ heading: "Comes later", rows: [REPORT_NOT_FILED] },
				],
			};
		case "some":
			return {
				intro: INTRO,
				groups: [
					{
						heading: "Added",
						rows: [
							{
								title: "The patient’s NRIC",
								text: "1 file added on 18 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
							{
								title: "Your birth certificate",
								text: "1 file added on 18 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
						],
					},
					{
						heading: "Still to add",
						rows: [
							{
								title: "Bank statements",
								text: "1 of 2 accounts added. Add the other one when you have it.",
								tag: "1 of 2 added",
								tone: "warning",
								action: "add-file",
							},
							{
								title: "The patient’s CPF statement",
								text: "From CPF Board.",
								tag: "Not added",
								tone: "neutral",
								action: "add-file",
							},
						],
					},
					{ heading: "Comes later", rows: [REPORT_NOT_FILED] },
				],
			};
		case "ready":
			return {
				intro: INTRO,
				groups: [
					{
						heading: "Added",
						rows: [
							{
								title: "The patient’s NRIC",
								text: "1 file added on 18 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
							{
								title: "Your birth certificate",
								text: "1 file added on 18 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
							{
								title: "Bank statement",
								text: "For the first account. Added on 19 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
							{
								title: "The patient’s CPF statement",
								text: "1 file added on 19 October 2026.",
								tag: "Added",
								tone: "success",
								action: "view",
							},
						],
					},
					{
						heading: "You can send later",
						rows: [
							{
								title: "Bank statement for the second account",
								text: "Not added yet. You can still submit and send it to the court later.",
								tag: "Send later",
								tone: "warning",
								action: "add-file",
							},
						],
					},
					{ heading: "Filed on iFAMS", rows: [REPORT_FILED] },
				],
			};
		case "submitted":
			return {
				intro: `These files were sent with your application on ${SUBMITTED_ON}.`,
				groups: [
					{
						heading: "Sent with your application",
						rows: [
							{
								title: "The patient’s NRIC",
								text: `Sent on ${SUBMITTED_ON}.`,
								tag: "Sent",
								tone: "success",
								action: "view",
							},
							{
								title: "Your birth certificate",
								text: `Sent on ${SUBMITTED_ON}.`,
								tag: "Sent",
								tone: "success",
								action: "view",
							},
							{
								title: "Bank statement",
								text: `For the first account. Sent on ${SUBMITTED_ON}.`,
								tag: "Sent",
								tone: "success",
								action: "view",
							},
							{
								title: "The patient’s CPF statement",
								text: `Sent on ${SUBMITTED_ON}.`,
								tag: "Sent",
								tone: "success",
								action: "view",
							},
						],
					},
					{
						heading: "Send to the court later",
						rows: [
							{
								title: "Bank statement for the second account",
								text: "The court may contact you for it.",
								tag: "Send later",
								tone: "warning",
								action: "add-file",
							},
						],
					},
					{ heading: "Filed on iFAMS", rows: [REPORT_FILED] },
				],
			};
	}
}

/** Pick the plan state: an explicit demo value wins, else where the user is. */
export function planStateFrom(args: {
	override?: string | null;
	reportFiled: boolean;
	startedPrepare: boolean;
}): MyPlanState {
	const o = args.override;
	if (o === "step-1" || o === "step-2" || o === "step-3" || o === "submitted")
		return o;
	if (args.reportFiled) return "step-3";
	return args.startedPrepare ? "step-2" : "step-1";
}

export function documentsStateFrom(args: {
	override?: string | null;
	reportFiled: boolean;
	anyAdded: boolean;
}): MyDocumentsState {
	const o = args.override;
	if (o === "none" || o === "some" || o === "ready" || o === "submitted")
		return o;
	if (args.reportFiled) return "ready";
	return args.anyAdded ? "some" : "none";
}

/**
 * Where "My next step" (the chat) opens, by where the user is. PLACEHOLDER —
 * confirm against Figma: the handoff asks which chat message each step opens.
 */
export function nextStepRoute(state: MyPlanState): string {
	switch (state) {
		case "step-1":
			return TWO_WAYS_ROUTE;
		case "step-2":
			return "/check-if-it-fits/medical-report-guide/plan";
		case "step-3":
			return "/check-if-it-fits/apply/start";
		case "submitted":
			return "/check-if-it-fits/apply/submitted";
	}
}
