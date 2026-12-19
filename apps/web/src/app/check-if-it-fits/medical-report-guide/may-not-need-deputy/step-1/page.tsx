import type { Metadata } from "next";
import { MayNotNeedDeputyStep1PageContent } from "./may-not-need-deputy-step-1-page-content";

export const metadata: Metadata = {
	title: "You may not need a deputy now · Step 1 of 3 · Deputyship helper",
};

export default function MayNotNeedDeputyStep1Page() {
	return <MayNotNeedDeputyStep1PageContent />;
}
