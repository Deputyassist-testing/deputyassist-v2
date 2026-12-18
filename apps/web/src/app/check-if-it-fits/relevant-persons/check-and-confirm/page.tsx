import type { Metadata } from "next";
import { CheckAndConfirmPageContent } from "./check-and-confirm-page-content";

export const metadata: Metadata = {
	title: "Relevant persons · Check and confirm · DeputyAssist",
};

export default function RelevantPersonsCheckAndConfirmPage() {
	return <CheckAndConfirmPageContent />;
}
