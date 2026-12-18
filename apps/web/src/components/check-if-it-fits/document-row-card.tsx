"use client";

import type { CSSProperties, ReactNode } from "react";
import type { DocumentFile } from "../../lib/check-if-it-fits/documents-state";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";

/*
 * One row in the Documents and waiting cards (Figma S09a, S09b, S09e, S09d,
 * "Document · …" frames): a bordered box (radius 12, padding 16) with a
 * title, a line or two of text, an optional link, then a light badge and an
 * xs ghost button on the right, 12px apart.
 */

export const documentRowStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "12px",
	width: "100%",
	padding: "16px",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-surface-default)",
};

/** Section heading inside a card ("ADD NOW IF YOU HAVE IT", "STATUS"). */
export const cardSectionHeadingStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: "21px",
	fontWeight: 600,
	color: "var(--sgds-color-default)",
	margin: 0,
};

/** Grey line under a section heading ("These can take a few days…"). */
export const cardSectionTextStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: "21px",
	color: "var(--sgds-color-default)",
	margin: 0,
};

export type DocumentBadgeVariant = "neutral" | "success" | "warning";

export function DocumentRowCard({
	title,
	description,
	link,
	badgeLabel,
	badgeVariant,
	action,
}: {
	title: string;
	/** One or more lines under the title. */
	description?: ReactNode;
	/** A small link under the text (e.g. "How to get it"). */
	link?: ReactNode;
	badgeLabel?: string;
	badgeVariant?: DocumentBadgeVariant;
	/** The xs ghost button on the right (see DocumentRowButton). */
	action?: ReactNode;
}) {
	return (
		<div style={documentRowStyle}>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					gap: link ? "4px" : "2px",
					flex: "1 0 0",
					minWidth: 0,
				}}
			>
				<span
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
					}}
				>
					{title}
				</span>
				{description ? (
					<div
						style={{
							fontSize: "14px",
							lineHeight: "21px",
							color: "var(--sgds-color-default)",
						}}
					>
						{description}
					</div>
				) : null}
				{link}
			</div>
			{badgeLabel ? (
				<SgdsBadge variant={badgeVariant ?? "neutral"} outlined>
					{badgeLabel}
				</SgdsBadge>
			) : null}
			{action}
		</div>
	);
}

/** The xs ghost button on a document row ("Add file", "Replace", "See status"). */
export function DocumentRowButton({
	label,
	ariaLabel,
	plusIcon = false,
	loading = false,
	disabled = false,
	onClick,
}: {
	label: string;
	ariaLabel?: string;
	plusIcon?: boolean;
	loading?: boolean;
	disabled?: boolean;
	onClick?: () => void;
}) {
	return (
		<SgdsButton
			variant="ghost"
			size="xs"
			ariaLabel={ariaLabel ?? label}
			loading={loading}
			disabled={disabled}
			onClick={onClick}
			style={{ flexShrink: 0 }}
		>
			{plusIcon ? <SgdsIcon slot="leftIcon" name="plus" /> : null}
			{label}
		</SgdsButton>
	);
}

/** Small purple text link under a row's text ("How to get it"). */
export function DocumentRowLink({
	children,
	onClick,
	disabled = false,
}: {
	children: ReactNode;
	onClick: () => void;
	disabled?: boolean;
}) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={disabled}
			style={{
				alignSelf: "flex-start",
				padding: 0,
				border: 0,
				background: "none",
				fontSize: "14px",
				lineHeight: "20px",
				color: disabled
					? "var(--sgds-color-subtle)"
					: "var(--sgds-primary-color-default)",
				cursor: disabled ? "default" : "pointer",
				textAlign: "left",
			}}
		>
			{children}
		</button>
	);
}

const visuallyHiddenStyle: CSSProperties = {
	position: "absolute",
	width: "1px",
	height: "1px",
	padding: 0,
	margin: "-1px",
	overflow: "hidden",
	clip: "rect(0, 0, 0, 0)",
	whiteSpace: "nowrap",
	border: 0,
};

/**
 * The files a user has added to a document: one line per file, name and size,
 * the name opening a preview of that file in a new tab (same pattern as the
 * "Add a file" card).
 */
export function DocumentFileList({ files }: { files: DocumentFile[] }) {
	if (files.length === 0) return null;
	return (
		<ul
			style={{
				listStyle: "none",
				margin: 0,
				padding: 0,
				display: "flex",
				flexDirection: "column",
				gap: "2px",
			}}
		>
			{files.map((file) => (
				<li key={file.id} style={{ minWidth: 0 }}>
					{file.url ? (
						<a
							href={file.url}
							target="_blank"
							rel="noopener noreferrer"
							className="da-no-external-icon"
							style={{
								color: "var(--sgds-primary-color-default)",
								textDecoration: "none",
							}}
						>
							{file.name}
							<span style={visuallyHiddenStyle}>
								{" "}
								(opens a preview in a new tab)
							</span>
						</a>
					) : (
						// Restored after a refresh: the file itself is not kept, so
						// there is nothing to preview.
						<span>{file.name}</span>
					)}
					{" · "}
					{file.sizeLabel}
				</li>
			))}
		</ul>
	);
}
