import { IfamsPrintDocument } from "../../../components/ifams/ifams-print-document";
import { ifamsMarkupFor } from "../../../components/ifams/markup";
import { IFAMS_PAGE_ORDER } from "../../../lib/ifams/ifams-pages";

/**
 * Every ported iFAMS page, one after the other, filled in and not editable.
 * The PDF download draws this page in a headless browser.
 */
export default function Page() {
	return (
		<IfamsPrintDocument
			sheets={IFAMS_PAGE_ORDER.map((id) => ({
				id,
				node: ifamsMarkupFor(id),
			}))}
		/>
	);
}
