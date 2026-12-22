"use client";

import {
	BulletList,
	GuideActions,
	GuideHeading,
	NoteAlert,
	Section,
} from "../../../../components/b2/b2-blocks";
import { B2_ROUTES, B2GuidePage } from "../../../../components/b2/b2-chrome";

/* Figma Flow 3 · Part 2 of 4 (5343:65516). */

export default function Part2Page() {
	return (
		<B2GuidePage part={2}>
			<GuideHeading
				caption="Part 2 of 4"
				title="Get ready before the visit"
				hint="Tell the doctor what you need. Then ask the clinic a few questions."
			/>
			<NoteAlert title="What to say to the doctor">
				“I need a Mental Capacity Assessment Report, Form 61, for a deputyship
				application.”
			</NoteAlert>
			<Section title="Also tell the doctor">
				<BulletList
					items={[
						"Why the patient needs a deputy",
						"The decisions they cannot make now",
						"Their condition",
						"Who takes care of them now",
					]}
				/>
			</Section>
			<Section title="Ask the clinic" divider={false}>
				<BulletList
					items={[
						"How many visits will they need?",
						"What are the fees?",
						"What should we bring?",
					]}
				/>
			</Section>
			<GuideActions
				back={B2_ROUTES.part1}
				next={B2_ROUTES.part3}
				nextLabel="Next: Go to the visits"
			/>
		</B2GuidePage>
	);
}
