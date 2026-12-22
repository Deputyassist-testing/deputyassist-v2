"use client";

import type { CSSProperties } from "react";
import { useEffect } from "react";
import { useMedicalReportGuide } from "../../lib/check-if-it-fits/medical-report-guide-state";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
	SgdsLink,
} from "../../lib/sgds/dynamic-components";
import { sgdsLinkStyle } from "./check-if-it-fits-shell";
import { DownloadLink } from "./download-link";
import {
	GuideBulletList,
	GuideCard,
	GuideParagraph,
	WhileYouWaitPanel,
} from "./guide-step-card";
import { InfoIcon } from "./info-icon";
import {
	MEDICAL_REPORT_ROUTES,
	MedicalReportGuideShell,
	useWorkingNavigation,
} from "./medical-report-guide-shell";
import { StopHerePanel } from "./stop-here-panel";

/*
 * The three guides in Get the medical report, each one card with local step
 * state (Figma page "[Jes WIP] After UT report", section "Get the medical
 * report · S06a to S06f"):
 *
 * - S06c-v2 · How to get the medical report · Steps 1 to 4
 * - S06d-v2 · File the report yourself · Steps 1 to 4
 * - S06e-v2 · You may not need a deputy now · Steps 1 to 3
 *
 * The step-N routes only set which step the card opens on.
 */

/* Alert text inside guide steps: 14/20, color-default (Figma "Alert"). */
const alertTextStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: "20px",
	color: "var(--sgds-color-default)",
};

function GuideAlert({ children }: { children: React.ReactNode }) {
	return (
		<SgdsAlert show variant="neutral" outlined>
			<InfoIcon slot="icon" />
			<span style={alertTextStyle}>{children}</span>
		</SgdsAlert>
	);
}

const PUBLIC_HOSPITALS = [
	"Alexandra Hospital",
	"Changi General Hospital",
	"Institute of Mental Health (IMH): only for people who already see an IMH doctor",
	"KK Women’s and Children’s Hospital: may send them to a psychiatrist",
	"Khoo Teck Puat Hospital",
	"National University Hospital: may send them to a psychiatrist",
	"Ng Teng Fong General Hospital",
	"Sengkang General Hospital",
	"Singapore General Hospital",
	"Tan Tock Seng Hospital",
	"Woodlands Hospital",
];

const DOCTOR_WILL_FILE = "My doctor will file it on iFAMS";

const GET_THE_REPORT_MESSAGE =
	"Here is how to get the medical report (Form 61). It usually takes 4 to 12 weeks, plus waiting time. Go through the 4 steps one at a time.";

/* ------------------------------------------------------------------ */
/* S06c-v2 · How to get the medical report                              */
/* ------------------------------------------------------------------ */

export function GetTheReportGuide({ initialStep }: { initialStep: number }) {
	const {
		setGuideStep,
		markGuideStarted,
		setPlanUserMessage,
		setDoctorWillFile,
	} = useMedicalReportGuide();
	const goWorking = useWorkingNavigation();

	// Opening the guide is what starts it (S06b then says "You started the
	// guide"). Done here, not on the plan's "Start here" button, so the plan
	// does not re-render as S06b while the working indicator shows (repo QA
	// #1). Runs once on open; markGuideStarted keeps the first start date.
	// biome-ignore lint/correctness/useExhaustiveDependencies: run once when the guide opens
	useEffect(() => {
		markGuideStarted();
	}, []);

	const doctorSaid = (label: string, href: string) => {
		markGuideStarted();
		setPlanUserMessage(label);
		setDoctorWillFile(label === DOCTOR_WILL_FILE);
		// The next guide depends on what the doctor said, so keep this turn above
		// it. Going back to My plan is a hub, so it starts clean.
		goWorking(href, { stack: href !== MEDICAL_REPORT_ROUTES.plan });
	};

	return (
		<MedicalReportGuideShell
			chatMessage={GET_THE_REPORT_MESSAGE}
			userMessage="Start here"
			cardLabel="How to get the medical report · 4 steps"
		>
			<GuideCard
				cardTitle="How to get the medical report"
				initialStep={initialStep}
				onStepChange={setGuideStep}
				steps={[
					{
						title: "Start with their own doctor",
						content: (
							<>
								<GuideParagraph>
									Contact the doctor or clinic that already treats the patient's
									condition. For example, their GP, polyclinic, hospital
									specialist, or Institute of Mental Health (IMH) doctor.
								</GuideParagraph>
								<GuideParagraph>
									Ask if they can check their mental capacity and write the
									medical report (Form 61) for a deputyship application. A
									doctor's memo is not enough.
								</GuideParagraph>
								<GuideAlert>
									They may not need a psychiatrist. If their case is not
									straightforward, the doctor may refer them to a specialist.
									This is normal.
								</GuideAlert>
								<PublicHospitalsAccordion />
							</>
						),
					},
					{
						title: "Get ready before the visit",
						content: (
							<>
								<GuideParagraph>Tell the doctor:</GuideParagraph>
								<SgdsAlert show variant="neutral" outlined>
									<SgdsIcon
										slot="icon"
										name="chat"
										style={{ color: "var(--sgds-primary-color-default)" }}
									/>
									<strong style={{ ...alertTextStyle, fontWeight: 700 }}>
										“I need a Mental Capacity Assessment Report, Form 61, for a
										deputyship application.”
									</strong>
								</SgdsAlert>
								<GuideParagraph strong>Also tell them:</GuideParagraph>
								<GuideBulletList
									items={[
										"Why they need a deputy",
										"The decisions they cannot make now",
										"Their condition",
										"Who takes care of them now",
									]}
								/>
								<GuideParagraph strong>Ask the clinic:</GuideParagraph>
								<GuideBulletList
									items={[
										"How many visits will they need?",
										"What are the fees?",
										"What should we bring?",
									]}
								/>
							</>
						),
					},
					{
						title: "Go to the visits",
						content: (
							<>
								<GuideParagraph>
									The patient must go with you. Bring these for them:
								</GuideParagraph>
								<GuideBulletList
									items={[
										"NRIC",
										"Medical letters",
										"List of medicines",
										"Anything the clinic asked for",
									]}
								/>
								<GuideAlert>
									Cannot travel? Ask if the doctor can visit them.
								</GuideAlert>
								<GuideParagraph>
									They may need more than 1 visit or some tests. This can make
									it take longer.
								</GuideParagraph>
								<GuideParagraph>
									The doctor must have seen the patient in the 12 months before
									the report.
								</GuideParagraph>
							</>
						),
					},
					{
						title: "Find out who files the report",
						content: (
							<>
								<GuideParagraph>
									Ask who will file the report on iFAMS: the doctor or clinic,
									or you. If they give the report to you, you file it. We will
									guide you.
								</GuideParagraph>
								<GuideParagraph>
									Ask who you can call to check on the report. When it is filed,
									iFAMS sends you an SMS with the report number.
								</GuideParagraph>
								<GuideAlert>
									The application needs to be fully filed within 6 months of the
									report date.
								</GuideAlert>
								<SgdsLink style={sgdsLinkStyle}>
									<a
										href="https://judiciary.gov.sg/family/how-to-file-simplified-deputyship-application"
										target="_blank"
										rel="noopener noreferrer"
										style={{ fontSize: "16px", lineHeight: "24px" }}
									>
										How the medical report is filed on iFAMS
									</a>
								</SgdsLink>
							</>
						),
						after: (
							<>
								<hr
									style={{
										border: "none",
										borderTop:
											"1px solid var(--sgds-primary-border-color-muted)",
										margin: 0,
									}}
								/>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "12px",
									}}
								>
									<h4
										style={{
											fontSize: "16px",
											lineHeight: "24px",
											fontWeight: 600,
											color: "var(--sgds-color-default)",
											margin: 0,
										}}
									>
										After the visit, tell us what the doctor said
									</h4>
									<p
										style={{
											fontSize: "14px",
											lineHeight: "20px",
											color: "var(--sgds-color-default)",
											margin: 0,
										}}
									>
										Come back here after you see the doctor.
									</p>
									{[
										{
											label: DOCTOR_WILL_FILE,
											href: MEDICAL_REPORT_ROUTES.plan,
										},
										{
											label: "I will file it myself on iFAMS",
											href: MEDICAL_REPORT_ROUTES.fileItYourself(1),
										},
										{
											label:
												"My doctor says the patient can still make their own decisions",
											href: MEDICAL_REPORT_ROUTES.mayNotNeedDeputy(1),
										},
									].map(({ label, href }) => (
										<SgdsButton
											key={label}
											variant="outline"
											fullWidth
											ariaLabel={label}
											onClick={() => doctorSaid(label, href)}
										>
											{label}
										</SgdsButton>
									))}
								</div>
							</>
						),
					},
				]}
			/>

			<WhileYouWaitPanel
				title="While you wait for the doctor"
				description="You do not need to wait here. Start the other 3 things now. We saved your place. Come back any time from My plan."
			/>
		</MedicalReportGuideShell>
	);
}

/**
 * "Public hospitals you can ask" (Figma S06c-v2 Step 1 · State · Public
 * hospitals list open). SGDS compact accordion with border. Content: intro,
 * 11 hospitals (A–Z), then the check-date note. 12px between them.
 */
function PublicHospitalsAccordion() {
	return (
		<SgdsAccordion density="compact" variant="border">
			<SgdsAccordionItem
				last-of-type=""
				ariaLabel="Public hospitals you can ask"
			>
				<div slot="header">Public hospitals you can ask</div>
				<div
					slot="content"
					style={{ display: "flex", flexDirection: "column", gap: "12px" }}
				>
					<p
						style={{
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Start with the hospital that already treats them. Ask their clinic,
						or the hospital’s medical social worker.
					</p>
					<GuideBulletList items={PUBLIC_HOSPITALS} />
					<p
						style={{
							fontSize: "14px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Checked in June 2025. Hospitals may change how they do this, so call
						them before you go. Other places can also do the report.
					</p>
				</div>
			</SgdsAccordionItem>
		</SgdsAccordion>
	);
}

/* ------------------------------------------------------------------ */
/* S06d-v2 · File the report yourself                                   */
/* ------------------------------------------------------------------ */

export function FileItYourselfGuide({ initialStep }: { initialStep: number }) {
	const { setFileItYourselfStep } = useMedicalReportGuide();
	const goWorking = useWorkingNavigation();

	return (
		<MedicalReportGuideShell
			chatMessage="You can file the report yourself. There are 4 steps. Go through them one at a time."
			userMessage="I will file it myself on iFAMS"
			progressLabel="After the visit"
			showBackToPlan
			cardLabel="File the report yourself · 4 steps"
		>
			<GuideCard
				cardTitle="File the report yourself"
				initialStep={initialStep}
				onStepChange={setFileItYourselfStep}
				steps={[
					{
						title: "Get the signed report",
						content: (
							<>
								<GuideParagraph>
									Ask the doctor for the signed Form 61. Check it has:
								</GuideParagraph>
								<GuideBulletList
									items={[
										"The patient’s name and NRIC",
										"The date",
										"The doctor’s signature",
									]}
								/>
								<DownloadLink href="https://www.judiciary.gov.sg/docs/default-source/family-docs/fjr-2024-appendices/form-061---affidavit-(doctors-affidavit)-v3.docx?sfvrsn=19b7dba0_3">
									Download Form 61 for the Mental Capacity Assessment Report
									(Word file)
								</DownloadLink>
							</>
						),
					},
					{
						title: "The doctor gets it sworn",
						content: (
							<>
								<GuideParagraph>
									The doctor must swear the report before a Commissioner for
									Oaths.
								</GuideParagraph>
								<GuideParagraph>
									Ask the doctor or clinic how they arrange this. You cannot
									swear it for them.
								</GuideParagraph>
								<GuideAlert>This takes 1 visit. A fee applies.</GuideAlert>
							</>
						),
					},
					{
						title: "Upload it on iFAMS",
						content: (
							<>
								<GuideParagraph subtle>
									Upload the sworn report on iFAMS.
								</GuideParagraph>
								<GuideParagraph subtle>
									We show you where it goes, step by step.
								</GuideParagraph>
								<GuideAlert>It costs about $10 to upload on iFAMS.</GuideAlert>
							</>
						),
					},
					{
						title: "Wait for the report number",
						content: (
							<>
								<GuideParagraph>
									iFAMS gives the report a number.
								</GuideParagraph>
								<GuideParagraph>
									You need it to start the application.
								</GuideParagraph>
								<GuideAlert>
									The report is valid for six months. Get it sworn and uploaded
									soon after the doctor signs it.
								</GuideAlert>
							</>
						),
						nextAction: (
							<SgdsButton
								variant="primary"
								ariaLabel="Upload medical report"
								onClick={() => goWorking(MEDICAL_REPORT_ROUTES.upload)}
							>
								<SgdsIcon slot="leftIcon" name="upload" />
								Upload medical report
							</SgdsButton>
						),
					},
				]}
			/>

			<WhileYouWaitPanel
				title="While the report is being sworn"
				description="You do not need to wait here. Start the other 3 things now. We saved these steps. Come back any time from My plan."
				descriptionTone="subtle"
			/>
		</MedicalReportGuideShell>
	);
}

/* ------------------------------------------------------------------ */
/* S06e-v2 · You may not need a deputy now                              */
/* ------------------------------------------------------------------ */

export function MayNotNeedDeputyGuide({
	initialStep,
}: {
	initialStep: number;
}) {
	const { setMayNotNeedDeputyStep } = useMedicalReportGuide();

	return (
		<MedicalReportGuideShell
			chatMessage="If the patient can still make their own decisions, the court may not make you their deputy now. Here is what you can do instead."
			userMessage="My doctor says the patient can still make their own decisions"
			progressLabel="After the visit"
			showBackToPlan
			cardLabel="You may not need a deputy now · 3 steps"
		>
			<GuideCard
				cardTitle="You may not need a deputy now"
				initialStep={initialStep}
				onStepChange={setMayNotNeedDeputyStep}
				steps={[
					{
						title: "Find out about LPAs",
						content: (
							<>
								<GuideParagraph>
									A Lasting Power of Attorney (LPA) lets the patient choose
									someone to act for them later.
								</GuideParagraph>
								<GuideParagraph>
									They must make it while they can still make their own
									decisions.
								</GuideParagraph>
								<GuideAlert>
									Some people can make some decisions but not others.
								</GuideAlert>
							</>
						),
					},
					{
						title: "Get help from the OPG",
						content: (
							<>
								<GuideParagraph>
									The Office of the Public Guardian (OPG) can explain how to
									make an LPA.
								</GuideParagraph>
								<GuideParagraph>They can help you get started.</GuideParagraph>
								<SgdsLink style={sgdsLinkStyle}>
									{/* PLACEHOLDER — confirm against Figma: no URL for the OPG
                      website is set on this link in the Figma file. */}
									<a
										href="https://www.msf.gov.sg/opg"
										target="_blank"
										rel="noopener noreferrer"
										style={{ fontSize: "16px", lineHeight: "24px" }}
									>
										Visit the OPG website
									</a>
								</SgdsLink>
							</>
						),
					},
					{
						title: "If things change",
						content: (
							<>
								<GuideParagraph>
									If the patient’s condition gets worse, come back and continue.
								</GuideParagraph>
								<GuideAlert>You do not need to start again.</GuideAlert>
							</>
						),
					},
				]}
			/>

			<StopHerePanel />
		</MedicalReportGuideShell>
	);
}
