import type { Metadata } from "next";
import { CpfPageContent } from "./cpf-page-content";

export const metadata: Metadata = { title: "CPF · Deputyship helper" };

export default function CpfPage() {
	return <CpfPageContent />;
}
