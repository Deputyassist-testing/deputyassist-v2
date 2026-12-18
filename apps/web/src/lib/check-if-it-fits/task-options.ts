import type { Task } from "./check-if-it-fits-state";

// S04-3 · What you need to do (Figma 3989:61127, updated 26 Nov). 11 options
// in this order; the first 5 show, the rest sit behind "Show six more". Each
// value is the option key from the Figma handoff panel "Handoff · S04-3 ·
// Options and suggested orders" (4306:36100), so S08b can link each answer
// to its order groups and suggested orders.
export const TASK_OPTIONS: ReadonlyArray<{ value: Task; label: string }> = [
	{
		value: "bank_bills",
		label: "Manage their bank accounts or pay their bills",
	},
	{ value: "cpf_gov", label: "Use their CPF or government benefits" },
	{
		value: "care",
		label: "Decide on their care, where they live, or their medical treatment",
	},
	{ value: "home", label: "Look after or rent out their home" },
	{ value: "insurance", label: "Claim or manage their insurance" },
	{
		value: "shares_car",
		label: "Sell their shares or motor vehicle, or close their credit card",
	},
	{ value: "debts", label: "Pay off their debts" },
	{ value: "work", label: "Handle their tax or work matters" },
	{ value: "overseas", label: "Take them overseas" },
	{ value: "court", label: "Deal with a court case for them" },
	{ value: "other", label: "Something not on this list" },
];

/** Options shown before "Show six more" is pressed. */
export const TASK_OPTIONS_SHOWN_FIRST = 5;

export const TASK_LABEL: Record<Task, string> = Object.fromEntries(
	TASK_OPTIONS.map((option) => [option.value, option.label]),
) as Record<Task, string>;
