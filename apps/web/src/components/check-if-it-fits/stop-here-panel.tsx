"use client";

import type { CSSProperties } from "react";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";

const stopHereStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	width: "100%",
	padding: "24px",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-primary-surface-muted)",
};

/** The "Stop here for now" panel shown on S06e-v2 Step 3, replacing the WhileYouWaitPanel on this branch. */
export function StopHerePanel({
	onSaveAndExit,
}: {
	onSaveAndExit?: () => void;
}) {
	return (
		<div style={stopHereStyle}>
			<p
				style={{
					fontSize: "16px",
					fontWeight: 600,
					color: "var(--sgds-color-subtle)",
					margin: 0,
				}}
			>
				Stop here for now
			</p>
			<p
				style={{
					fontSize: "16px",
					color: "var(--sgds-color-subtle)",
					margin: 0,
				}}
			>
				We saved your answers. Come back any time to check or edit them. You can
				also delete them from My plan.
			</p>
			<div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
				<SgdsButton variant="primary" ariaLabel="Make an LPA">
					{/* PLACEHOLDER — confirm against Figma: no link destination is set
              on this button in the Figma prototype. Using a non-navigating
              placeholder until the real OPG/LPA destination is confirmed. */}
					Make an LPA
					<SgdsIcon slot="rightIcon" name="box-arrow-up-right" />
				</SgdsButton>
				<SgdsButton
					variant="outline"
					ariaLabel="Save and exit"
					onClick={onSaveAndExit}
				>
					<SgdsIcon slot="leftIcon" name="save" />
					Save and exit
				</SgdsButton>
			</div>
		</div>
	);
}
