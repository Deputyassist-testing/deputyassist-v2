"use client";

import { useEffect, useMemo } from "react";
import {
	applicantRelationshipCodeFor,
	buildIfamsFormData,
	type IfamsFormData,
	type IfamsPersonInput,
	saveIfamsFormData,
} from "../ifams/ifams-form-data";
import {
	buildPart5Items,
	DEMO_PART5_ORDERS,
	medicalReportDates,
	necessityAnswers,
	SAMPLE_MEDICAL_REPORT,
} from "./apply-logic";
import { PART5_DOCUMENT_ROWS } from "./apply-preview";
import { MOCK_MYINFO, useApply } from "./apply-state";
import { useApplyValues } from "./apply-values";
import {
	relationshipRevealValue,
	useCheckIfItFits,
} from "./check-if-it-fits-state";
import { useDocuments } from "./documents-state";
import { BANK_ACCOUNTS_ORDER_IDS, useOrders } from "./orders-state";
import {
	type RelevantPerson,
	useRelevantPersons,
} from "./relevant-persons-state";
import { useYourDetails } from "./your-details-state";

function asInput(person: RelevantPerson): IfamsPersonInput {
	return {
		fullName: person.fullName,
		relationshipLabel: person.relationshipLabel,
		idType: person.idType,
		idNumber: person.idNumber,
		dateOfBirth: person.dateOfBirth,
		alive: person.alive,
		canGiveConsent: person.canGiveConsent,
		email: person.email,
		mobile: person.mobile,
		cannotGiveConsentReason: person.cannotGiveConsentReason,
		successorDeputy: person.successorDeputy,
		isApplicant: person.isApplicant,
	};
}

function rowValue(rows: Array<{ key: string; value: string }>, key: string) {
	return rows.find((row) => row.key === key)?.value ?? "";
}

/**
 * Everything the iFAMS pages show, worked out from the Deputyship helper answers.
 * The applicant's own details always come from the (mock) MyInfo values; only
 * salutation, email and mobile are what the user confirmed in Part 2.
 */
export function useIfamsFormData(): IfamsFormData {
	const { contact, edits, answers } = useApply();
	const { part3Rows, personNric } = useApplyValues();
	const check = useCheckIfItFits();
	const { person, otherDeputy } = useYourDetails();
	const orders = useOrders();
	const relevant = useRelevantPersons();
	const { documents } = useDocuments();

	return useMemo(() => {
		const picked = BANK_ACCOUNTS_ORDER_IDS.filter((id) =>
			orders.bankAccountsOrders.has(id),
		);
		// Same fallback as Part 5 and the preview: with nothing picked (for
		// example after a page reload, which clears the orders), they all show the
		// demo orders. iFAMS must tick those too, or it would disagree with them.
		const shownOrders = picked.length > 0 ? picked : [...DEMO_PART5_ORDERS];
		const items = buildPart5Items(
			necessityAnswers(answers),
			orders.pickedOrders,
			orders.whyByTopic,
		);
		const howMany = edits["how-many"];
		const applyingWithAnother = howMany
			? howMany.trim().startsWith("2")
			: check.otherDeputy === "yes";
		const address = rowValue(part3Rows, "person-address");
		const sameAddress =
			rowValue(part3Rows, "person-address") === MOCK_MYINFO.address;

		const data = buildIfamsFormData({
			applicant: {
				salutation: contact.salutation,
				name: MOCK_MYINFO.name,
				nric: MOCK_MYINFO.nric,
				dateOfBirth: MOCK_MYINFO.dateOfBirth,
				nationality: MOCK_MYINFO.nationality,
				address: MOCK_MYINFO.address,
				email: contact.email,
				mobile: contact.mobile,
			},
			applicantRelationshipCode: applicantRelationshipCodeFor(
				check.relationship,
				relationshipRevealValue(check.relationship, check.relationshipReveals),
				contact.salutation,
			),
			applyingWithAnotherPerson: applyingWithAnother,
			otherApplicantIdType: otherDeputy.idType,
			otherApplicantId: otherDeputy.idNumber,
			isDeputyElsewhere: false,
			person: {
				salutation: rowValue(part3Rows, "person-salutation"),
				name: rowValue(part3Rows, "person-name"),
				idType: person.idType,
				nric: personNric,
				dateOfBirth: rowValue(part3Rows, "person-dob"),
				nationality: rowValue(part3Rows, "person-nationality"),
				address,
				addressSameAsApplicant: sameAddress,
				inCareHome: rowValue(part3Rows, "care-home") === "Yes",
				careHomeName: relevant.careHome.name,
			},
			existingCourtOrder: (edits["court-order"] ?? "No")
				.toLowerCase()
				.startsWith("yes"),
			orders: shownOrders,
			repeatAccounts: orders.repeatAccounts.map((account) => ({
				bank: account.bank,
				accountNumber: account.accountNumber,
				share: account.share,
			})),
			medicalReport: {
				reference: SAMPLE_MEDICAL_REPORT.reference,
				filedOn: medicalReportDates().filedSlash,
			},
			relevant: {
				father: relevant.father ? asInput(relevant.father) : undefined,
				mother: relevant.mother ? asInput(relevant.mother) : undefined,
				spouse: relevant.spouse ? asInput(relevant.spouse) : undefined,
				children: relevant.children.map(asInput),
				siblings: relevant.siblings.map(asInput),
				otherFamily: relevant.otherFamily.map(asInput),
				additionalInformation: relevant.additionalInformation,
				declarationsConfirmed: relevant.declarations.every(Boolean),
			},
			answers: items.map((item) => ({
				title: item.title,
				answer: item.answer,
			})),
		});
		// Page 7 lists the files the user added in Part 5, one row each.
		data.supportingDocuments = PART5_DOCUMENT_ROWS.flatMap((row) => {
			return documents[row.key].files.map((file) => ({
				type: row.title,
				fileName: file.name,
			}));
		});
		return data;
	}, [
		contact,
		edits,
		answers,
		part3Rows,
		personNric,
		check.otherDeputy,
		check.relationship,
		check.relationshipReveals,
		person.idType,
		otherDeputy.idType,
		otherDeputy.idNumber,
		orders.bankAccountsOrders,
		orders.pickedOrders,
		orders.whyByTopic,
		orders.repeatAccounts,
		relevant,
		documents,
	]);
}

/** Keeps the iFAMS pages' copy of the answers up to date while the user is in the apply flow. */
export function useSyncIfamsFormData(): void {
	const data = useIfamsFormData();
	useEffect(() => {
		saveIfamsFormData(data);
	}, [data]);
}
