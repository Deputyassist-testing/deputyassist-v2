/**
 * The ported iFAMS pages, in order. The mock site called them page2 to page8
 * (page1 and the Singpass login were left out on purpose).
 */

export type IfamsPageId =
	| "page2"
	| "page3"
	| "page4"
	| "page5"
	| "page6"
	| "page7"
	| "page8";

export const IFAMS_PAGE_ORDER: IfamsPageId[] = [
	"page2",
	"page3",
	"page4",
	"page5",
	"page6",
	"page7",
	"page8",
];

export const IFAMS_PAGE_ROUTES: Record<IfamsPageId, string> = {
	page2: "/ifams/instructions",
	page3: "/ifams/application-details",
	page4: "/ifams/applicant",
	page5: "/ifams/patient",
	page6: "/ifams/relevant-persons",
	page7: "/ifams/supporting-documents",
	page8: "/ifams/summary",
};

/** "page3.html" (what the mock's data-next attributes say) → "/ifams/application-details". */
export function routeForMockHref(href: string): string | undefined {
	const id = href.replace(/\.html$/, "") as IfamsPageId;
	return IFAMS_PAGE_ROUTES[id];
}
