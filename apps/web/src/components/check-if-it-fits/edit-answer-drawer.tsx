"use client";

import type { ReactNode } from "react";
import { SgdsButton, SgdsDrawer } from "../../lib/sgds/dynamic-components";

export function EditAnswerDrawer({
	open,
	onClose,
	onSave,
	ariaLabel,
	title,
	children,
}: {
	open: boolean;
	onClose: () => void;
	onSave: () => void;
	ariaLabel: string;
	title: ReactNode;
	children: ReactNode;
}) {
	return (
		<SgdsDrawer
			open={open}
			placement="end"
			ariaLabel={ariaLabel}
			onSgdsRequestClose={onClose}
		>
			<div slot="title">{title}</div>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				{children}
			</div>
			<div
				slot="footer"
				style={{ display: "flex", flexDirection: "column", gap: "12px" }}
			>
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					Your other answers stay the same.
				</p>
				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton variant="outline" ariaLabel="Cancel" onClick={onClose}>
						Cancel
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Save answer"
						onClick={onSave}
					>
						Save answer
					</SgdsButton>
				</div>
			</div>
		</SgdsDrawer>
	);
}
