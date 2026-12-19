import type { Metadata } from "next";
import { OtherDeputyPageContent } from "./other-deputy-page-content";

export const metadata: Metadata = { title: "Another deputy · Deputyship helper" };

export default function OtherDeputyPage() {
	return <OtherDeputyPageContent />;
}
