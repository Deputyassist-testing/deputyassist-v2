import type { Metadata } from "next";
import { FileItYourselfStep1PageContent } from "./file-it-yourself-step-1-page-content";

export const metadata: Metadata = {
	title: "File the report yourself · Step 1 of 4 · Deputyship helper",
};

export default function FileItYourselfStep1Page() {
	return <FileItYourselfStep1PageContent />;
}
