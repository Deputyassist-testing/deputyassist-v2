// P2-05 and P2-23 (17 Dec 2026): successor deputy errors, badge and documents,
// the S06i errors, and examples as hint text. Run with the app on
// localhost:3000: node e2e/successor-and-hints-check.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.env.SHOTS;
if (OUT) mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(
	process.env.CHROME ? { executablePath: process.env.CHROME } : {},
);
const page = await browser.newPage({ viewport: { width: 1440, height: 2300 } });
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(String(error)));

let failed = 0;
const check = (name, ok, detail = "") => {
	if (!ok) failed += 1;
	console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
};
const shot = async (name) => {
	if (!OUT) return;
	await page.waitForTimeout(400);
	await page.screenshot({ path: `${OUT}/${name}.png` });
};
const main = page.locator("main");
const sees = async (name, text, wanted = true) => {
	await page.waitForTimeout(150);
	const count = await main.getByText(text).count();
	check(
		name,
		wanted ? count > 0 : count === 0,
		`"${text}" seen ${count} times`,
	);
};
const pick = async (text) => {
	await main.getByText(text, { exact: true }).last().click({ force: true });
	await page.waitForTimeout(600); // follow-up panel eases open
};
const press = async (name) => {
	await main.getByRole("button", { name, exact: true }).last().click();
	await page.waitForTimeout(500);
};
const focusText = () =>
	page.evaluate(() => {
		const focused = document.activeElement;
		// With nothing focused this is <body>, whose text is the whole page.
		return !focused || focused === document.body
			? ""
			: (focused.textContent?.trim() ?? "");
	});
const open = async (path) => {
	await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
	await page.waitForTimeout(500);
};
// Stays in the app, so answers are kept (page.goto would reset them).
const goInApp = async (path) => {
	await page.evaluate((to) => window.next.router.push(to), path);
	await page.waitForURL((url) => url.pathname === path);
	await page.waitForTimeout(1500);
};
const notSure = () =>
	page.locator("sgds-checkbox[name=relevantPersonIdNumberNotSure]").click();
const startPerson = async (add, name, relationship) => {
	await press(add);
	await page
		.locator("sgds-input[name=relevantPersonFullName] input")
		.fill(name);
	if (relationship) {
		await page.locator("sgds-select[name=relevantPersonRelationship]").click();
		await page
			.getByRole("menuitem", { name: relationship, exact: true })
			.first()
			.click();
		await page.waitForTimeout(300);
	}
	await notSure();
	await pick("Yes, they can give consent");
	await page
		.locator("sgds-input[name=personEmail] input")
		.fill(`${name.split(" ")[0].toLowerCase()}@example.com`);
};
const YES = "Yes, as a successor deputy";
const FIRST = "First successor deputy";
const SECOND = "Second successor deputy";

/* ---- Add forms: button, intro lines and labels (S07b-0, S07g, S07h, S07i) ---- */
await open("/check-if-it-fits/relevant-persons/overview");
for (const [entry, who, title] of [
	["Add details for Father", "father", "Add their father"],
	["Add details for Mother", "mother", "Add their mother"],
	["Add details for Spouse", "spouse", "Add their spouse"],
	["Add a child", "child", "Add a child"],
	["Add a sibling", "sibling", "Add a sibling"],
]) {
	await press(entry);
	await page.waitForTimeout(1200); // the chat line types out
	await sees(
		`${who}: chat line`,
		`Add the details of the patient’s ${who}. You can skip the fields marked optional.`,
	);
	await sees(`${who}: title`, title);
	await sees(
		`${who}: intro`,
		"Enter their full name as it appears on their ID.",
	);
	await sees(`${who}: date of birth is optional`, "Date of birth (optional)");
	check(
		`${who}: button says Add person`,
		(await main
			.getByRole("button", { name: "Add person", exact: true })
			.count()) === 1,
	);
	if (who === "sibling") await shot("add-sibling");
	await press("Cancel");
}

/* ---- NRIC missing, and "Remove this person" (S07b-0 error, S07e, S07e-2) ---- */
const ID_BOX = "sgds-input[name=relevantPersonIdNumber]";
const idError = () =>
	page
		.locator(ID_BOX)
		.evaluate((el) =>
			el.hasAttribute("invalid")
				? (
						el.shadowRoot?.querySelector(".invalid-feedback")?.textContent ?? ""
					).trim()
				: "",
		);
await press("Add a sibling");
await press("Add person");
const NRIC_ERROR = "Enter their NRIC number or tick “I am not sure”.";
check(
	"NRIC empty shows the error",
	(await idError()) === NRIC_ERROR,
	await idError(),
);
await shot("nric-missing");
await sees("consent message shows", "Select if this person can give consent.");
check(
	"focus goes to the first empty field",
	(await page.evaluate(() => document.activeElement?.getAttribute("name"))) ===
		"relevantPersonFullName",
);
// Leaving a field must not clear its error: the form jumped and the next click missed.
await page.locator("sgds-input[name=relevantPersonFullName] input").focus();
await page.locator(`${ID_BOX} input`).focus();
await page.waitForTimeout(300);
check(
	"the full name error stays after leaving the field",
	await page
		.locator("sgds-input[name=relevantPersonFullName]")
		.evaluate((el) => el.hasAttribute("invalid")),
);
await notSure();
await page.waitForTimeout(300);
check(
	"ticking I am not sure clears it",
	(await idError()) === "",
	await idError(),
);
await notSure();
await press("Add person");
check("unticking brings it back on Add", (await idError()) === NRIC_ERROR);
await page.locator(`${ID_BOX} input`).fill("S1234567D");
await page.waitForTimeout(300);
check("typing a number clears it", (await idError()) === "", await idError());
await page
	.locator("sgds-input[name=relevantPersonFullName] input")
	.fill("Tan Siew Lan");
await page.locator("sgds-select[name=relevantPersonRelationship]").click();
await page
	.getByRole("menuitem", { name: "Sister", exact: true })
	.first()
	.click();
await page.waitForTimeout(300);
await pick("Yes, they can give consent");
await page
	.locator("sgds-input[name=personEmail] input")
	.fill("siewlan@example.com");
await press("Add person");
await sees("person added with an NRIC", "Tan Siew Lan");
await press("Edit details for Tan Siew Lan");
await shot("edit-remove");
check(
	"edit form link says Remove this person",
	(await main
		.getByRole("button", { name: "Remove this person", exact: true })
		.count()) === 1,
);
await press("Remove this person");
check(
	"the pop-up still names the person",
	await page.getByText("Remove Tan Siew Lan?").isVisible(),
);
await page
	.getByRole("button", { name: "Remove Tan Siew Lan", exact: true })
	.click();
await page.waitForTimeout(700);
await sees("person removed", "Tan Siew Lan", false);

/* ---- Successor deputies (S07b, S07a) ---- */
await open("/check-if-it-fits/relevant-persons/overview");
await startPerson("Add a child", "David Tan", "Son");
await pick(YES);
await sees(
	"no error before Add",
	"Select first or second successor deputy.",
	false,
);
await press("Add person");
await sees(
	"S07b-S-03 place not picked",
	"Select first or second successor deputy.",
);
check(
	"S07b-S-03 focus on the error",
	(await focusText()).includes("Select first or second"),
	await focusText(),
);
await shot("place-not-picked");
await pick(FIRST);
await sees(
	"S07b-S-03 clears on pick",
	"Select first or second successor deputy.",
	false,
);
await press("Add person");
await sees("S07b-S-01 badge First", "Successor deputy · First");

await startPerson("Add a sibling", "Tan Mei Hua", "Sister");
await pick(YES);
await pick(FIRST);
const TAKEN =
	"David Tan is already your first successor deputy. Select second, or change David Tan’s answer first.";
await sees("S07b-S-04 shows on pick", TAKEN);
check(
	"S07b-S-04 picking does not move focus",
	!(await focusText()).includes("already your"),
);
await press("Add person");
await sees("S07b-S-04 blocks Add", TAKEN);
check(
	"S07b-S-04 Add moves focus to the error",
	(await focusText()).includes("already your"),
	await focusText(),
);
await shot("place-taken");
await pick(SECOND);
await sees("S07b-S-04 clears on Second", TAKEN, false);
await press("Add person");
await sees("S07b-S-02 badge Second", "Successor deputy · Second");
await shot("s07a-badges");

await startPerson("Add a sibling", "Tan Mei Fong", "Sister");
await pick(YES);
const FULL =
	"You have already named two successor deputies. That is the most you can name. Select No.";
await sees("S07b-S-05 shows on Yes", FULL);
await sees(
	"S07b-S-05 hides First / Second",
	"First or second successor deputy?",
	false,
);
await press("Add person");
check(
	"S07b-S-05 Add moves focus to the error",
	(await focusText()).includes("already named two"),
	await focusText(),
);
await shot("two-named");
// Keyboard only: arrow from Yes to No clears it.
await page
	.locator("sgds-radio-group[name=successorDeputy] sgds-radio")
	.first()
	.focus();
await page.keyboard.press("ArrowDown");
await page.waitForTimeout(400);
await sees("S07b-S-05 keyboard to No clears it", FULL, false);
await press("Add person");
await sees("third person added without a place", "Tan Mei Fong");

/* Editing a holder does not trip over their own place. */
await main.getByRole("button", { name: "Edit details for David Tan" }).click();
await page.waitForTimeout(600);
await sees("editing the first holder shows no error", "is already your", false);
await press("Cancel");

/* ---- Spouse: marriage certificate, and documents (S09a) ---- */
await goInApp("/check-if-it-fits/documents/overview");
for (const row of [
	"David Tan’s NRIC",
	"David Tan is your first successor deputy. A scan or photo of the front and back.",
	"David Tan’s birth certificate",
	"Shows how David Tan is related to the patient.",
	"Tan Mei Hua’s NRIC",
	"Tan Mei Hua’s birth certificate",
])
	await sees(`S09a row: ${row}`, row);
await sees("person with no place has no row", "Tan Mei Fong’s NRIC", false);
await shot("s09a-two-successors");
const total = async () =>
	(await main
		.getByText(/\d of \d added\. You can/)
		.first()
		.textContent()) ?? "";
const before = await total();
await main
	.getByRole("button", { name: "Add file for David Tan’s NRIC" })
	.click();
await sees("S09c title", "Add David Tan’s NRIC");
await press("Save file");
await sees("S09c no file error", "Add David Tan’s NRIC before you save.");
await page.locator("input[type=file]").setInputFiles({
	name: "david-nric.pdf",
	mimeType: "application/pdf",
	buffer: Buffer.from("x"),
});
await press("Save file");
await page.waitForTimeout(1500);
await sees("file kept on the row", "david-nric.pdf");
const after = await total();
check(
	"count goes up by one",
	Number(after[0]) === Number(before[0]) + 1,
	`${before} / ${after}`,
);

await goInApp("/check-if-it-fits/relevant-persons/overview");
await main.getByRole("button", { name: "Edit details for David Tan" }).click();
await page.waitForTimeout(600);
await main
	.locator("sgds-radio-group[name=successorDeputy]")
	.getByText("No", { exact: true })
	.click({ force: true });
await press("Save changes");
await sees("S07b-S-06 badge gone", "Successor deputy · First", false);
await press("Add details for Spouse");
await page
	.locator("sgds-input[name=relevantPersonFullName] input")
	.fill("Tan Ah Kow");
await notSure();
await pick("Yes, they can give consent");
await page
	.locator("sgds-input[name=personEmail] input")
	.fill("ahkow@example.com");
await pick(YES);
await pick(FIRST);
await sees("S07b-S-06 the place is free again", "is already your", false);
await press("Add person");
await goInApp("/check-if-it-fits/documents/overview");
await sees("S07b-S-06 documents rows gone", "David Tan’s NRIC", false);
await sees(
	"spouse gives a marriage certificate",
	"Tan Ah Kow’s marriage certificate",
);
await shot("s09a-spouse");

/* ---- The other deputy (S06i) ---- */
await open("/check-if-it-fits/your-details/other-deputy");
await shot("s06i");
await press("Save and continue");
for (const text of [
	"Enter their full name, as on their ID.",
	"Enter their NRIC number.",
	"Select how you and the other deputy will make decisions.",
]) {
	const shown = await page.evaluate((wanted) => {
		const seen = (root) =>
			[...root.querySelectorAll("*")].some(
				(el) =>
					(el.shadowRoot && seen(el.shadowRoot)) ||
					(el.children.length === 0 && el.textContent?.includes(wanted)),
			);
		return seen(document);
	}, text);
	check(`S06i-02 ${text}`, shown);
}
await shot("s06i-error");

/* ---- P2-23: no example in any placeholder ---- */
const examples = () =>
	page.evaluate(() => {
		const found = [];
		const walk = (root) => {
			for (const el of root.querySelectorAll("*")) {
				const placeholder = el.getAttribute("placeholder") ?? "";
				if (/for example|e\.g\.|type here/i.test(placeholder))
					found.push(placeholder);
				if (el.shadowRoot) walk(el.shadowRoot);
			}
		};
		walk(document);
		return found;
	});
const hintOf = (selector) =>
	page
		.locator(selector)
		.first()
		.evaluate(
			(el) =>
				el.shadowRoot
					?.querySelector("[id$=Help], .form-text")
					?.textContent?.trim() ?? "",
		);
check("S06i no example placeholder", (await examples()).length === 0);
await open("/check-if-it-fits/your-details/person");
check("S06h no example placeholder", (await examples()).length === 0);
check(
	"S06h NRIC hint",
	(await hintOf("sgds-input[name=personIdNumber]")) ===
		"For example, S1234567D.",
	await hintOf("sgds-input[name=personIdNumber]"),
);
await shot("s06h");
await open("/check-if-it-fits/relevant-persons/check-and-confirm");
check("S07d no example placeholder", (await examples()).length === 0);
await open("/check-if-it-fits/relevant-persons/overview");
await press("Add a care home");
await press("Add care home");
await sees(
	"S07f message shows",
	"Select if the patient lives in a nursing home or care home.",
);
await pick("Yes");
check(
	"S07f care home hint",
	(await hintOf("sgds-input[name=careHomeName]")) ===
		"For example, Sunrise Nursing Home.",
);
check("S07f no example placeholder", (await examples()).length === 0);
await shot("s07f");

const topics = [
	"bank-accounts",
	"home-and-property",
	"cpf",
	"insurance-and-trust",
	"credit-card-shares-and-car",
	"debts",
	"government-benefits-and-agencies",
	"tax-and-work",
	"information-about-the-patient",
	"singpass",
	"where-the-patient-lives",
	"care-services",
	"medical-and-dental-treatment",
	"overseas-travel",
	"court-cases",
	"something-not-listed",
];
for (const topic of process.env.TOPICS?.split(",") ?? topics) {
	await open(`/check-if-it-fits/orders/choose/${topic}`);
	const boxes = main.locator("sgds-checkbox");
	if ((await boxes.count()) === 0) {
		check(`orders: ${topic}`, false, "no orders on the page");
		continue;
	}
	await boxes.first().click({ force: true });
	await page.waitForTimeout(700);
	const why = `sgds-textarea[name="why-${topic}"]`;
	const shown = (await page.locator(why).count()) === 1;
	const hint = shown ? await hintOf(why) : "";
	check(
		`orders: ${topic} example is hint text`,
		hint.startsWith("For example, ") && (await examples()).length === 0,
		hint,
	);
	if (topic === "home-and-property") {
		await page.locator(`${why} textarea`).fill("I plan to rent it out.");
		await page.waitForTimeout(300);
		const typed = await page
			.locator(why)
			.evaluate((el) => el.shadowRoot?.textContent ?? "");
		check(
			"orders: example stays while typing",
			typed.includes("For example, "),
		);
		check(
			"orders: count shows",
			/22\/500/.test(typed.replace(/\s/g, "")),
			typed.slice(-80),
		);
		await shot("s08e-home");
	}
}

check(
	"no page errors",
	pageErrors.length === 0,
	pageErrors.slice(0, 3).join(" | "),
);
await browser.close();
console.log(failed ? `${failed} failed` : "All passed");
process.exit(failed ? 1 : 0);
