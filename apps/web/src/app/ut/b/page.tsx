"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { resetB2State } from "../../../lib/b2/b2-state";

/*
 * Start link for version B (Option B2). Clears any earlier answers, then
 * opens Your application (Figma Flow 1, 5343:65411).
 */
export default function StartVersionB() {
	const router = useRouter();
	useEffect(() => {
		resetB2State();
		router.replace("/b2");
	}, [router]);
	return <p style={{ padding: "24px" }}>Loading…</p>;
}
