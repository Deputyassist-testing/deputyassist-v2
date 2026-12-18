"use client";

import type { CSSProperties } from "react";
import { SgdsButton } from "../../lib/sgds/dynamic-components";

const alertStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	width: "100%",
	padding: "20px",
	borderRadius: "12px",
	backgroundColor: "#ffedc7",
	border: "1px solid #ffdc8f",
};

/**
 * The "Dependency alert" (S08h, node 3038:49350) — a warning-variant inline
 * alert shown inside an order's text block when it's ticked but a
 * prerequisite order isn't. Confirmed for exactly one pairing: "Close an
 * old account and move the money to the new one" depends on "Open a new
 * bank account for the patient". SgdsAlert has no "warning + outlined" pale
 * #ffedc7 fill in its variant set, so this is a plain styled div matching
 * the Figma colours directly, per pitfall #1's guidance to check actual
 * token values rather than assume a built-in variant name matches.
 */
export function DependencyAlert({
	title,
	body,
	linkLabel,
	onGoToPrerequisite,
}: {
	title: string;
	body: string;
	linkLabel: string;
	onGoToPrerequisite: () => void;
}) {
	return (
		<div style={alertStyle} role="alert">
			<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
				<p
					style={{
						fontSize: "16px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</p>
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{body}
				</p>
			</div>
			<SgdsButton
				variant="ghost"
				size="xs"
				ariaLabel={linkLabel}
				onClick={onGoToPrerequisite}
			>
				{linkLabel}
			</SgdsButton>
		</div>
	);
}
