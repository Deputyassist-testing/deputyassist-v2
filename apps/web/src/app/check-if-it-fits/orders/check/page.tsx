import type { Metadata } from "next";
import { CheckOrdersPageContent } from "./check-orders-page-content";

export const metadata: Metadata = {
	title: "Check the orders you selected · Orders · Step 3 of 3 · Deputyship helper",
};

export default function CheckOrdersPage() {
	return <CheckOrdersPageContent />;
}
