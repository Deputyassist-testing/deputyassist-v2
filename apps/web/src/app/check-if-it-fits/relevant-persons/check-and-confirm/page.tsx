import type { Metadata } from "next";
import { CheckAndConfirmPageContent } from "./check-and-confirm-page-content";

export const metadata: Metadata = {
	title: "Relevant persons · Check and confirm · Deputyship guide",
};

export default function RelevantPersonsCheckAndConfirmPage() {
	return <CheckAndConfirmPageContent />;
}
