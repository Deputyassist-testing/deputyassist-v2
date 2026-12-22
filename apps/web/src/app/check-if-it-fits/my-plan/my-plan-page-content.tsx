"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { cardStyle } from "../../../components/check-if-it-fits/check-if-it-fits-shell";
import {
	DocumentRowButton,
	DocumentRowCard,
} from "../../../components/check-if-it-fits/document-row-card";
import type {
	ApplyProgress,
	PrepareStatuses,
} from "../../../components/check-if-it-fits/left-nav";
import {
	MyGroup,
	MyPageShell,
	myPageTextStyle,
} from "../../../components/check-if-it-fits/my-pages-shell";
import { TWO_WAYS_ROUTE } from "../../../lib/check-if-it-fits/check-route";
import { useDocuments } from "../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../lib/check-if-it-fits/medical-report-guide-state";
import {
	type AllStepsStatus,
	myPlanContent,
	type PlanRow,
	planStateFrom,
	STEP_NAMES,
	stepsDoneText,
	utStepTwoContent,
} from "../../../lib/check-if-it-fits/my-pages-logic";
import { UT_SCOPE_ON } from "../../../lib/check-if-it-fits/ut-scope";
import { SgdsBadge, SgdsButton } from "../../../lib/sgds/dynamic-components";

const STEP_BADGE: Record<AllStepsStatus, "success" | "warning" | "neutral"> = {
	Done: "success",
	"In progress": "warning",
	"Not started": "neutral",
};

// "My next step" is the chat. PLACEHOLDER — confirm against Figma: where
// "Continue" goes is an open question in the handoff ("the chat message for
// that task?"). Step 1 goes to S04-10 Two ways to apply, steps 2 and 3 to the plan
// chat for Prepare four things.
const CHAT_ROUTE: Record<string, string> = {
	"step-1": TWO_WAYS_ROUTE,
	"step-2": "/check-if-it-fits/medical-report-guide/plan",
	"step-3": "/check-if-it-fits/apply/start",
};

export function MyPlanPageContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { reportFiled, planStatus } = useMedicalReportGuide();
	const { documents, hasContinuedDocuments } = useDocuments();
	const headingRef = useRef<HTMLHeadingElement>(null);

	const anyAdded = Object.values(documents).some((file) => file.added);
	const state = planStateFrom({
		override: searchParams.get("state"),
		reportFiled,
		// UT build: the test starts in step 2 (Your plan), so My plan opens at
		// step 2, as in Figma screen 8 of the A/B flow (5347:65029).
		startedPrepare: UT_SCOPE_ON || anyAdded || hasContinuedDocuments,
	});
	// UT build: show what the participant has really done, not the Figma sample
	// ("2 of 4 done"), so My plan matches Your plan. `?state=` still shows the
	// sample frames.
	const showRealProgress =
		UT_SCOPE_ON && state === "step-2" && !searchParams.get("state");
	const guideStarted = planStatus === "in-progress";
	const content = showRealProgress
		? utStepTwoContent(guideStarted)
		: myPlanContent(state);
	const submitted = state === "submitted";

	// Opening a page from the left menu: focus goes to the page heading.
	useEffect(() => {
		headingRef.current?.focus({ preventScroll: true });
	}, []);

	const goToChat = () => {
		if (state === "step-3") router.push("/check-if-it-fits/apply/start");
		else router.push(CHAT_ROUTE[state] ?? TWO_WAYS_ROUTE);
	};

	const runAction = (action: PlanRow["action"]) => {
		switch (action) {
			case "continue":
			case "start":
				return goToChat();
			case "see-status":
				return router.push(
					reportFiled
						? "/check-if-it-fits/documents/ready"
						: "/check-if-it-fits/documents/medical-report-status",
				);
			case "add-file":
				return router.push("/check-if-it-fits/documents/overview");
		}
	};

	const nav = leftNavFor(state);
	const { currentStep, apply } = nav;
	const prepare: PrepareStatuses | undefined = showRealProgress
		? {
				medicalReportStatus: guideStarted ? "not-filed-yet" : "not-started",
				yourDetailsStatus: "not-started",
				relevantPersonsStatus: "not-started",
				ordersAndDocumentsStatus: "not-started",
			}
		: nav.prepare;

	return (
		<MyPageShell
			title="My plan"
			icon="list"
			currentStep={currentStep}
			prepare={prepare}
			apply={apply}
			submitted={submitted}
		>
			<div
				style={{
					display: "flex",
					alignItems: "flex-start",
					justifyContent: "center",
					gap: "32px",
					padding: "24px 32px 64px",
				}}
			>
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "24px",
						flex: "1 1 0",
						maxWidth: "640px",
						minWidth: 0,
					}}
				>
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<h2
							ref={headingRef}
							tabIndex={-1}
							style={{
								fontSize: "32px",
								lineHeight: "40px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
								outline: "none",
							}}
						>
							{content.heading}
						</h2>
						<p style={myPageTextStyle}>{content.subheading}</p>
					</div>

					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "8px",
							alignItems: "flex-start",
							padding: "24px",
							borderRadius: "20px",
							border: "1px solid var(--sgds-border-color-muted)",
							backgroundColor: "var(--sgds-neutral-surface-muted)",
						}}
					>
						{submitted ? (
							<span style={nextLabelStyle}>What happens next</span>
						) : (
							<span style={nextLabelStyle}>Your next step</span>
						)}
						<h3
							style={{
								fontSize: "20px",
								lineHeight: "28px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{content.nextStep.title}
						</h3>
						<p style={myPageTextStyle}>{content.nextStep.text}</p>
						<div style={{ marginTop: "8px" }}>
							<SgdsButton
								variant="primary"
								onClick={
									content.nextStep.to === "download"
										? // PLACEHOLDER — confirm against Figma: the submitted PDF
											// does not exist in the prototype yet.
											undefined
										: goToChat
								}
							>
								{content.nextStep.button}
							</SgdsButton>
						</div>
					</div>

					{content.groups.map((group) => (
						<MyGroup key={group.heading} heading={group.heading}>
							{group.rows.map((row) => (
								<DocumentRowCard
									key={row.title}
									title={row.title}
									description={row.text}
									badgeLabel={row.tag}
									badgeVariant={row.tone}
									action={
										row.action ? (
											<DocumentRowButton
												label={ACTION_LABEL[row.action]}
												ariaLabel={`${ACTION_LABEL[row.action]}: ${row.title}`}
												plusIcon={row.action === "add-file"}
												onClick={() => runAction(row.action)}
											/>
										) : undefined
									}
								/>
							))}
						</MyGroup>
					))}
				</div>

				<aside
					aria-label="All 4 steps"
					style={{ ...cardStyle, gap: "16px", width: "326px", flex: "none" }}
				>
					<h2
						style={{
							fontSize: "20px",
							lineHeight: "28px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						All 4 steps
					</h2>
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<div
							role="progressbar"
							aria-label="Steps done"
							aria-valuemin={0}
							aria-valuemax={4}
							aria-valuenow={content.stepsDone}
							aria-valuetext={stepsDoneText(content.stepsDone)}
							style={{
								height: "6px",
								borderRadius: "3px",
								backgroundColor: "var(--sgds-primary-surface-muted, #e7e3fa)",
								overflow: "hidden",
							}}
						>
							<div
								style={{
									width: `${(content.stepsDone / 4) * 100}%`,
									height: "100%",
									backgroundColor: "var(--sgds-primary-surface-emphasis)",
								}}
							/>
						</div>
						<p style={{ ...myPageTextStyle, fontSize: "14px" }}>
							{stepsDoneText(content.stepsDone)}
						</p>
					</div>
					<StageList
						name="Get ready"
						stage="Stage 1"
						first={0}
						statuses={content.steps.slice(0, 2) as AllStepsStatus[]}
					/>
					<StageList
						name="Apply on iFAMS"
						stage="Stage 2"
						first={2}
						statuses={content.steps.slice(2) as AllStepsStatus[]}
					/>
				</aside>
			</div>
		</MyPageShell>
	);
}

const nextLabelStyle = {
	fontSize: "14px",
	lineHeight: "21px",
	fontWeight: 600,
	letterSpacing: "0.02em",
	textTransform: "uppercase",
	color: "var(--sgds-primary-color-default)",
} as const;

const ACTION_LABEL = {
	continue: "Continue",
	start: "Start",
	"see-status": "See status",
	"add-file": "Add file",
} as const;

function StageList({
	name,
	stage,
	first,
	statuses,
}: {
	name: string;
	stage: string;
	first: number;
	statuses: AllStepsStatus[];
}) {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "12px",
				borderTop: "1px solid var(--sgds-border-color-muted)",
				paddingTop: "12px",
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<h3
					style={{
						fontSize: "16px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{name}
				</h3>
				<SgdsBadge variant="neutral" outlined>
					{stage}
				</SgdsBadge>
			</div>
			<ol
				style={{
					listStyle: "none",
					margin: 0,
					padding: 0,
					display: "flex",
					flexDirection: "column",
					gap: "12px",
				}}
			>
				{statuses.map((status, index) => (
					<li
						key={STEP_NAMES[first + index]}
						style={{
							margin: 0,
							display: "flex",
							alignItems: "center",
							gap: "12px",
						}}
					>
						<span
							style={{
								width: "12px",
								fontSize: "14px",
								color: "var(--sgds-color-default)",
							}}
						>
							{first + index + 1}
						</span>
						<span
							style={{
								flex: "1 0 0",
								fontSize: "16px",
								color: "var(--sgds-color-default)",
							}}
						>
							{STEP_NAMES[first + index]}
						</span>
						<SgdsBadge variant={STEP_BADGE[status]} outlined>
							{status}
						</SgdsBadge>
					</li>
				))}
			</ol>
		</div>
	);
}

function leftNavFor(state: ReturnType<typeof planStateFrom>): {
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
} {
	switch (state) {
		case "step-1":
			return { currentStep: 1 };
		case "step-2":
			return {
				currentStep: 2,
				prepare: {
					medicalReportStatus: "not-filed-yet",
					yourDetailsStatus: "done",
					relevantPersonsStatus: "done",
					ordersAndDocumentsStatus: "you-are-here",
				},
			};
		case "step-3":
			return {
				currentStep: 3,
				prepare: {
					medicalReportStatus: "filed",
					yourDetailsStatus: "done",
					relevantPersonsStatus: "done",
					ordersAndDocumentsStatus: "done",
				},
				apply: { step: 3, part: 1 },
			};
		case "submitted":
			return { currentStep: 4, apply: { step: 4, done: true } };
	}
}
