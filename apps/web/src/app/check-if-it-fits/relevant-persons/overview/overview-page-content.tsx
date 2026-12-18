"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { CareHomeFormCard } from "../../../../components/check-if-it-fits/care-home-form-card";
import { cardStyle } from "../../../../components/check-if-it-fits/check-if-it-fits-shell";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { RelevantPersonFormCard } from "../../../../components/check-if-it-fits/relevant-person-form-card";
import { RelevantPersonOtherFamilyFormCard } from "../../../../components/check-if-it-fits/relevant-person-other-family-form-card";
import { RelevantPersonRemoveModal } from "../../../../components/check-if-it-fits/relevant-person-remove-modal";
import {
	ConsentTagBadge,
	RelevantPersonRow,
} from "../../../../components/check-if-it-fits/relevant-person-row";
import {
	CHILD_RELATIONSHIP_OPTIONS,
	type ConsentTag,
	consentTagForPerson,
	SIBLING_RELATIONSHIP_OPTIONS,
	successorDeputyBadgeLabel,
} from "../../../../components/check-if-it-fits/relevant-persons-field-options";
import { RelevantPersonsGuideShell } from "../../../../components/check-if-it-fits/relevant-persons-guide-shell";
import { useCheckIfItFits } from "../../../../lib/check-if-it-fits/check-if-it-fits-state";
import {
	emptyPerson,
	type RelevantPerson,
	useRelevantPersons,
} from "../../../../lib/check-if-it-fits/relevant-persons-state";
import { successorHoldersExcept } from "../../../../lib/check-if-it-fits/successor-deputies";
import { useYourDetails } from "../../../../lib/check-if-it-fits/your-details-state";
import {
	SgdsAccordion,
	SgdsAccordionItem,
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
} from "../../../../lib/sgds/dynamic-components";

type ActiveForm =
	| { kind: "father" }
	| { kind: "mother" }
	| { kind: "edit-spouse" }
	| { kind: "add-child" }
	| { kind: "edit-child"; id: string }
	| { kind: "add-sibling" }
	| { kind: "edit-sibling"; id: string }
	| { kind: "add-other-family" }
	| { kind: "edit-other-family"; id: string }
	| { kind: "care-home" }
	| null;

type PendingRemoval = {
	fullName: string;
	onConfirm: () => void;
} | null;

// Figma S07a-1 (3989:69060): all 5 tags, one plain line each.
const TAG_LEGEND: { tag: ConsentTag; description: string }[] = [
	{
		tag: "applicant",
		description: "This is you. You do not need to give consent.",
	},
	{
		tag: "consent-link",
		description:
			"The court will send them a link by email or SMS. They use it to give consent.",
	},
	{
		tag: "cannot-be-reached",
		description:
			"You cannot contact them. Tell the court why. The court decides what to do.",
	},
	{
		tag: "notice",
		description:
			"The court tells them about your application. They do not need to give consent.",
	},
	{
		tag: "not-needed",
		description:
			"The court does not need their consent. For example, they have passed away.",
	},
];

// Figma S07b-0 / S07g / S07e card descriptions.
const ADD_DESCRIPTION = "Enter their full name as it appears on their ID.";
/** One label on every add form (Jes, 16 Dec). The care home keeps its own. */
const ADD_LABEL = "Add person";
/** Figma S07b-0, S07g, S07h, S07i chat line. */
const addChatMessage = (who: string) =>
	`Add the details of the patient’s ${who}. You can skip the fields marked optional.`;
const EDIT_DESCRIPTION =
	"Change the details, then save. We update the court’s form for you.";

function hasPassedAway(person: RelevantPerson): boolean {
	return (
		person.alive === "no" ||
		(person.canGiveConsent === "no" &&
			person.cannotGiveConsentReason === "passed-away")
	);
}

/**
 * The new parent form (S07g, 24 Nov) has no "Are they alive?" question: a
 * parent who has passed away is "No, they cannot give consent" → "They have
 * passed away". Keep `alive` in step with that, because the iFAMS mapping
 * and the preview read it.
 */
function withAliveFromConsent(person: RelevantPerson): RelevantPerson {
	const passedAway =
		person.canGiveConsent === "no" &&
		person.cannotGiveConsentReason === "passed-away";
	return {
		...person,
		alive: passedAway ? "no" : "yes",
		successorDeputyOrder:
			person.canGiveConsent === "yes" && person.successorDeputy === "yes"
				? person.successorDeputyOrder
				: "",
	};
}

/** Row subtitle, e.g. "Son · From MyInfo · david.tan@example.com". */
function subtitleFor(person: RelevantPerson, label: string): string {
	const parts = [label];
	if (person.fromMyinfo) parts.push("From MyInfo");
	if (person.isApplicant) {
		parts.push("This is you");
	} else if (hasPassedAway(person)) {
		parts.push("Passed away");
	} else if (person.canGiveConsent === "yes") {
		const contact = person.email.trim() || person.mobile.trim();
		if (contact) parts.push(contact);
	} else if (consentTagForPerson(person) === "cannot-be-reached") {
		parts.push("No contact details");
	}
	return parts.filter(Boolean).join(" · ");
}

function tagFor(person: RelevantPerson): ConsentTag {
	if (person.isApplicant) return "applicant";
	if (hasPassedAway(person)) return "not-needed";
	return consentTagForPerson(person);
}

function Reply({ children }: { children: ReactNode }) {
	return <span style={{ display: "block" }}>{children}</span>;
}

export function OverviewPageContent() {
	const router = useRouter();
	const { person: theirDetails } = useYourDetails();
	const { relationship } = useCheckIfItFits();
	const {
		father,
		setFather,
		mother,
		setMother,
		spouse,
		setSpouse,
		children,
		addChild,
		updateChild,
		removeChild,
		siblings,
		addSibling,
		updateSibling,
		removeSibling,
		otherFamily,
		addOtherFamily,
		updateOtherFamily,
		removeOtherFamily,
		careHome,
		setCareHome,
	} = useRelevantPersons();

	const [activeForm, setActiveForm] = useState<ActiveForm>(null);
	// After an add/edit form closes, the list card fades back in (Figma
	// Family consent Motion table: card content swaps with a 200ms fade).
	const formWasOpen = useRef(false);
	if (activeForm) formWasOpen.current = true;
	const [draftPerson, setDraftPerson] = useState<RelevantPerson | null>(null);
	const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval>(null);

	const personFirstName =
		theirDetails.fullName.trim().split(/\s+/)[0] || "the patient";

	const closeForm = () => {
		setActiveForm(null);
		setDraftPerson(null);
	};

	// Builds on the latest draft, not the one on screen, so two quick answers
	// in a row (tick "I am not sure", then pick Yes) are both kept.
	const changeDraft = (shown: RelevantPerson, value: Partial<RelevantPerson>) =>
		setDraftPerson((latest) => ({ ...(latest ?? shown), ...value }));

	const openForm = (form: ActiveForm, person: RelevantPerson | undefined) => {
		setActiveForm(form);
		setDraftPerson(person ?? null);
	};

	const allRelevantPersons = [
		father,
		mother,
		spouse,
		...children,
		...siblings,
		...otherFamily,
	].filter((p): p is RelevantPerson => Boolean(p));

	const successorHolders = (id: string) =>
		successorHoldersExcept(allRelevantPersons, id);

	const cannotBeReachedPeople = allRelevantPersons.filter(
		(p) => tagFor(p) === "cannot-be-reached",
	);
	const hasCannotBeReached = cannotBeReachedPeople.length > 0;
	// Figma only shows the single-person case ("1 to follow up: <name> cannot
	// be reached."); the wording for 2 or more is a guess (in the handoff doc).
	const followUpText =
		cannotBeReachedPeople.length === 1
			? `Follow-up needed: ${cannotBeReachedPeople[0].fullName} cannot be reached.`
			: `Follow-up needed: ${cannotBeReachedPeople
					.map((p) => p.fullName)
					.join(", ")} cannot be reached.`;

	// The MyInfo alert is for the untouched default state only — both the
	// "cannot be reached" and "gets a consent link" Figma states hide it once
	// the user has added anyone beyond what MyInfo prefilled.
	const addedByHand = (person: RelevantPerson | undefined) =>
		Boolean(person) && !person?.fromMyinfo;
	const hasAddedBeyondDefaults =
		addedByHand(father) ||
		addedByHand(mother) ||
		addedByHand(spouse) ||
		children.some((person) => !person.fromMyinfo) ||
		siblings.some((person) => !person.fromMyinfo) ||
		otherFamily.length > 0;

	// What MyInfo prefilled depends on who the applicant is — see
	// myinfoPrefill() in relevant-persons-state.tsx.
	const prefilledSpouseAndChildren = relationship === "husband-or-wife";

	const handleContinue = () => {
		router.push("/check-if-it-fits/relevant-persons/check-and-confirm");
	};

	const removeModal = (
		<RelevantPersonRemoveModal
			open={pendingRemoval !== null}
			fullName={pendingRemoval?.fullName ?? ""}
			onCancel={() => setPendingRemoval(null)}
			onConfirm={() => {
				pendingRemoval?.onConfirm();
				setPendingRemoval(null);
				closeForm();
			}}
		/>
	);

	const askToRemove = (fullName: string, onConfirm: () => void) =>
		setPendingRemoval({ fullName: fullName || "this person", onConfirm });

	/** Figma S07e: "Edit Tan Mei Hua’s details. Change any detail that needs updating." */
	const editChatMessage = (person: RelevantPerson) =>
		`Edit ${person.fullName || "their"}’s details. Change any detail that needs updating.`;

	if (activeForm?.kind === "father" || activeForm?.kind === "mother") {
		const which = activeForm.kind;
		const saved = which === "father" ? father : mother;
		const isEdit = Boolean(saved);
		const person =
			draftPerson ??
			emptyPerson("parent", which === "father" ? "Father" : "Mother");
		const save = which === "father" ? setFather : setMother;
		return (
			<RelevantPersonsGuideShell
				chatMessage={isEdit ? editChatMessage(person) : addChatMessage(which)}
				progressLabel={isEdit ? "Edit details" : "Add a parent"}
			>
				<RelevantPersonFormCard
					title={
						isEdit
							? `Edit ${person.fullName || "this person"}'s details`
							: `Add their ${which}`
					}
					description={isEdit ? EDIT_DESCRIPTION : ADD_DESCRIPTION}
					person={person}
					onChange={(value) => changeDraft(person, value)}
					showSuccessorDeputy
					successorHolders={successorHolders(person.id)}
					submitLabel={isEdit ? "Save changes" : ADD_LABEL}
					submitIcon={isEdit ? undefined : "plus"}
					onCancel={closeForm}
					onSubmit={() => {
						save(withAliveFromConsent(person));
						closeForm();
					}}
					onRemove={
						isEdit
							? () => askToRemove(person.fullName, () => save(undefined))
							: undefined
					}
				/>
				{removeModal}
			</RelevantPersonsGuideShell>
		);
	}

	if (activeForm?.kind === "add-child" || activeForm?.kind === "edit-child") {
		const person = draftPerson ?? emptyPerson("child");
		const isEdit = activeForm.kind === "edit-child";
		return (
			<RelevantPersonsGuideShell
				chatMessage={isEdit ? editChatMessage(person) : addChatMessage("child")}
				progressLabel={isEdit ? "Edit details" : "Add a child"}
			>
				<RelevantPersonFormCard
					title={
						isEdit
							? `Edit ${person.fullName || "this person"}'s details`
							: "Add a child"
					}
					description={isEdit ? EDIT_DESCRIPTION : ADD_DESCRIPTION}
					person={person}
					onChange={(value) => changeDraft(person, value)}
					relationshipOptions={CHILD_RELATIONSHIP_OPTIONS}
					showSuccessorDeputy
					successorHolders={successorHolders(person.id)}
					submitLabel={isEdit ? "Save changes" : ADD_LABEL}
					submitIcon={isEdit ? undefined : "plus"}
					onCancel={closeForm}
					onSubmit={() => {
						const finished = withAliveFromConsent(person);
						if (isEdit) updateChild(person.id, finished);
						else addChild(finished);
						closeForm();
					}}
					onRemove={
						isEdit && !person.fromMyinfo
							? () => askToRemove(person.fullName, () => removeChild(person.id))
							: undefined
					}
				/>
				{removeModal}
			</RelevantPersonsGuideShell>
		);
	}

	if (
		activeForm?.kind === "add-sibling" ||
		activeForm?.kind === "edit-sibling"
	) {
		const person = draftPerson ?? emptyPerson("sibling");
		const isEdit = activeForm.kind === "edit-sibling";
		return (
			<RelevantPersonsGuideShell
				chatMessage={
					isEdit ? editChatMessage(person) : addChatMessage("sibling")
				}
				progressLabel={isEdit ? "Edit details" : "Add a sibling"}
			>
				<RelevantPersonFormCard
					title={
						isEdit
							? `Edit ${person.fullName || "this person"}'s details`
							: "Add a sibling"
					}
					description={isEdit ? EDIT_DESCRIPTION : ADD_DESCRIPTION}
					person={person}
					onChange={(value) => changeDraft(person, value)}
					relationshipOptions={SIBLING_RELATIONSHIP_OPTIONS}
					showSuccessorDeputy
					successorHolders={successorHolders(person.id)}
					submitLabel={isEdit ? "Save changes" : ADD_LABEL}
					submitIcon={isEdit ? undefined : "plus"}
					onCancel={closeForm}
					onSubmit={() => {
						const finished = withAliveFromConsent(person);
						if (isEdit) updateSibling(person.id, finished);
						else addSibling(finished);
						closeForm();
					}}
					onRemove={
						isEdit && !person.isApplicant
							? () =>
									askToRemove(person.fullName, () => removeSibling(person.id))
							: undefined
					}
				/>
				{removeModal}
			</RelevantPersonsGuideShell>
		);
	}

	if (
		activeForm?.kind === "add-other-family" ||
		activeForm?.kind === "edit-other-family"
	) {
		const person = draftPerson ?? emptyPerson("other-family");
		const isEdit = activeForm.kind === "edit-other-family";
		return (
			<RelevantPersonsGuideShell
				chatMessage={
					isEdit
						? editChatMessage(person)
						: "Add any other family involved in their care."
				}
				progressLabel={isEdit ? "Edit details" : "Add a person"}
			>
				<RelevantPersonOtherFamilyFormCard
					person={person}
					onChange={(value) => changeDraft(person, value)}
					onCancel={closeForm}
					onSubmit={() => {
						if (isEdit) updateOtherFamily(person.id, person);
						else addOtherFamily(person);
						closeForm();
					}}
					onRemove={
						isEdit
							? () =>
									askToRemove(person.fullName, () =>
										removeOtherFamily(person.id),
									)
							: undefined
					}
				/>
				{removeModal}
			</RelevantPersonsGuideShell>
		);
	}

	if (activeForm?.kind === "edit-spouse") {
		const person = draftPerson ?? spouse ?? emptyPerson("spouse", "Spouse");
		return (
			<RelevantPersonsGuideShell
				chatMessage={
					spouse ? editChatMessage(person) : addChatMessage("spouse")
				}
				progressLabel={spouse ? "Edit details" : "Add a spouse"}
			>
				<RelevantPersonFormCard
					title={
						spouse
							? `Edit ${person.fullName || "this person"}'s details`
							: "Add their spouse"
					}
					description={spouse ? EDIT_DESCRIPTION : ADD_DESCRIPTION}
					person={person}
					onChange={(value) => changeDraft(person, value)}
					showSuccessorDeputy
					successorHolders={successorHolders(person.id)}
					submitLabel={spouse ? "Save changes" : ADD_LABEL}
					submitIcon={spouse ? undefined : "plus"}
					onCancel={closeForm}
					onSubmit={() => {
						setSpouse(withAliveFromConsent(person));
						closeForm();
					}}
					onRemove={
						spouse && !spouse.fromMyinfo
							? () => askToRemove(person.fullName, () => setSpouse(undefined))
							: undefined
					}
				/>
				{removeModal}
			</RelevantPersonsGuideShell>
		);
	}

	if (activeForm?.kind === "care-home") {
		return (
			<RelevantPersonsGuideShell
				chatMessage="Add the home where the patient lives."
				progressLabel="Add a care home"
			>
				<CareHomeFormCard
					careHome={careHome}
					onChange={setCareHome}
					onCancel={closeForm}
					onSubmit={closeForm}
				/>
			</RelevantPersonsGuideShell>
		);
	}

	return (
		<RelevantPersonsGuideShell
			chatMessage={
				<>
					<Reply>
						Now add the relevant persons for{" "}
						{theirDetails.fullName || personFirstName}. The court will ask each
						of them to give consent. You do not need to contact them first. You
						may tell them about the application if you wish.
					</Reply>
					<span style={{ display: "block", marginTop: "32px" }}>
						There are two steps: add their family, then check and confirm.
					</span>
				</>
			}
			progressLabel="Relevant persons"
		>
			<div
				className={formWasOpen.current ? "da-fade-200" : undefined}
				style={cardStyle}
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<p
						style={{
							fontSize: "14px",
							fontWeight: 600,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						RELEVANT PERSONS · STEP 1 OF 2
					</p>
					<h2
						style={{
							fontSize: "22px",
							lineHeight: "28px",
							fontWeight: 600,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Who needs to give consent?
					</h2>
					<p
						style={{
							fontSize: "16px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Add the details you have. You do not need to upload documents.
					</p>
				</div>

				<SgdsAccordion density="compact" variant="border">
					<SgdsAccordionItem last-of-type="" ariaLabel="What do the tags mean?">
						<div slot="header">What do the tags mean?</div>
						<div
							slot="content"
							style={{ display: "flex", flexDirection: "column", gap: "12px" }}
						>
							{TAG_LEGEND.map((entry) => (
								<div
									key={entry.tag}
									style={{
										display: "flex",
										flexDirection: "column",
										alignItems: "flex-start",
										gap: "4px",
									}}
								>
									<ConsentTagBadge tag={entry.tag} />
									<p
										style={{
											fontSize: "14px",
											color: "var(--sgds-color-default)",
											margin: 0,
										}}
									>
										{entry.description}
									</p>
								</div>
							))}
						</div>
					</SgdsAccordionItem>
				</SgdsAccordion>

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					{hasCannotBeReached ? (
						<div
							role="status"
							style={{
								display: "flex",
								alignItems: "center",
								padding: "10px 16px",
								borderRadius: "12px",
								backgroundColor: "var(--sgds-primary-surface-muted)",
							}}
						>
							<p
								style={{
									fontSize: "16px",
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								{followUpText}
							</p>
						</div>
					) : null}

					{!hasAddedBeyondDefaults ? (
						<SgdsAlert
							show
							variant="neutral"
							outlined
							title="Check the details from MyInfo"
						>
							<InfoIcon slot="icon" />
							{prefilledSpouseAndChildren
								? "We added their spouse and children from MyInfo. MyInfo cannot tell us if someone has passed away. Check each person, and edit if anything is wrong."
								: "We added you from MyInfo. MyInfo does not have the rest of their family, so add each person below."}
						</SgdsAlert>
					) : null}

					<div
						style={{ display: "flex", flexDirection: "column", gap: "24px" }}
					>
						<GroupSection
							title="Their parents"
							hint="Singpass does not have their parents’ details. Add each parent, even if they have passed away."
						>
							{(["father", "mother"] as const).map((which) => {
								const person = which === "father" ? father : mother;
								const label = which === "father" ? "Father" : "Mother";
								if (!person) {
									return (
										<RelevantPersonRow
											key={which}
											fullName={label}
											subtitle="Not added yet"
											tag="none"
											notAddedYet
											onAddDetails={() => openForm({ kind: which }, undefined)}
										/>
									);
								}
								return (
									<RelevantPersonRow
										key={which}
										fullName={person.fullName || label}
										subtitle={
											person.fullName
												? subtitleFor(person, label)
												: subtitleFor(person, "").replace(/^ · /, "")
										}
										tag={tagFor(person)}
										successorLabel={successorDeputyBadgeLabel(
											person.successorDeputyOrder,
										)}
										onEdit={
											person.isApplicant
												? undefined
												: () => openForm({ kind: which }, person)
										}
									/>
								);
							})}
						</GroupSection>

						<GroupSection title="Their spouse">
							{spouse ? (
								<RelevantPersonRow
									fullName={spouse.fullName}
									subtitle={subtitleFor(spouse, spouse.relationshipLabel)}
									tag={tagFor(spouse)}
									successorLabel={successorDeputyBadgeLabel(
										spouse.successorDeputyOrder,
									)}
									onEdit={
										spouse.isApplicant
											? undefined
											: () => openForm({ kind: "edit-spouse" }, spouse)
									}
								/>
							) : (
								<RelevantPersonRow
									fullName="Spouse"
									subtitle="Not added yet"
									tag="none"
									notAddedYet
									onAddDetails={() =>
										openForm({ kind: "edit-spouse" }, undefined)
									}
								/>
							)}
						</GroupSection>

						<GroupSection
							title="Their children, 21 and over"
							action={
								<AddButton
									label="Add a child"
									onClick={() => openForm({ kind: "add-child" }, undefined)}
								/>
							}
						>
							{children.length === 0 ? (
								<EmptyStateRow label="No children added yet" />
							) : null}
							{children.map((child) => (
								<RelevantPersonRow
									key={child.id}
									fullName={child.fullName}
									subtitle={subtitleFor(child, child.relationshipLabel)}
									tag={tagFor(child)}
									successorLabel={successorDeputyBadgeLabel(
										child.successorDeputyOrder,
									)}
									onEdit={
										child.isApplicant
											? undefined
											: () =>
													openForm({ kind: "edit-child", id: child.id }, child)
									}
								/>
							))}
						</GroupSection>

						<GroupSection
							title="Their brothers and sisters"
							action={
								<AddButton
									label="Add a sibling"
									onClick={() => openForm({ kind: "add-sibling" }, undefined)}
								/>
							}
						>
							{siblings.length === 0 ? (
								<EmptyStateRow label="No brothers or sisters added yet" />
							) : (
								siblings.map((sibling) => (
									<RelevantPersonRow
										key={sibling.id}
										fullName={sibling.fullName}
										subtitle={subtitleFor(sibling, sibling.relationshipLabel)}
										tag={tagFor(sibling)}
										successorLabel={successorDeputyBadgeLabel(
											sibling.successorDeputyOrder,
										)}
										onEdit={
											sibling.isApplicant
												? undefined
												: () =>
														openForm(
															{ kind: "edit-sibling", id: sibling.id },
															sibling,
														)
										}
									/>
								))
							)}
						</GroupSection>

						<GroupSection
							title="Other family involved in their care (optional)"
							action={
								<AddButton
									label="Add a person"
									onClick={() =>
										openForm({ kind: "add-other-family" }, undefined)
									}
								/>
							}
						>
							{otherFamily.length === 0 ? (
								<EmptyStateRow label="For example, an uncle, aunt, nephew, or niece. The court sends them a notice." />
							) : (
								otherFamily.map((person) => (
									<RelevantPersonRow
										key={person.id}
										fullName={person.fullName}
										subtitle={person.relationshipLabel || "Other family"}
										tag="notice"
										onEdit={() =>
											openForm(
												{ kind: "edit-other-family", id: person.id },
												person,
											)
										}
									/>
								))
							)}
						</GroupSection>

						<GroupSection
							title="Nursing home or care home"
							action={
								<AddButton
									label="Add a care home"
									onClick={() => openForm({ kind: "care-home" }, undefined)}
								/>
							}
						>
							{careHome.hasCareHome === "yes" && careHome.name.trim() !== "" ? (
								<RelevantPersonRow
									fullName={careHome.name}
									subtitle="Where the patient lives · The court sends the home a notice"
									tag="notice"
									onEdit={() => openForm({ kind: "care-home" }, undefined)}
								/>
							) : (
								<EmptyStateRow label="Not added yet" />
							)}
						</GroupSection>
					</div>
				</div>

				<div style={{ display: "flex", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Back"
						onClick={() =>
							router.push("/check-if-it-fits/medical-report-guide/plan")
						}
					>
						Back
					</SgdsButton>
					<SgdsButton
						variant="primary"
						ariaLabel="Continue"
						onClick={handleContinue}
					>
						Continue
					</SgdsButton>
				</div>
			</div>

			{removeModal}
		</RelevantPersonsGuideShell>
	);
}

/** Ghost "Add a …" button on a group header (purple SGDS plus icon). */
function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
	return (
		<SgdsButton variant="ghost" size="sm" ariaLabel={label} onClick={onClick}>
			<SgdsIcon slot="leftIcon" name="plus" />
			{label}
		</SgdsButton>
	);
}

function GroupSection({
	title,
	hint,
	action,
	children,
}: {
	title: string;
	hint?: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px",
					minHeight: "40px",
				}}
			>
				<h3
					style={{
						fontSize: "16px",
						lineHeight: "24px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{title}
				</h3>
				{action}
			</div>
			{hint ? (
				<p
					style={{
						fontSize: "14px",
						lineHeight: "21px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{hint}
				</p>
			) : null}
			<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
				{children}
			</div>
		</div>
	);
}

/**
 * Figma S07a "Empty state": one line of text on a light grey panel, no
 * border, centred (e.g. "No brothers or sisters added yet").
 */
function EmptyStateRow({ label }: { label: string }) {
	return (
		<div
			style={{
				padding: "20px 16px",
				borderRadius: "12px",
				backgroundColor: "var(--sgds-neutral-surface-muted, #f6f6f8)",
			}}
		>
			<p
				style={{
					fontSize: "14px",
					lineHeight: "21px",
					color: "var(--sgds-color-default)",
					textAlign: "center",
					margin: 0,
				}}
			>
				{label}
			</p>
		</div>
	);
}
