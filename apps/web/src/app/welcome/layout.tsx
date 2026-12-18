import type { ReactNode } from "react";
import "../globals.css";
import { SgdsMasthead } from "../../lib/sgds/dynamic-components";

export default function WelcomeLayout({ children }: { children: ReactNode }) {
	return (
		<div
			style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
		>
			<SgdsMasthead fluid />
			{children}
		</div>
	);
}
