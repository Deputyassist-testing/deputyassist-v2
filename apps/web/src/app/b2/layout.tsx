import type { ReactNode } from "react";
import "../globals.css";
import { B2Shell } from "../../components/b2/b2-shell";

/*
 * Option B2 "Get the medical report" flow, version B of the A/B test.
 * Figma: page "[18 Dec] New design - A/B testing", section 5343:65410.
 */
export default function B2Layout({ children }: { children: ReactNode }) {
	return <B2Shell>{children}</B2Shell>;
}
