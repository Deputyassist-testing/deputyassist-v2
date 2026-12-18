import type { Metadata } from "next";
import { TasksPageContent } from "./tasks-page-content";

export const metadata: Metadata = {
	title: "What you need to do · DeputyAssist",
};

export default function TasksPage() {
	return <TasksPageContent />;
}
