"use client";

import type { CSSProperties } from "react";
import { prefersReducedMotion } from "../../lib/motion/swipe";
import { SgdsSkeleton } from "../../lib/sgds/dynamic-components";

/*
 * Loading skeletons for page changes in Option B2 (Jes, 19 Dec).
 * Figma: "Flow 2 · State · Loading (between medical report pages)" 5408:11916
 * and "Flow 1 · State · Loading (going to Your application)" 5408:12087,
 * built from the SGDS v3 Skeleton component.
 *
 * Shown only when the next page takes longer than 300ms to arrive (SGDS:
 * no skeleton for loads under 300ms). Shimmer (sheen) is off with reduced
 * motion. Screen readers hear "Loading" once through role=status.
 */

export type SkeletonKind = "guide" | "home";

function Bone({
	w,
	h,
	radius = "4px",
}: {
	w: string;
	h: string;
	radius?: string;
}) {
	return (
		<SgdsSkeleton
			width={w}
			height={h}
			borderRadius={radius}
			sheen={!prefersReducedMotion()}
		/>
	);
}

const col = (gap: number): CSSProperties => ({
	display: "flex",
	flexDirection: "column",
	gap: `${gap}px`,
});

/** One part of the medical report (content column, 768px). */
function GuideSkeleton() {
	return (
		<div style={col(40)}>
			<div style={col(12)}>
				<Bone w="96px" h="16px" />
				<Bone w="68%" h="40px" radius="6px" />
				<Bone w="100%" h="20px" />
				<Bone w="78%" h="20px" />
			</div>
			<Bone w="100%" h="96px" radius="12px" />
			{[0, 1].map((key) => (
				<div key={key} style={col(16)}>
					<Bone w="220px" h="24px" />
					<Bone w="100%" h="20px" />
					<Bone w="92%" h="20px" />
					<Bone w="73%" h="20px" />
				</div>
			))}
			<div style={{ display: "flex", gap: "12px" }}>
				<Bone w="112px" h="40px" radius="8px" />
				<Bone w="280px" h="40px" radius="8px" />
			</div>
		</div>
	);
}

/** Your application (full width of the 1168px column). */
function HomeSkeleton() {
	return (
		<div style={col(40)}>
			<div style={col(12)}>
				<Bone w="360px" h="48px" radius="6px" />
				<Bone w="520px" h="24px" />
			</div>
			<Bone w="100%" h="336px" radius="24px" />
			<div
				className="b2-skel-cols"
				style={{ display: "flex", gap: "128px", alignItems: "flex-start" }}
			>
				<div
					style={{ ...col(16), flex: "0 1 640px", minWidth: 0, width: "100%" }}
				>
					<Bone w="160px" h="28px" />
					<Bone w="280px" h="20px" />
					{[0, 1, 2, 3, 4].map((key) => (
						<div
							key={key}
							style={{
								display: "flex",
								alignItems: "center",
								gap: "16px",
								padding: "16px 0",
							}}
						>
							<div style={{ ...col(8), flex: "1 0 0" }}>
								<Bone w="240px" h="20px" />
								<Bone w="200px" h="16px" />
							</div>
							<Bone w="96px" h="24px" radius="999px" />
							<Bone w="56px" h="20px" />
						</div>
					))}
				</div>
				<div
					style={{ ...col(12), flex: "0 1 400px", minWidth: 0, width: "100%" }}
				>
					<Bone w="160px" h="28px" />
					<Bone w="100%" h="20px" />
					<Bone w="90%" h="20px" />
					<Bone w="192px" h="40px" radius="8px" />
				</div>
			</div>
		</div>
	);
}

export function B2LoadingSkeleton({ kind }: { kind: SkeletonKind }) {
	return (
		<div role="status" aria-live="polite" className="b2-skel">
			<span className="b2-sr-only">Loading</span>
			<div aria-hidden="true">
				{kind === "home" ? <HomeSkeleton /> : <GuideSkeleton />}
			</div>
		</div>
	);
}
