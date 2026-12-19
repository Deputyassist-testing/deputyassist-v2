"use client";

import type { ReactNode } from "react";
import { B2Provider } from "../../lib/b2/b2-state";
import { SgdsMasthead } from "../../lib/sgds/dynamic-components";
import { B2Chat } from "./b2-chat";
import { B2Footer, B2TopBar } from "./b2-chrome";

export function B2Shell({ children }: { children: ReactNode }) {
	return (
		<B2Provider>
			<div
				className="b2-root"
				style={{
					display: "flex",
					flexDirection: "column",
					minHeight: "100vh",
					backgroundColor: "var(--sgds-surface-default)",
				}}
			>
				<SgdsMasthead fluid />
				<B2TopBar />
				<div
					style={{
						flex: "1 0 auto",
						display: "flex",
						flexDirection: "column",
						// The swipe moves pages sideways; never show a horizontal scrollbar.
						overflowX: "clip",
					}}
				>
					{children}
				</div>
				<B2Footer />
				<B2Chat />
			</div>
		</B2Provider>
	);
}
