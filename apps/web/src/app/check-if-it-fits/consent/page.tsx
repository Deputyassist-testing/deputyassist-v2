import type { Metadata } from "next";
import { ConsentPageContent } from "./consent-page-content";

export const metadata: Metadata = {
	title: "Close family consent · Deputyship guide",
};

export default function ConsentPage() {
	return <ConsentPageContent />;
}
