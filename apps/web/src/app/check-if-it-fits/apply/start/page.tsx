import type { Metadata } from "next";
import { StartPageContent } from "./start-page-content";

export const metadata: Metadata = {
	title: "What happens now · Deputyship helper",
};

export default function Page() {
	return <StartPageContent />;
}
