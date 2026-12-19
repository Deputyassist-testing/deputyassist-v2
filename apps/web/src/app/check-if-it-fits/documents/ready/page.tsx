import type { Metadata } from "next";
import { ReadyPageContent } from "./ready-page-content";

export const metadata: Metadata = {
	title: "Ready to fill in the form · Deputyship helper",
};

export default function ReadyPage() {
	return <ReadyPageContent />;
}
