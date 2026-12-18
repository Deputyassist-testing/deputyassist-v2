// apps/web/src/components/form/fields.test.tsx
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { FIELD_KINDS } from "../../lib/validation/field-kinds";
import { TextField } from "./fields";

describe("TextField", () => {
	it("calls onChange with the committed value", async () => {
		const handleChange = vi.fn();
		render(
			<TextField label="Name" name="name" value="" onChange={handleChange} />,
		);
		const input = await screen.findByLabelText("Name");
		await userEvent.type(input, "A");
		expect(handleChange).toHaveBeenCalled();
	});

	it("shows invalid feedback text when invalid", async () => {
		render(
			<TextField
				label="Name"
				name="name"
				value=""
				onChange={() => {}}
				invalid
				invalidFeedback="Name is required"
			/>,
		);
		expect(await screen.findByText("Name is required")).toBeInTheDocument();
	});
});

function Controlled({
	kind,
	initial = "",
	invalid,
	invalidFeedback,
}: {
	kind: "nric" | "email";
	initial?: string;
	invalid?: boolean;
	invalidFeedback?: string;
}) {
	const [value, setValue] = useState(initial);
	return (
		<>
			<TextField
				label="ID"
				name="id"
				kind={kind}
				value={value}
				onChange={setValue}
				invalid={invalid}
				invalidFeedback={invalidFeedback}
			/>
			<button type="button">Elsewhere</button>
		</>
	);
}

describe("TextField kind", () => {
	// What TextField hands to the SGDS input: the error text it will show.
	const shownError = (container: HTMLElement) =>
		(container.querySelector("sgds-input") as unknown as {
			invalid: boolean;
			invalidFeedback?: string;
		}) ?? { invalid: false };

	const leave = () =>
		userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));

	it("shows the NRIC error after leaving a wrong number", async () => {
		const { container } = render(<Controlled kind="nric" />);
		const input = await screen.findByLabelText("ID");
		await userEvent.type(input, "S1234567A");
		expect(shownError(container).invalidFeedback).toBeFalsy();
		await leave();
		await waitFor(() =>
			expect(shownError(container).invalidFeedback).toBe(
				FIELD_KINDS.nric.error,
			),
		);
	});

	it("shows no error for a correct NRIC", async () => {
		const { container } = render(<Controlled kind="nric" />);
		const input = await screen.findByLabelText("ID");
		await userEvent.type(input, "S1234567D");
		await leave();
		expect(shownError(container).invalidFeedback).toBeFalsy();
	});

	it("clears the error as soon as they type again", async () => {
		const { container } = render(
			<Controlled kind="nric" initial="S1234567A" />,
		);
		const input = await screen.findByLabelText("ID");
		await userEvent.click(input);
		await leave();
		await waitFor(() =>
			expect(shownError(container).invalidFeedback).toBe(
				FIELD_KINDS.nric.error,
			),
		);
		await userEvent.type(input, "X");
		await waitFor(() =>
			expect(shownError(container).invalidFeedback).toBeFalsy(),
		);
	});

	it("does not complain about an empty box", async () => {
		const { container } = render(<Controlled kind="email" />);
		const input = await screen.findByLabelText("ID");
		await userEvent.click(input);
		await leave();
		expect(shownError(container).invalidFeedback).toBeFalsy();
	});

	it("keeps the error the screen passes in over its own", async () => {
		const { container } = render(
			<Controlled
				kind="nric"
				initial="S1234567A"
				invalid
				invalidFeedback="Enter the NRIC number."
			/>,
		);
		const input = await screen.findByLabelText("ID");
		await userEvent.click(input);
		await leave();
		await waitFor(() =>
			expect(shownError(container).invalidFeedback).toBe(
				"Enter the NRIC number.",
			),
		);
	});
});
