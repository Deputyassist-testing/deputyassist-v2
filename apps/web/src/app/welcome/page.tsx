import type { Metadata } from "next";
import { CheckIfItFitsProvider } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import { DocumentsProvider } from "../../lib/check-if-it-fits/documents-state";
import { MedicalReportGuideProvider } from "../../lib/check-if-it-fits/medical-report-guide-state";
import { WelcomePageContent } from "./welcome-page-content";

export const metadata: Metadata = { title: "My next step · Deputyship helper" };

export default function WelcomePage() {
	return (
		<CheckIfItFitsProvider>
			{/*
        The left nav (SidebarNav, via CheckIfItFitsShell) reads medical report
        and documents state to work out the "My next step" link. /welcome sits
        outside check-if-it-fits/layout.tsx, so it needs these providers here.
      */}
			<MedicalReportGuideProvider>
				<DocumentsProvider>
					<WelcomePageContent />
				</DocumentsProvider>
			</MedicalReportGuideProvider>
		</CheckIfItFitsProvider>
	);
}
