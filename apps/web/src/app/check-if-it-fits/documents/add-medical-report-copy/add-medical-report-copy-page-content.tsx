"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, DragEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { cardSectionHeadingStyle } from "../../../../components/check-if-it-fits/document-row-card";
import { DocumentsShell } from "../../../../components/check-if-it-fits/documents-shell";
import {
	GuideBulletList,
	GuideParagraph,
} from "../../../../components/check-if-it-fits/guide-step-card";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { TileCheckboxGroup } from "../../../../components/check-if-it-fits/tile-options";
import { useDocuments } from "../../../../lib/check-if-it-fits/documents-state";
import {
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../../../lib/sgds/dynamic-components";

/*
 * S09g to S09j: add a copy of the medical report, from "Add my copy" on
 * S09d (Figma section "Documents and waiting", 3989:72868):
 * - S09g · Add the report: before adding (3989:73978)
 * - S09h · Adding the file (3989:74097)
 * - S09i · File added: check it (3989:74224)
 * - S09j · Error: file not added (3989:74359)
 *
 * One route with in-page states (same as S09c). Built like the S06f upload,
 * with these differences from Figma: added files get View / Replace /
 * Remove, and once a file is added the five "check your file" tiles show.
 *
 * A file starts adding as soon as it is picked or dropped. "Add report" is
 * never disabled. With no file it shows the "No file added" error.
 */

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
/** Prototype only: how long the simulated adding of one file takes. */
const ADD_FILE_MS = 1500;
/** Prototype only: how long "Add report" loads before moving on. */
const ADD_REPORT_MS = 900;

const CHECKLIST_OPTIONS = [
	{ value: "is-form-61", label: "It is Form 61" },
	{ value: "signed-and-dated", label: "The doctor signed and dated it" },
	{ value: "within-6-months", label: "It is dated within the last six months" },
	{
		value: "shows-name-and-nric",
		label: "It shows the patient’s full name and NRIC",
	},
	{
		value: "sworn-before-commissioner",
		label: "It is sworn before a Commissioner for Oaths",
	},
];

type UploadFile = {
	id: number;
	file: File;
	progress: number;
	status: "adding" | "added";
	url: string;
};

type UploadError =
	| { kind: "too-big"; fileName: string }
	| { kind: "wrong-type"; fileName: string }
	| { kind: "no-file" };

function formatMegabytes(bytes: number): string {
	const megabytes = bytes / (1024 * 1024);
	return `${megabytes < 0.1 ? 0.1 : Math.round(megabytes * 10) / 10} MB`;
}

function fileTypeLabel(name: string): string {
	const extension = name.slice(name.lastIndexOf(".") + 1).toUpperCase();
	return extension === "JPEG" ? "JPG" : extension;
}

function errorText(error: UploadError): string {
	switch (error.kind) {
		case "too-big":
			return `${error.fileName} is over 10 MB, so we cannot resize it. Use a smaller scan or photo.`;
		case "wrong-type":
			return "Choose a PDF, Word, JPG, or PNG file.";
		case "no-file":
			return "Add your medical report (Form 61) before you continue.";
	}
}

const smallTextStyle: CSSProperties = {
	fontSize: "14px",
	lineHeight: 1.5,
	color: "var(--sgds-color-subtle)",
	margin: 0,
	textAlign: "center",
};

const fileRowStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	gap: "16px",
	width: "100%",
	padding: "16px 20px 16px 16px",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-surface-default)",
};

const fileNameStyle: CSSProperties = {
	fontSize: "16px",
	lineHeight: 1.5,
	fontWeight: 600,
	color: "var(--sgds-heading-color-default, #2a2a2a)",
	margin: 0,
	overflow: "hidden",
	textOverflow: "ellipsis",
	whiteSpace: "nowrap",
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

function PaperclipTile() {
	return (
		<span
			aria-hidden="true"
			style={{
				display: "flex",
				padding: "10px",
				borderRadius: "8px",
				backgroundColor: "var(--sgds-primary-surface-muted)",
				color: "var(--sgds-primary-color-default)",
			}}
		>
			<SgdsIcon name="paperclip" size="md" />
		</span>
	);
}

export function AddMedicalReportCopyPageContent() {
	const router = useRouter();
	const { markMedicalReportCopyAdded } = useDocuments();
	const addInputRef = useRef<HTMLInputElement>(null);
	const replaceInputRef = useRef<HTMLInputElement>(null);
	const replaceId = useRef<number | null>(null);
	const errorRef = useRef<HTMLDivElement>(null);
	const nextId = useRef(1);
	const timers = useRef<number[]>([]);
	const [files, setFiles] = useState<UploadFile[]>([]);
	const [error, setError] = useState<UploadError | null>(null);
	const [dragOver, setDragOver] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [checked, setChecked] = useState<string[]>([]);
	const [announcement, setAnnouncement] = useState("");

	const filesRef = useRef(files);
	filesRef.current = files;
	useEffect(
		() => () => {
			for (const timer of timers.current) window.clearInterval(timer);
			for (const item of filesRef.current) URL.revokeObjectURL(item.url);
		},
		[],
	);

	// Focus moves to the error message when one appears.
	useEffect(() => {
		if (error) errorRef.current?.focus();
	}, [error]);

	const startAdding = (file: File, replacing: number | null) => {
		const id = nextId.current++;
		const url = URL.createObjectURL(file);
		setFiles((current) => {
			const fresh: UploadFile = {
				id,
				file,
				progress: 0,
				status: "adding",
				url,
			};
			if (replacing === null) return [...current, fresh];
			return current.map((item) => {
				if (item.id !== replacing) return item;
				URL.revokeObjectURL(item.url);
				return fresh;
			});
		});
		const startedAt = Date.now();
		const timer = window.setInterval(() => {
			const progress = Math.min(1, (Date.now() - startedAt) / ADD_FILE_MS);
			setFiles((current) =>
				current.map((item) =>
					item.id === id
						? { ...item, progress, status: progress >= 1 ? "added" : "adding" }
						: item,
				),
			);
			if (progress >= 1) {
				window.clearInterval(timer);
				setAnnouncement(`${file.name} added`);
			}
		}, 100);
		timers.current.push(timer);
	};

	const handleFiles = (fileList: FileList | null, replacing: number | null) => {
		if (!fileList || fileList.length === 0) return;
		let firstError: UploadError | null = null;
		for (const file of Array.from(fileList)) {
			const extension = file.name
				.slice(file.name.lastIndexOf("."))
				.toLowerCase();
			if (!ACCEPTED_EXTENSIONS.includes(extension)) {
				firstError ??= { kind: "wrong-type", fileName: file.name };
				continue;
			}
			if (file.size > MAX_FILE_SIZE_BYTES) {
				firstError ??= { kind: "too-big", fileName: file.name };
				continue;
			}
			startAdding(file, replacing);
			// A replace swaps one file only.
			replacing = null;
		}
		setError(firstError);
	};

	const removeFile = (id: number) => {
		setFiles((current) => {
			const removed = current.find((item) => item.id === id);
			if (removed) URL.revokeObjectURL(removed.url);
			return current.filter((item) => item.id !== id);
		});
	};

	const handleDrop = (event: DragEvent<HTMLDivElement>) => {
		event.preventDefault();
		setDragOver(false);
		if (isSubmitting) return;
		handleFiles(event.dataTransfer.files, null);
	};

	const handleCancel = () => {
		router.push("/check-if-it-fits/documents/medical-report-status");
	};

	const handleAddReport = () => {
		if (isSubmitting) return;
		const added = files.filter((item) => item.status === "added");
		if (added.length === 0) {
			// Files still adding: wait for them. Nothing added at all: say so.
			if (files.length > 0) return;
			setError({ kind: "no-file" });
			errorRef.current?.focus();
			return;
		}
		if (added.length < files.length) return;
		setError(null);
		setIsSubmitting(true);
		window.setTimeout(() => {
			markMedicalReportCopyAdded();
			router.push("/check-if-it-fits/documents/medical-report-status");
		}, ADD_REPORT_MS);
	};

	const anyAdding = files.some((item) => item.status === "adding");
	const allAdded = files.length > 0 && !anyAdding;
	const hasFiles = files.length > 0;

	const chatMessage =
		error && error.kind !== "no-file"
			? "That file could not be added. Try again with a smaller file."
			: allAdded
				? "Your files are added. Open them and tick each thing you can see."
				: anyAdding
					? "Adding your files. This takes a few seconds."
					: "Add your Form 61 here. Then we will check it together.";

	const dropZoneBorder = error
		? "2px dashed var(--sgds-form-danger-border-color-default, #ec6162)"
		: dragOver
			? "2px dashed var(--sgds-primary-color-default)"
			: "1px dashed var(--sgds-border-color-muted)";

	return (
		<DocumentsShell
			chatMessage={chatMessage}
			progressSectionLabel="GET THE MEDICAL REPORT"
			progressLabel="Medical report"
			progressValue={100}
			medicalReportStatus="you-are-here"
			ordersAndDocumentsStatus="done"
		>
			<section
				aria-labelledby="add-copy-title"
				aria-busy={isSubmitting}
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
						MEDICAL REPORT (FORM 61)
					</p>
					<h2
						id="add-copy-title"
						data-question-heading
						style={{
							fontSize: "20px",
							lineHeight: "30px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add the report you already have
					</h2>
					<GuideParagraph>
						{allAdded
							? "Your files are added. Now check them against these five things."
							: "We can only accept Form 61. Check the list, then add your file."}
					</GuideParagraph>
				</div>

				{/* "Make sure your report": same grey box as S06f. Shown until every
            file is added (S09g, S09h, S09j); hidden on S09i. */}
				{allAdded ? null : (
					<div
						style={{
							display: "flex",
							alignItems: "flex-start",
							gap: "12px",
							width: "100%",
							padding: "20px",
							border: "1px solid var(--sgds-neutral-border-color-muted)",
							borderRadius: "12px",
							backgroundColor: "var(--sgds-neutral-surface-muted)",
						}}
					>
						<span style={{ display: "flex", paddingTop: "2px", flexShrink: 0 }}>
							<InfoIcon />
						</span>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "8px" }}
						>
							<GuideParagraph strong>Make sure your report:</GuideParagraph>
							<GuideBulletList
								gap={4}
								items={[
									"Is Form 61 (Mental Capacity Assessment Report)",
									"Is signed and dated by the doctor",
									"Is dated within the last 6 months",
									"Shows the patient’s full name and NRIC",
									"Is sworn before a Commissioner for Oaths, if you file it yourself",
								]}
							/>
							<GuideParagraph>A doctor’s memo is not enough.</GuideParagraph>
							{/* PLACEHOLDER — confirm against Figma: the sample of Form 61
                  is not made yet, so this opens the blank Form 61 from the
                  Judiciary. */}
							<a
								href="https://www.judiciary.gov.sg/docs/default-source/family-docs/fjr-2024-appendices/form-061---affidavit-(doctors-affidavit)-v3.docx?sfvrsn=19b7dba0_3"
								target="_blank"
								className="da-no-external-icon"
								rel="noopener noreferrer"
								style={{
									fontSize: "16px",
									lineHeight: "24px",
									color: "var(--sgds-primary-color-default)",
									textDecoration: "none",
									alignSelf: "flex-start",
								}}
							>
								See an example of Form 61
								<span style={visuallyHidden}> (opens in a new tab)</span>
							</a>
						</div>
					</div>
				)}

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

				{hasFiles ? null : (
					<>
						{/* biome-ignore lint/a11y/noStaticElementInteractions: drop target only; "Choose files" is the accessible control */}
						<div
							role="presentation"
							onDragOver={(event) => {
								event.preventDefault();
								if (!isSubmitting) setDragOver(true);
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
									backgroundColor: "var(--sgds-surface-default)",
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
								{dragOver
									? "Drop the file here to add it"
									: "Drag your files here"}
							</p>
							<p style={smallTextStyle}>or</p>
							<SgdsButton
								variant="outline"
								ariaLabel="Choose files"
								disabled={isSubmitting}
								onClick={() => addInputRef.current?.click()}
							>
								Choose files
							</SgdsButton>
							<p style={smallTextStyle}>
								PDF, Word, JPG, or PNG · Up to 10 MB each
							</p>
						</div>

						<div
							style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}
						>
							<span
								style={{ color: "var(--sgds-color-subtle)", display: "flex" }}
							>
								<SgdsIcon name="info-circle" size="md" />
							</span>
							<p style={{ ...smallTextStyle, textAlign: "left" }}>
								{error?.kind === "too-big"
									? "To make it smaller, save it as a PDF or take the photo again with your phone camera."
									: "If the report has many pages, you can add more than one file, such as a photo of each page."}
							</p>
						</div>
					</>
				)}

				{files.map((item) =>
					item.status === "adding" ? (
						// Figma Documents Motion table: a new upload row fades in, 120ms.
						<div key={item.id} className="da-fade-120" style={fileRowStyle}>
							<PaperclipTile />
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "4px",
									flex: "1 0 0",
									minWidth: 0,
								}}
							>
								<p style={fileNameStyle}>{item.file.name}</p>
								<p style={{ ...smallTextStyle, textAlign: "left" }}>
									Adding your file… {Math.round(item.progress * 100)}% ·{" "}
									{formatMegabytes(item.file.size * item.progress)} of{" "}
									{formatMegabytes(item.file.size)}
								</p>
								<div
									role="progressbar"
									aria-label={`Adding ${item.file.name}`}
									aria-valuemin={0}
									aria-valuemax={100}
									aria-valuenow={Math.round(item.progress * 100)}
									style={{
										width: "100%",
										height: "4px",
										backgroundColor: "var(--sgds-primary-border-color-muted)",
									}}
								>
									<span
										style={{
											display: "block",
											height: "4px",
											width: `${item.progress * 100}%`,
											backgroundColor: "var(--sgds-primary-color-default)",
											transition: "width 100ms linear",
										}}
									/>
								</div>
							</div>
							<SgdsButton
								variant="ghost"
								size="xs"
								ariaLabel={`Cancel adding ${item.file.name}`}
								disabled={isSubmitting}
								onClick={() => removeFile(item.id)}
							>
								Cancel
							</SgdsButton>
						</div>
					) : (
						<div key={item.id} style={fileRowStyle}>
							<PaperclipTile />
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									flex: "1 0 0",
									minWidth: 0,
								}}
							>
								<p style={fileNameStyle}>{item.file.name}</p>
								<p
									style={{
										fontSize: "14px",
										lineHeight: "21px",
										color: "var(--sgds-color-default)",
										margin: 0,
									}}
								>
									{fileTypeLabel(item.file.name)} ·{" "}
									{formatMegabytes(item.file.size)} · Added just now
								</p>
							</div>
							<SgdsBadge variant="success" outlined>
								Added
							</SgdsBadge>
							<SgdsButton
								variant="ghost"
								size="xs"
								ariaLabel={`View ${item.file.name}`}
								disabled={isSubmitting}
								onClick={() =>
									window.open(item.url, "_blank", "noopener,noreferrer")
								}
							>
								View
							</SgdsButton>
							<SgdsButton
								variant="ghost"
								size="xs"
								ariaLabel={`Replace ${item.file.name}`}
								disabled={isSubmitting}
								onClick={() => {
									replaceId.current = item.id;
									replaceInputRef.current?.click();
								}}
							>
								Replace
							</SgdsButton>
							<SgdsButton
								variant="ghost"
								size="xs"
								ariaLabel={`Remove ${item.file.name}`}
								disabled={isSubmitting}
								onClick={() => removeFile(item.id)}
							>
								Remove
							</SgdsButton>
						</div>
					),
				)}

				{allAdded ? (
					<>
						<button
							type="button"
							disabled={isSubmitting}
							onClick={() => addInputRef.current?.click()}
							style={{
								alignSelf: "flex-start",
								padding: 0,
								border: 0,
								background: "none",
								fontSize: "16px",
								lineHeight: "24px",
								color: "var(--sgds-primary-color-default)",
								cursor: isSubmitting ? "default" : "pointer",
							}}
						>
							+ Add another file
						</button>

						<div
							style={{ display: "flex", flexDirection: "column", gap: "8px" }}
						>
							<h3 style={cardSectionHeadingStyle}>CHECK YOUR FILE</h3>
							<GuideParagraph>
								Open your files with View. Tick each one that is true.
							</GuideParagraph>
							<TileCheckboxGroup
								name="medicalReportChecklist"
								ariaLabel="Check your file"
								value={checked}
								onChange={setChecked}
								options={CHECKLIST_OPTIONS}
								required={false}
								controlPosition="end"
								labelWeight={600}
							/>
						</div>

						<div
							style={{ display: "flex", flexDirection: "column", gap: "4px" }}
						>
							<p
								style={{
									fontSize: "16px",
									lineHeight: "24px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								Something does not match?
							</p>
							<GuideParagraph>
								A doctor’s memo is not enough. Ask the doctor for a new Form 61.
							</GuideParagraph>
							<div>
								<SgdsButton
									variant="ghost"
									size="sm"
									ariaLabel="How to get a new medical report"
									onClick={() =>
										router.push(
											"/check-if-it-fits/medical-report-guide/get-the-report/step-1",
										)
									}
								>
									How to get a new medical report
								</SgdsButton>
							</div>
						</div>
					</>
				) : null}

				<span aria-live="polite" style={visuallyHidden}>
					{announcement}
				</span>

				<input
					ref={addInputRef}
					type="file"
					multiple
					accept={ACCEPTED_EXTENSIONS.join(",")}
					aria-label="Choose files"
					tabIndex={-1}
					style={visuallyHidden}
					onChange={(event) => {
						handleFiles(event.target.files, null);
						event.target.value = "";
					}}
				/>
				<input
					ref={replaceInputRef}
					type="file"
					accept={ACCEPTED_EXTENSIONS.join(",")}
					aria-label="Choose a file to replace"
					tabIndex={-1}
					style={visuallyHidden}
					onChange={(event) => {
						handleFiles(event.target.files, replaceId.current);
						replaceId.current = null;
						event.target.value = "";
					}}
				/>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Cancel"
						disabled={isSubmitting}
						onClick={handleCancel}
					>
						Cancel
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel={isSubmitting ? "Adding your report" : "Add report"}
						loading={isSubmitting}
						onClick={handleAddReport}
					>
						Add report
					</SgdsButton>
				</div>
			</section>
		</DocumentsShell>
	);
}
