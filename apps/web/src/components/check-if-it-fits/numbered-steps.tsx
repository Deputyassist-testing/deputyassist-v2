import type { ReactNode } from "react";

// "md": 32px circles, 24px between rows ("How to submit on iFAMS", "What you
// need to do"). "sm": 28px circles with a 14px number, 12px to the text, 20px
// between rows, grey body text (Figma S04-0 "Numbered steps · Things to know",
// 4343:36429).
const SIZES = {
	md: {
		circle: 32,
		numberSize: 16,
		numberLine: 24,
		textGap: 16,
		rowGap: 24,
		titleGap: 2,
		bodyColor: "var(--sgds-color-default)",
	},
	sm: {
		circle: 28,
		numberSize: 14,
		numberLine: 20,
		textGap: 12,
		rowGap: 20,
		titleGap: 4,
		bodyColor: "var(--sgds-color-subtle)",
	},
} as const;

/** Numbered purple circles with a bold title and a line under it. Not selectable. */
export function NumberedSteps({
	steps,
	size = "md",
}: {
	steps: Array<{ title: string; body: ReactNode }>;
	size?: keyof typeof SIZES;
}) {
	const s = SIZES[size];
	return (
		<ol
			style={{
				listStyle: "none",
				margin: 0,
				padding: 0,
				display: "flex",
				flexDirection: "column",
				gap: `${s.rowGap}px`,
			}}
		>
			{steps.map((item, index) => (
				<li
					key={item.title}
					style={{
						// SGDS base styles add a top margin to every <li> after the
						// first; "sm" removes it to match Figma's 20px rows. "md" keeps
						// its existing look on the iFAMS screens.
						...(size === "sm" ? { margin: 0 } : {}),
						display: "flex",
						gap: `${s.textGap}px`,
						alignItems: "flex-start",
					}}
				>
					<span
						aria-hidden="true"
						style={{
							width: `${s.circle}px`,
							height: `${s.circle}px`,
							flexShrink: 0,
							borderRadius: `${s.circle / 2}px`,
							backgroundColor: "var(--sgds-primary-surface-emphasis)",
							color: "var(--sgds-color-fixed-light, white)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							fontSize: `${s.numberSize}px`,
							lineHeight: `${s.numberLine}px`,
							fontWeight: 600,
						}}
					>
						{index + 1}
					</span>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: `${s.titleGap}px`,
							fontSize: "16px",
							lineHeight: "24px",
							color: "var(--sgds-color-default)",
						}}
					>
						<span style={{ fontWeight: 600 }}>{item.title}</span>
						<span style={{ color: s.bodyColor }}>{item.body}</span>
					</div>
				</li>
			))}
		</ol>
	);
}
