import Image from "next/image";
import type { ReactNode } from "react";

/**
 * A file-download link: leading download icon, purple underlined text.
 * Deliberately a plain anchor rather than SgdsLink, because SgdsLink always
 * adds its own trailing "opens in new tab" icon, which is not wanted here.
 */
export function DownloadLink({
	href,
	children,
}: {
	href: string;
	children: ReactNode;
}) {
	return (
		<span
			style={{ display: "inline-flex", alignItems: "flex-start", gap: "4px" }}
		>
			<Image
				src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/download-icon.svg`}
				alt=""
				width={24}
				height={24}
				style={{ flexShrink: 0 }}
			/>
			<a
				href={href}
				target="_blank"
				className="da-no-external-icon"
				rel="noopener noreferrer"
				style={{
					color: "var(--sgds-primary-color-default)",
					textDecoration: "underline",
					fontSize: "16px",
					lineHeight: "24px",
				}}
			>
				{children}
			</a>
		</span>
	);
}
