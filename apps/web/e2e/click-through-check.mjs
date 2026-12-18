import { chromium } from "@playwright/test";

const BASE = process.env.BASE_URL ?? "http://localhost:3001";
const results = [];

function check(name, condition) {
	results.push({ name, pass: !!condition });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });

// Pick an option in an sgds-select by its name attribute and option label.
async function pickSgdsOption(name, optionLabel) {
	await page.locator(`sgds-select[name='${name}']`).click();
	await page
		.getByRole("menuitem", { name: optionLabel, exact: true })
		.first()
		.click();
	await page.waitForFunction((n) => {
		const el = document.querySelector(`sgds-select[name='${n}']`);
		return el && !el.hasAttribute("menuisopen");
	}, name);
}

// Get the medical report (Figma S06a to S06f, After UT report, 26 Nov).
// Guide steps change inside one card (no URL change), so steps are checked
// by the step title, not the URL. Buttons that need DeputyAssist to think
// show the working indicator for about 1.2s before the next card.
const stepTitle = () =>
	page.locator("h3[data-question-heading]").first().textContent();
const next = async () => {
	await page.getByRole("button", { name: "Next", exact: true }).click();
	await page.waitForTimeout(450);
};

// 1. Plan page -> "Start here" -> working indicator -> guide step 1.
await page.goto(`${BASE}/check-if-it-fits/medical-report-guide/plan`, {
	waitUntil: "networkidle",
});
await page.getByRole("button", { name: /^Start here/ }).click();
await page.waitForURL(/get-the-report\/step-1$/);
check(
	"Start here shows the working indicator",
	(await page.getByText("Working on your answer").count()) > 0,
);
await page.waitForTimeout(1600);
check(
	"Start here -> guide step 1",
	(await stepTitle()) === "Start with their own doctor",
);

// 2. Next through steps 1 -> 4 in place; Back and Next again.
await next();
check(
	"step 1 Next -> step 2",
	(await stepTitle()) === "Get ready before the visit",
);
await next();
check("step 2 Next -> step 3", (await stepTitle()) === "Go to the visits");
await next();
check(
	"step 3 Next -> step 4",
	(await stepTitle()) === "Find out who files the report",
);
await page.getByRole("button", { name: "Back", exact: true }).click();
await page.waitForTimeout(450);
check("step 4 Back -> step 3", (await stepTitle()) === "Go to the visits");
await next();

// 3. Branch A: "My doctor will file it on iFAMS" -> S06b.
await page
	.getByRole("button", { name: "My doctor will file it on iFAMS" })
	.click();
await page.waitForURL(/\/plan$/);
await page.waitForTimeout(1600);
const continueButton = page.getByRole("button", { name: /^Continue/ });
check("S06b shows Continue", await continueButton.isVisible());
check(
	"S06b echoes the doctor button as the user message",
	(await page
		.getByText("My doctor will file it on iFAMS", { exact: true })
		.count()) > 0,
);

// 4. Continue reopens the guide at the last step seen (step 4).
await continueButton.click();
await page.waitForURL(/get-the-report\/step-4$/);
await page.waitForTimeout(500);
check(
	"S06b Continue -> step 4",
	(await stepTitle()) === "Find out who files the report",
);

// 5. Branch B: file it yourself, through to Upload.
await page
	.getByRole("button", { name: "I will file it myself on iFAMS" })
	.click();
await page.waitForURL(/file-it-yourself\/step-1$/);
await page.waitForTimeout(1600);
check(
	"file it myself -> S06d step 1",
	(await stepTitle()) === "Get the signed report",
);
await next();
await next();
await next();
check("S06d step 4", (await stepTitle()) === "Wait for the report number");
await page.getByRole("button", { name: "Upload medical report" }).click();
await page.waitForURL(/\/upload$/);
await page.waitForTimeout(1600);

// 6. Upload: no file -> error; too big -> error; a file -> Added; Add report.
await page.getByRole("button", { name: "Add report" }).click();
await page.waitForTimeout(300);
check(
	"upload: no-file error",
	(await page
		.getByText("Add your medical report (Form 61) before you continue.")
		.count()) > 0,
);
const fileInput = page.locator('input[type="file"]');
await fileInput.setInputFiles({
	name: "form-61-scan.jpg",
	mimeType: "image/jpeg",
	buffer: Buffer.alloc(11 * 1024 * 1024),
});
await page.waitForTimeout(300);
check(
	"upload: too-big error",
	(await page
		.getByText("form-61-scan.jpg is too big. Each file must be 10 MB or less.")
		.count()) > 0,
);
await fileInput.setInputFiles({
	name: "form-61.pdf",
	mimeType: "application/pdf",
	buffer: Buffer.from("%PDF-1.4 fake form 61 content"),
});
await page.waitForTimeout(2000);
check(
	"upload: file shows Added",
	(await page.getByText("Added", { exact: true }).count()) > 0,
);
await page.getByRole("button", { name: "Add report" }).click();
await page.waitForURL(/\/plan$/, { timeout: 5000 });
check("upload: Add report -> plan", page.url().endsWith("/plan"));

// 7. Branch C: may not need a deputy.
await page.goto(
	`${BASE}/check-if-it-fits/medical-report-guide/get-the-report/step-4`,
	{
		waitUntil: "networkidle",
	},
);
await page
	.getByRole("button", {
		name: "The doctor says they can still make their own decisions",
	})
	.click();
await page.waitForURL(/may-not-need-deputy\/step-1$/);
await page.waitForTimeout(1600);
await next();
await next();
check("S06e step 3", (await stepTitle()) === "If things change");
check(
	"S06e shows Stop here panel",
	(await page.getByText("Stop here for now").count()) > 0,
);
await page.getByRole("button", { name: "Back to My plan" }).click();
await page.waitForURL(/\/plan$/);
check("S06e Back to My plan -> plan", page.url().endsWith("/plan"));

// 12. Your details: S06g -> S06h (1 deputy, no other deputy -> 2 steps, no
// address reveal), then Save and continue -> plan showing "Done"/"Edit".
await page.goto(`${BASE}/check-if-it-fits/your-details/applicant`, {
	waitUntil: "networkidle",
});
check(
	"your-details applicant: shows Step 1 of 2 (no other deputy)",
	(await page.getByText("Step 1 of 2").count()) > 0,
);
// Fields start blank: fill them before continuing.
await pickSgdsOption("applicantSalutation", "Ms");
await page.getByLabel("Email address").fill("rachel.tan@example.com");
await page.getByRole("button", { name: "Save and continue" }).click();
await page.waitForURL(/your-details\/person$/);
check("applicant Save and continue -> person", page.url().endsWith("/person"));

check(
	"person: shows Step 2 of 2 (no other deputy)",
	(await page.getByText("Step 2 of 2").count()) > 0,
);

// Fill required fields, then toggle "No, it is different" to reveal address fields.
await pickSgdsOption("personSalutation", "Mdm");
await page.getByLabel("Full name, as on their NRIC").fill("Tan Mei Ling");
await page.getByLabel("NRIC number").fill("S1234567D");
await page.getByLabel("Date of birth").click();
await page.getByLabel("Date of birth").pressSequentially("02/08/1951");
await page.getByLabel("Date of birth").blur();
await page.waitForTimeout(300);
await pickSgdsOption("personNationality", "Singapore citizen");
await page
	.getByText("No, it is different", { exact: false })
	.click({ force: true });
await page.waitForTimeout(300);
const postalCodeField = page.getByLabel("Postal code");
check(
	"person: address reveal shows Postal code field after selecting 'No'",
	await postalCodeField.isVisible(),
);
await postalCodeField.fill("521123");
await page
	.getByLabel("Block and street name")
	.fill("Blk 123 Tampines Street 11");

await page.getByRole("button", { name: "Save and continue" }).click();
await page.waitForURL(/\/plan$/);
check(
	"person Save and continue (1 deputy) -> plan directly (skips other-deputy)",
	page.url().endsWith("/plan"),
);
check(
	"plan shows 'Done' badge for Your details after completing the flow",
	(await page.getByText("Done", { exact: true }).count()) > 0,
);
check(
	"plan shows 'Edit' button for Your details after completing the flow",
	(await page.getByRole("button", { name: "Edit" }).count()) > 0,
);

// 13. S06i (other-deputy) in isolation: direct nav always shows "Step 3 of
// 3" (fixed, since this route is only reachable when otherDeputy === "yes"),
// and Save and continue validates required fields before proceeding.
await page.goto(`${BASE}/check-if-it-fits/your-details/other-deputy`, {
	waitUntil: "networkidle",
});
check(
	"other-deputy: shows Step 3 of 3",
	(await page.getByText("Step 3 of 3").count()) > 0,
);
await page.getByRole("button", { name: "Save and continue" }).click();
await page.waitForTimeout(300);
check(
	"other-deputy: validation blocks continue when empty",
	page.url().endsWith("/other-deputy"),
);

await page.getByRole("textbox", { name: "Salutation" }).click();
await page.getByRole("menuitem", { name: "Mr", exact: true }).click();
await page.getByLabel("Full name, as on their NRIC").fill("Lim Wei Jie");
await page.getByLabel("NRIC number").fill("S9876543A");
await page.getByLabel("Date of birth").click();
await page.getByLabel("Date of birth").pressSequentially("15/06/1980");
await page.getByLabel("Date of birth").blur();
await page.waitForTimeout(300);
await page.getByLabel("Mobile number").fill("91234567");
await page.getByText("Together only", { exact: true }).click({ force: true });
await page.getByRole("textbox", { name: "How are they related to" }).click();
await page.getByRole("menuitem", { name: "Child" }).click();

await page.getByRole("button", { name: "Save and continue" }).click();
await page.waitForURL(/\/plan$/);
check(
	"other-deputy Save and continue (all fields filled) -> plan",
	page.url().endsWith("/plan"),
);

await browser.close();

let failed = 0;
for (const { name, pass } of results) {
	console.log(`${pass ? "PASS" : "FAIL"} - ${name}`);
	if (!pass) failed++;
}
console.log(`\n${results.length - failed}/${results.length} passed`);
if (failed > 0) process.exitCode = 1;
