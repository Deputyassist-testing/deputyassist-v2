"use client";

import { CITIZENSHIP_COUNTRY_OPTIONS } from "../../components/check-if-it-fits/citizenship-country-options";
import { NATIONALITY_OPTIONS } from "../../components/check-if-it-fits/your-details-field-options";
import { maskNric } from "./apply-logic";
import { MOCK_MYINFO, useApply } from "./apply-state";
import { useCheckIfItFits } from "./check-if-it-fits-state";
import {
	type RelevantPerson,
	useRelevantPersons,
} from "./relevant-persons-state";
import { useYourDetails } from "./your-details-state";

/**
 * What the "check what we filled in" screens show, worked out from the
 * answers in steps 1 and 2 plus anything the user changed with an Edit drawer.
 * Prototype only: NRICs, dates of birth and the applicant's own details are
 * mock values (see handoff doc), because steps 1 and 2 never ask for them.
 */

export type ReviewRow = {
	key: string;
	label: string;
	value: string;
	note?: string;
	/** Opens the edit drawer for this field. Absent = no Edit button. */
	editKey?: string;
	/** Goes to another screen to edit (used by Part 4). */
	editHref?: string;
};

// PLACEHOLDER — confirm against Figma: step 2 never asks for these, so the
// prototype fills them from the Figma sample.
const DEFAULT_PERSON_NRIC = "S4123456B";
const DEFAULT_PERSON_DOB = "2 August 1951";

function nationalityLabel(value: string, citizenOf = ""): string {
	if (value === "other" && citizenOf) {
		const country = CITIZENSHIP_COUNTRY_OPTIONS.find(
			(o) => o.value === citizenOf,
		);
		if (country) return `Citizen of ${country.label}`;
	}
	return NATIONALITY_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

function relationLabel(person: RelevantPerson): string {
	return person.relationshipLabel.toLowerCase();
}

export function useApplyValues() {
	const { edits } = useApply();
	const { otherDeputy } = useCheckIfItFits();
	const { person } = useYourDetails();
	const relevant = useRelevantPersons();

	const personNric =
		edits["person-nric"] ?? (person.idNumber || DEFAULT_PERSON_NRIC);
	const sameAddress = person.sameAddress !== "no";
	const personAddress = sameAddress
		? MOCK_MYINFO.address
		: [
				person.blockAndStreet,
				person.unitNumber,
				person.postalCode ? `Singapore ${person.postalCode}` : "",
			]
				.filter(Boolean)
				.join(", ");

	const part1Rows: ReviewRow[] = [
		{
			key: "how-many",
			label: "How many people are applying",
			value:
				edits["how-many"] ??
				(otherDeputy === "yes" ? "2 (you and another person)" : "1 (only you)"),
			editKey: "how-many",
		},
		{
			key: "your-nric",
			label: "Your NRIC",
			value: maskNric(MOCK_MYINFO.nric),
			note: "From Singpass",
		},
		{
			key: "person-nric",
			label: "The patient’s NRIC",
			value: maskNric(personNric),
			// The applicant types the patient's NRIC on S06h (not from Singpass),
			// so it can be edited here (Jes, 1 Dec 2026; Figma A2 updated).
			editKey: "person-nric",
		},
		{
			key: "court-order",
			label: "Court order already in place for the patient",
			value: edits["court-order"] ?? "No",
			editKey: "court-order",
		},
	];

	const careHomeAnswer =
		edits["care-home"] ??
		(relevant.careHome.hasCareHome === "yes" ? "Yes" : "No");

	const part3Rows: ReviewRow[] = [
		{
			key: "person-salutation",
			label: "Salutation",
			value: edits["person-salutation"] ?? person.salutation,
			editKey: "person-salutation",
		},
		{
			key: "person-name",
			label: "Name",
			value: edits["person-name"] ?? person.fullName,
			editKey: "person-name",
		},
		{
			key: "person-nric-3",
			label: "NRIC",
			value: maskNric(personNric),
			editKey: "person-nric",
		},
		{
			key: "person-dob",
			label: "Date of birth",
			value: edits["person-dob"] ?? (person.dateOfBirth || DEFAULT_PERSON_DOB),
			editKey: "person-dob",
		},
		{
			key: "person-nationality",
			label: "Nationality",
			value:
				edits["person-nationality"] ??
				nationalityLabel(person.nationality, person.citizenOf),
			editKey: "person-nationality",
		},
		{
			key: "person-address",
			label: "Home address",
			value: edits["person-address"] ?? personAddress,
			note:
				sameAddress && !edits["person-address"]
					? "Same as your address"
					: undefined,
			editKey: "person-address",
		},
		{
			key: "care-home",
			label: "Lives in a nursing home or care home",
			value: careHomeAnswer,
			note: edits["care-home"] ? undefined : "From your answers in step 2",
			editKey: "care-home",
		},
	];

	const part4Rows = buildPart4Rows(relevant);

	return {
		part1Rows,
		part3Rows,
		part4Rows,
		personNric,
	};
}

const RELEVANT_PERSONS_OVERVIEW = "/check-if-it-fits/relevant-persons/overview";

function describePerson(person: RelevantPerson): ReviewRow {
	const label =
		person.kind === "spouse"
			? `Spouse · ${person.fullName}`
			: `${person.fullName} · ${relationLabel(person)}`;
	if (person.alive === "no") {
		return {
			key: person.id,
			label,
			value: "Has passed away",
			editHref: RELEVANT_PERSONS_OVERVIEW,
		};
	}
	if (person.canGiveConsent === "no") {
		return {
			key: person.id,
			label,
			value: "Cannot give consent",
			note: `Your reason: ${consentReason(person)}`,
			editHref: RELEVANT_PERSONS_OVERVIEW,
		};
	}
	const contactLine = [person.email, person.mobile].filter(Boolean).join(" · ");
	return {
		key: person.id,
		label,
		value: contactLine || "Contact details not added yet",
		note: "After you submit, the court sends them a link to give consent on Singpass.",
		editHref: RELEVANT_PERSONS_OVERVIEW,
	};
}

const CONSENT_REASONS: Record<string, string> = {
	"cannot-make-decisions": "they lack mental capacity",
	"passed-away": "they have passed away",
	"not-involved": "they are not involved in the patient's care at all",
	"cannot-reach": "you cannot reach them",
	"under-21": "they are under 21",
	"court-rules": "consent is not needed under a practice direction",
};
const REACH_REASONS: Record<string, string> = {
	"lost-touch": "You lost touch",
	overseas: "They live overseas and cannot be reached",
	"no-reply": "You tried to reach them, but there was no reply",
};

function consentReason(person: RelevantPerson): string {
	const base = CONSENT_REASONS[person.cannotGiveConsentReason] ?? "not given";
	if (person.cannotGiveConsentReason === "cannot-reach") {
		const why =
			person.cannotReachReason === "another-reason"
				? person.anotherReasonText
				: REACH_REASONS[person.cannotReachReason];
		return why ? `${base}. ${why}.` : base;
	}
	if (
		person.cannotGiveConsentReason === "not-involved" &&
		person.notInvolvedText.trim() !== ""
	) {
		return `${base}. ${person.notInvolvedText.trim()}`;
	}
	return base;
}

function buildPart4Rows(
	relevant: ReturnType<typeof useRelevantPersons>,
): ReviewRow[] {
	const listed: RelevantPerson[] = [
		relevant.father,
		relevant.mother,
		relevant.spouse,
		...relevant.children,
		...relevant.siblings,
	].filter(
		(p): p is RelevantPerson =>
			p !== undefined && !p.isApplicant && p.fullName.trim() !== "",
	);

	const rows: ReviewRow[] = listed.map(describePerson);

	const others = relevant.otherFamily.filter((p) => p.fullName.trim() !== "");
	rows.push({
		key: "other-relevant",
		label: "Other relevant persons",
		value:
			others.length === 0
				? "None added"
				: others.map((p) => `${p.fullName} · ${relationLabel(p)}`).join(", "),
		editHref: RELEVANT_PERSONS_OVERVIEW,
	});

	const allDeclared = relevant.declarations.every(Boolean);
	rows.push({
		key: "additional",
		label: "Additional information and declarations",
		value: `${
			relevant.additionalInformation.trim() === ""
				? "No additional information"
				: "Additional information added"
		} · ${
			allDeclared
				? "All 3 declarations confirmed in step 2"
				: "Declarations not confirmed yet"
		}`,
		editHref: RELEVANT_PERSONS_OVERVIEW,
	});
	return rows;
}
