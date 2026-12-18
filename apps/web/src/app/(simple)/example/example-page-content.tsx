"use client";

import { useState } from "react";
import { RadioGroupField, TextField } from "../../../components/form/fields";
import { useAppForm } from "../../../components/form/use-app-form";
import { AsyncStateMessage } from "../../../components/status/async-state";
import { useExampleFlow } from "../../../lib/example-flow/example-flow-state";
import { SgdsButton, SgdsDrawer } from "../../../lib/sgds/dynamic-components";

// `useAppForm`'s generic is constrained to `Record<string, unknown>`. Only
// object-literal (`type`) shapes get TypeScript's implicit string index
// signature when checked against that constraint; an `interface` declaring
// the same properties does not, which breaks both the constraint check and
// generic inference for `FormValues` (confirmed directly: declaring this via
// `interface` makes `tsc` report the defaultValues argument as not
// assignable to `Record<string, unknown>`, and widens every field access on
// `values`/`field.state.value` to `unknown`).
type ExampleFormValues = {
	name: string;
	applicationType: string;
};

const APPLICATION_TYPE_OPTIONS = [
	{ value: "new", label: "New application" },
	{ value: "renewal", label: "Renewal" },
];

const DEFAULT_FORM_VALUES: ExampleFormValues = {
	name: "",
	applicationType: "",
};

export function ExamplePageContent() {
	const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
	const { isSendingMessage, sendError, submitExample } = useExampleFlow();

	const form = useAppForm({
		defaultValues: DEFAULT_FORM_VALUES,
		onSubmit: async (values) => {
			await submitExample(values.name);
		},
	});

	return (
		<>
			<form
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					form.handleSubmit();
				}}
			>
				<form.Field
					name="name"
					validators={{
						onChange: ({ value }) =>
							value.trim().length === 0 ? "This field is required." : undefined,
					}}
				>
					{(field) => (
						<TextField
							label="Name"
							name={field.name}
							value={field.state.value}
							onChange={(value) => field.handleChange(value)}
							onBlur={field.handleBlur}
							invalid={field.state.meta.errors.length > 0}
							invalidFeedback={field.state.meta.errors[0]}
						/>
					)}
				</form.Field>
				<form.Field
					name="applicationType"
					validators={{
						onChange: ({ value }) =>
							value.trim().length === 0 ? "This field is required." : undefined,
					}}
				>
					{(field) => (
						<RadioGroupField
							label="Application type"
							name={field.name}
							value={field.state.value}
							onChange={(value) => field.handleChange(value)}
							options={APPLICATION_TYPE_OPTIONS}
							invalid={field.state.meta.errors.length > 0}
							invalidFeedback={field.state.meta.errors[0]}
						/>
					)}
				</form.Field>
				<AsyncStateMessage
					isSendingMessage={isSendingMessage}
					sendError={sendError}
				/>
				<SgdsButton type="submit" disabled={isSendingMessage}>
					Submit
				</SgdsButton>
			</form>
			<SgdsButton onClick={() => setDrawerOpen(true)}>View details</SgdsButton>
			<SgdsDrawer
				open={drawerOpen}
				// PLACEHOLDER — confirm against Figma
				ariaLabel="Example details"
				onSgdsAfterHide={() => setDrawerOpen(false)}
				onSgdsRequestClose={() => setDrawerOpen(false)}
			>
				<span slot="title">Example details</span>
				<p>This is placeholder body text for the example details drawer.</p>
			</SgdsDrawer>
		</>
	);
}
