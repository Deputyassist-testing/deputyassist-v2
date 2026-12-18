/** @type {import('next').NextConfig} */

// UT build: static export for GitHub Pages, served under /<repo name>.
// Set NEXT_PUBLIC_BASE_PATH (for example "/da-ut-medical-report-v2") at build
// time; leave it empty for local preview.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig = {
	output: "export",
	basePath,
	trailingSlash: true,
	images: { unoptimized: true },
	// SGDS does not export its animation registry. Alias the file so the B2
	// accordions can set the handover timings (same module the accordion uses).
	turbopack: {
		resolveAlias: {
			"sgds-animation-registry":
				"./node_modules/@govtechsg/sgds-web-component/utils/animation-registry.js",
		},
	},
	// Lets a second dev server run next to the designer's one without sharing build files.
	distDir: process.env.NEXT_DIST_DIR || ".next",
};
module.exports = nextConfig;
