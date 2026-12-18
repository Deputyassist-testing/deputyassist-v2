"use client";

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import {
	SAVED_AT,
	SUBMITTED_AT,
} from "../../lib/check-if-it-fits/my-pages-logic";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
import { cardStyle } from "./check-if-it-fits-shell";
import {
	type ApplyProgress,
	LeftNavSidebar,
	type PrepareStatuses,
} from "./left-nav";

/*
 * Shell for the two left-menu pages, "My plan" and "My documents" (Figma
 * 4101:32527). Same left nav as the other screens, a top bar with the page
 * name, and a content area with no chat or composer. After submit the left
 * menu is the collapsed rail, the badge reads "Submitted", there is no
 * "Save and exit", and the Stage 2 strip sits under the top bar.
 */

export const myPageTextStyle: CSSProperties = {
	fontSize: "16px",
	lineHeight: "24px",
	color: "var(--sgds-color-default)",
	margin: 0,
};

export function MyPageShell({
	title,
	icon,
	currentStep,
	prepare,
	apply,
	submitted,
	children,
}: {
	title: string;
	icon: "list" | "folder";
	currentStep: 1 | 2 | 3 | 4;
	prepare?: PrepareStatuses;
	apply?: ApplyProgress;
	submitted: boolean;
	children: ReactNode;
}) {
	const [collapsed, setCollapsed] = useState(submitted);

	return (
		<div
			style={{
				display: "flex",
				flex: "none",
				height: "calc(100vh - 28px)",
				overflow: "hidden",
			}}
		>
			<LeftNavSidebar
				key={submitted ? "submitted" : "open"}
				currentStep={currentStep}
				prepare={prepare}
				apply={apply}
				collapsed={submitted ? true : collapsed}
				onToggleCollapsed={() => setCollapsed((value) => !value)}
			/>
			<main
				style={{
					flex: "1 0 0",
					display: "flex",
					flexDirection: "column",
					minWidth: 0,
					height: "100%",
				}}
			>
				<div
					style={{
						flex: "none",
						backgroundColor: "var(--sgds-surface-default)",
						borderBottom: "1px solid var(--sgds-border-color-muted)",
					}}
				>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							padding: "0 32px",
							height: "64px",
						}}
					>
						<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
							<SgdsIcon name={icon} size="lg" />
							<h1
								style={{
									fontSize: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								{title}
							</h1>
						</div>
						<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
							<SgdsBadge variant="success" outlined>
								{submitted ? `Submitted ${SUBMITTED_AT}` : `Saved ${SAVED_AT}`}
							</SgdsBadge>
							{submitted ? null : (
								<SgdsButton variant="ghost" ariaLabel="Save and exit">
									<SgdsIcon slot="leftIcon" name="save" />
									Save and exit
								</SgdsButton>
							)}
						</div>
					</div>
					{submitted ? <StageTwoStrip /> : null}
				</div>
				<div style={{ flex: "1 1 0", minHeight: 0, overflowY: "auto" }}>
					{children}
				</div>
			</main>
		</div>
	);
}

function StageTwoStrip() {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				gap: "12px",
				height: "56px",
				padding: "0 32px",
				backgroundColor: "#faf9fe",
				borderTop: "1px solid var(--sgds-border-color-muted)",
			}}
		>
			<SgdsBadge variant="neutral">Stage 2</SgdsBadge>
			<span
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: "8px",
					padding: "8px 16px",
					borderRadius: "20px",
					backgroundColor: "var(--sgds-primary-surface-emphasis)",
					color: "var(--sgds-color-fixed-light, white)",
					fontSize: "14px",
					fontWeight: 600,
				}}
			>
				<SgdsIcon name="shield-tick" size="sm" />
				Apply on iFAMS · steps 3 and 4
			</span>
			<span style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}>
				iFAMS is the court’s own system.
			</span>
		</div>
	);
}

/** A group heading plus its rows ("TO DO NOW", "ADDED"). */
export function MyGroup({
	heading,
	children,
}: {
	heading: string;
	children: ReactNode;
}) {
	return (
		<section style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<h2
				style={{
					fontSize: "14px",
					lineHeight: "21px",
					fontWeight: 600,
					letterSpacing: "0.02em",
					textTransform: "uppercase",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{heading}
			</h2>
			{children}
		</section>
	);
}

export { cardStyle };
