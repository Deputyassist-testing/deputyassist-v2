import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppShell } from "./app-shell";

describe("AppShell", () => {
	it("renders its children inside the content area", async () => {
		render(
			<AppShell>
				<p>Example content</p>
			</AppShell>,
		);
		expect(await screen.findByText("Example content")).toBeInTheDocument();
	});
});
