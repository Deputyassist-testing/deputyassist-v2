import type { Metadata } from "next";
import { Part5QuestionsPageContent } from "./part-5-questions-page-content";

export const metadata: Metadata = {
	title: "Part 5 of 6 · DeputyAssist",
};

export default function Page() {
	return <Part5QuestionsPageContent />;
}
