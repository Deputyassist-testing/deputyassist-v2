/**
 * iFAMS page 6 ("Relevant Persons"): the add/edit pop-ups, the person tables,
 * the age worked out from a birth date and the four "I confirm…" boxes.
 * Ported from the script inside the mock's page6.html.
 *
 * The tables start filled with the people the user named in step 2 of
 * Deputyship helper (IfamsFormData.relevantPersons).
 */

import type { IfamsFormData, IfamsPersonRow } from "./ifams-form-data";
import { parseDate } from "./ifams-form-data";
import type { IfamsContext } from "./ifams-shared";

const CATEGORIES = [
	{ key: "spouse", tbody: "spouseTb", none: "nospouseTr" },
	{ key: "children", tbody: "childrenTb", none: "nochildrenTr" },
	{ key: "siblings", tbody: "siblingsTb", none: "nosiblingsTr" },
	{ key: "other", tbody: "otherTb", none: "nootherTr" },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]["key"];

type CapturedPerson = {
	personId: number;
	name: string;
	rel: string;
	dob: string;
	idType: string;
	idNo: string;
	contact: string;
	email: string;
	reEmail: string;
	reason: string;
	reasonCode: string;
	successorY: boolean;
	successorN: boolean;
};

type ParentSaved = {
	name: string;
	idType: string;
	idNo: string;
	dobDay: string;
	dobMonth: string;
	dobYear: string;
	reason: string;
	contact: string;
	email: string;
	reEmail: string;
	successorY: boolean;
	successorN: boolean;
};

const fire = (el: Element) => el.dispatchEvent(new Event("change"));

/** Age in whole years today, or "" when the date is incomplete or in the future. */
export function ageFromBirthDate(
	day: string,
	month: string,
	year: string,
	today: Date = new Date(),
): string {
	if (!day || !month || !year) return "";
	const birth = new Date(Number(year), Number(month) - 1, Number(day));
	let age = today.getFullYear() - birth.getFullYear();
	const beforeBirthday =
		today.getMonth() < birth.getMonth() ||
		(today.getMonth() === birth.getMonth() &&
			today.getDate() < birth.getDate());
	if (beforeBirthday) age--;
	return age >= 0 ? String(age) : "";
}

function escapeText(value: string): string {
	const div = document.createElement("div");
	div.textContent = value;
	return div.innerHTML;
}

export function attachPage6(
	ctx: IfamsContext,
	data: IfamsFormData | undefined,
) {
	const { byId, qa, on } = ctx;
	if (!byId("relevantDetailsDiv")) return;

	const categoryData: Record<CategoryKey, CapturedPerson[]> = {
		spouse: [],
		children: [],
		siblings: [],
		other: [],
	};
	let personIdCounter = 0;
	const parentSaved: Record<string, ParentSaved> = {};

	const input = (id: string) => byId<HTMLInputElement>(id);
	const select = (id: string) => byId<HTMLSelectElement>(id);

	function recalcAge(
		day: HTMLSelectElement,
		month: HTMLSelectElement,
		year: HTMLSelectElement,
		age: HTMLInputElement,
		hidden: HTMLInputElement | null,
	) {
		const value = ageFromBirthDate(day.value, month.value, year.value);
		age.value = value;
		if (hidden) {
			hidden.value = value ? `${year.value}-${month.value}-${day.value}` : "";
		}
	}

	function syncCategoryField(key: CategoryKey) {
		const field = input(`${key}PersonsJsonField`);
		if (field) field.value = JSON.stringify(categoryData[key]);
	}

	function renumber(tbody: HTMLElement) {
		const rows = tbody.querySelectorAll<HTMLElement>("tr[data-row]");
		rows.forEach((row, index) => {
			const first = row.querySelector("td");
			if (first) first.textContent = String(index + 1);
		});
		if (!rows.length) {
			const none = tbody.querySelector<HTMLElement>("tr:not([data-row])");
			if (none) none.hidden = false;
		}
	}

	function addPersonRow(
		tbodyId: string,
		noRecordId: string,
		row: {
			name: string;
			rel: string;
			dob: string;
			contact: string;
			reason: string;
			reasonCode: string;
		},
		personId: number,
	) {
		const tbody = byId(tbodyId);
		const noRecord = byId(noRecordId);
		if (!tbody || !noRecord) return;
		noRecord.hidden = true;
		const sn = tbody.querySelectorAll("tr[data-row]").length + 1;
		const tr = document.createElement("tr");
		tr.setAttribute("data-row", "1");
		tr.dataset.personId = String(personId);
		tr.dataset.name = row.name;
		tr.dataset.reasonCode = row.reasonCode;
		tr.innerHTML =
			`<td>${sn}</td>` +
			`<td>${escapeText(row.name)}</td>` +
			`<td>${escapeText(row.rel)}</td>` +
			`<td>${escapeText(row.dob)}</td>` +
			`<td>${escapeText(row.contact)}</td>` +
			`<td>${escapeText(row.reason)}</td>` +
			'<td><button type="button" class="btn btn-default btn-xs" data-remove-row>Remove</button></td>';
		tbody.appendChild(tr);
	}

	// Remove buttons (the rows are added later, so listen on the page).
	on(ctx.root, "click", (event) => {
		const target = event.target as Element | null;
		if (!target?.matches("[data-remove-row]")) return;
		const tbody = target.closest("tbody");
		const tr = target.closest("tr");
		if (!tbody || !tr) return;
		const category = CATEGORIES.find((c) => c.tbody === tbody.id);
		if (category) {
			const personId = (tr as HTMLElement).dataset.personId;
			categoryData[category.key] = categoryData[category.key].filter(
				(person) => String(person.personId) !== personId,
			);
			syncCategoryField(category.key);
		}
		tr.remove();
		renumber(tbody);
	});

	function resetCategoryForm(key: CategoryKey) {
		[
			"NameMdl",
			"IdNoMdl",
			"AgeMdl",
			"RelPatientOthersMdl",
			"ContactMdl",
			"EmailMdl",
			"ReEmailMdl",
			"BirthDateMdl",
		].forEach((suffix) => {
			const el = input(key + suffix);
			if (el) el.value = "";
		});
		[
			"IdTypeMdl",
			"BirthDateMdlDay",
			"BirthDateMdlMonth",
			"BirthDateMdlYear",
			"RelPatientMdl",
			"ReasonMdl",
		].forEach((suffix) => {
			const el = select(key + suffix);
			if (el) {
				el.value = "";
				fire(el);
			}
		});
		const others = byId(`${key}RelPatientOthersDiv`);
		if (others) others.hidden = true;
		const yes = input(`${key}IsAppointSuccessorY`);
		const no = input(`${key}IsAppointSuccessorN`);
		if (yes) yes.checked = false;
		if (no) no.checked = false;
		const sub = byId(`${key}AppointSuccessorDiv`);
		if (sub) sub.hidden = true;
	}

	function wireCategoryModal(
		key: CategoryKey,
		tbodyId: string,
		noRecordId: string,
	) {
		const backdrop = byId(`${key}MdlBackdrop`);
		const addButton = ctx.root.querySelector<HTMLElement>(
			`[data-add-person="${key}"]`,
		);
		const saveButton = byId(`${key}MdlBut`);
		const relSelect = select(`${key}RelPatientMdl`);
		const relOthersDiv = byId(`${key}RelPatientOthersDiv`);
		const relOthersInput = input(`${key}RelPatientOthersMdl`);
		const successorY = input(`${key}IsAppointSuccessorY`);
		const successorN = input(`${key}IsAppointSuccessorN`);
		const successorSub = byId(`${key}AppointSuccessorDiv`);
		const day = select(`${key}BirthDateMdlDay`);
		const month = select(`${key}BirthDateMdlMonth`);
		const year = select(`${key}BirthDateMdlYear`);
		const dobHidden = input(`${key}BirthDateMdl`);
		const age = input(`${key}AgeMdl`);
		const name = input(`${key}NameMdl`);
		const contact = input(`${key}ContactMdl`);
		const reason = select(`${key}ReasonMdl`);
		const idType = select(`${key}IdTypeMdl`);
		const idNo = input(`${key}IdNoMdl`);
		const email = input(`${key}EmailMdl`);
		const reEmail = input(`${key}ReEmailMdl`);
		if (
			!backdrop ||
			!addButton ||
			!saveButton ||
			!relSelect ||
			!relOthersDiv ||
			!relOthersInput ||
			!successorY ||
			!successorN ||
			!successorSub ||
			!day ||
			!month ||
			!year ||
			!age ||
			!name ||
			!contact ||
			!reason ||
			!idType ||
			!idNo ||
			!email ||
			!reEmail
		) {
			return;
		}

		on(relSelect, "change", () => {
			relOthersDiv.hidden = relSelect.value !== "OTH";
		});
		for (const radio of [successorY, successorN]) {
			on(radio, "change", () => {
				successorSub.hidden = !successorY.checked;
			});
		}
		for (const dropdown of [day, month, year]) {
			on(dropdown, "change", () => recalcAge(day, month, year, age, dobHidden));
		}
		on(addButton, "click", () => {
			resetCategoryForm(key);
			backdrop.hidden = false;
		});
		backdrop.querySelectorAll("[data-mdl-close]").forEach((button) => {
			on(button, "click", () => {
				backdrop.hidden = true;
			});
		});

		on(saveButton, "click", () => {
			const personName = name.value.trim();
			if (!personName) {
				window.alert("Please enter a name.");
				return;
			}
			const dob =
				day.value && month.value && year.value
					? `${day.value}/${month.value}/${year.value}`
					: "";
			const relText =
				relSelect.value === "OTH"
					? relOthersInput.value.trim() || "Others"
					: relSelect.value
						? (relSelect.options[relSelect.selectedIndex].text ?? "")
						: "";
			const reasonText = reason.value
				? (reason.options[reason.selectedIndex].text ?? "")
				: "";
			const personId = ++personIdCounter;
			addPersonRow(
				tbodyId,
				noRecordId,
				{
					name: personName,
					rel: relText,
					dob,
					contact: contact.value.trim(),
					reason: reasonText,
					reasonCode: reason.value,
				},
				personId,
			);
			categoryData[key].push({
				personId,
				name: personName,
				rel: relText,
				dob,
				idType: idType.value,
				idNo: idNo.value.trim(),
				contact: contact.value.trim(),
				email: email.value.trim(),
				reEmail: reEmail.value.trim(),
				reason: reasonText,
				reasonCode: reason.value,
				successorY: successorY.checked,
				successorN: successorN.checked,
			});
			syncCategoryField(key);
			backdrop.hidden = true;
		});
	}

	for (const category of CATEGORIES) {
		wireCategoryModal(category.key, category.tbody, category.none);
	}

	// Parents: two fixed rows (774 father, 775 mother) edited in place.
	const parentBackdrop = byId("parentMdlBackdrop");
	const dayP = select("editBirthDateDay");
	const monthP = select("editBirthDateMonth");
	const yearP = select("editBirthDateYear");
	const ageP = input("editAge");
	const dobHiddenP = input("editBirthDate");
	const successorYP = input("isAppointSuccessorY");
	const successorNP = input("isAppointSuccessorN");
	const successorSubP = byId("appointSuccessorDiv");
	const parentsField = input("parentsPersonsJsonField");
	if (
		parentBackdrop &&
		dayP &&
		monthP &&
		yearP &&
		ageP &&
		successorYP &&
		successorNP &&
		successorSubP
	) {
		for (const dropdown of [dayP, monthP, yearP]) {
			on(dropdown, "change", () =>
				recalcAge(dayP, monthP, yearP, ageP, dobHiddenP),
			);
		}
		for (const radio of [successorYP, successorNP]) {
			on(radio, "change", () => {
				successorSubP.hidden = !successorYP.checked;
			});
		}
		parentBackdrop.querySelectorAll("[data-mdl-close]").forEach((button) => {
			on(button, "click", () => {
				parentBackdrop.hidden = true;
			});
		});

		const resetParentForm = () => {
			[
				"editName",
				"editIdNo",
				"editAge",
				"editContact",
				"editEmail",
				"reEditEmail",
			].forEach((id) => {
				const el = input(id);
				if (el) el.value = "";
			});
			[
				"editIdType",
				"editBirthDateDay",
				"editBirthDateMonth",
				"editBirthDateYear",
				"editReason",
			].forEach((id) => {
				const el = select(id);
				if (el) {
					el.value = "";
					fire(el);
				}
			});
			if (dobHiddenP) dobHiddenP.value = "";
			successorYP.checked = false;
			successorNP.checked = false;
			successorSubP.hidden = true;
		};

		qa<HTMLElement>("[data-edit-parent]").forEach((button) => {
			on(button, "click", () => {
				const rowId = button.dataset.editParent ?? "";
				resetParentForm();
				const parentId = input("parentId");
				if (parentId) parentId.value = rowId;
				const rel = select("editRelPatient");
				if (rel) {
					rel.value = rowId === "774" ? "REL202" : "REL201";
					fire(rel);
				}
				const saved = parentSaved[rowId];
				if (saved) {
					const set = (id: string, value: string) => {
						const el = input(id) ?? select(id);
						if (!el) return;
						el.value = value;
						fire(el);
					};
					set("editName", saved.name);
					set("editIdType", saved.idType);
					set("editIdNo", saved.idNo);
					dayP.value = saved.dobDay;
					monthP.value = saved.dobMonth;
					yearP.value = saved.dobYear;
					for (const dropdown of [dayP, monthP, yearP]) fire(dropdown);
					recalcAge(dayP, monthP, yearP, ageP, dobHiddenP);
					set("editReason", saved.reason);
					set("editContact", saved.contact);
					set("editEmail", saved.email);
					set("reEditEmail", saved.reEmail);
					successorYP.checked = saved.successorY;
					successorNP.checked = saved.successorN;
					successorSubP.hidden = !saved.successorY;
				}
				parentBackdrop.hidden = false;
			});
		});

		const parentSave = ctx.root.querySelector("[data-parent-save]");
		if (parentSave) {
			on(parentSave, "click", () => {
				const rowId = input("parentId")?.value ?? "";
				const name = input("editName")?.value.trim() ?? "";
				if (!name) {
					window.alert("Please enter a name.");
					return;
				}
				const dob =
					dayP.value && monthP.value && yearP.value
						? `${dayP.value}/${monthP.value}/${yearP.value}`
						: "";
				const contact = input("editContact")?.value.trim() ?? "";
				const reasonSelect = select("editReason");
				const reasonText = reasonSelect?.value
					? (reasonSelect.options[reasonSelect.selectedIndex].text ?? "")
					: "";
				setParentRow(
					rowId,
					name,
					dob,
					contact,
					reasonText,
					reasonSelect?.value ?? "",
				);
				parentSaved[rowId] = {
					name,
					idType: select("editIdType")?.value ?? "",
					idNo: input("editIdNo")?.value ?? "",
					dobDay: dayP.value,
					dobMonth: monthP.value,
					dobYear: yearP.value,
					reason: reasonSelect?.value ?? "",
					contact,
					email: input("editEmail")?.value ?? "",
					reEmail: input("reEditEmail")?.value ?? "",
					successorY: successorYP.checked,
					successorN: successorNP.checked,
				};
				if (parentsField) parentsField.value = JSON.stringify(parentSaved);
				parentBackdrop.hidden = true;
			});
		}
	}

	function setParentRow(
		rowId: string,
		name: string,
		dob: string,
		contact: string,
		reasonText: string,
		reasonCode: string,
	) {
		const set = (id: string, value: string) => {
			const el = byId(id);
			if (el) el.textContent = value;
		};
		set(`namePar${rowId}`, name);
		set(`dobPar${rowId}`, dob);
		set(`contactPar${rowId}`, contact);
		set(`reasonPar${rowId}`, reasonText);
		const row = byId(`parent${rowId}Tr`);
		if (row) {
			row.dataset.name = name;
			row.dataset.reasonCode = reasonCode;
		}
	}

	// The four "I confirm…" boxes must be ticked before Proceed goes on.
	const confirmIds = [
		"spouseIsConfirm",
		"childrenIsConfirm",
		"siblingsIsConfirm",
		"otherIsConfirm",
	];
	const clearConfirmError = (row: Element | null) => {
		const error = row?.nextElementSibling;
		if (error?.classList.contains("inline-error")) error.remove();
	};
	for (const id of confirmIds) {
		const box = input(id);
		if (!box) continue;
		on(box, "change", () => {
			if (box.checked) clearConfirmError(box.closest(".checkbox"));
		});
	}

	const proceed = ctx.root.querySelector<HTMLElement>(
		'.app-actions [data-next="page7.html"]',
	);
	if (proceed) {
		// Registered before the navigation handler so it can stop it.
		on(proceed, "click", (event) => {
			let allChecked = true;
			for (const id of confirmIds) {
				const box = input(id);
				const row = box?.closest(".checkbox") ?? null;
				clearConfirmError(row);
				if (box && !box.checked && row) {
					allChecked = false;
					const error = document.createElement("div");
					error.className = "inline-error";
					error.innerHTML =
						'<span class="inline-error__icon">&#8854;</span> Please enter the relevant information.';
					row.insertAdjacentElement("afterend", error);
				}
			}
			if (!allChecked) {
				event.preventDefault();
				event.stopImmediatePropagation();
				return;
			}
			// Remember who is deceased, so page 7 can ask for their death certificates.
			const names: string[] = [];
			ctx.root
				.querySelectorAll<HTMLElement>(
					'#relevantDetailsDiv tr[data-reason-code="DIE"]',
				)
				.forEach((tr) => {
					if (tr.dataset.name) names.push(tr.dataset.name);
				});
			try {
				window.sessionStorage.setItem(
					"ifams-deceased-names",
					JSON.stringify(names),
				);
			} catch {
				// ignore
			}
		});
	}

	ctx.undo(() => {
		// React runs effects twice in development: leave the page as it was found.
		qa("#relevantDetailsDiv tr[data-row]").forEach((row) => {
			row.remove();
		});
		for (const category of CATEGORIES) {
			const none = byId(category.none);
			if (none) none.hidden = false;
		}
		for (const rowId of ["774", "775"]) {
			setParentRow(rowId, "", "", "", "", "");
		}
	});

	if (data) seedPage6(data);

	function seedPage6(source: IfamsFormData) {
		const rp = source.relevantPersons;
		const seedParent = (rowId: string, row: IfamsPersonRow | undefined) => {
			if (!row) return;
			const date = parseDate(row.dob);
			setParentRow(
				rowId,
				row.name,
				row.dob,
				row.contact,
				row.reasonText,
				row.reasonCode,
			);
			parentSaved[rowId] = {
				name: row.name,
				idType: row.idType,
				idNo: row.idNo,
				dobDay: date.day,
				dobMonth: date.month,
				dobYear: date.year,
				reason: row.reasonCode,
				contact: row.contact,
				email: row.email,
				reEmail: row.email,
				successorY: row.successor,
				successorN: !row.successor,
			};
		};
		seedParent("774", rp.father);
		seedParent("775", rp.mother);
		if (parentsField) parentsField.value = JSON.stringify(parentSaved);

		const lists: Record<CategoryKey, IfamsPersonRow[]> = {
			spouse: rp.spouse,
			children: rp.children,
			siblings: rp.siblings,
			other: rp.other,
		};
		for (const category of CATEGORIES) {
			for (const row of lists[category.key]) {
				const personId = ++personIdCounter;
				addPersonRow(
					category.tbody,
					category.none,
					{
						name: row.name,
						rel: row.relationshipText,
						dob: row.dob,
						contact: row.contact,
						reason: row.reasonText,
						reasonCode: row.reasonCode,
					},
					personId,
				);
				categoryData[category.key].push({
					personId,
					name: row.name,
					rel: row.relationshipText,
					dob: row.dob,
					idType: row.idType,
					idNo: row.idNo,
					contact: row.contact,
					email: row.email,
					reEmail: row.email,
					reason: row.reasonText,
					reasonCode: row.reasonCode,
					successorY: row.successor,
					successorN: !row.successor,
				});
			}
			syncCategoryField(category.key);
		}

		if (rp.confirmed) {
			for (const id of [...confirmIds, "additionalInfoConfirm"]) {
				const box = input(id);
				if (box) box.checked = true;
			}
		}
		const info = byId<HTMLTextAreaElement>("additionalInfoForRel");
		if (info) info.value = rp.additionalInformation;
	}
}
