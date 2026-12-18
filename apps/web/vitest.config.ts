import { defineConfig } from "vitest/config";

export default defineConfig({
	oxc: {
		// The shared tsconfig sets `jsx: "preserve"` for Next's own SWC
		// compiler. Vite 8's oxc-based transform (which supersedes esbuild)
		// picks that same tsconfig setting up, which would otherwise leave
		// JSX untransformed and fail to parse. Override it here so .tsx test
		// files compile under Vite.
		jsx: { runtime: "automatic" },
	},
	test: {
		environment: "jsdom",
		setupFiles: ["./vitest.setup.ts"],
		globals: true,
		// Vitest's default include glob also matches the Playwright specs under
		// `e2e/` (e.g. `e2e/example.spec.ts`), which fail under Vitest with
		// "Playwright Test did not expect test() to be called here". Scope
		// collection to the unit tests under `src/` only.
		include: ["src/**/*.test.{ts,tsx}"],
	},
	resolve: {
		// SGDS's lit-based components ship a browser-conditioned export that
		// registers real shadow-DOM behavior; without this, bundlers fall back
		// to a Node-safe build whose custom elements no-op events under jsdom.
		conditions: ["browser"],
	},
});
