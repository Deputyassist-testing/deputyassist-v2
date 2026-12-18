"use client";

import { useSwipeNavigation } from "../../lib/motion/swipe";
import { SgdsButton } from "../../lib/sgds/dynamic-components";

export function QuestionNavigation({
	backHref,
	onContinue,
	continueDisabled = false,
	continueLabel = "Continue",
}: {
	backHref: string;
	onContinue: () => void;
	continueDisabled?: boolean;
	continueLabel?: string;
}) {
	const swipe = useSwipeNavigation();
	return (
		<div style={{ display: "flex", gap: "12px" }}>
			<SgdsButton
				variant="outline"
				ariaLabel="Back"
				onClick={() => swipe.back(backHref)}
			>
				Back
			</SgdsButton>
			<SgdsButton
				variant="primary"
				ariaLabel={continueLabel}
				disabled={continueDisabled}
				onClick={onContinue}
			>
				{continueLabel}
			</SgdsButton>
		</div>
	);
}
