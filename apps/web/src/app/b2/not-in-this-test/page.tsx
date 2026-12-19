"use client";

import { useRouter } from "next/navigation";
import { B2Main, pageMainStyle } from "../../../components/b2/b2-chrome";
import { SgdsButton, SgdsIcon } from "../../../lib/sgds/dynamic-components";

/*
 * Not in Figma. Buttons that lead outside the medical report flow land here
 * during the UT, so participants are not stuck (guess, handoff doc).
 */
export default function NotInThisTestPage() {
	const router = useRouter();
	return (
		<B2Main>
			<main
				className="b2-page-main"
				style={{ ...pageMainStyle, paddingTop: "56px", gap: "24px" }}
			>
				<h1
					className="b2-h1"
					tabIndex={-1}
					style={{
						margin: 0,
						fontWeight: 700,
						letterSpacing: "-0.4px",
						outline: "none",
					}}
				>
					This part is not in this test
				</h1>
				<p
					style={{
						margin: 0,
						fontSize: "16px",
						lineHeight: "24px",
						color: "var(--sgds-color-subtle)",
						maxWidth: "768px",
					}}
				>
					In this test, you can only try getting the medical report. Go back to
					carry on.
				</p>
				<div>
					<SgdsButton variant="outline" onClick={() => router.back()}>
						<SgdsIcon slot="leftIcon" name="arrow-left" />
						Go back
					</SgdsButton>
				</div>
			</main>
		</B2Main>
	);
}
