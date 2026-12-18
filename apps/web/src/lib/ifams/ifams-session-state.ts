/**
 * Everything the iFAMS pages keep in sessionStorage. The PDF download sends
 * these to the server so the headless browser that draws the PDF sees exactly
 * what the user sees (their answers, plus anything they changed on the pages).
 */

export const IFAMS_SESSION_KEYS = [
	"ifams-form-data",
	"ifams-draft",
	"ifams-baseline",
	"ifams-rel-patient",
	"ifams-deceased-names",
] as const;

export type IfamsSessionState = Partial<
	Record<(typeof IFAMS_SESSION_KEYS)[number], string>
>;

export function readIfamsSessionState(): IfamsSessionState {
	const state: IfamsSessionState = {};
	try {
		for (const key of IFAMS_SESSION_KEYS) {
			const value = window.sessionStorage.getItem(key);
			if (value !== null) state[key] = value;
		}
	} catch {
		// sessionStorage unavailable: send nothing
	}
	return state;
}

/** Keeps only the known keys, with string values: the server must not trust the body. */
export function sanitiseIfamsSessionState(input: unknown): IfamsSessionState {
	const state: IfamsSessionState = {};
	if (typeof input !== "object" || input === null) return state;
	for (const key of IFAMS_SESSION_KEYS) {
		const value = (input as Record<string, unknown>)[key];
		if (typeof value === "string" && value.length < 2_000_000) {
			state[key] = value;
		}
	}
	return state;
}
