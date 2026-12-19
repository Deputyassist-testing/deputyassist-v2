import type { Metadata } from "next";
import { BeforeYouStartProvider } from "../../lib/before-you-start/before-you-start-state";
import { CheckIfItFitsProvider } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import { DocumentsProvider } from "../../lib/check-if-it-fits/documents-state";
import { MedicalReportGuideProvider } from "../../lib/check-if-it-fits/medical-report-guide-state";
import { BeforeYouStartPageContent } from "./before-you-start-page-content";

export const metadata: Metadata = { title: "My next step · Deputyship helper" };

export default function BeforeYouStartPage() {
	return (
		<CheckIfItFitsProvider>
			<BeforeYouStartProvider>
				{/* SidebarNav needs these; this route is outside check-if-it-fits/layout.tsx. */}
				<MedicalReportGuideProvider>
					<DocumentsProvider>
						<BeforeYouStartPageContent />
					</DocumentsProvider>
				</MedicalReportGuideProvider>
			</BeforeYouStartProvider>
		</CheckIfItFitsProvider>
	);
}
