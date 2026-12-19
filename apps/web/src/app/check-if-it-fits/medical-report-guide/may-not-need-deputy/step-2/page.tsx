import type { Metadata } from "next";
import { MayNotNeedDeputyStep2PageContent } from "./may-not-need-deputy-step-2-page-content";

export const metadata: Metadata = {
	title: "You may not need a deputy now · Step 2 of 3 · Deputyship helper",
};

export default function MayNotNeedDeputyStep2Page() {
	return <MayNotNeedDeputyStep2PageContent />;
}
