import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AsyncStateMessage } from "./async-state";

describe("AsyncStateMessage", () => {
	it("renders nothing when idle", () => {
		const { container } = render(
			<AsyncStateMessage isSendingMessage={false} sendError={null} />,
		);
		expect(container).toBeEmptyDOMElement();
	});

	it("renders a loading message while sending", async () => {
		render(<AsyncStateMessage isSendingMessage={true} sendError={null} />);
		expect(await screen.findByRole("status")).toHaveTextContent(/sending/i);
	});

	it("renders the error message with an alert role", async () => {
		render(
			<AsyncStateMessage
				isSendingMessage={false}
				sendError="Something went wrong. Please try again."
			/>,
		);
		expect(await screen.findByRole("alert")).toHaveTextContent(
			"Something went wrong. Please try again.",
		);
	});
});
