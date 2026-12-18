import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExampleFlowProvider, useExampleFlow } from "./example-flow-state";

describe("useExampleFlow", () => {
	it("sets isSendingMessage true during submit and false after success", async () => {
		const { result } = renderHook(() => useExampleFlow(), {
			wrapper: ExampleFlowProvider,
		});

		let submitPromise: Promise<void>;
		act(() => {
			submitPromise = result.current.submitExample("ok");
		});
		expect(result.current.isSendingMessage).toBe(true);

		await act(async () => {
			await submitPromise;
		});
		expect(result.current.isSendingMessage).toBe(false);
		expect(result.current.sendError).toBeNull();
	});

	it("sets sendError when submitExample is called with the failure sentinel", async () => {
		const { result } = renderHook(() => useExampleFlow(), {
			wrapper: ExampleFlowProvider,
		});

		await act(async () => {
			await result.current.submitExample("fail");
		});

		expect(result.current.isSendingMessage).toBe(false);
		expect(result.current.sendError).toBe(
			"Something went wrong. Please try again.",
		);
	});
});
