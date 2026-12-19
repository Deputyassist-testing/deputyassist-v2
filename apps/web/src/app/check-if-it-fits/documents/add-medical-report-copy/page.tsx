import type { Metadata } from "next";
import { AddMedicalReportCopyPageContent } from "./add-medical-report-copy-page-content";

export const metadata: Metadata = {
	title: "Add medical report · Deputyship helper",
};

export default function AddMedicalReportCopyPage() {
	return <AddMedicalReportCopyPageContent />;
}
