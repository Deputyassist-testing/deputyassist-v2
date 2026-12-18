import Image from "next/image";

export function InfoIcon({ slot }: { slot?: string }) {
	return (
		<Image
			src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/info.svg`}
			alt=""
			width={20}
			height={20}
			slot={slot}
		/>
	);
}
