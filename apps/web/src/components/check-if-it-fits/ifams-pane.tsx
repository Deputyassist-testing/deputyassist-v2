"use client";

import { useEffect, useRef } from "react";
import { SgdsIconButton } from "../../lib/sgds/dynamic-components";
import { IFAMS_CLOSE_MESSAGE } from "../ifams/ifams-page";

/**
 * The iFAMS pane on the right of the chat (Figma A6-v2, node 3512:70489).
 * It shows the ported iFAMS pages in an iframe of the same site, so they keep
 * the mock's own look and share the stored copy of the form through
 * sessionStorage (see lib/ifams/ifams-form-copy.ts).
 *
 * Header: "iFAMS · Family Justice Courts · the court's system", an expand
 * button and a close (X) button. The frame scrolls inside the pane.
 */
export function IfamsPane({
	src,
	frameTitle,
	expanded,
	onToggleExpanded,
	onClose,
	focusOnMount = false,
}: {
	/** Path of the iFAMS page to show (the pane adds nothing to it). */
	src: string;
	/** Accessible name of the iframe: the page it shows. */
	frameTitle: string;
	expanded: boolean;
	onToggleExpanded: () => void;
	onClose: () => void;
	/** Move keyboard focus into the pane when it appears ("Open iFAMS"). */
	focusOnMount?: boolean;
}) {
	const regionRef = useRef<HTMLElement>(null);

	useEffect(() => {
		if (focusOnMount) regionRef.current?.focus();
	}, [focusOnMount]);

	// "Cancel & Exit" inside iFAMS asks the pane to close.
	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			if (
				event.origin === window.location.origin &&
				(event.data as { type?: string } | null)?.type === IFAMS_CLOSE_MESSAGE
			) {
				onClose();
			}
		};
		window.addEventListener("message", onMessage);
		return () => window.removeEventListener("message", onMessage);
	}, [onClose]);

	return (
		<section
			ref={regionRef}
			tabIndex={-1}
			aria-label="iFAMS, the court’s system"
			className="ifams-pane"
			style={{
				height: "100%",
				display: "flex",
				flexDirection: "column",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "12px",
				overflow: "hidden",
				backgroundColor: "white",
				outline: "none",
			}}
		>
			<style>{`
        @keyframes ifams-pane-in{from{transform:translateX(32px);opacity:0}to{transform:none;opacity:1}}
        .ifams-pane{animation:ifams-pane-in .3s ease-out}
        .ifams-pane:focus-visible{box-shadow:0 0 0 3px var(--sgds-primary-color-default)}
        @media (prefers-reduced-motion: reduce){.ifams-pane{animation:none}}
      `}</style>
			<div
				style={{
					flex: "none",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px",
					padding: "4px 16px",
					minHeight: "52px",
					backgroundColor: "var(--sgds-neutral-surface-muted)",
					borderBottom: "1px solid var(--sgds-border-color-muted)",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "baseline",
						gap: "12px",
						minWidth: 0,
					}}
				>
					<strong
						style={{ fontSize: "16px", color: "var(--sgds-color-default)" }}
					>
						iFAMS
					</strong>
					<span style={{ fontSize: "14px", color: "var(--sgds-color-subtle)" }}>
						Family Justice Courts · the court’s system
					</span>
				</div>
				<div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
					<SgdsIconButton
						variant="ghost"
						name={expanded ? "window-dash" : "window-fullscreen"}
						ariaLabel={expanded ? "Make iFAMS smaller" : "Make iFAMS bigger"}
						onClick={onToggleExpanded}
					/>
					<SgdsIconButton
						variant="ghost"
						name="cross"
						ariaLabel="Close iFAMS"
						onClick={onClose}
					/>
				</div>
			</div>
			<iframe
				title={frameTitle}
				src={src}
				style={{ flex: "1 1 0", width: "100%", border: 0, minHeight: 0 }}
			/>
		</section>
	);
}
