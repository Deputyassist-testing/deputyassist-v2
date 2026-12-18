/**
 * What the prototype remembers about the (pretend) submission: when it was
 * sent, who was told. The real product gets the application number and time
 * from the real iFAMS acknowledgement.
 */

import type { IfamsFormData, IfamsPersonRow } from "./ifams-form-data";

export const IFAMS_SUBMISSION_KEY = "ifams-submitted";

type Submission = { submittedAt: string };

export function saveSubmission(at: Date = new Date()): void {
	try {
		const value: Submission = { submittedAt: at.toISOString() };
		window.sessionStorage.setItem(IFAMS_SUBMISSION_KEY, JSON.stringify(value));
	} catch {
		// Private mode: the screens then show the time they were opened.
	}
}

export function loadSubmission(): Date | undefined {
	try {
		const raw = window.sessionStorage.getItem(IFAMS_SUBMISSION_KEY);
		if (!raw) return undefined;
		const parsed = JSON.parse(raw) as Partial<Submission>;
		const date = new Date(parsed.submittedAt ?? "");
		return Number.isNaN(date.getTime()) ? undefined : date;
	} catch {
		return undefined;
	}
}

const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

/** "21 October 2026". */
export function formatSubmittedDate(date: Date): string {
	return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** "2:41pm". */
export function formatSubmittedTime(date: Date): string {
	const hours = date.getHours();
	const minutes = String(date.getMinutes()).padStart(2, "0");
	return `${hours % 12 === 0 ? 12 : hours % 12}:${minutes}${hours < 12 ? "am" : "pm"}`;
}

export type PersonTold = { name: string; how: string };

function howTold(person: IfamsPersonRow): string {
	const email = person.email.trim() !== "";
	const sms = person.contact.trim() !== "";
	if (email && sms) return "by email and SMS";
	if (email) return "by email";
	if (sms) return "by SMS";
	return "";
}

/**
 * The relevant persons iFAMS asks for consent: everyone listed who can give
 * consent (no reason for not giving it) and has an email or a mobile number.
 */
export function relevantPersonsTold(
	data: IfamsFormData | undefined,
): PersonTold[] {
	if (!data) return [];
	const rp = data.relevantPersons;
	const rows = [
		rp.father,
		rp.mother,
		...rp.spouse,
		...rp.children,
		...rp.siblings,
		...rp.other,
	].filter((row): row is IfamsPersonRow => row !== undefined);
	return rows
		.filter((row) => row.name.trim() !== "" && row.reasonCode === "")
		.map((row) => ({ name: row.name.trim(), how: howTold(row) }))
		.filter((person) => person.how !== "");
}

/** "David Tan (by email and SMS)", several people joined with " · ". */
export function describePersonsTold(persons: PersonTold[]): string {
	return persons.length === 0
		? "No one needs to be told"
		: persons.map((p) => `${p.name} (${p.how})`).join(" · ");
}
