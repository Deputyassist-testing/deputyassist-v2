import { useForm } from "@tanstack/react-form";

export function useAppForm<
	FormValues extends Record<string, unknown>,
>(options: {
	defaultValues: FormValues;
	onSubmit: (values: FormValues) => void | Promise<void>;
}) {
	return useForm({
		defaultValues: options.defaultValues,
		onSubmit: async ({ value }) => {
			await options.onSubmit(value as FormValues);
		},
	});
}
