"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	ApplyShell,
	WorkingIndicator,
} from "../../../../components/check-if-it-fits/apply-shell";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { LeaveIfamsModal } from "../../../../components/check-if-it-fits/confirm-leave-modal";
import { IfamsPane } from "../../../../components/check-if-it-fits/ifams-pane";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { NumberedSteps } from "../../../../components/check-if-it-fits/numbered-steps";
import { QuestionErrorText } from "../../../../components/check-if-it-fits/question-error";
import { TileCheckbox } from "../../../../components/check-if-it-fits/tile-options";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import {
	readDeclarationConfirmed,
	setDeclarationConfirmed,
	subscribeFormCopy,
} from "../../../../lib/ifams/ifams-form-copy";
import { saveSubmission } from "../../../../lib/ifams/ifams-submission";
import { SgdsAlert, SgdsButton } from "../../../../lib/sgds/dynamic-components";

const SUMMARY_SRC = "/ifams/summary?embedded=1";
const SUBMITTED_SRC = "/ifams/submitted?embedded=1";

// How long the (mock) "sending your application" wait lasts. The real wait is
// the time the back end takes to fill in and submit the real iFAMS.
const SENDING_MILLISECONDS = 2000;

const CONFIRM_ERROR = "Tick the box to confirm the declaration.";

// PLACEHOLDER — confirm against Figma: Figma A6-v2 (3512:70489) has the user
// submit on iFAMS themselves. Decision D (designer, Nov 2026): the back end
// submits after the user confirms the declaration in the chat, so the three
// steps, the plain-words box, the tick box and the button below are reworded.
// The old Figma wording is listed in docs/specs/designer-to-dev-handoff.md
// ("Designer to update Figma").
const STEPS = [
	{
		title: "Check your answers.",
		body: "Scroll up on iFAMS to see all six parts. iFAMS uses the court’s formal wording. It means the same as what you picked here.",
	},
	{
		title: "Read the declaration and tick the box below.",
		body: "The declaration is in plain words here. The full wording is on iFAMS, under Declaration.",
	},
];

const STEP_3_TITLE = "Select “Submit my application” below.";
const STEP_3_BODY =
	"This sends your application to the court. You do not need to submit on iFAMS.";

const PLAIN_WORDS = [
	"Everything you told us is true.",
	"You will act in the patient’s interest, not your own.",
	"Giving false information is an offence.",
	"The full wording is on iFAMS, under Declaration.",
];

export function SubmitPageContent() {
	const router = useRouter();
	const [paneOpen, setPaneOpen] = useState(true);
	const [expanded, setExpanded] = useState(false);
	const [focusPane, setFocusPane] = useState(false);
	const [confirmed, setConfirmed] = useState(false);
	const [showError, setShowError] = useState(false);
	const [sending, setSending] = useState(false);
	const [leaveOpen, setLeaveOpen] = useState(false);
	const errorRef = useRef<HTMLDivElement>(null);

	// The chat box and the two iFAMS boxes are one fact in the stored copy.
	useEffect(() => {
		const read = () => setConfirmed(readDeclarationConfirmed());
		read();
		return subscribeFormCopy(read);
	}, []);

	useEffect(() => {
		if (!sending) return;
		const timer = window.setTimeout(
			() => router.push(APPLY_ROUTES.submitted),
			SENDING_MILLISECONDS,
		);
		return () => window.clearTimeout(timer);
	}, [sending, router]);

	useEffect(() => {
		if (showError) errorRef.current?.focus();
	}, [showError]);

	const closePane = useCallback(() => {
		setPaneOpen(false);
		setExpanded(false);
		setFocusPane(false);
	}, []);

	const openPane = () => {
		setPaneOpen(true);
		setFocusPane(true);
	};

	const handleConfirm = (value: boolean) => {
		setConfirmed(value);
		setDeclarationConfirmed(value);
		if (value) setShowError(false);
	};

	const handleSubmit = () => {
		if (!confirmed) {
			setShowError(true);
			return;
		}
		saveSubmission();
		setPaneOpen(true);
		setSending(true);
	};

	if (sending) {
		return (
			<ApplyShell
				step={4}
				progressLabel="STEP 4 OF 4 · SUBMIT ON IFAMS"
				headerStatus="Saved 2:39pm"
				hideSaveAndExit
				pane={
					<IfamsPane
						src={SUBMITTED_SRC}
						frameTitle="iFAMS: Application submitted"
						expanded={false}
						onToggleExpanded={() => undefined}
						onClose={() => undefined}
					/>
				}
			>
				<div style={{ paddingTop: "112px" }}>
					{/* PLACEHOLDER — confirm against Figma: Figma says "Checking iFAMS"; reworded because the back end submits (decision D). */}
					<WorkingIndicator label="Sending your application to iFAMS" />
				</div>
			</ApplyShell>
		);
	}

	return (
		<ApplyShell
			step={4}
			progressLabel="STEP 4 OF 4 · SUBMIT ON IFAMS"
			headerStatus="Saved 2:39pm"
			paneExpanded={expanded}
			chatMessage={
				paneOpen
					? "Your form is ready on iFAMS, on the right. We filled it in with your answers. Check it, then confirm the declaration here. We submit it for you."
					: "iFAMS is closed. Open it again to check your form. Your answers are still there. When you are ready, confirm the declaration here and we submit it for you."
			}
			pane={
				paneOpen ? (
					<IfamsPane
						src={SUMMARY_SRC}
						frameTitle="iFAMS: Summary and declaration"
						expanded={expanded}
						onToggleExpanded={() => setExpanded((value) => !value)}
						onClose={closePane}
						focusOnMount={focusPane}
					/>
				) : undefined
			}
		>
			<div style={cardStyle}>
				{showError ? (
					<div ref={errorRef} tabIndex={-1} style={{ outline: "none" }}>
						<SgdsAlert
							show
							variant="danger"
							outlined
							title="Confirm the declaration to submit"
						>
							Read the declaration, then tick the box. We cannot submit your
							application until you do.
						</SgdsAlert>
					</div>
				) : null}

				<h2
					style={{
						fontSize: "22px",
						lineHeight: "30px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					How to submit on iFAMS
				</h2>

				<NumberedSteps
					steps={[
						...STEPS,
						{
							title: STEP_3_TITLE,
							body: STEP_3_BODY,
						},
					]}
				/>

				<SgdsAlert
					show
					variant="neutral"
					outlined
					title="The declaration, in plain words"
				>
					<InfoIcon slot="icon" />
					{PLAIN_WORDS.map((line) => (
						<div key={line}>{line}</div>
					))}
				</SgdsAlert>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<TileCheckbox
						checked={confirmed}
						onChange={handleConfirm}
						hasError={showError && !confirmed}
						label="I have read the declaration. I confirm everything in it is true."
						ariaLabel="I have read the declaration. I confirm everything in it is true."
					/>
					{showError && !confirmed ? (
						<QuestionErrorText message={CONFIRM_ERROR} />
					) : null}
				</div>

				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					After you submit, you cannot change your answers.
				</SgdsAlert>

				<div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back to the preview"
						onClick={() => setLeaveOpen(true)}
					>
						Back to the preview
					</SgdsButton>
					{paneOpen ? null : (
						<SgdsButton
							variant="outline"
							ariaLabel="Open iFAMS"
							onClick={openPane}
						>
							Open iFAMS
						</SgdsButton>
					)}
					<SgdsButton
						variant="primary"
						ariaLabel="Submit my application"
						onClick={handleSubmit}
					>
						Submit my application
					</SgdsButton>
				</div>
			</div>
			<LeaveIfamsModal
				open={leaveOpen}
				onCancel={() => setLeaveOpen(false)}
				onConfirm={() => {
					setLeaveOpen(false);
					router.push(APPLY_ROUTES.preview);
				}}
			/>
		</ApplyShell>
	);
}
