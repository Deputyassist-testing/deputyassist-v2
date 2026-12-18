import Image from "next/image";

export function GetHelpIcon({ slot }: { slot?: string }) {
	return (
		<Image
			src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/icons/get-help.svg`}
			alt=""
			width={20}
			height={20}
			slot={slot}
		/>
	);
}
