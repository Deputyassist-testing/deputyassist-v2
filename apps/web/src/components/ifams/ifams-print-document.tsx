"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { attachIfamsBehaviours } from "../../lib/ifams/ifams-behaviours";
import { loadIfamsFormData } from "../../lib/ifams/ifams-form-data";
import type { IfamsPageId } from "../../lib/ifams/ifams-pages";

/**
 * The same CSS rules the mock keeps on <body data-page=…>, moved onto each
 * sheet (all pages share one body here). Plus: no buttons, one sheet per page.
 */
const PRINT_CSS = `
[data-ifams-sheet="page4"] #mainForm .control-label{font-weight:400}
.ifams-sheet{break-after:page}
.ifams-sheet:last-child{break-after:auto}
.ifams-sheet .app-actions,
.ifams-sheet .app-footer-divider,
.ifams-sheet .ifams-footer,
.ifams-sheet .ifams-declaration__submit{display:none!important}
`;

type Sheet = { id: IfamsPageId; node: ReactNode };

export function IfamsPrintDocument({ sheets }: { sheets: Sheet[] }) {
	const refs = useRef<Record<string, HTMLDivElement | null>>({});
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const data = loadIfamsFormData();
		const stops: Array<() => void> = [];
		for (const sheet of sheets) {
			const root = refs.current[sheet.id];
			if (!root) continue;
			stops.push(
				attachIfamsBehaviours(sheet.id, root, data, {
					navigate: () => {},
					exit: () => {},
					readOnly: true,
				}),
			);
		}
		setReady(true);
		// Browser fallback: ?print=1 opens the print dialog once everything is drawn.
		if (new URLSearchParams(window.location.search).get("print") === "1") {
			window.setTimeout(() => window.print(), 300);
		}
		return () => {
			for (const stop of stops) stop();
		};
	}, [sheets]);

	return (
		<div data-ifams-print-ready={ready ? "true" : "false"}>
			<style>{PRINT_CSS}</style>
			{sheets.map((sheet) => (
				<div
					key={sheet.id}
					className="ifams-sheet"
					data-ifams-sheet={sheet.id}
					ref={(el) => {
						refs.current[sheet.id] = el;
					}}
				>
					{sheet.node}
				</div>
			))}
		</div>
	);
}
