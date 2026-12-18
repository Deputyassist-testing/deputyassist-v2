"use client";

import type { SgdsModal as SgdsModalElement } from "@govtechsg/sgds-web-component/components/Modal/sgds-modal.js";
import { useRef } from "react";
import { SgdsButton, SgdsModal } from "../../lib/sgds/dynamic-components";

/**
 * Remove-person confirmation — see S07e2: "Remove {fullName}?" with a
 * Cancel/Remove footer. Footer buttons don't auto-close SgdsModal, so each
 * one calls hide() itself via the ref before notifying the parent.
 */
export function RelevantPersonRemoveModal({
	open,
	fullName,
	onCancel,
	onConfirm,
}: {
	open: boolean;
	fullName: string;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	const modalRef = useRef<SgdsModalElement>(null);

	return (
		<SgdsModal
			ref={modalRef}
			open={open}
			size="sm"
			onSgdsClose={() => onCancel()}
		>
			<h2 slot="title">Remove {fullName}?</h2>
			<span slot="description">
				We will remove them from the list. You can add them again later.
			</span>
			<SgdsButton
				slot="footer"
				variant="outline"
				ariaLabel="Cancel"
				onClick={() => {
					modalRef.current?.hide();
					onCancel();
				}}
			>
				Cancel
			</SgdsButton>
			<SgdsButton
				slot="footer"
				variant="primary"
				tone="danger"
				ariaLabel={`Remove ${fullName}`}
				onClick={() => {
					modalRef.current?.hide();
					onConfirm();
				}}
			>
				Remove
			</SgdsButton>
		</SgdsModal>
	);
}
