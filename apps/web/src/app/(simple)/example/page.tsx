import type { Metadata } from "next";
import { ScreenLayout } from "../../../components/screen/screen-layout";
import { ExampleFlowProvider } from "../../../lib/example-flow/example-flow-state";
import { ExamplePageContent } from "./example-page-content";

export const metadata: Metadata = {
	title: "Example flow",
};

export default function ExamplePage() {
	return (
		<ScreenLayout title="Example flow">
			<ExampleFlowProvider>
				<ExamplePageContent />
			</ExampleFlowProvider>
		</ScreenLayout>
	);
}
