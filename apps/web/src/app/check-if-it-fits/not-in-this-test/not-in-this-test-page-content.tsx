"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { MEDICAL_REPORT_ROUTES } from "../../../components/check-if-it-fits/medical-report-guide-shell";
import { SAVED_AT } from "../../../lib/check-if-it-fits/my-pages-logic";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../../lib/sgds/dynamic-components";

/*
 * Not in Figma. UT build, version A (current layout): screens outside the
 * "Get the medical report" test land here, so participants are not stuck.
 * Same copy and Go back as version B's page (app/b2/not-in-this-test), in
 * version A's type. Top bar: version A's logo (left nav header) and Saved
 * badge (My plan top bar), with no Save and exit, so there is no new way out.
 * Guess, logged in the handoff doc.
 */
export function NotInThisTestPageContent() {
	const router = useRouter();
	const headingRef = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		headingRef.current?.focus({ preventScroll: true });
	}, []);

	// Opened straight from a link (no page to go back to): go to Your plan.
	const goBack = () => {
		if (window.history.length > 1) router.back();
		else router.replace(MEDICAL_REPORT_ROUTES.plan);
	};

	return (
		<div
			style={{
				flex: "1 0 auto",
				display: "flex",
				flexDirection: "column",
				backgroundColor: "var(--sgds-surface-default)",
			}}
		>
			<header
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					height: "64px",
					padding: "0 32px",
					borderBottom: "1px solid var(--sgds-border-color-muted)",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					<SgdsIcon
						name="star-ai"
						size="md"
						style={{ color: "var(--sgds-primary-color-default)" }}
					/>
					<strong
						style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}
					>
						Deputyship guide
					</strong>
				</div>
				<SgdsBadge variant="success" outlined>
					{`Saved ${SAVED_AT}`}
				</SgdsBadge>
			</header>
			<main
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "24px",
					padding: "56px 32px",
				}}
			>
				<h1
					ref={headingRef}
					tabIndex={-1}
					style={{
						margin: 0,
						fontSize: "32px",
						lineHeight: "40px",
						fontWeight: 700,
						letterSpacing: "-0.4px",
						color: "var(--sgds-color-default)",
						outline: "none",
					}}
				>
					This part is not in this test
				</h1>
				<p
					style={{
						margin: 0,
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-subtle)",
						maxWidth: "768px",
					}}
				>
					In this test, you can only try getting the medical report. Go back to
					carry on.
				</p>
				<div>
					<SgdsButton variant="outline" onClick={goBack}>
						<SgdsIcon slot="leftIcon" name="arrow-left" />
						Go back
					</SgdsButton>
				</div>
			</main>
		</div>
	);
}
