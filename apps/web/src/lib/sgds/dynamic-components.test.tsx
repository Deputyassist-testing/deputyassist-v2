import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SgdsButton } from "./dynamic-components";

describe("vitest browser-condition resolution", () => {
	it("resolves customElements as a real constructor under jsdom", () => {
		expect(typeof globalThis.customElements?.define).toBe("function");
	});
});

describe("SgdsButton dynamic wrapper", () => {
	it("renders the button content once loaded", async () => {
		render(<SgdsButton variant="primary">Click me</SgdsButton>);
		expect(
			await screen.findByText("Click me", {}, { timeout: 5000 }),
		).toBeInTheDocument();
	});
});
