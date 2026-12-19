/**
 * Helpers shared by the iFAMS page behaviours: element lookup scoped to one
 * page, listeners that are removed together, field checks (NRIC, passport,
 * numbers) and the "Save As Draft" snapshots.
 */

import {
	mergeSnapshots,
	type PageSnapshot,
	type PageSnapshots,
	readBaselinePages,
	readDraftPages,
	writeBaselinePage,
	writeDraftPage,
} from "./ifams-form-copy";
import { isValidNricFin } from "../validation/nric";
import type { IfamsFormData } from "./ifams-form-data";
import type { IfamsPageId } from "./ifams-pages";

export type IfamsHooks = {
	/** Goes to another iFAMS page (or anywhere else). */
	navigate: (path: string) => void;
	/** "Cancel & Exit" was confirmed. */
	exit: () => void;
	/** Print mode: the fields cannot be edited. */
	readOnly?: boolean;
	/** Shown inside the Deputyship helper pane (?embedded=1): the page's own Submit does nothing. */
	embedded?: boolean;
};

export type { PageSnapshot } from "./ifams-form-copy";

export type IfamsContext = {
	root: HTMLElement;
	hooks: IfamsHooks;
	dataHash: string;
	byId: <T extends HTMLElement = HTMLElement>(id: string) => T | null;
	qa: <T extends Element = HTMLElement>(selector: string) => T[];
	on: (
		target: EventTarget,
		type: string,
		handler: (event: Event) => void,
	) => void;
	undo: (fn: () => void) => void;
	dispose: () => void;
	/** "Repeat Power" buttons by id: calling one builds its extra row. */
	repeatBuilders: Map<string, () => void>;
	applyFieldRule: (input: HTMLInputElement, label: string) => void;
	/** Saves this page's fields. Set once the draft snapshots are attached. */
	saveDraft?: () => void;
	readDraft: () => PageSnapshots | undefined;
	rememberRelationship: (code: string) => void;
	/** True while the answers from Deputyship helper are being filled in: checks stay quiet. */
	prefilling: boolean;
};

const RELATIONSHIP_KEY = "ifams-rel-patient";

/** A short fingerprint of the answers, so a saved draft is dropped when the answers change in the chat. */
export function hashOf(data: IfamsFormData | undefined): string {
	const text = JSON.stringify(data ?? {});
	let hash = 5381;
	for (let i = 0; i < text.length; i++) {
		hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
	}
	return String(hash);
}

export function readRememberedRelationship(): string | undefined {
	try {
		return window.sessionStorage.getItem(RELATIONSHIP_KEY) ?? undefined;
	} catch {
		return undefined;
	}
}

export function makeContext(
	root: HTMLElement,
	hooks: IfamsHooks,
	dataHash: string,
): IfamsContext {
	const abort = new AbortController();
	const undoers: Array<() => void> = [];

	const byId = <T extends HTMLElement = HTMLElement>(id: string) =>
		root.querySelector<T>(`#${CSS.escape(id)}`);
	const qa = <T extends Element = HTMLElement>(selector: string) =>
		Array.from(root.querySelectorAll<T>(selector));

	const ctx: IfamsContext = {
		root,
		hooks,
		dataHash,
		byId,
		qa,
		on: (target, type, handler) =>
			target.addEventListener(type, handler, { signal: abort.signal }),
		undo: (fn) => {
			undoers.push(fn);
		},
		dispose: () => {
			abort.abort();
			for (const fn of undoers.splice(0).reverse()) fn();
		},
		repeatBuilders: new Map(),
		prefilling: false,
		applyFieldRule: () => {},
		readDraft: readDraftPages,
		rememberRelationship: (code) => {
			try {
				window.sessionStorage.setItem(RELATIONSHIP_KEY, code);
			} catch {
				// ignore
			}
		},
	};
	ctx.applyFieldRule = (input, label) => applyFieldRule(ctx, input, label);
	return ctx;
}

/* ------------------------------------------------------------------ */
/* Field checks                                                         */
/* ------------------------------------------------------------------ */

const INVALID_HTML =
	'<span class="inline-error__icon">&#8854;</span> Invalid information / format.';

// The NRIC / FIN checksum lives in lib/validation/nric.ts (one copy for the
// whole prototype); re-exported here for the mock's own tests.
export { isValidNricFin };

export function isValidPassport(value: string): boolean {
	return /^[A-Z0-9]{6,9}$/.test(value.trim().toUpperCase());
}

function addInlineError(ctx: IfamsContext, after: Element): HTMLElement {
	const error = document.createElement("div");
	error.className = "inline-error";
	error.innerHTML = INVALID_HTML;
	error.hidden = true;
	after.insertAdjacentElement("afterend", error);
	ctx.undo(() => error.remove());
	return error;
}

function validateIdPair(ctx: IfamsContext, typeId: string, inputId: string) {
	const type = ctx.byId<HTMLSelectElement>(typeId);
	const input = ctx.byId<HTMLInputElement>(inputId);
	if (!type || !input) return;
	const error = addInlineError(ctx, input);
	const check = () => {
		if (ctx.prefilling) return;
		const value = input.value.trim();
		input.classList.remove("field-invalid");
		error.hidden = true;
		if (!value) return;
		let ok = true;
		if (type.value === "NRIC" || type.value === "FIN")
			ok = isValidNricFin(value);
		else if (type.value === "PASSPORT") ok = isValidPassport(value);
		if (!ok) {
			error.hidden = false;
			input.classList.add("field-invalid");
		}
	};
	ctx.on(input, "blur", check);
	ctx.on(type, "change", check);
}

const DIGITS_ONLY_LABELS = new Set(["Specified Sum", "Cost per Month"]);
const NUMBER_LABELS = new Set(["Maximum Expenditure Amount"]);
const PERCENT_LABELS = new Set(["Specified Percentage"]);

function applyFieldRule(
	ctx: IfamsContext,
	input: HTMLInputElement,
	label: string,
) {
	if (DIGITS_ONLY_LABELS.has(label)) {
		const error = addInlineError(ctx, input);
		ctx.on(input, "blur", () => {
			const value = input.value.trim();
			const ok = value === "" || /^\d+$/.test(value);
			input.classList.toggle("field-invalid", !ok);
			error.hidden = ok;
		});
	} else if (NUMBER_LABELS.has(label)) {
		ctx.on(input, "input", () => {
			input.value = input.value.replace(/[^\d]/g, "");
		});
	} else if (PERCENT_LABELS.has(label)) {
		ctx.on(input, "input", () => {
			const digits = input.value.replace(/[^\d]/g, "");
			input.value = digits + (input.value.includes("%") ? "%" : "");
		});
	}
}

export function attachFieldRules(ctx: IfamsContext) {
	validateIdPair(ctx, "aIdType2", "aId2");
	validateIdPair(ctx, "pIdType1", "pId1");
	ctx.qa("#followOrderDiv .form-group").forEach((group) => {
		const label = group.querySelector("label.control-label");
		const input = group.querySelector<HTMLInputElement>('input[type="text"]');
		if (!label || !input) return;
		applyFieldRule(
			ctx,
			input,
			(label.textContent ?? "").replace(/\*\s*$/, "").trim(),
		);
	});
}

/* ------------------------------------------------------------------ */
/* "Save As Draft" snapshots                                            */
/* ------------------------------------------------------------------ */

function capture(ctx: IfamsContext): PageSnapshot {
	const snapshot: PageSnapshot = {};
	const revealed: string[] = [];
	ctx.qa("#mainForm [data-reveal-target]").forEach((el) => {
		if (el.tagName !== "BUTTON" || !el.id) return;
		const target = ctx.byId((el.dataset.revealTarget ?? "").split(/\s+/)[0]);
		if (target && !target.hidden) revealed.push(el.id);
	});
	const retrieve = ctx.byId("reportRetrieveBtn");
	if (retrieve && (retrieve.textContent ?? "").trim() === "Change") {
		revealed.push("reportRetrieveBtn");
	}
	snapshot.__revealedButtons = revealed;
	ctx
		.qa<HTMLInputElement>(
			"#mainForm input[id], #mainForm select[id], #mainForm textarea[id]",
		)
		.forEach((el) => {
			snapshot[el.id] =
				el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
		});
	return snapshot;
}

function restore(ctx: IfamsContext, snapshot: PageSnapshot) {
	const entries = Object.entries(snapshot).filter(
		([id]) => id !== "__revealedButtons",
	);
	const built = new Set<string>();
	for (const [id] of entries) {
		const match = id.match(/^repeatVar\d+(.+)$/);
		if (!match || built.has(match[1])) continue;
		built.add(match[1]);
		ctx.repeatBuilders.get(`repeatBtn${match[1]}`)?.();
	}
	for (const [id, value] of entries) {
		const el = ctx.byId<HTMLInputElement>(id);
		if (!el) continue;
		if (el.type === "checkbox" || el.type === "radio") {
			el.checked = value === true;
		} else if (typeof value === "string") {
			el.value = value;
		}
	}
	const revealed = snapshot.__revealedButtons;
	if (Array.isArray(revealed)) {
		for (const id of revealed) {
			const button = ctx.byId(id);
			if (!button) continue;
			// Prefill may already have opened it: only click when it is still closed.
			if (id === "reportRetrieveBtn") {
				if ((button.textContent ?? "").trim() === "Retrieve") button.click();
				continue;
			}
			const target = ctx.byId(
				(button.dataset.revealTarget ?? "").split(/\s+/)[0],
			);
			if (target?.hidden) button.click();
		}
	}
	for (const [id] of entries) {
		ctx.byId(id)?.dispatchEvent(new Event("change", { bubbles: true }));
	}
}

export function attachDraftSnapshots(
	ctx: IfamsContext,
	page: IfamsPageId,
	data: IfamsFormData | undefined,
): () => void {
	void data;
	const readOnly = ctx.hooks.readOnly === true;

	// What the page looks like when filled from the chat answers right now.
	const fromChat = capture(ctx);
	const saved = readDraftPages()?.[page];
	const merged = saved
		? mergeSnapshots(readBaselinePages()?.[page], fromChat, saved)
		: undefined;
	if (merged) restore(ctx, merged);
	if (!readOnly) {
		writeBaselinePage(page, fromChat);
		if (merged) writeDraftPage(page, capture(ctx));
	}

	// Every edit on the page goes into the stored copy (not only "Save As Draft"),
	// so the chat, the preview and the PDF always see the latest answers.
	ctx.saveDraft = () => {
		if (readOnly) return;
		writeDraftPage(page, capture(ctx));
	};
	let timer: number | undefined;
	const schedule = () => {
		if (readOnly) return;
		window.clearTimeout(timer);
		timer = window.setTimeout(() => ctx.saveDraft?.(), 250);
	};
	ctx.on(ctx.root, "change", schedule);
	ctx.on(ctx.root, "input", schedule);
	ctx.on(ctx.root, "click", schedule);

	ctx.qa("[data-save-draft]").forEach((button) => {
		ctx.on(button, "click", () => {
			ctx.saveDraft?.();
			const toast = document.createElement("div");
			toast.className = "draft-toast";
			toast.textContent = "Draft saved successfully.";
			document.body.appendChild(toast);
			window.setTimeout(() => toast.remove(), 2500);
		});
	});
	return () => {
		// Leaving the page (Previous, Proceed, closing the pane) saves what is on it.
		window.clearTimeout(timer);
		if (timer !== undefined) ctx.saveDraft?.();
		ctx.saveDraft = undefined;
	};
}
