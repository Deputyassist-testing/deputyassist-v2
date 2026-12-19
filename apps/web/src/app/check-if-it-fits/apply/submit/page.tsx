import type { Metadata } from "next";
import { SubmitPageContent } from "./submit-page-content";

export const metadata: Metadata = {
	title: "Submit on iFAMS · Deputyship guide",
};

export default function Page() {
	return <SubmitPageContent />;
}
