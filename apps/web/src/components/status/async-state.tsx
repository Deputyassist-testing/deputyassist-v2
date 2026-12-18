import type { JSX } from "react";

const SENDING_MESSAGE_TEXT = "Sending…";

type AsyncStateMessageProps = {
	isSendingMessage: boolean;
	sendError: string | null;
};

export function AsyncStateMessage({
	isSendingMessage,
	sendError,
}: AsyncStateMessageProps): JSX.Element | null {
	if (isSendingMessage) {
		return <p role="status">{SENDING_MESSAGE_TEXT}</p>;
	}

	if (sendError) {
		return <p role="alert">{sendError}</p>;
	}

	return null;
}
