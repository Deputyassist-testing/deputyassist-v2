import { TOPICS } from "../../../../../lib/check-if-it-fits/orders-catalog";
import { TopicPageContent } from "./topic-page-content";

// Static export (GitHub Pages): build one page per order topic.
export function generateStaticParams() {
	// "bank-accounts" has its own route folder.
	return TOPICS.filter((topic) => topic.slug !== "bank-accounts").map(
		(topic) => ({
			topic: topic.slug,
		}),
	);
}

export default async function Page({
	params,
}: {
	params: Promise<{ topic: string }>;
}) {
	const { topic } = await params;
	return <TopicPageContent slug={topic} />;
}
