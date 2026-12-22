import type { Metadata } from "next";
import { NotInThisTestPageContent } from "./not-in-this-test-page-content";

export const metadata: Metadata = {
	title: "Not in this test · Deputyship guide",
};

export default function NotInThisTestPage() {
	return <NotInThisTestPageContent />;
}
