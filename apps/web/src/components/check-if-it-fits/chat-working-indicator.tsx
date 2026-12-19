"use client";

import { useEffect, useRef, useState } from "react";
import { SgdsIcon } from "../../lib/sgds/dynamic-components";
import { usePrefersReducedMotion } from "./chat-turns";

/*
 * DA/Working indicator (Figma component 418:23968; frames "S06 · Loading ·
 * After …" and "S06 · Loading · Long wait (after 5 seconds)").
 *
 * - Sits about 45% down the chat area: Figma's frame is 202px tall with the
 *   indicator at its bottom, so it has 140px of space above it.
 * - Short wait: avatar + name, 3 purple dots, "Working on your answer".
 * - After 5 seconds: "Still working · 5s" (counts up) and a hint line fades
 *   in. Screen readers hear "Still working" once.
 * - Reduced motion: the dots stay still and nothing fades.
 */

const LONG_WAIT_AFTER_MS = 5000;

export function ChatWorkingIndicator() {
	const reducedMotion = usePrefersReducedMotion();
	const [seconds, setSeconds] = useState(0);
	const startedAt = useRef(Date.now());

	useEffect(() => {
		const timer = window.setInterval(() => {
			setSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
		}, 1000);
		return () => window.clearInterval(timer);
	}, []);

	const longWait = seconds * 1000 >= LONG_WAIT_AFTER_MS;

	return (
		<div
			className={reducedMotion ? undefined : "da-fade-120"}
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				paddingTop: "140px",
			}}
		>
			<style>{`@keyframes da-working-dot{0%,80%,100%{opacity:.3}40%{opacity:1}}`}</style>
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<span
					aria-hidden="true"
					style={{
						width: "28px",
						height: "28px",
						borderRadius: "18px",
						backgroundColor: "var(--sgds-primary-surface-emphasis)",
						color: "var(--sgds-color-fixed-light)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<SgdsIcon name="star-ai" size="sm" />
				</span>
				<strong
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						color: "var(--sgds-color-default)",
					}}
				>
					Deputyship helper
				</strong>
			</div>
			<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
				<span aria-hidden="true" style={{ display: "inline-flex", gap: "6px" }}>
					{[0, 1, 2].map((index) => (
						<span
							key={index}
							style={{
								width: "8px",
								height: "8px",
								borderRadius: "999px",
								backgroundColor: "var(--sgds-primary-color-default)",
								// Longhand only: mixing the shorthand with animationDelay made
								// React warn and could drop the stagger on re-render (QA #56).
								animationName: reducedMotion ? undefined : "da-working-dot",
								animationDuration: "1.2s",
								animationIterationCount: "infinite",
								animationDelay: `${index * 0.2}s`,
							}}
						/>
					))}
				</span>
				{/* Only the status text is announced, and only when it changes from
            "Working" to "Still working" — not every second of the count. */}
				<span role="status" style={visuallyHiddenStyle}>
					{longWait ? "Still working" : "Working on your answer"}
				</span>
				<span
					aria-hidden="true"
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-default)",
					}}
				>
					{longWait ? `Still working · ${seconds}s` : "Working on your answer"}
				</span>
			</div>
			{longWait ? (
				<p
					className={reducedMotion ? undefined : "da-fade-in"}
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					This can take up to a minute. You can stay on this page.
				</p>
			) : null}
		</div>
	);
}

const visuallyHiddenStyle = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: 0,
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0,
} as const;
