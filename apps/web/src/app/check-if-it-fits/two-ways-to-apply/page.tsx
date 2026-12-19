import type { Metadata } from "next";
import { TwoWaysPageContent } from "./two-ways-page-content";

export const metadata: Metadata = {
	title: "Two ways to apply · Deputyship helper",
};

export default function TwoWaysPage() {
	return <TwoWaysPageContent />;
}
