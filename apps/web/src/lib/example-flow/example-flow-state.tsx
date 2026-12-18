"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

type ExampleFlowContextValue = {
	isSendingMessage: boolean;
	sendError: string | null;
	submitExample: (value: string) => Promise<void>;
};

const FAILURE_SENTINEL_VALUE = "fail";
const SIMULATED_SEND_DELAY_MILLISECONDS = 300;
const SEND_ERROR_MESSAGE = "Something went wrong. Please try again.";

const ExampleFlowContext = createContext<ExampleFlowContextValue | undefined>(
	undefined,
);

export function ExampleFlowProvider({ children }: { children: ReactNode }) {
	const [isSendingMessage, setIsSendingMessage] = useState(false);
	const [sendError, setSendError] = useState<string | null>(null);

	const submitExample = useCallback(async (value: string) => {
		setIsSendingMessage(true);
		setSendError(null);

		await waitForSimulatedDelay(SIMULATED_SEND_DELAY_MILLISECONDS);

		setIsSendingMessage(false);
		if (value === FAILURE_SENTINEL_VALUE) {
			setSendError(SEND_ERROR_MESSAGE);
		}
	}, []);

	const contextValue = useMemo(
		() => ({ isSendingMessage, sendError, submitExample }),
		[isSendingMessage, sendError, submitExample],
	);

	return (
		<ExampleFlowContext.Provider value={contextValue}>
			{children}
		</ExampleFlowContext.Provider>
	);
}

export function useExampleFlow(): ExampleFlowContextValue {
	const contextValue = useContext(ExampleFlowContext);
	if (contextValue === undefined) {
		throw new Error(
			"useExampleFlow must be used within an ExampleFlowProvider",
		);
	}
	return contextValue;
}

function waitForSimulatedDelay(delayMilliseconds: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, delayMilliseconds));
}
