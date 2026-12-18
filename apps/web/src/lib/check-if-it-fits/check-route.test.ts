import { describe, expect, it } from "vitest";
import {
	COMPARE_ROUTE,
	lastQuestionRoute,
	nextQuestionRoute,
	previousQuestionRoute,
	type QuestionId,
	questionProgress,
	TWO_WAYS_ROUTE,
} from "./check-route";

/** Press Continue from Q1 until the last question. */
function walk(answer: "all-apply" | "not-sure"): QuestionId[] {
	const seen: QuestionId[] = ["relationship"];
	let current: QuestionId = "relationship";
	while (current !== "medical-report") {
		current = nextQuestionRoute(answer, current).replace(
			"/check-if-it-fits/",
			"",
		) as QuestionId;
		seen.push(current);
	}
	return seen;
}

describe("Check if it fits routes after S04-10", () => {
	it("asks four questions after All four apply", () => {
		expect(walk("all-apply")).toEqual([
			"relationship",
			"tasks",
			"other-deputy",
			"medical-report",
		]);
		expect(questionProgress("all-apply", "other-deputy")).toEqual({
			progressLabel: "Question 3 of 4",
			progressValue: 75,
			progressSegments: 4,
		});
	});

	it("asks seven questions after I am not sure", () => {
		expect(walk("not-sure")).toHaveLength(7);
		expect(questionProgress("not-sure", "other-deputy").progressLabel).toBe(
			"Question 6 of 7",
		);
	});

	it("skips S05-v3 only on the four-question route", () => {
		expect(lastQuestionRoute("not-sure", "not-yet")).toBe(COMPARE_ROUTE);
		expect(lastQuestionRoute("all-apply", "not-yet")).toBe(
			"/check-if-it-fits/medical-report-guide/plan",
		);
		expect(lastQuestionRoute("all-apply", "have-it")).toBe(
			"/check-if-it-fits/medical-report-guide/upload",
		);
	});

	it("goes back the way the user came", () => {
		expect(previousQuestionRoute("all-apply", "relationship")).toBe(
			TWO_WAYS_ROUTE,
		);
		expect(previousQuestionRoute("all-apply", "other-deputy")).toBe(
			"/check-if-it-fits/tasks",
		);
		expect(previousQuestionRoute("not-sure", "other-deputy")).toBe(
			"/check-if-it-fits/consent",
		);
	});

	it("asks all seven when a question is opened directly", () => {
		expect(questionProgress("", "relationship").progressLabel).toBe(
			"Question 1 of 7",
		);
	});
});
