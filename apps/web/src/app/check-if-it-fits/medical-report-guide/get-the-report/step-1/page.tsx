import type { Metadata } from "next";
import { GetTheReportStep1PageContent } from "./get-the-report-step-1-page-content";

export const metadata: Metadata = {
	title: "Get the medical report · Step 1 of 4 · Deputyship helper",
};

export default function GetTheReportStep1Page() {
	return <GetTheReportStep1PageContent />;
}
