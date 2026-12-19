import type { Metadata } from "next";
import { PlanPageContent } from "./plan-page-content";

export const metadata: Metadata = {
	title: "Your plan: 4 things to prepare · Deputyship guide",
};

export default function MedicalReportGuidePlanPage() {
	return <PlanPageContent />;
}
