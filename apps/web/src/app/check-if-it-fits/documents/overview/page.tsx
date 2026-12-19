import type { Metadata } from "next";
import { DocumentsOverviewPageContent } from "./documents-overview-page-content";

export const metadata: Metadata = {
	title: "Add your documents · Deputyship helper",
};

export default function DocumentsOverviewPage() {
	return <DocumentsOverviewPageContent />;
}
