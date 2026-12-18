"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsDivider,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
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

export function MoreHelpAccordion({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	useB2AccordionMotion();
	return (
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
	return (
		<div style={{ display: "flex", gap: "12px", paddingTop: "8px" }}>
			{back ? (
				<SgdsButton variant="outline" onClick={() => navigate(back, "back")}>
					<SgdsIcon slot="leftIcon" name="arrow-left" />
					Back
				</SgdsButton>
			) : null}
			<SgdsButton
				variant="primary"
				onClick={() => {
					if (onNext) onNext();
					else if (next) navigate(next, next === "/b2" ? "home" : "forward");
				}}
			>
				<SgdsIcon slot="leftIcon" name="arrow-right" />
				{nextLabel}
			</SgdsButton>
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
}: {
	label: string;
	tone: StatusTone;
}) {
	return (
		<span
			style={{
				display: "flex",
				alignItems: "center",
				width: "112px",
				flexShrink: 0,
			}}
		>
			<SgdsBadge variant={tone} outlined>
				{label}
			</SgdsBadge>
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
}: {
	title: string;
	detail?: string;
	weight: 400 | 600;
}) {
	return (
		<div
			style={{
				flex: "1 0 0",
				minWidth: 0,
				display: "flex",
				flexDirection: "column",
				gap: "4px",
			}}
		>
			<p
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
		<div style={{ width: "152px", flexShrink: 0, display: "flex" }}>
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
}: {
	title: string;
	detail?: string;
	status: string;
	tone: StatusTone;
	action?: string;
	onAction?: () => void;
}) {
	return (
		<div style={rowStyle(16)}>
			<RowText title={title} detail={detail} weight={600} />
			<StatusTag label={status} tone={tone} />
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
		<div style={rowStyle(12)} data-b2-substep="">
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
			<div style={rowStyle(16)}>
				<div
					id={titleId}
					style={{ flex: "1 0 0", minWidth: 0, display: "flex" }}
				>
					<RowText title={title} detail={detail} weight={600} />
				</div>
				<StatusTag label={status} tone={tone} />
				<div style={{ width: "152px", flexShrink: 0, display: "flex" }}>
					{/* Native button: SGDS Button has no aria-expanded. Styled as the
					    ghost brand button in Figma ("Toggle", 152 x 40). */}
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
							<SgdsIcon name="chevron-up" size="md" />
						</span>
					</button>
				</div>
			</div>
			<section
				ref={wrapRef}
				id={contentId}
				aria-labelledby={titleId}
				style={{ overflow: "hidden" }}
			>
				<div style={{ paddingBottom: "24px" }}>
					<div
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
