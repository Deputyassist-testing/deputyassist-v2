/**
 * Fills the ported iFAMS pages from the Deputyship helper answers (IfamsFormData).
 *
 * Works on the unchanged mock markup by id, and fires the same change events a
 * person would, so the sections that open and close (orders, nationality,
 * address) behave as if the answers had been typed in.
 */

import type { IfamsAddress, IfamsFormData } from "./ifams-form-data";
import type { IfamsPageId } from "./ifams-pages";
import type { IfamsContext } from "./ifams-shared";

const change = (el: Element) =>
	el.dispatchEvent(new Event("change", { bubbles: true }));

function ensureOption(select: HTMLSelectElement, value: string) {
	if (!value || Array.from(select.options).some((o) => o.value === value)) {
		return;
	}
	const option = new Option(value, value);
	if (/^\d+$/.test(value)) {
		// Keep the year list in the mock's newest-first order.
		const before = Array.from(select.options).findIndex(
			(o) => o.value !== "" && Number(o.value) < Number(value),
		);
		select.add(option, before >= 0 ? before : null);
	} else {
		select.add(option);
	}
}

/** The mock's year dropdowns only list a few years: add the one we need before the dropdowns are drawn. */
export function prepareIfamsOptions(
	ctx: IfamsContext,
	page: IfamsPageId,
	data: IfamsFormData,
) {
	const year = (id: string, value: string) => {
		const select = ctx.byId<HTMLSelectElement>(id);
		if (select) ensureOption(select, value);
	};
	if (page === "page4") year("aDobYear", data.applicant.dob.year);
	if (page === "page5") year("pDobYear", data.patient.dob.year);
}

function setValue(ctx: IfamsContext, id: string, value: string) {
	const el = ctx.byId<
		HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
	>(id);
	if (!el) return;
	el.value = value;
	change(el);
}

function setChecked(ctx: IfamsContext, id: string, checked: boolean) {
	const el = ctx.byId<HTMLInputElement>(id);
	if (!el) return;
	el.checked = checked;
	change(el);
}

function setText(ctx: IfamsContext, selector: string, value: string) {
	ctx.qa(selector).forEach((el) => {
		el.textContent = value;
	});
}

function fillAddress(
	ctx: IfamsContext,
	prefix: "A" | "P",
	address: IfamsAddress,
) {
	setValue(ctx, `${prefix}PostalCode`, address.postalCode);
	if (prefix === "A" && address.postalCode) {
		// "Retrieve Address" only opens the address boxes.
		ctx.byId(`${prefix}PostalCodeBtn`)?.click();
	}
	setValue(ctx, `${prefix}BlkHouseNo`, address.block);
	setValue(ctx, `${prefix}StreetName`, address.street);
	setValue(ctx, `${prefix}Floor`, address.floor);
	setValue(ctx, `${prefix}Unit`, address.unit);
	setValue(ctx, `${prefix}Building`, address.building);
}

export function fillIfamsForm(
	ctx: IfamsContext,
	page: IfamsPageId,
	data: IfamsFormData,
) {
	setText(ctx, '[data-ifams="applicant-nric"]', data.applicant.nric);
	if (page === "page3") fillPage3(ctx, data);
	if (page === "page4") fillPage4(ctx, data);
	if (page === "page5") fillPage5(ctx, data);
}

function fillPage3(ctx: IfamsContext, data: IfamsFormData) {
	const app = data.application;
	setChecked(
		ctx,
		app.secondApplicant ? "haveSecondApplicantY" : "haveSecondApplicantN",
		true,
	);
	setValue(ctx, "aId1", data.applicant.nric);
	if (app.secondApplicant) {
		setValue(ctx, "aIdType2", app.secondApplicantIdType);
		setValue(ctx, "aId2", app.secondApplicantId);
	}
	setValue(ctx, "pIdType1", app.patientIdType);
	setValue(ctx, "pId1", app.patientId);
	setValue(ctx, "pIdType", app.patientIdType);
	setValue(ctx, "pId", app.patientId);
	setChecked(
		ctx,
		app.existingOrder ? "existingOrderForPY" : "existingOrderForPN",
		true,
	);
	if (app.existingOrder) {
		setValue(ctx, "existingCaseNo1", app.existingCaseNo);
		setValue(ctx, "existingOrderNo1", app.existingOrderNo);
	}

	// "Retrieve" opens the medical report, application type and orders.
	const retrieve = ctx.byId("reportRetrieveBtn");
	if (retrieve && (retrieve.textContent ?? "").trim() === "Retrieve") {
		retrieve.click();
	}
	const label = ctx.byId("reportLabel");
	if (label && app.medicalReportLabel)
		label.textContent = app.medicalReportLabel;
	setChecked(ctx, "reportConfirm", true);
	setChecked(ctx, "appTypeFRS", true);

	for (const id of app.mainPowerIds) setChecked(ctx, `mainPowerId${id}`, true);
	for (const id of app.powerIds) setChecked(ctx, `mcaPowerId${id}`, true);
	for (const [id, value] of Object.entries(app.powerValues)) {
		setValue(ctx, id, value);
	}
	for (const [powerId, row] of Object.entries(app.repeatRows)) {
		ctx.byId(`repeatBtn${powerId}`)?.click();
		row.values.forEach((value, index) => {
			setValue(ctx, `repeatVar${index + 1}${powerId}`, value);
		});
	}
	setValue(ctx, "deputyShipInfo", app.informationInRespect);
}

function fillPage4(ctx: IfamsContext, data: IfamsFormData) {
	const a = data.applicant;
	setValue(ctx, "aSalution", a.salutationCode);
	setValue(ctx, "aName", a.name);
	setValue(ctx, "aDobDay", a.dob.day);
	setValue(ctx, "aDobMonth", a.dob.month);
	setValue(ctx, "aDobYear", a.dob.year);
	setValue(ctx, "aNationality", a.nationalityCode);
	setValue(ctx, "aRelPatient", a.relationshipCode);
	setChecked(ctx, a.isDeputyElsewhere ? "isDeputyY" : "isDeputyN", true);
	if (a.isDeputyElsewhere) setValue(ctx, "deputyInfo", a.deputyInfo);
	fillAddress(ctx, "A", a.address);
	setChecked(ctx, a.patientAddressSame ? "isAddSameY" : "isAddSameN", true);
	setValue(ctx, "email", a.email);
	setValue(ctx, "applicantReEmail", a.email);
	setValue(ctx, "contact", a.mobile);
}

function fillPage5(ctx: IfamsContext, data: IfamsFormData) {
	const p = data.patient;
	setText(ctx, '[data-ifams="patient-id-type"]', p.idTypeText);
	setText(ctx, '[data-ifams="patient-id"]', p.id);
	setValue(ctx, "pIdType", p.idTypeCode);
	setValue(ctx, "pId", p.id);
	setValue(ctx, "pSalution", p.salutationCode);
	setValue(ctx, "pName", p.name);
	setValue(ctx, "pDobDay", p.dob.day);
	setValue(ctx, "pDobMonth", p.dob.month);
	setValue(ctx, "pDobYear", p.dob.year);
	setValue(ctx, "pNationality", p.nationalityCode);

	setValue(ctx, "PPostalCode", p.address.postalCode);
	if (p.address.postalCode) {
		// The retrieve button fills in a sample address; replace it with the real one.
		const retrieve = ctx.byId("PPostalCodeBtn");
		if ((retrieve?.textContent ?? "").trim() === "Retrieve Address") {
			retrieve?.click();
		}
		setText(ctx, "#PPostalCodeStatic", p.address.postalCode);
		setText(ctx, "#PBlkHouseNoStatic", p.address.block);
		setText(ctx, "#PStreetNameStatic", p.address.street);
		setValue(ctx, "PBlkHouseNo", p.address.block);
		setValue(ctx, "PStreetName", p.address.street);
	}
	setValue(ctx, "PFloor", p.address.floor);
	setValue(ctx, "PUnit", p.address.unit);
	setValue(ctx, "PBuilding", p.address.building);
	setChecked(ctx, p.residesInCareHome ? "isResideOrgY" : "isResideOrgN", true);
	if (p.residesInCareHome) setValue(ctx, "pOrgName", p.careHomeName);
}
