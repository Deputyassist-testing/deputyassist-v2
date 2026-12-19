import type { Metadata } from "next";
import { RequirementsNotMetPageContent } from "./requirements-not-met-page-content";

export const metadata: Metadata = {
	title: "What you can do next · Deputyship guide",
};

export default function RequirementsNotMetPage() {
	return <RequirementsNotMetPageContent />;
}
