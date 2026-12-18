/**
 * iFAMS page 7 ("Supporting Documents"): the list of documents the court
 * needs, and the upload pop-up. Ported from the script inside the mock's
 * page7.html. Nothing is really uploaded: "upload" records the file name only.
 */

import type { IfamsFormData } from "./ifams-form-data";
import { type IfamsContext, readRememberedRelationship } from "./ifams-shared";

/** Certificates that prove the applicant's relationship to P, by the relationship code chosen on page 4. */
export const RELATIONSHIP_DOCS: Record<string, string[]> = {
	REL101: ["Patient's Marriage Certificate"],
	REL102: ["Patient's Marriage Certificate"],
	REL202: ["Patient's Birth Certificate"],
	REL201: ["Patient's Birth Certificate"],
	REL401: ["Applicant's Birth Certificate"],
	REL402: ["Applicant's Birth Certificate"],
	REL601: ["Patient's Birth Certificate", "Applicant's Birth Certificate"],
	REL602: ["Patient's Birth Certificate", "Applicant's Birth Certificate"],
	REL801: [
		"Patient's Birth Certificate",
		"Patient's Parent's Birth Certificate",
		"Applicant's Birth Certificate",
	],
	REL802: [
		"Patient's Birth Certificate",
		"Patient's Parent's Birth Certificate",
		"Applicant's Birth Certificate",
	],
	REL803: [
		"Patient's Birth Certificate",
		"Applicant's Birth Certificate",
		"Applicant's Parent's Birth Certificate",
	],
	REL804: [
		"Patient's Birth Certificate",
		"Applicant's Birth Certificate",
		"Applicant's Parent's Birth Certificate",
	],
	REL301: [
		"Patient's Birth Certificate",
		"Patient's Parent's Birth Certificate",
	],
	REL302: [
		"Patient's Birth Certificate",
		"Patient's Parent's Birth Certificate",
	],
	REL701: [
		"Applicant's Birth Certificate",
		"Applicant's Parent's Birth Certificate",
	],
	REL702: [
		"Applicant's Birth Certificate",
		"Applicant's Parent's Birth Certificate",
	],
};

const OTHER_DOCS =
	"All other documents which may be relevant to this application";

/** The list shown on page 7. Pure so it can be tested. */
export function requiredDocuments(
	relationshipCode: string | undefined,
	deceasedNames: string[],
): string[] {
	const docs: string[] = [];
	if (relationshipCode && RELATIONSHIP_DOCS[relationshipCode]) {
		docs.push(...RELATIONSHIP_DOCS[relationshipCode]);
	}
	for (const name of deceasedNames) docs.push(`${name}'s Death Certificate`);
	docs.push(OTHER_DOCS);
	return docs;
}

function formatSize(bytes: number): string {
	if (bytes < 1024) return `${bytes} b`;
	return `${Math.round(bytes / 1024)} kb`;
}

function readDeceasedNames(data: IfamsFormData | undefined): string[] {
	try {
		const raw = window.sessionStorage.getItem("ifams-deceased-names");
		if (raw) {
			const parsed: unknown = JSON.parse(raw);
			if (Array.isArray(parsed))
				return parsed.filter((n) => typeof n === "string");
		}
	} catch {
		// fall through to the answers
	}
	const rp = data?.relevantPersons;
	if (!rp) return [];
	const everyone = [
		rp.father,
		rp.mother,
		...rp.spouse,
		...rp.children,
		...rp.siblings,
		...rp.other,
	];
	return everyone.flatMap((row) =>
		row && row.reasonCode === "DIE" ? [row.name] : [],
	);
}

export function attachPage7(
	ctx: IfamsContext,
	data: IfamsFormData | undefined,
) {
	const { byId, on, undo } = ctx;
	const list = byId("requiredDocsList");
	if (!list) return;

	const relationship =
		readRememberedRelationship() || data?.applicant.relationshipCode;
	const docs = requiredDocuments(relationship, readDeceasedNames(data));
	const items = docs.map((text) => {
		const li = document.createElement("li");
		li.textContent = text;
		list.appendChild(li);
		return li;
	});
	undo(() => {
		for (const li of items) li.remove();
	});

	const backdrop = byId("fileUploadMdlBackdrop");
	const addButton = byId("addDocBtn");
	const typeSelect = byId<HTMLSelectElement>("fuFileType");
	const typeOthers = byId<HTMLInputElement>("fuFileTypeOthers");
	const fileInput = byId<HTMLInputElement>("fuFileInput");
	const saveButton = byId<HTMLButtonElement>("fuFileSveBtn");
	const docTb = byId("docTb");
	const noDoc = byId("nodocTr");
	const uploader = byId("fuUploader");
	const fileList = byId("fuFileList");
	const status = byId("fuUploadStatus");
	const totalSize = byId("fuTotalSize");
	const totalPercent = byId("fuTotalPercent");
	if (
		!backdrop ||
		!addButton ||
		!typeSelect ||
		!typeOthers ||
		!fileInput ||
		!saveButton ||
		!docTb ||
		!noDoc ||
		!uploader ||
		!fileList ||
		!status ||
		!totalSize ||
		!totalPercent
	) {
		return;
	}

	const renderFileList = () => {
		fileList.innerHTML = "";
		const files = fileInput.files;
		if (!files || files.length === 0) {
			const empty = document.createElement("li");
			empty.className = "fu-uploader__empty";
			empty.textContent = "Drag files here.";
			fileList.appendChild(empty);
			status.textContent = "";
			totalSize.textContent = "0 b";
			totalPercent.textContent = "0%";
			return;
		}
		let totalBytes = 0;
		for (const file of Array.from(files)) {
			totalBytes += file.size;
			const li = document.createElement("li");
			li.className = "fu-uploader__row";
			const name = document.createElement("span");
			name.className = "fu-uploader__name";
			name.textContent = file.name;
			const size = document.createElement("span");
			size.className = "fu-uploader__size";
			size.textContent = formatSize(file.size);
			const percent = document.createElement("span");
			percent.className = "fu-uploader__status";
			percent.textContent = "100%";
			li.append(name, size, percent);
			fileList.appendChild(li);
		}
		status.textContent = `Uploaded ${files.length}/${files.length} files`;
		totalSize.textContent = formatSize(totalBytes);
		totalPercent.textContent = "100%";
	};

	const refreshSaveEnabled = () => {
		saveButton.disabled = !(typeSelect.value && fileInput.files?.length);
	};

	const appendRow = (fileType: string, fileName: string) => {
		noDoc.hidden = true;
		const sn = docTb.querySelectorAll("tr[data-row]").length + 1;
		const tr = document.createElement("tr");
		tr.setAttribute("data-row", "1");
		const tdSn = document.createElement("td");
		tdSn.textContent = String(sn);
		const tdType = document.createElement("td");
		tdType.textContent = fileType;
		const tdFile = document.createElement("td");
		tdFile.textContent = fileName;
		const tdAction = document.createElement("td");
		const remove = document.createElement("button");
		remove.type = "button";
		remove.className = "btn btn-default btn-xs";
		remove.textContent = "Remove";
		on(remove, "click", () => {
			tr.remove();
			const rows = docTb.querySelectorAll("tr[data-row]");
			rows.forEach((row, index) => {
				const first = row.querySelector("td");
				if (first) first.textContent = String(index + 1);
			});
			if (!rows.length) noDoc.hidden = false;
		});
		tdAction.appendChild(remove);
		tr.append(tdSn, tdType, tdFile, tdAction);
		docTb.appendChild(tr);
		return tr;
	};

	on(uploader, "click", () => fileInput.click());
	on(fileInput, "change", () => {
		renderFileList();
		refreshSaveEnabled();
	});
	on(typeSelect, "change", refreshSaveEnabled);

	on(addButton, "click", () => {
		typeSelect.value = "";
		typeSelect.dispatchEvent(new Event("change"));
		typeOthers.value = "";
		typeOthers.hidden = true;
		fileInput.value = "";
		renderFileList();
		refreshSaveEnabled();
		backdrop.hidden = false;
	});
	backdrop.querySelectorAll("[data-mdl-close]").forEach((button) => {
		on(button, "click", () => {
			backdrop.hidden = true;
		});
	});

	on(saveButton, "click", () => {
		const fileType = typeSelect.options[typeSelect.selectedIndex]?.text ?? "";
		const fileName = Array.from(fileInput.files ?? [])
			.map((file) => file.name)
			.join(", ");
		appendRow(fileType, fileName);
		backdrop.hidden = true;
	});

	undo(() => {
		docTb.querySelectorAll("tr[data-row]").forEach((row) => {
			row.remove();
		});
		noDoc.hidden = false;
	});
	for (const doc of data?.supportingDocuments ?? []) {
		appendRow(doc.type, doc.fileName);
	}
}
