import type { Metadata } from "next";
import { BankAccountsPageContent } from "./bank-accounts-page-content";

export const metadata: Metadata = {
	title: "Bank accounts · Choose the orders · DeputyAssist",
};

export default function BankAccountsPage() {
	return <BankAccountsPageContent />;
}
