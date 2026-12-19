import type { Metadata } from "next";
import { Part3PageContent } from "./part-3-page-content";

export const metadata: Metadata = {
	title: "Part 3 of 6 · Deputyship helper",
};

export default function Page() {
	return <Part3PageContent />;
}
