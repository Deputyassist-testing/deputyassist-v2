import type { ReactNode } from "react";

interface ScreenLayoutProps {
	title: string;
	children: ReactNode;
}

export function ScreenLayout({ title, children }: ScreenLayoutProps) {
	return (
		<>
			<h1>{title}</h1>
			{children}
		</>
	);
}
