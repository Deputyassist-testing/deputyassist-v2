import type { Metadata } from "next";
import { PersonPageContent } from "./person-page-content";

export const metadata: Metadata = {
	title: "Your details · Add the patient’s details · Deputyship guide",
};

export default function PersonPage() {
	return <PersonPageContent />;
}
