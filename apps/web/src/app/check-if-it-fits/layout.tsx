import type { ReactNode } from "react";
import "../globals.css";
import { IfamsFormDataSync } from "../../components/check-if-it-fits/ifams-form-data-sync";
import { UtScopeGuard } from "../../components/check-if-it-fits/ut-scope-guard";
import { ApplyProvider } from "../../lib/check-if-it-fits/apply-state";
import { CheckIfItFitsProvider } from "../../lib/check-if-it-fits/check-if-it-fits-state";
import { DocumentsProvider } from "../../lib/check-if-it-fits/documents-state";
import { MedicalReportGuideProvider } from "../../lib/check-if-it-fits/medical-report-guide-state";
import { OrdersProvider } from "../../lib/check-if-it-fits/orders-state";
import { ProgressProvider } from "../../lib/check-if-it-fits/progress-state";
import { RelevantPersonsProvider } from "../../lib/check-if-it-fits/relevant-persons-state";
import { YourDetailsProvider } from "../../lib/check-if-it-fits/your-details-state";
import { SgdsMasthead } from "../../lib/sgds/dynamic-components";

export default function CheckIfItFitsLayout({
	children,
}: {
	children: ReactNode;
}) {
	return (
		<div
			style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
		>
			<SgdsMasthead fluid />
			<CheckIfItFitsProvider>
				<YourDetailsProvider>
					<RelevantPersonsProvider>
						{/*
              MedicalReportGuideProvider used to be scoped only inside
              medical-report-guide/layout.tsx. The Documents sub-flow
              (check-if-it-fits/documents/**) is a sibling route tree that
              also needs to read/write medical report filed status (it
              surfaces, not duplicates, that state) via useMedicalReportGuide,
              so the provider is lifted up here, alongside the other
              check-if-it-fits-wide providers.
            */}
						<MedicalReportGuideProvider>
							<DocumentsProvider>
								<OrdersProvider>
									<ApplyProvider>
										<ProgressProvider>
											<IfamsFormDataSync />
											<UtScopeGuard>{children}</UtScopeGuard>
										</ProgressProvider>
									</ApplyProvider>
								</OrdersProvider>
							</DocumentsProvider>
						</MedicalReportGuideProvider>
					</RelevantPersonsProvider>
				</YourDetailsProvider>
			</CheckIfItFitsProvider>
		</div>
	);
}
