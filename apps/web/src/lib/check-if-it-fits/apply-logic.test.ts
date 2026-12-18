import { describe, expect, it } from "vitest";
import {
	ANSWER_CHARACTER_LIMIT,
	buildPart5Questions,
	fixSpelling,
	isAnswerTooLong,
	maskNric,
} from "./apply-logic";

describe("maskNric", () => {
	it("keeps the first letter and last four characters", () => {
		expect(maskNric("S1234123A")).toBe("S****123A");
		expect(maskNric("s2345456b")).toBe("S****456B");
	});
	it("leaves very short values alone", () => {
		expect(maskNric("S12")).toBe("S12");
	});
});

describe("isAnswerTooLong", () => {
	it("flags answers over the limit only", () => {
		expect(isAnswerTooLong("a".repeat(ANSWER_CHARACTER_LIMIT))).toBe(false);
		expect(isAnswerTooLong("a".repeat(ANSWER_CHARACTER_LIMIT + 1))).toBe(true);
	});
});

describe("buildPart5Questions", () => {
	it("always asks question 1, labelled with the order count", () => {
		const [q1] = buildPart5Questions([
			"open-new-account",
			"put-money-into-new-account",
			"close-and-move-to-new",
		]);
		expect(q1.id).toBe("reason");
		expect(q1.forLabel).toBe("For all 3 orders you picked");
	});
	it("asks the three Figma questions for the suggested orders", () => {
		const ids = buildPart5Questions([
			"open-new-account",
			"put-money-into-new-account",
			"close-and-move-to-new",
		]).map((q) => q.id);
		expect(ids).toEqual(["reason", "expenses", "money-in", "close-account"]);
	});
	it("groups the take-out orders under the close question", () => {
		const qs = buildPart5Questions(["take-out-one-off-amount"]);
		expect(qs.map((q) => q.id)).toEqual(["reason", "close-account"]);
		expect(qs[1].forLabel).toContain("Take out a one-off amount");
	});
	it("adds a GIRO question only when stop-giro is picked", () => {
		expect(buildPart5Questions(["stop-giro"]).map((q) => q.id)).toEqual([
			"reason",
			"stop-giro",
		]);
	});
});

describe("fixSpelling", () => {
	it("fixes the Figma example", () => {
		expect(
			fixSpelling(
				"They has dementia since 2 year ago. They cannot manage money and pay bill anymore. I am there child and take care of them.",
			),
		).toBe(
			"They have had dementia for 2 years. They cannot manage their money and pay their bills any more. I am their child and I take care of them.",
		);
	});
	it("returns clean text unchanged", () => {
		const clean = "They have dementia. I am their child.";
		expect(fixSpelling(clean)).toBe(clean);
	});
});
