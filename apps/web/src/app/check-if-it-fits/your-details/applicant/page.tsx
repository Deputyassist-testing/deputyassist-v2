import type { Metadata } from "next";
import { ApplicantPageContent } from "./applicant-page-content";

export const metadata: Metadata = {
	title: "Your details · Check your details · Deputyship guide",
};

export default function ApplicantPage() {
	return <ApplicantPageContent />;
}
