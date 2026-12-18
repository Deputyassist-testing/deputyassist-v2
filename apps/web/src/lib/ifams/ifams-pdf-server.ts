import {
	IFAMS_SESSION_KEYS,
	type IfamsSessionState,
} from "./ifams-session-state";

/**
 * Draws the PDF of the filled-in iFAMS pages.
 *
 * PROTOTYPE ONLY: it opens the app's own /ifams/print page in a headless
 * Chromium (Playwright) and prints it. In the real product iFAMS itself
 * produces this PDF, so none of this goes to the dev team.
 */

export type IfamsPdfResult =
	| { ok: true; pdf: Buffer }
	| { ok: false; reason: string };

const HEADER_TEMPLATE = `<div style="width:100%;font-family:Arial,sans-serif;font-size:9px;color:#7a1f2b;padding:0 24px;text-align:right;">Draft, not yet sent to the court</div>`;
const FOOTER_TEMPLATE = `<div style="width:100%;font-family:Arial,sans-serif;font-size:9px;color:#666;padding:0 24px;text-align:right;">Page <span class="pageNumber"></span> of <span class="totalPages"></span></div>`;

export async function renderIfamsPdf(
	origin: string,
	state: IfamsSessionState,
): Promise<IfamsPdfResult> {
	let playwright: typeof import("@playwright/test");
	try {
		playwright = await import("@playwright/test");
	} catch {
		return { ok: false, reason: "Playwright is not installed on this server." };
	}

	const executablePath = process.env.IFAMS_PDF_CHROMIUM_PATH || undefined;
	let browser: Awaited<ReturnType<typeof playwright.chromium.launch>>;
	try {
		browser = await playwright.chromium.launch({ executablePath });
	} catch (error) {
		return {
			ok: false,
			reason: `Chromium could not start (${error instanceof Error ? error.message.split("\n")[0] : "unknown error"}). Set IFAMS_PDF_CHROMIUM_PATH to a Chromium or headless shell.`,
		};
	}

	try {
		const context = await browser.newContext({
			viewport: { width: 1100, height: 1400 },
		});
		const entries = IFAMS_SESSION_KEYS.flatMap((key) =>
			state[key] === undefined ? [] : [[key, state[key]] as const],
		);
		await context.addInitScript((pairs) => {
			for (const [key, value] of pairs) {
				window.sessionStorage.setItem(key, value);
			}
		}, entries);
		const page = await context.newPage();
		await page.goto(`${origin}/ifams/print`, { waitUntil: "networkidle" });
		await page.waitForSelector('[data-ifams-print-ready="true"]', {
			timeout: 30_000,
		});
		// Screen styles, not print styles: Bootstrap's print rules strip colours and backgrounds.
		await page.emulateMedia({ media: "screen" });
		const pdf = await page.pdf({
			format: "A4",
			// 0.72 makes the page lay out at about 1100px wide, the desktop layout of the mock.
			scale: 0.72,
			printBackground: true,
			displayHeaderFooter: true,
			headerTemplate: HEADER_TEMPLATE,
			footerTemplate: FOOTER_TEMPLATE,
			margin: { top: "28px", bottom: "28px", left: "0", right: "0" },
		});
		return { ok: true, pdf };
	} catch (error) {
		return {
			ok: false,
			reason:
				error instanceof Error
					? error.message.split("\n")[0]
					: "The PDF could not be drawn.",
		};
	} finally {
		await browser.close();
	}
}
