import type { Metadata } from "next";
import { OverviewPageContent } from "./overview-page-content";

export const metadata: Metadata = {
	title: "Relevant persons · Who needs to give consent? · Deputyship helper",
};

export default function RelevantPersonsOverviewPage() {
	return <OverviewPageContent />;
}
