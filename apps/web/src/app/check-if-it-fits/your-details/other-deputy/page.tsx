import type { Metadata } from "next";
import { OtherDeputyPageContent } from "./other-deputy-page-content";

export const metadata: Metadata = {
	title: "Your details · Add the other deputy’s details · Deputyship helper",
};

export default function OtherDeputyPage() {
	return <OtherDeputyPageContent />;
}
