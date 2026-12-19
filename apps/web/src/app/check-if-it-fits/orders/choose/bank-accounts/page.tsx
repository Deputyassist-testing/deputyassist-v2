import type { Metadata } from "next";
import { BankAccountsPageContent } from "./bank-accounts-page-content";

export const metadata: Metadata = {
	title: "Bank accounts · Choose the orders · Deputyship helper",
};

export default function BankAccountsPage() {
	return <BankAccountsPageContent />;
}
