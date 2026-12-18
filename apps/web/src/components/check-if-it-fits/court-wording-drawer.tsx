"use client";

import {
	COURT_WORDING_INTRO,
	type CourtWording,
} from "../../lib/check-if-it-fits/orders-court-wording";
import { SgdsAlert, SgdsDrawer } from "../../lib/sgds/dynamic-components";
import { InfoIcon } from "./info-icon";

/**
 * "Court wording on iFAMS" side panel, opened by "See court wording" on an
 * order row (S08e v3). Figma: "Panel · Court wording · [order]" frames and
 * "Slot content · Court wording · [order]" components in section 3989:69909
 * (e.g. 4657:45784, Take out a one-off amount).
 *
 * Layout is the same for every order:
 * - title "Court wording on iFAMS", description = the order name
 * - intro line A, B or C
 * - the iFAMS wording word for word, in a neutral outlined alert
 * - "What the words mean" (hidden when an order has no terms)
 * Read-only. Close is the × in the header, Esc or the scrim.
 */
export function CourtWordingDrawer({
	open,
	onClose,
	orderTitle,
	content,
}: {
	open: boolean;
	onClose: () => void;
	orderTitle: string;
	content: CourtWording | undefined;
}) {
	return (
		<SgdsDrawer
			open={open}
			placement="end"
			size="sm"
			ariaLabel={`Court wording on iFAMS: ${orderTitle}`}
			onSgdsRequestClose={onClose}
		>
			<div slot="title">Court wording on iFAMS</div>
			<div slot="description">{orderTitle}</div>
			{content ? (
				<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
					<p
						style={{
							fontSize: "16px",
							lineHeight: 1.4,
							color: "var(--sgds-color-subtle)",
							margin: 0,
						}}
					>
						{COURT_WORDING_INTRO[content.intro]}
					</p>
					<SgdsAlert show variant="neutral" outlined>
						{/* Keep the iFAMS line breaks (CPF and Singpass). */}
						<InfoIcon slot="icon" />
						<span
							style={{
								whiteSpace: "pre-line",
								fontSize: "14px",
								lineHeight: "20px",
								color: "var(--sgds-color-subtle)",
							}}
						>
							{content.wording}
						</span>
					</SgdsAlert>
					{content.glossary.length > 0 ? (
						<>
							<h3
								style={{
									fontSize: "16px",
									lineHeight: 1.4,
									fontWeight: 600,
									color: "var(--sgds-color-default)",
									margin: 0,
								}}
							>
								What the words mean
							</h3>
							<dl
								style={{
									margin: 0,
									display: "flex",
									flexDirection: "column",
									gap: "12px",
									fontSize: "14px",
									lineHeight: 1.4,
								}}
							>
								{content.glossary.map((entry) => (
									<div
										key={entry.term}
										style={{
											display: "flex",
											flexDirection: "column",
											gap: "2px",
										}}
									>
										<dt
											style={{
												fontWeight: 600,
												color: "var(--sgds-color-default)",
											}}
										>
											{entry.term}
										</dt>
										<dd
											style={{
												color: "var(--sgds-color-subtle)",
												margin: 0,
											}}
										>
											{entry.definition}
										</dd>
									</div>
								))}
							</dl>
						</>
					) : null}
				</div>
			) : null}
		</SgdsDrawer>
	);
}
