import type { Metadata } from "next";
import { AssetsPageContent } from "./assets-page-content";

export const metadata: Metadata = {
	title: "Assets you will manage · DeputyAssist",
};

export default function AssetsPage() {
	return <AssetsPageContent />;
}
