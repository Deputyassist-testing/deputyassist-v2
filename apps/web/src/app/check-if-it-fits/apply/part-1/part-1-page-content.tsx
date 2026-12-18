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

export function Part1PageContent() {
	const { go } = useApplyRouting();
	const { part1Rows } = useApplyValues();
	const { openEdit, drawer } = useEditDrawer();

	return (
		<ApplyShell
			part={1}
			chatMessage="Check part 1. We filled in all of it from your answers."
			footerNote="If anything is not correct, select Edit and change it here."
		>
			<ApplyCard
				eyebrow="PART 1 OF 6 · APPLICATION DETAILS"
				title="Check what we filled in"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					{part1Rows.map((row) => (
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
					onBack={() => go(APPLY_ROUTES.start)}
					onNext={() => go(APPLY_ROUTES.part2)}
				/>
			</ApplyCard>
			{drawer}
		</ApplyShell>
	);
}
