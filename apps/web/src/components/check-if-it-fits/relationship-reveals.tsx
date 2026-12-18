"use client";

import type { CSSProperties } from "react";
import {
	EMPTY_RELATIONSHIP_REVEALS,
	type OtherPersonReveal,
	type OtherRelativeReveal,
	type Relationship,
	type RelationshipGroup,
	type RelationshipReveals,
	relationshipRevealValue,
} from "../../lib/check-if-it-fits/check-if-it-fits-state";
import { SgdsRadio, SgdsRadioGroup } from "../../lib/sgds/dynamic-components";
import { SelectField, TextField } from "../form/fields";
import { ExpandIn } from "./expand-in";
import { followUpPanelStyle, TileRadioGroup } from "./tile-options";

// S04-1 in two steps (Figma page "Jes WIP 7 Dec", 9 Dec 2026):
// step 1 picks the type of relationship (3 tiles, 4947:47671), step 2 asks
// only the relationships in that group, in a follow-up panel under the tile
// (4947:47934 Close family, 4949:48165 Other relatives, 4947:48197 Not
// related). Answers still map to iFAMS "The applicant is the ___ of P".

export const RELATIONSHIP_ERROR = "Select how you are related to the patient.";
// GUESS — Figma has no error frame for an empty step 2 (only the build note
// "show the error on the step 2 field"). Listed in the handoff doc.
const STEP_2_ERROR = "Select your relationship to the patient.";
const OTHERS_TEXT_ERROR = "Enter how you are related to the patient.";
const STEP_2_LABEL = "Your relationship to the patient";

const GROUP_OPTIONS: {
	value: Exclude<RelationshipGroup, "">;
	label: string;
	helperText: string;
}[] = [
	{
		value: "close-family",
		label: "Close family",
		helperText: "Child, parent, husband, wife, brother, or sister",
	},
	{
		value: "other-relatives",
		label: "Other relatives",
		helperText: "Grandchild, grandparent, niece, nephew, aunt, or uncle",
	},
	{
		value: "not-related",
		label: "Not related",
		helperText: "Professional deputy, friend, in-law, or someone else",
	},
];

type CloseFamilyValue =
	| "son"
	| "daughter"
	| "mother"
	| "father"
	| "husband"
	| "wife"
	| "brother"
	| "sister";

const CLOSE_FAMILY_OPTIONS: {
	value: CloseFamilyValue;
	label: string;
	relationship: Relationship;
	reveal: Partial<RelationshipReveals>;
}[] = [
	{
		value: "son",
		label: "Son",
		relationship: "child",
		reveal: { child: "son" },
	},
	{
		value: "daughter",
		label: "Daughter",
		relationship: "child",
		reveal: { child: "daughter" },
	},
	{
		value: "mother",
		label: "Mother",
		relationship: "parent",
		reveal: { parent: "mother" },
	},
	{
		value: "father",
		label: "Father",
		relationship: "parent",
		reveal: { parent: "father" },
	},
	{
		value: "husband",
		label: "Husband",
		relationship: "husband-or-wife",
		reveal: { spouse: "husband" },
	},
	{
		value: "wife",
		label: "Wife",
		relationship: "husband-or-wife",
		reveal: { spouse: "wife" },
	},
	{
		value: "brother",
		label: "Brother",
		relationship: "brother-or-sister",
		reveal: { sibling: "brother" },
	},
	{
		value: "sister",
		label: "Sister",
		relationship: "brother-or-sister",
		reveal: { sibling: "sister" },
	},
];

const OTHER_RELATIVE_OPTIONS: { value: OtherRelativeReveal; label: string }[] =
	[
		{ value: "grandson", label: "Grandson" },
		{ value: "granddaughter", label: "Granddaughter" },
		{ value: "grandfather", label: "Grandfather" },
		{ value: "grandmother", label: "Grandmother" },
		{ value: "niece", label: "Niece" },
		{ value: "nephew", label: "Nephew" },
		{ value: "aunt", label: "Aunt" },
		{ value: "uncle", label: "Uncle" },
	];

const NOT_RELATED_OPTIONS: { value: OtherPersonReveal; label: string }[] = [
	{ value: "professional-deputy", label: "Professional deputy" },
	{ value: "others", label: "Friend, in-law, or someone else" },
];

const step2LabelStyle: CSSProperties = {
	fontSize: "16px",
	fontWeight: 600,
	lineHeight: "24px",
	color: "var(--sgds-form-color-default)",
	margin: 0,
};

/** The group an existing answer belongs to (for answers set before 9 Dec). */
export function groupForRelationship(
	relationship: Relationship,
): RelationshipGroup {
	switch (relationship) {
		case "child":
		case "parent":
		case "husband-or-wife":
		case "brother-or-sister":
			return "close-family";
		case "other-relative":
			return "other-relatives";
		case "other":
			return "not-related";
		default:
			return "";
	}
}

function closeFamilyValue(
	relationship: Relationship,
	reveals: RelationshipReveals,
): CloseFamilyValue | "" {
	if (groupForRelationship(relationship) !== "close-family") return "";
	return (relationshipRevealValue(relationship, reveals) || "") as
		| CloseFamilyValue
		| "";
}

export type RelationshipAnswer = {
	group: RelationshipGroup;
	relationship: Relationship;
	reveals: RelationshipReveals;
};

export type RelationshipQuestionProps = RelationshipAnswer & {
	onChange: (value: RelationshipAnswer) => void;
	/** Continue was pressed: show errors on whatever is still empty. */
	showErrors: boolean;
};

/**
 * "How are you related to the patient?" — 3 tiles, then a follow-up panel
 * under the picked tile. Shared by Question 1 (S04-1) and the edit drawer on
 * S05-v3 so both ask the same thing. Changing the group clears step 2.
 */
export function RelationshipQuestion({
	group,
	relationship,
	reveals,
	onChange,
	showErrors,
}: RelationshipQuestionProps) {
	const step2Missing =
		showErrors &&
		group !== "" &&
		!isStep2Answered(relationship, reveals, "picked");
	const othersTextMissing =
		showErrors &&
		relationship === "other" &&
		reveals.otherPerson === "others" &&
		reveals.otherPersonText.trim() === "";

	const closeFamilyPanel = (
		<SelectField
			label={STEP_2_LABEL}
			name="closeFamilyRelationship"
			placeholder="Select"
			value={closeFamilyValue(relationship, reveals)}
			options={CLOSE_FAMILY_OPTIONS}
			invalid={step2Missing}
			invalidFeedback={STEP_2_ERROR}
			onChange={(value) => {
				const option = CLOSE_FAMILY_OPTIONS.find((o) => o.value === value);
				if (!option) return;
				onChange({
					group,
					relationship: option.relationship,
					reveals: { ...EMPTY_RELATIONSHIP_REVEALS, ...option.reveal },
				});
			}}
		/>
	);

	const otherRelativesPanel = (
		<SelectField
			label={STEP_2_LABEL}
			name="otherRelativeRelationship"
			placeholder="Select"
			value={relationship === "other-relative" ? reveals.otherRelative : ""}
			options={OTHER_RELATIVE_OPTIONS}
			invalid={step2Missing}
			invalidFeedback={STEP_2_ERROR}
			onChange={(value) =>
				onChange({
					group,
					relationship: "other-relative",
					reveals: {
						...EMPTY_RELATIONSHIP_REVEALS,
						otherRelative: value as OtherRelativeReveal,
					},
				})
			}
		/>
	);

	const notRelatedValue = relationship === "other" ? reveals.otherPerson : "";
	const notRelatedPanel = (
		<>
			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				<p style={step2LabelStyle}>{STEP_2_LABEL}</p>
				<SgdsRadioGroup
					name="notRelatedRelationship"
					aria-label={STEP_2_LABEL}
					value={notRelatedValue}
					required
					invalid={step2Missing}
					hasFeedback={step2Missing}
					invalidFeedback={STEP_2_ERROR}
					onSgdsChange={(event) =>
						onChange({
							group,
							relationship: "other",
							reveals: {
								...EMPTY_RELATIONSHIP_REVEALS,
								otherPerson: event.detail.value as OtherPersonReveal,
								otherPersonText: reveals.otherPersonText,
							},
						})
					}
				>
					{NOT_RELATED_OPTIONS.map((option) => (
						<SgdsRadio
							key={option.value}
							value={option.value}
							checked={notRelatedValue === option.value}
						>
							{option.label}
						</SgdsRadio>
					))}
				</SgdsRadioGroup>
			</div>
			{notRelatedValue === "others" ? (
				<TextField
					// Figma 4947:48197. The label repeats the card heading; Jes may
					// change it to "Describe your relationship" (open in the 9 Dec note).
					label="How are you related to the patient?"
					name="otherPersonText"
					hintText="For example, son-in-law or family friend."
					value={reveals.otherPersonText}
					onChange={(otherPersonText) =>
						onChange({
							group,
							relationship,
							reveals: { ...reveals, otherPersonText },
						})
					}
					invalid={othersTextMissing}
					invalidFeedback={OTHERS_TEXT_ERROR}
				/>
			) : null}
		</>
	);

	const panel =
		group === "close-family"
			? closeFamilyPanel
			: group === "other-relatives"
				? otherRelativesPanel
				: group === "not-related"
					? notRelatedPanel
					: null;

	// Figma 4947:47934: the follow-up panel sits under all 3 tiles (not
	// between them), 12px below the last tile.
	return (
		<div style={{ display: "flex", flexDirection: "column" }}>
			<TileRadioGroup
				name="relationshipGroup"
				ariaLabel="How are you related to the patient?"
				value={group}
				controlPosition="end"
				labelWeight={600}
				error={showErrors && group === "" ? RELATIONSHIP_ERROR : undefined}
				onChange={(value) => {
					if (value === group) return;
					onChange({
						group: value as RelationshipGroup,
						relationship: value === "not-related" ? "other" : "",
						reveals: EMPTY_RELATIONSHIP_REVEALS,
					});
				}}
				options={GROUP_OPTIONS}
			/>
			{panel ? (
				<ExpandIn key={group}>
					<div style={followUpPanelStyle}>{panel}</div>
				</ExpandIn>
			) : null}
		</div>
	);
}

function isStep2Answered(
	relationship: Relationship,
	reveals: RelationshipReveals,
	mode: "picked" | "complete",
): boolean {
	const picked = relationshipRevealValue(relationship, reveals);
	if (picked === "") return false;
	if (mode === "complete" && picked === "others") {
		return reveals.otherPersonText.trim() !== "";
	}
	return true;
}

/** Is Question 1 fully answered (group, step 2 and any typed text)? */
export function isRelationshipAnswered(
	group: RelationshipGroup,
	relationship: Relationship,
	reveals: RelationshipReveals,
): boolean {
	return group !== "" && isStep2Answered(relationship, reveals, "complete");
}

const REVEAL_LABELS: Record<string, string> = {
	...Object.fromEntries(CLOSE_FAMILY_OPTIONS.map((o) => [o.value, o.label])),
	...Object.fromEntries(OTHER_RELATIVE_OPTIONS.map((o) => [o.value, o.label])),
	"professional-deputy": "Professional deputy",
	others: "Friend, in-law, or someone else",
};

const GROUP_LABELS: Record<RelationshipGroup, string> = {
	"close-family": "Close family",
	"other-relatives": "Other relatives",
	"not-related": "Not related",
	"": "",
};

/**
 * Short "You said" text for S05-v3, e.g. "Close family · Daughter", or the
 * typed relationship for "Friend, in-law, or someone else".
 */
export function relationshipYouSaid(
	group: RelationshipGroup,
	relationship: Relationship,
	reveals: RelationshipReveals,
): string {
	const picked = relationshipRevealValue(relationship, reveals);
	const detail =
		picked === "others" && reveals.otherPersonText.trim() !== ""
			? reveals.otherPersonText.trim()
			: (REVEAL_LABELS[picked] ?? "");
	return [GROUP_LABELS[group || groupForRelationship(relationship)], detail]
		.filter(Boolean)
		.join(" · ");
}
