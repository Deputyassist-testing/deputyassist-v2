"use client";

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
	SgdsButton,
	SgdsCheckbox,
	SgdsCheckboxGroup,
	SgdsIcon,
	SgdsRadio,
	SgdsRadioGroup,
} from "../../lib/sgds/dynamic-components";
import { tileStyle } from "./check-if-it-fits-shell";
import { QuestionErrorBanner } from "./question-error";

// <sgds-radio>/<sgds-checkbox> only listen for clicks that land on their own
// shadow-DOM hit box, which is much smaller than the visual tile around it,
// so a click anywhere else in the tile needs forwarding to the real control.
// This must be a real DOM listener, not React's onClick: some tiles live
// inside a RevealBlock, which stops native click propagation before it can
// reach React's root-level delegated listener, so a synthetic onClick here
// would silently never fire for those tiles.
export function ClickableTile({
	style,
	selector,
	children,
	dataIndex,
}: {
	style: CSSProperties;
	selector: string;
	children: ReactNode;
	/** Position in its list, so focus can be moved to a given tile. */
	dataIndex?: number;
}) {
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		const handleClick = (event: MouseEvent) => {
			const target = event.target as HTMLElement;
			if (target.closest(selector)) return;
			// Stop the original event here — its target is this wrapper div, and
			// letting it keep bubbling into SgdsRadioGroup's own click handler
			// (which reads event.target.value) would reset the selection, since a
			// div has no value. The synthetic click below is targeted at the real
			// control instead, which the group listener needs.
			event.stopPropagation();
			node.querySelector<HTMLElement>(selector)?.click();
		};
		node.addEventListener("click", handleClick);
		return () => node.removeEventListener("click", handleClick);
	}, [selector]);

	return (
		<div
			ref={ref}
			className="da-tile"
			style={style}
			data-tile-index={dataIndex}
		>
			{children}
		</div>
	);
}

function tileWrapperStyle(
	isInvalid: boolean,
	isSelected: boolean,
): CSSProperties {
	const clickable: CSSProperties = { ...tileStyle, cursor: "pointer" };
	if (isInvalid) {
		return {
			...clickable,
			border: "1px solid var(--sgds-form-danger-border-color-default)",
		};
	}
	if (isSelected) {
		return {
			...clickable,
			border: "2px solid var(--sgds-primary-border-color-default)",
		};
	}
	return clickable;
}

/**
 * "SGDS Tile radio / checkbox" from the After-UT Figma (e.g. node 3989:63016):
 * 24px padding, 8px radius, muted 1px border, label 16/20 semibold on the
 * left, control on the right. Selected and error states draw a 2px border
 * with an inset shadow so the tile does not grow by a pixel.
 */
export function endTileStyle(
	isInvalid: boolean,
	isSelected: boolean,
): CSSProperties {
	// Figma's error tiles use the same #af4546 as the error line (see
	// QuestionErrorBanner), darker than SGDS's danger border token.
	const ring = isInvalid
		? "#af4546"
		: isSelected
			? "var(--sgds-primary-border-color-default)"
			: null;
	return {
		...tileStyle,
		cursor: "pointer",
		justifyContent: "space-between",
		// Figma tiles are 68px with the 1px border inside: 23 + 20 + 23 + 2.
		padding: "23px",
		borderRadius: "8px",
		border: `1px solid ${ring ?? "var(--sgds-border-color-muted)"}`,
		boxShadow: ring ? `inset 0 0 0 1px ${ring}` : undefined,
	};
}

// The SGDS control's host box is taller than its circle, which made tiles
// ~10px taller than Figma's 68px. A 20px box keeps the row at the label
// height; the control stays centred and overflows it visually.
/**
 * SGDS radio and checkbox groups add an empty label row (8px fieldset gap)
 * and 4px top padding before the slotted tiles. Figma puts the first tile
 * 24px under the question hint, which the card's own 24px gap already gives,
 * so zero those out on the group only (repo QA round 2, 1 Dec 2026).
 */
const groupSpacingReset = {
	"--sgds-form-gap-md": "0",
	"--sgds-padding-2-xs": "0",
} as CSSProperties;

export const endControlBoxStyle: CSSProperties = {
	display: "flex",
	alignItems: "center",
	height: "20px",
	flex: "none",
};

export function EndTileLabel({
	label,
	helperText,
	weight,
	gapToControl = 16,
}: {
	label: ReactNode;
	helperText?: ReactNode;
	weight: 400 | 600;
	/** Space between the label and the control. */
	gapToControl?: number;
}) {
	return (
		<span
			style={{
				flex: "1 0 0",
				display: "flex",
				flexDirection: "column",
				gap: "8px",
				paddingRight: `${gapToControl}px`,
			}}
		>
			<span
				style={{
					fontSize: "16px",
					lineHeight: "20px",
					fontWeight: weight,
					color: "var(--sgds-color-default)",
				}}
			>
				{label}
			</span>
			{helperText ? (
				<span
					style={{
						fontSize: "14px",
						lineHeight: "20px",
						color: "var(--sgds-color-subtle)",
					}}
				>
					{helperText}
				</span>
			) : null}
		</span>
	);
}

/**
 * Figma "Error · Continue without an answer": a bold red line with an icon
 * above the tiles. Focus moves to it each time it appears (Figma note
 * 3989:61890).
 */
function TileGroupError({
	message,
	takesFocus,
}: {
	message: string;
	takesFocus: boolean;
}) {
	const ref = useRef<HTMLDivElement>(null);
	// biome-ignore lint/correctness/useExhaustiveDependencies: only when it first appears.
	useEffect(() => {
		if (takesFocus) ref.current?.focus();
	}, []);
	return <QuestionErrorBanner ref={ref} message={message} />;
}

/**
 * Keyboard support for radio tiles. SgdsRadioGroup only looks at its direct
 * children, so with each radio inside a tile it put the tab stop on the tile
 * wrapper and the Space and arrow keys did nothing. This gives the standard
 * radio behaviour back: one tab stop (the chosen radio, or the first), Space
 * chooses it, and the arrow keys move and choose.
 */
function RadioTileList({
	gap,
	children,
}: {
	gap: string;
	children: ReactNode;
}) {
	// Its own component, so the effect runs once SgdsRadioGroup has loaded and
	// the tiles are on the page.
	const ref = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		type Radio = HTMLElement & { checked?: boolean; disabled?: boolean };
		const ownGroup = node.closest("sgds-radio-group");
		// Leaves out radios of another group nested in a reveal block.
		const radios = () =>
			[...node.querySelectorAll<Radio>("sgds-radio")].filter(
				(radio) =>
					radio.closest("sgds-radio-group") === ownGroup && !radio.disabled,
			);

		const setTabStop = () => {
			if (node.hasAttribute("tabindex")) node.removeAttribute("tabindex");
			const all = radios();
			const stop = all.find((radio) => radio.checked) ?? all[0];
			for (const radio of all) {
				const wanted = radio === stop ? "0" : "-1";
				if (radio.getAttribute("tabindex") !== wanted) {
					radio.setAttribute("tabindex", wanted);
				}
			}
		};
		// SGDS sets its own tabindex after it loads and on every change.
		const observer = new MutationObserver(setTabStop);
		observer.observe(node, {
			attributes: true,
			attributeFilter: ["tabindex"],
			childList: true,
			subtree: true,
		});
		setTabStop();

		const onKeyDown = (event: KeyboardEvent) => {
			const all = radios();
			const index = all.indexOf(event.target as Radio);
			if (index === -1) return;
			const step =
				event.key === " "
					? 0
					: event.key === "ArrowDown" || event.key === "ArrowRight"
						? 1
						: event.key === "ArrowUp" || event.key === "ArrowLeft"
							? -1
							: null;
			if (step === null) return;
			event.preventDefault();
			event.stopPropagation();
			const next = all[(index + step + all.length) % all.length];
			next.focus();
			next.click();
		};
		node.addEventListener("keydown", onKeyDown);
		return () => {
			observer.disconnect();
			node.removeEventListener("keydown", onKeyDown);
		};
	}, []);

	return (
		<div ref={ref} style={{ display: "flex", flexDirection: "column", gap }}>
			{children}
		</div>
	);
}

export type TileRadioOption = {
	value: string;
	label: ReactNode;
	helperText?: ReactNode;
	/** Rendered indented below this tile when it is selected (reveal content). */
	reveal?: ReactNode;
	/** Overrides the reveal block's spacing for one option, e.g. an indent. */
	revealStyle?: CSSProperties;
};

export function TileRadioGroup({
	name,
	ariaLabel,
	value,
	onChange,
	options,
	required = true,
	hasFeedback = false,
	invalidFeedback,
	invalid = false,
	error,
	answerError,
	errorPosition = "above",
	controlPosition = "start",
	labelWeight = 400,
	revealVariant = "nested",
}: {
	name: string;
	ariaLabel: string;
	value: string;
	onChange: (value: string) => void;
	options: TileRadioOption[];
	/**
	 * "flat": reveal fields sit under the tiles with no grey line or indent
	 * (Figma S06h · State · Address is different).
	 */
	revealVariant?: "nested" | "flat";
	/**
	 * Shows Figma's error line above the tiles and red tile borders. Pass the
	 * message only while the error should show.
	 */
	error?: string;
	/**
	 * Same look as `error`, for an answer that is picked but cannot be used
	 * (Figma S07b · Error · Successor place already taken, 5063:50801). It can
	 * show as soon as the user picks, so it is read out but does not move focus.
	 */
	answerError?: string;
	/** "below": `error` sits under the tiles (Figma S07b-0 · Error, 5013:59418). */
	errorPosition?: "above" | "below";
	required?: boolean;
	hasFeedback?: boolean;
	invalidFeedback?: string;
	/**
	 * Red tile borders only, without SGDS's own feedback text or red radio
	 * circles — for screens that show their own error row above the tiles
	 * (Figma "Error · Continue without an answer").
	 */
	invalid?: boolean;
	/**
	 * "end": label on the left, radio on the right — "SGDS Tile radio" in the
	 * After-UT Figma (S04-2 onwards). The label becomes the radio's accessible
	 * name, like TileCheckbox below.
	 */
	controlPosition?: "start" | "end";
	labelWeight?: 400 | 600;
}) {
	const isInvalid =
		Boolean(answerError) ||
		((hasFeedback || invalid || Boolean(error)) && value === "");
	const emptyError =
		error && value === "" ? (
			<TileGroupError message={error} takesFocus />
		) : null;
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			{answerError ? (
				<TileGroupError message={answerError} takesFocus={false} />
			) : errorPosition === "above" ? (
				emptyError
			) : null}
			<SgdsRadioGroup
				style={groupSpacingReset}
				name={name}
				aria-label={ariaLabel}
				value={value}
				required={required}
				hasFeedback={hasFeedback}
				invalidFeedback={invalidFeedback}
				onSgdsChange={(event) => onChange(event.detail.value as string)}
			>
				<RadioTileList gap={controlPosition === "end" ? "10px" : "12px"}>
					{options.map((option) => (
						<div
							key={option.value}
							style={{ display: "flex", flexDirection: "column", gap: "0" }}
						>
							{controlPosition === "end" ? (
								<ClickableTile
									style={endTileStyle(isInvalid, value === option.value)}
									selector="sgds-radio"
								>
									<EndTileLabel
										label={option.label}
										helperText={option.helperText}
										weight={labelWeight}
									/>
									<span style={endControlBoxStyle}>
										<SgdsRadio
											value={option.value}
											checked={value === option.value}
											aria-label={
												typeof option.label === "string"
													? option.label
													: undefined
											}
										/>
									</span>
								</ClickableTile>
							) : (
								<ClickableTile
									style={tileWrapperStyle(isInvalid, value === option.value)}
									selector="sgds-radio"
								>
									<SgdsRadio
										value={option.value}
										checked={value === option.value}
									>
										<div
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "4px",
												pointerEvents: "none",
											}}
										>
											<span>{option.label}</span>
											{option.helperText ? (
												<span
													style={{
														fontSize: "14px",
														color: "var(--sgds-color-subtle)",
													}}
												>
													{option.helperText}
												</span>
											) : null}
										</div>
									</SgdsRadio>
								</ClickableTile>
							)}
							{value === option.value && option.reveal ? (
								<RevealBlock variant={revealVariant} style={option.revealStyle}>
									{option.reveal}
								</RevealBlock>
							) : null}
						</div>
					))}
				</RadioTileList>
			</SgdsRadioGroup>
			{errorPosition === "below" ? emptyError : null}
		</div>
	);
}

export type TileCheckboxOption = {
	value: string;
	label: ReactNode;
	helperText?: ReactNode;
};

export function TileCheckboxGroup({
	name,
	ariaLabel,
	value,
	onChange,
	options,
	required = true,
	hasFeedback = false,
	invalidFeedback,
	error,
	controlPosition = "start",
	labelWeight = 400,
	shownFirst,
}: {
	name: string;
	ariaLabel: string;
	value: string[];
	onChange: (value: string[]) => void;
	options: TileCheckboxOption[];
	required?: boolean;
	hasFeedback?: boolean;
	invalidFeedback?: string;
	/** Same as TileRadioGroup's `error`. */
	error?: string;
	/** "end": label left, checkbox right ("Tile checkbox" in Figma). */
	controlPosition?: "start" | "end";
	labelWeight?: 400 | 600;
	/**
	 * Show only this many options at first, with a "Show N more" button
	 * (Figma S04-3, 26 Nov). The hidden tiles stay in the group (just not
	 * displayed), so ticked answers are never lost when the list is closed.
	 */
	shownFirst?: number;
}) {
	const isInvalid = (hasFeedback || Boolean(error)) && value.length === 0;
	const groupRef = useRef<HTMLDivElement>(null);
	const focusAfterToggle = useRef<"first-new" | "toggle" | null>(null);
	const hiddenCount =
		shownFirst !== undefined ? Math.max(options.length - shownFirst, 0) : 0;
	// Figma rule: if a hidden option is already ticked (e.g. coming back from
	// the order preview), the list loads open.
	const [expanded, setExpanded] = useState(
		() =>
			hiddenCount > 0 &&
			options.slice(shownFirst).some((option) => value.includes(option.value)),
	);
	return (
		<div
			ref={groupRef}
			style={{ display: "flex", flexDirection: "column", gap: "12px" }}
		>
			{error && value.length === 0 ? (
				<TileGroupError message={error} takesFocus />
			) : null}
			<SgdsCheckboxGroup
				style={groupSpacingReset}
				name={name}
				aria-label={ariaLabel}
				value={value.join(";")}
				required={required}
				hasFeedback={hasFeedback}
				invalidFeedback={invalidFeedback}
				onSgdsChange={(event) => {
					const raw = event.detail.value as string;
					onChange(raw.length === 0 ? [] : raw.split(";"));
				}}
			>
				{(() => {
					const gap = controlPosition === "end" ? "10px" : "12px";
					const renderTile = (
						option: (typeof options)[number],
						index: number,
					) =>
						controlPosition === "end" ? (
							<ClickableTile
								key={option.value}
								style={endTileStyle(isInvalid, value.includes(option.value))}
								selector="sgds-checkbox"
								dataIndex={index}
							>
								<EndTileLabel
									label={option.label}
									helperText={option.helperText}
									weight={labelWeight}
								/>
								<span style={endControlBoxStyle}>
									<SgdsCheckbox
										value={option.value}
										checked={value.includes(option.value)}
										aria-label={
											typeof option.label === "string"
												? option.label
												: undefined
										}
									/>
								</span>
							</ClickableTile>
						) : (
							<ClickableTile
								key={option.value}
								style={tileWrapperStyle(
									isInvalid,
									value.includes(option.value),
								)}
								selector="sgds-checkbox"
							>
								<SgdsCheckbox
									value={option.value}
									checked={value.includes(option.value)}
								>
									<div
										style={{
											display: "flex",
											flexDirection: "column",
											gap: "4px",
											pointerEvents: "none",
										}}
									>
										<span>{option.label}</span>
										{option.helperText ? (
											<span
												style={{
													fontSize: "14px",
													color: "var(--sgds-color-subtle)",
												}}
											>
												{option.helperText}
											</span>
										) : null}
									</div>
								</SgdsCheckbox>
							</ClickableTile>
						);
					const listStyle = {
						display: "flex",
						flexDirection: "column",
						gap,
					} as const;
					const firstCount =
						hiddenCount > 0 ? (shownFirst ?? 0) : options.length;
					return (
						<>
							<div style={listStyle}>
								{options
									.slice(0, firstCount)
									.map((option, index) => renderTile(option, index))}
							</div>
							{hiddenCount > 0 ? (
								// Opens and closes with an eased height (da-collapse), like
								// the select field. The tiles stay mounted so ticked answers
								// are never lost; `inert` keeps closed tiles out of the tab
								// order and away from screen readers.
								<div
									className="da-collapse"
									data-open={expanded ? "true" : "false"}
									inert={!expanded}
								>
									<div className="da-collapse-inner">
										<div style={{ ...listStyle, paddingTop: gap }}>
											{options
												.slice(firstCount)
												.map((option, i) => renderTile(option, firstCount + i))}
										</div>
									</div>
								</div>
							) : null}
						</>
					);
				})()}
			</SgdsCheckboxGroup>
			{hiddenCount > 0 ? (
				<ShowMoreToggle
					expanded={expanded}
					hiddenCount={hiddenCount}
					focusRequest={focusAfterToggle}
					onToggle={() => {
						focusAfterToggle.current = expanded ? "toggle" : "first-new";
						setExpanded((open) => !open);
					}}
					onAfterExpand={() => {
						// Figma: focus moves to the first new tile.
						groupRef.current
							?.querySelector<HTMLElement & { focus: () => void }>(
								`[data-tile-index="${shownFirst}"] sgds-checkbox`,
							)
							?.focus();
					}}
				/>
			) : null}
		</div>
	);
}

/**
 * A single tile checkbox with the label on the left and the checkbox on the
 * right — "SGDS Tile checkbox" in Figma (e.g. S08a "I have read what a deputy
 * must do", S08b v2 "Based on what you told us"). The label is read by screen
 * readers through the checkbox's ariaLabel; clicking anywhere on the tile
 * toggles it.
 */
export function TileCheckbox({
	checked,
	onChange,
	label,
	ariaLabel,
	hasError = false,
	labelWeight = 400,
}: {
	checked: boolean;
	onChange: (checked: boolean) => void;
	label: ReactNode;
	ariaLabel: string;
	hasError?: boolean;
	labelWeight?: 400 | 600;
}) {
	return (
		<ClickableTile
			selector="sgds-checkbox"
			style={{
				...tileWrapperStyle(hasError, checked),
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "16px",
			}}
		>
			<span
				style={{
					flex: "1 0 0",
					fontSize: "16px",
					fontWeight: labelWeight,
					color: "var(--sgds-color-default)",
				}}
			>
				{label}
			</span>
			<SgdsCheckbox
				ariaLabel={ariaLabel}
				checked={checked}
				onSgdsChange={(event) => onChange(event.detail.checked)}
			/>
		</ClickableTile>
	);
}

// Nested follow-up under a selected tile. Jes's rule (25 Nov): 12px of space
// between the selected tile and the nested section, on every selection.
const revealBlockStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "12px",
	marginTop: "12px",
	padding: "8px 0 8px 20px",
	borderLeft: "4px solid var(--sgds-border-color-muted)",
};

/**
 * "Panel · Follow-up questions" (Figma, 9 Dec 2026, e.g. S04-1 4947:48197 and
 * S07c 4854:79263): the follow-up questions that an answer opens sit in a
 * light grey panel with a 4px brand-purple line on the left (same colour as
 * the selected tile border), 12px under the answer. Padding 20 / 20 / 20 /
 * 24 left, 24px between questions. Custom pattern: SGDS has no conditional
 * reveal component.
 */
export const followUpPanelStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "24px",
	marginTop: "12px",
	padding: "20px 20px 20px 24px",
	// Figma fill #f8f9fb is a raw colour, not an SGDS token.
	background: "#f8f9fb",
	borderLeft: "4px solid var(--sgds-primary-border-color-default)",
	borderRadius: "4px",
	minWidth: 0,
};

const flatRevealStyle: CSSProperties = {
	display: "flex",
	flexDirection: "column",
	gap: "24px",
	marginTop: "24px",
};

export function RevealBlock({
	children,
	variant = "nested",
	style,
}: {
	children: ReactNode;
	variant?: "nested" | "flat";
	style?: CSSProperties;
}) {
	const ref = useRef<HTMLDivElement>(null);

	// Every SGDS component event (including a nested SgdsRadioGroup's own
	// "sgds-change") is emitted with { bubbles: true, composed: true } and no
	// target check on the listening side — so a reveal block nested inside an
	// outer SgdsRadioGroup has its inner group's change event bubble straight
	// into the outer group's onSgdsChange handler too, overwriting the outer
	// selection. Native click also bubbles the same way. Both must be stopped
	// with a real DOM listener (React's onClick only binds at the root and
	// can't intercept this before it reaches the outer group's slot).
	//
	// Keydown needs the same treatment: the outer SgdsRadioGroup listens for
	// Space and the arrow keys on its slot and treats them as radio keys —
	// it calls preventDefault (so no space is typed) and re-selects a radio,
	// which re-renders and makes the page jump. Arrow keys would even switch
	// the outer answer. Stopping keydown here keeps typing in a revealed text
	// field (e.g. a parent's Full name) local to that field. A nested
	// SgdsRadioGroup inside the reveal still gets its own keys, since it sits
	// below this node.
	useEffect(() => {
		const node = ref.current;
		if (!node) return;
		const stop = (event: Event) => event.stopPropagation();
		node.addEventListener("click", stop);
		node.addEventListener("sgds-change", stop);
		node.addEventListener("keydown", stop);
		return () => {
			node.removeEventListener("click", stop);
			node.removeEventListener("sgds-change", stop);
			node.removeEventListener("keydown", stop);
		};
	}, []);

	return (
		<div
			ref={ref}
			style={{
				...(variant === "flat" ? flatRevealStyle : revealBlockStyle),
				...style,
			}}
		>
			{children}
		</div>
	);
}

// SGDS writing guide: one to nine are written in words.
const NUMBER_WORDS: Record<number, string> = {
	1: "one",
	2: "two",
	3: "three",
	4: "four",
	5: "five",
	6: "six",
	7: "seven",
	8: "eight",
	9: "nine",
};

/**
 * "Show N more" / "Show fewer" under a long tile list (Figma S04-3 3989:61127
 * and state 4297:35796): SGDS ghost brand button with a trailing chevron.
 * Closed, it sits under the last shown tile; open, it moves to the bottom of
 * the list. After "Show fewer", focus returns to the button.
 */
function ShowMoreToggle({
	expanded,
	hiddenCount,
	focusRequest,
	onToggle,
	onAfterExpand,
}: {
	expanded: boolean;
	hiddenCount: number;
	focusRequest: { current: "first-new" | "toggle" | null };
	onToggle: () => void;
	onAfterExpand: () => void;
}) {
	const ref = useRef<HTMLElement & { focus: () => void }>(null);

	// SgdsButton does not forward aria-expanded, so set it on the inner
	// native button in its shadow DOM.
	useEffect(() => {
		let frame = 0;
		const apply = () => {
			const inner = ref.current?.shadowRoot?.querySelector("button, a");
			if (!inner) {
				frame = window.requestAnimationFrame(apply);
				return;
			}
			inner.setAttribute("aria-expanded", expanded ? "true" : "false");
		};
		apply();
		return () => window.cancelAnimationFrame(frame);
	}, [expanded]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: runs after each open/close so focus lands once the tiles are shown or hidden.
	useEffect(() => {
		const request = focusRequest.current;
		if (!request) return;
		focusRequest.current = null;
		// Wait a frame so the newly shown tiles are laid out.
		const frame = window.requestAnimationFrame(() => {
			if (request === "first-new") onAfterExpand();
			else ref.current?.focus();
		});
		return () => window.cancelAnimationFrame(frame);
	}, [expanded, focusRequest, onAfterExpand]);

	return (
		<div style={{ display: "flex" }}>
			<SgdsButton ref={ref} variant="ghost" onClick={onToggle}>
				{expanded
					? "Show fewer"
					: `Show ${NUMBER_WORDS[hiddenCount] ?? hiddenCount} more`}
				<SgdsIcon
					slot="rightIcon"
					name="chevron-down"
					className="da-chevron"
					data-open={expanded ? "true" : "false"}
				/>
			</SgdsButton>
		</div>
	);
}
