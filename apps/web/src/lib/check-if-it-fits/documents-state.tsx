"use client";

import type { ReactNode } from "react";
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import type { SuccessorDocumentKey } from "./successor-deputies";

/**
 * Every uploadable document in the "Orders and documents" sub-flow (S09a-j),
 * other than the medical report (which has its own dedicated guide and is
 * tracked by useMedicalReportGuide instead — see markReportFiled there).
 *
 * "bank-statement-1"/"bank-statement-2" model the 2 bank accounts shown in
 * the Figma reference (S09b: "1 of 2 accounts added") — the real number of
 * accounts would come from the Orders sub-flow (out of scope here), so this
 * fixed-2 shape is a reasonable stand-in for this prototype.
 */
export type DocumentKey = FixedDocumentKey | SuccessorDocumentKey;

type FixedDocumentKey =
	| "nric"
	| "birth-certificate"
	| "other-deputy-birth-certificate"
	| "bank-statement-1"
	| "bank-statement-2"
	| "cpf-statement";

/**
 * One uploaded file. `url` is a browser blob URL for the file the user picked,
 * so the file name can open a preview. It lives here (not in the "Add a file"
 * card) so the preview still works after the card closes.
 *
 * `url` is never saved to sessionStorage: a blob URL dies on refresh. A file
 * with no `url` (restored after a refresh) is still listed by name and size,
 * but its name is not a link.
 */
export type DocumentFile = {
	id: string;
	name: string;
	sizeLabel: string;
	url?: string;
};

let fileIdCounter = 0;
/** A file id that is unique across every document and "Add a file" card. */
export function createDocumentFileId(): string {
	fileIdCounter += 1;
	return `file-${Date.now().toString(36)}-${fileIdCounter}`;
}

/**
 * Blob URLs for files added during this page load, by file id. Lives outside
 * React so a preview still works after the provider remounts (e.g. going to
 * /welcome and back, which sit outside the check-if-it-fits layout). It is
 * emptied by a refresh, as the blob URLs are.
 */
const previewUrls = new Map<string, string>();

/*
 * PROTOTYPE ONLY: the document list (names and sizes, not the file bytes) is
 * kept in sessionStorage so leaving and coming back, or a refresh, does not
 * wipe it. The real product stores the files themselves. Logged in
 * designer-to-dev-handoff.md.
 */
const STORAGE_KEY = "da-fe-figma:documents:v1";

type SavedDocuments = {
	documents: Record<string, { files: Omit<DocumentFile, "url">[] }>;
	hasContinuedDocuments: boolean;
	medicalReportCopyAdded: boolean;
};

function readSaved(): Partial<SavedDocuments> | null {
	try {
		const raw = window.sessionStorage.getItem(STORAGE_KEY);
		return raw ? (JSON.parse(raw) as Partial<SavedDocuments>) : null;
	} catch {
		return null;
	}
}

/** A document can hold more than one file (e.g. the front and back of an NRIC). */
export type DocumentFileState = {
	added: boolean;
	files: DocumentFile[];
};

const EMPTY_DOCUMENT: DocumentFileState = { added: false, files: [] };

type DocumentsContextValue = {
	documents: Record<DocumentKey, DocumentFileState>;
	/** Replaces the files held for this document with exactly these. */
	saveDocumentFiles: (key: DocumentKey, files: DocumentFile[]) => void;
	removeDocumentFile: (key: DocumentKey) => void;

	/** Which document's "Add a file" card is currently swapped into the Documents page, if any. */
	activeDocumentKey: DocumentKey | null;
	setActiveDocumentKey: (key: DocumentKey | null) => void;

	/** Whether the user has clicked "Continue" from the Documents overview at least once. */
	hasContinuedDocuments: boolean;
	markContinuedDocuments: () => void;

	/**
	 * Whether the user has added their own copy of the medical report via the
	 * "Add my copy" sub-flow (S09g-j). This does NOT file the report with the
	 * court — see useMedicalReportGuide().reportFiled for that.
	 */
	medicalReportCopyAdded: boolean;
	markMedicalReportCopyAdded: () => void;

	/**
	 * How many times the user has checked the report status from the
	 * "3 of 4 done" screen (S09e). Prototype only: the first check finds it
	 * not filed yet (S09d); the next one stands in for the time skip and finds
	 * it filed (S09f-2).
	 */
	reportStatusChecks: number;
	recordReportStatusCheck: () => void;
};

const DocumentsContext = createContext<DocumentsContextValue | undefined>(
	undefined,
);

/*
 * Successor deputy documents are not listed here, so they are not kept after a
 * refresh. The people in Relevant persons are not kept either, and each
 * document belongs to one of them.
 */
const DOCUMENT_KEYS: FixedDocumentKey[] = [
	"nric",
	"birth-certificate",
	"other-deputy-birth-certificate",
	"bank-statement-1",
	"bank-statement-2",
	"cpf-statement",
];

/** A document's files, or the empty state when nothing was added yet. */
export function documentFiles(
	documents: Record<DocumentKey, DocumentFileState>,
	key: DocumentKey,
): DocumentFileState {
	return documents[key] ?? EMPTY_DOCUMENT;
}

function emptyDocuments(): Record<DocumentKey, DocumentFileState> {
	return DOCUMENT_KEYS.reduce(
		(accumulator, key) => {
			accumulator[key] = EMPTY_DOCUMENT;
			return accumulator;
		},
		{} as Record<DocumentKey, DocumentFileState>,
	);
}

export function DocumentsProvider({ children }: { children: ReactNode }) {
	const [documents, setDocuments] =
		useState<Record<DocumentKey, DocumentFileState>>(emptyDocuments);
	const [hydrated, setHydrated] = useState(false);
	const [activeDocumentKey, setActiveDocumentKey] =
		useState<DocumentKey | null>(null);
	const [hasContinuedDocuments, setHasContinuedDocuments] = useState(false);
	const [medicalReportCopyAdded, setMedicalReportCopyAdded] = useState(false);
	const [reportStatusChecks, setReportStatusChecks] = useState(0);
	const recordReportStatusCheck = useCallback(
		() => setReportStatusChecks((count) => count + 1),
		[],
	);

	// Read after the first render so the server and browser markup match.
	useEffect(() => {
		const saved = readSaved();
		if (saved?.documents) {
			const restored = emptyDocuments();
			for (const key of DOCUMENT_KEYS) {
				const files = (saved.documents[key]?.files ?? []).map((file) => ({
					...file,
					url: previewUrls.get(file.id),
				}));
				if (files.length > 0) restored[key] = { added: true, files };
			}
			setDocuments(restored);
		}
		if (saved?.hasContinuedDocuments) setHasContinuedDocuments(true);
		if (saved?.medicalReportCopyAdded) setMedicalReportCopyAdded(true);
		setHydrated(true);
	}, []);

	// Save only after the saved copy has been read, or a refresh would wipe it.
	useEffect(() => {
		if (!hydrated) return;
		const toSave: SavedDocuments = {
			documents: Object.fromEntries(
				DOCUMENT_KEYS.map((key) => [
					key,
					{
						files: documents[key].files.map(({ id, name, sizeLabel }) => ({
							id,
							name,
							sizeLabel,
						})),
					},
				]),
			),
			hasContinuedDocuments,
			medicalReportCopyAdded,
		};
		try {
			window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
		} catch {
			// Storage can be blocked. The in-memory copy still works.
		}
	}, [hydrated, documents, hasContinuedDocuments, medicalReportCopyAdded]);

	const saveDocumentFiles = useCallback(
		(key: DocumentKey, files: DocumentFile[]) => {
			setDocuments((previous) => {
				// Free the preview URL of any file that is no longer kept.
				const keptIds = new Set(files.map((file) => file.id));
				for (const old of documentFiles(previous, key).files) {
					if (!keptIds.has(old.id)) {
						if (old.url) URL.revokeObjectURL(old.url);
						previewUrls.delete(old.id);
					}
				}
				for (const file of files) {
					if (file.url) previewUrls.set(file.id, file.url);
				}
				return {
					...previous,
					[key]: files.length > 0 ? { added: true, files } : EMPTY_DOCUMENT,
				};
			});
		},
		[],
	);

	const removeDocumentFile = useCallback((key: DocumentKey) => {
		setDocuments((previous) => {
			for (const old of documentFiles(previous, key).files) {
				if (old.url) URL.revokeObjectURL(old.url);
				previewUrls.delete(old.id);
			}
			return { ...previous, [key]: EMPTY_DOCUMENT };
		});
	}, []);

	const markContinuedDocuments = useCallback(
		() => setHasContinuedDocuments(true),
		[],
	);

	const markMedicalReportCopyAdded = useCallback(
		() => setMedicalReportCopyAdded(true),
		[],
	);

	const contextValue = useMemo<DocumentsContextValue>(
		() => ({
			documents,
			saveDocumentFiles,
			removeDocumentFile,
			activeDocumentKey,
			setActiveDocumentKey,
			hasContinuedDocuments,
			markContinuedDocuments,
			medicalReportCopyAdded,
			markMedicalReportCopyAdded,
			reportStatusChecks,
			recordReportStatusCheck,
		}),
		[
			documents,
			saveDocumentFiles,
			removeDocumentFile,
			activeDocumentKey,
			hasContinuedDocuments,
			markContinuedDocuments,
			medicalReportCopyAdded,
			markMedicalReportCopyAdded,
			reportStatusChecks,
			recordReportStatusCheck,
		],
	);

	return (
		<DocumentsContext.Provider value={contextValue}>
			{children}
		</DocumentsContext.Provider>
	);
}

export function useDocuments(): DocumentsContextValue {
	const contextValue = useContext(DocumentsContext);
	if (contextValue === undefined) {
		throw new Error("useDocuments must be used within a DocumentsProvider");
	}
	return contextValue;
}

/**
 * The 4 "primary" rows counted toward "N of 4 added" on the Documents
 * overview (S09a/S09b) — NRIC, birth certificate, bank statement (as one
 * row regardless of how many of its 2 accounts are added) and CPF
 * statement. The 2-deputies variant (S09a-2deputies) counts 5 instead by
 * also counting the other deputy's birth certificate.
 */
export function countDocumentsAdded(
	documents: Record<DocumentKey, DocumentFileState>,
	hasTwoDeputies: boolean,
	/**
	 * How many bank statement slots the picked orders need (0, 1 or 2, see
	 * bank-statements-needed.ts). With 0 the bank statement row is not counted.
	 */
	bankSlots: number,
	/** Rows for the successor deputies named in Relevant persons (P2-05). */
	successorKeys: SuccessorDocumentKey[] = [],
): { addedCount: number; totalCount: number; partiallyAdded: boolean } {
	const bankStatementAdded =
		bankSlots >= 2
			? documents["bank-statement-1"].added &&
				documents["bank-statement-2"].added
			: documents["bank-statement-1"].added;
	const bankStatementPartial =
		bankSlots >= 2 &&
		documents["bank-statement-1"].added !== documents["bank-statement-2"].added;

	const rows = [
		documents.nric.added,
		documents["birth-certificate"].added,
		...(hasTwoDeputies
			? [documents["other-deputy-birth-certificate"].added]
			: []),
		...successorKeys.map((key) => documentFiles(documents, key).added),
		...(bankSlots > 0 ? [bankStatementAdded] : []),
		documents["cpf-statement"].added,
	];

	return {
		addedCount: rows.filter(Boolean).length,
		totalCount: rows.length,
		partiallyAdded: bankStatementPartial,
	};
}

/**
 * The grey summary alert text (Figma S09a, S09b, S09e "Documents" row).
 * - "overview": "0 of 4 added. You can continue now. You do not need all 4
 *   to submit on iFAMS. You can send the rest to the court later." With a
 *   partly added bank statement: "2 of 4 added. 1 is partly added. …".
 * - "summary": the S09e / S09f "Documents" row, "2 of 4 added. 1 is partly
 *   added. You can add the rest later."
 * When everything is added the "do not need all" / "add the rest" parts
 * drop off (guess, logged in designer-to-dev-handoff.md).
 */
/** Figma S09a spells the document count out ("all four documents"). */
const COUNT_WORDS: Record<number, string> = {
	3: "three",
	4: "four",
	5: "five",
	6: "six",
	7: "seven",
	8: "eight",
	9: "nine",
};

export function documentsSummaryText(
	counts: { addedCount: number; totalCount: number; partiallyAdded: boolean },
	kind: "overview" | "summary",
): string {
	const { addedCount, totalCount, partiallyAdded } = counts;
	const allAdded = addedCount === totalCount;
	const parts = [
		allAdded
			? `All ${totalCount} added.`
			: `${addedCount} of ${totalCount} added.`,
	];
	if (partiallyAdded) parts.push("1 is partly added.");
	if (kind === "overview") {
		parts.push("You can continue now.");
		if (!allAdded) {
			parts.push(
				`You do not need all ${COUNT_WORDS[totalCount] ?? totalCount} documents to submit on iFAMS. You can send the rest to the court later.`,
			);
		}
	} else if (!allAdded) {
		parts.push("You can add the rest later.");
	}
	return parts.join(" ");
}
