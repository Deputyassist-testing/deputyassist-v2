import type { Ref } from "react";
import { SgdsIcon } from "../../lib/sgds/dynamic-components";

export function QuestionErrorText({ message }: { message: string }) {
	return (
		<p
			role="alert"
			style={{
				fontSize: "14px",
				color: "var(--sgds-danger-color-default)",
				margin: 0,
			}}
		>
			{message}
		</p>
	);
}

/**
 * The bold, icon-led error row used at the top of an Orders card when a
 * required pick/tick is missing (S08a's error state, node 3472:26299, and
 * S08j-v2's "Pick at least 1 order to continue." row) — confirmed exact
 * treatment: a 20px exclamation-circle-fill icon + 16px semibold text, both
 * in the Figma-literal colour #af4546 (close to, but not exactly, the
 * --sgds-danger-color-default token used by QuestionErrorText above, so the
 * literal hex is kept here to match the screenshot precisely).
 */
export function QuestionErrorBanner({
	message,
	ref,
}: {
	message: string;
	/** Pass a ref to move focus to the error when it appears. */
	ref?: Ref<HTMLDivElement>;
}) {
	return (
		<div
			ref={ref}
			tabIndex={ref ? -1 : undefined}
			role="alert"
			style={{
				display: "flex",
				alignItems: "flex-start",
				gap: "8px",
				width: "100%",
			}}
		>
			<SgdsIcon
				name="exclamation-circle-fill"
				size="sm"
				// Centred on the first line when the message wraps (Figma 5063:50801).
				style={{ color: "#af4546", flexShrink: 0, marginTop: "4px" }}
			/>
			<p
				style={{
					fontSize: "16px",
					lineHeight: "24px",
					fontWeight: 600,
					color: "#af4546",
					margin: 0,
				}}
			>
				{message}
			</p>
		</div>
	);
}
