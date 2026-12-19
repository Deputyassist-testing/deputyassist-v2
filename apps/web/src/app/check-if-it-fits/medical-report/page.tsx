import type { Metadata } from "next";
import { MedicalReportPageContent } from "./medical-report-page-content";

export const metadata: Metadata = {
	title: "Medical report · Deputyship helper",
};

export default function MedicalReportPage() {
	return <MedicalReportPageContent />;
}
