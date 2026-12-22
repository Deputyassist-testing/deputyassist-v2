"use client";

import type { CSSProperties } from "react";
import { useIsMobile } from "../../lib/b2/use-is-mobile";
import {
	AccordionRow,
	ListRow,
	SubStepRow,
} from "../../components/b2/b2-blocks";
import {
	B2_ROUTES,
	B2Main,
	useB2Navigate,
} from "../../components/b2/b2-chrome";
import { B2Hairline } from "../../components/b2/b2-hairline";
import { MEDICAL_REPORT_PART_TITLES, useB2 } from "../../lib/b2/b2-state";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";

/*
 * Your application (Figma Flow 1 5343:65411; after "My doctor will file it",
 * Flow 7 5343:65673; after opening a part and coming back, Frame 9
 * 5394:10702 "Continue where you left off"). Status tags (SGDS Badge, outlined) replace the status
 * text; steps 3 and 4 show "Cannot start yet" with no action.
 *
 * Buttons Figma does not take anywhere in this flow (Review, Start on the
 * other three things, Start relevant persons, See my documents) go to the
 * "Not part of this test" page. Guess, logged in the handoff doc.
 */

const stageTitleStyle: CSSProperties = {
	margin: 0,
	fontSize: "24px",
	lineHeight: "28px",
	fontWeight: 600,
	letterSpacing: "-0.4px",
	color: "var(--sgds-color-default)",
};

const subtleStyle: CSSProperties = {
	margin: 0,
	fontSize: "16px",
	lineHeight: "24px",
	color: "var(--sgds-color-subtle)",
};

function StageHeading({
	title,
	stage,
	hint,
}: {
	title: string;
	stage: string;
	hint: string;
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
				<h2 className="b2-h2-sm" style={stageTitleStyle}>
					{title}
				</h2>
				<SgdsBadge variant="neutral" outlined>
					{stage}
				</SgdsBadge>
			</div>
			<p style={subtleStyle}>{hint}</p>
		</div>
	);
}

/** Tooltip on the "Cannot start yet" tags for steps 3 and 4 (Jes, 19 Dec). */
const CANNOT_START_HINT =
	"You can start this step after you complete steps 1 and 2.";

export default function YourApplicationPage() {
	const { ready, doctorWillFile, lastPart } = useB2();
	const mobile = useIsMobile();
	const navigate = useB2Navigate();
	const elsewhere = () => navigate(B2_ROUTES.notInThisTest, "forward");

	if (!ready) return null;

	// Frame 9: a part was opened and the doctor's answer is not in yet.
	const inProgress = !doctorWillFile && lastPart !== null ? lastPart : null;
	const continueMedicalReport = () => {
		if (inProgress) navigate(B2_ROUTES[`part${inProgress}`], "forward");
	};
	const inProgressDetail = inProgress
		? `Part ${inProgress} of 4: ${MEDICAL_REPORT_PART_TITLES[inProgress]}`
		: "";

	const next = doctorWillFile
		? {
				caption: "Suggested next",
				title: "Relevant persons",
				text: "Tell us about the patient’s close family. The court will ask them to give consent.",
				button: "Start relevant persons",
				onClick: elsewhere,
				graphic: "family-tree" as const,
			}
		: inProgress
			? {
					caption: "Continue where you left off",
					title: "Get the medical report",
					text: `You are on part ${inProgress} of 4: ${MEDICAL_REPORT_PART_TITLES[inProgress]}. We saved your answers.`,
					button: "Continue medical report",
					onClick: continueMedicalReport,
					graphic: "clipboard" as const,
				}
			: {
					caption: "Suggested first",
					title: "Get the medical report",
					text: "It usually takes 4 to 12 weeks, plus waiting time. You can do the other three things while you wait.",
					button: "Start medical report",
					onClick: () => navigate(B2_ROUTES.part1, "forward"),
					graphic: "clipboard" as const,
				};

	return (
		<B2Main>
			<main
				className="b2-home-main"
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "40px",
					padding: "56px 32px 120px",
					boxSizing: "border-box",
					width: "100%",
					maxWidth: "calc(1168px + 64px)",
					margin: "0 auto",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<h1
						className="b2-h1"
						tabIndex={-1}
						style={{
							margin: 0,
							fontWeight: 700,
							letterSpacing: "-0.4px",
							color: "var(--sgds-color-default)",
							outline: "none",
						}}
					>
						Your application
					</h1>
					<p
						className="b2-lead"
						style={{
							margin: 0,
							fontSize: "20px",
							lineHeight: "32px",
							color: "var(--sgds-color-subtle)",
						}}
					>
						Deputyship application for your mother, Tan Mei Ling.
					</p>
				</div>

				{/* Next step card */}
				<section
					aria-label={next.caption}
					className="b2-next-card"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "48px",
						padding: "8px 48px",
						borderRadius: "24px",
						backgroundColor: "var(--sgds-primary-surface-muted)",
					}}
				>
					<div
						style={{
							flex: "1 0 0",
							display: "flex",
							flexDirection: "column",
							gap: "24px",
						}}
					>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "8px" }}
						>
							<p
								style={{
									margin: 0,
									fontSize: "14px",
									lineHeight: "20px",
									color: "var(--sgds-color-subtle)",
								}}
							>
								{next.caption}
							</p>
							<h2
								className="b2-h2-lg"
								style={{
									margin: 0,
									fontSize: "32px",
									lineHeight: "40px",
									fontWeight: 700,
									letterSpacing: "-0.4px",
									color: "var(--sgds-color-default)",
								}}
							>
								{next.title}
							</h2>
							<p style={subtleStyle}>{next.text}</p>
						</div>
						<div>
							<SgdsButton
								variant="primary"
								className="da-arrow-nudge"
								fullWidth={mobile}
								onClick={next.onClick}
							>
								<SgdsIcon slot="leftIcon" name="arrow-right" />
								{next.button}
							</SgdsButton>
						</div>
					</div>
					{/* Decorative moving Hairline graphic, 400 x 320, hidden from screen readers. */}
					<div className="b2-next-graphic" style={{ display: "contents" }}>
						<B2Hairline name={next.graphic} />
					</div>
				</section>

				<div
					className="b2-home-cols"
					style={{ display: "flex", gap: "128px", alignItems: "flex-start" }}
				>
					{/* Steps */}
					<div
						className="b2-home-steps"
						style={{
							width: "640px",
							flexShrink: 0,
							display: "flex",
							flexDirection: "column",
							gap: "48px",
						}}
					>
						<section
							style={{ display: "flex", flexDirection: "column", gap: "16px" }}
						>
							<StageHeading
								title="Get ready"
								stage="Stage 1"
								hint="Nothing is sent to the court yet."
							/>
							<div style={{ display: "flex", flexDirection: "column" }}>
								<ListRow
									title="1. Check if it fits"
									status="Done"
									tone="success"
									action="Review"
									onAction={elsewhere}
								/>
								<AccordionRow
									title="2. Prepare four things"
									detail="Do these in any order."
									status="0 of 4 done"
									tone="neutral"
								>
									{doctorWillFile ? (
										<SubStepRow
											title="Medical report (Form 61)"
											detail="Your doctor will file it on iFAMS."
											status="Pending"
											tone="warning"
											action="Review"
											onAction={() => navigate(B2_ROUTES.status, "forward")}
										/>
									) : inProgress ? (
										<SubStepRow
											title="Medical report (Form 61)"
											detail={inProgressDetail}
											status="In progress"
											tone="primary"
											action="Continue"
											onAction={continueMedicalReport}
										/>
									) : (
										<SubStepRow
											title="Medical report (Form 61)"
											detail="Usually 4 to 12 weeks, plus waiting time"
											status="Not started"
											tone="neutral"
											action="Start"
											onAction={() => navigate(B2_ROUTES.part1, "forward")}
										/>
									)}
									<SubStepRow
										title="Relevant persons"
										detail="About 10 minutes"
										status="Not started"
										tone="neutral"
										action="Start"
										onAction={elsewhere}
									/>
									<SubStepRow
										title="Your details and the patient’s details"
										detail="About 5 minutes"
										status="Not started"
										tone="neutral"
										action="Start"
										onAction={elsewhere}
									/>
									<SubStepRow
										title="Orders and documents"
										detail="About 20 minutes, plus finding documents"
										status="Not started"
										tone="neutral"
										action="Start"
										onAction={elsewhere}
									/>
								</AccordionRow>
							</div>
						</section>

						<section
							style={{ display: "flex", flexDirection: "column", gap: "16px" }}
						>
							<StageHeading
								title="Apply on iFAMS"
								stage="Stage 2"
								hint="This is the real application. iFAMS is the court’s own system."
							/>
							<div style={{ display: "flex", flexDirection: "column" }}>
								<ListRow
									title="3. Fill in the form"
									detail="Check each of the six parts of the court’s form."
									status="Cannot start yet"
									statusHint={CANNOT_START_HINT}
									tone="neutral"
								/>
								<ListRow
									title="4. Check and submit"
									detail="Preview your application, then submit it on iFAMS."
									status="Cannot start yet"
									statusHint={CANNOT_START_HINT}
									tone="neutral"
								/>
							</div>
						</section>
					</div>

					{/* My documents */}
					<aside
						aria-labelledby="b2-my-documents"
						style={{
							flex: "1 0 0",
							minWidth: 0,
							display: "flex",
							flexDirection: "column",
							gap: "16px",
						}}
					>
						<h2
							id="b2-my-documents"
							className="b2-h2-sm"
							style={stageTitleStyle}
						>
							My documents
						</h2>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "12px" }}
						>
							<p
								style={{
									margin: 0,
									fontSize: "16px",
									lineHeight: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
								}}
							>
								0 of 4 added
							</p>
							<p style={subtleStyle}>
								You need the patient’s NRIC, your birth certificate, your bank
								statement and the patient’s CPF statement.
							</p>
							<div>
								<SgdsButton variant="outline" size="sm" onClick={elsewhere}>
									<SgdsIcon slot="leftIcon" name="folder" />
									See my documents
								</SgdsButton>
							</div>
						</div>
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "4px",
								paddingTop: "16px",
							}}
						>
							<p
								style={{
									margin: 0,
									fontSize: "16px",
									lineHeight: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
								}}
							>
								Saved for you
							</p>
							<p style={subtleStyle}>
								You can stop at any time and come back later.
							</p>
						</div>
					</aside>
				</div>
			</main>
		</B2Main>
	);
}
