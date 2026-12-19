"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import { useDocuments } from "../../lib/check-if-it-fits/documents-state";
import { useMedicalReportGuide } from "../../lib/check-if-it-fits/medical-report-guide-state";
import {
	nextStepRoute,
	planStateFrom,
} from "../../lib/check-if-it-fits/my-pages-logic";
import { SgdsIcon } from "../../lib/sgds/dynamic-components";

/**
 * Left panel page links: "My next step", "My plan", "My documents" (Figma
 * "SGDS Sidebar" items). Shared by the expanded sidebar, the collapsed icon
 * rail and the Stage 2 rail, so the three can't drift apart.
 *
 * They are real links (repo QA #10, WCAG 2.1.1): before, they were plain
 * <span>s that keyboard users could not reach.
 *
 * "My plan" and "My documents" have their own pages (Figma 4101:32527,
 * handoff 4457:2). "My next step" is the chat, so it is current on every
 * other page and links to itself.
 */
const NAV_ITEMS = [
	{ label: "My next step", icon: "chat", href: null },
	{
		label: "My plan",
		icon: "list",
		href: "/check-if-it-fits/my-plan",
	},
	{
		label: "My documents",
		icon: "folder",
		href: "/check-if-it-fits/my-documents",
	},
] as const;

const expandedItemStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "8px",
	padding: "8px 12px",
	borderRadius: "var(--sgds-interactive-border-radius)",
	color: "var(--sgds-color-default)",
	fontSize: "14px",
	lineHeight: "20px",
	textDecoration: "none",
};

const railItemStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	width: "40px",
	height: "40px",
	borderRadius: "var(--sgds-interactive-border-radius)",
	color: "var(--sgds-color-default)",
	textDecoration: "none",
};

export function SidebarNav({
	variant,
	style,
}: {
	variant: "expanded" | "rail";
	style?: CSSProperties;
}) {
	const pathname = usePathname();
	const { reportFiled } = useMedicalReportGuide();
	const { documents, hasContinuedDocuments } = useDocuments();
	// On My plan and My documents, "My next step" opens the chat for the step
	// the user is on. On every other page it is the page they are already on.
	const onMyPage =
		pathname === "/check-if-it-fits/my-plan" ||
		pathname === "/check-if-it-fits/my-documents";
	const nextStepHref = onMyPage
		? nextStepRoute(
				planStateFrom({
					reportFiled,
					startedPrepare:
						hasContinuedDocuments ||
						Object.values(documents).some((file) => file.added),
				}),
			)
		: pathname;
	const isRail = variant === "rail";
	return (
		<nav aria-label="Deputyship helper pages" style={style}>
			<ul
				style={{
					listStyle: "none",
					margin: 0,
					padding: 0,
					display: "flex",
					flexDirection: "column",
					alignItems: isRail ? "center" : "stretch",
					gap: "4px",
				}}
			>
				{NAV_ITEMS.map((item) => {
					const isCurrent =
						item.href === null
							? pathname !== "/check-if-it-fits/my-plan" &&
								pathname !== "/check-if-it-fits/my-documents"
							: pathname === item.href;
					return (
						<li key={item.label} style={{ margin: 0 }}>
							<Link
								href={item.href ?? nextStepHref}
								className="da-sidebar-nav-item"
								aria-current={isCurrent ? "page" : undefined}
								aria-label={isRail ? item.label : undefined}
								title={isRail ? item.label : undefined}
								style={{
									...(isRail ? railItemStyle : expandedItemStyle),
									...(isCurrent
										? {
												backgroundColor: isRail
													? "var(--sgds-bg-translucent-subtle)"
													: "var(--sgds-neutral-surface-muted)",
												fontWeight: isRail ? undefined : 600,
											}
										: null),
								}}
							>
								<SgdsIcon name={item.icon} size="md" />
								{isRail ? null : item.label}
							</Link>
						</li>
					);
				})}
			</ul>
		</nav>
	);
}
