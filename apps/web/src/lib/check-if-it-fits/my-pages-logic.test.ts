import { describe, expect, it } from "vitest";
import { utStepTwoContent } from "./my-pages-logic";

const rows = (started: boolean) =>
	utStepTwoContent(started).groups.flatMap((g) => g.rows);

describe("utStepTwoContent (version A test, real progress on My plan)", () => {
	it.each([true, false])("says 0 of 4 done (guide started: %s)", (started) => {
		expect(utStepTwoContent(started).nextStep.text).toMatch(/^0 of 4 done/);
	});
	it("shows the medical report as waiting once the guide is started", () => {
		expect(rows(true)[0]).toMatchObject({
			title: "Medical report",
			tag: "Not filed yet",
			action: "see-status",
		});
	});
	it("shows all four things as not started before that", () => {
		expect(
			rows(false)
				.slice(0, 4)
				.map((r) => r.tag),
		).toEqual(Array(4).fill("Not started"));
	});
	it("has no sample data left from the Figma frame", () => {
		const text = JSON.stringify([
			utStepTwoContent(true),
			utStepTwoContent(false),
		]);
		expect(text).not.toMatch(/David Tan|2 of 4 d|Orders picked/);
	});
});
