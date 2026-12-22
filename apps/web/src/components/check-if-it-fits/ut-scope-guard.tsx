"use client";

import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import {
	isInUtScope,
	NOT_IN_THIS_TEST_ROUTE,
} from "../../lib/check-if-it-fits/ut-scope";

/*
 * UT build, version A. A screen outside the test is swapped for the "This
 * part is not in this test" page. `replace` keeps history clean, so Go back
 * returns to the screen the participant came from. Nothing of the blocked
 * screen is drawn first. Guess, logged in the handoff doc.
 */
export function UtScopeGuard({ children }: { children: ReactNode }) {
	const pathname = usePathname() ?? "";
	const router = useRouter();
	const inScope = isInUtScope(pathname);

	useEffect(() => {
		if (!inScope) router.replace(NOT_IN_THIS_TEST_ROUTE);
	}, [inScope, router]);

	return inScope ? children : null;
}
