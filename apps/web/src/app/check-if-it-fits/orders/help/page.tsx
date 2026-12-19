import type { Metadata } from "next";
import { HelpPageContent } from "./help-page-content";

export const metadata: Metadata = {
	title: "Which orders should I choose? · Orders · Deputyship guide",
};

export default function HelpPage() {
	return <HelpPageContent />;
}
