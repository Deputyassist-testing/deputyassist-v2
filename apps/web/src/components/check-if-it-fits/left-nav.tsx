"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import {
	createContext,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
} from "react";
import {
	type PathLink,
	type PathLinkContext,
	resumeLink,
	stepLink,
	subStepLink,
} from "../../lib/check-if-it-fits/path-links";
import {
	type PageSubStepState,
	type ResumeInfo,
	subStepKey,
	useRecordSubSteps,
	useStepProgress,
} from "../../lib/check-if-it-fits/progress-state";
import { markStepNavClick, runStepMove } from "../../lib/motion/step-move";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
	SgdsIconButton,
} from "../../lib/sgds/dynamic-components";
import { visuallyHidden } from "./chat-turns";
import { GetHelpIcon } from "./get-help-icon";
import { SidebarNav } from "./sidebar-nav";

/**
 * Left navigation ("the path") for every Deputyship helper screen.
 *
 * Built from the Figma components on "Local assets 🧱" → section
 * "DA components · Left nav (27 Nov 2026)" (4412:901):
 *
 *   DA/Left nav/Step marker   4412:912  → StepMarker
 *   DA/Left nav/Sub-step      4412:939  → SubStep
 *   DA/Left nav/Step          4412:1086 → PathStep
 *   DA/Left nav/Stage         4412:1607 → PathStage
 *   DA/Left nav/Collapsed rail 4412:1684 → CollapsedRail
 *
 * Both shells (steps 1–2 and steps 3–4) render <LeftNavSidebar>, so the path
 * looks and behaves the same on every screen.
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** current | done | not-started, the 3 states of a step (Figma "State"). */
export type StepState = "current" | "done" | "not-started";

/** Sub-steps also have "waiting" (clock icon, e.g. "Not filed yet"). */
export type SubStepState = StepState | "waiting";

export type SubStepItem = {
	label: string;
	state: SubStepState;
	/** Set only for a finished sub-step: where it goes (see path-links.ts). */
	link?: PathLink;
	/** Only for "waiting": the status shown under the label. */
	waitingStatus?: string;
	/** Replaces the status line, e.g. "Pick up where you left off". */
	statusText?: string;
};

export type PathStepItem = {
	number: number;
	title: string;
	state: StepState;
	/** Set only for a finished step: where it goes (see path-links.ts). */
	link?: PathLink;
	/** Grey line under the title, e.g. "Part 3 of 6". Leave out for none. */
	status?: string;
	subSteps?: SubStepItem[];
};

export type PathStageItem = {
	title: string;
	badge: string;
	description: string;
	steps: PathStepItem[];
};

/** Status of the "Medical report" row in the Prepare four things sub-steps. */
export type MedicalReportSubTaskStatus =
	| "not-started"
	| "you-are-here"
	| "not-filed-yet"
	| "filed";
/** Status of the "Your details" row in the Prepare four things sub-steps. */
export type YourDetailsSubTaskStatus = "not-started" | "you-are-here" | "done";
/** Status of the "Relevant persons" row in the Prepare four things sub-steps. */
export type RelevantPersonsSubTaskStatus =
	| "not-started"
	| "you-are-here"
	| "done";
/** Status of the "Orders and documents" row in the Prepare four things sub-steps. */
export type OrdersAndDocumentsSubTaskStatus =
	| "not-started"
	| "you-are-here"
	| "done";

export type PrepareStatuses = {
	medicalReportStatus: MedicalReportSubTaskStatus;
	yourDetailsStatus: YourDetailsSubTaskStatus;
	relevantPersonsStatus: RelevantPersonsSubTaskStatus;
	ordersAndDocumentsStatus: OrdersAndDocumentsSubTaskStatus;
};

/** Where the user is in steps 3 and 4. */
export type ApplyProgress = {
	step: 3 | 4;
	/** Form part 1–6 (step 3 only). */
	part?: number;
	/** Step 4 sub-step the user is on. */
	step4Task?: "preview" | "submit";
	/** Everything submitted (Figma A7-v2). */
	done?: boolean;
};

// ---------------------------------------------------------------------------
// Copy (from the Figma components)
// ---------------------------------------------------------------------------

export const STEP_TITLES = {
	1: "Check if it fits",
	2: "Prepare four things",
	3: "Fill in the form",
	4: "Check and submit",
} as const;

/** Figma DA/Left nav/Stage examples: the 6 parts of the iFAMS form. */
export const FORM_PARTS = [
	"Check what we filled in",
	"Check your details",
	"The patient’s details",
	"Relevant persons and consent",
	"Why you need the orders",
	"Medical report",
] as const;

const STEP_4_TASKS = ["Preview your application", "Submit on iFAMS"] as const;

const STATUS_TEXT: Record<Exclude<SubStepState, "waiting">, string> = {
	current: "You are here",
	done: "Done",
	"not-started": "Not started",
};

// ---------------------------------------------------------------------------
// PathAnchor — a finished step or sub-step is a real link (keyboard and screen
// reader users can reach it). When the link has a `warn`, the shell shows a
// "you are leaving iFAMS" modal first, so the click is handed to it.
// ---------------------------------------------------------------------------

const LeaveContext = createContext<((link: PathLink) => void) | undefined>(
	undefined,
);

function PathAnchor({
	link,
	decorative = false,
	style,
	children,
}: {
	link: PathLink;
	/** The number circle repeats the title link, so keep it out of the tab order. */
	decorative?: boolean;
	style?: CSSProperties;
	children: ReactNode;
}) {
	const onLeave = useContext(LeaveContext);
	return (
		<Link
			href={link.href}
			className="da-path-link"
			tabIndex={decorative ? -1 : undefined}
			aria-hidden={decorative ? true : undefined}
			onClick={(event) => {
				if (link.warn && onLeave) {
					event.preventDefault();
					onLeave(link);
				}
			}}
			style={style}
		>
			{children}
		</Link>
	);
}

// ---------------------------------------------------------------------------
// StepMarker — DA/Left nav/Step marker (4412:912)
// ---------------------------------------------------------------------------

export function StepMarker({
	number,
	state,
}: {
	number: number;
	state: StepState;
}) {
	const current = state === "current";
	return (
		<span
			aria-hidden="true"
			className={state === "done" ? "da-step-marker-done" : undefined}
			// Read by the step easing (lib/motion/step-move.ts).
			data-step-marker={number}
			data-state={state}
			style={{
				boxSizing: "border-box",
				width: "32px",
				height: "32px",
				flexShrink: 0,
				borderRadius: "999px",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				fontSize: "14px",
				lineHeight: "20px",
				fontWeight: 600,
				// Figma: Current = sgds/stepper/active-bg, Done and Not started =
				// sgds/surface-default with a 2px inside stroke.
				backgroundColor: current
					? "var(--sgds-primary-color-default)"
					: "var(--sgds-surface-default)",
				border: current
					? "none"
					: state === "done"
						? "2px solid var(--sgds-primary-color-default)"
						: "2px solid var(--sgds-border-color-muted)",
				color: current
					? "var(--sgds-color-fixed-light, white)"
					: state === "done"
						? "var(--sgds-primary-color-default)"
						: "var(--sgds-color-subtle)",
				// Figma "Viewing ring": 40px, soft fill then a 2px purple ring.
				boxShadow: current
					? "0 0 0 2px var(--sgds-primary-surface-muted), 0 0 0 4px var(--sgds-primary-color-default)"
					: "none",
			}}
		>
			<span data-marker-num="">{number}</span>
		</span>
	);
}

// ---------------------------------------------------------------------------
// SubStep — DA/Left nav/Sub-step (4412:939)
// ---------------------------------------------------------------------------

/**
 * Figma Sub-step markers (27 Nov): Not started is a grey dashed circle
 * (color-subtle); Current is a purple dashed circle with a soft purple fill
 * (primary/surface-muted), so it differs by lightness as well as colour.
 * 13.33px across (same as the check-circle-fill tick), 1.5px stroke inside,
 * dashes 2.5 on / 2 off. Drawn as SVG so the dashes match Figma exactly.
 */
function DashedCircle({ filled }: { filled: boolean }) {
	return (
		<svg
			width="13.33"
			height="13.33"
			viewBox="0 0 13.33 13.33"
			aria-hidden="true"
			focusable="false"
		>
			<circle
				cx="6.665"
				cy="6.665"
				r="5.915"
				fill={filled ? "var(--sgds-primary-surface-muted)" : "none"}
				stroke="currentColor"
				strokeWidth="1.5"
				strokeDasharray="2.5 2"
			/>
		</svg>
	);
}

export function SubStep({
	label,
	state,
	waitingStatus,
	statusText,
	link,
}: SubStepItem) {
	const current = state === "current";
	const status =
		statusText ??
		(state === "waiting"
			? (waitingStatus ?? "Not filed yet")
			: STATUS_TEXT[state]);
	return (
		<li
			aria-current={current ? "step" : undefined}
			// Read by the sub-step easing (lib/motion/step-move.ts).
			data-substep={label}
			style={{
				// SGDS reboot adds margins to every <li> (pitfall #22).
				margin: 0,
				display: "flex",
				alignItems: "flex-start",
				gap: "8px",
			}}
		>
			<span
				aria-hidden="true"
				data-substep-marker={label}
				data-state={state}
				style={{
					width: "16px",
					height: "24px",
					flexShrink: 0,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color:
						current || state === "done"
							? "var(--sgds-primary-color-default)"
							: "var(--sgds-color-subtle)",
				}}
			>
				{state === "done" ? (
					<SgdsIcon name="check-circle-fill" size="sm" />
				) : state === "waiting" ? (
					<SgdsIcon name="clock" size="sm" />
				) : (
					<DashedCircle filled={current} />
				)}
			</span>
			{(() => {
				const text = (
					<>
						<span
							className="da-path-link-label"
							style={{
								fontSize: "16px",
								lineHeight: "24px",
								fontWeight: current ? 600 : 400,
								color: current
									? "var(--sgds-primary-color-default)"
									: "var(--sgds-color-default)",
							}}
						>
							{label}
						</span>
						<span
							data-substep-status=""
							style={{
								fontSize: "14px",
								lineHeight: "20px",
								color: current
									? "var(--sgds-primary-color-default)"
									: "var(--sgds-color-subtle)",
							}}
						>
							{status}
						</span>
					</>
				);
				const column: CSSProperties = {
					display: "flex",
					flexDirection: "column",
					minWidth: 0,
				};
				return link ? (
					<PathAnchor link={link} style={column}>
						{text}
					</PathAnchor>
				) : (
					<span style={column}>{text}</span>
				);
			})()}
		</li>
	);
}

// ---------------------------------------------------------------------------
// PathStep — DA/Left nav/Step (4412:1086)
// ---------------------------------------------------------------------------

const STEP_STATE_TEXT: Record<StepState, string> = {
	current: "current step",
	done: "done",
	"not-started": "not started",
};

export function PathStep({
	step,
	isLast,
}: {
	step: PathStepItem;
	/** Last step of a stage: no connector line under the marker. */
	isLast: boolean;
}) {
	const subSteps = step.subSteps ?? [];
	const hasSubSteps = subSteps.length > 0;
	const currentHere =
		step.state === "current" && !subSteps.some((s) => s.state === "current");
	return (
		<li
			className="da-path-step"
			aria-current={currentHere ? "step" : undefined}
			style={{
				display: "flex",
				gap: "12px",
				alignItems: "flex-start",
				margin: 0,
			}}
		>
			{/* Rail: marker, 4px gap, then the connector line, stopping 8px above
          the next marker. */}
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: "4px",
					alignSelf: "stretch",
					paddingBottom: isLast ? 0 : "8px",
				}}
			>
				{step.link ? (
					<PathAnchor
						link={step.link}
						decorative
						style={{ display: "flex", borderRadius: "999px" }}
					>
						<StepMarker number={step.number} state={step.state} />
					</PathAnchor>
				) : (
					<StepMarker number={step.number} state={step.state} />
				)}
				{isLast ? null : (
					<span
						aria-hidden="true"
						style={{
							width: "2px",
							flex: "1 0 0",
							minHeight: "12px",
							// Purple after a Done step, otherwise border-color-muted.
							backgroundColor:
								step.state === "done"
									? "var(--sgds-primary-color-default)"
									: "var(--sgds-border-color-muted)",
						}}
					/>
				)}
			</div>
			<div
				data-step-body={step.number}
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "2px",
					flex: "1 0 0",
					minWidth: 0,
					padding: isLast
						? "4px 0 0"
						: hasSubSteps
							? "4px 0 16px"
							: "4px 0 28px",
				}}
			>
				<p
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{/* PLACEHOLDER — confirm against Figma: screen reader text for the
              step number and state (the marker itself is hidden). Logged in
              docs/specs/missing-aria-labels.md. */}
					{(() => {
						const title = (
							<>
								<span style={visuallyHidden}>Step {step.number}: </span>
								<span className="da-path-link-label">{step.title}</span>
								{step.status ? null : (
									<span style={visuallyHidden}>
										, {STEP_STATE_TEXT[step.state]}
									</span>
								)}
							</>
						);
						return step.link ? (
							<PathAnchor link={step.link}>{title}</PathAnchor>
						) : (
							title
						);
					})()}
				</p>
				{step.status ? (
					<span
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
						}}
					>
						{step.status}
					</span>
				) : null}
				{hasSubSteps ? (
					// Wrapper the step easing opens from height 0 (step-move.ts).
					<div
						data-substeps-for={step.number}
						className={
							step.state === "current" ? "da-substeps-current" : undefined
						}
					>
						<ol
							style={{
								listStyle: "none",
								display: "flex",
								flexDirection: "column",
								gap: "12px",
								margin: 0,
								padding: "12px 0 0",
							}}
						>
							{subSteps.map((subStep) => (
								<SubStep key={subStep.label} {...subStep} />
							))}
						</ol>
					</div>
				) : null}
			</div>
		</li>
	);
}

// ---------------------------------------------------------------------------
// PathStage — DA/Left nav/Stage (4412:1607)
// ---------------------------------------------------------------------------

export function PathStage({
	stage,
	open,
	previous = false,
	selected = false,
}: {
	stage: PathStageItem;
	/** Expanded=True. The user can still open or close it. */
	open: boolean;
	/** A finished stage (Figma State=Previous): quieter, with hover. */
	previous?: boolean;
	/** Previous stage the user has opened (Figma State=Previous selected). */
	selected?: boolean;
}) {
	return (
		<SgdsAccordionItem
			open={open}
			ariaLabel={stage.title}
			className={
				previous
					? `da-stage da-stage-previous${selected ? " da-stage-selected" : ""}`
					: "da-stage"
			}
		>
			<div slot="header">{stage.title}</div>
			<div
				slot="content"
				style={
					{
						display: "flex",
						flexDirection: "column",
						gap: "16px",
						// Figma: the Stage tag sits right under the header; cancel the
						// 8px top padding SGDS puts on the accordion body.
						marginTop: "-8px",
						// The previous-stage styles change --sgds-color-default for the
						// header title only; keep the body text its normal colour.
						"--sgds-color-default": "var(--sgds-gray-1000)",
					} as CSSProperties
				}
			>
				<SgdsBadge variant="neutral" outlined>
					{stage.badge}
				</SgdsBadge>
				<p
					className="da-stage-description"
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{stage.description}
				</p>
				<ol
					aria-label={`${stage.title} steps`}
					style={{
						listStyle: "none",
						display: "flex",
						flexDirection: "column",
						margin: 0,
						padding: 0,
					}}
				>
					{stage.steps.map((step, index) => (
						<PathStep
							key={step.number}
							step={step}
							isLast={index === stage.steps.length - 1}
						/>
					))}
				</ol>
			</div>
		</SgdsAccordionItem>
	);
}

// ---------------------------------------------------------------------------
// CollapsedRail — DA/Left nav/Collapsed rail (4412:1684)
// ---------------------------------------------------------------------------

export function CollapsedRail({
	currentStep,
	done = false,
	links = {},
	furthestStep = 1,
}: {
	currentStep: 1 | 2 | 3 | 4;
	/** Furthest step reached, so passed steps show Done while looking back. */
	furthestStep?: number;
	/** Everything finished: all 4 markers show as Done. */
	done?: boolean;
	/** Finished steps that can be clicked (see path-links.ts). */
	links?: Partial<Record<number, PathLink>>;
}) {
	const stateOf = (n: number): StepState =>
		done || n < currentStep || (n > currentStep && n < furthestStep)
			? "done"
			: n === currentStep
				? "current"
				: "not-started";
	const group = (numbers: [number, number]) => (
		<li style={{ margin: 0 }}>
			<ol
				style={{
					listStyle: "none",
					margin: 0,
					padding: 0,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: "6px",
				}}
			>
				{numbers.map((n, i) => {
					const state = stateOf(n);
					return (
						<li
							key={n}
							aria-current={state === "current" ? "step" : undefined}
							style={{
								margin: 0,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "6px",
							}}
						>
							{(() => {
								const link = links[n];
								const marker = (
									<>
										<StepMarker number={n} state={state} />
										{/* PLACEHOLDER — confirm against Figma: accessible name for
                        each rail number. Logged in
                        docs/specs/missing-aria-labels.md. */}
										<span style={visuallyHidden}>
											Step {n}, {STEP_TITLES[n as 1 | 2 | 3 | 4]},{" "}
											{STEP_STATE_TEXT[state]}
											{link?.resume ? ". Pick up where you left off" : ""}
										</span>
									</>
								);
								return link ? (
									<PathAnchor
										link={link}
										style={{ display: "flex", borderRadius: "999px" }}
									>
										{marker}
									</PathAnchor>
								) : (
									marker
								);
							})()}
							{i === 0 ? (
								<span
									aria-hidden="true"
									style={{
										width: "2px",
										height: "16px",
										backgroundColor:
											state === "done"
												? "var(--sgds-primary-color-default)"
												: "var(--sgds-border-color-muted)",
									}}
								/>
							) : null}
						</li>
					);
				})}
			</ol>
		</li>
	);
	return (
		<ol
			aria-label="Your 4 steps"
			style={{
				listStyle: "none",
				margin: 0,
				padding: "4px 0",
				width: "40px",
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: "12px",
			}}
		>
			{group([1, 2])}
			<li
				aria-hidden="true"
				style={{
					margin: 0,
					width: "32px",
					height: "1px",
					backgroundColor: "var(--sgds-border-color-muted)",
				}}
			/>
			{group([3, 4])}
		</ol>
	);
}

// ---------------------------------------------------------------------------
// Building the two stages from where the user is
// ---------------------------------------------------------------------------

function prepareSubSteps(s: PrepareStatuses): SubStepItem[] {
	const simple = (
		label: string,
		status: "not-started" | "you-are-here" | "done",
	): SubStepItem => ({
		label,
		state:
			status === "you-are-here"
				? "current"
				: status === "done"
					? "done"
					: "not-started",
	});
	return [
		{
			label: "Medical report",
			state:
				s.medicalReportStatus === "you-are-here"
					? "current"
					: s.medicalReportStatus === "not-filed-yet"
						? "waiting"
						: s.medicalReportStatus === "filed"
							? "done"
							: "not-started",
			waitingStatus: "Not filed yet",
		},
		simple("Your details", s.yourDetailsStatus),
		simple("Relevant persons", s.relevantPersonsStatus),
		simple("Orders and documents", s.ordersAndDocumentsStatus),
	];
}

/** Form part states on steps 3–4: parts before the one the user is on are done. */
const formPartStates = (currentStep: number, apply?: ApplyProgress) =>
	FORM_PARTS.map(
		(_, i): SubStepState =>
			currentStep === 4 ? "done" : stepState(i + 1, apply?.part ?? 1),
	);

/**
 * The sub-step states this screen gives the step the user is on, so the left
 * panel can remember them (progress-state.tsx). Step 4 has only 2 tasks with
 * their own warning, so it is not remembered.
 */
export function screenSubStepStates(
	currentStep: 1 | 2 | 3 | 4,
	prepare?: PrepareStatuses,
	apply?: ApplyProgress,
): { step: 2 | 3; states: PageSubStepState[] } | undefined {
	if (currentStep === 2 && prepare) {
		return { step: 2, states: prepareSubSteps(prepare).map((s) => s.state) };
	}
	if (currentStep === 3 || currentStep === 4) {
		return { step: 3, states: formPartStates(currentStep, apply) };
	}
	return undefined;
}

/**
 * Each screen gives fixed statuses for the normal path through the flow. After
 * the user jumps back to an earlier sub-step, keep what they already did:
 * finished sub-steps stay Done, and one they were on but did not finish offers
 * "Pick up where you left off" (same as a whole step, 30 Nov 2026).
 */
export function withRememberedSubSteps(
	stepNumber: number,
	subSteps: SubStepItem[],
	resume?: ResumeInfo,
): SubStepItem[] {
	const memory = resume?.subSteps;
	if (!memory) return subSteps;
	return subSteps.map((sub, index) => {
		if (sub.state !== "not-started") return sub;
		const seen = memory[subStepKey(stepNumber, index)];
		if (!seen) return sub;
		if (seen.state === "done") return { ...sub, state: "done" };
		if (seen.state === "waiting") return { ...sub, state: "waiting" };
		return seen.route
			? {
					...sub,
					statusText: "Pick up where you left off",
					link: { href: seen.route, resume: true },
				}
			: sub;
	});
}

/**
 * State of a whole step in the path. A step the user got past is "done", even
 * when they are looking at an earlier step. Only the furthest step they reached
 * stays "not-started", and that one gets the "pick up where you left off" link.
 */
export const pathStepState = (
	n: number,
	current: number,
	done = false,
	furthest = 1,
): StepState => {
	const base = stepState(n, current, done);
	return base === "not-started" && n < furthest ? "done" : base;
};

const stepState = (n: number, current: number, done = false): StepState =>
	done || n < current ? "done" : n === current ? "current" : "not-started";

/**
 * Stage 1 · Get ready and Stage 2 · Apply on iFAMS, for the step the user is
 * on. Follows the Figma screens:
 * - Steps 1–2 (S04 onwards): Prepare four things shows its "x of 4 done" and
 *   sub-steps only while it is the current step.
 * - Steps 3–4 (A1-v2 onwards): both Stage 2 steps show their sub-steps.
 */
export function buildPath({
	currentStep,
	prepare,
	apply,
	resume,
}: {
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
	/** Where the user left off in steps they have started but are not on now. */
	resume?: ResumeInfo;
}): [PathStageItem, PathStageItem] {
	const done = apply?.done ?? false;
	const furthest = resume?.furthestStep ?? 1;
	const ctx: PathLinkContext = {
		currentStep,
		step4Task: apply?.step4Task,
		done,
		resume,
	};
	/** Adds the link to a finished step or sub-step (none for current / ahead). */
	const withLink = (step: PathStepItem): PathStepItem => {
		const resumeTo = resumeLink(step.number, step.state, ctx);
		return {
			...withLinkBase(step),
			link: stepLink(step.number, step.state, ctx) ?? resumeTo,
			status: resumeTo ? "Pick up where you left off" : step.status,
		};
	};
	const withLinkBase = (step: PathStepItem): PathStepItem => ({
		...step,
		link: stepLink(step.number, step.state, ctx),
		subSteps: step.subSteps?.map((sub, index) => ({
			...sub,
			link:
				sub.link ?? subStepLink(step.number, index, sub.label, sub.state, ctx),
		})),
	});

	const step2: PathStepItem = {
		number: 2,
		title: STEP_TITLES[2],
		state: pathStepState(2, currentStep, false, furthest),
	};
	if (currentStep === 2 && prepare) {
		const subSteps = withRememberedSubSteps(
			2,
			prepareSubSteps(prepare),
			resume,
		);
		step2.subSteps = subSteps;
		step2.status = `${subSteps.filter((s) => s.state === "done").length} of 4 done`;
	}

	const step3: PathStepItem = {
		number: 3,
		title: STEP_TITLES[3],
		state: pathStepState(3, currentStep, done, furthest),
	};
	const step4: PathStepItem = {
		number: 4,
		title: STEP_TITLES[4],
		state: pathStepState(4, currentStep, done, furthest),
	};
	if (currentStep >= 3) {
		const part = apply?.part ?? 1;
		const inStep4 = currentStep === 4;
		step3.status = inStep4 ? "All 6 parts checked" : `Part ${part} of 6`;
		const partStates = formPartStates(currentStep, apply);
		step3.subSteps = withRememberedSubSteps(
			3,
			FORM_PARTS.map((label, i) => ({ label, state: partStates[i] })),
			resume,
		);
		const task = done ? 3 : apply?.step4Task === "submit" ? 2 : 1;
		step4.status = !inStep4
			? "Not started"
			: done
				? "2 of 2 done"
				: `${task - 1} of 2 done`;
		step4.subSteps = STEP_4_TASKS.map((label, i) => ({
			label,
			state: inStep4 ? stepState(i + 1, task) : "not-started",
		}));
	}

	return [
		{
			title: "Get ready",
			badge: "Stage 1",
			description: "Nothing is sent to the court yet.",
			steps: [
				withLink({
					number: 1,
					title: STEP_TITLES[1],
					state: stepState(1, currentStep),
				}),
				withLink(step2),
			],
		},
		{
			title: "Apply on iFAMS",
			badge: "Stage 2",
			description: "iFAMS is the court’s own system.",
			steps: [withLink(step3), withLink(step4)],
		},
	];
}

// ---------------------------------------------------------------------------
// LeftNavSidebar — the whole left panel (expanded or collapsed)
// ---------------------------------------------------------------------------

const SIDEBAR_WIDTH = "288px";
/** Collapsed icon rail width — Figma "SGDS Sidebar" (sidebar-l1). */
const SIDEBAR_COLLAPSED_WIDTH = "72px";

// The shells fill the window below the 28px masthead. The sidebar stays put
// and scrolls inside itself only if its content is taller than the window.
const sidebarStyle: CSSProperties = {
	width: SIDEBAR_WIDTH,
	flexShrink: 0,
	display: "flex",
	flexDirection: "column",
	gap: "var(--sgds-gap-lg)",
	padding: "var(--sgds-padding-lg) 0",
	boxSizing: "border-box",
	height: "100%",
	overflowY: "auto",
};

const collapsedSidebarStyle: CSSProperties = {
	...sidebarStyle,
	width: SIDEBAR_COLLAPSED_WIDTH,
	alignItems: "center",
};

/**
 * Expand / collapse motion (globals.css section 8). The frame's width eases
 * between 72px and 288px with --ease-standard; the panel inside keeps its
 * final width, so it is revealed (or covered) by the frame, and its contents
 * fade in once the frame has started moving. Off for reduced motion.
 */
function LeftNavFrame({
	collapsed,
	animate,
	children,
}: {
	collapsed: boolean;
	/** False on first load, so screens don't animate when they open. */
	animate: boolean;
	children: ReactNode;
}) {
	return (
		<div
			className="da-left-nav"
			style={{
				width: collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH,
				flexShrink: 0,
				// The moving step circle is placed against this frame.
				position: "relative",
				height: "100%",
				overflow: "hidden",
				borderRight: "1px solid var(--sgds-border-color-muted)",
				backgroundColor: "var(--sgds-surface-default)",
			}}
		>
			<div
				// A new key on each switch restarts the fade.
				key={collapsed ? "collapsed" : "expanded"}
				className={animate ? "da-left-nav-content" : undefined}
				style={{ height: "100%" }}
			>
				{children}
			</div>
		</div>
	);
}

export function LeftNavSidebar({
	currentStep,
	prepare,
	apply,
	collapsed,
	onToggleCollapsed,
	onHelp,
	onLeave,
}: {
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
	collapsed: boolean;
	onToggleCollapsed: () => void;
	onHelp?: () => void;
	/**
	 * Called instead of following a link that has a `warn` (leaving the iFAMS
	 * steps). The shell shows the matching modal, then goes to `link.href`.
	 */
	onLeave?: (link: PathLink) => void;
}) {
	const done = apply?.done ?? false;
	const pathname = usePathname();
	const resume = useStepProgress(currentStep, pathname);
	const screenSubSteps = screenSubStepStates(currentStep, prepare, apply);
	useRecordSubSteps(
		screenSubSteps?.step ?? 2,
		screenSubSteps?.states,
		pathname,
	);
	const toggled = useRef(false);
	const frameRef = useRef<HTMLDivElement>(null);

	// The button you pressed is swapped for its opposite (Expand ↔ Collapse),
	// so move keyboard focus to the new one instead of losing it.
	useEffect(() => {
		if (!toggled.current) return;
		const name = collapsed ? "sidebar-expand" : "sidebar-collapse";
		// SGDS buttons load client-side, so the new one can take a few frames to
		// appear. Focus the real <button> inside it.
		let frame = 0;
		let tries = 0;
		const tryFocus = () => {
			const host = frameRef.current?.querySelector(
				`sgds-icon-button[name="${name}"]`,
			);
			const inner = host?.shadowRoot?.querySelector("button");
			if (inner) {
				inner.focus();
			} else if (tries++ < 30) {
				frame = requestAnimationFrame(tryFocus);
			}
		};
		tryFocus();
		return () => cancelAnimationFrame(frame);
	}, [collapsed]);

	// Step easing: the Current circle slides from the step the user left (or
	// their sub-steps open and close). See lib/motion/step-move.ts.
	const collapsedRef = useRef(collapsed);
	collapsedRef.current = collapsed;
	const stepRef = useRef(currentStep);
	useLayoutEffect(() => {
		const nav = frameRef.current?.querySelector<HTMLElement>(".da-left-nav");
		if (!nav) return;
		return runStepMove(nav, stepRef.current, collapsedRef.current);
	}, []);
	useEffect(() => {
		const nav = frameRef.current?.querySelector<HTMLElement>(".da-left-nav");
		if (!nav) return;
		const onClick = (event: MouseEvent) => {
			const target = event.target as Element | null;
			if (target?.closest?.(".da-path-link")) {
				markStepNavClick(nav, collapsedRef.current);
			}
		};
		nav.addEventListener("click", onClick, true);
		return () => nav.removeEventListener("click", onClick, true);
	}, []);

	const toggle = () => {
		toggled.current = true;
		onToggleCollapsed();
	};

	return (
		<LeaveContext.Provider value={onLeave}>
			<div ref={frameRef} style={{ display: "contents" }}>
				<LeftNavFrame collapsed={collapsed} animate={toggled.current}>
					{collapsed ? (
						<CollapsedPanel
							currentStep={currentStep}
							done={done}
							apply={apply}
							resume={resume}
							onExpand={toggle}
							onHelp={onHelp}
						/>
					) : (
						<ExpandedPanel
							currentStep={currentStep}
							prepare={prepare}
							apply={apply}
							resume={resume}
							onCollapse={toggle}
							onHelp={onHelp}
						/>
					)}
				</LeftNavFrame>
			</div>
		</LeaveContext.Provider>
	);
}

function CollapsedPanel({
	currentStep,
	done,
	apply,
	resume,
	onExpand,
	onHelp,
}: {
	currentStep: 1 | 2 | 3 | 4;
	done: boolean;
	apply?: ApplyProgress;
	resume?: ResumeInfo;
	onExpand: () => void;
	onHelp?: () => void;
}) {
	const ctx: PathLinkContext = {
		currentStep,
		step4Task: apply?.step4Task,
		done,
		resume,
	};
	const links: Partial<Record<number, PathLink>> = {};
	for (const n of [1, 2, 3, 4]) {
		const state: StepState = pathStepState(
			n,
			currentStep,
			done,
			resume?.furthestStep,
		);
		const link = stepLink(n, state, ctx) ?? resumeLink(n, state, ctx);
		if (link) links[n] = link;
	}
	return (
		<aside style={collapsedSidebarStyle} aria-label="Deputyship helper navigation">
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					gap: "var(--sgds-gap-md)",
				}}
			>
				<SgdsIconButton
					variant="ghost"
					name="sidebar-expand"
					ariaLabel="Expand sidebar"
					onClick={onExpand}
				/>
				<span
					aria-hidden="true"
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						width: "40px",
						height: "40px",
						color: "var(--sgds-primary-color-default)",
					}}
				>
					<SgdsIcon name="star-ai" size="md" />
				</span>
			</div>
			<SidebarNav variant="rail" />
			<CollapsedRail
				currentStep={currentStep}
				done={done}
				links={links}
				furthestStep={resume?.furthestStep}
			/>
			<div style={{ marginTop: "auto" }}>
				<SgdsIconButton
					variant="outline"
					name="life-buoy"
					ariaLabel="Get help from a person"
					onClick={onHelp}
				/>
			</div>
		</aside>
	);
}

function ExpandedPanel({
	currentStep,
	prepare,
	apply,
	resume,
	onCollapse,
	onHelp,
}: {
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
	resume?: ResumeInfo;
	onCollapse: () => void;
	onHelp?: () => void;
}) {
	const [stageOne, stageTwo] = buildPath({
		currentStep,
		prepare,
		apply,
		resume,
	});
	const inStageOne = currentStep <= 2;
	// Looking back from Stage 2: keep the stage that holds the unfinished step
	// open, so the "pick up" link is visible.
	const stageTwoOpen =
		!inStageOne || (resume !== undefined && resume.furthestStep >= 3);

	return (
		<aside style={sidebarStyle} aria-label="Deputyship helper navigation">
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "0 var(--sgds-padding-xs) 0 var(--sgds-padding-md)",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					{/* Logo sparkle in brand purple (3 Nov). */}
					<SgdsIcon
						name="star-ai"
						size="md"
						style={{ color: "var(--sgds-primary-color-default)" }}
					/>
					<strong
						style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}
					>
						Deputyship helper
					</strong>
				</div>
				<SgdsIconButton
					variant="ghost"
					name="sidebar-collapse"
					ariaLabel="Collapse sidebar"
					onClick={onCollapse}
				/>
			</div>

			<SidebarNav
				variant="expanded"
				style={{ padding: "0 var(--sgds-padding-xs)" }}
			/>

			{/* Figma "Path": 256px wide, 16px in from each side. The stage that
          holds the current step opens by default. */}
			{/* Repo QA #8 (1 Dec): Figma "Path" sits at y 262 and its stage body
          at y 270 (8px in), so the stage header starts 18px lower than the
          SGDS default here. */}
			<nav
				aria-label="Application steps"
				style={{ padding: "18px var(--sgds-padding-md) 0" }}
			>
				<SgdsAccordion>
					{/* Stage 1 is "previous" once the user is on step 3 or 4. */}
					<PathStage
						stage={stageOne}
						open={inStageOne}
						previous={!inStageOne}
					/>
					<PathStage stage={stageTwo} open={stageTwoOpen} />
				</SgdsAccordion>
			</nav>

			{/* Figma "Help card": small outline button, 40px tall, 224px wide, 32px
          in from the sidebar edges. */}
			<div style={{ marginTop: "auto", padding: "0 var(--sgds-padding-2-xl)" }}>
				<SgdsButton
					variant="outline"
					size="sm"
					fullWidth
					ariaLabel="Get help from a person"
					onClick={onHelp}
				>
					<GetHelpIcon slot="leftIcon" />
					Get help from a person
				</SgdsButton>
			</div>
		</aside>
	);
}
