"use client";

import { ApplyShell } from "../../../../components/check-if-it-fits/apply-shell";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { SwipeCard } from "../../../../components/check-if-it-fits/swipe-card";
import { medicalReportDates } from "../../../../lib/check-if-it-fits/apply-logic";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import { useSwipeNavigation } from "../../../../lib/motion/swipe";
import { SgdsButton, SgdsIcon } from "../../../../lib/sgds/dynamic-components";

const NEXT_STEPS = [
	{
		title: "Preview your whole application.",
		body: "See all your answers in one place, as the court will get them.",
	},
	{
		title: "Edit or save a copy.",
		body: "Edit any part. You can also download a PDF, marked “Draft, not yet sent”.",
	},
	{
		// PLACEHOLDER — confirm against Figma: reworded because we submit on iFAMS for the user (decision D, Nov 2026).
		title: "Then confirm and we submit it for you.",
		body: "iFAMS opens with your answers. You confirm the declaration here, and we submit it on iFAMS.",
	},
];

export function Step4PageContent() {
	const swipe = useSwipeNavigation();
	// PLACEHOLDER — confirm against Figma: the filed date is the Figma sample
	// until the medical report guide records the real one.
	const dates = medicalReportDates();

	return (
		<ApplyShell
			step={4}
			compact
			chatMessage="Your answers are checked. Next, you see your whole application, as the court will get it."
		>
			{/* SgdsAlert has no pale yellow "warning" fill (see dependency-alert.tsx), so this matches the Figma colours directly. */}
			<div
				role="note"
				style={{
					display: "flex",
					gap: "12px",
					padding: "20px",
					borderRadius: "12px",
					backgroundColor: "#ffedc7",
					border: "1px solid #ffdc8f",
				}}
			>
				<span
					aria-hidden="true"
					style={{ color: "var(--sgds-color-default)", display: "flex" }}
				>
					<SgdsIcon name="exclamation-triangle-fill" size="md" />
				</span>
				<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
					<p
						style={{
							fontSize: "16px",
							fontWeight: 600,
							lineHeight: "20px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Medical report valid until {dates.endText}
					</p>
					<p
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						That is 6 months from when the doctor filed it on iFAMS (
						{dates.filedText}). Submit before then.
					</p>
				</div>
			</div>

			<SwipeCard>
				<div style={cardStyle}>
					<h2
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							letterSpacing: "-0.4px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						What happens next
					</h2>
					<ol
						style={{
							listStyle: "none",
							margin: 0,
							padding: 0,
							display: "flex",
							flexDirection: "column",
							gap: "24px",
						}}
					>
						{NEXT_STEPS.map((item, index) => (
							<li
								key={item.title}
								style={{
									display: "flex",
									gap: "16px",
									alignItems: "flex-start",
								}}
							>
								<span
									aria-hidden="true"
									style={{
										width: "32px",
										height: "32px",
										flexShrink: 0,
										borderRadius: "16px",
										backgroundColor: "var(--sgds-primary-surface-emphasis)",
										color: "var(--sgds-color-fixed-light, white)",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										fontSize: "16px",
										lineHeight: "24px",
										fontWeight: 600,
									}}
								>
									{index + 1}
								</span>
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "2px",
										fontSize: "16px",
										lineHeight: "24px",
										color: "var(--sgds-color-default)",
									}}
								>
									<span style={{ fontWeight: 600 }}>{item.title}</span>
									<span>{item.body}</span>
								</div>
							</li>
						))}
					</ol>
					<div style={{ display: "flex", gap: "12px" }}>
						<SgdsButton
							variant="outline"
							ariaLabel="Back"
							onClick={() => swipe.back(APPLY_ROUTES.part6)}
						>
							Back
						</SgdsButton>
						<SgdsButton
							variant="primary"
							ariaLabel="Preview my application"
							onClick={() => swipe.forward(APPLY_ROUTES.preview)}
						>
							Preview my application
						</SgdsButton>
					</div>
				</div>
			</SwipeCard>

			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				Nothing is sent to the court until you confirm the declaration and
				select Submit.
			</p>
		</ApplyShell>
	);
}
