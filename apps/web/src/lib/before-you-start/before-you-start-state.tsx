"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

type RequirementsMetValue = "yes" | "no";

type BeforeYouStartContextValue = {
	requirementsMet: RequirementsMetValue | "";
	setRequirementsMet: (value: RequirementsMetValue) => void;
	isSendingMessage: boolean;
	sendError: string | null;
	submitComposerMessage: (value: string) => Promise<void>;
};

const SIMULATED_SEND_DELAY_MILLISECONDS = 300;
const SEND_ERROR_MESSAGE = "Something went wrong. Please try again.";

const BeforeYouStartContext = createContext<
	BeforeYouStartContextValue | undefined
>(undefined);

export function BeforeYouStartProvider({ children }: { children: ReactNode }) {
	const [requirementsMet, setRequirementsMetValue] = useState<
		RequirementsMetValue | ""
	>("");
	const [isSendingMessage, setIsSendingMessage] = useState(false);
	const [sendError, setSendError] = useState<string | null>(null);

	const setRequirementsMet = useCallback((value: RequirementsMetValue) => {
		setRequirementsMetValue(value);
	}, []);

	const submitComposerMessage = useCallback(async (value: string) => {
		setIsSendingMessage(true);
		setSendError(null);
		await waitForSimulatedDelay(SIMULATED_SEND_DELAY_MILLISECONDS);
		setIsSendingMessage(false);
		if (value.trim().length === 0) {
			setSendError(SEND_ERROR_MESSAGE);
		}
	}, []);

	const contextValue = useMemo(
		() => ({
			requirementsMet,
			setRequirementsMet,
			isSendingMessage,
			sendError,
			submitComposerMessage,
		}),
		[
			requirementsMet,
			setRequirementsMet,
			isSendingMessage,
			sendError,
			submitComposerMessage,
		],
	);

	return (
		<BeforeYouStartContext.Provider value={contextValue}>
			{children}
		</BeforeYouStartContext.Provider>
	);
}

export function useBeforeYouStart(): BeforeYouStartContextValue {
	const contextValue = useContext(BeforeYouStartContext);
	if (contextValue === undefined) {
		throw new Error(
			"useBeforeYouStart must be used within a BeforeYouStartProvider",
		);
	}
	return contextValue;
}

function waitForSimulatedDelay(delayMilliseconds: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, delayMilliseconds));
}
