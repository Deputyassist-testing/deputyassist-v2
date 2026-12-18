"use client";

import type { CSSProperties, DragEvent } from "react";
import { useEffect, useRef, useState } from "react";
import {
	createDocumentFileId,
	type DocumentFile,
} from "../../lib/check-if-it-fits/documents-state";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../lib/sgds/dynamic-components";
import { cardStyle } from "./check-if-it-fits-shell";
import type { AddFileCopy } from "./document-field-options";
import { InfoIcon } from "./info-icon";

/*
 * S09c · Add a file (Figma 3989:73023) and its states: Before adding a file
 * (3989:74619), Error · No file added (3989:74734), Error · File too big
 * (3989:74852), Loading · Saving the file (3989:74970).
 *
 * - Swaps in place inside the documents card ("Add file" / "Replace"). No
 *   new chat turn.
 * - A document can have more than one file (changed from Figma, which shows
 *   one — logged in designer-to-dev-handoff.md). Picking or dropping files
 *   adds each straight away as an "Added" row; each row has its own Remove.
 *   Opening this card on a document that already has files shows them, so
 *   the user can add more or remove some.
 * - Errors sit above the drop zone (icon + red text), the zone border turns
 *   red, and focus moves to the error. Same pattern as S06f.
 *   Only one size error: over 10 MB ("we cannot resize it"). Smaller files
 *   never show an error, as we resize them for iFAMS. Wrong type uses the
 *   same slot.
 * - "Save file" is never disabled. With no file it shows the error. While
 *   saving it shows the SGDS loading state; Cancel and Remove are disabled.
 *   Then S09b opens with the row set to Added.
 */

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
/** Prototype only: how long "Save file" loads. */
const SAVE_FILE_MS = 1200;

type AddFileError =
	| { kind: "no-file" }
	| { kind: "too-big"; fileName: string }
	| { kind: "wrong-type" };

function formatFileSizeLabel(bytes: number): string {
	const megabytes = bytes / (1024 * 1024);
	return `${megabytes < 0.1 ? 0.1 : Math.round(megabytes * 10) / 10} MB`;
}

const smallTextStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: 1.5,
	color: "var(--sgds-color-subtle)",
	margin: 0,
	textAlign: "center",
};

const visuallyHidden: CSSProperties = {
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

export function DocumentAddFileCard({
	copy,
	initialFiles = [],
	onCancel,
	onSaved,
}: {
	/** From getAddFileCopy() for the document being added. */
	copy: AddFileCopy;
	/** Files this document already holds (shown as added rows). */
	initialFiles?: DocumentFile[];
	onCancel: () => void;
	onSaved: (files: DocumentFile[]) => void;
}) {
	const { title, documentNoun } = copy;
	const inputRef = useRef<HTMLInputElement>(null);
	const errorRef = useRef<HTMLDivElement>(null);
	const saveTimer = useRef<number | null>(null);
	const [files, setFiles] = useState<DocumentFile[]>(initialFiles);
	// Ids of files added in this card (not saved yet), so Cancel can free them.
	const newIds = useRef(new Set<string>());
	const saved = useRef(false);
	const [error, setError] = useState<AddFileError | null>(null);
	const [dragOver, setDragOver] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [announcement, setAnnouncement] = useState("");

	const filesRef = useRef(files);
	filesRef.current = files;
	useEffect(
		() => () => {
			if (saveTimer.current) window.clearTimeout(saveTimer.current);
			// Leaving without saving: free the previews of files added here.
			if (!saved.current) {
				for (const item of filesRef.current) {
					if (item.url && newIds.current.has(item.id)) {
						URL.revokeObjectURL(item.url);
					}
				}
			}
		},
		[],
	);

	useEffect(() => {
		if (error) errorRef.current?.focus();
	}, [error]);

	const errorText = (current: AddFileError): string => {
		switch (current.kind) {
			case "no-file":
				return `Add ${documentNoun} before you save.`;
			case "too-big":
				return `${current.fileName} is over 10 MB, so we cannot resize it. Use a smaller scan or photo.`;
			case "wrong-type":
				return "Choose a PDF, Word, JPG, or PNG file.";
		}
	};

	const handleFiles = (fileList: FileList | null) => {
		if (!fileList || fileList.length === 0 || isSaving) return;
		const added: DocumentFile[] = [];
		let firstError: AddFileError | null = null;
		for (const picked of Array.from(fileList)) {
			const extension = picked.name
				.slice(picked.name.lastIndexOf("."))
				.toLowerCase();
			if (!ACCEPTED_EXTENSIONS.includes(extension)) {
				firstError ??= { kind: "wrong-type" };
				continue;
			}
			if (picked.size > MAX_FILE_SIZE_BYTES) {
				firstError ??= { kind: "too-big", fileName: picked.name };
				continue;
			}
			const id = createDocumentFileId();
			newIds.current.add(id);
			added.push({
				id,
				name: picked.name,
				sizeLabel: formatFileSizeLabel(picked.size),
				url: URL.createObjectURL(picked),
			});
		}
		setError(firstError);
		if (added.length > 0) {
			setFiles((current) => [...current, ...added]);
			setAnnouncement(
				added.length === 1
					? `${added[0].name} added`
					: `${added.length} files added`,
			);
		}
	};

	const handleDrop = (event: DragEvent<HTMLDivElement>) => {
		event.preventDefault();
		setDragOver(false);
		handleFiles(event.dataTransfer.files);
	};

	const removeFile = (target: DocumentFile) => {
		if (newIds.current.has(target.id)) {
			if (target.url) URL.revokeObjectURL(target.url);
			newIds.current.delete(target.id);
		}
		setFiles((current) => current.filter((item) => item.id !== target.id));
		setAnnouncement(`${target.name} removed`);
	};

	const handleSave = () => {
		if (isSaving) return;
		if (files.length === 0) {
			setError({ kind: "no-file" });
			errorRef.current?.focus();
			return;
		}
		setError(null);
		setIsSaving(true);
		saveTimer.current = window.setTimeout(() => {
			saved.current = true;
			onSaved(files);
		}, SAVE_FILE_MS);
	};

	const dropZoneBorder = error
		? "2px dashed var(--sgds-form-danger-border-color-default, #ec6162)"
		: dragOver
			? // Figma: "S09c · State · Dragging a file over" (4443:41063)
				"2px dashed var(--sgds-primary-color-default)"
			: "1px dashed var(--sgds-border-color-muted)";

	return (
		<section
			aria-labelledby="add-file-title"
			aria-busy={isSaving}
			// Figma Documents Motion table: swaps in place inside the card, 200ms fade.
			className="da-fade-200"
			style={cardStyle}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						lineHeight: "21px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					YOUR DOCUMENTS
				</p>
				<h2
					id="add-file-title"
					data-question-heading
					style={{
						fontSize: "20px",
						lineHeight: "30px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</h2>
				<p
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Use a scan or a clear photo. PDF, Word, JPG, or PNG, up to 10 MB each.
					If iFAMS needs a smaller file, we resize it for you.
				</p>
			</div>

			{error ? (
				<div
					ref={errorRef}
					tabIndex={-1}
					role="alert"
					style={{
						display: "flex",
						alignItems: "flex-start",
						gap: "8px",
						outline: "none",
						color: "var(--sgds-danger-color-default)",
					}}
				>
					<SgdsIcon
						name="exclamation-circle-fill"
						size="md"
						style={{ flexShrink: 0, marginTop: "2px" }}
					/>
					<p
						style={{
							fontSize: "16px",
							lineHeight: 1.5,
							fontWeight: 600,
							color: "var(--sgds-danger-color-default)",
							margin: 0,
						}}
					>
						{errorText(error)}
					</p>
				</div>
			) : null}

			{/* Drop zone: dropping is a mouse shortcut; "Choose files" is the
          keyboard path. */}
			{/* biome-ignore lint/a11y/noStaticElementInteractions: drop target only; "Choose files" is the accessible control */}
			<div
				role="presentation"
				onDragOver={(event) => {
					event.preventDefault();
					if (!isSaving) setDragOver(true);
				}}
				onDragLeave={() => setDragOver(false)}
				onDrop={handleDrop}
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					gap: "8px",
					width: "100%",
					padding: "28px 24px",
					border: dropZoneBorder,
					borderRadius: "12px",
					backgroundColor: dragOver
						? "var(--sgds-primary-surface-muted)"
						: undefined,
				}}
			>
				<span
					aria-hidden="true"
					style={{
						display: "flex",
						padding: "12px",
						borderRadius: "999px",
						color: error
							? "var(--sgds-danger-color-default)"
							: "var(--sgds-primary-color-default)",
					}}
				>
					<SgdsIcon name="upload" size="lg" />
				</span>
				<p
					style={{
						fontSize: "16px",
						lineHeight: 1.5,
						fontWeight: 600,
						color: "var(--sgds-heading-color-default, #2a2a2a)",
						margin: 0,
					}}
				>
					{dragOver ? "Drop the file here to add it" : "Drag your files here"}
				</p>
				<p style={smallTextStyle}>or</p>
				<SgdsButton
					variant="outline"
					ariaLabel="Choose files"
					disabled={isSaving}
					onClick={() => inputRef.current?.click()}
				>
					Choose files
				</SgdsButton>
				<p style={smallTextStyle}>PDF, Word, JPG, or PNG · Up to 10 MB each</p>
				<input
					ref={inputRef}
					type="file"
					accept={ACCEPTED_EXTENSIONS.join(",")}
					multiple
					aria-label="Choose files"
					tabIndex={-1}
					style={visuallyHidden}
					onChange={(event) => {
						handleFiles(event.target.files);
						event.target.value = "";
					}}
				/>
			</div>

			{files.map((item) => (
				// Figma Documents Motion table: a new upload row fades in, 120ms.
				<div
					key={item.id}
					className="da-fade-120"
					style={{
						display: "flex",
						alignItems: "center",
						gap: "12px",
						width: "100%",
						padding: "16px",
						border: "1px solid var(--sgds-border-color-muted)",
						borderRadius: "12px",
						backgroundColor: "var(--sgds-surface-default)",
					}}
				>
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							flex: "1 0 0",
							minWidth: 0,
						}}
					>
						{item.url ? (
							<a
								href={item.url}
								target="_blank"
								className="da-no-external-icon"
								rel="noopener noreferrer"
								style={{
									fontSize: "16px",
									lineHeight: "24px",
									color: "var(--sgds-primary-color-default)",
									textDecoration: "none",
									alignSelf: "flex-start",
									maxWidth: "100%",
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
								}}
							>
								{item.name}
								<span style={visuallyHidden}>
									{" "}
									(opens a preview in a new tab)
								</span>
							</a>
						) : (
							// Restored after a refresh: the file itself is not kept.
							<span
								style={{
									fontSize: "16px",
									lineHeight: "24px",
									maxWidth: "100%",
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
								}}
							>
								{item.name}
							</span>
						)}
						<p
							style={{
								fontSize: "14px",
								lineHeight: "21px",
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{item.sizeLabel}
							{newIds.current.has(item.id) ? " · Added just now" : ""}
						</p>
					</div>
					<SgdsBadge variant="success" outlined>
						Added
					</SgdsBadge>
					<SgdsButton
						variant="ghost"
						size="xs"
						ariaLabel={`Remove ${item.name}`}
						disabled={isSaving}
						onClick={() => removeFile(item)}
					>
						Remove
					</SgdsButton>
				</div>
			))}

			<span aria-live="polite" style={visuallyHidden}>
				{announcement}
			</span>

			<SgdsAlert show variant="neutral" outlined title="Before you save">
				<InfoIcon slot="icon" />
				Make sure all four corners of the document are visible and the text is
				readable.
			</SgdsAlert>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton
					variant="outline"
					ariaLabel="Cancel"
					disabled={isSaving}
					onClick={onCancel}
				>
					Cancel
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel={isSaving ? "Saving your file" : "Save file"}
					loading={isSaving}
					onClick={handleSave}
				>
					Save file
				</SgdsButton>
			</div>
		</section>
	);
}
