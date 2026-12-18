import { isValidFin, isValidNric } from "./nric";
import { isValidPassport } from "./passport";

/**
 * A "field kind" says what a text box holds, so the right check and the right
 * error come with it. Put `kind="nric"` on a `TextField` and it checks the
 * NRIC checksum for you; call `validateField("nric", value)` when the screen
 * checks everything on Continue / Save.
 *
 *   email  something@something.something, no spaces
 *   nric   NRIC number: starts with S or T, with the checksum letter
 *   fin    FIN number: starts with F, G or M, with the checksum letter
 *   passport passport number, any country: 6 to 9 letters or digits
 *   mobile Singapore mobile number: 8 digits, starting with 8 or 9
 *
 * To add a kind (postal code, ...): add its name here and one entry in
 * FIELD_KINDS below. Nothing else changes.
 */
export type FieldKind = "email" | "nric" | "fin" | "passport" | "mobile";

interface FieldKindRule {
	isValid: (value: string) => boolean;
	/** Shown when a filled-in value fails the check. */
	error: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 8 digits, starting with 8 or 9. Spaces are ignored so "9123 4567" is fine.
const MOBILE_PATTERN = /^[89]\d{7}$/;

// PLACEHOLDER — confirm against Figma: the NRIC, FIN and mobile error wording
// was given by the designer (11 Dec), not taken from a Figma frame.
export const FIELD_KINDS: Record<FieldKind, FieldKindRule> = {
	email: {
		isValid: (value) => EMAIL_PATTERN.test(value.trim()),
		error: "Enter an email address in the right format, like name@example.com.",
	},
	nric: {
		isValid: isValidNric,
		error: "Please enter a valid NRIC",
	},
	fin: {
		isValid: isValidFin,
		error: "Please enter a valid FIN",
	},
	passport: {
		isValid: isValidPassport,
		error: "Please enter a valid passport number",
	},
	mobile: {
		isValid: (value) => MOBILE_PATTERN.test(value.replace(/\s+/g, "")),
		error: "Please enter a valid mobile number",
	},
};

/**
 * The error for a filled-in value, or undefined when it is fine.
 * An empty value is never an error here: "required" is a separate message
 * that each screen decides (some fields are optional).
 */
export function validateField(
	kind: FieldKind | undefined,
	value: string,
): string | undefined {
	if (!kind || value.trim() === "") return undefined;
	return FIELD_KINDS[kind].isValid(value) ? undefined : FIELD_KINDS[kind].error;
}

/** ID type dropdown → field kind. */
export function fieldKindForIdType(idType: string): FieldKind | undefined {
	return idType === "nric" || idType === "fin" || idType === "passport"
		? idType
		: undefined;
}
