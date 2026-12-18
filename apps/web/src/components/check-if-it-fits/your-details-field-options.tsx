export const SALUTATION_OPTIONS = [
	{ value: "Mr", label: "Mr" },
	{ value: "Mrs", label: "Mrs" },
	{ value: "Ms", label: "Ms" },
	{ value: "Mdm", label: "Mdm" },
	{ value: "Dr", label: "Dr" },
];

export const SALUTATION_ERROR = "Select a salutation.";

export type IdType = "nric" | "fin" | "passport";

export const ID_TYPE_OPTIONS: { value: IdType; label: string }[] = [
	{ value: "nric", label: "NRIC" },
	{ value: "fin", label: "FIN" },
	{ value: "passport", label: "Passport" },
];

export function idNumberFieldLabel(idType: string): string {
	if (idType === "fin") return "FIN number";
	if (idType === "passport") return "Passport number";
	return "NRIC number";
}

/**
 * Example under the ID number field. Examples are hint text, never a
 * placeholder (P2-23, 15 Dec; Figma S06h 5013:82444, S06i 5013:82555, S07b).
 */
export function idNumberHint(idType: string): string {
	if (idType === "fin") return "For example, F1234567N.";
	if (idType === "passport") return "For example, K1234567A.";
	return "For example, S1234567D.";
}

/** Figma S06h note (6 Nov): "Enter the NRIC number." (or FIN / passport). */
export function idNumberRequiredError(idType: string): string {
	if (idType === "fin") return "Enter the FIN number.";
	if (idType === "passport") return "Enter the passport number.";
	return "Enter the NRIC number.";
}

/** The other deputy's ID number is empty (Figma S06i · Error, 5063:51938). */
export function theirIdNumberRequiredError(idType: string): string {
	if (idType === "fin") return "Enter their FIN number.";
	if (idType === "passport") return "Enter their passport number.";
	return "Enter their NRIC number.";
}

/**
 * Figma S06g to S06j progress bar (4 segments): "Step 1 of 2" and "Step 1 of
 * 3" are a quarter full, "Step 2 of 3" is half full, the last step is full.
 */
export function yourDetailsProgress(step: number, total: number): number {
	if (step >= total) return 100;
	return Math.ceil((((step - 0.5) / total) * 100) / 25) * 25;
}

/**
 * Moves focus to the first field with an error, in screen order (handoff
 * States check: "focus to the first field with an error").
 */
export function focusFirstError(
	order: { key: string; name: string }[],
	errors: Record<string, string | undefined>,
) {
	const first = order.find((field) => errors[field.key]);
	if (!first) return;
	window.requestAnimationFrame(() => {
		const element = document.querySelector<HTMLElement>(
			`[name="${first.name}"]`,
		);
		if (!element) return;
		element.scrollIntoView({ block: "center" });
		// SGDS Select and the tile radio group do not pass focus() on to their
		// inner control, so focus the first focusable part inside them.
		const inner =
			element.shadowRoot?.querySelector<HTMLElement>(
				"input:not([type=hidden]), button, [tabindex='0']",
			) ?? element.querySelector<HTMLElement>("sgds-radio, input");
		(inner ?? element).focus();
	});
}

export const FULL_NAME_REQUIRED_ERROR =
	"Enter their full name, as on their ID.";

export const NATIONALITY_OPTIONS = [
	{ value: "singapore-citizen", label: "Singapore citizen" },
	{ value: "singapore-pr", label: "Singapore PR" },
	{ value: "other", label: "Other" },
];
export const NATIONALITY_ERROR = "Select their nationality.";
// PLACEHOLDER — confirm against Figma: Figma has no "Other" follow-up.
export const CITIZEN_OF_LABEL = "Which country are they a citizen of?";
export const CITIZEN_OF_PLACEHOLDER = "Type to search";
export const CITIZEN_OF_ERROR = "Select the country they are a citizen of.";

export const DATE_OF_BIRTH_ERROR =
	"Enter their date of birth, like 02/08/1951.";
export const DATE_OF_BIRTH_FUTURE_ERROR =
	"Enter a date of birth that is not in the future.";

export function isFutureDate(value: string): boolean {
	const [day, month, year] = value.split("/").map(Number);
	if (!day || !month || !year) return false;
	const parsed = new Date(year, month - 1, day);
	const today = new Date();
	today.setHours(0, 0, 0, 0);
	return parsed > today;
}
