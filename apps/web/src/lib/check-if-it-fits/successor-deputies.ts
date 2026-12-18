import { useMemo } from "react";
import {
	type RelevantPerson,
	useRelevantPersons,
} from "./relevant-persons-state";

/*
 * Successor deputies (P2-05, FB-023). The applicant can name up to two: a
 * first and a second. Each place goes to one person only.
 */

export type SuccessorPlace = "first" | "second";

/** Someone who already holds a successor deputy place. */
export type SuccessorHolder = { place: SuccessorPlace; name: string };

type SuccessorFields = Pick<
	RelevantPerson,
	"id" | "kind" | "fullName" | "canGiveConsent" | "isApplicant"
> &
	Pick<RelevantPerson, "successorDeputy" | "successorDeputyOrder">;

/** The people named as successor deputies, first before second. */
export function namedSuccessors<T extends SuccessorFields>(people: T[]): T[] {
	return people
		.filter(
			(person) =>
				!person.isApplicant &&
				person.canGiveConsent === "yes" &&
				person.successorDeputy === "yes" &&
				person.successorDeputyOrder !== "",
		)
		.sort((a, b) =>
			a.successorDeputyOrder.localeCompare(b.successorDeputyOrder),
		);
}

/** Places held by anyone other than the person being added or edited. */
export function successorHoldersExcept(
	people: SuccessorFields[],
	id: string,
): SuccessorHolder[] {
	return namedSuccessors(people)
		.filter((person) => person.id !== id)
		.map((person) => ({
			place: person.successorDeputyOrder as SuccessorPlace,
			name: person.fullName.trim(),
		}));
}

/** Figma S07b · Error · Successor place not picked (5063:50409). */
export const SUCCESSOR_PLACE_REQUIRED_ERROR =
	"Select first or second successor deputy.";
/** Figma S07b · Error · 2 successor deputies already named (5063:51199). */
export const SUCCESSORS_FULL_ERROR =
	"You have already named two successor deputies. That is the most you can name. Select No.";

/**
 * What is wrong with the successor deputy answer, if anything.
 * - "question": picked Yes when both places are gone. Shows above Yes / No.
 * - "place": picked a place someone else holds. Shows above First / Second.
 * Both show as soon as the answer is picked. A place not picked yet is only
 * an error after Add or Save (see `missingPlace`).
 */
export function successorProblem(
	person: Pick<
		RelevantPerson,
		"canGiveConsent" | "successorDeputy" | "successorDeputyOrder"
	>,
	holders: SuccessorHolder[],
): { question?: string; place?: string; missingPlace?: boolean } {
	if (person.canGiveConsent !== "yes" || person.successorDeputy !== "yes") {
		return {};
	}
	if (holders.length >= 2) return { question: SUCCESSORS_FULL_ERROR };
	const place = person.successorDeputyOrder;
	if (place === "") return { missingPlace: true };
	const holder = holders.find((item) => item.place === place);
	if (!holder) return {};
	// Figma S07b · Error · Successor place already taken (5063:50801).
	const other = place === "first" ? "second" : "first";
	return {
		place: `${holder.name} is already your ${place} successor deputy. Select ${other}, or change ${holder.name}’s answer first.`,
	};
}

/* ------------------------------------------------------------------ */
/* Documents                                                            */
/* ------------------------------------------------------------------ */

/**
 * A successor deputy's documents are kept by person, not by place, so files
 * never move to someone else when the places change.
 */
export type SuccessorDocumentKey =
	`successor:${string}:${"nric" | "relationship"}`;

export type SuccessorDocument = {
	key: SuccessorDocumentKey;
	title: string;
	helperText: string;
};

/**
 * Two rows for each successor deputy (Figma S09a · State · Successor deputy
 * documents, 5063:52349): NRIC, and the birth certificate that shows how they
 * are related. The patient's spouse gives a marriage certificate instead
 * (S09a-S-01; no Figma frame, same wording pattern).
 */
export function successorDocuments(
	people: SuccessorFields[],
): SuccessorDocument[] {
	return namedSuccessors(people).flatMap((person) => {
		const name = person.fullName.trim();
		const certificate =
			person.kind === "spouse" ? "marriage certificate" : "birth certificate";
		return [
			{
				key: `successor:${person.id}:nric` as const,
				title: `${name}’s NRIC`,
				helperText: `${name} is your ${person.successorDeputyOrder} successor deputy. A scan or photo of the front and back.`,
			},
			{
				key: `successor:${person.id}:relationship` as const,
				title: `${name}’s ${certificate}`,
				helperText: `Shows how ${name} is related to the patient.`,
			},
		];
	});
}

/** The successor deputy rows for the people named in Relevant persons. */
export function useSuccessorDocuments(): SuccessorDocument[] {
	const { father, mother, spouse, children, siblings } = useRelevantPersons();
	return useMemo(
		() =>
			successorDocuments(
				[father, mother, spouse, ...children, ...siblings].filter(
					(person): person is RelevantPerson => Boolean(person),
				),
			),
		[father, mother, spouse, children, siblings],
	);
}
