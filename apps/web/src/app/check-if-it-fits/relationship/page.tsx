import type { Metadata } from "next";
import { RelationshipPageContent } from "./relationship-page-content";

export const metadata: Metadata = {
	title: "How are you related · Deputyship guide",
};

export default function RelationshipPage() {
	return <RelationshipPageContent />;
}
