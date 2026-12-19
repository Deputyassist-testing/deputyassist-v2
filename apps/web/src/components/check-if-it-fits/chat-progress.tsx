import type { CSSProperties } from "react";

/*
 * The progress panel that sits in the chat, between Deputyship helper's reply and
 * the card (Figma "Progress", e.g. node 3989:61183).
 *
 * - Row: section label (label/sm semibold, 14/20, primary) on the left, step
 *   label (caption/md regular, 14/20, subtle) on the right.
 * - Bar: 4px, flat (no rounded ends), 8px under the row.
 *   With `segments`, it is Figma's "Progress bar · 7 steps": equal segments,
 *   filled up to the current question. SGDS's own bar only offers 25% steps,
 *   so Figma replaces it on S04-1 to S04-8. Without `segments` it fills to
 *   `value` per cent, in the same colours.
 */

const FILLED = "var(--sgds-primary-color-default, #5735df)";
const TRACK = "var(--sgds-bg-translucent, rgba(14, 14, 14, 0.1))";

const labelRowStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	justifyContent: "space-between",
	gap: "16px",
	fontSize: "14px",
	lineHeight: "20px",
	whiteSpace: "nowrap",
};

export function ChatProgress({
	sectionLabel,
	stepLabel,
	value,
	segments,
}: {
	sectionLabel: string;
	stepLabel: string;
	/** 0–100. */
	value: number;
	/** Number of equal segments (7 for the Check if it fits questions). */
	segments?: number;
}) {
	const clamped = Math.max(0, Math.min(100, value));
	const filledSegments = segments ? Math.round((clamped / 100) * segments) : 0;

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
			<div style={labelRowStyle}>
				<span
					style={{
						fontWeight: 600,
						color: "var(--sgds-primary-color-default)",
					}}
				>
					{sectionLabel}
				</span>
				<span style={{ color: "var(--sgds-color-subtle)", textAlign: "right" }}>
					{stepLabel}
				</span>
			</div>
			<div
				role="progressbar"
				aria-label={`${sectionLabel.toLowerCase()} progress`}
				aria-valuemin={0}
				aria-valuemax={100}
				aria-valuenow={Math.round(clamped)}
				aria-valuetext={stepLabel}
				style={{
					display: "flex",
					width: "100%",
					height: "4px",
					backgroundColor: segments ? undefined : TRACK,
				}}
			>
				{segments ? (
					Array.from({ length: segments }, (_, index) => (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: fixed-length decorative segments
							key={index}
							style={{
								flex: "1 0 0",
								height: "4px",
								backgroundColor: index < filledSegments ? FILLED : TRACK,
							}}
						/>
					))
				) : (
					<span
						style={{
							width: `${clamped}%`,
							height: "4px",
							backgroundColor: FILLED,
						}}
					/>
				)}
			</div>
		</div>
	);
}
