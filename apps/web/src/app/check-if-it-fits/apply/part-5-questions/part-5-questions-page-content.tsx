"use client";

import { useRouter } from "next/navigation";
import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import {
	ApplyButtons,
	ApplyCard,
	ApplyShell,
} from "../../../../components/check-if-it-fits/apply-shell";
import { GoBackToStep2Modal } from "../../../../components/check-if-it-fits/confirm-leave-modal";
import { InfoIcon } from "../../../../components/check-if-it-fits/info-icon";
import { SuggestedFixes } from "../../../../components/check-if-it-fits/spelling-check";
import { useApplyRouting } from "../../../../components/check-if-it-fits/use-apply-routing";
import {
	ANSWER_CHARACTER_LIMIT,
	buildOrderAnswerItems,
	fixSpelling,
	isAnswerTooLong,
	type NecessityQuestionId,
	necessityAnswers,
	PART5_ASKED_QUESTIONS,
	type Part5Item,
	type Part5Question,
} from "../../../../lib/check-if-it-fits/apply-logic";
import {
	APPLY_ROUTES,
	step2EditRoute,
} from "../../../../lib/check-if-it-fits/apply-routes";
import {
	type Part5AnswerId,
	useApply,
} from "../../../../lib/check-if-it-fits/apply-state";
import { useOrders } from "../../../../lib/check-if-it-fits/orders-state";
import {
	SgdsAlert,
	SgdsButton,
	SgdsIcon,
	SgdsTextarea,
} from "../../../../lib/sgds/dynamic-components";

const CHECK_MILLISECONDS = 800;

const textareaWrapperStyle = {
	"--sgds-dimension-136": "120px",
} as CSSProperties;

type Suggestion = {
	questionId: Part5AnswerId;
	fixed: string;
	unchanged: boolean;
};

function QuestionBlock({
	hideNumber,
	number,
	question,
	value,
	onChange,
	suggestion,
	onCheck,
	isChecking,
	onUse,
	onKeep,
	emptyCheckMessage,
	notice,
	required,
	hint,
}: {
	/** Shows a red * after the question (all 3 court questions are required). */
	required?: boolean;
	/** Short grey line under the question. */
	hint?: string;
	/** Grey info box above the answer box (for example "we filled this in"). */
	notice?: string;
	hideNumber?: boolean;
	number: number;
	question: Part5Question;
	value: string;
	onChange: (value: string) => void;
	suggestion: Suggestion | undefined;
	onCheck: () => void;
	isChecking: boolean;
	onUse: () => void;
	onKeep: () => void;
	emptyCheckMessage: boolean;
}) {
	const tooLong = isAnswerTooLong(value);
	const addOption = (label: string) => {
		const current = value.trim();
		onChange(current === "" ? label : `${current}, ${label.toLowerCase()}`);
	};

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
			<h3
				style={{
					fontSize: "16px",
					fontWeight: 500,
					lineHeight: "24px",
					color: "var(--sgds-color-default)",
					margin: 0,
				}}
			>
				{hideNumber ? "" : `${number}. `}
				{question.title}
				{required ? (
					<span
						aria-hidden="true"
						style={{ color: "var(--sgds-form-danger-color-default)" }}
					>
						{" "}
						*
					</span>
				) : null}
			</h3>
			{hint ? (
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-subtle)",
						margin: 0,
					}}
				>
					{hint}
				</p>
			) : null}
			{question.forLabel ? (
				<p
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{question.forLabel}
				</p>
			) : null}
			{question.intro || question.points.length > 0 ? (
				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					{question.intro}
					{question.points.length > 0
						? ` ${question.pointsLead ?? "You can write about:"}`
						: ""}
				</p>
			) : null}
			{question.points.length > 0 ? (
				<ul
					style={{
						margin: 0,
						paddingLeft: "20px",
						fontSize: "14px",
						lineHeight: "16px",
						color: "var(--sgds-color-default)",
					}}
				>
					{question.points.map((point) => (
						<li key={point}>{point}</li>
					))}
				</ul>
			) : null}

			{question.quickOptions ? (
				<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
					{question.quickOptions.map((option) => (
						<SgdsButton
							key={option}
							variant="outline"
							ariaLabel={`Add ${option}`}
							onClick={() => addOption(option)}
						>
							<SgdsIcon slot="leftIcon" name="plus" />
							{option}
						</SgdsButton>
					))}
				</div>
			) : null}

			{notice ? (
				<SgdsAlert show variant="neutral" outlined>
					<InfoIcon slot="icon" />
					{notice}
				</SgdsAlert>
			) : null}

			<div style={textareaWrapperStyle}>
				<SgdsTextarea
					aria-label={question.title}
					required={required}
					name={`part5-${question.id}`}
					placeholder={question.placeholder}
					value={value}
					invalid={tooLong}
					hasFeedback={tooLong ? true : undefined}
					invalidFeedback={
						tooLong
							? `Your answer is longer than iFAMS allows. Shorten it to ${ANSWER_CHARACTER_LIMIT} characters or less.`
							: undefined
					}
					onSgdsInput={(event) =>
						onChange((event.target as HTMLTextAreaElement).value)
					}
				/>
			</div>

			{suggestion ? (
				<SuggestedFixes suggestion={suggestion} onUse={onUse} onKeep={onKeep} />
			) : (
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<SgdsButton
						variant="outline"
						ariaLabel="Check spelling and grammar"
						disabled={isChecking}
						onClick={onCheck}
					>
						<SgdsIcon slot="leftIcon" name="star-ai" />
						{isChecking ? "Checking…" : "Check spelling and grammar"}
					</SgdsButton>
					{emptyCheckMessage ? (
						<span
							role="status"
							style={{ fontSize: "14px", color: "var(--sgds-color-subtle)" }}
						>
							Write your answer first, then check it.
						</span>
					) : null}
				</div>
			)}
		</div>
	);
}

function OrderAnswerCard({
	item,
	onEdit,
}: {
	item: Part5Item;
	onEdit: () => void;
}) {
	const answer = item.answer.trim();
	return (
		<div
			style={{
				display: "flex",
				justifyContent: "space-between",
				alignItems: "flex-start",
				gap: "16px",
				padding: "12px 16px",
				border: "1px solid var(--sgds-border-color-muted)",
				borderRadius: "8px",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
				<span
					style={{
						fontSize: "14px",
						fontWeight: 600,
						color: "var(--sgds-color-default)",
					}}
				>
					{item.forLabel}
				</span>
				<span
					style={{
						fontSize: "16px",
						fontWeight: 500,
						color: "var(--sgds-color-default)",
					}}
				>
					{item.title}
				</span>
				<span style={{ fontSize: "14px", color: "var(--sgds-color-default)" }}>
					{answer || "Not answered yet"}
				</span>
			</div>
			{/* PLACEHOLDER — confirm against Figma: Figma only shows the word "Edit". */}
			<SgdsButton
				variant="ghost"
				ariaLabel={`Edit your answer. ${item.title}`}
				onClick={onEdit}
			>
				<SgdsIcon slot="leftIcon" name="edit" />
				Edit
			</SgdsButton>
		</div>
	);
}

export function Part5QuestionsPageContent() {
	const router = useRouter();
	const { go } = useApplyRouting();
	const { answers, setAnswer } = useApply();
	const { pickedOrders, whyByTopic } = useOrders();

	const orderAnswers = useMemo(
		() => buildOrderAnswerItems(pickedOrders, whyByTopic),
		[pickedOrders, whyByTopic],
	);

	const [suggestion, setSuggestion] = useState<Suggestion | undefined>();
	const [checkingId, setCheckingId] = useState<NecessityQuestionId>();
	const [emptyCheckId, setEmptyCheckId] = useState<NecessityQuestionId>();
	const [showLengthError, setShowLengthError] = useState(false);
	const [editTopic, setEditTopic] = useState<string | undefined>();
	const [modalOpen, setModalOpen] = useState(false);

	const values = necessityAnswers(answers);
	const anyTooLong = PART5_ASKED_QUESTIONS.some((question) =>
		isAnswerTooLong(values[question.id]),
	);

	const handleCheck = (id: NecessityQuestionId) => {
		const value = values[id];
		if (value.trim() === "") {
			setEmptyCheckId(id);
			return;
		}
		setEmptyCheckId(undefined);
		setSuggestion(undefined);
		setCheckingId(id);
		window.setTimeout(() => {
			const fixed = fixSpelling(value);
			setSuggestion({ questionId: id, fixed, unchanged: fixed === value });
			setCheckingId(undefined);
		}, CHECK_MILLISECONDS);
	};

	const handleContinue = () => {
		if (anyTooLong) {
			setShowLengthError(true);
			return;
		}
		go(APPLY_ROUTES.part5Documents, { keepEditing: true });
	};

	return (
		<ApplyShell
			part={5}
			chatMessage="In part 5, the court asks 3 questions about why you need this application. You already said why you need each order in step 2. Check those answers too."
		>
			<ApplyCard
				eyebrow="PART 5 OF 6 · WHY YOU NEED THE ORDERS"
				title="Answer the court’s 3 questions, then check your order answers"
			>
				<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
					<h3
						style={{
							fontSize: "18px",
							fontWeight: 600,
							lineHeight: "28px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Necessity for this application
					</h3>
					<p
						style={{
							fontSize: "14px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						The court asks these 3 questions. Answer each one in your own words.
					</p>
				</div>

				{PART5_ASKED_QUESTIONS.map((question, index) => (
					<QuestionBlock
						key={question.id}
						number={index + 1}
						required
						hint={question.hint}
						question={{
							id: question.id,
							title: question.title,
							forLabel: "",
							intro: "",
							points: [],
							placeholder: "",
							orderIds: [],
						}}
						value={values[question.id]}
						notice={
							question.id === "reason"
								? "We filled this in from what you told us at the start. Check that it is correct. You are responsible for the answers you submit."
								: undefined
						}
						onChange={(value) => {
							setAnswer(question.id, value);
							setEmptyCheckId(undefined);
							if (suggestion?.questionId === question.id) {
								setSuggestion(undefined);
							}
						}}
						suggestion={
							suggestion?.questionId === question.id ? suggestion : undefined
						}
						isChecking={checkingId === question.id}
						emptyCheckMessage={emptyCheckId === question.id}
						onCheck={() => handleCheck(question.id)}
						onUse={() => {
							if (suggestion) setAnswer(question.id, suggestion.fixed);
							setSuggestion(undefined);
						}}
						onKeep={() => setSuggestion(undefined)}
					/>
				))}

				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<h3
						style={{
							fontSize: "16px",
							fontWeight: 500,
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						Your answers about the orders
					</h3>
					<p
						style={{
							fontSize: "14px",
							color: "var(--sgds-color-default)",
							margin: 0,
						}}
					>
						These are the orders you picked in step 2, with your answers. Select
						Edit to change one. We take you back to step 2, then bring you back
						here.
					</p>
					{orderAnswers.map((item) => (
						<OrderAnswerCard
							key={item.id}
							item={item}
							onEdit={() => {
								setEditTopic(item.topic);
								setModalOpen(true);
							}}
						/>
					))}
				</div>

				<p
					style={{
						fontSize: "14px",
						color: "var(--sgds-color-default)",
						margin: 0,
					}}
				>
					You can leave these questions blank for now. You must answer all 3
					before you submit.
				</p>
				{showLengthError && anyTooLong ? (
					<p
						role="alert"
						style={{
							fontSize: "14px",
							color: "var(--sgds-form-danger-color-default, #b42318)",
							margin: 0,
						}}
					>
						Your answer is too long. Shorten it to continue.
					</p>
				) : null}
				<ApplyButtons
					onBack={() => go(APPLY_ROUTES.part4)}
					onNext={handleContinue}
					nextLabel="Save and continue"
				/>
			</ApplyCard>
			<GoBackToStep2Modal
				open={modalOpen}
				onCancel={() => setModalOpen(false)}
				onConfirm={() => {
					setModalOpen(false);
					router.push(step2EditRoute(editTopic ?? "bank-accounts"));
				}}
			/>
		</ApplyShell>
	);
}
