"use client";

import { useRouter } from "next/navigation";
import {
	ApplyButtons,
	ApplyCard,
	ApplyShell,
	ReviewRowItem,
} from "../../../../components/check-if-it-fits/apply-shell";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import { useApplyValues } from "../../../../lib/check-if-it-fits/apply-values";

export function Part4PageContent() {
	const router = useRouter();
	const { go } = useApplyRouting();
	const { part4Rows } = useApplyValues();

	return (
		<ApplyShell
			part={4}
			chatMessage="Part 4 lists the people who need to give consent. We took them from step 2."
			footerNote="You do not need to contact anyone now. The court asks each person for consent after you submit."
		>
			<ApplyCard
				eyebrow="PART 4 OF 6 · RELEVANT PERSONS AND CONSENT"
				title="Check the people we added"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					{part4Rows.map((row) => (
						<ReviewRowItem
							key={row.key}
							label={row.label}
							value={row.value}
							note={row.note}
							editAriaLabel={`Edit ${row.label.toLowerCase()}`}
							// Part 4 has no edit drawer in Figma, so Edit goes to the
							// Relevant persons screens from step 2.
							onEdit={
								row.editHref ? () => router.push(row.editHref ?? "") : undefined
							}
						/>
					))}
				</div>
				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part3)}
					onNext={() => go(APPLY_ROUTES.part5Questions)}
				/>
			</ApplyCard>
		</ApplyShell>
	);
}
