"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
	ApplyShell,
	WorkingIndicator,
} from "../../../../components/check-if-it-fits/apply-shell";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { useMyinfoDemoSwitch } from "../../../../lib/check-if-it-fits/apply-state";
import { prefersReducedMotion } from "../../../../lib/motion/swipe";
import {
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
} from "../../../../lib/sgds/dynamic-components";

type GuideStep = {
	number: 1 | 2 | 3;
	title: string;
	lines: string[];
	alert?: string;
};

const STEPS: GuideStep[] = [
	{
		number: 1,
		title: "Check your answers",
		lines: [
			"We fill in the court’s form using your answers.",
			"You check each one and change anything that is wrong.",
		],
	},
	{
		number: 2,
		title: "Declare that your answers are true",
		lines: ["You read the declaration and confirm it yourself."],
		alert: "You can still change any answer before you submit.",
	},
	{
		number: 3,
		// PLACEHOLDER — confirm against Figma: Figma says "Submit it yourself" /
		// "You select Submit there. We cannot submit for you." The prototype
		// follows decision D (we submit on iFAMS after the user confirms).
		title: "Confirm and submit",
		lines: [
			"After you check everything, iFAMS opens with all your answers.",
			"You confirm the declaration and select Submit here. We send it to iFAMS for you.",
		],
	},
];

// How long the mock "getting your form ready" wait lasts. The real wait is
// whatever iFAMS takes; see the handoff doc.
const LOADING_MILLISECONDS = 2000;
const LONG_WAIT_MILLISECONDS = 5000;

function SegmentedProgress({ step }: { step: number }) {
	return (
		<div
			role="progressbar"
			aria-label="What happens now"
			aria-valuemin={1}
			aria-valuemax={STEPS.length}
			aria-valuenow={step}
			style={{ display: "flex", gap: "0", width: "100%" }}
		>
			{STEPS.map((item) => (
				<span
					key={item.number}
					style={{
						flex: "1 0 0",
						height: "4px",
						backgroundColor:
							item.number <= step
								? "var(--sgds-primary-color-default)"
								: "var(--sgds-border-color-muted)",
					}}
				/>
			))}
		</div>
	);
}

export function StartPageContent() {
	const router = useRouter();
	useMyinfoDemoSwitch();
	const [stepNumber, setStepNumber] = useState<1 | 2 | 3>(1);
	// Steps 3 and 4 swipe between cards (Jes, 1 Dec): Next slides the new step
	// in from the right, Back from the left. Only the step moves.
	const [stepEnter, setStepEnter] = useState("");
	const moveStep = (delta: 1 | -1) => {
		setStepEnter(
			prefersReducedMotion()
				? ""
				: delta > 0
					? "da-swipe-in-r"
					: "da-swipe-in-l",
		);
		setStepNumber((value) => (value + delta) as 1 | 2 | 3);
	};
	const [isStarting, setIsStarting] = useState(false);
	const step = STEPS[stepNumber - 1];

	useEffect(() => {
		if (!isStarting) return;
		const timer = window.setTimeout(
			() => router.push("/check-if-it-fits/apply/part-1"),
			LOADING_MILLISECONDS,
		);
		return () => window.clearTimeout(timer);
	}, [isStarting, router]);

	if (isStarting) {
		return (
			<ApplyShell part={1} progressRight="" userMessage="Review my answers">
				<div style={{ paddingTop: "120px" }}>
					<WorkingIndicator
						longWaitAfterMs={LONG_WAIT_MILLISECONDS}
						// PLACEHOLDER — confirm against Figma: the 5-second wait text is
						// not in the file.
						longWaitText="This is taking a little longer. Your answers are saved."
					/>
				</div>
			</ApplyShell>
		);
	}

	return (
		<ApplyShell
			part={1}
			progressRight=""
			compact
			chatMessage="Your answers from steps 1 and 2 are ready. Now we fill in the court’s form with you, one part at a time."
			beforeProgress={
				<div>
					<SgdsButton
						variant="ghost"
						ariaLabel="Back to My plan"
						onClick={() =>
							router.push("/check-if-it-fits/medical-report-guide/plan")
						}
					>
						<SgdsIcon slot="leftIcon" name="arrow-left" />
						Back to My plan
					</SgdsButton>
				</div>
			}
			footerNote="Nothing is sent to the court until you confirm the declaration and select Submit."
		>
			<div style={cardStyle}>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<h2
							style={{
								fontSize: "20px",
								lineHeight: "30px",
								fontWeight: 600,
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							What happens now
						</h2>
						<span
							style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
						>
							Step {stepNumber} of {STEPS.length}
						</span>
					</div>
					<SegmentedProgress step={stepNumber} />
				</div>

				<div
					key={stepNumber}
					className={stepEnter || undefined}
					style={{ display: "flex", gap: "16px", alignItems: "flex-start" }}
				>
					<span
						style={{
							width: "32px",
							height: "32px",
							flexShrink: 0,
							borderRadius: "999px",
							backgroundColor: "var(--sgds-primary-surface-emphasis)",
							color: "var(--sgds-color-fixed-light, white)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: "16px",
							lineHeight: "24px",
							fontWeight: 600,
						}}
					>
						{step.number}
					</span>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "16px",
							flex: "1 0 0",
						}}
					>
						<h3
							style={{
								fontSize: "18px",
								fontWeight: 600,
								lineHeight: "28px",
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{step.title}
						</h3>
						{step.lines.map((line) => (
							<p
								key={line}
								style={{
									fontSize: "16px",
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								{line}
							</p>
						))}
						{step.alert ? (
							<SgdsAlert show variant="neutral" outlined>
								<InfoIcon slot="icon" />
								{step.alert}
							</SgdsAlert>
						) : null}
					</div>
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					{stepNumber > 1 ? (
						<SgdsButton
							variant="ghost"
							ariaLabel="Back"
							onClick={() => moveStep(-1)}
						>
							<SgdsIcon slot="leftIcon" name="arrow-left" />
							Back
						</SgdsButton>
					) : null}
					{stepNumber < 3 ? (
						<SgdsButton
							variant="outline"
							ariaLabel="Next"
							onClick={() => moveStep(1)}
						>
							Next
							<SgdsIcon slot="rightIcon" name="arrow-right" />
						</SgdsButton>
					) : (
						<SgdsButton
							variant="primary"
							ariaLabel="Review my answers"
							onClick={() => setIsStarting(true)}
						>
							Review my answers
						</SgdsButton>
					)}
				</div>
			</div>
		</ApplyShell>
	);
}
