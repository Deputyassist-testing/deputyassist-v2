"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";

export type Relationship =
	| "child"
	| "parent"
	| "husband-or-wife"
	| "brother-or-sister"
	| "other-relative"
	| "other"
	| "";

// S04-1 follow-ups, all asked from the applicant's side so each answer maps
// straight to iFAMS "The applicant is the ___ of P" (Figma 3989:63027,
// 4090:25548, 4090:25278, 3989:63112, 3989:62672, 4090:25816).
export type ChildReveal = "son" | "daughter" | "";
export type ParentReveal = "father" | "mother" | "";
export type SpouseReveal = "husband" | "wife" | "";
export type SiblingReveal = "brother" | "sister" | "";
export type OtherPersonReveal = "professional-deputy" | "others" | "";
export type OtherRelativeReveal =
	| "grandson"
	| "granddaughter"
	| "grandfather"
	| "grandmother"
	| "niece"
	| "nephew"
	| "aunt"
	| "uncle"
	| "";

/**
 * S04-1 step 1 (Figma 4947:47671, 9 Dec): the type of relationship. Step 2
 * then asks only the relationships in that group. The group is kept apart
 * from `relationship` because "Close family" spans 4 relationship values and
 * none is known until step 2 is answered.
 */
export type RelationshipGroup =
	| "close-family"
	| "other-relatives"
	| "not-related"
	| "";

export type RelationshipReveals = {
	child: ChildReveal;
	parent: ParentReveal;
	spouse: SpouseReveal;
	sibling: SiblingReveal;
	otherRelative: OtherRelativeReveal;
	otherPerson: OtherPersonReveal;
	/** Typed relationship when "Others" is picked under "I am the...". */
	otherPersonText: string;
};

export const EMPTY_RELATIONSHIP_REVEALS: RelationshipReveals = {
	child: "",
	parent: "",
	spouse: "",
	sibling: "",
	otherRelative: "",
	otherPerson: "",
	otherPersonText: "",
};

/** The answer picked in the follow-up for this relationship ("" if none). */
export function relationshipRevealValue(
	relationship: string,
	reveals: RelationshipReveals,
): string {
	switch (relationship) {
		case "child":
			return reveals.child;
		case "parent":
			return reveals.parent;
		case "husband-or-wife":
			return reveals.spouse;
		case "brother-or-sister":
			return reveals.sibling;
		case "other-relative":
			return reveals.otherRelative;
		case "other":
			return reveals.otherPerson;
		default:
			return "";
	}
}

/** S04-3 option keys (Figma handoff "S04-3 · Options and suggested orders"). Labels: task-options.ts. */
export type Task =
	| "bank_bills"
	| "cpf_gov"
	| "care"
	| "home"
	| "insurance"
	| "shares_car"
	| "debts"
	| "work"
	| "overseas"
	| "court"
	| "other";

export type AssetsAnswer = "80k-or-less" | "more-than-80k" | "not-sure" | "";
export type CpfAnswer = "60k-or-less" | "more-than-60k" | "not-sure" | "";

export type ConsentAnswer =
	| "all-consent"
	| "someone-wont-consent"
	| "someone-not-involved"
	| "someone-unreachable"
	| "not-asked-yet"
	| "no-close-family"
	| "";

export type OtherDeputyAnswer = "no" | "yes" | "";

export type MedicalReportAnswer =
	| "have-it"
	| "doctor-preparing"
	| "not-yet"
	| "";

/**
 * S04-10 "Which one describes you?" (Figma 5156:54361, 16 Dec 2026). Decides
 * which questions come next: see check-route.ts.
 */
export type WaysToApplyAnswer = "all-apply" | "not-apply" | "not-sure" | "";

export type ApplicationChoice =
	| "simplified"
	| "standard"
	| "help-deciding"
	| "";

type CheckIfItFitsContextValue = {
	requirementsMet: "yes" | "no";
	setRequirementsMet: (value: "yes" | "no") => void;

	relationship: Relationship;
	setRelationship: (value: Relationship) => void;
	relationshipReveals: RelationshipReveals;
	updateRelationshipReveals: (value: Partial<RelationshipReveals>) => void;
	relationshipGroup: RelationshipGroup;
	setRelationshipGroup: (value: RelationshipGroup) => void;

	tasks: Task[];
	setTasks: (value: Task[]) => void;

	assets: AssetsAnswer;
	setAssets: (value: AssetsAnswer) => void;

	cpf: CpfAnswer;
	setCpf: (value: CpfAnswer) => void;

	consent: ConsentAnswer;
	setConsent: (value: ConsentAnswer) => void;

	otherDeputy: OtherDeputyAnswer;
	setOtherDeputy: (value: OtherDeputyAnswer) => void;

	medicalReport: MedicalReportAnswer;
	setMedicalReport: (value: MedicalReportAnswer) => void;

	waysToApply: WaysToApplyAnswer;
	setWaysToApply: (value: WaysToApplyAnswer) => void;

	applicationChoice: ApplicationChoice;
	setApplicationChoice: (value: ApplicationChoice) => void;

	isSendingMessage: boolean;
	sendError: string | null;
	submitComposerMessage: (value: string) => Promise<void>;
};

const SIMULATED_SEND_DELAY_MILLISECONDS = 300;
const SEND_ERROR_MESSAGE = "Something went wrong. Please try again.";

const CheckIfItFitsContext = createContext<
	CheckIfItFitsContextValue | undefined
>(undefined);

export function CheckIfItFitsProvider({ children }: { children: ReactNode }) {
	// You can only reach this flow by passing the before-you-start gate, which
	// this prototype does not persist across the route boundary, so it starts
	// as "yes". The compare page can edit it from "Your other answers".
	const [requirementsMet, setRequirementsMet] = useState<"yes" | "no">("yes");
	const [relationship, setRelationship] = useState<Relationship>("");
	const [relationshipReveals, setRelationshipReveals] =
		useState<RelationshipReveals>(EMPTY_RELATIONSHIP_REVEALS);
	const updateRelationshipReveals = useCallback(
		(value: Partial<RelationshipReveals>) =>
			setRelationshipReveals((previous) => ({ ...previous, ...value })),
		[],
	);

	const [relationshipGroup, setRelationshipGroup] =
		useState<RelationshipGroup>("");

	const [tasks, setTasks] = useState<Task[]>([]);

	const [assets, setAssets] = useState<AssetsAnswer>("");
	const [cpf, setCpf] = useState<CpfAnswer>("");
	const [consent, setConsent] = useState<ConsentAnswer>("");
	const [otherDeputy, setOtherDeputy] = useState<OtherDeputyAnswer>("");
	const [medicalReport, setMedicalReport] = useState<MedicalReportAnswer>("");
	const [waysToApply, setWaysToApply] = useState<WaysToApplyAnswer>("");
	const [applicationChoice, setApplicationChoice] =
		useState<ApplicationChoice>("");

	const [isSendingMessage, setIsSendingMessage] = useState(false);
	const [sendError, setSendError] = useState<string | null>(null);

	const submitComposerMessage = useCallback(async (value: string) => {
		setIsSendingMessage(true);
		setSendError(null);
		await waitForSimulatedDelay(SIMULATED_SEND_DELAY_MILLISECONDS);
		setIsSendingMessage(false);
		if (value.trim().length === 0) {
			setSendError(SEND_ERROR_MESSAGE);
		}
	}, []);

	const contextValue = useMemo<CheckIfItFitsContextValue>(
		() => ({
			requirementsMet,
			setRequirementsMet,
			relationship,
			setRelationship,
			relationshipReveals,
			updateRelationshipReveals,
			relationshipGroup,
			setRelationshipGroup,
			tasks,
			setTasks,
			assets,
			setAssets,
			cpf,
			setCpf,
			consent,
			setConsent,
			otherDeputy,
			setOtherDeputy,
			medicalReport,
			setMedicalReport,
			waysToApply,
			setWaysToApply,
			applicationChoice,
			setApplicationChoice,
			isSendingMessage,
			sendError,
			submitComposerMessage,
		}),
		[
			requirementsMet,
			relationship,
			relationshipReveals,
			updateRelationshipReveals,
			relationshipGroup,
			tasks,
			assets,
			cpf,
			consent,
			otherDeputy,
			medicalReport,
			waysToApply,
			applicationChoice,
			isSendingMessage,
			sendError,
			submitComposerMessage,
		],
	);

	return (
		<CheckIfItFitsContext.Provider value={contextValue}>
			{children}
		</CheckIfItFitsContext.Provider>
	);
}

export function useCheckIfItFits(): CheckIfItFitsContextValue {
	const contextValue = useContext(CheckIfItFitsContext);
	if (contextValue === undefined) {
		throw new Error(
			"useCheckIfItFits must be used within a CheckIfItFitsProvider",
		);
	}
	return contextValue;
}

function waitForSimulatedDelay(delayMilliseconds: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, delayMilliseconds));
}
