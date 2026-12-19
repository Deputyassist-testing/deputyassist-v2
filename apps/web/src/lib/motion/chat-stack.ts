import type { ReactNode } from "react";

/*
 * Chat stacking: past turns stay on screen and the new turn shows below them,
 * like a chatbot. Used only where the reply depends on what the user just
 * said, or the user needs to look back (Figma note "Interaction rules · Swipe
 * vs chat stacking", page "[Jes WIP] After UT report"). Form steps still swipe.
 *
 * Each screen is its own route, so the stack lives in module state, which
 * survives client-side navigation (same pattern as swipe.ts and arrival.ts).
 * Past turns are read-only: text only, no live buttons or radios.
 */

export type ChatTurn = {
	/** Route the turn was shown on. Going Back to it removes the turns after it. */
	fromPath: string;
	/** What the user said to start this turn (their echoed message). */
	userMessage?: ReactNode;
	/** Deputyship helper's reply for this turn. */
	reply: ReactNode;
	/** One line that stands in for the card, e.g. the guide title. */
	cardLabel?: string;
};

let stack: ChatTurn[] = [];
let current: ChatTurn | null = null;

/** The shell registers the turn it is showing, so the next click can stack it. */
export function setCurrentChatTurn(turn: ChatTurn | null): void {
	current = turn;
}

/** Stack the turn on screen now, then navigate. */
export function pushCurrentChatTurn(): void {
	if (!current) return;
	const turn = current;
	stack = [...stack.filter((t) => t.fromPath !== turn.fromPath), turn];
}

export function clearChatStack(): void {
	stack = [];
}

/**
 * The turns to show above the current screen. If the user came Back to a route
 * that is already in the stack, that turn and everything after it is dropped.
 */
export function chatStackFor(pathname: string): ChatTurn[] {
	const index = stack.findIndex((t) => t.fromPath === pathname);
	if (index !== -1) stack = stack.slice(0, index);
	return stack;
}
