import type { Metadata } from "next";
import { OtherDeputyPageContent } from "./other-deputy-page-content";

export const metadata: Metadata = { title: "Another deputy · Deputyship guide" };

export default function OtherDeputyPage() {
	return <OtherDeputyPageContent />;
}
