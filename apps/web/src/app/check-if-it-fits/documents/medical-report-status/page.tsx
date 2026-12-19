import type { Metadata } from "next";
import { MedicalReportStatusPageContent } from "./medical-report-status-page-content";

export const metadata: Metadata = {
	title: "Medical report status · Deputyship helper",
};

export default function MedicalReportStatusPage() {
	return <MedicalReportStatusPageContent />;
}
