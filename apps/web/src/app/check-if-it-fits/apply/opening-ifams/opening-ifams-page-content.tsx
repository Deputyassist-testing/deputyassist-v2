"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
	ApplyShell,
	WorkingIndicator,
} from "../../../../components/check-if-it-fits/apply-shell";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";

// How long the mock "opening iFAMS" wait lasts. The real wait is whatever
// iFAMS takes; see the handoff doc.
const OPENING_MILLISECONDS = 2000;

export function OpeningIfamsPageContent() {
	const router = useRouter();

	useEffect(() => {
		const timer = window.setTimeout(
			() => router.push(APPLY_ROUTES.submit),
			OPENING_MILLISECONDS,
		);
		return () => window.clearTimeout(timer);
	}, [router]);

	return (
		<ApplyShell
			step={4}
			progressLabel="STEP 4 OF 4 · SUBMIT ON IFAMS"
			userMessage="Continue to submit on iFAMS"
		>
			<div style={{ paddingTop: "120px" }}>
				{/* PLACEHOLDER — confirm against Figma: the loading text is not in the file. */}
				<WorkingIndicator label="Opening iFAMS with your answers" />
			</div>
		</ApplyShell>
	);
}
