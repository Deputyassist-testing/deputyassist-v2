/**
 * NRIC / FIN check. The last letter is a checksum of the 7 digits, so a typo
 * in any digit (or a made-up number) fails.
 *
 * Shape: one prefix letter (S, T = NRIC; F, G, M = FIN), 7 digits, 1 check letter.
 * How the check letter is worked out:
 *   1. Multiply the 7 digits by 2, 7, 6, 5, 4, 3, 2 and add them up.
 *   2. Add 4 for a T or G prefix, or 3 for an M prefix.
 *   3. Take the remainder after dividing by 11.
 *   4. Look the remainder up in the table for that prefix.
 *
 * An NRIC must start with S or T and a FIN with F, G or M (`isValidNric`,
 * `isValidFin`); `isValidNricFin` accepts either, for places that do not know
 * which one the person has.
 *
 * The M-series table is kept as the mock iFAMS has it; confirm with the court
 * if M numbers matter.
 */

const WEIGHTS = [2, 7, 6, 5, 4, 3, 2];

const CHECK_LETTERS = {
	ST: ["J", "Z", "I", "H", "G", "F", "E", "D", "C", "B", "A"],
	FG: ["X", "W", "U", "T", "R", "Q", "P", "N", "M", "L", "K"],
	M: ["K", "L", "J", "N", "P", "Q", "R", "T", "U", "W", "X"],
};

export function isValidNricFin(value: string): boolean {
	const text = value.trim().toUpperCase();
	if (!/^[STFGM]\d{7}[A-Z]$/.test(text)) return false;
	const prefix = text[0];
	let total = text
		.slice(1, 8)
		.split("")
		.reduce((sum, digit, index) => sum + Number(digit) * WEIGHTS[index], 0);
	if (prefix === "T" || prefix === "G") total += 4;
	if (prefix === "M") total += 3;
	const table =
		prefix === "M"
			? CHECK_LETTERS.M
			: prefix === "F" || prefix === "G"
				? CHECK_LETTERS.FG
				: CHECK_LETTERS.ST;
	return table[total % 11] === text[8];
}

/** NRIC: starts with S or T, and the check letter matches. */
export function isValidNric(value: string): boolean {
	return /^[ST]/i.test(value.trim()) && isValidNricFin(value);
}

/** FIN: starts with F, G or M, and the check letter matches. */
export function isValidFin(value: string): boolean {
	return /^[FGM]/i.test(value.trim()) && isValidNricFin(value);
}
