import type { ReactNode } from "react";

/**
 * The ported iFAMS pages. They keep the mock site's own look (Bootstrap 3 plus
 * the mock's stylesheet), so this layout deliberately does not load the SGDS
 * foundation CSS used by the Deputyship helper chat screens.
 */
export default function IfamsLayout({ children }: { children: ReactNode }) {
	return (
		<>
			<link
				rel="stylesheet"
				href="/ifams/css/bootstrap.min.css"
				precedence="ifams"
			/>
			<link
				rel="stylesheet"
				href="/ifams/assets/mock-BBRx_qua.css"
				precedence="ifams"
			/>
			<link
				rel="stylesheet"
				href="/ifams/css/ifams-added.css"
				precedence="ifams"
			/>
			{children}
		</>
	);
}
