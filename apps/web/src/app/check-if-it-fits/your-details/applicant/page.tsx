import type { Metadata } from "next";
import { ApplicantPageContent } from "./applicant-page-content";

export const metadata: Metadata = {
	title: "Your details · Check your details · DeputyAssist",
};

export default function ApplicantPage() {
	return <ApplicantPageContent />;
}
