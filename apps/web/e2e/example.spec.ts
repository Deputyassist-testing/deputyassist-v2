import { expect, test } from "@playwright/test";

test("submitting the example form with the failure sentinel shows an error", async ({
	page,
}) => {
	await page.goto("/example");
	await page.getByLabel(/name/i).fill("fail");
	await page.getByRole("radio", { name: /new application/i }).click();
	await page.getByRole("button", { name: /submit/i }).click();
	await expect(
		page.getByText("Something went wrong. Please try again."),
	).toBeVisible();
});

test("View details opens the drawer, and the drawer can be closed and reopened", async ({
	page,
}) => {
	await page.goto("/example");
	await page.getByRole("button", { name: /view details/i }).click();
	await expect(page.getByRole("dialog")).toBeVisible();

	// Closing via Escape routes through the same `requestClose()` ->
	// `onSgdsRequestClose`/`onSgdsAfterHide` handlers as the close button and
	// overlay click, which reset the React `drawerOpen` state to `false`.
	await page.keyboard.press("Escape");
	await expect(page.getByRole("dialog")).not.toBeVisible();

	// Reopening proves the state was genuinely reset, not just hidden by
	// CSS/animation.
	await page.getByRole("button", { name: /view details/i }).click();
	await expect(page.getByRole("dialog")).toBeVisible();
});
