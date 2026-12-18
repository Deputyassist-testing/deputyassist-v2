import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ExampleFlowProvider } from "../../../lib/example-flow/example-flow-state";
import { ExamplePageContent } from "./example-page-content";

function renderExamplePage() {
	return render(
		<ExampleFlowProvider>
			<ExamplePageContent />
		</ExampleFlowProvider>,
	);
}

describe("ExamplePageContent", () => {
	it("opens the drawer when 'View details' is activated", async () => {
		renderExamplePage();
		await userEvent.click(
			await screen.findByRole("button", { name: /view details/i }),
		);
		expect(await screen.findByRole("dialog")).toBeInTheDocument();
	});

	it("shows an error message after submitting the failure sentinel", async () => {
		renderExamplePage();
		await userEvent.type(await screen.findByLabelText(/name/i), "fail");
		await userEvent.click(
			await screen.findByRole("radio", { name: /new application/i }),
		);
		await userEvent.click(
			await screen.findByRole("button", { name: /submit/i }),
		);
		expect(
			await screen.findByText("Something went wrong. Please try again."),
		).toBeInTheDocument();
	});

	it("blocks submission and shows validation feedback when required fields are empty", async () => {
		renderExamplePage();
		await userEvent.click(
			await screen.findByRole("button", { name: /submit/i }),
		);

		expect((await screen.findAllByText(/required/i)).length).toBeGreaterThan(0);
		expect(
			screen.queryByText("Something went wrong. Please try again."),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});
});
