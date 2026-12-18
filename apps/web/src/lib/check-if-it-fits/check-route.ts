/**
 * Which questions "Check if it fits" asks, and in what order. Pure, so it can
 * be tested and handed to the dev as it is.
 *
 * Figma "Note · Routes after S04-10 (16 Dec)" (5162:55321):
 * - All four apply → S04-1, S04-3, S04-7, S04-8 → step 2. Progress "of 4".
 *   No S05-v3, because the user has already chosen the simplified application.
 * - One or more do not apply → the standard application reply (in the chat).
 * - I am not sure → S04-1 to S04-8 → S05-v3. Progress "of 7".
 */

import type {
	MedicalReportAnswer,
	WaysToApplyAnswer,
} from "./check-if-it-fits-state";

/**
 * The limits of the simplified application. One setting each (Figma note), so
 * the Check if it fits screens change together.
 */
export const ASSETS_LIMIT = "$80,000";
export const CPF_LIMIT = "$60,000";

/** S04-10 · Two ways to apply. */
export const TWO_WAYS_ROUTE = "/check-if-it-fits/two-ways-to-apply";
/** S05-v3 · Compare, then choose. */
export const COMPARE_ROUTE = "/check-if-it-fits/compare-choose";

export type QuestionId =
	| "relationship"
	| "tasks"
	| "assets"
	| "cpf"
	| "consent"
	| "other-deputy"
	| "medical-report";

const SEVEN_QUESTIONS: QuestionId[] = [
	"relationship",
	"tasks",
	"assets",
	"cpf",
	"consent",
	"other-deputy",
	"medical-report",
];

const FOUR_QUESTIONS: QuestionId[] = [
	"relationship",
	"tasks",
	"other-deputy",
	"medical-report",
];

/** True after "All four apply" on S04-10. Anything else asks all seven. */
export function isFourQuestionRoute(answer: WaysToApplyAnswer): boolean {
	return answer === "all-apply";
}

function questionsFor(
	answer: WaysToApplyAnswer,
	question: QuestionId,
): QuestionId[] {
	// A question that the short route skips (opened directly) still needs a
	// place in the order, so it falls back to the full list.
	return isFourQuestionRoute(answer) && FOUR_QUESTIONS.includes(question)
		? FOUR_QUESTIONS
		: SEVEN_QUESTIONS;
}

const questionRoute = (question: QuestionId) => `/check-if-it-fits/${question}`;

/** Progress props for the shell, e.g. "Question 2 of 4". */
export function questionProgress(
	answer: WaysToApplyAnswer,
	question: QuestionId,
): { progressLabel: string; progressValue: number; progressSegments: number } {
	const questions = questionsFor(answer, question);
	const number = questions.indexOf(question) + 1;
	return {
		progressLabel: `Question ${number} of ${questions.length}`,
		progressValue: (number / questions.length) * 100,
		progressSegments: questions.length,
	};
}

/** Where Continue goes. Not for the last question: see lastQuestionRoute. */
export function nextQuestionRoute(
	answer: WaysToApplyAnswer,
	question: QuestionId,
): string {
	const questions = questionsFor(answer, question);
	const next = questions[questions.indexOf(question) + 1];
	return next ? questionRoute(next) : COMPARE_ROUTE;
}

/** Where Back goes. From the first question, back to S04-10. */
export function previousQuestionRoute(
	answer: WaysToApplyAnswer,
	question: QuestionId,
): string {
	const questions = questionsFor(answer, question);
	const previous = questions[questions.indexOf(question) - 1];
	return previous ? questionRoute(previous) : TWO_WAYS_ROUTE;
}

/**
 * Q7 sets where step 2 starts (Figma note, 24 Nov): "Yes, I have it" goes to
 * S06f Upload; the other answers go to My plan (S06a, or its "Doctor is
 * preparing it" state).
 */
export function stepTwoStartRoute(medicalReport: MedicalReportAnswer): string {
	return medicalReport === "have-it"
		? "/check-if-it-fits/medical-report-guide/upload"
		: "/check-if-it-fits/medical-report-guide/plan";
}

/** Where Continue goes from S04-8, the last question on both routes. */
export function lastQuestionRoute(
	answer: WaysToApplyAnswer,
	medicalReport: MedicalReportAnswer,
): string {
	return isFourQuestionRoute(answer)
		? stepTwoStartRoute(medicalReport)
		: COMPARE_ROUTE;
}
