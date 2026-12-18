"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/*
 * Start link for version A (current layout). Opens S06a "Your plan" in Get the
 * medical report, the first screen of the current-layout flow
 * (Figma section 5347:65029). A fresh page load, so all state starts empty.
 */
export default function StartVersionA() {
	const router = useRouter();
	useEffect(() => {
		router.replace("/check-if-it-fits/medical-report-guide/plan");
	}, [router]);
	return <p style={{ padding: "24px" }}>Loading…</p>;
}
