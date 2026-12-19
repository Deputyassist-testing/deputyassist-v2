import Link from "next/link";

/*
 * Index for the team only. Participants get the two start links directly:
 * /ut/a (current layout) and /ut/b (Option B2).
 */
export default function Home() {
	return (
		<>
			<h1>Deputyship helper · Get the medical report · A/B test</h1>
			<p>Unmoderated UT prototype. Give each participant one link.</p>
			<ul>
				<li>
					<Link href="/ut/a">Version A: current layout</Link>
				</li>
				<li>
					<Link href="/ut/b">Version B: Option B2</Link>
				</li>
			</ul>
		</>
	);
}
