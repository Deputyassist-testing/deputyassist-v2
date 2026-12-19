import type { Metadata } from "next";
import { AssetsPageContent } from "./assets-page-content";

export const metadata: Metadata = {
	title: "Assets you will manage · Deputyship helper",
};

export default function AssetsPage() {
	return <AssetsPageContent />;
}
