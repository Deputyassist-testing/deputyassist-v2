import { describe, expect, it } from "vitest";
import { exampleItemSchema } from "./index.js";

describe("exampleItemSchema", () => {
	it("accepts a valid item", () => {
		const result = exampleItemSchema.safeParse({
			id: "abc-123",
			label: "Sample",
		});
		expect(result.success).toBe(true);
	});

	it("rejects a missing label", () => {
		const result = exampleItemSchema.safeParse({ id: "abc-123" });
		expect(result.success).toBe(false);
	});
});
