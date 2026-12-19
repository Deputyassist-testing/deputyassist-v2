"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";

/*
 * State for the Option B2 "Get the medical report" flow (A/B test, version B).
 *
 * Figma: page "[18 Dec] New design - A/B testing", section 5343:65410.
 *
 * Only two things change between screens:
 * - `doctorWillFile`: set by Continue on Part 4 with "My doctor will file it
 *   on iFAMS". Your application then shows Flow 7 (medical report Pending,
 *   Relevant persons suggested next) instead of Flow 1.
 * - the Ask Deputyship helper chat (open or closed, and its messages).
 *
 * Kept in sessionStorage so a refresh on GitHub Pages does not lose it.
 * /ut/b clears it, so each participant starts fresh.
 */

export type NewChatMessage =
	| { from: "user"; text: string }
	| { from: "assistant"; text: string; followUp?: boolean };

export type ChatMessage = NewChatMessage & { id: number };

type B2Stored = {
	doctorWillFile: boolean;
	chatOpen: boolean;
	messages: ChatMessage[];
};

const STORAGE_KEY = "da-ut-b2";
const EMPTY: B2Stored = {
	doctorWillFile: false,
	chatOpen: false,
	messages: [],
};

export function resetB2State(): void {
	try {
		window.sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// Storage can be blocked (private mode). The flow still works in memory.
	}
}

function readStored(): B2Stored {
	try {
		const raw = window.sessionStorage.getItem(STORAGE_KEY);
		if (!raw) return EMPTY;
		return { ...EMPTY, ...(JSON.parse(raw) as Partial<B2Stored>) };
	} catch {
		return EMPTY;
	}
}

type B2ContextValue = B2Stored & {
	ready: boolean;
	setDoctorWillFile: (value: boolean) => void;
	setChatOpen: (value: boolean) => void;
	addMessage: (message: NewChatMessage) => void;
	clearFollowUps: () => void;
};

const B2Context = createContext<B2ContextValue | null>(null);

export function B2Provider({ children }: { children: ReactNode }) {
	const [state, setState] = useState<B2Stored>(EMPTY);
	const [ready, setReady] = useState(false);

	useEffect(() => {
		setState(readStored());
		setReady(true);
	}, []);

	useEffect(() => {
		if (!ready) return;
		try {
			window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
		} catch {
			// See resetB2State.
		}
	}, [state, ready]);

	const setDoctorWillFile = useCallback(
		(value: boolean) => setState((s) => ({ ...s, doctorWillFile: value })),
		[],
	);
	const setChatOpen = useCallback(
		(value: boolean) => setState((s) => ({ ...s, chatOpen: value })),
		[],
	);
	const addMessage = useCallback(
		(message: NewChatMessage) =>
			setState((s) => ({
				...s,
				messages: [...s.messages, { ...message, id: s.messages.length + 1 }],
			})),
		[],
	);
	const clearFollowUps = useCallback(
		() =>
			setState((s) => ({
				...s,
				messages: s.messages.map((m) =>
					m.from === "assistant" ? { ...m, followUp: false } : m,
				),
			})),
		[],
	);

	const value = useMemo(
		() => ({
			...state,
			ready,
			setDoctorWillFile,
			setChatOpen,
			addMessage,
			clearFollowUps,
		}),
		[state, ready, setDoctorWillFile, setChatOpen, addMessage, clearFollowUps],
	);

	return <B2Context.Provider value={value}>{children}</B2Context.Provider>;
}

export function useB2(): B2ContextValue {
	const value = useContext(B2Context);
	if (!value) throw new Error("useB2 must be used inside B2Provider");
	return value;
}
