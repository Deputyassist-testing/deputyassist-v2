import { z } from "zod";

export const exampleItemSchema = z.object({
	id: z.string(),
	label: z.string(),
});

export type ExampleItem = z.infer<typeof exampleItemSchema>;
