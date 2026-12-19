import type { Metadata } from "next";
import { Suspense } from "react";
import { MyPlanPageContent } from "./my-plan-page-content";

export const metadata: Metadata = {
	title: "My plan · Deputyship helper",
};

export default function MyPlanPage() {
	// Suspense: the content reads search params (needed for the static export).
	return (
		<Suspense>
			<MyPlanPageContent />
		</Suspense>
	);
}
