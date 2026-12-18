"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import {
	DocumentRowButton,
	DocumentRowCard,
} from "../../../components/check-if-it-fits/document-row-card";
import type {
	ApplyProgress,
	PrepareStatuses,
} from "../../../components/check-if-it-fits/left-nav";
import {
	MyGroup,
	MyPageShell,
	myPageTextStyle,
} from "../../../components/check-if-it-fits/my-pages-shell";
import { useDocuments } from "../../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../../lib/check-if-it-fits/medical-report-guide-state";
import {
	type DocRow,
	documentsStateFrom,
	type MyDocumentsState,
	myDocumentsContent,
} from "../../../lib/check-if-it-fits/my-pages-logic";

const ACTION_LABEL = {
	"add-file": "Add file",
	view: "View",
	"see-status": "See status",
} as const;

export function MyDocumentsPageContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { reportFiled } = useMedicalReportGuide();
	const { documents } = useDocuments();
	const headingRef = useRef<HTMLHeadingElement>(null);

	const state = documentsStateFrom({
		override: searchParams.get("state"),
		reportFiled,
		anyAdded: Object.values(documents).some((file) => file.added),
	});
	const content = myDocumentsContent(state);
	const submitted = state === "submitted";

	// Opening a page from the left menu: focus goes to the page heading.
	useEffect(() => {
		headingRef.current?.focus({ preventScroll: true });
	}, []);

	const runAction = (action: DocRow["action"]) => {
		switch (action) {
			case "add-file":
				// S09c · Add a file lives on the documents overview.
				return router.push("/check-if-it-fits/documents/overview");
			case "see-status":
				return router.push(
					reportFiled
						? "/check-if-it-fits/documents/ready"
						: "/check-if-it-fits/documents/medical-report-status",
				);
			case "view":
				// PLACEHOLDER — confirm against Figma: the "View" file screen is not
				// drawn. Opens the document list for now.
				return router.push("/check-if-it-fits/documents/overview");
		}
	};

	const { currentStep, prepare, apply } = leftNavFor(state);

	return (
		<MyPageShell
			title="My documents"
			icon="folder"
			currentStep={currentStep}
			prepare={prepare}
			apply={apply}
			submitted={submitted}
		>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "24px",
					// Figma P2: a 960px content column, 96px in from the sidebar (same as
					// My plan). 960 + 2 × 32px padding, border-box.
					maxWidth: "1024px",
					width: "100%",
					margin: "0 auto",
					padding: "24px 32px 64px",
				}}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
					<h2
						ref={headingRef}
						tabIndex={-1}
						style={{
							fontSize: "32px",
							lineHeight: "40px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
							outline: "none",
						}}
					>
						My documents
					</h2>
					<p style={myPageTextStyle}>{content.intro}</p>
				</div>

				{content.groups.map((group) => (
					<MyGroup key={group.heading} heading={group.heading}>
						{group.rows.map((row) => (
							<DocumentRowCard
								key={row.title}
								title={row.title}
								description={row.text}
								badgeLabel={row.tag}
								badgeVariant={row.tone}
								action={
									row.action ? (
										<DocumentRowButton
											label={ACTION_LABEL[row.action]}
											ariaLabel={`${ACTION_LABEL[row.action]}: ${row.title}`}
											onClick={() => runAction(row.action)}
										/>
									) : undefined
								}
							/>
						))}
					</MyGroup>
				))}
			</div>
		</MyPageShell>
	);
}

function leftNavFor(state: MyDocumentsState): {
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
} {
	switch (state) {
		case "none":
			return {
				currentStep: 2,
				prepare: {
					medicalReportStatus: "not-started",
					yourDetailsStatus: "not-started",
					relevantPersonsStatus: "not-started",
					ordersAndDocumentsStatus: "not-started",
				},
			};
		case "some":
			return {
				currentStep: 2,
				prepare: {
					medicalReportStatus: "not-filed-yet",
					yourDetailsStatus: "done",
					relevantPersonsStatus: "done",
					ordersAndDocumentsStatus: "you-are-here",
				},
			};
		case "ready":
			return {
				currentStep: 3,
				prepare: {
					medicalReportStatus: "filed",
					yourDetailsStatus: "done",
					relevantPersonsStatus: "done",
					ordersAndDocumentsStatus: "done",
				},
				apply: { step: 3, part: 1 },
			};
		case "submitted":
			return { currentStep: 4, apply: { step: 4, done: true } };
	}
}
