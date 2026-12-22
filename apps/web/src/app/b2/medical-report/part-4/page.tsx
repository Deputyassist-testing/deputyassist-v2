"use client";

import { useState } from "react";
import {
	Body,
	GuideActions,
	GuideHeading,
	MoreHelpAccordion,
	NoteAlert,
	Section,
	SectionTitle,
	bodyStyle,
} from "../../../../components/b2/b2-blocks";
import {
	B2_ROUTES,
	B2GuidePage,
	useB2Navigate,
} from "../../../../components/b2/b2-chrome";
import { TileRadioGroup } from "../../../../components/check-if-it-fits/tile-options";
import { useB2 } from "../../../../lib/b2/b2-state";
import { SgdsLink } from "../../../../lib/sgds/dynamic-components";

/*
 * Figma Flow 5 · Part 4 of 4 (5343:65590); open state 5354:9934.
 * Continue with "My doctor will file it on iFAMS" → What happens next.
 * The other two answers are not part of this test (guess, handoff doc).
 * Continue with nothing picked shows an error (copy is a guess).
 */

const DOCTOR = "doctor-will-file";

export default function Part4Page() {
	const { setDoctorWillFile } = useB2();
	const navigate = useB2Navigate();
	const [value, setValue] = useState("");
	const [showError, setShowError] = useState(false);

	const onContinue = () => {
		if (!value) {
			setShowError(true);
			return;
		}
		if (value === DOCTOR) {
			setDoctorWillFile(true);
			navigate(B2_ROUTES.whatHappensNext, "forward");
		} else {
			navigate(B2_ROUTES.notInThisTest, "forward");
		}
	};

	return (
		<B2GuidePage part={4}>
			<GuideHeading
				caption="Part 4 of 4"
				title="Find out who files the report"
				hint="Ask who will file the report on iFAMS: the doctor or clinic, or you. If they give the report to you, you file it. We will guide you."
			/>
			<NoteAlert title="Two time limits">
				The doctor needs to examine the patient within one year before writing
				the report.
				<br />
				You need to submit your application and pay the fee within six months of
				the report date.
			</NoteAlert>
			<Section title="Check on the report">
				<Body>
					Ask who you can call to check on the report. When it is filed, iFAMS
					sends you an SMS with the report number.
				</Body>
			</Section>
			<Section title="More help">
				<MoreHelpAccordion title="How the medical report is filed on iFAMS">
					<Body>There are two ways the report can reach the court.</Body>
					<ul
						style={{
							...bodyStyle,
							paddingLeft: "24px",
							display: "flex",
							flexDirection: "column",
							gap: "8px",
						}}
					>
						<li style={{ margin: 0 }}>The doctor files it on iFAMS for you.</li>
						<li style={{ margin: 0 }}>
							The doctor gives you an affidavit. They swear or affirm it before
							a Commissioner for Oaths. You upload it on iFAMS. Uploading costs
							about $10.
						</li>
					</ul>
					<Body>
						You have six months from when the report is filed to finish your
						application.
					</Body>
					<SgdsLink>
						<a
							href="https://www.judiciary.gov.sg/family/file-simplified-deputyship-application"
							target="_blank"
							rel="noopener noreferrer"
							className="da-no-external-icon"
						>
							How to file a simplified deputyship application (opens in a new
							tab)
						</a>
					</SgdsLink>
				</MoreHelpAccordion>
			</Section>
			<section
				style={{ display: "flex", flexDirection: "column", gap: "16px" }}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<SectionTitle>After the visit, what did the doctor say?</SectionTitle>
					<Body>Come back to this page after you see the doctor.</Body>
				</div>
				<TileRadioGroup
					name="doctor-said"
					ariaLabel="After the visit, what did the doctor say?"
					value={value}
					onChange={(next) => {
						setValue(next);
						setShowError(false);
					}}
					error={showError ? "Select what the doctor said." : undefined}
					controlPosition="end"
					labelWeight={600}
					options={[
						{ value: DOCTOR, label: "My doctor will file it on iFAMS" },
						{ value: "file-myself", label: "I will file it myself on iFAMS" },
						{
							value: "can-decide",
							label:
								"My doctor says the patient can still make their own decisions",
						},
					]}
				/>
			</section>
			<GuideActions
				back={B2_ROUTES.part3}
				nextLabel="Continue"
				onNext={onContinue}
			/>
		</B2GuidePage>
	);
}
