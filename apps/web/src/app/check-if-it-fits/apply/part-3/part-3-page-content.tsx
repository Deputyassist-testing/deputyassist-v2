"use client";

import { useEditDrawer } from "../../../../components/check-if-it-fits/apply-edit";
import {
	ApplyButtons,
	ApplyCard,
	ApplyShell,
	ReviewRowItem,
} from "../../../../components/check-if-it-fits/apply-shell";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import { useApplyValues } from "../../../../lib/check-if-it-fits/apply-values";

export function Part3PageContent() {
	const { go } = useApplyRouting();
	const { part3Rows } = useApplyValues();
	const { openEdit, drawer } = useEditDrawer();

	return (
		<ApplyShell
			part={3}
			chatMessage="Part 3 is about the patient. We filled in all of it from your answers."
			footerNote="If anything is not correct, select Edit and change it here."
		>
			<ApplyCard
				eyebrow="PART 3 OF 6 · THE PATIENT’S DETAILS"
				title="Check what we filled in"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					{part3Rows.map((row) => (
						<ReviewRowItem
							key={row.key}
							label={row.label}
							value={row.value}
							note={row.note}
							editAriaLabel={`Edit ${row.label.toLowerCase()}`}
							onEdit={
								row.editKey ? () => openEdit(row.editKey ?? "") : undefined
							}
						/>
					))}
				</div>
				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part2)}
					onNext={() => go(APPLY_ROUTES.part4)}
				/>
			</ApplyCard>
			{drawer}
		</ApplyShell>
	);
}
