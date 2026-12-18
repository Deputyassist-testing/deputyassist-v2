import type { Metadata } from "next";
import { ConsentPageContent } from "./consent-page-content";

export const metadata: Metadata = {
	title: "Close family consent · DeputyAssist",
};

export default function ConsentPage() {
	return <ConsentPageContent />;
}
