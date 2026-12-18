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
import type { Part5Question } from "./apply-logic";

/**
 * State for steps 3 and 4 ("Apply on iFAMS"): the in-chat form review.
 * Everything here is what the user changes or types on those screens. The
 * values we prefill from steps 1 and 2 are read from the other providers (see
 * `apply-values.ts`).
 */

export type YesNo = "yes" | "no" | "";
export type Part5AnswerId = Part5Question["id"];

export type ContactDetails = {
	salutation: string;
	postalCode: string;
	blockAndStreet: string;
	unitNumber: string;
	email: string;
	mobile: string;
};

// Mock values: the prototype has no real MyInfo call. PLACEHOLDER — confirm
// against Figma: these sample values come from the A2b frames.
export const MOCK_MYINFO = {
	name: "Rachel Tan",
	nric: "S1234123A",
	dateOfBirth: "14 March 1984",
	nationality: "Singapore citizen",
	address: "Blk 123 Tampines Street 11, #05-67, Singapore 521123",
	mobile: "9123 4567",
};

const DEFAULT_CONTACT: ContactDetails = {
	salutation: "Ms",
	postalCode: "521123",
	blockAndStreet: "Blk 123 Tampines Street 11",
	unitNumber: "#05-67",
	email: "rachel.tan@example.com",
	mobile: "9123 4567",
};

type ApplyContextValue = {
	/** False when the user declined MyInfo earlier. Demo switch: open any apply page with ?myinfo=no. */
	usedMyinfo: boolean;
	setUsedMyinfo: (value: boolean) => void;

	/** Answers the user changed with an "Edit" drawer, keyed by row. */
	edits: Record<string, string>;
	setEdit: (key: string, value: string) => void;

	/** Part 2: "Are you already a deputy for someone else, or a donee?" */
	donee: YesNo;
	setDonee: (value: YesNo) => void;

	/** Part 2 typed-in details (only shown when MyInfo was not used). */
	contact: ContactDetails;
	setContact: (value: Partial<ContactDetails>) => void;

	/** Part 5 answers by question. */
	answers: Partial<Record<Part5AnswerId, string>>;
	setAnswer: (id: Part5AnswerId, value: string) => void;
};

const ApplyContext = createContext<ApplyContextValue | undefined>(undefined);

export function ApplyProvider({ children }: { children: ReactNode }) {
	const [usedMyinfo, setUsedMyinfo] = useState(true);
	const [edits, setEdits] = useState<Record<string, string>>({});
	// The Figma frames show "No" already picked.
	const [donee, setDonee] = useState<YesNo>("no");
	const [contact, setContactState] = useState<ContactDetails>(DEFAULT_CONTACT);
	const [answers, setAnswers] = useState<
		Partial<Record<Part5AnswerId, string>>
	>({});

	const setEdit = useCallback(
		(key: string, value: string) =>
			setEdits((prev) => ({ ...prev, [key]: value })),
		[],
	);
	const setContact = useCallback(
		(value: Partial<ContactDetails>) =>
			setContactState((prev) => ({ ...prev, ...value })),
		[],
	);
	const setAnswer = useCallback(
		(id: Part5AnswerId, value: string) =>
			setAnswers((prev) => ({ ...prev, [id]: value })),
		[],
	);

	const value = useMemo<ApplyContextValue>(
		() => ({
			usedMyinfo,
			setUsedMyinfo,
			edits,
			setEdit,
			donee,
			setDonee,
			contact,
			setContact,
			answers,
			setAnswer,
		}),
		[
			usedMyinfo,
			edits,
			setEdit,
			donee,
			contact,
			setContact,
			answers,
			setAnswer,
		],
	);

	return (
		<ApplyContext.Provider value={value}>{children}</ApplyContext.Provider>
	);
}

export function useApply(): ApplyContextValue {
	const context = useContext(ApplyContext);
	if (!context) {
		throw new Error("useApply must be used inside <ApplyProvider>");
	}
	return context;
}

/**
 * Demo switch for the "user chose not to use MyInfo" version of Part 2:
 * open any apply page with `?myinfo=no` (or `?myinfo=yes` to switch back).
 * PLACEHOLDER — confirm against Figma: the real choice is made earlier in the
 * flow, on a screen that is not designed yet.
 */
export function useMyinfoDemoSwitch() {
	const { setUsedMyinfo } = useApply();
	useEffect(() => {
		const flag = new URLSearchParams(window.location.search).get("myinfo");
		if (flag === "no") setUsedMyinfo(false);
		if (flag === "yes") setUsedMyinfo(true);
	}, [setUsedMyinfo]);
}
