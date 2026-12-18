"use client";
import type { SgdsComboBox as SgdsComboBoxElement } from "@govtechsg/sgds-web-component/components/ComboBox/sgds-combo-box.js";
import type { SgdsDatepicker as SgdsDatepickerElement } from "@govtechsg/sgds-web-component/components/Datepicker/sgds-datepicker.js";
import type { SgdsInput as SgdsInputElement } from "@govtechsg/sgds-web-component/components/Input/sgds-input.js";
import type { SgdsSelect as SgdsSelectElement } from "@govtechsg/sgds-web-component/components/Select/sgds-select.js";
import { useEffect, useRef, useState } from "react";
import {
	SgdsComboBox,
	SgdsComboBoxOption,
	SgdsDatepicker,
	SgdsInput,
	SgdsRadio,
	SgdsRadioGroup,
	SgdsSelect,
	SgdsSelectOption,
	SgdsTextarea,
} from "../../lib/sgds/dynamic-components";
import {
	type FieldKind,
	validateField,
} from "../../lib/validation/field-kinds";

// SGDS fields also check themselves when the user leaves them, and then clear
// the error we passed in. The error vanished and the form jumped, so the next
// click missed (found 17 Dec on "I am not sure"). Our screens do the checks, so
// the fields below turn SGDS's own checks off with `noValidate`.

interface TextFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	hintText?: string;
	invalid?: boolean;
	invalidFeedback?: string;
	disabled?: boolean;
	placeholder?: string;
	/** Text shown inside the box before / after the value, e.g. "$" or "%". */
	prefix?: string;
	suffix?: string;
	/**
	 * What the box holds: "email", "nric" or "fin" (see lib/validation/field-kinds).
	 * A filled-in value is checked when the user leaves the box, and the error
	 * goes away as soon as they type. An error passed in with `invalid` always
	 * wins (for example the Continue-button check).
	 */
	kind?: FieldKind;
}

export function TextField({
	label,
	name,
	value,
	onChange,
	onBlur,
	hintText,
	invalid,
	invalidFeedback,
	disabled,
	placeholder = "",
	prefix,
	suffix,
	kind,
}: TextFieldProps) {
	// The value the user last left the box with. The error only shows while the
	// box still holds exactly that value, so typing (or a reset) clears it.
	const [leftWith, setLeftWith] = useState<string | null>(null);
	const kindError =
		kind && !disabled && leftWith === value
			? validateField(kind, value)
			: undefined;
	const showInvalid = Boolean(invalid) || Boolean(kindError);
	const feedback = invalid ? invalidFeedback : kindError;

	return (
		<SgdsInput
			noValidate
			label={label}
			name={name}
			value={value}
			placeholder={placeholder}
			prefix={prefix}
			suffix={suffix}
			hintText={kindError && !invalid ? undefined : hintText}
			invalid={showInvalid}
			invalidFeedback={feedback}
			hasFeedback={showInvalid ? "both" : undefined}
			disabled={disabled}
			onSgdsInput={(event) =>
				onChange((event.target as SgdsInputElement).value)
			}
			onSgdsBlur={() => {
				if (kind) setLeftWith(value);
				onBlur?.();
			}}
		/>
	);
}

interface RadioGroupFieldOption {
	value: string;
	label: string;
}

interface RadioGroupFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	options: RadioGroupFieldOption[];
	invalid?: boolean;
	invalidFeedback?: string;
}

export function RadioGroupField({
	label,
	name,
	value,
	onChange,
	options,
	invalid,
	invalidFeedback,
}: RadioGroupFieldProps) {
	return (
		<fieldset>
			<legend>{label}</legend>
			<SgdsRadioGroup
				name={name}
				value={value}
				invalid={invalid}
				invalidFeedback={invalidFeedback}
				hasFeedback={Boolean(invalid)}
				onSgdsChange={(event) => onChange(event.detail.value)}
			>
				{options.map((option) => (
					<SgdsRadio key={option.value} value={option.value}>
						{option.label}
					</SgdsRadio>
				))}
			</SgdsRadioGroup>
		</fieldset>
	);
}

interface SelectFieldOption {
	value: string;
	label: string;
}

interface SelectFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	options: SelectFieldOption[];
	placeholder?: string;
	hintText?: string;
	invalid?: boolean;
	invalidFeedback?: string;
	disabled?: boolean;
}

// SGDS draws a fixed chevron-down inside the select's and combo box's shadow DOM. Flip it up
// while the menu is open (the component reflects a `menuisopen` attribute).
const CHEVRON_FLIP_CSS =
	":host([menuisopen]) sgds-icon { transform: rotate(180deg); }" +
	" sgds-icon { transition: transform 150ms ease; }";
let chevronFlipSheet: CSSStyleSheet | null = null;

function flipChevronWhenOpen(select: Element | null) {
	const root = select?.shadowRoot;
	if (!root) return false;
	if (!chevronFlipSheet) {
		chevronFlipSheet = new CSSStyleSheet();
		chevronFlipSheet.replaceSync(CHEVRON_FLIP_CSS);
	}
	if (!root.adoptedStyleSheets.includes(chevronFlipSheet)) {
		root.adoptedStyleSheets = [...root.adoptedStyleSheets, chevronFlipSheet];
	}
	return true;
}

/** Wrap an SGDS select or combo box so its arrow points up while open. */
function useFlipChevronWhenOpen(tagName: string) {
	const wrapperRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		// SGDS components load client-side, so wait for the shadow root.
		let frame = 0;
		const tryApply = () => {
			const element = wrapperRef.current?.querySelector(tagName);
			if (!flipChevronWhenOpen(element ?? null)) {
				frame = requestAnimationFrame(tryApply);
			}
		};
		tryApply();
		return () => cancelAnimationFrame(frame);
	}, [tagName]);
	return wrapperRef;
}

export function SelectField({
	label,
	name,
	value,
	onChange,
	onBlur,
	options,
	placeholder,
	hintText,
	invalid,
	invalidFeedback,
	disabled,
}: SelectFieldProps) {
	const wrapperRef = useFlipChevronWhenOpen("sgds-select");

	return (
		<div ref={wrapperRef} style={{ display: "contents" }}>
			<SgdsSelect
				noValidate
				label={label}
				name={name}
				value={value}
				placeholder={placeholder}
				hintText={hintText}
				invalid={invalid}
				invalidFeedback={invalidFeedback}
				hasFeedback={Boolean(invalid)}
				disabled={disabled}
				onSgdsSelect={(event) =>
					onChange((event.target as SgdsSelectElement).value)
				}
				onSgdsBlur={onBlur}
			>
				{options.map((option) => (
					<SgdsSelectOption key={option.value} value={option.value}>
						{option.label}
					</SgdsSelectOption>
				))}
			</SgdsSelect>
		</div>
	);
}

interface TextareaFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	placeholder?: string;
	hintText?: string;
	/** Shows SGDS's "0/500" count under the box and stops typing at the limit. */
	maxLength?: number;
	invalid?: boolean;
	invalidFeedback?: string;
}

export function TextareaField({
	label,
	name,
	value,
	onChange,
	onBlur,
	placeholder = "",
	hintText,
	maxLength,
	invalid,
	invalidFeedback,
}: TextareaFieldProps) {
	return (
		<SgdsTextarea
			noValidate
			label={label}
			name={name}
			value={value}
			placeholder={placeholder}
			hintText={hintText}
			maxlength={maxLength}
			invalid={invalid}
			invalidFeedback={invalidFeedback}
			hasFeedback={invalid ? true : undefined}
			onSgdsInput={(event) =>
				onChange((event.target as HTMLTextAreaElement).value)
			}
			onSgdsBlur={onBlur}
		/>
	);
}

interface DateFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	hintText?: string;
	invalid?: boolean;
	invalidFeedback?: string;
}

export function DateField({
	label,
	name,
	value,
	onChange,
	hintText,
	invalid,
	invalidFeedback,
}: DateFieldProps) {
	return (
		<SgdsDatepicker
			label={label}
			name={name}
			value={value}
			hintText={hintText}
			invalid={invalid}
			invalidFeedback={invalidFeedback}
			hasFeedback={Boolean(invalid)}
			onSgdsChangeDate={(event) =>
				onChange((event.target as SgdsDatepickerElement).value as string)
			}
		/>
	);
}

interface ComboBoxFieldProps {
	label: string;
	name: string;
	value: string;
	onChange: (value: string) => void;
	onBlur?: () => void;
	options: SelectFieldOption[];
	placeholder?: string;
	hintText?: string;
	invalid?: boolean;
	invalidFeedback?: string;
}

/** Searchable select (SGDS combo box) for long option lists. */
export function ComboBoxField({
	label,
	name,
	value,
	onChange,
	onBlur,
	options,
	placeholder,
	hintText,
	invalid,
	invalidFeedback,
}: ComboBoxFieldProps) {
	const wrapperRef = useFlipChevronWhenOpen("sgds-combo-box");
	return (
		<div ref={wrapperRef} style={{ display: "contents" }}>
			<SgdsComboBox
				noValidate
				label={label}
				name={name}
				value={value}
				placeholder={placeholder}
				hintText={hintText}
				invalid={invalid}
				invalidFeedback={invalidFeedback}
				hasFeedback={Boolean(invalid)}
				onSgdsChange={(event) =>
					onChange((event.target as SgdsComboBoxElement).value ?? "")
				}
				onSgdsBlur={onBlur}
			>
				{options.map((option) => (
					<SgdsComboBoxOption key={option.value} value={option.value}>
						{option.label}
					</SgdsComboBoxOption>
				))}
			</SgdsComboBox>
		</div>
	);
}
