import { chromium } from "@playwright/test";

const BASE = "http://127.0.0.1:3001";
const results = [];

function check(name, condition) {
	results.push({ name, pass: !!condition });
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 1024 } });

// 1. Default overview screen.
await page.goto(`${BASE}/check-if-it-fits/relevant-persons/overview`, {
	waitUntil: "networkidle",
});
check(
	"overview shows 'Who needs to give consent?' heading",
	(await page.getByText("Who needs to give consent?").count()) > 0,
);
check(
	"overview shows David Tan row",
	(await page.getByText("David Tan").count()) > 0,
);

// 2. Edit David Tan (existing Myinfo child), then Cancel back to overview.
await page.getByRole("button", { name: "Edit David Tan" }).click();
check(
	"edit David Tan form shows his full name prefilled",
	(await page
		.locator("sgds-input[name='relevantPersonFullName']")
		.getAttribute("value")) === "David Tan",
);
await page.getByRole("button", { name: "Cancel" }).click();
check(
	"Cancel returns to overview",
	(await page.getByText("Who needs to give consent?").count()) > 0,
);

// 3. Add a sibling flow + successor deputy reveal, then submit.
await page.getByRole("button", { name: "Add a sibling" }).click();
check(
	"add-sibling form shows 'Can this person give consent?'",
	(await page.getByText("Can this person give consent?").count()) > 0,
);
await page.getByLabel("Full name").fill("Tan Siew Lan");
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
	.getByText("Yes, they can give consent", { exact: true })
	.click({ force: true });
await page.getByLabel("Email address").fill("siewlan.tan@example.com");
await page
	.getByText("Yes, as a successor deputy", { exact: true })
	.click({ force: true });
check(
	"successor deputy reveal shown for sibling form",
	(await page.getByText("Should this person take over as deputy").count()) > 0,
);
await page.getByRole("button", { name: "Add person" }).click();
check(
	"sibling added, shows in 'Their brothers and sisters' group",
	(await page.getByText("Tan Siew Lan").count()) > 0,
);

// 4. Remove the sibling -> confirm modal -> Cancel keeps them.
await page.getByRole("button", { name: "Remove this person" }).click();
check(
	"remove modal shows 'Remove Tan Siew Lan?'",
	(await page.getByText("Remove Tan Siew Lan?").count()) > 0,
);
await page.getByRole("button", { name: "Cancel" }).click();
check(
	"Cancel on remove modal keeps the sibling listed",
	(await page.getByText("Tan Siew Lan").count()) > 0,
);

// 5. Remove again, this time confirm -> sibling gone.
await page.getByRole("button", { name: "Remove this person" }).click();
await page.getByRole("button", { name: "Remove Tan Siew Lan" }).last().click();
check(
	"Remove on modal removes the sibling",
	(await page.getByText("Tan Siew Lan").count()) === 0,
);
check(
	"empty state shown again for siblings",
	(await page.getByText("No brothers or sisters added yet").count()) > 0,
);

// 6. Add other family (no dedicated Figma screen, placeholder form) -> Cancel.
await page.getByRole("button", { name: "Add a person" }).click();
check(
	"add-other-family form shows 'Add a person' heading",
	(await page.getByRole("heading", { name: "Add a person" }).count()) > 0,
);
await page.getByRole("button", { name: "Cancel" }).click();

// 7. Add a care home, fill, submit.
await page.getByRole("button", { name: "Add a care home" }).click();
await page.getByText("Yes", { exact: true }).click({ force: true });
await page.getByLabel("Name of the home").fill("Sunrise Nursing Home");
await page.getByRole("button", { name: "Add care home" }).click();
check(
	"care home added, shows in 'Nursing home or care home' group",
	(await page.getByText("Sunrise Nursing Home").count()) > 0,
);

// 8. Continue to check-and-confirm.
await page.getByRole("button", { name: "Continue" }).click();
await page.waitForURL(/check-and-confirm$/);
check(
	"navigated to check-and-confirm",
	page.url().endsWith("/check-and-confirm"),
);
check(
	"check-and-confirm shows all 5 declarations",
	(await page.locator("sgds-checkbox").count()) === 5,
);

// 9. Continue without checking declarations -> validation error.
await page.getByRole("button", { name: "Continue" }).click();
check(
	"validation error shown when declarations unchecked",
	(await page.getByText("Tick all five boxes to continue.").count()) > 0,
);

// 10. Check all 5 declarations, continue -> should land on plan page with Done badge.
const checkboxes = page.locator("sgds-checkbox");
const count = await checkboxes.count();
for (let i = 0; i < count; i++) {
	await checkboxes.nth(i).click();
}
await page.getByRole("button", { name: "Continue" }).click();
await page.waitForURL(/\/plan$/);
check("continue after declarations -> plan page", page.url().endsWith("/plan"));
check(
	"plan page shows Relevant persons as Done",
	(await page.getByText("Done").count()) > 0,
);

await browser.close();

const failed = results.filter((r) => !r.pass);
for (const r of results) {
	console.log(`${r.pass ? "PASS" : "FAIL"} - ${r.name}`);
}
console.log(`\n${results.length - failed.length}/${results.length} passed`);
if (failed.length > 0) process.exit(1);
