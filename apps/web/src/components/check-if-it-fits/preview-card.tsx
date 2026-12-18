"use client";

import { type CSSProperties, type ReactNode, useState } from "react";
import type {
	PreviewFile,
	PreviewOrder,
	PreviewRow,
} from "../../lib/check-if-it-fits/apply-preview";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
import { AnswersPanels } from "./answers-panel";

/**
 * Building blocks of the "Preview your application" card (Figma A5,
 * 3512:70341): a header with Download PDF, then one block per part of the
 * court's form, each with its own Edit button.
 */

const BORDER = "1px solid var(--sgds-border-color-muted)";

export const previewCardStyle: CSSProperties = {
	border: BORDER,
	borderRadius: "20px",
	backgroundColor: "var(--sgds-surface-default)",
	overflow: "hidden",
};

const labelStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: "17px",
	color: "var(--sgds-color-default)",
	margin: 0,
};

const valueStyle: CSSProperties = {
	fontSize: "16px",
	lineHeight: "19px",
	color: "var(--sgds-color-default)",
	margin: 0,
};

export function PreviewHeader({
	eyebrow,
	title,
	subtitle,
	action,
}: {
	eyebrow: string;
	title: string;
	subtitle: string;
	action: ReactNode;
}) {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "16px",
				padding: "20px 24px",
				borderBottom: BORDER,
			}}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						lineHeight: "20px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{eyebrow}
				</p>
				<h2
					style={{
						fontSize: "24px",
						fontWeight: 600,
						lineHeight: "29px",
						letterSpacing: "-0.4px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</h2>
				<p style={labelStyle}>{subtitle}</p>
			</div>
			{action}
		</div>
	);
}

export function PreviewSection({
	title,
	onEdit,
	editAriaLabel,
	last = false,
	children,
}: {
	title: string;
	onEdit: () => void;
	editAriaLabel: string;
	last?: boolean;
	children: ReactNode;
}) {
	return (
		<section
			aria-label={title}
			style={{ borderBottom: last ? "none" : BORDER, paddingBottom: "20px" }}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					height: "64px",
					padding: "0 24px",
				}}
			>
				<h3
					style={{
						fontSize: "18px",
						fontWeight: 600,
						lineHeight: "22px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</h3>
				<SgdsButton variant="ghost" ariaLabel={editAriaLabel} onClick={onEdit}>
					<SgdsIcon slot="leftIcon" name="edit" />
					Edit
				</SgdsButton>
			</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "20px",
					padding: "0 24px",
				}}
			>
				{children}
			</div>
		</section>
	);
}

/** "Label ........ value" rows, 240px label column. */
export function PreviewRows({
	rows,
	gap = 10,
}: {
	rows: PreviewRow[];
	gap?: number;
}) {
	return (
		<dl
			style={{
				display: "flex",
				flexDirection: "column",
				gap: `${gap}px`,
				margin: 0,
			}}
		>
			{rows.map((row) => (
				<div
					key={row.label}
					style={{ display: "flex", gap: "24px", alignItems: "flex-start" }}
				>
					<dt style={{ ...labelStyle, width: "240px", flexShrink: 0 }}>
						{row.label}
					</dt>
					<dd style={{ ...valueStyle, flex: "1 0 0", minWidth: 0 }}>
						{row.value}
						{row.note ? (
							<span
								style={{
									display: "block",
									marginTop: "12px",
									fontSize: "14px",
									lineHeight: "20px",
									color: "var(--sgds-color-subtle)",
								}}
							>
								{row.note}
							</span>
						) : null}
					</dd>
				</div>
			))}
		</dl>
	);
}

export function OrdersGroup({
	title,
	orders,
	why,
}: {
	title: string;
	orders: PreviewOrder[];
	/** The step 2 answers joined into one paragraph. Shown as a quote under the orders. */
	why?: string;
}) {
	const [open, setOpen] = useState(true);
	const panelId = "preview-orders-group";
	return (
		<div style={{ border: BORDER, borderRadius: "8px", overflow: "hidden" }}>
			<button
				type="button"
				aria-expanded={open}
				aria-controls={panelId}
				onClick={() => setOpen((value) => !value)}
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					width: "100%",
					height: "48px",
					padding: "0 16px",
					border: "none",
					backgroundColor: "var(--sgds-bg-translucent-subtle, #f7f7f7)",
					cursor: "pointer",
					font: "inherit",
					color: "var(--sgds-color-default)",
				}}
			>
				<span style={{ fontSize: "16px", fontWeight: 600, lineHeight: "22px" }}>
					{title}
				</span>
				<span style={{ display: "flex", alignItems: "center", gap: "24px" }}>
					<SgdsBadge variant="neutral" outlined>
						{orders.length} {orders.length === 1 ? "order" : "orders"}
					</SgdsBadge>
					<SgdsIcon
						name="chevron-down"
						size="md"
						className="da-chevron"
						data-open={open ? "true" : "false"}
					/>
				</span>
			</button>
			{/* Eases open and closed (da-collapse, globals.css section 9; Jes,
          1 Dec). The list stays mounted; inert keeps it out of reach when
          closed. */}
			<div
				className="da-collapse"
				data-open={open ? "true" : "false"}
				inert={!open}
			>
				<div className="da-collapse-inner">
					<ul id={panelId} style={{ listStyle: "none", margin: 0, padding: 0 }}>
						{orders.map((order) => (
							<li
								key={order.title}
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "2px",
									padding: "12px 16px",
									borderTop: BORDER,
								}}
							>
								<span
									style={{
										fontSize: "16px",
										fontWeight: 600,
										lineHeight: "22px",
										color: "var(--sgds-color-default)",
									}}
								>
									{order.title}
								</span>
								<span
									style={{
										fontSize: "14px",
										lineHeight: "20px",
										color: "var(--sgds-color-subtle)",
										whiteSpace: "pre-line",
									}}
								>
									{order.description}
								</span>
								<AnswersPanels panels={order.panels} />
							</li>
						))}
						{why ? (
							<li style={{ padding: "12px 16px", borderTop: BORDER }}>
								<blockquote
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "8px",
										margin: 0,
										padding: "4px 0 4px 16px",
										borderLeft:
											"4px solid var(--sgds-primary-border-color-default)",
									}}
								>
									<span
										style={{
											fontSize: "14px",
											fontWeight: 600,
											lineHeight: "20px",
											color: "var(--sgds-color-subtle)",
										}}
									>
										Why you need these orders
									</span>
									<span
										style={{
											fontSize: "16px",
											lineHeight: "24px",
											color: "var(--sgds-color-default)",
										}}
									>
										{why}
									</span>
								</blockquote>
							</li>
						) : null}
					</ul>
				</div>
			</div>
		</div>
	);
}

function FileIcon() {
	return (
		<span
			aria-hidden="true"
			style={{
				width: "36px",
				height: "36px",
				flexShrink: 0,
				borderRadius: "8px",
				backgroundColor: "var(--sgds-primary-surface-muted, #ece9fb)",
				color: "var(--sgds-primary-color-default)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
			}}
		>
			<SgdsIcon name="file-text" size="md" />
		</span>
	);
}

export function DocumentsBlock({ files }: { files: PreviewFile[] }) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
			<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
				<h4
					style={{
						fontSize: "14px",
						fontWeight: 600,
						lineHeight: "20px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Documents
				</h4>
				<SgdsBadge variant="neutral" outlined>
					{files.length} {files.length === 1 ? "document" : "documents"}
				</SgdsBadge>
			</div>
			<ul
				style={{
					listStyle: "none",
					margin: 0,
					padding: 0,
					display: "flex",
					flexDirection: "column",
					gap: "8px",
				}}
			>
				{files.map((file) => (
					<li
						key={file.kind === "combined" ? file.name : file.title}
						style={{
							display: "flex",
							alignItems: "center",
							gap: "16px",
							padding: "16px",
							border: BORDER,
							borderRadius: "8px",
						}}
					>
						<FileIcon />
						{file.kind === "combined" ? (
							<div style={{ display: "flex", flexDirection: "column" }}>
								{/* PLACEHOLDER: the combined file is not stored anywhere in the prototype, so this is text, not a link. */}
								<span
									style={{
										fontSize: "16px",
										lineHeight: "24px",
										color: "var(--sgds-primary-color-default)",
									}}
								>
									{file.name}
								</span>
								<span
									style={{
										fontSize: "14px",
										lineHeight: "20px",
										color: "var(--sgds-color-subtle)",
									}}
								>
									{file.detail}
								</span>
							</div>
						) : (
							<div style={{ display: "flex", flexDirection: "column" }}>
								<span
									style={{
										fontSize: "16px",
										lineHeight: "22px",
										color: "var(--sgds-color-default)",
									}}
								>
									{file.title}
								</span>
								<span
									style={{
										fontSize: "14px",
										lineHeight: "20px",
										color: "var(--sgds-color-subtle)",
									}}
								>
									Not added yet · you can send it later
								</span>
							</div>
						)}
					</li>
				))}
			</ul>
		</div>
	);
}
