import type { Metadata } from "next";
import { ChooseOrdersPageContent } from "./choose-orders-page-content";

export const metadata: Metadata = {
	title: "Choose the orders you need · Orders · Step 2 of 3 · Deputyship helper",
};

export default function ChooseOrdersPage() {
	return <ChooseOrdersPageContent />;
}
