"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

export type SameAddressAnswer = "yes" | "no" | "";
export type DecisionModeAnswer = "jointly" | "jointly-and-severally" | "";

type ApplicantDetails = {
	salutation: string;
	email: string;
};

type PersonDetails = {
	salutation: string;
	fullName: string;
	idType: string;
	idNumber: string;
	dateOfBirth: string;
	nationality: string;
	/** iFAMS country code, only used when nationality is "other". */
	citizenOf: string;
	sameAddress: SameAddressAnswer;
	postalCode: string;
	blockAndStreet: string;
	unitNumber: string;
};

type OtherDeputyDetails = {
	salutation: string;
	fullName: string;
	relationship: string;
	idType: string;
	idNumber: string;
	dateOfBirth: string;
	email: string;
	mobile: string;
	decisionMode: DecisionModeAnswer;
};

export type YourDetailsStatus = "not-started" | "done";

// Blank on first load so the applicant fills these in (demo starts empty).
const DEFAULT_APPLICANT: ApplicantDetails = {
	salutation: "",
	email: "",
};

// Blank on first load so the applicant fills these in (demo starts empty).
// idType keeps "nric" as the starting choice for the ID type control.
const DEFAULT_PERSON: PersonDetails = {
	salutation: "",
	fullName: "",
	idType: "nric",
	idNumber: "",
	dateOfBirth: "",
	nationality: "",
	citizenOf: "",
	sameAddress: "",
	postalCode: "",
	blockAndStreet: "",
	unitNumber: "",
};

const DEFAULT_OTHER_DEPUTY: OtherDeputyDetails = {
	salutation: "",
	fullName: "",
	relationship: "",
	idType: "nric",
	idNumber: "",
	dateOfBirth: "",
	email: "",
	mobile: "",
	decisionMode: "",
};

type YourDetailsContextValue = {
	status: YourDetailsStatus;
	markDone: () => void;
	/**
	 * True from Save and continue on the last Your details page until the user
	 * leaves My plan for another task. My plan shows the S06j reply while true.
	 */
	justSaved: boolean;
	clearJustSaved: () => void;

	applicant: ApplicantDetails;
	setApplicant: (value: Partial<ApplicantDetails>) => void;

	person: PersonDetails;
	setPerson: (value: Partial<PersonDetails>) => void;

	otherDeputy: OtherDeputyDetails;
	setOtherDeputy: (value: Partial<OtherDeputyDetails>) => void;
};

const YourDetailsContext = createContext<YourDetailsContextValue | undefined>(
	undefined,
);

export function YourDetailsProvider({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<YourDetailsStatus>("not-started");
	const [applicant, setApplicantState] =
		useState<ApplicantDetails>(DEFAULT_APPLICANT);
	const [person, setPersonState] = useState<PersonDetails>(DEFAULT_PERSON);
	const [otherDeputy, setOtherDeputyState] =
		useState<OtherDeputyDetails>(DEFAULT_OTHER_DEPUTY);

	const setApplicant = useCallback(
		(value: Partial<ApplicantDetails>) =>
			setApplicantState((previous) => ({ ...previous, ...value })),
		[],
	);
	const setPerson = useCallback(
		(value: Partial<PersonDetails>) =>
			setPersonState((previous) => ({ ...previous, ...value })),
		[],
	);
	const setOtherDeputy = useCallback(
		(value: Partial<OtherDeputyDetails>) =>
			setOtherDeputyState((previous) => ({ ...previous, ...value })),
		[],
	);
	const [justSaved, setJustSaved] = useState(false);
	const markDone = useCallback(() => {
		setStatus("done");
		setJustSaved(true);
	}, []);
	const clearJustSaved = useCallback(() => setJustSaved(false), []);

	const contextValue = useMemo<YourDetailsContextValue>(
		() => ({
			status,
			markDone,
			justSaved,
			clearJustSaved,
			applicant,
			setApplicant,
			person,
			setPerson,
			otherDeputy,
			setOtherDeputy,
		}),
		[
			status,
			markDone,
			justSaved,
			clearJustSaved,
			applicant,
			setApplicant,
			person,
			setPerson,
			otherDeputy,
			setOtherDeputy,
		],
	);

	return (
		<YourDetailsContext.Provider value={contextValue}>
			{children}
		</YourDetailsContext.Provider>
	);
}

export function useYourDetails(): YourDetailsContextValue {
	const contextValue = useContext(YourDetailsContext);
	if (contextValue === undefined) {
		throw new Error("useYourDetails must be used within a YourDetailsProvider");
	}
	return contextValue;
}
