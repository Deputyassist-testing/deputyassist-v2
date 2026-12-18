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
import type { IdType } from "../../components/check-if-it-fits/your-details-field-options";
import { type Relationship, useCheckIfItFits } from "./check-if-it-fits-state";

export type RelevantPersonKind =
	| "parent"
	| "spouse"
	| "child"
	| "sibling"
	| "other-family";

export type CanGiveConsentAnswer = "yes" | "no" | "";
export type AliveAnswer = "yes" | "no" | "";
export type SuccessorDeputyAnswer = "yes" | "no" | "";
export type SuccessorDeputyOrder = "first" | "second" | "";

export type RelevantPerson = {
	id: string;
	kind: RelevantPersonKind;
	relationshipLabel: string;
	fullName: string;
	idType: IdType;
	idNumber: string;
	idNumberNotSure: boolean;
	dateOfBirth: string;
	alive: AliveAnswer;
	canGiveConsent: CanGiveConsentAnswer;
	email: string;
	mobile: string;
	cannotGiveConsentReason: string;
	cannotReachReason: string;
	anotherReasonText: string;
	whatTriedText: string;
	/** Why they are not involved in the patient's care (P1-06, 9 Dec). */
	notInvolvedText: string;
	/** Ticked on S07c-4 to confirm the practice direction applies (P2-04). */
	practiceDirectionChecked: boolean;
	successorDeputy: SuccessorDeputyAnswer;
	successorDeputyOrder: SuccessorDeputyOrder;
	isApplicant: boolean;
	fromMyinfo: boolean;
};

export function emptyPerson(
	kind: RelevantPersonKind,
	relationshipLabel = "",
): RelevantPerson {
	return {
		id: `${kind}-${Math.random().toString(36).slice(2)}`,
		kind,
		relationshipLabel,
		fullName: "",
		idType: "nric",
		idNumber: "",
		idNumberNotSure: false,
		dateOfBirth: "",
		alive: "",
		canGiveConsent: "",
		email: "",
		mobile: "",
		cannotGiveConsentReason: "",
		cannotReachReason: "",
		anotherReasonText: "",
		whatTriedText: "",
		notInvolvedText: "",
		practiceDirectionChecked: false,
		successorDeputy: "",
		successorDeputyOrder: "",
		isApplicant: false,
		fromMyinfo: false,
	};
}

export type CareHome = {
	hasCareHome: "yes" | "no" | "";
	name: string;
};

export type RelevantPersonsStatus = "not-started" | "done";

type RelevantPersonsContextValue = {
	status: RelevantPersonsStatus;
	markDone: () => void;

	father: RelevantPerson | undefined;
	setFather: (value: RelevantPerson | undefined) => void;

	mother: RelevantPerson | undefined;
	setMother: (value: RelevantPerson | undefined) => void;

	/** Undefined until a spouse is known (MyInfo only returns the applicant's own spouse). */
	spouse: RelevantPerson | undefined;
	setSpouse: (value: RelevantPerson | undefined) => void;

	children: RelevantPerson[];
	addChild: (person: RelevantPerson) => void;
	updateChild: (id: string, value: Partial<RelevantPerson>) => void;
	removeChild: (id: string) => void;

	siblings: RelevantPerson[];
	addSibling: (person: RelevantPerson) => void;
	updateSibling: (id: string, value: Partial<RelevantPerson>) => void;
	removeSibling: (id: string) => void;

	otherFamily: RelevantPerson[];
	addOtherFamily: (person: RelevantPerson) => void;
	updateOtherFamily: (id: string, value: Partial<RelevantPerson>) => void;
	removeOtherFamily: (id: string) => void;

	careHome: CareHome;
	setCareHome: (value: Partial<CareHome>) => void;

	additionalInformation: string;
	setAdditionalInformation: (value: string) => void;

	declarations: [boolean, boolean, boolean];
	setDeclaration: (index: 0 | 1 | 2, checked: boolean) => void;
};

const RelevantPersonsContext = createContext<
	RelevantPersonsContextValue | undefined
>(undefined);

/**
 * What MyInfo gives us to prefill, which depends on WHO THE APPLICANT IS.
 *
 * The applicant logs in with Singpass and MyInfo returns the APPLICANT's own
 * family, and only two kinds of it: their spouse and their children
 * (https://docs.developer.singpass.gov.sg/docs/data-catalog-myinfo/catalog/family).
 * It never returns parents or siblings. Those are the applicant's family, not
 * automatically the patient's, so each case below keeps only what is true
 * for the patient:
 *
 * - applying for their parent → the applicant is one of the patient's
 *   children. Only the applicant is prefilled ("This is you", under children).
 *   The applicant's spouse and children are the patient's in-law and
 *   grandchildren, so they are NOT prefilled.
 * - applying for their spouse → the applicant is the patient's spouse
 *   ("This is you") and the applicant's children are the patient's children.
 * - applying for their child → the applicant is the patient's parent
 *   ("This is you", as mother or father).
 * - applying for their brother or sister → the applicant is one of the
 *   patient's siblings ("This is you").
 * - any other relationship → nothing is prefilled. MyInfo cannot tell us how
 *   the applicant's family relates to the patient.
 *
 * The applicant mock is Rachel Tan (a woman), so the "parent" case prefills
 * her as the patient's mother. Real data would use MyInfo's sex field.
 */
const APPLICANT_NAME = "Rachel Tan";

function applicantPerson(
	kind: RelevantPersonKind,
	relationshipLabel: string,
): RelevantPerson {
	return {
		...emptyPerson(kind, relationshipLabel),
		fullName: APPLICANT_NAME,
		alive: "yes",
		isApplicant: true,
		fromMyinfo: true,
	};
}

function myinfoChild(
	relationshipLabel: string,
	fullName: string,
	extra: Partial<RelevantPerson> = {},
): RelevantPerson {
	return {
		...emptyPerson("child", relationshipLabel),
		fullName,
		fromMyinfo: true,
		...extra,
	};
}

type Prefill = {
	father: RelevantPerson | undefined;
	mother: RelevantPerson | undefined;
	spouse: RelevantPerson | undefined;
	children: RelevantPerson[];
	siblings: RelevantPerson[];
	otherFamily: RelevantPerson[];
};

export function myinfoPrefill(relationship: Relationship): Prefill {
	const none: Prefill = {
		father: undefined,
		mother: undefined,
		spouse: undefined,
		children: [],
		siblings: [],
		otherFamily: [],
	};
	switch (relationship) {
		case "husband-or-wife":
			return {
				...none,
				spouse: applicantPerson("spouse", "Wife"),
				children: [
					myinfoChild("Son", "David Tan", {
						idNumber: "S7654321B",
						dateOfBirth: "05/08/1990",
						canGiveConsent: "yes",
						email: "david.tan@example.com",
					}),
					myinfoChild("Daughter", "Grace Tan"),
				],
			};
		case "parent":
			return { ...none, mother: applicantPerson("parent", "Mother") };
		case "brother-or-sister":
			return { ...none, siblings: [applicantPerson("sibling", "Sister")] };
		case "other-relative":
		case "other":
			return none;
		default:
			// "child", and the not-answered-yet default for anyone landing here
			// directly: the applicant is the patient's child.
			return { ...none, children: [applicantPerson("child", "Daughter")] };
	}
}

export function RelevantPersonsProvider({
	children: providerChildren,
}: {
	children: ReactNode;
}) {
	const { relationship } = useCheckIfItFits();
	const [status, setStatus] = useState<RelevantPersonsStatus>("not-started");
	const [father, setFather] = useState<RelevantPerson | undefined>(
		() => myinfoPrefill(relationship).father,
	);
	const [mother, setMother] = useState<RelevantPerson | undefined>(
		() => myinfoPrefill(relationship).mother,
	);
	const [spouse, setSpouse] = useState<RelevantPerson | undefined>(
		() => myinfoPrefill(relationship).spouse,
	);
	const [children, setChildren] = useState<RelevantPerson[]>(
		() => myinfoPrefill(relationship).children,
	);
	const [siblings, setSiblings] = useState<RelevantPerson[]>(
		() => myinfoPrefill(relationship).siblings,
	);
	const [otherFamily, setOtherFamily] = useState<RelevantPerson[]>(
		() => myinfoPrefill(relationship).otherFamily,
	);
	const [prefilledFor, setPrefilledFor] = useState<Relationship>(relationship);

	// Answering "How are you related to the patient?" again changes who the
	// applicant is, so what MyInfo can prefill changes too. Start over from the
	// new prefill; people typed in by hand for the old answer no longer apply.
	useEffect(() => {
		if (relationship === prefilledFor) return;
		const next = myinfoPrefill(relationship);
		setFather(next.father);
		setMother(next.mother);
		setSpouse(next.spouse);
		setChildren(next.children);
		setSiblings(next.siblings);
		setOtherFamily(next.otherFamily);
		setPrefilledFor(relationship);
	}, [relationship, prefilledFor]);
	const [careHome, setCareHomeState] = useState<CareHome>({
		hasCareHome: "",
		name: "",
	});
	const [additionalInformation, setAdditionalInformation] = useState("");
	const [declarations, setDeclarations] = useState<[boolean, boolean, boolean]>(
		[false, false, false],
	);

	const markDone = useCallback(() => setStatus("done"), []);

	const addChild = useCallback(
		(person: RelevantPerson) => setChildren((prev) => [...prev, person]),
		[],
	);
	const updateChild = useCallback(
		(id: string, value: Partial<RelevantPerson>) =>
			setChildren((prev) =>
				prev.map((person) =>
					person.id === id ? { ...person, ...value } : person,
				),
			),
		[],
	);
	const removeChild = useCallback(
		(id: string) =>
			setChildren((prev) => prev.filter((person) => person.id !== id)),
		[],
	);

	const addSibling = useCallback(
		(person: RelevantPerson) => setSiblings((prev) => [...prev, person]),
		[],
	);
	const updateSibling = useCallback(
		(id: string, value: Partial<RelevantPerson>) =>
			setSiblings((prev) =>
				prev.map((person) =>
					person.id === id ? { ...person, ...value } : person,
				),
			),
		[],
	);
	const removeSibling = useCallback(
		(id: string) =>
			setSiblings((prev) => prev.filter((person) => person.id !== id)),
		[],
	);

	const addOtherFamily = useCallback(
		(person: RelevantPerson) => setOtherFamily((prev) => [...prev, person]),
		[],
	);
	const updateOtherFamily = useCallback(
		(id: string, value: Partial<RelevantPerson>) =>
			setOtherFamily((prev) =>
				prev.map((person) =>
					person.id === id ? { ...person, ...value } : person,
				),
			),
		[],
	);
	const removeOtherFamily = useCallback(
		(id: string) =>
			setOtherFamily((prev) => prev.filter((person) => person.id !== id)),
		[],
	);

	const setCareHome = useCallback(
		(value: Partial<CareHome>) =>
			setCareHomeState((previous) => ({ ...previous, ...value })),
		[],
	);

	const setDeclaration = useCallback((index: 0 | 1 | 2, checked: boolean) => {
		setDeclarations((previous) => {
			const next = [...previous] as [boolean, boolean, boolean];
			next[index] = checked;
			return next;
		});
	}, []);

	const contextValue = useMemo<RelevantPersonsContextValue>(
		() => ({
			status,
			markDone,
			father,
			setFather,
			mother,
			setMother,
			spouse,
			setSpouse,
			children,
			addChild,
			updateChild,
			removeChild,
			siblings,
			addSibling,
			updateSibling,
			removeSibling,
			otherFamily,
			addOtherFamily,
			updateOtherFamily,
			removeOtherFamily,
			careHome,
			setCareHome,
			additionalInformation,
			setAdditionalInformation,
			declarations,
			setDeclaration,
		}),
		[
			status,
			markDone,
			father,
			mother,
			spouse,
			children,
			addChild,
			updateChild,
			removeChild,
			siblings,
			addSibling,
			updateSibling,
			removeSibling,
			otherFamily,
			addOtherFamily,
			updateOtherFamily,
			removeOtherFamily,
			careHome,
			setCareHome,
			additionalInformation,
			declarations,
			setDeclaration,
		],
	);

	return (
		<RelevantPersonsContext.Provider value={contextValue}>
			{providerChildren}
		</RelevantPersonsContext.Provider>
	);
}

export function useRelevantPersons(): RelevantPersonsContextValue {
	const contextValue = useContext(RelevantPersonsContext);
	if (contextValue === undefined) {
		throw new Error(
			"useRelevantPersons must be used within a RelevantPersonsProvider",
		);
	}
	return contextValue;
}
