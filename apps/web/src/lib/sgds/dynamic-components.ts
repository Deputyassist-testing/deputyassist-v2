"use client";
import dynamic from "next/dynamic";

// The official SGDS docs claim `@govtechsg/sgds-web-component/react/ssr`
// gives "zero-config SSR" for the React wrapper components. This was
// verified live against a real Next.js 16 Turbopack production build and
// found false for the installable package version — SSR output is bare
// `<sgds-button>` tags with no shadow DOM content, no `shadowrootmode`, no
// `<template>`, no `<style>`. There is no working SSR path, so every
// SGDS web-component import in this app MUST go through
// `next/dynamic(..., { ssr: false })`.
//
// This is the ONLY file in the app that imports directly from
// `@govtechsg/sgds-web-component/react`; every other file imports the
// wrapped components from here instead.

export const SgdsButton = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsButton,
		),
	{ ssr: false },
);

export const SgdsInput = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsInput,
		),
	{ ssr: false },
);

export const SgdsRadioGroup = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsRadioGroup,
		),
	{ ssr: false },
);

export const SgdsRadio = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsRadio,
		),
	{ ssr: false },
);

export const SgdsDrawer = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsDrawer,
		),
	{ ssr: false },
);

export const SgdsMasthead = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsMasthead,
		),
	{ ssr: false },
);

export const SgdsMainnav = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsMainnav,
		),
	{ ssr: false },
);

export const SgdsMainnavItem = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsMainnavItem,
		),
	{ ssr: false },
);

export const SgdsFooter = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsFooter,
		),
	{ ssr: false },
);

export const SgdsSidebar = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSidebar,
		),
	{ ssr: false },
);

export const SgdsSidebarItem = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSidebarItem,
		),
	{ ssr: false },
);

export const SgdsSidebarSection = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSidebarSection,
		),
	{ ssr: false },
);

export const SgdsAccordion = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsAccordion,
		),
	{ ssr: false },
);

export const SgdsAccordionItem = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsAccordionItem,
		),
	{ ssr: false },
);

export const SgdsBadge = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsBadge,
		),
	{ ssr: false },
);

export const SgdsTable = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTable,
		),
	{ ssr: false },
);

export const SgdsTableRow = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTableRow,
		),
	{ ssr: false },
);

export const SgdsTableHead = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTableHead,
		),
	{ ssr: false },
);

export const SgdsTableCell = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTableCell,
		),
	{ ssr: false },
);

export const SgdsProgressBar = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsProgressBar,
		),
	{ ssr: false },
);

export const SgdsAlert = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsAlert,
		),
	{ ssr: false },
);

export const SgdsIcon = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsIcon,
		),
	{ ssr: false },
);

export const SgdsLink = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsLink,
		),
	{ ssr: false },
);

export const SgdsIconButton = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsIconButton,
		),
	{ ssr: false },
);

export const SgdsStepper = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsStepper,
		),
	{ ssr: false },
);

export const SgdsStep = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsStep,
		),
	{ ssr: false },
);

export const SgdsTextarea = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTextarea,
		),
	{ ssr: false },
);

export const SgdsDivider = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsDivider,
		),
	{ ssr: false },
);

export const SgdsCheckbox = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsCheckbox,
		),
	{ ssr: false },
);

export const SgdsCheckboxGroup = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsCheckboxGroup,
		),
	{ ssr: false },
);

export const SgdsTabGroup = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTabGroup,
		),
	{ ssr: false },
);

export const SgdsTab = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTab,
		),
	{ ssr: false },
);

export const SgdsTabPanel = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTabPanel,
		),
	{ ssr: false },
);

export const SgdsTooltip = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsTooltip,
		),
	{ ssr: false },
);

export const SgdsFileUpload = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsFileUpload,
		),
	{ ssr: false },
);

export const SgdsComboBox = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsComboBox,
		),
	{ ssr: false },
);

export const SgdsComboBoxOption = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsComboBoxOption,
		),
	{ ssr: false },
);

export const SgdsSelect = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSelect,
		),
	{ ssr: false },
);

export const SgdsSelectOption = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSelectOption,
		),
	{ ssr: false },
);

export const SgdsDatepicker = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsDatepicker,
		),
	{ ssr: false },
);

export const SgdsSpinner = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSpinner,
		),
	{ ssr: false },
);

export const SgdsModal = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsModal,
		),
	{ ssr: false },
);

export const SgdsSkeleton = dynamic(
	() =>
		import("@govtechsg/sgds-web-component/react").then(
			(module) => module.SgdsSkeleton,
		),
	{ ssr: false },
);
