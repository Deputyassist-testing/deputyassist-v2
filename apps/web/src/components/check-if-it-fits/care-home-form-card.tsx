"use client";

import { useState } from "react";
import type { CareHome } from "../../lib/check-if-it-fits/relevant-persons-state";
import { SgdsButton, SgdsIcon } from "../../lib/sgds/dynamic-components";
import { TextField } from "../form/fields";
import { cardStyle } from "./check-if-it-fits-shell";
import { ExpandIn } from "./expand-in";
import {
	CARE_HOME_NAME_REQUIRED_ERROR,
	HAS_CARE_HOME_REQUIRED_ERROR,
} from "./relevant-persons-field-options";
import { followUpPanelStyle, TileRadioGroup } from "./tile-options";

/** Add care home — see S07f: "Is the patient living in a nursing home or care home?" */
export function CareHomeFormCard({
	careHome,
	onChange,
	onCancel,
	onSubmit,
}: {
	careHome: CareHome;
	onChange: (value: Partial<CareHome>) => void;
	onCancel: () => void;
	onSubmit: () => void;
}) {
	const [errors, setErrors] = useState<Record<string, string | undefined>>({});

	const handleSubmit = () => {
		const nextErrors: Record<string, string | undefined> = {};
		if (careHome.hasCareHome === "") {
			nextErrors.hasCareHome = HAS_CARE_HOME_REQUIRED_ERROR;
		} else if (careHome.hasCareHome === "yes" && careHome.name.trim() === "") {
			nextErrors.name = CARE_HOME_NAME_REQUIRED_ERROR;
		}

		if (Object.values(nextErrors).some(Boolean)) {
			setErrors(nextErrors);
			return;
		}
		onSubmit();
	};

	return (
		// Figma Family consent Motion table: the card swaps in place with a
		// 200ms ease-out fade.
		<div className="da-fade-200" style={cardStyle}>
			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					RELEVANT PERSONS · STEP 1 OF 2
				</p>
				<h2
					style={{
						fontSize: "22px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Add a care home
				</h2>
				<p
					style={{
						fontSize: "16px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					The court sends the home a notice. The home does not need to give
					consent.
				</p>
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				<p
					style={{
						fontSize: "16px",
						fontWeight: 600,
						color: "var(--sgds-form-color-default)",
						margin: 0,
					}}
				>
					Is the patient living in a nursing home or care home?
				</p>
				<TileRadioGroup
					name="hasCareHome"
					ariaLabel="Is the patient living in a nursing home or care home?"
					value={careHome.hasCareHome}
					onChange={(value) => {
						onChange({ hasCareHome: value as "yes" | "no" });
						setErrors((prev) => ({ ...prev, hasCareHome: undefined }));
					}}
					error={errors.hasCareHome}
					errorPosition="below"
					options={[
						{ value: "yes", label: "Yes" },
						{ value: "no", label: "No" },
					]}
				/>
				{/* Figma S07f (9 Dec): "Name of the home" shows after Yes, in the
            follow-up panel 12px under the tiles. */}
				{careHome.hasCareHome === "yes" ? (
					<ExpandIn>
						<div style={followUpPanelStyle}>
							<TextField
								label="Name of the home"
								name="careHomeName"
								value={careHome.name}
								hintText="For example, Sunrise Nursing Home."
								onChange={(value) => {
									onChange({ name: value });
									setErrors((prev) => ({ ...prev, name: undefined }));
								}}
								invalid={Boolean(errors.name)}
								invalidFeedback={errors.name}
							/>
						</div>
					</ExpandIn>
				) : null}
			</div>

			<div style={{ display: "flex", gap: "12px" }}>
				<SgdsButton variant="outline" ariaLabel="Cancel" onClick={onCancel}>
					Cancel
				</SgdsButton>
				<SgdsButton
					variant="primary"
					ariaLabel="Add care home"
					onClick={handleSubmit}
				>
					<SgdsIcon slot="leftIcon" name="plus" />
					Add care home
				</SgdsButton>
			</div>
		</div>
	);
}
