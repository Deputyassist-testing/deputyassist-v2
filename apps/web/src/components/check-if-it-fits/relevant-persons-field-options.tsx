export const SIBLING_RELATIONSHIP_OPTIONS = [
	{ value: "Brother", label: "Brother" },
	{ value: "Sister", label: "Sister" },
];

// PLACEHOLDER — confirm against Figma: no dedicated "Add a child" screen
// exists (the default S07a overview only shows MyInfo-sourced children).
// Inferred from the edit-David-Tan screen's "Son" relationship value.
export const CHILD_RELATIONSHIP_OPTIONS = [
	{ value: "Son", label: "Son" },
	{ value: "Daughter", label: "Daughter" },
];

// P2-03 / P2-04 (15 Dec 2026): iFAMS order. Values are unchanged so saved
// answers and the iFAMS mapping keep working; only the labels changed.
export const CANNOT_GIVE_CONSENT_REASON_OPTIONS = [
	{ value: "cannot-make-decisions", label: "They lack mental capacity" },
	{ value: "passed-away", label: "They have passed away" },
	{
		value: "not-involved",
		label: "They are not involved in the patient's care at all",
	},
	{ value: "cannot-reach", label: "I cannot reach them" },
	{ value: "under-21", label: "They are under 21" },
	{
		value: "court-rules",
		label: "Consent is not needed under a practice direction",
	},
];

/** Figma S07c-3 (5053:49527): note under "They lack mental capacity". */
export const LACKS_CAPACITY_NOTE =
	"Being old does not on its own mean a person lacks mental capacity. The court needs a memo or report from their doctor that says so. We will add it to your documents list.";

/** Figma S07c-2 (5013:61681): note above the "not involved" reason box. */
export const NOT_INVOLVED_NOTE =
	"Visiting the patient counts as being involved, even if it is only on weekends.";

/** Figma S07c-4 (5053:49882): warning under the practice direction option. */
export const PRACTICE_DIRECTION_WARNING_TITLE = "Check before you pick this";
export const PRACTICE_DIRECTION_WARNING_BODY =
	"This is only for some special school cases. If it does not apply to this person, they will need to sign a printed consent form. This can delay your application by three days or more.";
export const PRACTICE_DIRECTION_CHECKBOX_LABEL =
	"I have checked that this applies to this person";
export const PRACTICE_DIRECTION_CONFIRM_ERROR =
	"Confirm that this applies to this person, or pick another reason.";

export const CANNOT_REACH_REASON_OPTIONS = [
	{
		value: "lost-touch",
		label: "I have lost touch and have no contact details",
	},
	{ value: "overseas", label: "They live overseas and I cannot reach them" },
	{ value: "no-reply", label: "They did not reply when I tried to reach them" },
	{ value: "another-reason", label: "Another reason" },
];

// Error copy from the Figma handoff "States check" table (Family consent,
// 3989:69788) and the S07b-0 / S07c / S07c-1 error frames.
export const FULL_NAME_REQUIRED_ERROR = "Enter their full name.";
export const RELATIONSHIP_REQUIRED_ERROR = "Select how they are related.";
export const CAN_GIVE_CONSENT_REQUIRED_ERROR =
	"Select if this person can give consent.";
/** Figma S07b-0 · Error · Missing details (5013:59418). */
export function idNumberOrNotSureError(idType: string): string {
	const label =
		idType === "fin" ? "FIN" : idType === "passport" ? "passport" : "NRIC";
	return `Enter their ${label} number or tick “I am not sure”.`;
}
export const CONTACT_INFO_REQUIRED_ERROR =
	"Add an email address or a mobile number.";
export const CANNOT_GIVE_CONSENT_REASON_ERROR =
	"Select why they cannot give consent.";
export function cannotReachReasonError(personName: string): string {
	return `Select why you cannot reach ${personName}.`;
}
export const ANOTHER_REASON_REQUIRED_ERROR =
	"Tell us why you cannot reach them.";
// P1-06 (FB-071), 9 Dec 2026: both boxes are now required. Figma S07c ·
// Error · What you tried not typed (4931:47041) and S07c-2 · Error · Reason
// not typed (4931:46915).
export const WHAT_TRIED_REQUIRED_ERROR = "Tell us what you tried, and when.";
export const NOT_INVOLVED_REQUIRED_ERROR =
	"Tell us why they are not involved in the patient's care.";
export const CARE_HOME_NAME_REQUIRED_ERROR = "Enter the name of the home.";
export const HAS_CARE_HOME_REQUIRED_ERROR =
	"Select if the patient lives in a nursing home or care home.";

export const SUCCESSOR_DEPUTY_OPTIONS = [
	{ value: "yes", label: "Yes, as a successor deputy" },
	{ value: "no", label: "No" },
];

/** Figma S07b · State · Successor deputy: Yes (3989:69245). */
export const SUCCESSOR_DEPUTY_ORDER_OPTIONS = [
	{ value: "first", label: "First successor deputy" },
	{ value: "second", label: "Second successor deputy" },
];

/** Badge on the S07a row (Figma S07a · State · Successor deputies named, 5063:51602). */
export function successorDeputyBadgeLabel(order: string): string {
	if (order === "first") return "Successor deputy · First";
	if (order === "second") return "Successor deputy · Second";
	return "";
}

/** Tag shown on a relevant person's row — see S07a-1's tag legend for the copy each one maps to. */
export type ConsentTag =
	| "applicant"
	| "consent-link"
	| "cannot-be-reached"
	| "notice"
	| "not-needed"
	| "none";

export function consentTagForPerson(person: {
	canGiveConsent: "yes" | "no" | "";
	email: string;
	mobile: string;
	cannotGiveConsentReason: string;
}): ConsentTag {
	if (person.canGiveConsent === "yes") {
		return person.email.trim() !== "" || person.mobile.trim() !== ""
			? "consent-link"
			: "none";
	}
	if (person.canGiveConsent === "no") {
		return person.cannotGiveConsentReason === "cannot-reach"
			? "cannot-be-reached"
			: "not-needed";
	}
	return "none";
}
