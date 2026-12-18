import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// tsc -b also emits compiled tests into dist/; only run the sources.
		exclude: ["dist/**", "node_modules/**"],
	},
});
