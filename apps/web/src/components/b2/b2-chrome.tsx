"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsButton,
	SgdsFooter,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";

/*
 * Chrome for the Option B2 screens (Figma section 5343:65410):
 * "DA guided / Top bar", "DA guided / Step progress", the SGDS footer, and the
 * page-to-page motion from the Interaction handover (frame 5360:10636, row 1).
 */

export const B2_ROUTES = {
	home: "/b2",
	part1: "/b2/medical-report/part-1",
	part2: "/b2/medical-report/part-2",
	part3: "/b2/medical-report/part-3",
	part4: "/b2/medical-report/part-4",
	whatHappensNext: "/b2/medical-report/what-happens-next",
	status: "/b2/medical-report/status",
	notInThisTest: "/b2/not-in-this-test",
	saved: "/b2/saved",
} as const;

/* ------------------------------------------------------------------ */
/* Page to page: swipe on Main only (Jes, 19 Dec; replaces the         */
/* handover row 1 fade-through)                                        */
/* ------------------------------------------------------------------ */

type Direction = "forward" | "back" | "home";

/*
 * Swipe values. Next: the old content slides left and fades out, then the new
 * content slides in from the right. Back: the same, mirrored. Enter is slower
 * than leave; together they stay within the 400ms motion budget.
 */
const SWIPE_X = 48; // px travelled by each page
const SWIPE_OUT_MS = 160;
const SWIPE_IN_MS = 240;
const EASE_EXIT = "cubic-bezier(0.4, 0, 1, 1)";
const EASE_ENTER = "cubic-bezier(0, 0, 0.2, 1)";

/** Pages that share the "Step 2 of 4" progress row. */
const GUIDE_PREFIX = "/b2/medical-report/";

let nextDirection: Direction | null = null;
/** True when going from one medical report page to another. */
let nextScopeIsContent = false;
let leaving: Animation | null = null;

function isGuidePath(path: string) {
	return path.startsWith(GUIDE_PREFIX);
}

/**
 * What moves. Between two medical report pages only the content column
 * (Part x of 4 and below) swipes; the step progress row stays still.
 * Anywhere else the whole Main swipes. Top bar, footer and chat never move.
 */
function swipeTarget(contentOnly: boolean): HTMLElement | null {
	if (contentOnly) {
		const content = document.querySelector<HTMLElement>("[data-b2-swipe]");
		if (content) return content;
	}
	return document.querySelector<HTMLElement>("[data-b2-main]");
}

export function useB2Navigate() {
	const router = useRouter();
	const pathname = usePathname();
	return useCallback(
		(href: string, direction: Direction = "forward") => {
			nextDirection = direction;
			nextScopeIsContent = isGuidePath(pathname) && isGuidePath(href);
			// Start loading the next page while the old one leaves.
			router.prefetch(href);
			// Selected again while the old page is still leaving: go at once.
			if (leaving) {
				leaving.cancel();
				leaving = null;
				router.push(href);
				return;
			}
			const el = swipeTarget(nextScopeIsContent);
			if (!el || prefersReducedMotion()) {
				router.push(href);
				return;
			}
			const to =
				direction === "back"
					? `translateX(${SWIPE_X}px)`
					: direction === "home"
						? "none"
						: `translateX(-${SWIPE_X}px)`;
			// The leaving page cannot be clicked or read out.
			el.setAttribute("inert", "");
			el.setAttribute("aria-hidden", "true");
			const anim = el.animate(
				[
					{ opacity: 1, transform: "none" },
					{ opacity: 0, transform: to },
				],
				{
					duration: direction === "home" ? 120 : SWIPE_OUT_MS,
					easing: EASE_EXIT,
					fill: "forwards",
				},
			);
			leaving = anim;
			anim.onfinish = () => {
				if (leaving !== anim) return;
				leaving = null;
				router.push(href);
			};
		},
		[router, pathname],
	);
}

export function B2Main({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = ref.current;
		const direction = nextDirection;
		const contentOnly = nextScopeIsContent;
		nextDirection = null;
		nextScopeIsContent = false;
		leaving = null;
		window.scrollTo(0, 0);
		// Focus moves to the page title at once; the animation never delays it.
		// Only after a page change, not on first load.
		if (direction) el?.querySelector<HTMLElement>("h1")?.focus();
		if (!el || !direction || prefersReducedMotion()) return;
		const target =
			(contentOnly && el.querySelector<HTMLElement>("[data-b2-swipe]")) || el;
		// Going to Your application from the top bar keeps the small rise.
		const from =
			direction === "home"
				? "translateY(8px)"
				: direction === "back"
					? `translateX(-${SWIPE_X}px)`
					: `translateX(${SWIPE_X}px)`;
		target.animate(
			[
				{ opacity: 0, transform: from },
				{ opacity: 1, transform: "none" },
			],
			{
				duration: direction === "home" ? 200 : SWIPE_IN_MS,
				easing: EASE_ENTER,
				fill: "backwards",
			},
		);
	}, []);
	return (
		<div ref={ref} data-b2-main="" style={{ width: "100%" }}>
			{children}
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Top bar (DA guided / Top bar 5263:59739)                            */
/* ------------------------------------------------------------------ */

/** Side gutter. Content sits in a centred column, 1168px at most (Figma 19 Dec). */
const PAGE_X = "32px";
export const CONTENT_MAX = "1168px";

export function B2TopBar() {
	const pathname = usePathname();
	const navigate = useB2Navigate();
	const onHome =
		pathname === B2_ROUTES.home || pathname === `${B2_ROUTES.home}/`;

	return (
		<header
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				height: "72px",
				padding: `0 ${PAGE_X}`,
				backgroundColor: "var(--sgds-surface-default)",
				borderBottom: "1px solid var(--sgds-border-color-muted)",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					width: "100%",
					maxWidth: CONTENT_MAX,
					height: "100%",
				}}
			>
				<nav
					aria-label="Main"
					style={{ display: "flex", alignItems: "center", gap: "40px" }}
				>
					<Link
						href={B2_ROUTES.home}
						onClick={(event) => {
							event.preventDefault();
							navigate(B2_ROUTES.home, "home");
						}}
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							textDecoration: "none",
							color: "var(--sgds-color-default)",
						}}
					>
						<span
							style={{
								color: "var(--sgds-primary-color-default)",
								display: "flex",
							}}
						>
							<SgdsIcon name="star-ai" size="lg" />
						</span>
						<span
							style={{ fontSize: "20px", lineHeight: "24px", fontWeight: 600 }}
						>
							Deputyship helper
						</span>
					</Link>
					<Link
						href={B2_ROUTES.home}
						aria-current={onHome ? "page" : undefined}
						onClick={(event) => {
							event.preventDefault();
							navigate(B2_ROUTES.home, "home");
						}}
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							height: "72px",
							padding: "10px 16px",
							boxSizing: "border-box",
							textDecoration: "none",
							fontSize: "16px",
							lineHeight: "24px",
							fontWeight: 600,
							color: onHome
								? "var(--sgds-primary-color-default)"
								: "var(--sgds-color-default)",
							borderBottom: onHome
								? "4px solid var(--sgds-primary-color-default)"
								: "4px solid transparent",
						}}
					>
						<SgdsIcon name="house" size="md" />
						Your application
					</Link>
				</nav>
				<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
					<span
						style={{
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
						}}
					>
						Saved 2:14pm
					</span>
					<SgdsButton
						variant="outline"
						size="sm"
						onClick={() => navigate(B2_ROUTES.saved, "forward")}
					>
						<SgdsIcon slot="leftIcon" name="save" />
						Save and exit
					</SgdsButton>
				</div>
			</div>
		</header>
	);
}

/* ------------------------------------------------------------------ */
/* Step progress (DA guided / Step progress 5244:55494)                */
/* ------------------------------------------------------------------ */

export function B2StepProgress({
	step,
	label,
	detail,
}: {
	step: 1 | 2 | 3 | 4;
	label: string;
	detail: string;
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={4}
				aria-valuenow={step}
				style={{ display: "flex", height: "4px" }}
			>
				{[1, 2, 3, 4].map((segment) => (
					<span
						key={segment}
						style={{
							flex: "1 0 0",
							backgroundColor:
								segment <= step
									? "var(--sgds-progress-bar-primary-bg, var(--sgds-primary-color-default))"
									: "var(--sgds-bg-translucent, rgba(14, 14, 14, 0.1))",
						}}
					/>
				))}
			</div>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					fontSize: "16px",
					lineHeight: "24px",
				}}
			>
				<span style={{ fontWeight: 600, color: "var(--sgds-color-default)" }}>
					{label}
				</span>
				<span style={{ color: "var(--sgds-color-subtle)" }}>{detail}</span>
			</div>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Page frames                                                         */
/* ------------------------------------------------------------------ */

export const pageMainStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	padding: `32px ${PAGE_X} 120px`,
	gap: "56px",
	boxSizing: "border-box",
	width: "100%",
	maxWidth: `calc(${CONTENT_MAX} + 2 * ${PAGE_X})`,
	margin: "0 auto",
};

/** Guide-style page: step progress, then a 768px column. */
export function B2GuidePage({
	children,
	progress = true,
}: {
	children: ReactNode;
	progress?: boolean;
}) {
	return (
		<B2Main>
			<main style={pageMainStyle}>
				{progress ? (
					<B2StepProgress
						step={2}
						label="Step 2 of 4: Prepare four things"
						detail="Get the medical report"
					/>
				) : null}
				<div
					data-b2-swipe=""
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "40px",
						width: "768px",
						maxWidth: "100%",
						alignSelf: "center",
					}}
				>
					{children}
				</div>
			</main>
			{/* Figma "Spacer" (104px) above the footer. */}
			<div style={{ height: "104px" }} />
		</B2Main>
	);
}

export function B2Footer() {
	return (
		<SgdsFooter
			contactHref="#"
			feedbackHref="#"
			faqHref="#"
			sitemapHref="#"
			privacyHref="#"
			termsOfUseHref="#"
		/>
	);
}
