"use client";

import { SgdsBadge, SgdsButton } from "../../../lib/sgds/dynamic-components";

/* "Task · Medical report" card (Figma Flow 6 and 8). */
export function ReportCard({
	text,
	onSeeStatus,
}: {
	text: string;
	onSeeStatus?: () => void;
}) {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "24px",
				padding: "16px 24px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "20px",
				backgroundColor: "var(--sgds-surface-default)",
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
				<h3
					style={{
						margin: 0,
						fontSize: "20px",
						lineHeight: "26px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
					}}
				>
					Medical report (Form 61)
				</h3>
				<SgdsBadge variant="warning" outlined>
					Pending
				</SgdsBadge>
			</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				<p
					style={{
						margin: 0,
						fontSize: "16px",
						lineHeight: "22px",
						color: "var(--sgds-color-subtle)",
					}}
				>
					{text}
				</p>
				<div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
					<p
						style={{
							flex: "1 0 0",
							margin: 0,
							fontSize: "14px",
							lineHeight: "20px",
							color: "var(--sgds-color-subtle)",
							whiteSpace: "pre",
						}}
					>
						Started 17 Dec · Time: Usually 4 to 12 weeks, plus waiting time
					</p>
					{onSeeStatus ? (
						<SgdsButton variant="outline" onClick={onSeeStatus}>
							See status
						</SgdsButton>
					) : null}
				</div>
			</div>
		</div>
	);
}
