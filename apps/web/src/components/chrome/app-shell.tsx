"use client";
import type { ReactNode } from "react";
import {
	SgdsFooter,
	SgdsMainnav,
	SgdsMasthead,
} from "../../lib/sgds/dynamic-components";

export function AppShell({ children }: { children: ReactNode }) {
	return (
		<>
			<SgdsMasthead fluid />
			<SgdsMainnav fluid>
				<strong slot="brand">Starter</strong>
			</SgdsMainnav>
			<div className="app-shell-content">
				<main className="sgds-container">{children}</main>
			</div>
			<SgdsFooter />
		</>
	);
}
