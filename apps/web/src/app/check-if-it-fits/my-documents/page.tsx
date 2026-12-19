import type { Metadata } from "next";
import { Suspense } from "react";
import { MyDocumentsPageContent } from "./my-documents-page-content";

export const metadata: Metadata = {
	title: "My documents · Deputyship helper",
};

export default function MyDocumentsPage() {
	// Suspense: the content reads search params (needed for the static export).
	return (
		<Suspense>
			<MyDocumentsPageContent />
		</Suspense>
	);
}
