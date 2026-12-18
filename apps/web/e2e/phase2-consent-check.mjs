// P2-02 to P2-04 and P2-08 (15 Dec 2026) click-through for Family consent.
// Run with the dev server up: node e2e/phase2-consent-check.mjs [baseUrl]
import { chromium } from "@playwright/test";

const BASE = process.argv[2] ?? "http://localhost:3000";
const results = [];
const check = (name, ok) => results.push({ name, pass: !!ok });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 2300 } });
const text = async (t) =>
	(await page.getByText(t, { exact: false }).count()) > 0;

async function openSibling() {
	await page.goto(`${BASE}/check-if-it-fits/relevant-persons/overview`, {
		waitUntil: "networkidle",
	});
	await page.getByRole("button", { name: "Add a sibling" }).click();
	await page.getByLabel("Full name").fill("Tan Mei Hua");
	await page
		.locator("sgds-checkbox[name=relevantPersonIdNumberNotSure]")
		.click();
	await page.locator("sgds-select[name='relevantPersonRelationship']").click();
	await page
		.getByRole("menuitem", { name: "Sister", exact: true })
		.first()
		.click();
	await page.waitForFunction(() => {
		const el = document.querySelector(
			"sgds-select[name='relevantPersonRelationship']",
		);
		return el && !el.hasAttribute("menuisopen");
	});
	await page
		.getByText("No, they cannot give consent", { exact: true })
		.click({ force: true });
	await page.getByText("Why can they not give consent?").waitFor();
	await page.waitForTimeout(600); // panel eases open
}
const pick = async (label) => {
	await page.getByText(label, { exact: true }).first().click({ force: true });
	await page.waitForTimeout(500); // let the reveal finish easing open
};

await openSibling();
const labels = [
	"They lack mental capacity",
	"They have passed away",
	"They are not involved in the patient's care at all",
	"I cannot reach them",
	"They are under 21",
	"Consent is not needed under a practice direction",
];
for (const l of labels) check(`option: ${l}`, await text(l));
check(
	"court-rules link removed",
	!(await text("When court rules say consent is not needed")),
);

// P2-03: lack of capacity note
await pick("They lack mental capacity");
check(
	"S07c-3 capacity note shows",
	await text(
		"Being old does not on its own mean a person lacks mental capacity",
	),
);
await page.screenshot({ path: "/tmp/s07c3.png", fullPage: true });

// P2-04: practice direction warning, checkbox, error
await pick("Consent is not needed under a practice direction");
check("S07c-4 warning title", await text("Check before you pick this"));
check(
	"S07c-4 warning body",
	await text("This can delay your application by three days or more."),
);
check(
	"S07c-4 checkbox",
	await text("I have checked that this applies to this person"),
);
await page.getByRole("button", { name: "Add person" }).click();
await page.waitForTimeout(400);
check(
	"S07c-4 error shows",
	await text(
		"Confirm that this applies to this person, or pick another reason.",
	),
);
await page.screenshot({ path: "/tmp/s07c4-error.png", fullPage: true });
await page
	.getByText("I have checked that this applies to this person")
	.click({ force: true });
await page.waitForTimeout(300);
check(
	"S07c-4 error clears after ticking",
	!(await text("Confirm that this applies to this person")),
);

// P2-02: not involved note + required box
await pick("They are not involved in the patient's care at all");
check(
	"S07c-2 weekend note",
	await text(
		"Visiting the patient counts as being involved, even if it is only on weekends.",
	),
);
check(
	"checkbox gone after switching reason",
	!(await text("I have checked that this applies")),
);
await page.getByRole("button", { name: "Add person" }).click();
await page.waitForTimeout(400);
check(
	"S07c-2 error shows",
	await text("Tell us why they are not involved in the patient's care."),
);
await page.screenshot({ path: "/tmp/s07c2-error.png", fullPage: true });

// P2-08: add-more reminder (not involved)
await page
	.locator("sgds-textarea[name='notInvolvedText']")
	.locator("textarea")
	.fill("They live in Malaysia now.");
await page.getByRole("button", { name: "Add person" }).click();
await page.waitForTimeout(600);
check(
	"not yet a reminder before 1.5s (still on form)",
	!(await text("The court may want to know more")),
);
await page.waitForTimeout(1300);
check(
	"reminder shows after check",
	await text("The court may want to know more"),
);
check(
	"reminder has role=status",
	(await page.locator("section[role=status]").count()) === 1,
);
check(
	"reminder topics (not involved)",
	await text("When this person last had contact with the patient"),
);
await page.screenshot({ path: "/tmp/p2-08.png", fullPage: true });
await page.getByRole("button", { name: "Add to my answer" }).click();
await page.waitForTimeout(300);
check(
	"Add to my answer closes reminder",
	!(await text("The court may want to know more")),
);
// second press goes through (shows once per box)
await page.getByRole("button", { name: "Add person" }).click();
await page.waitForTimeout(500);
check(
	"second Add sibling submits (back on overview)",
	await text("Tan Mei Hua"),
);

// Reminder: continue without adding, cannot reach
await openSibling();
await pick("I cannot reach them");
await pick("They live overseas and I cannot reach them");
await page
	.locator("sgds-textarea[name='whatTriedText']")
	.locator("textarea")
	.fill("I called her.");
await page.getByRole("button", { name: "Add person" }).click();
await page.waitForTimeout(2000);
check(
	"reminder (cannot reach) topics",
	await text("How you tried to reach them, such as by phone, email, or letter"),
);
await page.screenshot({ path: "/tmp/p2-08-reach.png", fullPage: true });
await page.getByRole("button", { name: "Continue without adding" }).click();
await page.waitForTimeout(500);
check(
	"Continue without adding submits",
	!(await text("Why can they not give consent?")),
);

await browser.close();
let failed = 0;
for (const r of results) {
	console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}`);
	if (!r.pass) failed++;
}
process.exit(failed ? 1 : 0);
