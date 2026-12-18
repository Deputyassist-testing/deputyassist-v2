import { readIfamsSessionState } from "./ifams-session-state";

export type IfamsPdfOutcome = "downloaded" | "print-dialog";

/**
 * Downloads the filled-in iFAMS application as a PDF.
 * Asks the server to draw it. If the server cannot (no browser available),
 * falls back to the browser's own print dialog on the same pages, which looks
 * plainer (see docs/specs/designer-to-dev-handoff.md).
 */
export async function downloadIfamsPdf(): Promise<IfamsPdfOutcome> {
	try {
		const response = await fetch("/api/ifams-pdf", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ state: readIfamsSessionState() }),
		});
		if (response.ok) {
			const blob = await response.blob();
			const url = URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = url;
			link.download = "deputyship-application-draft.pdf";
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
			return "downloaded";
		}
	} catch {
		// fall through to the print dialog
	}
	const frame = document.createElement("iframe");
	frame.style.cssText =
		"position:fixed;width:1100px;height:1400px;left:-9999px;top:0;border:0";
	frame.setAttribute("aria-hidden", "true");
	frame.src = "/ifams/print?print=1";
	document.body.appendChild(frame);
	window.setTimeout(() => frame.remove(), 120_000);
	return "print-dialog";
}
