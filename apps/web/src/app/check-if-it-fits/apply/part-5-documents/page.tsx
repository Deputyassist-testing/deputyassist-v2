import type { Metadata } from "next";
import { Part5DocumentsPageContent } from "./part-5-documents-page-content";

export const metadata: Metadata = {
	title: "Part 5 of 6 documents · Deputyship helper",
};

export default function Page() {
	return <Part5DocumentsPageContent />;
}
