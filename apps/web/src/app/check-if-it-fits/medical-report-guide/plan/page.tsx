import type { Metadata } from "next";
import { PlanPageContent } from "./plan-page-content";

export const metadata: Metadata = {
	title: "Your plan: 4 things to prepare · Deputyship helper",
};

export default function MedicalReportGuidePlanPage() {
	return <PlanPageContent />;
}
