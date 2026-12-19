"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { attachIfamsBehaviours } from "../../lib/ifams/ifams-behaviours";
import { loadIfamsFormData } from "../../lib/ifams/ifams-form-data";
import type { IfamsPageId } from "../../lib/ifams/ifams-pages";

/** Where "Cancel & Exit" goes: back to the preview of the application in Deputyship helper. */
export const IFAMS_EXIT_ROUTE = "/check-if-it-fits/apply/preview";

/** True when the page is shown inside the Deputyship helper pane (the URL ends in ?embedded=1). */
export function readEmbeddedFlag(): boolean {
	return new URLSearchParams(window.location.search).get("embedded") === "1";
}

/** Message the pane listens for: "Cancel & Exit" was confirmed inside the iframe. */
export const IFAMS_CLOSE_MESSAGE = "ifams-close-request";

/**
 * One ported iFAMS page. The markup comes from a server component (children),
 * this wrapper fills it from the saved answers and switches the behaviours on.
 * The page stays hidden for a moment so the empty form never flashes.
 */
export function IfamsPage({
	page,
	children,
}: {
	page: IfamsPageId;
	children: ReactNode;
}) {
	const rootRef = useRef<HTMLDivElement>(null);
	const router = useRouter();
	const [ready, setReady] = useState(false);

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return;
		// The mock's stylesheet targets body[data-page=…] for a few rules.
		document.body.dataset.page = page;
		const embedded = readEmbeddedFlag();
		document.body.dataset.ifamsEmbedded = String(embedded);
		const stop = attachIfamsBehaviours(page, root, loadIfamsFormData(), {
			// Inside the pane every page keeps the ?embedded=1 marker.
			navigate: (path) => router.push(embedded ? `${path}?embedded=1` : path),
			exit: () => {
				if (embedded) {
					window.parent.postMessage(
						{ type: IFAMS_CLOSE_MESSAGE },
						window.location.origin,
					);
				} else {
					router.push(IFAMS_EXIT_ROUTE);
				}
			},
			embedded,
		});
		setReady(true);
		return () => {
			stop();
			delete document.body.dataset.page;
			delete document.body.dataset.ifamsEmbedded;
		};
	}, [page, router]);

	return (
		<div
			ref={rootRef}
			data-ifams-page={page}
			data-ifams-ready={ready ? "true" : "false"}
			style={ready ? undefined : { visibility: "hidden" }}
		>
			{children}
		</div>
	);
}
