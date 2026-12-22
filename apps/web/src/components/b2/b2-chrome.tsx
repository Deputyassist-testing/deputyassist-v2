"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { type MedicalReportPart, useB2 } from "../../lib/b2/b2-state";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsButton,
	SgdsDrawer,
	SgdsFooter,
	SgdsIcon,
	SgdsIconButton,
	SgdsLink,
} from "../../lib/sgds/dynamic-components";
import { B2LoadingSkeleton, type SkeletonKind } from "./b2-loading";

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
	// The page's own content, not the Main wrapper: the loading skeleton is
	// drawn inside the wrapper and must stay visible while the content fades.
	return document.querySelector<HTMLElement>("[data-b2-main] > main");
}

/*
 * Loading skeleton (Jes, 19 Dec). When a page change starts, the current Main
 * is told which skeleton to show. It shows it only if the next page has not
 * arrived 300ms after the click (SGDS: no skeleton for faster loads).
 */
const PENDING_EVENT = "b2:pending";
const SKELETON_DELAY_MS = 300;
type PendingDetail = { kind: SkeletonKind; contentOnly: boolean };

/*
 * Preview only: real page changes here are too fast to see the skeleton.
 * Open any B2 page with ?slowload=1 to hold every page change for 1.5s
 * (kept for the browser tab); ?slowload=0 turns it off.
 */
const SLOWLOAD_KEY = "b2-slowload";
const SLOWLOAD_MS = 1500;
function slowloadOn(): boolean {
	try {
		const flag = new URLSearchParams(window.location.search).get("slowload");
		if (flag === "1") window.sessionStorage.setItem(SLOWLOAD_KEY, "1");
		if (flag === "0") window.sessionStorage.removeItem(SLOWLOAD_KEY);
		return window.sessionStorage.getItem(SLOWLOAD_KEY) === "1";
	} catch {
		return false;
	}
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
			const homeHref = href === B2_ROUTES.home || href === `${B2_ROUTES.home}/`;
			window.dispatchEvent(
				new CustomEvent<PendingDetail>(PENDING_EVENT, {
					detail: {
						kind: homeHref ? "home" : "guide",
						contentOnly: nextScopeIsContent,
					},
				}),
			);
			const slow = slowloadOn();
			const go = () =>
				slow
					? window.setTimeout(() => router.push(href), SLOWLOAD_MS)
					: router.push(href);
			// Selected again while the old page is still leaving: go at once.
			if (leaving) {
				leaving.cancel();
				leaving = null;
				go();
				return;
			}
			const el = swipeTarget(nextScopeIsContent);
			if (!el || prefersReducedMotion()) {
				go();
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
				go();
			};
		},
		[router, pathname],
	);
}

export function B2Main({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	const [skeleton, setSkeleton] = useState<{
		kind: SkeletonKind;
		style: CSSProperties;
	} | null>(null);

	// Show the loading skeleton over this (leaving) page if the next page is
	// slow to arrive. This Main unmounts when the next page renders, which
	// removes the skeleton.
	useEffect(() => {
		let timer = 0;
		const onPending = (event: Event) => {
			const { kind, contentOnly } = (event as CustomEvent<PendingDetail>)
				.detail;
			window.clearTimeout(timer);
			timer = window.setTimeout(() => {
				const host = ref.current;
				if (!host) return;
				// The next page opens at the top, so show its skeleton there too.
				window.scrollTo(0, 0);
				const hostBox = host.getBoundingClientRect();
				const swipe = host.querySelector<HTMLElement>("[data-b2-swipe]");
				const main = host.querySelector<HTMLElement>("main") ?? host;
				let area: DOMRect;
				if (contentOnly && swipe) {
					area = swipe.getBoundingClientRect();
				} else {
					const box = main.getBoundingClientRect();
					const pad = getComputedStyle(main);
					const left = box.left + Number.parseFloat(pad.paddingLeft);
					const right = box.right - Number.parseFloat(pad.paddingRight);
					const top = box.top + Number.parseFloat(pad.paddingTop);
					area = new DOMRect(left, top, right - left, 0);
				}
				// Your application uses the full 1168px column; a guide page
				// skeleton keeps the 768px content width, centred.
				const width =
					kind === "guide" && !contentOnly
						? Math.min(768, area.width)
						: area.width;
				const left = area.left - hostBox.left + (area.width - width) / 2;
				setSkeleton({
					kind,
					style: {
						position: "absolute",
						top: `${Math.max(0, area.top - hostBox.top)}px`,
						left: `${left}px`,
						width: `${width}px`,
						zIndex: 1,
					},
				});
			}, SKELETON_DELAY_MS);
		};
		window.addEventListener(PENDING_EVENT, onPending);
		return () => {
			window.clearTimeout(timer);
			window.removeEventListener(PENDING_EVENT, onPending);
		};
	}, []);

	// Fade the skeleton in (150ms); no fade with reduced motion.
	const skeletonRef = useCallback((node: HTMLDivElement | null) => {
		if (!node || prefersReducedMotion()) return;
		node.animate([{ opacity: 0 }, { opacity: 1 }], {
			duration: 150,
			easing: EASE_ENTER,
		});
	}, []);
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
		<div
			ref={ref}
			data-b2-main=""
			aria-busy={skeleton ? true : undefined}
			style={{ width: "100%", position: "relative" }}
		>
			{children}
			{skeleton ? (
				<div ref={skeletonRef} style={skeleton.style}>
					<B2LoadingSkeleton kind={skeleton.kind} />
				</div>
			) : null}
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
	const [menuOpen, setMenuOpen] = useState(false);
	const goFromMenu = (href: string, direction: Direction) => {
		setMenuOpen(false);
		navigate(href, direction);
	};

	return (
		<header
			className="b2-topbar"
			style={{
				// Sticky: the top bar stays at the top of the screen while the page
				// scrolls (Jes, 19 Dec). Below the Ask chat (z-index 20 and 30).
				position: "sticky",
				top: 0,
				zIndex: 10,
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
					{/* The logo is the link to Your application (Jes, 19 Dec). There is
					    no separate "Your application" tab in the top bar; step pages
					    have a back link in B2StepProgress instead. */}
					<Link
						href={B2_ROUTES.home}
						className="b2-logo-link"
						aria-label="Deputyship guide, go to Your application"
						aria-current={onHome ? "page" : undefined}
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
							className="b2-logo-name"
							style={{ fontSize: "20px", lineHeight: "24px", fontWeight: 600 }}
						>
							Deputyship guide
						</span>
					</Link>
				</nav>
				<div
					className="b2-only-desktop"
					style={{ display: "flex", alignItems: "center", gap: "16px" }}
				>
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
				{/* Mobile (below 768px, Figma "DA guided / Top bar · Mobile"
				    5414:12097): Save and exit and Menu as icon buttons. */}
				<div className="b2-only-mobile" style={{ alignItems: "center" }}>
					<SgdsIconButton
						name="save"
						variant="ghost"
						tone="brand"
						ariaLabel="Save and exit"
						onClick={() => navigate(B2_ROUTES.saved, "forward")}
					/>
					<SgdsIconButton
						name="list"
						variant="ghost"
						tone="neutral"
						ariaLabel="Menu"
						onClick={() => setMenuOpen(true)}
					/>
				</div>
			</div>
			{/* Mobile menu: Your application, My documents, Get help. */}
			<SgdsDrawer
				open={menuOpen}
				placement="end"
				size="sm"
				ariaLabel="Menu"
				onSgdsRequestClose={() => setMenuOpen(false)}
				onSgdsAfterHide={() => setMenuOpen(false)}
			>
				<span slot="title">Menu</span>
				<nav aria-label="Menu" className="b2-menu">
					<a
						href={B2_ROUTES.home}
						aria-current={onHome ? "page" : undefined}
						onClick={(event) => {
							event.preventDefault();
							goFromMenu(B2_ROUTES.home, "home");
						}}
					>
						<SgdsIcon name="house" size="md" />
						Your application
					</a>
					<a
						href={B2_ROUTES.notInThisTest}
						onClick={(event) => {
							event.preventDefault();
							goFromMenu(B2_ROUTES.notInThisTest, "forward");
						}}
					>
						<SgdsIcon name="folder" size="md" />
						My documents
					</a>
					<button
						type="button"
						onClick={() => {
							setMenuOpen(false);
							window.dispatchEvent(new Event("b2:get-help"));
						}}
					>
						<SgdsIcon name="life-buoy" size="md" />
						Get help from a person
					</button>
				</nav>
			</SgdsDrawer>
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
	const navigate = useB2Navigate();
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			{/* Back link to Your application, 24px above the bar (Figma
			    "DA guided / Step progress" 5244:55494, 19 Dec). */}
			<div style={{ marginBottom: "12px" }}>
				<SgdsLink>
					<a
						href={B2_ROUTES.home}
						className="da-no-external-icon"
						onClick={(event) => {
							event.preventDefault();
							navigate(B2_ROUTES.home, "home");
						}}
					>
						<SgdsIcon name="arrow-left" />
						Your application
					</a>
				</SgdsLink>
			</div>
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
				className="b2-progress-labels"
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
	part,
}: {
	children: ReactNode;
	progress?: boolean;
	/** Medical report part shown here. Remembered for "Continue" (Frame 9). */
	part?: MedicalReportPart;
}) {
	const { ready, setLastPart } = useB2();
	useEffect(() => {
		if (ready && part) setLastPart(part);
	}, [ready, part, setLastPart]);

	return (
		<B2Main>
			<main className="b2-page-main" style={pageMainStyle}>
				{progress ? (
					<B2StepProgress
						step={2}
						label="Step 2 of 4: Prepare four things"
						detail="Get the medical report"
					/>
				) : null}
				<div
					data-b2-swipe=""
					className="b2-guide-col"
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
