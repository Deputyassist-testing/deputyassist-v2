"use client";

import { useState } from "react";
import { useApply } from "../../lib/check-if-it-fits/apply-state";
import { useApplyValues } from "../../lib/check-if-it-fits/apply-values";
import {
	FIELD_KINDS,
	type FieldKind,
	validateField,
} from "../../lib/validation/field-kinds";
import { TextField } from "../form/fields";
import { ApplyEditDrawer } from "./apply-shell";
import { TileRadioGroup } from "./tile-options";
import {
	NATIONALITY_OPTIONS,
	SALUTATION_OPTIONS,
} from "./your-details-field-options";

type EditFieldConfig = {
	/** Drawer heading. */
	title: string;
	description?: string;
	/** Label on the input, or the question above the options. */
	label: string;
	kind: "text" | "choice";
	/** What the text box holds, so it is checked when they leave it. */
	fieldKind?: FieldKind;
	options?: string[];
	hint?: string;
	validate?: (value: string) => string | undefined;
};

const YES_NO = ["Yes", "No"];

// PLACEHOLDER — confirm against Figma: only the patient's NRIC drawer (frame
// 3512:71169) is designed. The other drawers reuse its pattern, and their
// titles and hints are inferred from the row labels.
const EDIT_FIELDS: Record<string, EditFieldConfig> = {
	"person-nric": {
		title: "The patient’s NRIC",
		description:
			"This is part 1 of the court’s form. Change it here and we update the form.",
		label: "The patient’s NRIC",
		kind: "text",
		fieldKind: "nric",
		hint: "For example, S1234567D. Check it against their NRIC card.",
		// An empty box gets the same message as a wrong NRIC, as before.
		validate: (value) =>
			validateField("nric", value) ??
			(value.trim() === "" ? FIELD_KINDS.nric.error : undefined),
	},
	"how-many": {
		title: "How many people are applying",
		label: "How many people are applying",
		kind: "choice",
		options: ["1 (only you)", "2 (you and another person)"],
	},
	"court-order": {
		title: "Court order already in place",
		label: "Is there already a court order in place for the patient?",
		kind: "choice",
		options: YES_NO,
	},
	"person-salutation": {
		title: "Salutation",
		label: "Salutation",
		kind: "choice",
		options: SALUTATION_OPTIONS.map((option) => option.label),
	},
	"person-name": {
		title: "The patient’s name",
		label: "Name",
		kind: "text",
		hint: "Copy this from their NRIC.",
		validate: (value) =>
			value.trim() === "" ? "Enter their full name." : undefined,
	},
	"person-dob": {
		title: "The patient’s date of birth",
		label: "Date of birth",
		kind: "text",
		hint: "For example, 2 August 1951.",
		validate: (value) =>
			value.trim() === "" ? "Enter their date of birth." : undefined,
	},
	"person-nationality": {
		title: "The patient’s nationality",
		label: "Nationality",
		kind: "choice",
		options: NATIONALITY_OPTIONS.map((option) => option.label),
	},
	"person-address": {
		title: "The patient’s home address",
		label: "Home address",
		kind: "text",
		hint: "Block, street, unit number and postal code.",
		validate: (value) =>
			value.trim() === "" ? "Enter their home address." : undefined,
	},
	"care-home": {
		title: "Nursing home or care home",
		label: "Do they live in a nursing home or care home?",
		kind: "choice",
		options: YES_NO,
	},
};

/**
 * Edit buttons for a "check what we filled in" card. Returns `openEdit(key)`
 * and the drawer element to render once on the page.
 */
export function useEditDrawer() {
	const { edits, setEdit } = useApply();
	const { part1Rows, part3Rows, personNric } = useApplyValues();
	const [openKey, setOpenKey] = useState<string | null>(null);
	const [draft, setDraft] = useState("");
	const [error, setError] = useState<string | undefined>();

	const currentValue = (key: string): string => {
		if (key === "person-nric") return personNric;
		const row = [...part1Rows, ...part3Rows].find((r) => r.editKey === key);
		return edits[key] ?? row?.value ?? "";
	};

	const openEdit = (key: string) => {
		setDraft(currentValue(key));
		setError(undefined);
		setOpenKey(key);
	};
	const close = () => setOpenKey(null);

	const config = openKey ? EDIT_FIELDS[openKey] : undefined;

	const save = () => {
		if (!openKey || !config) return;
		const value =
			openKey === "person-nric" ? draft.trim().toUpperCase() : draft;
		const message = config.validate?.(value);
		if (message) {
			setError(message);
			return;
		}
		setEdit(openKey, value);
		close();
	};

	const drawer = (
		<ApplyEditDrawer
			open={openKey !== null}
			title={config?.title ?? ""}
			description={config?.description}
			ariaLabel={config ? `Edit ${config.title}` : "Edit answer"}
			onClose={close}
			onSave={save}
		>
			{openKey && config ? (
				config.kind === "text" ? (
					<TextField
						label={config.label}
						name={`edit-${openKey}`}
						kind={config.fieldKind}
						value={draft}
						onChange={(value) => {
							setDraft(value);
							setError(undefined);
						}}
						hintText={error ? undefined : config.hint}
						invalid={Boolean(error)}
						invalidFeedback={error}
					/>
				) : (
					<TileRadioGroup
						name={`edit-${openKey}`}
						ariaLabel={config.label}
						value={draft}
						onChange={setDraft}
						options={(config.options ?? []).map((option) => ({
							value: option,
							label: option,
						}))}
					/>
				)
			) : null}
		</ApplyEditDrawer>
	);

	return { openEdit, drawer };
}
