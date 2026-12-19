import type { Metadata } from "next";
import { PreviewOrdersPageContent } from "./preview-orders-page-content";

export const metadata: Metadata = {
	title: "Preview the orders · Deputyship helper",
};

export default function PreviewOrdersPage() {
	return <PreviewOrdersPageContent />;
}
