import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const BASE = "http://localhost:3001";
const OUT_DIR = "/tmp/claude/screenshots";
mkdirSync(OUT_DIR, { recursive: true });

const routes = [
	[
		"get-the-report-step-1",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-1",
	],
	[
		"get-the-report-step-2",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-2",
	],
	[
		"get-the-report-step-3",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-3",
	],
	[
		"get-the-report-step-4",
		"/check-if-it-fits/medical-report-guide/get-the-report/step-4",
	],
	[
		"file-it-yourself-step-1",
		"/check-if-it-fits/medical-report-guide/file-it-yourself/step-1",
	],
	[
		"file-it-yourself-step-2",
		"/check-if-it-fits/medical-report-guide/file-it-yourself/step-2",
	],
	[
		"file-it-yourself-step-3",
		"/check-if-it-fits/medical-report-guide/file-it-yourself/step-3",
	],
	[
		"file-it-yourself-step-4",
		"/check-if-it-fits/medical-report-guide/file-it-yourself/step-4",
	],
	[
		"may-not-need-deputy-step-1",
		"/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-1",
	],
	[
		"may-not-need-deputy-step-2",
		"/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-2",
	],
	[
		"may-not-need-deputy-step-3",
		"/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-3",
	],
	["upload", "/check-if-it-fits/medical-report-guide/upload"],
	["plan", "/check-if-it-fits/medical-report-guide/plan"],
	["your-details-applicant", "/check-if-it-fits/your-details/applicant"],
	["your-details-person", "/check-if-it-fits/your-details/person"],
	["your-details-other-deputy", "/check-if-it-fits/your-details/other-deputy"],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });

const consoleErrors = [];
page.on("console", (msg) => {
	if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(String(err)));

for (const [name, path] of routes) {
	consoleErrors.length = 0;
	await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
	await page.waitForTimeout(400);
	await page.reload({ waitUntil: "networkidle" });
	await page.waitForTimeout(800);
	await page.screenshot({ path: `${OUT_DIR}/${name}.png`, fullPage: true });
	console.log(
		`${name}: ${consoleErrors.length} console errors`,
		consoleErrors.slice(0, 5),
	);
}

await browser.close();
