import type { ReactNode } from "react";

/**
 * Opens new content with an eased height + fade (200ms ease-out) when it
 * mounts: order fields after a tick (Figma Orders Motion table, S08e v3) and
 * fields that show after a choice (Family consent Motion table, S07b/S07c).
 * CSS in globals.css section 12. Reduced motion: shows at once.
 */
export function ExpandIn({
	children,
	gap,
}: {
	children: ReactNode;
	/** Keeps the parent's spacing when the content is a list of fields. */
	gap?: string;
}) {
	return (
		<div className="da-expand-in">
			<div
				className="da-expand-in-inner"
				style={
					gap ? { display: "flex", flexDirection: "column", gap } : undefined
				}
			>
				{children}
			</div>
		</div>
	);
}
