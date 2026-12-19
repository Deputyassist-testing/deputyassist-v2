import type { Metadata } from "next";
import { AssetsPageContent } from "./assets-page-content";

export const metadata: Metadata = {
	title: "Assets you will manage · Deputyship guide",
};

export default function AssetsPage() {
	return <AssetsPageContent />;
}
