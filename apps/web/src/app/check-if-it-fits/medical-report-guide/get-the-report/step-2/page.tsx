import type { Metadata } from "next";
import { GetTheReportStep2PageContent } from "./get-the-report-step-2-page-content";

export const metadata: Metadata = {
	title: "Get the medical report · Step 2 of 4 · Deputyship helper",
};

export default function GetTheReportStep2Page() {
	return <GetTheReportStep2PageContent />;
}
