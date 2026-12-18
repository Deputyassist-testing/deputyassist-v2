import type { Metadata } from "next";
import { SubmittedPageContent } from "./submitted-page-content";

export const metadata: Metadata = {
	title: "Application submitted · DeputyAssist",
};

export default function Page() {
	return <SubmittedPageContent />;
}
