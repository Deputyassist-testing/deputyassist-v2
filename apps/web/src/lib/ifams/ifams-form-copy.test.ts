import { describe, expect, it } from "vitest";
import {
	mergeSnapshots,
	parseInformationText,
	readCopyEdits,
	readDeclarationConfirmed,
	resolvedAnswers,
	resolvedCopyValue,
	resolveFieldValue,
} from "./ifams-form-copy";

describe("mergeSnapshots (the iFAMS copy is the master)", () => {
	const previous = {
		aName: "Rachel Tan",
		email: "rachel@example.com",
		contact: "91234567",
	};

	it("keeps what the user changed on iFAMS when the chat did not change", () => {
		const merged = mergeSnapshots(
			previous,
			{ ...previous },
			{ ...previous, email: "new@example.com" },
		);
		expect(merged.email).toBe("new@example.com");
	});

	it("lets a chat edit overwrite only the matching iFAMS field", () => {
		const merged = mergeSnapshots(
			previous,
			{ ...previous, contact: "98887777" },
			{ ...previous, email: "new@example.com" },
		);
		expect(merged.contact).toBe("98887777");
		expect(merged.email).toBe("new@example.com");
		expect(merged.aName).toBe("Rachel Tan");
	});

	it("lets the chat win on a field edited in both places", () => {
		const merged = mergeSnapshots(
			previous,
			{ ...previous, email: "chat@example.com" },
			{ ...previous, email: "ifams@example.com" },
		);
		expect(merged.email).toBe("chat@example.com");
	});

	it("treats the iFAMS copy as the master when nothing was recorded before", () => {
		const merged = mergeSnapshots(
			undefined,
			{ aName: "From chat", email: "chat@example.com" },
			{ email: "ifams@example.com" },
		);
		expect(merged).toEqual({ aName: "From chat", email: "ifams@example.com" });
	});

	it("drops a field the chat removed, keeps one only iFAMS has", () => {
		const merged = mergeSnapshots(
			{ a: "1", repeatVar1x: "bank" },
			{ a: "1" },
			{ a: "1", repeatVar1x: "bank", typedOnIfams: "hello" },
		);
		expect(merged.repeatVar1x).toBeUndefined();
		expect(merged.typedOnIfams).toBe("hello");
	});

	it("keeps ticks (booleans) and open sections from both sides", () => {
		const merged = mergeSnapshots(
			{ box: false, __revealedButtons: ["a"] },
			{ box: false, __revealedButtons: ["a", "b"] },
			{ box: true, __revealedButtons: ["a", "c"] },
		);
		expect(merged.box).toBe(true);
		expect([...(merged.__revealedButtons as string[])].sort()).toEqual([
			"a",
			"b",
			"c",
		]);
	});
});

describe("resolveFieldValue", () => {
	it("shows the iFAMS value while the chat answer is unchanged", () => {
		expect(resolveFieldValue("a", "a", "b")).toBe("b");
	});
	it("shows the chat answer once the chat changed it", () => {
		expect(resolveFieldValue("a", "c", "b")).toBe("c");
	});
	it("shows the chat answer when iFAMS has not opened yet", () => {
		expect(resolveFieldValue(undefined, "a", undefined)).toBe("a");
		expect(resolveFieldValue(undefined, "a", "b")).toBe("a");
	});
});

describe("parseInformationText and resolvedAnswers", () => {
	const questions = [
		{ id: "reason", title: "Why a deputy is needed" },
		{ id: "expenses", title: "Bills and costs" },
	];
	const info =
		"Why a deputy is needed\nShe cannot decide.\n\nBills and costs\nRent and food.";

	it("splits the box back into one answer per question title", () => {
		expect(parseInformationText(info)).toEqual({
			"Why a deputy is needed": "She cannot decide.",
			"Bills and costs": "Rent and food.",
		});
	});

	it("uses the edited iFAMS text when the chat has not changed since", () => {
		const edits = {
			information: {
				baseline: info,
				ifams: info.replace("Rent and food.", "Rent, food and nursing."),
			},
		};
		expect(
			resolvedAnswers(
				edits,
				questions,
				{ reason: "She cannot decide.", expenses: "Rent and food." },
				info,
			),
		).toEqual({
			reason: "She cannot decide.",
			expenses: "Rent, food and nursing.",
		});
	});

	it("uses the chat answers when the chat changed after iFAMS was filled", () => {
		const edits = {
			information: { baseline: info, ifams: "Bills and costs\nOld edit" },
		};
		const chatInfo = info.replace("Rent and food.", "Rent only.");
		expect(
			resolvedAnswers(
				edits,
				questions,
				{ reason: "She cannot decide.", expenses: "Rent only." },
				chatInfo,
			),
		).toEqual({ reason: "She cannot decide.", expenses: "Rent only." });
	});

	it("returns the chat answers when iFAMS holds nothing", () => {
		expect(resolvedAnswers({}, questions, { reason: "x" }, "")).toEqual({
			reason: "x",
			expenses: "",
		});
	});
});

describe("readCopyEdits and the declaration", () => {
	const draft = {
		page4: { email: "ifams@example.com" },
		page8: { declarationConfirm1: true, declarationConfirm2: true },
	};
	const baseline = { page4: { email: "chat@example.com" } };

	it("reads each mapped field with the value iFAMS was filled with", () => {
		const edits = readCopyEdits(draft, baseline);
		expect(edits.applicantEmail).toEqual({
			baseline: "chat@example.com",
			ifams: "ifams@example.com",
		});
		expect(edits.applicantMobile).toBeUndefined();
		expect(resolvedCopyValue(edits, "applicantEmail", "chat@example.com")).toBe(
			"ifams@example.com",
		);
		expect(
			resolvedCopyValue(edits, "applicantEmail", "other@example.com"),
		).toBe("other@example.com");
		expect(resolvedCopyValue(edits, "patientName", "Tan Mei Ling")).toBe(
			"Tan Mei Ling",
		);
	});

	it("is confirmed only when both boxes are ticked", () => {
		expect(readDeclarationConfirmed(draft)).toBe(true);
		expect(
			readDeclarationConfirmed({
				page8: { declarationConfirm1: true, declarationConfirm2: false },
			}),
		).toBe(false);
		expect(readDeclarationConfirmed({})).toBe(false);
	});
});
