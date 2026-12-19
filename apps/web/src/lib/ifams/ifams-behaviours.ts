/**
 * The behaviours of the mock iFAMS site (deputyship-mock-site/assets/mock-*.js
 * plus the small scripts inside page4 to page8), re-written in TypeScript.
 *
 * The pages are rendered by React from plain markup (components/ifams/markup).
 * The markup is deliberately kept exactly as the mock had it so the styling is
 * identical, which means these behaviours work on that markup by id, like the
 * mock did. Everything is scoped to one page's root element, so several pages
 * can sit in one document (the print route that makes the PDF does this).
 *
 * attachIfamsBehaviours() returns a function that undoes everything, because
 * React runs effects twice in development.
 */

import {
	DECLARATION_IDS,
	readDraftPages,
	subscribeFormCopy,
} from "./ifams-form-copy";
import type { IfamsFormData } from "./ifams-form-data";
import { attachPage6 } from "./ifams-page6";
import { attachPage7 } from "./ifams-page7";
import { type IfamsPageId, routeForMockHref } from "./ifams-pages";
import { fillIfamsForm, prepareIfamsOptions } from "./ifams-prefill";
import {
	attachDraftSnapshots,
	attachFieldRules,
	hashOf,
	type IfamsContext,
	type IfamsHooks,
	makeContext,
} from "./ifams-shared";

export type { IfamsHooks } from "./ifams-shared";

const inlineErrorHtml = (message: string) =>
	`<span class="inline-error__icon">&#8854;</span> ${message}`;

export function attachIfamsBehaviours(
	page: IfamsPageId,
	root: HTMLElement,
	data: IfamsFormData | undefined,
	hooks: IfamsHooks,
): () => void {
	const ctx = makeContext(root, hooks, hashOf(data));
	const { qa, undo } = ctx;

	// Prefill only has to add missing dropdown options before the dropdowns are replaced.
	if (data) prepareIfamsOptions(ctx, page, data);

	enhanceSelects(ctx);
	// Page 6 and 7 add their own Proceed checks, which must run before the shared navigation.
	if (page === "page6") attachPage6(ctx, data);
	if (page === "page7") attachPage7(ctx, data);
	wireNavigation(ctx, page);
	wireNationality(ctx);
	wireReveals(ctx);
	wireRetrieve(ctx);
	wireSecondApplicantPrefix(ctx);
	wirePowers(ctx);
	attachFieldRules(ctx);
	wirePage3Proceed(ctx, page);
	wirePostalRetrieve(ctx);
	wireCancelExit(ctx);
	if (page === "page4") wirePage4Proceed(ctx);
	if (page === "page8") wirePage8(ctx, data);

	if (data) {
		ctx.prefilling = true;
		fillIfamsForm(ctx, page, data);
		ctx.prefilling = false;
	}

	const stopDrafts = attachDraftSnapshots(ctx, page, data);

	// A page opened for printing should not look interactive.
	if (hooks.readOnly) {
		qa("#mainForm input, #mainForm textarea").forEach((el) => {
			(el as HTMLInputElement).readOnly = true;
		});
		undo(() => {
			qa("#mainForm input, #mainForm textarea").forEach((el) => {
				(el as HTMLInputElement).readOnly = false;
			});
		});
	}

	return () => {
		stopDrafts();
		ctx.dispose();
	};
}

/* ------------------------------------------------------------------ */
/* Dropdowns: the mock replaces every select with a Bootstrap-like menu */
/* ------------------------------------------------------------------ */

function enhanceSelects(ctx: IfamsContext) {
	const { qa, on, undo } = ctx;
	qa<HTMLSelectElement>("#mainForm select.form-control").forEach((select) => {
		const wrapper = document.createElement("div");
		wrapper.className = "btn-group bootstrap-select-mock";
		select.insertAdjacentElement("afterend", wrapper);
		wrapper.appendChild(select);
		undo(() => {
			wrapper.replaceWith(select);
		});

		const first = select.options[0];
		const placeholder = first && first.value === "" ? first.textContent : "";
		const button = document.createElement("button");
		button.type = "button";
		button.className = "btn dropdown-toggle btn-default bs-placeholder";
		button.dataset.toggle = "dropdown";
		button.dataset.id = select.id;
		button.disabled = select.disabled;
		button.innerHTML =
			'<span class="filter-option pull-left"></span>&nbsp;\n<span class="selectbox-arrow"></span>';
		wrapper.appendChild(button);
		const label = button.querySelector(".filter-option") as HTMLElement;

		const menu = document.createElement("ul");
		menu.className = "dropdown-menu";
		Array.from(select.options).forEach((option) => {
			if (option.value === "") return;
			const li = document.createElement("li");
			const a = document.createElement("a");
			a.href = "#";
			a.textContent = option.textContent;
			a.addEventListener("click", (event) => {
				event.preventDefault();
				select.value = option.value;
				select.dispatchEvent(new Event("change", { bubbles: true }));
				wrapper.classList.remove("open");
			});
			li.appendChild(a);
			menu.appendChild(li);
		});
		wrapper.appendChild(menu);

		const refresh = () => {
			const option = select.options[select.selectedIndex];
			const empty = !option || option.value === "";
			button.title = empty ? (placeholder ?? "") : (option.textContent ?? "");
			label.textContent = empty ? placeholder : option.textContent;
			button.classList.toggle("bs-placeholder", empty);
		};
		on(select, "change", refresh);
		refresh();

		on(button, "click", () => {
			if (button.disabled) return;
			ctx.root
				.querySelectorAll(".bootstrap-select-mock.open")
				.forEach((other) => {
					if (other !== wrapper) other.classList.remove("open");
				});
			wrapper.classList.toggle("open");
		});
	});
	on(document, "click", (event) => {
		const target = event.target as Element | null;
		if (target?.closest(".bootstrap-select-mock")) return;
		ctx.root.querySelectorAll(".bootstrap-select-mock.open").forEach((el) => {
			el.classList.remove("open");
		});
	});
}

/* ------------------------------------------------------------------ */
/* Next / Previous                                                      */
/* ------------------------------------------------------------------ */

function wireNavigation(ctx: IfamsContext, page: IfamsPageId) {
	const { qa, on, hooks } = ctx;
	qa<HTMLInputElement>("[data-next]").forEach((el) => {
		const go = () => {
			ctx.saveDraft?.();
			const route = routeForMockHref(el.dataset.next ?? "");
			if (route) hooks.navigate(route);
		};
		if (el.type === "radio" || el.type === "checkbox") {
			on(el, "change", () => {
				if (el.checked) go();
			});
		} else {
			on(el, "click", go);
		}
	});
	void page;
}

function wireCancelExit(ctx: IfamsContext) {
	const { qa, on, hooks } = ctx;
	qa("[data-cancel-exit]").forEach((el) => {
		on(el, "click", (event) => {
			event.preventDefault();
			if (window.confirm("Discard unsaved changes and exit?")) hooks.exit();
		});
	});
}

/* ------------------------------------------------------------------ */
/* Show / hide sections                                                 */
/* ------------------------------------------------------------------ */

function wireNationality(ctx: IfamsContext) {
	const { byId, on } = ctx;
	for (const [nationalityId, foreignId, otherId, othersId] of [
		["aNationality", "foreignNation", "aNationOther", "foreignNationOthers"],
		["pNationality", "foreignNation", "pNationOther", "foreignNationOthers"],
	]) {
		const nationality = byId<HTMLSelectElement>(nationalityId);
		const foreign = byId(foreignId);
		if (nationality && foreign) {
			on(nationality, "change", () => {
				foreign.hidden =
					nationality.value !== "FR" && nationality.value !== "SP";
			});
		}
		const other = byId<HTMLSelectElement>(otherId);
		const others = byId(othersId);
		if (other && others) {
			on(other, "change", () => {
				others.hidden = other.value !== "XX";
			});
		}
	}
}

function wireReveals(ctx: IfamsContext) {
	const { qa, byId, on } = ctx;
	qa<HTMLInputElement>("[data-reveal-target]").forEach((el) => {
		const show = (visible: boolean) => {
			(el.dataset.revealTarget ?? "").split(/\s+/).forEach((id) => {
				const target = byId(id);
				if (target) target.hidden = !visible;
			});
		};
		if (el.type === "radio") {
			on(el, "change", () => {
				if (el.checked) show(el.dataset.revealShow !== "false");
			});
		} else if (el.type === "checkbox") {
			on(el, "change", () => {
				show(el.checked);
				if (!el.checked && el.id.startsWith("mcaPowerId")) {
					const repeat = byId(`mcaSingleRepeatVar${el.id.slice(10)}Div`);
					if (repeat) repeat.innerHTML = "";
				}
			});
		} else {
			on(el, "click", () => show(el.dataset.revealShow !== "false"));
		}
	});
}

function wireSecondApplicantPrefix(ctx: IfamsContext) {
	const { byId, qa, on } = ctx;
	const prefix = byId("applicantIdLabelPrefix");
	if (!prefix) return;
	qa<HTMLInputElement>('input[name="haveSecondApplicant1"]').forEach((el) => {
		on(el, "change", () => {
			if (el.checked) prefix.textContent = el.value === "Y" ? "1st " : "";
		});
	});
}

/* ------------------------------------------------------------------ */
/* Page 3: "Retrieve" medical report and the orders                     */
/* ------------------------------------------------------------------ */

function wireRetrieve(ctx: IfamsContext) {
	const { byId, qa, on } = ctx;
	const button = byId("reportRetrieveBtn");
	if (!button) return;
	const lockable = [
		"haveSecondApplicantN",
		"haveSecondApplicantY",
		"aIdType1",
		"aId1",
		"existingOrderForPY",
		"existingOrderForPN",
	];
	const revealed = ["reportRetrieveDiv", "appTypeSectionDiv", "followOrderDiv"];
	const clearGuards = () =>
		qa("[data-retrieve-guard]").forEach((el) => {
			el.remove();
		});
	const guard = (after: Element | null) => {
		if (!after) return;
		const error = document.createElement("div");
		error.className = "inline-error";
		error.dataset.retrieveGuard = "true";
		error.innerHTML = inlineErrorHtml("Please enter the relevant information.");
		after.insertAdjacentElement("afterend", error);
	};

	on(button, "click", () => {
		const retrieving = (button.textContent ?? "").trim() === "Retrieve";
		if (retrieving) {
			clearGuards();
			let ok = true;
			if (
				!byId<HTMLInputElement>("haveSecondApplicantN")?.checked &&
				!byId<HTMLInputElement>("haveSecondApplicantY")?.checked
			) {
				ok = false;
				guard(byId("haveSecondApplicantDiv"));
			}
			if (
				!byId<HTMLInputElement>("existingOrderForPY")?.checked &&
				!byId<HTMLInputElement>("existingOrderForPN")?.checked
			) {
				ok = false;
				guard(byId("existingOrderForPDiv"));
			}
			if (!ok) return;
		}
		button.textContent = retrieving ? "Change" : "Retrieve";
		lockable.forEach((id) => {
			const el = byId<HTMLInputElement>(id);
			if (el) el.disabled = retrieving;
		});
		revealed.forEach((id) => {
			const el = byId(id);
			if (el) el.hidden = !retrieving;
		});
		if (!retrieving) {
			["existingOrderForPY", "existingOrderForPN"].forEach((id) => {
				const el = byId<HTMLInputElement>(id);
				if (el) el.checked = false;
			});
			const caseAndOrder = byId("caseAndOrderDiv");
			if (caseAndOrder) caseAndOrder.hidden = true;
			const instructions = byId("instructionMcaVarDiv");
			if (instructions) instructions.hidden = true;
		}
	});
	[
		"haveSecondApplicantN",
		"haveSecondApplicantY",
		"existingOrderForPY",
		"existingOrderForPN",
	].forEach((id) => {
		const el = byId(id);
		if (el) on(el, "change", clearGuards);
	});
}

function wirePowers(ctx: IfamsContext) {
	const { byId, qa, on, undo } = ctx;

	// Unticking a group clears the orders under it.
	qa<HTMLInputElement>('input[type="checkbox"][name="mainPowerId"]').forEach(
		(group) => {
			if (!group.id.startsWith("mainPowerId")) return;
			on(group, "change", () => {
				if (group.checked) return;
				const list = byId(`mainAllPowerList${group.id.slice(11)}Div`);
				list
					?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:checked')
					.forEach((box) => {
						box.checked = false;
						box.dispatchEvent(new Event("change", { bubbles: true }));
					});
			});
		},
	);

	// "Repeat Power": one extra row of the same blanks.
	qa<HTMLElement>("[data-repeat-power]").forEach((button) => {
		const powerId = button.dataset.repeatPower ?? "";
		const target = byId(button.dataset.repeatTarget ?? "");
		const fields = (button.dataset.repeatFields ?? "").split("|");
		if (!target) return;
		on(button, "click", () => {
			if (target.children.length > 0) return;
			const row = document.createElement("div");
			row.id = `repeatPower${powerId}`;
			row.style.marginLeft = "20px";
			fields.forEach((field, index) => {
				const n = index + 1;
				const last = index === fields.length - 1;
				const group = document.createElement("div");
				group.className = "form-group";
				group.innerHTML =
					`<label class="col-md-5 control-label">${field}<span class="text-mandatory">*</span></label>` +
					`<div class="col-md-4"><input type="text" autocomplete="OFF" id="repeatVar${n}${powerId}" placeholder="${field}" name="repeatVar${n}${powerId}" maxlength="100" class="__safly_input_chrome __safly_input_ms"></div>` +
					(last
						? '<div class="col-md-1"><button type="button" class="btn button-secondary" data-remove-power>Remove Power</button></div>'
						: "");
				row.appendChild(group);
				const input = group.querySelector("input");
				if (input) ctx.applyFieldRule(input, field);
			});
			const hidden = document.createElement("input");
			hidden.type = "hidden";
			hidden.name = `repeatPowerId${powerId}`;
			hidden.value = "1";
			row.appendChild(hidden);
			row
				.querySelector("[data-remove-power]")
				?.addEventListener("click", () => row.remove());
			target.appendChild(row);
		});
		ctx.repeatBuilders.set(button.id, () => button.click());
	});
	undo(() => ctx.repeatBuilders.clear());

	// The instruction lines under "information in respect of your application":
	// identical lines are shown once, and only while one of their orders is ticked.
	const wrapper = byId("instructionMcaVarDiv");
	const seen = new Map<string, { canonical: HTMLElement; ids: string[] }>();
	qa<HTMLElement>('[id^="instructionMcaVar"]').forEach((el) => {
		if (el.id === "instructionMcaVarDiv") return;
		const text = (el.textContent ?? "").trim();
		if (!text) return;
		if (seen.has(text)) el.hidden = true;
		else seen.set(text, { canonical: el, ids: [] });
	});
	const boxes = qa<HTMLInputElement>(
		'input[type="checkbox"][name="mcaPowerId"]',
	).filter((box) => box.id.startsWith("mcaPowerId"));
	boxes.forEach((box) => {
		const suffix = box.id.slice(10);
		const line = byId(`instructionMcaVar${suffix}`);
		const text = line ? (line.textContent ?? "").trim() : "";
		const entry = text ? seen.get(text) : undefined;
		if (entry) entry.ids.push(box.id);
		on(box, "change", () => {
			if (entry) {
				entry.canonical.hidden = !entry.ids.some(
					(id) => byId<HTMLInputElement>(id)?.checked,
				);
			} else if (line) {
				line.hidden = !box.checked;
			}
			if (wrapper) wrapper.hidden = !boxes.some((b) => b.checked);
		});
	});
}

function wirePage3Proceed(ctx: IfamsContext, page: IfamsPageId) {
	const { byId, qa, on, hooks } = ctx;
	if (page !== "page3") return;
	const button = byId("page3ProceedBtn");
	if (!button) return;
	const clear = () =>
		qa(".inline-error").forEach((el) => {
			el.remove();
		});
	const error = (after: Element | null | undefined) => {
		if (!after) return;
		const el = document.createElement("div");
		el.className = "inline-error";
		el.innerHTML = inlineErrorHtml("Please enter the relevant information.");
		after.insertAdjacentElement("afterend", el);
	};
	on(button, "click", () => {
		clear();
		let ok = true;
		const retrieved = byId("reportRetrieveDiv");
		const confirm = byId<HTMLInputElement>("reportConfirm");
		if (retrieved && !retrieved.hidden && confirm && !confirm.checked) {
			ok = false;
			error(confirm.closest("label")?.parentElement);
		}
		const appType = byId("appTypeSectionDiv");
		const fresh = byId<HTMLInputElement>("appTypeFRS");
		if (appType && !appType.hidden && fresh && !fresh.checked) {
			ok = false;
			error(fresh.closest("label")?.parentElement);
		}
		const follow = byId("followOrderDiv");
		if (
			follow &&
			!follow.hidden &&
			!Array.from(
				follow.querySelectorAll<HTMLInputElement>('input[name="mainPowerId"]'),
			).some((box) => box.checked)
		) {
			ok = false;
			error(follow.querySelector(".col-md-7")?.lastElementChild);
		}
		const instructions = byId("instructionMcaVarDiv");
		const info = byId<HTMLTextAreaElement>("deputyShipInfo");
		if (instructions && !instructions.hidden && info && !info.value.trim()) {
			ok = false;
			info.classList.add("field-invalid");
			error(info);
		} else {
			info?.classList.remove("field-invalid");
		}
		if (ok) {
			ctx.saveDraft?.();
			hooks.navigate("/ifams/applicant");
		}
	});
}

function wirePage4Proceed(ctx: IfamsContext) {
	const { qa, byId, on } = ctx;
	const rel = byId<HTMLSelectElement>("aRelPatient");
	if (!rel) return;
	qa('.app-actions [data-next="page5.html"]').forEach((button) => {
		on(button, "click", () => ctx.rememberRelationship(rel.value));
	});
}

/* ------------------------------------------------------------------ */
/* Page 5: retrieve the patient's address from the postal code          */
/* ------------------------------------------------------------------ */

function wirePostalRetrieve(ctx: IfamsContext) {
	const { byId, on } = ctx;
	const button = byId("PPostalCodeBtn");
	if (!button) return;
	const postalInput = byId<HTMLInputElement>("PPostalCode");
	const postalStatic = byId("PPostalCodeStatic");
	const detail = byId("PPostalCodeDetailDiv");
	const blockStatic = byId("PBlkHouseNoStatic");
	const blockHidden = byId<HTMLInputElement>("PBlkHouseNo");
	const streetStatic = byId("PStreetNameStatic");
	const streetHidden = byId<HTMLInputElement>("PStreetName");
	if (
		!postalInput ||
		!postalStatic ||
		!detail ||
		!blockStatic ||
		!blockHidden ||
		!streetStatic ||
		!streetHidden
	) {
		return;
	}
	const mockBlock = "321";
	const mockStreet = "TAMPINES STREET 33";
	on(button, "click", () => {
		const retrieving = (button.textContent ?? "").trim() === "Retrieve Address";
		if (retrieving) {
			postalStatic.textContent = postalInput.value || "520321";
			blockStatic.textContent = mockBlock;
			blockHidden.value = mockBlock;
			streetStatic.textContent = mockStreet;
			streetHidden.value = mockStreet;
			postalInput.hidden = true;
			postalStatic.hidden = false;
			detail.hidden = false;
			button.textContent = "Change";
		} else {
			postalInput.hidden = false;
			postalStatic.hidden = true;
			detail.hidden = true;
			button.textContent = "Retrieve Address";
		}
	});
}

/* ------------------------------------------------------------------ */
/* Page 8: summary and submit                                           */
/* ------------------------------------------------------------------ */

function wirePage8(ctx: IfamsContext, data: IfamsFormData | undefined) {
	const { byId, on, qa } = ctx;
	const draft = ctx.readDraft();
	const page4 = draft?.page4 ?? {};
	const page5 = draft?.page5 ?? {};
	const setText = (id: string, value: unknown) => {
		const el = byId(id);
		if (el) el.textContent = typeof value === "string" && value ? value : "–";
	};
	const applicantName =
		(typeof page4.aName === "string" && page4.aName) ||
		data?.applicant.name ||
		"";
	setText("summaryAName", applicantName);
	setText("summaryAId", data?.applicant.nric);
	setText("summaryPName", page5.pName || data?.patient.name);
	setText("summaryPId", data?.patient.id);
	// "I, RACHEL TAN, confirm the following:" is written in capitals on iFAMS.
	qa('[data-ifams="declaration-name"]').forEach((el) => {
		el.textContent = applicantName.toUpperCase() || "APPLICANT";
	});

	// The two declaration boxes follow the stored copy: when the user confirms
	// the declaration in the chat, the chat ticks them here (and the other way round).
	const boxes = DECLARATION_IDS.map((id) => byId<HTMLInputElement>(id));
	const showStored = () => {
		const stored = readDraftPages()?.page8;
		if (!stored) return;
		DECLARATION_IDS.forEach((id, index) => {
			const box = boxes[index];
			if (box && typeof stored[id] === "boolean") box.checked = stored[id];
		});
	};
	showStored();
	ctx.undo(subscribeFormCopy(showStored));
	// Save a tick straight away, so the chat shows it and a refresh from the
	// stored copy cannot undo it.
	for (const box of boxes) {
		if (box) on(box, "change", () => ctx.saveDraft?.());
	}

	const submit = byId<HTMLButtonElement>("submitApplicationBtn");
	if (!submit) return;
	on(submit, "click", () => {
		// Inside the Deputyship helper pane the back end submits, not this button.
		if (ctx.hooks.embedded) return;
		const error = byId("submitErrorDv");
		const ticked = boxes.every((box) => box?.checked);
		if (!ticked) {
			if (error) {
				error.innerHTML = inlineErrorHtml(
					"Please tick both declaration boxes before you submit.",
				);
				error.className = "inline-error";
			}
			return;
		}
		if (error) error.innerHTML = "";
		ctx.saveDraft?.();
		ctx.hooks.navigate("/ifams/submitted");
	});
}
