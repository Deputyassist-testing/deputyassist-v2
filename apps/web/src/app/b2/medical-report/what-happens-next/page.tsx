"use client";

import {
	Body,
	GuideActions,
	GuideHeading,
	NoteAlert,
	Section,
} from "../../../../components/b2/b2-blocks";
import {
	B2_ROUTES,
	B2GuidePage,
	useB2Navigate,
} from "../../../../components/b2/b2-chrome";
import { ReportCard } from "../report-card";

/* Figma Flow 6 · What happens next (5343:65632). */

export default function WhatHappensNextPage() {
	const navigate = useB2Navigate();
	return (
		<B2GuidePage>
			<div role="status">
				<NoteAlert
					variant="success"
					title="Saved: your doctor will file the report"
				>
					We updated the medical report on Your application.
				</NoteAlert>
			</div>
			<GuideHeading
				caption="Medical report"
				title="What happens next"
				hint="Your doctor will file the report on iFAMS. You do not need to do anything for it now."
			/>
			<Section title="Check the status">
				<Body>
					Come back to the medical report on Your application to see if it is
					filed.
				</Body>
				<ReportCard
					text="Your doctor will file the report on iFAMS. Come back here to check the status."
					onSeeStatus={() => navigate(B2_ROUTES.status, "forward")}
				/>
			</Section>
			<Section title="While you wait" divider={false}>
				<Body>
					Start the other three things now: relevant persons, your details, and
					orders and documents.
				</Body>
			</Section>
			<GuideActions next={B2_ROUTES.home} nextLabel="Go to Your application" />
		</B2GuidePage>
	);
}
