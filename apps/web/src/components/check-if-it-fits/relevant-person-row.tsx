"use client";

import type { CSSProperties } from "react";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
import type { ConsentTag } from "./relevant-persons-field-options";

const rowStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "12px",
	width: "100%",
	padding: "16px",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-surface-default)",
};

const avatarStyle: CSSProperties = {
	width: "40px",
	height: "40px",
	flexShrink: 0,
	borderRadius: "20px",
	backgroundColor: "var(--sgds-primary-surface-muted)",
	color: "var(--sgds-primary-surface-emphasis)",
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	fontSize: "14px",
	fontWeight: 600,
};

function initialsFor(fullName: string): string {
	const parts = fullName.trim().split(/\s+/).filter(Boolean);
	if (parts.length === 0) return "?";
	// Figma S07a: "Father" → "F", "Tan Ah Kow" → "TA".
	if (parts.length === 1) return parts[0][0].toUpperCase();
	return (parts[0][0] + parts[1][0]).toUpperCase();
}

const TAG_CONFIG: Record<
	ConsentTag,
	{ label: string; variant: "primary" | "warning" | "neutral" } | null
> = {
	applicant: { label: "Applicant", variant: "primary" },
	"consent-link": { label: "Gets a consent link", variant: "neutral" },
	"cannot-be-reached": { label: "Cannot be reached", variant: "warning" },
	notice: { label: "Gets a notice", variant: "neutral" },
	"not-needed": { label: "Not needed", variant: "neutral" },
	none: null,
};

export function ConsentTagBadge({ tag }: { tag: ConsentTag }) {
	const config = TAG_CONFIG[tag];
	if (!config) return null;
	return (
		<SgdsBadge variant={config.variant} outlined>
			{config.label}
		</SgdsBadge>
	);
}

export function RelevantPersonRow({
	fullName,
	subtitle,
	tag,
	successorLabel = "",
	notAddedYet = false,
	onAddDetails,
	onEdit,
}: {
	fullName: string;
	subtitle: string;
	tag: ConsentTag;
	/** "Successor deputy · First": purple badge before the consent tag. */
	successorLabel?: string;
	notAddedYet?: boolean;
	onAddDetails?: () => void;
	onEdit?: () => void;
}) {
	return (
		<div style={rowStyle}>
			<div style={avatarStyle}>{initialsFor(fullName)}</div>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					flex: "1 1 0",
					minWidth: 0,
					// A long email wraps instead of pushing the badges out.
					overflowWrap: "anywhere",
				}}
			>
				<span
					style={{
						fontSize: "16px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
					}}
				>
					{fullName}
				</span>
				<span
					style={{
						fontSize: "14px",
						lineHeight: "21px",
						color: "var(--sgds-color-default)",
					}}
				>
					{subtitle}
				</span>
			</div>
			{successorLabel ? (
				<SgdsBadge variant="purple" outlined>
					{successorLabel}
				</SgdsBadge>
			) : null}
			{notAddedYet ? null : <ConsentTagBadge tag={tag} />}
			{notAddedYet && onAddDetails ? (
				<SgdsButton
					variant="ghost"
					ariaLabel={`Add details for ${fullName}`}
					onClick={onAddDetails}
				>
					<SgdsIcon slot="leftIcon" name="plus" />
					Add details
				</SgdsButton>
			) : null}
			{!notAddedYet && onEdit ? (
				<SgdsButton
					variant="ghost"
					// PLACEHOLDER — confirm against Figma (missing-aria-labels.md)
					ariaLabel={`Edit details for ${fullName}`}
					onClick={onEdit}
				>
					<SgdsIcon slot="leftIcon" name="pencil" />
					Edit
				</SgdsButton>
			) : null}
		</div>
	);
}
