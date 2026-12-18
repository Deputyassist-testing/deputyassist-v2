// Click-through of "Check if it fits" after S04-10 (16 Dec 2026): all three
// answers, the S04-1E / S04-4E notices, the standard reply and every error.
// Run with the app on localhost:3000: node e2e/check-if-it-fits-routes-check.mjs
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = process.env.BASE ?? "http://localhost:3000";
const OUT = process.env.SHOTS;
if (OUT) mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(
	process.env.CHROME ? { executablePath: process.env.CHROME } : {},
);
const page = await browser.newPage({ viewport: { width: 1440, height: 2000 } });
const consoleErrors = [];
page.on("pageerror", (error) => consoleErrors.push(String(error)));

let failed = 0;
const check = (name, ok, detail = "") => {
	if (!ok) failed += 1;
	console.log(`${ok ? "PASS" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
};
const shot = async (name) => {
	if (!OUT) return;
	await page.waitForTimeout(500);
	await page.screenshot({ path: `${OUT}/${name}.png` });
};
const button = (name) =>
	page.locator("main").getByRole("button", { name, exact: true }).last();
const press = async (name) => {
	await button(name).click();
	await page.waitForTimeout(350);
};
const pick = async (label) => {
	await page.locator("main").getByText(label, { exact: true }).first().click();
	await page.waitForTimeout(150);
};
const sees = async (name, text) => {
	let ok = true;
	try {
		await page
			.locator("main")
			.getByText(text)
			.first()
			.waitFor({ timeout: 15000 });
	} catch {
		ok = false;
	}
	check(name, ok, `did not see "${text}" at ${page.url()}`);
};
const at = async (name, path) => {
	let ok = true;
	try {
		await page.waitForURL((url) => (url.pathname + url.search).endsWith(path), {
			timeout: 15000,
		});
	} catch {
		ok = false;
	}
	check(name, ok, `at ${page.url()}`);
};
const errorHasFocus = async (name, text) => {
	await sees(`${name} shows`, text);
	const focused = await page.evaluate(
		() => document.activeElement?.textContent ?? "",
	);
	check(`${name} takes focus`, focused.includes(text), `focus on "${focused}"`);
};

// S04-0 and S04-2
await page.goto(`${BASE}/welcome`, { waitUntil: "networkidle" });
await sees("S04-0 new heading", "Three things to know about DeputyAssist");
await press("Start");
await errorHasFocus(
	"S04-0 error",
	"Tick the box to confirm that you understand.",
);
await shot("s04-0-error");
await page.locator("main sgds-checkbox").click();
await press("Start");
await at("S04-0 to S04-2", "/before-you-start");
await sees("S04-2 heading", "Four requirements before you apply");
await press("Continue");
await errorHasFocus("S04-2 error", "Select if you meet all four requirements.");
await shot("s04-2-error");
await pick("No, I do not meet one or more of them");
await press("Continue");
await sees("S04-2E new row", "The patient is under 18");
await shot("s04-2e");
await press("Back to the requirements");
await at("S04-2E back", "/before-you-start");
await sees("S04-2 again", "Four requirements before you apply");
await pick("Yes, I meet all four requirements");
await press("Continue");

// S04-10
await at("S04-2 Yes to S04-10", "/two-ways-to-apply");
await sees("S04-10 question", "Which one describes you?");
await shot("s04-10");
await press("Continue");
await errorHasFocus("S04-10 error", "Select the answer that describes you.");
await shot("s04-10-error");
await page
	.getByRole("link", { name: "Preview the orders (optional)" })
	.last()
	.click();
await at("S04-10 to order preview", "/preview-orders");
await shot("s04-9");
await press("Back");
await at("Order preview back to S04-10", "/two-ways-to-apply");

// Keyboard only: Tab to the tiles, then Space and the arrow keys choose.
await press("Continue");
const chosen = () =>
	page.evaluate(
		() => document.querySelector("main sgds-radio[checked]")?.value ?? "",
	);
await page.keyboard.press("Tab");
await page.keyboard.press("Space");
await page.waitForTimeout(200);
check("Space chooses the first tile", (await chosen()) === "all-apply");
await page.keyboard.press("ArrowDown");
await page.waitForTimeout(200);
check("Arrow Down moves to the next tile", (await chosen()) === "not-apply");

// One or more do not apply
await sees("S04-10 ready", "Which one describes you?");
await pick("One or more do not apply. Show me the standard application.");
await press("Continue");
await sees("Standard reply", "What the standard application covers");
check(
	"Standard card takes focus",
	(await page.evaluate(() => document.activeElement?.textContent)) ===
		"What the standard application covers",
);
await shot("s04-10-standard");
await press("Back");
await sees("Standard back to S04-10", "Which one describes you?");

// All four apply: four questions, then step 2
await pick("All four apply. I want to make the simplified application.");
await press("Continue");
await at("All four to S04-1", "/relationship");
await sees("S04-1 four-question reply", "I will ask you four questions");
await sees("S04-1 of 4", "Question 1 of 4");
await shot("s04-1-of-4");
await press("Continue");
await errorHasFocus(
	"S04-1 error",
	"Select how you are related to the patient.",
);
await pick("Not related");
await page.waitForTimeout(400);
await pick("Professional deputy");
await press("Continue");
await at("Professional deputy skips S04-1E", "/tasks");
await sees("S04-3 of 4", "Question 2 of 4");
await sees("S04-3 show six more", "Show six more");
await press("Continue");
await errorHasFocus("S04-3 error", "Select at least one thing you need to do.");
await press("Back");
await at("S04-3 back", "/relationship");
await page.waitForTimeout(400);
await pick("Friend, in-law, or someone else");
await page.locator("main sgds-input input").fill("Family friend");
await shot("s04-1-not-related");
await press("Continue");
await at("Friend to S04-1E", "/may-not-fit?from=relationship");
await sees("S04-1E of 4", "Question 1 of 4");
await shot("s04-1e");
await press("See the standard application");
await sees("S04-1E standard", "What the standard application covers");
await press("Back");
await sees("S04-1E back", "The simplified application may not fit");
await press("Change my answer");
await at("S04-1E change my answer", "/relationship");
check(
	"Change my answer keeps the answer",
	(await page.locator("main sgds-input input").inputValue()) ===
		"Family friend",
);
await press("Continue");
await at("S04-1E again", "/may-not-fit?from=relationship");
await press("Continue");
await at("S04-1E continue", "/tasks");
await sees("S04-3 ready", "Show six more");
await pick("Manage their bank accounts or pay their bills");
await press("Continue");
await at("S04-3 skips to S04-7", "/other-deputy");
await sees("S04-7 of 4", "Question 3 of 4");
await press("Continue");
await errorHasFocus(
	"S04-7 error",
	"Select if anyone else will be a deputy with you.",
);
await pick("Yes");
await sees("S04-7 reveal", "What we need from the other deputy");
await press("Continue");
await at("S04-7 to S04-8", "/medical-report");
await sees("S04-8 four-question reply", "Next, you will prepare four things");
await sees("S04-8 of 4", "Question 4 of 4");
await shot("s04-8-of-4");
await press("Continue");
await errorHasFocus("S04-8 error", "Select if you have the medical report.");
await press("Back");
await at("S04-8 back", "/other-deputy");
await sees("S04-7 ready", "Question 3 of 4");
await press("Continue");
await at("S04-8 again", "/medical-report");
await pick("No, I do not have it yet");
await press("Continue");
await at("Four questions end at step 2", "/medical-report-guide/plan");

// Step 1 summary from the left panel, after the short route
// The row's text sits on top of the link, so click where a user would.
await page
	.locator("aside, nav, body")
	.getByText("Check if it fits")
	.first()
	.click();
await at("Left panel opens the step 1 summary", "/compare-choose");
await sees("Summary ready", "Compare the two ways to apply");
check(
	"Skipped questions are not shown as missing",
	(await page.getByText("Not answered yet").count()) === 0,
);
await shot("s05-after-4");
await press("Continue");
await at("Summary continues to step 2", "/medical-report-guide/plan");

// I am not sure: seven questions, then S05-v3
await page.goto(`${BASE}/check-if-it-fits/two-ways-to-apply`, {
	waitUntil: "networkidle",
});
await sees("S04-10 fresh", "Which one describes you?");
await pick("I am not sure. Ask me a few questions.");
await press("Continue");
await sees("S04-1 seven-question reply", "I will ask you seven questions");
await sees("S04-1 of 7", "Question 1 of 7");
await pick("Close family");
await page.waitForTimeout(400);
await page.locator("main sgds-select").click();
await page
	.locator("sgds-select-option:visible", { hasText: "Daughter" })
	.last()
	.click();
await press("Continue");
await sees("S04-3 of 7", "Question 2 of 7");
await pick("Use their CPF or government benefits");
await press("Show six more");
await shot("s04-3");
await press("Continue");
await sees("S04-4 of 7", "Question 3 of 7");
await press("Continue");
await errorHasFocus("S04-4 error", "Select the total value of the assets.");
await shot("s04-4-error");
await pick("More than $80,000");
await press("Continue");
await at("S04-4 over the limit", "/may-not-fit?from=assets");
await sees("S04-4E of 7", "Question 3 of 7");
await shot("s04-4e");
await press("See the standard application");
await sees("S04-4E standard", "What the standard application covers");
await press("Back");
await press("Continue");
await sees("S04-5 of 7", "Question 4 of 7");
await press("Continue");
await errorHasFocus(
	"S04-5 error",
	"Select how much of their CPF you plan to manage.",
);
await pick("More than $60,000");
await press("Continue");
await at("S04-5 over the limit", "/may-not-fit?from=cpf");
await press("Continue");
await sees("S04-6 of 7", "Question 5 of 7");
await press("Continue");
await errorHasFocus(
	"S04-6 error",
	"Select if the relevant persons will give consent.",
);
await pick("Someone cannot be reached");
await press("Continue");
await sees("S04-7 of 7", "Question 6 of 7");
await pick("Yes");
await shot("s04-7-yes");
await press("Continue");
await sees("S04-8 of 7", "Question 7 of 7");
await sees("S04-8 reply", "compare the two ways to apply, then choose one");
await pick("Yes, I have it");
await press("Continue");
await at("Seven questions end at S05-v3", "/compare-choose");
await sees("S05-v3 heading", "Compare the two ways to apply");
await shot("s05");
await press("Continue");
await errorHasFocus(
	"S05-v3 error",
	"Select which application you want to make.",
);
// The table uses the same words, so take the tile at the bottom.
await page.getByText("Standard application", { exact: true }).last().click();
await press("Continue");
await sees("S05-v3 standard", "You cannot make it on DeputyAssist");
await press("Back to the comparison");
await sees("S05-v3 back", "Which application do you want to make?");
await page.getByText("Simplified application", { exact: true }).last().click();
await press("Continue");
await at("S05-v3 to step 2", "/medical-report-guide/upload");

check("No page errors", consoleErrors.length === 0, consoleErrors.join(" | "));
console.log(failed === 0 ? "\nAll passed" : `\n${failed} failed`);
await browser.close();
process.exit(failed === 0 ? 0 : 1);
