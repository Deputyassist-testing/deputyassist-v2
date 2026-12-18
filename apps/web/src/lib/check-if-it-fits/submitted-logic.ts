import type { PersonTold } from "../ifams/ifams-submission";

/**
 * Wording rules for the "You submitted your application" screen (Figma A7-v2).
 * Pure, so it can be tested and handed to the dev as it is.
 */

function joinWithAnd(parts: string[]): string {
	if (parts.length <= 1) return parts.join("");
	return `${parts.slice(0, -1).join(", ")} and ${parts[parts.length - 1]}`;
}

/** "by email and SMS" → "an email and SMS". */
function messageText(how: string): string {
	switch (how) {
		case "by email and SMS":
			return "an email and SMS";
		case "by email":
			return "an email";
		default:
			return "an SMS";
	}
}

/**
 * "David Tan gets an email and SMS with a link to give consent on Singpass. You do not need to do anything."
 * Returns undefined when nobody is asked (the step is left out).
 */
export function consentStepText(persons: PersonTold[]): string | undefined {
	if (persons.length === 0) return undefined;
	const tail = "You do not need to do anything.";
	if (persons.length === 1) {
		const [only] = persons;
		return `${only.name} gets ${messageText(only.how)} with a link to give consent on Singpass. ${tail}`;
	}
	const names = joinWithAnd(persons.map((p) => p.name));
	return `${names} each get a link by email or SMS to give consent on Singpass. ${tail}`;
}

/**
 * "Bank statement for the second account. Send it on iFAMS when you have it. On iFAMS, these are called “late documents”."
 * Returns undefined when every document was added (the step is left out).
 */
export function lateDocumentsText(missingTitles: string[]): string | undefined {
	if (missingTitles.length === 0) return undefined;
	// "Your birth certificate, the patient’s NRIC and bank statement": only the first word keeps its capital.
	const list = joinWithAnd(
		missingTitles.map((title, index) =>
			index === 0 ? title : `${title.charAt(0).toLowerCase()}${title.slice(1)}`,
		),
	);
	const send =
		missingTitles.length === 1
			? "Send it on iFAMS when you have it."
			: "Send them on iFAMS when you have them.";
	return `${list}. ${send} On iFAMS, these are called “late documents”.`;
}

/** "2 things" / "1 thing" left to do: the filing fee, plus the documents still missing. */
export function thingsLeftText(hasLateDocuments: boolean): string {
	return hasLateDocuments
		? "There are 2 things left for you to do."
		: "There is 1 thing left for you to do.";
}
