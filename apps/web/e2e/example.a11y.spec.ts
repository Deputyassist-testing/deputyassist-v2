import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("/example has no serious or critical accessibility violations", async ({
	page,
}) => {
	await page.goto("/example");
	const results = await new AxeBuilder({ page }).analyze();
	const seriousOrWorse = results.violations.filter((violation) =>
		["serious", "critical"].includes(violation.impact ?? ""),
	);
	expect(seriousOrWorse).toEqual([]);
});
