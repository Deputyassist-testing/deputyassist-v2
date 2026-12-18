"use client";

import type { CSSProperties } from "react";
import {
	BANK_OPTIONS,
	BANK_OTHERS_VALUE,
} from "../../lib/check-if-it-fits/orders-catalog";
import type { RepeatAccount } from "../../lib/check-if-it-fits/orders-state";
import {
	SgdsAlert,
	SgdsButton,
	SgdsCheckbox,
	SgdsIcon,
	SgdsIconButton,
} from "../../lib/sgds/dynamic-components";
import { SelectField, TextareaField, TextField } from "../form/fields";
import { InfoIcon } from "./info-icon";

const ACCOUNT_NUMBER_PATTERN = /^[0-9-]+$/;

function accountNumberInvalid(value: string): string | undefined {
	if (value.length === 0) return undefined;
	if (!ACCOUNT_NUMBER_PATTERN.test(value)) {
		return "Use only numbers and dashes. For example, 012-3-456789";
	}
	return undefined;
}

function shareInvalid(value: string): string | undefined {
	if (value.length === 0) return undefined;
	const numeric = Number(value);
	if (!Number.isFinite(numeric) || numeric < 1 || numeric > 100) {
		return "Enter 1 to 100";
	}
	return undefined;
}

const rowStyle: CSSProperties = {
	display: "flex",
	gap: "12px",
	alignItems: "flex-start",
	width: "100%",
};

/**
 * "Details · repeat per account" sub-form, for the "Close an old account
 * and move the money to the new one" order (S08k/S08l/S08m). Account 1 has
 * no remove button (it's the base/required account); accounts 2+ each get
 * their own "Remove account N" icon button — confirmed via S08m's 3-account
 * "many accounts" state.
 */
export function RepeatAccountForm({
	account,
	index,
	canRemove,
	onChange,
	onRemove,
	showErrors,
}: {
	account: RepeatAccount;
	index: number;
	canRemove: boolean;
	onChange: (value: Partial<RepeatAccount>) => void;
	onRemove: () => void;
	showErrors: boolean;
}) {
	const accountNumberError = showErrors
		? accountNumberInvalid(account.accountNumber)
		: undefined;
	const shareError = showErrors ? shareInvalid(account.share) : undefined;
	const othersEmpty =
		account.bank === BANK_OTHERS_VALUE && account.bankOther.trim() === "";
	const shareValue = Number(account.share);
	const shareUnder100 =
		account.share.length > 0 && Number.isFinite(shareValue) && shareValue < 100;

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					Account {index + 1}
				</p>
			</div>
			<div style={rowStyle}>
				<div
					style={{
						width: "200px",
						flexShrink: 0,
						display: "flex",
						flexDirection: "column",
						gap: "12px",
					}}
				>
					<SelectField
						label="Bank"
						name={`bank-${account.id}`}
						value={account.bank}
						onChange={(value) => onChange({ bank: value })}
						options={BANK_OPTIONS}
						placeholder="Select a bank"
						invalid={showErrors && account.bank === ""}
						invalidFeedback={
							showErrors && account.bank === "" ? "Choose a bank" : undefined
						}
					/>
					{account.bank === BANK_OTHERS_VALUE ? (
						<TextField
							label="Name of the bank"
							name={`bank-other-${account.id}`}
							value={account.bankOther}
							onChange={(value) => onChange({ bankOther: value })}
							invalid={showErrors && othersEmpty}
							invalidFeedback={
								showErrors && othersEmpty
									? "Enter the name of the bank"
									: undefined
							}
						/>
					) : null}
				</div>
				<div style={{ flex: "1 0 0" }}>
					<TextField
						label="Account number"
						name={`account-number-${account.id}`}
						value={account.accountNumber}
						onChange={(value) => onChange({ accountNumber: value })}
						hintText={
							accountNumberError ? undefined : "For example, 012-3-456789"
						}
						invalid={Boolean(accountNumberError)}
						invalidFeedback={accountNumberError}
					/>
				</div>
				{canRemove ? (
					<SgdsIconButton
						name="trash"
						variant="ghost"
						ariaLabel={`Remove account ${index + 1}`}
						onClick={onRemove}
					/>
				) : null}
			</div>
			<div style={{ width: "170px" }}>
				<TextField
					label="Patient’s share"
					suffix="%"
					name={`share-${account.id}`}
					value={account.share}
					onChange={(value) => onChange({ share: value })}
					invalid={Boolean(shareError)}
					invalidFeedback={shareError}
				/>
			</div>
			<SgdsAlert show variant="neutral" outlined>
				<InfoIcon slot="icon" />
				Use 100% if the account is in the patient’s name only. For a joint
				account, you need the other holder’s agreement.
			</SgdsAlert>
			{shareUnder100 ? (
				<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					{/* P2-09 (15 Dec): joint-account note, Figma S08l 5013:63192. */}
					<SgdsAlert show variant="neutral" outlined>
						<InfoIcon slot="icon" />
						For a joint account, the court usually asks for the patient’s money
						to be moved into an account in their name only.
					</SgdsAlert>
					<TextareaField
						label="Why is the patient’s share less than 100%?"
						name={`reason-${account.id}`}
						value={account.reason}
						onChange={(value) => onChange({ reason: value })}
						hintText="For example, the account is shared with the patient’s spouse."
					/>
					<div
						style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}
					>
						<SgdsCheckbox
							checked={account.othersConsent}
							onSgdsChange={(event) =>
								onChange({ othersConsent: event.detail.checked })
							}
						>
							I have the agreement of the other account holders.
						</SgdsCheckbox>
					</div>
				</div>
			) : null}
		</div>
	);
}

export function AddAnotherButton({
	label,
	onClick,
}: {
	/** What is being added, for the screen reader name only (e.g. "account"). */
	label: string;
	onClick: () => void;
}) {
	return (
		<SgdsButton
			variant="outline"
			size="sm"
			ariaLabel={`Add another ${label}`}
			onClick={onClick}
		>
			<SgdsIcon slot="leftIcon" name="plus" />
			Add another
		</SgdsButton>
	);
}
