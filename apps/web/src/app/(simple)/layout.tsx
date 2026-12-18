import type { ReactNode } from "react";
import "../globals.css";
import { AppShell } from "../../components/chrome/app-shell";

export default function SimpleLayout({ children }: { children: ReactNode }) {
	return <AppShell>{children}</AppShell>;
}
