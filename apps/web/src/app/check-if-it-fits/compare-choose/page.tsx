import type { Metadata } from "next";
import { CompareChoosePageContent } from "./compare-choose-page-content";

export const metadata: Metadata = {
	title: "Compare the 2 ways to apply · Deputyship helper",
};

export default function CompareChoosePage() {
	return <CompareChoosePageContent />;
}
