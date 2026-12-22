"use client";

import type { ReactNode } from "react";
import { createContext, useContext, useMemo, useState } from "react";

export type MedicalReportPlanStatus = "not-started" | "in-progress";

type MedicalReportGuideContextValue = {
	planStatus: MedicalReportPlanStatus;
	markGuideStarted: () => void;
	/** When the guide was started, e.g. "11 Oct" (S06b "Started 11 Oct"). */
	guideStartedOn: string;

	/**
	 * Last step (1-4) seen in the main "How to get the medical report" guide.
	 * S06b's "Continue" reopens the guide here (Figma note: "Continue reopens
	 * the guide at the last step seen").
	 */
	guideStep: number;
	setGuideStep: (step: number) => void;

	fileItYourselfStep: number;
	setFileItYourselfStep: (step: number) => void;

	mayNotNeedDeputyStep: number;
	setMayNotNeedDeputyStep: (step: number) => void;

	/**
	 * The button that brought the user back to My plan, echoed as their chat
	 * message on S06b ("Back to My plan", "My doctor will file it on iFAMS").
	 */
	planUserMessage: string;
	setPlanUserMessage: (message: string) => void;

	/**
	 * The user answered "My doctor will file it on iFAMS" at step 4. Your plan
	 * then says there is nothing to do for the report now, instead of telling
	 * them to see the doctor and come back.
	 */
	doctorWillFile: boolean;
	setDoctorWillFile: (value: boolean) => void;

	reportFiled: boolean;
	markReportFiled: () => void;
};

const MedicalReportGuideContext = createContext<
	MedicalReportGuideContextValue | undefined
>(undefined);

export function MedicalReportGuideProvider({
	children,
}: {
	children: ReactNode;
}) {
	const [planStatus, setPlanStatus] =
		useState<MedicalReportPlanStatus>("not-started");
	const [guideStartedOn, setGuideStartedOn] = useState("");
	const [guideStep, setGuideStep] = useState(1);
	const [fileItYourselfStep, setFileItYourselfStep] = useState(1);
	const [mayNotNeedDeputyStep, setMayNotNeedDeputyStep] = useState(1);
	const [planUserMessage, setPlanUserMessage] = useState("Back to My plan");
	const [doctorWillFile, setDoctorWillFile] = useState(false);
	const [reportFiled, setReportFiled] = useState(false);

	const contextValue = useMemo<MedicalReportGuideContextValue>(
		() => ({
			planStatus,
			markGuideStarted: () => {
				setPlanStatus("in-progress");
				setGuideStartedOn(
					(current) =>
						current ||
						new Date().toLocaleDateString("en-SG", {
							day: "numeric",
							month: "short",
						}),
				);
			},
			guideStartedOn,
			guideStep,
			setGuideStep,
			fileItYourselfStep,
			setFileItYourselfStep,
			mayNotNeedDeputyStep,
			setMayNotNeedDeputyStep,
			planUserMessage,
			setPlanUserMessage,
			doctorWillFile,
			setDoctorWillFile,
			reportFiled,
			markReportFiled: () => setReportFiled(true),
		}),
		[
			planStatus,
			guideStartedOn,
			guideStep,
			fileItYourselfStep,
			mayNotNeedDeputyStep,
			planUserMessage,
			doctorWillFile,
			reportFiled,
		],
	);

	return (
		<MedicalReportGuideContext.Provider value={contextValue}>
			{children}
		</MedicalReportGuideContext.Provider>
	);
}

export function useMedicalReportGuide(): MedicalReportGuideContextValue {
	const contextValue = useContext(MedicalReportGuideContext);
	if (contextValue === undefined) {
		throw new Error(
			"useMedicalReportGuide must be used within a MedicalReportGuideProvider",
		);
	}
	return contextValue;
}
