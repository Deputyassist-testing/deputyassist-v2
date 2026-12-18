"use client";

import { useSyncIfamsFormData } from "../../lib/check-if-it-fits/use-ifams-form-data";

/** Renders nothing. Keeps the answers the iFAMS pages read up to date in sessionStorage. */
export function IfamsFormDataSync() {
	useSyncIfamsFormData();
	return null;
}
