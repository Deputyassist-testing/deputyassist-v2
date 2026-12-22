"use client";

import {
	Body,
	BulletList,
	GuideActions,
	GuideHeading,
	IconItems,
	MoreHelpAccordion,
	NoteAlert,
	Section,
} from "../../../../components/b2/b2-blocks";
import { B2_ROUTES, B2GuidePage } from "../../../../components/b2/b2-chrome";

/* Figma Flow 2 · Part 1 of 4 (5343:65466); open state 5354:9887. */

const HOSPITALS = [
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

export default function Part1Page() {
	return (
		<B2GuidePage part={1}>
			<GuideHeading
				caption="Part 1 of 4"
				title="Start with the patient’s own doctor"
				hint="Contact the doctor or clinic that already treats the patient’s condition. For example, their GP, polyclinic, hospital specialist, or Institute of Mental Health (IMH) doctor."
			/>
			<NoteAlert title="Ask for Form 61">
				A doctor’s memo is not enough. The doctor must write the medical report
				(Form 61) for a deputyship application.
			</NoteAlert>
			<Section title="What to ask the doctor">
				<BulletList
					items={[
						"Check the patient’s mental capacity.",
						"Write the medical report (Form 61) for a deputyship application.",
					]}
				/>
			</Section>
			<Section title="Good to know">
				<IconItems
					items={[
						{
							icon: "clock",
							title: "How long it takes",
							text: "Usually 4 to 12 weeks, plus the waiting time for an appointment.",
						},
						{
							icon: "info-circle",
							title: "If the case is not straightforward",
							text: "The patient may not need a psychiatrist. The doctor may refer them to a specialist. This is normal.",
						},
					]}
				/>
			</Section>
			<Section title="More help" divider={false}>
				<MoreHelpAccordion title="Public hospitals you can ask">
					<Body>
						Start with the hospital that already treats them. Ask their clinic,
						or the hospital’s medical social worker.
					</Body>
					<BulletList items={HOSPITALS} />
					<p
						style={{
							margin: 0,
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-subtle)",
						}}
					>
						Hospitals may change how they do this. Call them before you go.
						Other clinics can also write the report.
					</p>
				</MoreHelpAccordion>
			</Section>
			<GuideActions
				back={B2_ROUTES.home}
				next={B2_ROUTES.part2}
				nextLabel="Next: Get ready before the visit"
			/>
		</B2GuidePage>
	);
}
