"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useIsMobile } from "../../lib/b2/use-is-mobile";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsDivider,
	SgdsIcon,
	SgdsTooltip,
} from "../../lib/sgds/dynamic-components";
import { patchTooltip } from "../check-if-it-fits/glossary-term";
import { InfoIcon } from "../check-if-it-fits/info-icon";
import { type B2_ROUTES, useB2Navigate } from "./b2-chrome";

/*
 * Building blocks for the Option B2 guide pages and Your application
 * (Figma section 5343:65410). Spacing and type from the frames:
 * heading group 12px gap; sections 16px gap; section titles 20/semibold;
 * body 16/24; dividers in a 24px-top "Divider wrap".
 */

const EASE_STANDARD = "cubic-bezier(0.2, 0, 0, 1)";
const EASE_ENTER = "cubic-bezier(0, 0, 0.2, 1)";
const EASE_EXIT = "cubic-bezier(0.4, 0, 1, 1)";

/* ------------------------------------------------------------------ */
/* Headings and text                                                    */
/* ------------------------------------------------------------------ */

export function GuideHeading({
	caption,
	title,
	hint,
}: {
	caption: string;
	title: string;
	hint: string;
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<p
				style={{
					margin: 0,
					fontSize: "16px",
					lineHeight: "24px",
					fontWeight: 600,
					color: "var(--sgds-color-subtle)",
				}}
			>
				{caption}
			</p>
			<h1
				className="b2-h1"
				tabIndex={-1}
				style={{
					margin: 0,
					fontWeight: 700,
					letterSpacing: "-0.4px",
					color: "var(--sgds-color-default)",
					outline: "none",
				}}
			>
				{title}
			</h1>
			<p
				style={{
					margin: 0,
					fontSize: "16px",
					lineHeight: "24px",
					color: "var(--sgds-color-subtle)",
				}}
			>
				{hint}
			</p>
		</div>
	);
}

export const bodyStyle: CSSProperties = {
	margin: 0,
	fontSize: "16px",
	lineHeight: "24px",
	color: "var(--sgds-color-default)",
};

export function Body({ children }: { children: ReactNode }) {
	return <p style={bodyStyle}>{children}</p>;
}

export function BulletList({ items }: { items: string[] }) {
	return (
		<ul
			style={{
				margin: 0,
				paddingLeft: "24px",
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				fontSize: "16px",
				lineHeight: "24px",
				color: "var(--sgds-color-default)",
			}}
		>
			{items.map((item) => (
				<li key={item} style={{ margin: 0 }}>
					{item}
				</li>
			))}
		</ul>
	);
}

export function SectionTitle({ children }: { children: ReactNode }) {
	return (
		<h2
			className="b2-h3-section"
			style={{
				margin: 0,
				fontSize: "20px",
				lineHeight: "24px",
				fontWeight: 600,
				color: "var(--sgds-color-default)",
			}}
		>
			{children}
		</h2>
	);
}

/** A content section: title, content, and an SGDS divider unless it is the last. */
export function Section({
	title,
	children,
	divider = true,
}: {
	title: string;
	children: ReactNode;
	divider?: boolean;
}) {
	return (
		<section style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			<SectionTitle>{title}</SectionTitle>
			{children}
			{divider ? (
				<div style={{ paddingTop: "24px" }}>
					<SgdsDivider />
				</div>
			) : null}
		</section>
	);
}

/** Grey outlined SGDS alert with icon, title and text (pitfall 1 and 23). */
export function NoteAlert({
	title,
	children,
	variant = "neutral",
}: {
	title: string;
	children: ReactNode;
	variant?: "neutral" | "success";
}) {
	return (
		<SgdsAlert variant={variant} outlined show title={title}>
			{variant === "success" ? (
				<SgdsIcon slot="icon" name="check-circle-fill" />
			) : (
				// Purple info icon, as on the current guide alerts (Figma info-circle-fill).
				<InfoIcon slot="icon" />
			)}
			{/* Figma: description 16/24 like the title, not SGDS's 14px default. */}
			<span style={{ fontSize: "16px", lineHeight: "24px" }}>{children}</span>
		</SgdsAlert>
	);
}

/** "Good to know" items: 20px purple icon, Medium title, one line of text. */
export function IconItems({
	items,
}: {
	items: { icon: string; title: string; text: string }[];
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			{items.map((item) => (
				<div key={item.title} style={{ display: "flex", gap: "12px" }}>
					<span
						aria-hidden="true"
						style={{
							display: "flex",
							paddingTop: "2px",
							color: "var(--sgds-primary-color-default)",
						}}
					>
						<SgdsIcon name={item.icon} size="md" />
					</span>
					<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
						<p style={{ ...bodyStyle, fontWeight: 500 }}>{item.title}</p>
						<p style={bodyStyle}>{item.text}</p>
					</div>
				</div>
			))}
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* SGDS Accordion under "More help" (handover row 3)                    */
/* ------------------------------------------------------------------ */

let accordionMotionSet = false;

/**
 * Sets the SGDS accordion's built-in motion to the handover timings:
 * open height 240ms ease-standard with the content fading in from 60ms;
 * close 200ms ease-standard with the content gone by 120ms.
 * The registry is global, so this runs once, after the accordion module has
 * set its own defaults.
 */
function useB2AccordionMotion() {
	useEffect(() => {
		if (accordionMotionSet) return;
		accordionMotionSet = true;
		void (async () => {
			await import(
				"@govtechsg/sgds-web-component/components/Accordion/sgds-accordion-item.js"
			);
			const { setDefaultAnimation } = await import("sgds-animation-registry");
			const reduce = prefersReducedMotion();
			setDefaultAnimation("accordion.show", {
				keyframes: [
					{ height: "0", opacity: "0", offset: 0 },
					{ opacity: "0", offset: 0.25 },
					{ height: "auto", opacity: "1", offset: 1 },
				],
				options: { duration: reduce ? 0 : 240, easing: EASE_STANDARD },
			});
			setDefaultAnimation("accordion.hide", {
				keyframes: [
					{ height: "auto", opacity: "1", offset: 0 },
					{ opacity: "0", offset: 0.6 },
					{ height: "0", opacity: "0", offset: 1 },
				],
				options: { duration: reduce ? 0 : 200, easing: EASE_STANDARD },
			});
		})();
	}, []);
}

/*
 * Header hover eases in and out (Jes, 19 Dec). The header button sits inside
 * the SGDS accordion item's shadow root and has no part to style, so a small
 * stylesheet is added to that shadow root. Colour change only, 120ms linear,
 * per the motion tokens. Reduced motion: no transition.
 */
const ACCORDION_HOVER_CSS = `
@media (prefers-reduced-motion: no-preference) {
	.accordion-btn {
		transition: background-color 120ms linear,
			border-bottom-left-radius 0s, border-bottom-right-radius 0s !important;
	}
	/* Keep SGDS's own corner timing on the closed header. */
	.accordion-btn.collapsed {
		transition: background-color 120ms linear,
			border-bottom-left-radius 0s var(--sgds-motion-duration-standard),
			border-bottom-right-radius 0s var(--sgds-motion-duration-standard) !important;
	}
}`;
let accordionHoverSheet: CSSStyleSheet | null = null;

function addHoverEasing(item: Element | null) {
	const root = item?.shadowRoot;
	if (!root || typeof CSSStyleSheet === "undefined") return;
	if (!accordionHoverSheet) {
		accordionHoverSheet = new CSSStyleSheet();
		accordionHoverSheet.replaceSync(ACCORDION_HOVER_CSS);
	}
	if (!root.adoptedStyleSheets.includes(accordionHoverSheet)) {
		root.adoptedStyleSheets = [...root.adoptedStyleSheets, accordionHoverSheet];
	}
}

/**
 * When an accordion opens and its content runs below the screen (for example
 * the list of public hospitals), scroll so the opened accordion sits just
 * under the sticky top bar. Nothing moves if the content already fits.
 * Focus stays on the header.
 */
const TOP_BAR_HEIGHT = 72;
const SCROLL_GAP = 16;

function scrollOpenedIntoView(item: HTMLElement) {
	const rect = item.getBoundingClientRect();
	if (rect.bottom <= window.innerHeight) return;
	const top = TOP_BAR_HEIGHT + SCROLL_GAP;
	// Move just enough to show it all, but never push the header under the top bar.
	const by = Math.min(
		rect.bottom - window.innerHeight + SCROLL_GAP,
		rect.top - top,
	);
	if (by <= 0) return;
	window.scrollBy({
		top: by,
		behavior: prefersReducedMotion() ? "auto" : "smooth",
	});
}

export function MoreHelpAccordion({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	useB2AccordionMotion();
	const wrap = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = wrap.current;
		if (!el) return;
		let tries = 0;
		// The SGDS item loads client-side; wait for its shadow root.
		const timer = window.setInterval(() => {
			const item = el.querySelector("sgds-accordion-item");
			if (item?.shadowRoot || tries++ > 40) {
				window.clearInterval(timer);
				addHoverEasing(item);
			}
		}, 50);
		const onShown = (event: Event) => {
			const item = event.target as HTMLElement;
			if (item.tagName.toLowerCase() === "sgds-accordion-item") {
				scrollOpenedIntoView(item);
			}
		};
		el.addEventListener("sgds-after-show", onShown);
		return () => {
			window.clearInterval(timer);
			el.removeEventListener("sgds-after-show", onShown);
		};
	}, []);
	return (
		<div ref={wrap}>
			<SgdsAccordion density="compact" variant="border">
				<SgdsAccordionItem last-of-type="" ariaLabel={title}>
					<div slot="header">{title}</div>
					<div
						slot="content"
						style={{ display: "flex", flexDirection: "column", gap: "16px" }}
					>
						{children}
					</div>
				</SgdsAccordionItem>
			</SgdsAccordion>
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Back / Next actions                                                  */
/* ------------------------------------------------------------------ */

type Route = (typeof B2_ROUTES)[keyof typeof B2_ROUTES];

export function GuideActions({
	back,
	next,
	nextLabel,
	onNext,
}: {
	back?: Route;
	next?: Route;
	nextLabel: string;
	/** Runs instead of going to `next` (for Continue with a check). */
	onNext?: () => void;
}) {
	const navigate = useB2Navigate();
	// Mobile (Figma M2 5414:12113): full-width buttons, stacked, Next first.
	// The DOM order changes too, so focus order matches what is seen.
	const mobile = useIsMobile();
	const backButton = back ? (
		<SgdsButton
			key="back"
			variant="outline"
			fullWidth={mobile}
			onClick={() => navigate(back, "back")}
		>
			<SgdsIcon slot="leftIcon" name="arrow-left" />
			Back
		</SgdsButton>
	) : null;
	const nextButton = (
		<SgdsButton
			key="next"
			variant="primary"
			fullWidth={mobile}
			onClick={() => {
				if (onNext) onNext();
				else if (next) navigate(next, "forward");
			}}
		>
			<SgdsIcon slot="leftIcon" name="arrow-right" />
			{nextLabel}
		</SgdsButton>
	);
	return (
		<div
			style={{
				display: "flex",
				flexDirection: mobile ? "column" : "row",
				gap: "12px",
				paddingTop: "8px",
			}}
		>
			{mobile ? [nextButton, backButton] : [backButton, nextButton]}
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* Status tags and rows on Your application                             */
/* ------------------------------------------------------------------ */

export type StatusTone = "success" | "warning" | "primary" | "neutral";

export function StatusTag({
	label,
	tone,
	hint,
}: {
	label: string;
	tone: StatusTone;
	/**
	 * Optional one-sentence tooltip (Jes, 19 Dec: "Cannot start yet"). The tag
	 * becomes a plain button so keyboard users can reach the tooltip too.
	 */
	hint?: string;
}) {
	const hostRef = useRef<HTMLSpanElement>(null);
	useEffect(() => {
		if (!hint) return;
		const host = hostRef.current;
		void patchTooltip(host);
		const observer = new MutationObserver(() => void patchTooltip(host));
		if (host) observer.observe(host, { childList: true, subtree: true });
		return () => observer.disconnect();
	}, [hint]);
	const badge = (
		<SgdsBadge variant={tone} outlined>
			{label}
		</SgdsBadge>
	);
	return (
		<span
			className="b2-row-tag"
			ref={hostRef}
			style={{
				display: "flex",
				alignItems: "center",
				width: "112px",
				flexShrink: 0,
			}}
		>
			{hint ? (
				<SgdsTooltip content={hint} placement="top" trigger="hover focus">
					<button type="button" className="b2-tag-hint">
						{badge}
						{/* SGDS does not link the tooltip to the button, so screen
						    readers get the hint as hidden text. */}
						<span className="b2-sr-only">. {hint}</span>
					</button>
				</SgdsTooltip>
			) : (
				badge
			)}
		</span>
	);
}

const rowStyle = (paddingY: number): CSSProperties => ({
	display: "flex",
	alignItems: "center",
	gap: "16px",
	padding: `${paddingY}px 0`,
	borderTop: "1px solid var(--sgds-border-color-muted)",
});

function RowText({
	title,
	detail,
	weight,
	titleId,
	titleExtra,
}: {
	title: string;
	detail?: string;
	weight: 400 | 600;
	/** id on the title text, for aria-labelledby. */
	titleId?: string;
	/** Shown on the same line, right after the title (e.g. Hide / Show). */
	titleExtra?: ReactNode;
}) {
	const titleText = (
		<p
			id={titleId}
			style={{
				margin: 0,
				fontSize: "16px",
				lineHeight: "24px",
				fontWeight: weight,
				color: "var(--sgds-color-default)",
			}}
		>
			{title}
		</p>
	);
	return (
		<div
			className="b2-row-text"
			style={{
				flex: "1 0 0",
				minWidth: 0,
				display: "flex",
				flexDirection: "column",
				gap: "4px",
			}}
		>
			{titleExtra ? (
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					{titleText}
					{titleExtra}
				</div>
			) : (
				titleText
			)}
			{detail ? (
				<p
					style={{
						margin: 0,
						fontSize: "14px",
						lineHeight: "20px",
						color: "var(--sgds-color-subtle)",
					}}
				>
					{detail}
				</p>
			) : null}
		</div>
	);
}

function RowAction({
	label,
	onClick,
	title,
}: {
	label?: string;
	onClick?: () => void;
	title: string;
}) {
	return (
		<div
			className={label ? "b2-row-action" : "b2-row-action b2-row-action-empty"}
			style={{ width: "152px", flexShrink: 0, display: "flex" }}
		>
			{label ? (
				<SgdsButton
					variant="ghost"
					size="sm"
					fullWidth
					ariaLabel={`${label}: ${title}`}
					onClick={onClick}
				>
					{label}
				</SgdsButton>
			) : (
				<span style={{ height: "40px" }} />
			)}
		</div>
	);
}

export function ListRow({
	title,
	detail,
	status,
	tone,
	action,
	onAction,
	statusHint,
}: {
	title: string;
	detail?: string;
	status: string;
	tone: StatusTone;
	action?: string;
	onAction?: () => void;
	/** Tooltip on the status tag. */
	statusHint?: string;
}) {
	return (
		<div className="b2-row" style={rowStyle(16)}>
			<RowText title={title} detail={detail} weight={600} />
			<StatusTag label={status} tone={tone} hint={statusHint} />
			<RowAction label={action} onClick={onAction} title={title} />
		</div>
	);
}

export function SubStepRow({
	title,
	detail,
	status,
	tone,
	action,
	onAction,
}: {
	title: string;
	detail: string;
	status: string;
	tone: StatusTone;
	action: string;
	onAction: () => void;
}) {
	return (
		<div className="b2-row" style={rowStyle(12)} data-b2-substep="">
			<RowText title={title} detail={detail} weight={400} />
			<StatusTag label={status} tone={tone} />
			<RowAction label={action} onClick={onAction} title={title} />
		</div>
	);
}

/* ------------------------------------------------------------------ */
/* "2. Prepare four things" Hide / Show (handover row 2)                */
/* ------------------------------------------------------------------ */

export function AccordionRow({
	title,
	detail,
	status,
	tone,
	children,
}: {
	title: string;
	detail: string;
	status: string;
	tone: StatusTone;
	children: ReactNode;
}) {
	const [open, setOpen] = useState(true);
	const contentId = useId();
	const titleId = useId();
	const wrapRef = useRef<HTMLElement>(null);
	const firstRender = useRef(true);
	const running = useRef<Animation[]>([]);

	useLayoutEffect(() => {
		if (firstRender.current) {
			firstRender.current = false;
			return;
		}
		const wrap = wrapRef.current;
		if (!wrap) return;
		// Reverse from where it is: read the current height before stopping.
		const fromHeight = wrap.getBoundingClientRect().height;
		for (const a of running.current) a.cancel();
		running.current = [];
		const rows = Array.from(
			wrap.querySelectorAll<HTMLElement>("[data-b2-substep]"),
		);
		if (prefersReducedMotion()) {
			wrap.hidden = !open;
			return;
		}
		if (open) {
			wrap.hidden = false;
			wrap.inert = false;
			const toHeight = wrap.scrollHeight;
			running.current.push(
				wrap.animate(
					[{ height: `${fromHeight}px` }, { height: `${toHeight}px` }],
					{ duration: 240, easing: EASE_STANDARD },
				),
			);
			rows.forEach((row, index) => {
				running.current.push(
					row.animate(
						[
							{ opacity: 0, transform: "translateY(4px)" },
							{ opacity: 1, transform: "none" },
						],
						{
							duration: 200,
							delay: 60 + index * 30,
							easing: EASE_ENTER,
							fill: "backwards",
						},
					),
				);
			});
		} else {
			wrap.inert = true;
			const height = wrap.animate(
				[{ height: `${fromHeight}px` }, { height: "0px" }],
				{ duration: 200, easing: EASE_STANDARD, fill: "forwards" },
			);
			running.current.push(height);
			for (const row of rows) {
				running.current.push(
					row.animate([{ opacity: 1 }, { opacity: 0 }], {
						duration: 120,
						easing: EASE_EXIT,
						fill: "forwards",
					}),
				);
			}
			height.onfinish = () => {
				wrap.hidden = true;
				for (const a of running.current) a.cancel();
				running.current = [];
			};
		}
	}, [open]);

	return (
		<>
			<div className="b2-row" style={rowStyle(16)}>
				{/* Hide / Show sits right after the title (Jes, 19 Dec), so it
				    reads as part of the step heading, not as the step's action. */}
				<RowText
					title={title}
					detail={detail}
					weight={600}
					titleId={titleId}
					titleExtra={
						// Native button: SGDS Button has no aria-expanded.
						<button
							type="button"
							className="b2-ghost-toggle"
							aria-expanded={open}
							aria-controls={contentId}
							onClick={() => setOpen((value) => !value)}
						>
							{open ? "Hide" : "Show"}
							<span
								aria-hidden="true"
								style={{
									display: "flex",
									transform: open ? "none" : "rotate(180deg)",
									transition: `transform ${open ? 240 : 200}ms ${EASE_STANDARD}`,
								}}
							>
								<SgdsIcon name="chevron-up" size="sm" />
							</span>
						</button>
					}
				/>
				<StatusTag label={status} tone={tone} />
				{/* Empty action column keeps the tags lined up with the other rows. */}
				<span
					className="b2-row-action b2-row-action-empty"
					style={{ width: "152px", flexShrink: 0 }}
				/>
			</div>
			<section
				ref={wrapRef}
				id={contentId}
				aria-labelledby={titleId}
				style={{ overflow: "hidden" }}
			>
				<div style={{ paddingBottom: "24px" }}>
					<div
						className="b2-substeps"
						style={{
							borderLeft: "3px solid var(--sgds-primary-color-default)",
							paddingLeft: "29px",
							display: "flex",
							flexDirection: "column",
						}}
					>
						{children}
					</div>
				</div>
			</section>
		</>
	);
}
