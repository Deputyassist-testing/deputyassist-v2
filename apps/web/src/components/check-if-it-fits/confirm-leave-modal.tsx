"use client";

import type { SgdsModal as SgdsModalElement } from "@govtechsg/sgds-web-component/components/Modal/sgds-modal.js";
import { useRef } from "react";
import { SgdsButton, SgdsModal } from "../../lib/sgds/dynamic-components";

/**
 * A two-button "are you sure you want to leave?" modal. Footer buttons do not
 * close SgdsModal by themselves, so each one calls hide() before telling the
 * parent (same pattern as RelevantPersonRemoveModal).
 */
function ConfirmLeaveModal({
	open,
	title,
	description,
	cancelLabel,
	confirmLabel,
	onCancel,
	onConfirm,
}: {
	open: boolean;
	title: string;
	description: string;
	cancelLabel: string;
	confirmLabel: string;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	const modalRef = useRef<SgdsModalElement>(null);
	return (
		<SgdsModal
			ref={modalRef}
			open={open}
			size="md"
			onSgdsClose={() => onCancel()}
		>
			<h2 slot="title">{title}</h2>
			<span slot="description">{description}</span>
			<SgdsButton
				slot="footer"
				variant="outline"
				ariaLabel={cancelLabel}
				onClick={() => {
					modalRef.current?.hide();
					onCancel();
				}}
			>
				{cancelLabel}
			</SgdsButton>
			<SgdsButton
				slot="footer"
				variant="primary"
				ariaLabel={confirmLabel}
				onClick={() => {
					modalRef.current?.hide();
					onConfirm();
				}}
			>
				{confirmLabel}
			</SgdsButton>
		</SgdsModal>
	);
}

/**
 * "Go back to step 1?" — shown when the left panel's step 1 is selected on
 * steps 3 and 4. PLACEHOLDER — confirm against Figma: only the step 2 modal
 * (4071:25998) is designed; this is the same wording with step 1 swapped in.
 */
export function GoBackToStep1Modal(props: {
	open: boolean;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	return (
		<ConfirmLeaveModal
			{...props}
			title="Go back to step 1?"
			description="You are leaving Apply on iFAMS to check your answers in step 1, Check if it fits. Your answers are saved. When you are done, we bring you back to submit on iFAMS."
			cancelLabel="Cancel"
			confirmLabel="Go to step 1"
		/>
	);
}

/** A5 / Part 5 and the left panel: "Go back to step 2?" — shown before Edit takes the user to step 2. */
export function GoBackToStep2Modal(props: {
	open: boolean;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	return (
		<ConfirmLeaveModal
			{...props}
			title="Go back to step 2?"
			description="You are leaving Apply on iFAMS to change your answer in step 2, Prepare four things. Your answers are saved. When you save the change, we bring you back to submit on iFAMS."
			cancelLabel="Cancel"
			confirmLabel="Go to step 2"
		/>
	);
}

/** A6-v2: "Leave the iFAMS form?" — shown on "Back to the preview". */
export function LeaveIfamsModal(props: {
	open: boolean;
	onCancel: () => void;
	onConfirm: () => void;
}) {
	return (
		<ConfirmLeaveModal
			{...props}
			title="Leave the iFAMS form?"
			description="You are leaving the part where you submit on iFAMS. Your answers are saved. Change your answer in the preview. When you are done, we bring you back here to submit on iFAMS."
			cancelLabel="Stay on iFAMS"
			confirmLabel="Go back to the preview"
		/>
	);
}
