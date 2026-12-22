"use client";

import {
	BulletList,
	GuideActions,
	GuideHeading,
	IconItems,
	NoteAlert,
	Section,
} from "../../../../components/b2/b2-blocks";
import { B2_ROUTES, B2GuidePage } from "../../../../components/b2/b2-chrome";

/* Figma Flow 4 · Part 3 of 4 (5343:65547). */

export default function Part3Page() {
	return (
		<B2GuidePage part={3}>
			<GuideHeading
				caption="Part 3 of 4"
				title="Go to the visits"
				hint="The patient must go with you."
			/>
			<NoteAlert title="The exam must be within one year">
				The doctor needs to examine the patient within one year before writing
				the report. If there is more than one visit, the last one counts.
			</NoteAlert>
			<Section title="What to bring for the patient">
				<BulletList
					items={[
						"NRIC",
						"Medical letters",
						"List of medicines",
						"Anything the clinic asked for",
					]}
				/>
			</Section>
			<Section title="Good to know" divider={false}>
				<IconItems
					items={[
						{
							icon: "car",
							title: "If the patient cannot travel",
							text: "Ask if the doctor can visit them.",
						},
						{
							icon: "calendar",
							title: "It may take more than one visit",
							text: "The patient may need more than one visit or some tests. This can make it take longer.",
						},
					]}
				/>
			</Section>
			<GuideActions
				back={B2_ROUTES.part2}
				next={B2_ROUTES.part4}
				nextLabel="Next: Find out who files the report"
			/>
		</B2GuidePage>
	);
}
