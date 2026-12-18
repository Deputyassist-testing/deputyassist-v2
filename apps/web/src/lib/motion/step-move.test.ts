import { describe, expect, it } from "vitest";
import { __test } from "./step-move";

describe("step easing curve", () => {
	const standard = __test.cubicBezier(0.2, 0, 0, 1);

	it("starts at 0 and ends at 1", () => {
		expect(standard(0)).toBe(0);
		expect(standard(1)).toBe(1);
	});

	it("decelerates: more than halfway by the middle of the time", () => {
		expect(standard(0.5)).toBeGreaterThan(0.75);
	});

	it("only moves forward", () => {
		let prev = 0;
		for (let i = 1; i <= 20; i++) {
			const v = standard(i / 20);
			expect(v).toBeGreaterThanOrEqual(prev);
			prev = v;
		}
	});

	it("matches a linear curve when the handles are on the diagonal", () => {
		const linear = __test.cubicBezier(0.25, 0.25, 0.75, 0.75);
		expect(linear(0.3)).toBeCloseTo(0.3, 3);
	});
});

describe("sub-steps easing in one by one", () => {
	it("starts each sub-step 40ms after the one before, from 80ms", () => {
		expect([0, 1, 2, 3].map(__test.substepInDelay)).toEqual([
			80, 120, 160, 200,
		]);
	});

	it("has all 4 sub-steps in place in well under half a second", () => {
		expect(__test.substepInDelay(3) + 160).toBeLessThan(400);
	});
});
