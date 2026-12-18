"use client";

import {
	Body,
	GuideActions,
	GuideHeading,
	Section,
} from "../../../../components/b2/b2-blocks";
import {
	B2_ROUTES,
	B2GuidePage,
	useB2Navigate,
} from "../../../../components/b2/b2-chrome";
import { SgdsLink } from "../../../../lib/sgds/dynamic-components";
import { ReportCard } from "../report-card";

/* Figma Flow 8 · Check the status (5343:65728). */

export default function StatusPage() {
	const navigate = useB2Navigate();
	return (
		<B2GuidePage>
			<GuideHeading
				caption="Medical report"
				title="Check the status"
				hint="Your doctor will file the report on iFAMS. You do not need to do anything for it now."
			/>
			<Section title="Status">
				<Body>We will update this when the court has the report.</Body>
				<ReportCard text="Your doctor will file the report on iFAMS." />
			</Section>
			<Section title="While you wait">
				<Body>
					Start the other three things now: relevant persons, your details, and
					orders and documents.
				</Body>
			</Section>
			<Section title="Something changed?" divider={false}>
				<Body>
					If the doctor gave the report to you, you need to file it yourself.
				</Body>
				<div>
					<SgdsLink>
						<a
							href={B2_ROUTES.part4}
							className="da-no-external-icon"
							onClick={(event) => {
								event.preventDefault();
								navigate(B2_ROUTES.part4, "forward");
							}}
						>
							Update what the doctor said
						</a>
					</SgdsLink>
				</div>
			</Section>
			<GuideActions next={B2_ROUTES.home} nextLabel="Go to Your application" />
		</B2GuidePage>
	);
}
