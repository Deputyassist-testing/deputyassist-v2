"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties, DragEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import {
	GuideBulletList,
	GuideParagraph,
} from "../../../../components/check-if-it-fits/guide-step-card";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import {
	MEDICAL_REPORT_ROUTES,
	MedicalReportGuideShell,
} from "../../../../components/check-if-it-fits/medical-report-guide-shell";
import { useMedicalReportGuide } from "../../../../lib/check-if-it-fits/medical-report-guide-state";
import {
	SgdsAlert,
	SgdsBadge,
	SgdsButton,
	SgdsIcon,
} from "../../../../lib/sgds/dynamic-components";

/*
 * S06f · Upload medical report: add the report you already have
 * (Figma 3989:65022) and its states: Before adding a file (3989:65854),
 * Adding the file (3989:65969), Error · File too big (3989:66092),
 * Error · No file added (3989:66213), Loading · Adding the report
 * (3989:66331).
 *
 * - A file starts adding as soon as it is picked or dropped. One row per
 *   file: name, progress bar, "Adding your file… 50% · 1.2 of 2.4 MB",
 *   Cancel. Then it becomes the "Added" row (name links to a preview,
 *   "Added" badge, Remove). Screen readers hear "<name> added" once.
 * - PDF, Word, JPG, or PNG, up to 10 MB each. One report can be split
 *   across several files. "Add report" saves all added files.
 * - Errors show above the upload area with a red dashed border; focus
 *   moves to the message. "Add report" is never disabled: with no file it
 *   shows the "No file added" error.
 * - While adding the report: the button shows the SGDS loading state with
 *   the accessible name "Adding your report", Cancel is disabled and the
 *   file rows are locked.
 */

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_EXTENSIONS = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
/** Prototype only: how long the simulated upload of one file takes. */
const ADD_FILE_MS = 1500;
/** Prototype only: how long "Add report" loads before moving on. */
const ADD_REPORT_MS = 1200;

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

function errorText(error: UploadError): string {
	switch (error.kind) {
		case "too-big":
			return `${error.fileName} is too big. Each file must be 10 MB or less.`;
		case "wrong-type":
			return `${error.fileName} cannot be added. Use a PDF, Word, JPG, or PNG file.`;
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
	width: "100%",
	border: "1px solid var(--sgds-border-color-muted)",
	borderRadius: "12px",
	backgroundColor: "var(--sgds-surface-default)",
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

export function UploadPageContent() {
	const router = useRouter();
	const { markReportFiled, markGuideStarted, setPlanUserMessage } =
		useMedicalReportGuide();
	const inputRef = useRef<HTMLInputElement>(null);
	const errorRef = useRef<HTMLDivElement>(null);
	const nextId = useRef(1);
	const timers = useRef<number[]>([]);
	const [files, setFiles] = useState<UploadFile[]>([]);
	const [error, setError] = useState<UploadError | null>(null);
	const [dragOver, setDragOver] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [announcement, setAnnouncement] = useState("");

	// Clear timers and preview URLs when leaving the page.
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

	const startAdding = (file: File) => {
		const id = nextId.current++;
		const url = URL.createObjectURL(file);
		setFiles((current) => [
			...current,
			{ id, file, progress: 0, status: "adding", url },
		]);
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

	const handleFiles = (fileList: FileList | null) => {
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
			startAdding(file);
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
		handleFiles(event.dataTransfer.files);
	};

	const handleCancel = () => {
		setPlanUserMessage("Back to My plan");
		router.push(MEDICAL_REPORT_ROUTES.plan);
	};

	const handleAddReport = () => {
		if (isSubmitting) return;
		const added = files.filter((item) => item.status === "added");
		if (added.length === 0) {
			setError({ kind: "no-file" });
			// Re-focus even if the same error is already showing.
			errorRef.current?.focus();
			return;
		}
		setError(null);
		setIsSubmitting(true);
		window.setTimeout(() => {
			markGuideStarted();
			markReportFiled();
			setPlanUserMessage("Add report");
			// PLACEHOLDER — confirm against Figma: Figma says "Deputyship helper
			// confirms in the chat and moves on" but has no screen for it, so this
			// goes back to My plan, which shows the report as filed.
			router.push(MEDICAL_REPORT_ROUTES.plan);
		}, ADD_REPORT_MS);
	};

	const uploadAreaBorder = error
		? "2px dashed var(--sgds-form-danger-border-color-default, #ec6162)"
		: dragOver
			? // PLACEHOLDER — confirm against Figma: drag-over is not drawn; the
				// handoff suggests a purple dashed border on a subtle purple fill.
				"1px dashed var(--sgds-primary-color-default)"
			: "1px dashed var(--sgds-border-color-muted)";

	return (
		<MedicalReportGuideShell
			chatMessage="Add your Form 61 here. Then check it against the list below."
			userMessage="Upload medical report"
			progressLabel="Add the report"
			showBackToPlan
		>
			<section
				aria-labelledby="upload-title"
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
						id="upload-title"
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
						We only accept Form 61. Check the list below, then add your file. We
						resize files for iFAMS.
					</GuideParagraph>
				</div>

				{/* "Make sure your report": grey neutral alert container with the
            purple info icon (Figma: SGDS neutral fill and border, radius 12,
            padding 20, 12 icon gap); 16px text inside, 8px apart. Drawn
            with the alert's tokens rather than SgdsAlert, whose slot styles
            add space around list items and an icon to links. */}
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
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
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
						{/* PLACEHOLDER — confirm against Figma: the sample of Form 61 is
                not made yet, so this opens the blank Form 61 from the
                Judiciary. Plain link (no icon), as drawn. */}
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

				{/* Upload area (Figma "Upload area"): dashed border, radius 12,
            padding 28 / 24, 8 between items. Dropping files is a mouse
            shortcut; the keyboard path is the "Choose files" button. */}
				{/* biome-ignore lint/a11y/noStaticElementInteractions: drop target only; "Choose files" is the accessible control */}
				<div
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
						border: uploadAreaBorder,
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
						Drag your files here
					</p>
					<p style={smallTextStyle}>or</p>
					<SgdsButton
						variant="outline"
						ariaLabel="Choose files"
						disabled={isSubmitting}
						onClick={() => inputRef.current?.click()}
					>
						Choose files
					</SgdsButton>
					<p style={smallTextStyle}>
						{error
							? "PDF, Word, JPG, or PNG · Up to 10 MB each · We resize files for iFAMS"
							: "PDF, Word, JPG, or PNG · Up to 10 MB each"}
					</p>
					<input
						ref={inputRef}
						type="file"
						multiple
						accept={ACCEPTED_EXTENSIONS.join(",")}
						aria-label="Choose files"
						tabIndex={-1}
						style={visuallyHidden}
						onChange={(event) => {
							handleFiles(event.target.files);
							event.target.value = "";
						}}
					/>
				</div>

				{error?.kind === "too-big" ? (
					<div
						style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}
					>
						<span
							style={{ color: "var(--sgds-color-subtle)", display: "flex" }}
						>
							<SgdsIcon name="info-circle" size="md" />
						</span>
						<p style={{ ...smallTextStyle, textAlign: "left" }}>
							To make it smaller, save it as a PDF, or take the photo again with
							your phone camera.
						</p>
					</div>
				) : null}

				{files.map((item) =>
					item.status === "adding" ? (
						<div
							key={item.id}
							style={{
								...fileRowStyle,
								gap: "16px",
								padding: "16px 20px 16px 16px",
							}}
						>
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
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "4px",
									flex: "1 0 0",
									minWidth: 0,
								}}
							>
								<p
									style={{
										fontSize: "16px",
										lineHeight: 1.5,
										fontWeight: 600,
										color: "var(--sgds-heading-color-default, #2a2a2a)",
										margin: 0,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
									}}
								>
									{item.file.name}
								</p>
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
						<div
							key={item.id}
							style={{ ...fileRowStyle, gap: "12px", padding: "16px" }}
						>
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									flex: "1 0 0",
									minWidth: 0,
								}}
							>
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
									{item.file.name}
									<span style={visuallyHidden}>
										{" "}
										(opens a preview in a new tab)
									</span>
								</a>
								<p
									style={{
										fontSize: "14px",
										lineHeight: "21px",
										color: "var(--sgds-color-default)",
										margin: 0,
									}}
								>
									{formatMegabytes(item.file.size)} · Added just now
								</p>
							</div>
							<SgdsBadge variant="success" outlined>
								Added
							</SgdsBadge>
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

				<span aria-live="polite" style={visuallyHidden}>
					{announcement}
				</span>

				<SgdsAlert show variant="neutral" outlined title="Before you add">
					<InfoIcon slot="icon" />
					Check that every page is there and the text is clear. You can add more
					than 1 file, such as a photo of each page.
				</SgdsAlert>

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
		</MedicalReportGuideShell>
	);
}
