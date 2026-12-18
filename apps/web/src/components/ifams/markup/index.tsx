import type { ReactElement } from "react";
import type { IfamsPageId } from "../../../lib/ifams/ifams-pages";
import { Page2Markup } from "./page2-markup";
import { Page3Markup } from "./page3-markup";
import { Page4Markup } from "./page4-markup";
import { Page5Markup } from "./page5-markup";
import { Page6Markup } from "./page6-markup";
import { Page7Markup } from "./page7-markup";
import { Page8Markup } from "./page8-markup";

export function ifamsMarkupFor(page: IfamsPageId): ReactElement {
	switch (page) {
		case "page2":
			return <Page2Markup />;
		case "page3":
			return <Page3Markup />;
		case "page4":
			return <Page4Markup />;
		case "page5":
			return <Page5Markup />;
		case "page6":
			return <Page6Markup />;
		case "page7":
			return <Page7Markup />;
		case "page8":
			return <Page8Markup />;
	}
}
