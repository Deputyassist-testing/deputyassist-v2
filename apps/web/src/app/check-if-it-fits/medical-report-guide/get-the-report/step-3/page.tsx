import type { Metadata } from "next";
import { GetTheReportStep3PageContent } from "./get-the-report-step-3-page-content";

export const metadata: Metadata = {
	title: "Get the medical report · Step 3 of 4 · Deputyship helper",
};

export default function GetTheReportStep3Page() {
	return <GetTheReportStep3PageContent />;
}
