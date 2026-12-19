import type { Metadata } from "next";
import { DutiesPageContent } from "./duties-page-content";

export const metadata: Metadata = {
	title: "A deputy's duties · Orders · Step 1 of 3 · Deputyship helper",
};

export default function DutiesPage() {
	return <DutiesPageContent />;
}
