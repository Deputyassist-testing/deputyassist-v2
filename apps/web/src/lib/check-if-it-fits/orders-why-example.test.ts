import { describe, expect, it } from "vitest";
import { TOPICS } from "./orders-catalog";

describe("why-box examples (hint text)", () => {
	it("every topic has its own example", () => {
		const texts = TOPICS.map((topic) => topic.why.example);
		for (const text of texts) {
			expect(text.startsWith("For example, ")).toBe(true);
		}
		expect(new Set(texts).size).toBe(TOPICS.length);
	});
});
