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
import { STEP_1_SUMMARY_ROUTE } from "./path-links";

/*
 * Remembers how far the user got, and the last page they were on in each step,
 * so that after looking back at an earlier step they can jump forward again to
 * where they left off (designer, 30 Nov 2026).
 *
 * - furthestStep only goes up.
 * - routes[step] is the last working page seen in that step. Summary pages
 *   ("review my answers") are not saved, because they are not where the user
 *   left off.
 * - Kept in sessionStorage, so a refresh does not lose it. The answers
 *   themselves stay in the providers in the layout, which survive moving
 *   between steps.
 */

export type StepNumber = 1 | 2 | 3 | 4;

export type ResumeInfo = {
	furthestStep: StepNumber;
	routes: Partial<Record<number, string>>;
	/**
	 * How far each sub-step got, keyed "step.index" (e.g. "2.3" = Orders and
	 * documents). Each screen passes the left panel fixed statuses for the
	 * normal order through the flow, so after jumping back to an earlier
	 * sub-step the later ones would show "Not started" again. This keeps what
	 * the user already did (designer, 30 Nov 2026).
	 */
	subSteps?: Record<string, RememberedSubStep>;
};

/** visited = the user was on it but did not finish it. */
export type RememberedSubStepState = "visited" | "waiting" | "done";

export type RememberedSubStep = {
	state: RememberedSubStepState;
	/** Last working page in that sub-step, to pick up from. */
	route?: string;
};

/** The state the screen gives each sub-step (left-nav SubStepState). */
export type PageSubStepState = "current" | "done" | "not-started" | "waiting";

const RANK: Record<RememberedSubStepState, number> = {
	visited: 1,
	waiting: 2,
	done: 3,
};

export const subStepKey = (step: number, index: number) => `${step}.${index}`;

/**
 * Pure, so it can be tested: remember the sub-step states the current screen
 * shows. States only move forward (visited, then waiting, then done).
 */
export function recordSubSteps(
	info: ResumeInfo,
	step: StepNumber,
	states: PageSubStepState[],
	pathname: string,
): ResumeInfo {
	const before = info.subSteps ?? {};
	let next = before;
	states.forEach((pageState, index) => {
		if (pageState === "not-started") return;
		const key = subStepKey(step, index);
		const old = before[key];
		const seen: RememberedSubStepState =
			pageState === "current" ? "visited" : pageState;
		const state = old && RANK[old.state] > RANK[seen] ? old.state : seen;
		const route =
			pageState === "current" && isResumePage(pathname) ? pathname : old?.route;
		if (old && old.state === state && old.route === route) return;
		if (next === before) next = { ...before };
		next[key] = route ? { state, route } : { state };
	});
	return next === before ? info : { ...info, subSteps: next };
}

const STORAGE_KEY = "da-progress";

/** Used by the UT start link /ut/a, so a participant starts with no progress. */
export function resetProgress(): void {
	try {
		window.sessionStorage.removeItem(STORAGE_KEY);
	} catch {
		// Storage can be blocked. There is nothing saved to clear then.
	}
}

/**
 * Pages that only review answers. Not a place to "pick up" from.
 * The step 2 summary (S09f, documents/ready) is not on this list: it is also
 * the screen where users wait for the medical report, so it is a real place
 * to pick up from.
 */
const NOT_A_RESUME_PAGE = [
	STEP_1_SUMMARY_ROUTE,
	"/check-if-it-fits/my-plan",
	"/check-if-it-fits/my-documents",
];

export function isResumePage(pathname: string): boolean {
	return !NOT_A_RESUME_PAGE.some(
		(page) => pathname === page || pathname.startsWith(`${page}/`),
	);
}

/** Pure, so it can be tested: the next progress after visiting a page. */
export function recordVisit(
	info: ResumeInfo,
	step: StepNumber,
	pathname: string,
): ResumeInfo {
	const furthestStep = step > info.furthestStep ? step : info.furthestStep;
	const routes =
		isResumePage(pathname) && info.routes[step] !== pathname
			? { ...info.routes, [step]: pathname }
			: info.routes;
	if (furthestStep === info.furthestStep && routes === info.routes) return info;
	return { ...info, furthestStep, routes };
}

const EMPTY: ResumeInfo = { furthestStep: 1, routes: {} };

type ProgressContextValue = {
	info: ResumeInfo;
	record: (step: StepNumber, pathname: string) => void;
	recordSub: (
		step: StepNumber,
		states: PageSubStepState[],
		pathname: string,
	) => void;
};

const ProgressContext = createContext<ProgressContextValue | undefined>(
	undefined,
);

function read(): ResumeInfo {
	try {
		const raw = window.sessionStorage.getItem(STORAGE_KEY);
		if (!raw) return EMPTY;
		const parsed = JSON.parse(raw) as ResumeInfo;
		if (![1, 2, 3, 4].includes(parsed.furthestStep)) return EMPTY;
		return {
			furthestStep: parsed.furthestStep,
			routes: parsed.routes ?? {},
			subSteps: parsed.subSteps ?? {},
		};
	} catch {
		return EMPTY;
	}
}

export function ProgressProvider({ children }: { children: ReactNode }) {
	const [info, setInfo] = useState<ResumeInfo>(EMPTY);
	const [hydrated, setHydrated] = useState(false);

	// Read after the first render so the server and browser markup match. Visits
	// already recorded this render win over what was saved.
	useEffect(() => {
		const saved = read();
		setInfo((current) => ({
			furthestStep:
				current.furthestStep > saved.furthestStep
					? current.furthestStep
					: saved.furthestStep,
			routes: { ...saved.routes, ...current.routes },
			subSteps: { ...saved.subSteps, ...current.subSteps },
		}));
		setHydrated(true);
	}, []);

	// Save only after the saved copy has been read, or a refresh would wipe it.
	useEffect(() => {
		if (!hydrated) return;
		try {
			window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(info));
		} catch {
			// Storage can be blocked. The in-memory copy still works.
		}
	}, [hydrated, info]);

	const record = useCallback((step: StepNumber, pathname: string) => {
		setInfo((current) => recordVisit(current, step, pathname));
	}, []);

	const recordSub = useCallback(
		(step: StepNumber, states: PageSubStepState[], pathname: string) => {
			setInfo((current) => recordSubSteps(current, step, states, pathname));
		},
		[],
	);

	const value = useMemo(
		() => ({ info, record, recordSub }),
		[info, record, recordSub],
	);
	return (
		<ProgressContext.Provider value={value}>
			{children}
		</ProgressContext.Provider>
	);
}

/**
 * Called by the left panel with the step the page belongs to. Saves the visit
 * and returns what is needed to link forward again.
 */
export function useStepProgress(
	step: StepNumber,
	pathname: string,
): ResumeInfo | undefined {
	const ctx = useContext(ProgressContext);
	const record = ctx?.record;
	useEffect(() => {
		record?.(step, pathname);
	}, [record, step, pathname]);
	return ctx?.info;
}

/**
 * Called by the left panel with the sub-step states the screen shows (only on
 * a step that has sub-steps). `key` changes when those states change.
 */
export function useRecordSubSteps(
	step: StepNumber,
	states: PageSubStepState[] | undefined,
	pathname: string,
): void {
	const recordSub = useContext(ProgressContext)?.recordSub;
	const key = states?.join(",");
	// biome-ignore lint/correctness/useExhaustiveDependencies: key stands for states.
	useEffect(() => {
		if (states) recordSub?.(step, states, pathname);
	}, [recordSub, step, key, pathname]);
}
