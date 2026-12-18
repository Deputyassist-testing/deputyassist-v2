import type { Metadata } from "next";
import { Part1PageContent } from "./part-1-page-content";

export const metadata: Metadata = {
	title: "Part 1 of 6 · DeputyAssist",
};

export default function Page() {
	return <Part1PageContent />;
}
