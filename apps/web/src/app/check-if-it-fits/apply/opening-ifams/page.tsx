import type { Metadata } from "next";
import { OpeningIfamsPageContent } from "./opening-ifams-page-content";

export const metadata: Metadata = {
	title: "Opening iFAMS · Deputyship helper",
};

export default function Page() {
	return <OpeningIfamsPageContent />;
}
