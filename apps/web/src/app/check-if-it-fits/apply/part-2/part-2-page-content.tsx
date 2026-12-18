"use client";

import { useState } from "react";
import {
	ApplyButtons,
	ApplyCard,
	ApplyEditDrawer,
	ApplyShell,
} from "../../../../components/check-if-it-fits/apply-shell";
import { TileRadioGroup } from "../../../../components/check-if-it-fits/tile-options";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import { SALUTATION_OPTIONS } from "../../../../components/check-if-it-fits/your-details-field-options";
import { SelectField, TextField } from "../../../../components/form/fields";
import { maskNric } from "../../../../lib/check-if-it-fits/apply-logic";
import { APPLY_ROUTES } from "../../../../lib/check-if-it-fits/apply-routes";
import {
	MOCK_MYINFO,
	useApply,
	useMyinfoDemoSwitch,
	type YesNo,
} from "../../../../lib/check-if-it-fits/apply-state";
import { SgdsButton, SgdsIcon } from "../../../../lib/sgds/dynamic-components";
import {
	FIELD_KINDS,
	validateField,
} from "../../../../lib/validation/field-kinds";

const sectionLabelStyle = {
	fontSize: "14px",
	fontWeight: 600,
	color: "var(--sgds-color-default)",
	margin: 0,
} as const;

function DetailsBox({
	rows,
	note,
	onEdit,
}: {
	rows: Array<[string, string]>;
	note: string;
	onEdit?: () => void;
}) {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				padding: "16px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
			}}
		>
			<dl
				style={{
					display: "grid",
					gridTemplateColumns: "132px 1fr",
					gap: "8px 0",
					margin: 0,
				}}
			>
				{rows.map(([label, value]) => (
					<div key={label} style={{ display: "contents" }}>
						<dt
							style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}
						>
							{label}
						</dt>
						<dd
							style={{
								fontSize: "16px",
								color: "var(--sgds-color-default)",
								margin: 0,
							}}
						>
							{value}
						</dd>
					</div>
				))}
			</dl>
			<p
				style={{
					fontSize: "14px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{note}
			</p>
			{onEdit ? (
				<div>
					<SgdsButton
						variant="ghost"
						ariaLabel="Edit your details"
						onClick={onEdit}
					>
						<SgdsIcon slot="leftIcon" name="edit" />
						Edit your details
					</SgdsButton>
				</div>
			) : null}
		</div>
	);
}

function DoneeQuestion({
	value,
	onChange,
	invalid,
}: {
	value: YesNo;
	onChange: (value: YesNo) => void;
	invalid: boolean;
}) {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
				<p
					style={{
						fontSize: "16px",
						fontWeight: 500,
						lineHeight: "20px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Are you already a deputy for someone else, or named as a donee in
					their Lasting Power of Attorney (LPA)?
				</p>
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					A donee is the person named in an LPA to make decisions for someone
					else.
				</p>
			</div>
			<TileRadioGroup
				name="applicantIsDeputyOrDonee"
				ariaLabel="Are you already a deputy for someone else, or named as a donee in their Lasting Power of Attorney?"
				value={value}
				onChange={(next) => onChange(next as YesNo)}
				hasFeedback={invalid}
				invalidFeedback="Select yes or no."
				controlPosition="end"
				labelWeight={600}
				options={[
					{ value: "yes", label: "Yes" },
					{ value: "no", label: "No" },
				]}
			/>
		</div>
	);
}

type ContactErrors = Partial<
	Record<
		"salutation" | "postalCode" | "blockAndStreet" | "email" | "mobile",
		string
	>
>;

function validateContact(contact: {
	salutation: string;
	postalCode: string;
	blockAndStreet: string;
	email: string;
	mobile: string;
}): ContactErrors {
	const errors: ContactErrors = {};
	if (!contact.salutation) errors.salutation = "Select a salutation.";
	if (!/^\d{6}$/.test(contact.postalCode.trim()))
		errors.postalCode = "Enter a 6-digit postal code.";
	if (!contact.blockAndStreet.trim())
		errors.blockAndStreet = "Enter your block and street name.";
	if (!/^\S+@\S+\.\S+$/.test(contact.email.trim()))
		errors.email = "Enter your email address, like name@example.com.";
	// Mobile is required here; an empty box gets the same error as a wrong one.
	if (contact.mobile.trim() === "") errors.mobile = FIELD_KINDS.mobile.error;
	else errors.mobile = validateField("mobile", contact.mobile);
	return errors;
}

export function Part2PageContent() {
	const { go } = useApplyRouting();
	useMyinfoDemoSwitch();
	const { usedMyinfo, contact, setContact, donee, setDonee } = useApply();
	const [errors, setErrors] = useState<ContactErrors>({});
	const [doneeInvalid, setDoneeInvalid] = useState(false);
	const [addressMessage, setAddressMessage] = useState<string | undefined>();

	const [drawerOpen, setDrawerOpen] = useState(false);
	const [draftEmail, setDraftEmail] = useState("");
	const [draftMobile, setDraftMobile] = useState("");
	const [drawerErrors, setDrawerErrors] = useState<ContactErrors>({});

	const handleFindAddress = () => {
		// Mock lookup: the prototype only knows the Figma sample postal code.
		if (contact.postalCode.trim() === "521123") {
			setContact({
				blockAndStreet: "Blk 123 Tampines Street 11",
			});
			setErrors((prev) => ({
				...prev,
				postalCode: undefined,
				blockAndStreet: undefined,
			}));
			setAddressMessage(undefined);
		} else {
			setAddressMessage(
				"We could not find that postal code. Check it and try again.",
			);
		}
	};

	const handleContinue = () => {
		if (!donee) {
			setDoneeInvalid(true);
			return;
		}
		if (!usedMyinfo) {
			const nextErrors = validateContact(contact);
			setErrors(nextErrors);
			if (Object.keys(nextErrors).length > 0) return;
		}
		go(APPLY_ROUTES.part3);
	};

	const openDrawer = () => {
		setDraftEmail(contact.email);
		setDraftMobile(contact.mobile);
		setDrawerErrors({});
		setDrawerOpen(true);
	};
	const saveDrawer = () => {
		const nextErrors = validateContact({
			...contact,
			email: draftEmail,
			mobile: draftMobile,
		});
		const relevant: ContactErrors = {
			email: nextErrors.email,
			mobile: nextErrors.mobile,
		};
		if (relevant.email || relevant.mobile) {
			setDrawerErrors(relevant);
			return;
		}
		setContact({ email: draftEmail.trim(), mobile: draftMobile.trim() });
		setDrawerOpen(false);
	};

	return (
		<ApplyShell
			part={2}
			chatMessage={
				usedMyinfo
					? "Check part 2. We filled in your details from Singpass and step 2. Answer one question."
					: "You chose not to use MyInfo. Type in your contact details. We use your postal code to find your address."
			}
		>
			<ApplyCard
				eyebrow="PART 2 OF 6 · YOUR DETAILS"
				title={
					usedMyinfo ? "Check your details" : "Check and finish your details"
				}
			>
				{usedMyinfo ? (
					<>
						<p style={sectionLabelStyle}>
							FROM SINGPASS, MYINFO AND YOUR ANSWERS
						</p>
						<DetailsBox
							rows={[
								["Salutation", contact.salutation],
								["Name", MOCK_MYINFO.name],
								["NRIC", maskNric(MOCK_MYINFO.nric)],
								["Date of birth", MOCK_MYINFO.dateOfBirth],
								["Nationality", MOCK_MYINFO.nationality],
								["Home address", MOCK_MYINFO.address],
								["Email", contact.email],
								["Mobile", contact.mobile],
							]}
							note="You can edit these here. Changing them here does not change your Singpass records."
							onEdit={openDrawer}
						/>
						<p style={sectionLabelStyle}>NEEDS YOU</p>
					</>
				) : (
					<>
						<p style={sectionLabelStyle}>FROM SINGPASS</p>
						<DetailsBox
							rows={[
								["Name", MOCK_MYINFO.name],
								["NRIC", maskNric(MOCK_MYINFO.nric)],
							]}
							note="From your Singpass login. You can edit these."
						/>
						<p style={sectionLabelStyle}>TYPE IN YOUR DETAILS</p>
						<div
							style={{ display: "flex", flexDirection: "column", gap: "24px" }}
						>
							<SelectField
								label="Salutation"
								name="applicantSalutation"
								value={contact.salutation}
								onChange={(value) => {
									setContact({ salutation: value });
									setErrors((prev) => ({ ...prev, salutation: undefined }));
								}}
								options={SALUTATION_OPTIONS}
								invalid={Boolean(errors.salutation)}
								invalidFeedback={errors.salutation}
							/>
							<div
								style={{ display: "flex", gap: "12px", alignItems: "flex-end" }}
							>
								<div style={{ flex: "1 0 0" }}>
									<TextField
										label="Postal code"
										name="applicantPostalCode"
										value={contact.postalCode}
										onChange={(value) => {
											setContact({ postalCode: value });
											setAddressMessage(undefined);
											setErrors((prev) => ({ ...prev, postalCode: undefined }));
										}}
										hintText={addressMessage}
										invalid={Boolean(errors.postalCode)}
										invalidFeedback={errors.postalCode}
									/>
								</div>
								<SgdsButton
									variant="outline"
									ariaLabel="Find address"
									onClick={handleFindAddress}
								>
									Find address
								</SgdsButton>
							</div>
							<TextField
								label="Block and street name"
								name="applicantBlockAndStreet"
								value={contact.blockAndStreet}
								onChange={(value) => {
									setContact({ blockAndStreet: value });
									setErrors((prev) => ({ ...prev, blockAndStreet: undefined }));
								}}
								invalid={Boolean(errors.blockAndStreet)}
								invalidFeedback={errors.blockAndStreet}
							/>
							<TextField
								label="Unit number (optional)"
								name="applicantUnitNumber"
								value={contact.unitNumber}
								onChange={(value) => setContact({ unitNumber: value })}
							/>
							<TextField
								label="Email"
								name="applicantEmail"
								value={contact.email}
								onChange={(value) => {
									setContact({ email: value });
									setErrors((prev) => ({ ...prev, email: undefined }));
								}}
								invalid={Boolean(errors.email)}
								invalidFeedback={errors.email}
							/>
							<TextField
								label="Mobile number"
								name="applicantMobile"
								kind="mobile"
								value={contact.mobile}
								onChange={(value) => {
									setContact({ mobile: value });
									setErrors((prev) => ({ ...prev, mobile: undefined }));
								}}
								invalid={Boolean(errors.mobile)}
								invalidFeedback={errors.mobile}
							/>
						</div>
						<p style={sectionLabelStyle}>ONE MORE QUESTION</p>
					</>
				)}

				<DoneeQuestion
					value={donee}
					invalid={doneeInvalid && !donee}
					onChange={(value) => {
						setDonee(value);
						setDoneeInvalid(false);
					}}
				/>

				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part1)}
					onNext={handleContinue}
					nextLabel="Save and continue"
				/>
			</ApplyCard>

			<ApplyEditDrawer
				open={drawerOpen}
				title="Your details"
				description="Changing them here does not change your Singpass records."
				ariaLabel="Edit your details"
				onClose={() => setDrawerOpen(false)}
				onSave={saveDrawer}
			>
				{/* PLACEHOLDER — confirm against Figma: no drawer frame for Part 2's
            "Edit your details". Email and mobile are the editable fields. */}
				<TextField
					label="Email"
					name="drawerEmail"
					value={draftEmail}
					onChange={setDraftEmail}
					invalid={Boolean(drawerErrors.email)}
					invalidFeedback={drawerErrors.email}
				/>
				<TextField
					label="Mobile number"
					name="drawerMobile"
					kind="mobile"
					value={draftMobile}
					onChange={setDraftMobile}
					invalid={Boolean(drawerErrors.mobile)}
					invalidFeedback={drawerErrors.mobile}
				/>
			</ApplyEditDrawer>
		</ApplyShell>
	);
}
