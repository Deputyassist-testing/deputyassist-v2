import type { Metadata } from "next";
import { Suspense } from "react";
import { MayNotFitPageContent } from "./may-not-fit-page-content";

export const metadata: Metadata = {
	title: "May not fit · Deputyship helper",
};

export default function MayNotFitPage() {
	return (
		<Suspense>
			<MayNotFitPageContent />
		</Suspense>
	);
}
