import type { Metadata } from "next";
import { PreviewPageContent } from "./preview-page-content";

export const metadata: Metadata = {
	title: "Preview and submit · Deputyship guide",
};

export default function Page() {
	return <PreviewPageContent />;
}
