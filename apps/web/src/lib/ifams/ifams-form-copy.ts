/**
 * The one stored copy of the form, and the rule for who wins when the same
 * answer is edited in two places (the chat and the iFAMS pane).
 *
 * Two layers live in sessionStorage:
 *   - "ifams-form-data": what the CHAT knows (written by the apply screens).
 *   - "ifams-draft":     what the iFAMS pages hold (written on every edit there).
 *   - "ifams-baseline":  what the iFAMS pages looked like right after they were
 *                        last filled from the chat answers. It lets us tell
 *                        "the chat changed this answer" from "the user changed
 *                        it on iFAMS".
 *
 * The rule (designer decision, Nov 2026): the iFAMS copy is the master. Before
 * iFAMS has opened there is no draft, so the chat answers seed the form. Once
 * it has opened, a later edit in the chat overwrites ONLY the matching iFAMS
 * field. Everything else the user changed on iFAMS stays.
 *
 * The final stored copy (this module's merged result) is what the PDF, the
 * preview and, in the real product, the back end use.
 *
 * Pure functions first (tested in ifams-form-copy.test.ts), browser storage
 * helpers after.
 */

export type SnapshotValue = string | boolean | string[];
export type PageSnapshot = Record<string, SnapshotValue>;
export type PageSnapshots = Record<string, PageSnapshot>;

export const IFAMS_DRAFT_KEY = "ifams-draft";
export const IFAMS_BASELINE_KEY = "ifams-baseline";

/** Id of the key inside a page snapshot that lists the buttons whose sections are open. */
export const REVEALED_KEY = "__revealedButtons";

/** The two tick boxes under "Declaration" on the iFAMS summary page (page 8). */
export const DECLARATION_IDS = [
	"declarationConfirm1",
	"declarationConfirm2",
] as const;

function sameValue(a: SnapshotValue | undefined, b: SnapshotValue | undefined) {
	if (Array.isArray(a) && Array.isArray(b)) {
		return a.length === b.length && a.every((item, i) => item === b[i]);
	}
	return a === b;
}

/**
 * Three-way merge of one iFAMS page.
 *  - `previous`: the page as last filled from the chat (undefined if never recorded).
 *  - `next`:     the page as filled from the chat now.
 *  - `draft`:    what is saved from the iFAMS pane.
 * Per field: chat changed it → the chat's new value; otherwise the iFAMS value;
 * a field only the chat had before and no longer has is dropped.
 */
export function mergeSnapshots(
	previous: PageSnapshot | undefined,
	next: PageSnapshot,
	draft: PageSnapshot,
): PageSnapshot {
	// Nothing recorded about the earlier fill: the iFAMS copy is the master.
	if (!previous) return { ...next, ...draft };

	const merged: PageSnapshot = {};
	const ids = new Set([
		...Object.keys(previous),
		...Object.keys(next),
		...Object.keys(draft),
	]);
	for (const id of ids) {
		if (id === REVEALED_KEY) {
			const open = new Set([
				...asList(draft[REVEALED_KEY]),
				...asList(next[REVEALED_KEY]),
			]);
			merged[REVEALED_KEY] = [...open];
			continue;
		}
		const inPrevious = id in previous;
		const inNext = id in next;
		const inDraft = id in draft;
		if (inNext && !sameValue(previous[id], next[id])) {
			merged[id] = next[id];
		} else if (inPrevious && !inNext) {
			// The chat took this field away (for example a bank account was removed).
		} else if (inDraft) {
			merged[id] = draft[id];
		} else if (inNext) {
			merged[id] = next[id];
		}
	}
	return merged;
}

function asList(value: SnapshotValue | undefined): string[] {
	return Array.isArray(value) ? value : [];
}

/**
 * The value the chat screens should show for one answer that lives in both
 * places. `baseline` is what iFAMS was filled with, `chat` is the chat's
 * answer now, `ifams` is what the iFAMS pane holds.
 * Chat changed it since → the chat's answer. Otherwise the iFAMS one.
 */
export function resolveFieldValue(
	baseline: string | undefined,
	chat: string,
	ifams: string | undefined,
): string {
	if (ifams === undefined || baseline === undefined) return chat;
	if (chat !== baseline) return chat;
	return ifams;
}

/**
 * Splits the "information in respect of your application" text back into
 * its answers: each block is "Question title\nAnswer", blocks are separated by
 * a blank line (see buildInformationText). Keyed by the question title.
 */
export function parseInformationText(text: string): Record<string, string> {
	const answers: Record<string, string> = {};
	for (const block of text.split(/\n\s*\n/)) {
		const [title, ...rest] = block.split("\n");
		const name = (title ?? "").trim();
		if (name) answers[name] = rest.join("\n").trim();
	}
	return answers;
}

/* ------------------------------------------------------------------ */
/* sessionStorage                                                      */
/* ------------------------------------------------------------------ */

const CHANGE_EVENT = "ifams-copy-changed";

function readPages(key: string): PageSnapshots | undefined {
	try {
		const raw = window.sessionStorage.getItem(key);
		if (!raw) return undefined;
		const parsed = JSON.parse(raw) as { pages?: PageSnapshots };
		return parsed.pages;
	} catch {
		return undefined;
	}
}

function writePages(key: string, pages: PageSnapshots) {
	try {
		window.sessionStorage.setItem(key, JSON.stringify({ pages }));
		window.dispatchEvent(new Event(CHANGE_EVENT));
	} catch {
		// Private mode or storage full: the pages then show the chat answers.
	}
}

/** What the iFAMS pages hold (every page that has been opened or edited). */
export function readDraftPages(): PageSnapshots | undefined {
	return readPages(IFAMS_DRAFT_KEY);
}

export function writeDraftPage(page: string, snapshot: PageSnapshot) {
	writePages(IFAMS_DRAFT_KEY, {
		...(readPages(IFAMS_DRAFT_KEY) ?? {}),
		[page]: snapshot,
	});
}

export function readBaselinePages(): PageSnapshots | undefined {
	return readPages(IFAMS_BASELINE_KEY);
}

export function writeBaselinePage(page: string, snapshot: PageSnapshot) {
	writePages(IFAMS_BASELINE_KEY, {
		...(readPages(IFAMS_BASELINE_KEY) ?? {}),
		[page]: snapshot,
	});
}

/**
 * Calls back whenever the stored copy changes: in this window (our own
 * writes) or in the other window of the same tab (the iFAMS iframe or the
 * chat), which the browser reports as a "storage" event.
 */
export function subscribeFormCopy(callback: () => void): () => void {
	const onStorage = (event: StorageEvent) => {
		if (
			event.key === null ||
			event.key === IFAMS_DRAFT_KEY ||
			event.key === IFAMS_BASELINE_KEY
		) {
			callback();
		}
	};
	window.addEventListener("storage", onStorage);
	window.addEventListener(CHANGE_EVENT, callback);
	return () => {
		window.removeEventListener("storage", onStorage);
		window.removeEventListener(CHANGE_EVENT, callback);
	};
}

/* ------------------------------------------------------------------ */
/* The declaration                                                      */
/* ------------------------------------------------------------------ */

/** True when both declaration boxes on iFAMS are ticked. */
export function readDeclarationConfirmed(
	pages: PageSnapshots | undefined = readDraftPages(),
): boolean {
	const page8 = pages?.page8;
	return DECLARATION_IDS.every((id) => page8?.[id] === true);
}

/**
 * The user confirmed (or un-confirmed) the declaration in the chat: tick (or
 * clear) both boxes in the stored copy. The iFAMS pane picks this up and shows
 * them ticked.
 */
export function setDeclarationConfirmed(confirmed: boolean) {
	const page8 = readDraftPages()?.page8 ?? {};
	const next: PageSnapshot = { ...page8 };
	for (const id of DECLARATION_IDS) next[id] = confirmed;
	writeDraftPage("page8", next);
}

/* ------------------------------------------------------------------ */
/* What the chat shows when the iFAMS pane changed an answer            */
/* ------------------------------------------------------------------ */

/** Ids of the iFAMS fields that map one-to-one to an answer shown in the chat preview. */
export const COPY_FIELDS = {
	applicantEmail: { page: "page4", id: "email" },
	applicantMobile: { page: "page4", id: "contact" },
	patientName: { page: "page5", id: "pName" },
	information: { page: "page3", id: "deputyShipInfo" },
} as const;

export type CopyFieldName = keyof typeof COPY_FIELDS;

export type CopyEdits = Partial<
	Record<CopyFieldName, { baseline: string | undefined; ifams: string }>
>;

function textOf(value: SnapshotValue | undefined): string | undefined {
	return typeof value === "string" ? value : undefined;
}

/** Reads, for each mapped field, what iFAMS holds now and what it was filled with. */
export function readCopyEdits(
	draft: PageSnapshots | undefined = readDraftPages(),
	baseline: PageSnapshots | undefined = readBaselinePages(),
): CopyEdits {
	const edits: CopyEdits = {};
	for (const [name, field] of Object.entries(COPY_FIELDS) as Array<
		[CopyFieldName, (typeof COPY_FIELDS)[CopyFieldName]]
	>) {
		const ifams = textOf(draft?.[field.page]?.[field.id]);
		if (ifams === undefined) continue;
		edits[name] = {
			baseline: textOf(baseline?.[field.page]?.[field.id]),
			ifams,
		};
	}
	return edits;
}

/** The value of one mapped field for the chat: see resolveFieldValue. */
export function resolvedCopyValue(
	edits: CopyEdits,
	name: CopyFieldName,
	chatValue: string,
): string {
	const edit = edits[name];
	return edit
		? resolveFieldValue(edit.baseline, chatValue, edit.ifams)
		: chatValue;
}

/**
 * The Part 5 answers as the chat preview should show them: the chat's own,
 * except the ones the user changed in the iFAMS "information" box.
 */
export function resolvedAnswers(
	edits: CopyEdits,
	questions: Array<{ id: string; title: string }>,
	chatAnswers: Record<string, string | undefined>,
	chatInformation: string,
): Record<string, string> {
	const result: Record<string, string> = {};
	for (const question of questions) {
		result[question.id] = chatAnswers[question.id] ?? "";
	}
	const edit = edits.information;
	if (!edit) return result;
	// Chat changed the box after iFAMS was filled: the chat wins (see resolveFieldValue).
	if (edit.baseline === undefined || chatInformation !== edit.baseline) {
		return result;
	}
	const parsed = parseInformationText(edit.ifams);
	for (const question of questions) {
		if (question.title in parsed) result[question.id] = parsed[question.title];
	}
	return result;
}
