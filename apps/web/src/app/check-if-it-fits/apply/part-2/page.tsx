import type { Metadata } from "next";
import { Part2PageContent } from "./part-2-page-content";

export const metadata: Metadata = {
	title: "Part 2 of 6 · Deputyship helper",
};

export default function Page() {
	return <Part2PageContent />;
}
