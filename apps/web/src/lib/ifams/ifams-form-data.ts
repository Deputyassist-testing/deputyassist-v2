/**
 * What the ported iFAMS pages show, as a typed object.
 *
 * Deputyship helper (steps 1 to 3) works out these values from the user's answers
 * and writes them to sessionStorage; the iFAMS pages read them back and fill
 * the form. Keeping it in sessionStorage (not in React state) means the iFAMS
 * pages can also be opened inside an iframe, in another tab of the same
 * session, or by the print route that makes the PDF, and still show the same
 * answers.
 *
 * Pure TypeScript, no React: the mapping from answers to form fields is unit
 * tested and can be handed to the dev as-is.
 */

export const IFAMS_FORM_DATA_KEY = "ifams-form-data";

/** Day, month and year as the mock's dropdowns expect them ("02", "08", "1951"). */
export type IfamsDate = { day: string; month: string; year: string };

export type IfamsAddress = {
	postalCode: string;
	block: string;
	street: string;
	floor: string;
	unit: string;
	building: string;
};

/** One row in a Relevant Persons table on iFAMS page 6. */
export type IfamsPersonRow = {
	name: string;
	/** iFAMS relationship code, for example "REL402" (Daughter). Empty when not in the mock's list. */
	relationshipCode: string;
	/** Text shown in the Relationship column. */
	relationshipText: string;
	/** "dd/mm/yyyy" or empty. */
	dob: string;
	contact: string;
	reasonCode: string;
	reasonText: string;
	/** iFAMS ID type code: SP = NRIC, SO = FIN, FP = Passport. */
	idType: string;
	idNo: string;
	email: string;
	successor: boolean;
};

export type IfamsRepeatRow = { values: string[] };

export type IfamsFormData = {
	version: 1;
	applicant: {
		salutationCode: string;
		name: string;
		nric: string;
		dob: IfamsDate;
		nationalityCode: string;
		relationshipCode: string;
		isDeputyElsewhere: boolean;
		deputyInfo: string;
		address: IfamsAddress;
		patientAddressSame: boolean;
		email: string;
		mobile: string;
	};
	application: {
		secondApplicant: boolean;
		secondApplicantIdType: string;
		secondApplicantId: string;
		patientIdType: string;
		patientId: string;
		existingOrder: boolean;
		existingCaseNo: string;
		existingOrderNo: string;
		/** Text of the "Medical Report … has been detected" line. */
		medicalReportLabel: string;
		/** Group (mainPowerId) checkbox values to tick. */
		mainPowerIds: string[];
		/** Order (mcaPowerId) checkbox values to tick. */
		powerIds: string[];
		/** Text typed into an order's blanks, keyed by input id (for example "valueVar1ifams4d546b3d"). */
		powerValues: Record<string, string>;
		/** Extra "Repeat Power" row, keyed by order id. */
		repeatRows: Record<string, IfamsRepeatRow>;
		/** The "information in respect of your application" box: the Part 5 answers. */
		informationInRespect: string;
	};
	patient: {
		salutationCode: string;
		name: string;
		idTypeCode: string;
		idTypeText: string;
		id: string;
		dob: IfamsDate;
		nationalityCode: string;
		address: IfamsAddress;
		residesInCareHome: boolean;
		careHomeName: string;
	};
	relevantPersons: {
		father: IfamsPersonRow | undefined;
		mother: IfamsPersonRow | undefined;
		spouse: IfamsPersonRow[];
		children: IfamsPersonRow[];
		siblings: IfamsPersonRow[];
		other: IfamsPersonRow[];
		additionalInformation: string;
		/** The "I confirm…" boxes on page 6: ticked when the user made the declarations in step 2. */
		confirmed: boolean;
	};
	supportingDocuments: Array<{ type: string; fileName: string }>;
};

/* ------------------------------------------------------------------ */
/* Codes copied from the mock iFAMS dropdowns                          */
/* ------------------------------------------------------------------ */

const RELATIONSHIP_CODES: Record<string, string> = {
	husband: "REL101",
	wife: "REL102",
	father: "REL202",
	mother: "REL201",
	son: "REL401",
	daughter: "REL402",
	brother: "REL601",
	sister: "REL602",
	uncle: "REL801",
	aunt: "REL802",
	nephew: "REL803",
	niece: "REL804",
	grandfather: "REL301",
	grandmother: "REL302",
	grandson: "REL701",
	granddaughter: "REL702",
};

export function relationshipCodeFor(label: string): string {
	return RELATIONSHIP_CODES[label.trim().toLowerCase()] ?? "";
}

/**
 * "The Applicant is the ___ of P": worked out from the step 1 relationship
 * answer and its follow-up (Figma S04-1, asked from the applicant's side:
 * "I’m the daughter", "I’m the father", "Grandson" and so on). If the
 * follow-up is empty it falls back to the salutation (Mr = male, anything
 * else = female), as before.
 */
export function applicantRelationshipCodeFor(
	relationship: string,
	reveal: string,
	salutation: string,
): string {
	const male = salutation.trim().toLowerCase() === "mr";
	const pick = (maleLabel: string, femaleLabel: string) =>
		relationshipCodeFor(
			[maleLabel, femaleLabel].some((label) => label.toLowerCase() === reveal)
				? reveal
				: male
					? maleLabel
					: femaleLabel,
		);
	switch (relationship) {
		case "child":
			return pick("Son", "Daughter");
		case "parent":
			return pick("Father", "Mother");
		case "husband-or-wife":
			return pick("Husband", "Wife");
		case "brother-or-sister":
			return pick("Brother", "Sister");
		case "other-relative":
			return relationshipCodeFor(reveal);
		default:
			return "";
	}
}

const REASON_BY_DEPUTYASSIST: Record<string, { code: string; text: string }> = {
	"cannot-make-decisions": { code: "LMC", text: "lacks mental capacity" },
	"passed-away": { code: "DIE", text: "Is deceased" },
	"not-involved": { code: "NPC", text: "Is not involved in P's care at all" },
	"cannot-reach": { code: "NCT", text: "Is not contactable" },
	"under-21": { code: "UYA", text: "Is under 21 years of age" },
	"court-rules": {
		code: "CNR",
		text: "Consent is not required under the PD",
	},
};

const DECEASED = REASON_BY_DEPUTYASSIST["passed-away"];

/** Deputyship helper salutation → iFAMS code. The mock only has Mr, Mrs and Ms. */
export function salutationCodeFor(salutation: string): string {
	switch (salutation.trim().toLowerCase()) {
		case "mr":
			return "MR";
		case "mrs":
		case "mdm":
			return "MRS";
		case "ms":
		case "miss":
			return "MS";
		default:
			return "";
	}
}

/** Deputyship helper nationality (label or value) → iFAMS code (SC, SP, FR). */
export function nationalityCodeFor(nationality: string): string {
	const value = nationality.trim().toLowerCase();
	if (value === "singapore citizen" || value === "singapore-citizen")
		return "SC";
	if (value === "singapore pr" || value === "singapore-pr") return "SP";
	return value === "" ? "" : "FR";
}

/** "NRIC" and "FIN" are the same on iFAMS as in Deputyship helper. */
function idTypeCodeFor(idType: string): string {
	switch (idType.toLowerCase()) {
		case "fin":
			return "SO";
		case "passport":
			return "FP";
		default:
			return "SP";
	}
}

/* ------------------------------------------------------------------ */
/* Small parsers                                                       */
/* ------------------------------------------------------------------ */

const MONTHS = [
	"january",
	"february",
	"march",
	"april",
	"may",
	"june",
	"july",
	"august",
	"september",
	"october",
	"november",
	"december",
];

const EMPTY_DATE: IfamsDate = { day: "", month: "", year: "" };

/** Reads "02/08/1951", "2 August 1951" or "2-8-1951". Anything else gives an empty date. */
export function parseDate(text: string): IfamsDate {
	const value = text.trim();
	const numeric = value.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
	if (numeric) {
		return {
			day: numeric[1].padStart(2, "0"),
			month: numeric[2].padStart(2, "0"),
			year: numeric[3],
		};
	}
	const worded = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
	if (worded) {
		const month = MONTHS.indexOf(worded[2].toLowerCase());
		if (month >= 0) {
			return {
				day: worded[1].padStart(2, "0"),
				month: String(month + 1).padStart(2, "0"),
				year: worded[3],
			};
		}
	}
	return { ...EMPTY_DATE };
}

export function formatDate(date: IfamsDate): string {
	return date.day && date.month && date.year
		? `${date.day}/${date.month}/${date.year}`
		: "";
}

const EMPTY_ADDRESS: IfamsAddress = {
	postalCode: "",
	block: "",
	street: "",
	floor: "",
	unit: "",
	building: "",
};

/**
 * Splits "Blk 123 Tampines Street 11, #05-67, Singapore 521123" into the
 * iFAMS address boxes. Anything it cannot read is left empty.
 */
export function parseAddress(text: string): IfamsAddress {
	const value = text.trim();
	if (!value) return { ...EMPTY_ADDRESS };
	const postal = value.match(/(\d{6})\s*$/)?.[1] ?? "";
	const parts = value
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean);
	const blockAndStreet = parts.find((part) => !/^#/.test(part)) ?? "";
	const block = blockAndStreet.match(/^(?:Blk\s+|Block\s+)?(\d+[A-Za-z]?)\s+/i);
	const unitPart = parts.find((part) => /^#/.test(part)) ?? "";
	const unit = unitPart.match(/^#(\d+)\s*-\s*(\w+)/);
	return {
		postalCode: postal,
		block: block ? block[1] : "",
		street: block
			? blockAndStreet.slice(block[0].length).trim()
			: blockAndStreet,
		floor: unit ? unit[1] : "",
		unit: unit ? unit[2] : "",
		building: "",
	};
}

/** Same as parseAddress, for the two separate boxes Deputyship helper uses. */
export function addressFromParts(
	postalCode: string,
	blockAndStreet: string,
	unitNumber: string,
): IfamsAddress {
	const base = parseAddress(`${blockAndStreet}, ${unitNumber}`);
	return { ...base, postalCode: postalCode.trim() };
}

/* ------------------------------------------------------------------ */
/* Input from Deputyship helper and the mapping                             */
/* ------------------------------------------------------------------ */

export type IfamsPersonInput = {
	fullName: string;
	relationshipLabel: string;
	idType: string;
	idNumber: string;
	dateOfBirth: string;
	alive: "yes" | "no" | "";
	canGiveConsent: "yes" | "no" | "";
	email: string;
	mobile: string;
	cannotGiveConsentReason: string;
	successorDeputy: "yes" | "no" | "";
	isApplicant: boolean;
};

export type IfamsBuildInput = {
	applicant: {
		salutation: string;
		name: string;
		nric: string;
		dateOfBirth: string;
		nationality: string;
		address: string;
		email: string;
		mobile: string;
	};
	/** How the applicant is related to the person, already worked out from step 1 (for example "REL402"). */
	applicantRelationshipCode: string;
	applyingWithAnotherPerson: boolean;
	otherApplicantIdType: string;
	otherApplicantId: string;
	isDeputyElsewhere: boolean;
	person: {
		salutation: string;
		name: string;
		idType: string;
		nric: string;
		dateOfBirth: string;
		nationality: string;
		address: string;
		addressSameAsApplicant: boolean;
		inCareHome: boolean;
		careHomeName: string;
	};
	existingCourtOrder: boolean;
	/** Bank-accounts order ids the user picked. */
	orders: string[];
	/** The "close an account and move the money" accounts, in order. */
	repeatAccounts: Array<{ bank: string; accountNumber: string; share: string }>;
	medicalReport: { reference: string; filedOn: string } | undefined;
	relevant: {
		father: IfamsPersonInput | undefined;
		mother: IfamsPersonInput | undefined;
		spouse: IfamsPersonInput | undefined;
		children: IfamsPersonInput[];
		siblings: IfamsPersonInput[];
		otherFamily: IfamsPersonInput[];
		additionalInformation: string;
		declarationsConfirmed: boolean;
	};
	/** Part 5: question text and what the user wrote, in the order asked. */
	answers: Array<{ title: string; answer: string }>;
};

/** Mock iFAMS ids for the orders Deputyship helper can pick today (only "Bank accounts" is built). */
const BANK_GROUP = "ifams4d54633d";
const POWER = {
	openNewAccount: "ifams4e44453d",
	moneyIntoNewAccount: "ifams4d54633d",
	oneOffWithdrawal: "ifams4d546b3d",
	closeMoveToNew: "ifams4e54553d",
	closeMoveToOther: "ifams4d6a413d",
	fixedDeposit: "ifams4d6a453d",
	stopGiro: "ifams4d6a493d",
};

/**
 * Deputyship helper order id → iFAMS order ids.
 * "Take out a set amount each month" (1r) has no matching order in the mock iFAMS form, so
 * it ticks nothing there (see the handoff doc).
 */
const POWER_BY_ORDER: Record<string, string> = {
	"open-new-account": POWER.openNewAccount,
	"put-money-into-new-account": POWER.moneyIntoNewAccount,
	"take-out-one-off-amount": POWER.oneOffWithdrawal,
	"close-and-move-to-new": POWER.closeMoveToNew,
	"close-and-move-to-another": POWER.closeMoveToOther,
	"fixed-deposit": POWER.fixedDeposit,
	"stop-giro": POWER.stopGiro,
};

function contactOf(person: IfamsPersonInput): string {
	return person.mobile.trim() || person.email.trim();
}

export function personRowFrom(person: IfamsPersonInput): IfamsPersonRow {
	const deceased = person.alive === "no";
	const reason = deceased
		? DECEASED
		: person.canGiveConsent === "no"
			? REASON_BY_DEPUTYASSIST[person.cannotGiveConsentReason]
			: undefined;
	const label = person.relationshipLabel.trim();
	return {
		name: person.fullName.trim(),
		relationshipCode: relationshipCodeFor(label),
		relationshipText: label,
		dob: formatDate(parseDate(person.dateOfBirth)),
		contact: contactOf(person),
		reasonCode: reason?.code ?? "",
		reasonText: reason?.text ?? "",
		idType: idTypeCodeFor(person.idType),
		idNo: person.idNumber.trim(),
		email: person.email.trim(),
		successor: person.successorDeputy === "yes",
	};
}

function rowsFrom(people: IfamsPersonInput[]): IfamsPersonRow[] {
	return people
		.filter((p) => !p.isApplicant && p.fullName.trim() !== "")
		.map(personRowFrom);
}

function single(
	person: IfamsPersonInput | undefined,
): IfamsPersonRow | undefined {
	return person && !person.isApplicant && person.fullName.trim() !== ""
		? personRowFrom(person)
		: undefined;
}

/** Joins the Part 5 questions and answers into the iFAMS "information" box. */
export function buildInformationText(
	answers: IfamsBuildInput["answers"],
): string {
	return answers
		.filter((a) => a.answer.trim() !== "")
		.map((a) => `${a.title}\n${a.answer.trim()}`)
		.join("\n\n");
}

export function buildIfamsFormData(input: IfamsBuildInput): IfamsFormData {
	const applicantAddress = parseAddress(input.applicant.address);
	const patientAddress = input.person.addressSameAsApplicant
		? applicantAddress
		: parseAddress(input.person.address);

	const mainPowerIds: string[] = [];
	const powerIds: string[] = [];
	for (const order of input.orders) {
		const power = POWER_BY_ORDER[order];
		if (power && !powerIds.includes(power)) powerIds.push(power);
	}
	if (powerIds.length > 0) mainPowerIds.push(BANK_GROUP);

	const powerValues: Record<string, string> = {};
	const repeatRows: Record<string, IfamsRepeatRow> = {};
	if (powerIds.includes(POWER.closeMoveToNew)) {
		const [first, second] = input.repeatAccounts;
		if (first) {
			powerValues[`valueVar1${POWER.closeMoveToNew}`] = accountText(first);
			powerValues[`valueVar2${POWER.closeMoveToNew}`] = first.share
				? `${first.share}%`
				: "";
		}
		// The mock form only has room for one extra "Repeat Power" row.
		if (second) {
			repeatRows[POWER.closeMoveToNew] = {
				values: [accountText(second), second.share ? `${second.share}%` : ""],
			};
		}
	}

	const dob = parseDate(input.applicant.dateOfBirth);
	const patientId = input.person.nric.trim();
	const patientIdTypeCode = idTypeCodeFor(input.person.idType);

	return {
		version: 1,
		applicant: {
			salutationCode: salutationCodeFor(input.applicant.salutation),
			name: input.applicant.name,
			nric: input.applicant.nric,
			dob,
			nationalityCode: nationalityCodeFor(input.applicant.nationality),
			relationshipCode: input.applicantRelationshipCode,
			isDeputyElsewhere: input.isDeputyElsewhere,
			deputyInfo: "",
			address: applicantAddress,
			patientAddressSame: input.person.addressSameAsApplicant,
			email: input.applicant.email,
			mobile: input.applicant.mobile.replace(/\s+/g, ""),
		},
		application: {
			secondApplicant: input.applyingWithAnotherPerson,
			secondApplicantIdType: input.applyingWithAnotherPerson
				? input.otherApplicantIdType.toUpperCase()
				: "",
			secondApplicantId: input.applyingWithAnotherPerson
				? input.otherApplicantId
				: "",
			patientIdType: "NRIC",
			patientId,
			existingOrder: input.existingCourtOrder,
			existingCaseNo: "",
			existingOrderNo: "",
			medicalReportLabel: input.medicalReport
				? `${input.medicalReport.reference} submitted by the doctor on ${input.medicalReport.filedOn} has been detected.`
				: "",
			mainPowerIds,
			powerIds,
			powerValues,
			repeatRows,
			informationInRespect: buildInformationText(input.answers),
		},
		patient: {
			salutationCode: salutationCodeFor(input.person.salutation),
			name: input.person.name,
			idTypeCode: patientIdTypeCode,
			idTypeText: "NRIC",
			id: patientId,
			dob: parseDate(input.person.dateOfBirth),
			nationalityCode: nationalityCodeFor(input.person.nationality),
			address: patientAddress,
			residesInCareHome: input.person.inCareHome,
			careHomeName: input.person.careHomeName,
		},
		relevantPersons: {
			father: single(input.relevant.father),
			mother: single(input.relevant.mother),
			spouse: input.relevant.spouse ? rowsFrom([input.relevant.spouse]) : [],
			children: rowsFrom(input.relevant.children),
			siblings: rowsFrom(input.relevant.siblings),
			other: rowsFrom(input.relevant.otherFamily),
			additionalInformation: input.relevant.additionalInformation.trim(),
			confirmed: input.relevant.declarationsConfirmed,
		},
		supportingDocuments: [],
	};
}

function accountText(account: { bank: string; accountNumber: string }) {
	return [account.bank.trim(), account.accountNumber.trim()]
		.filter(Boolean)
		.join(" ");
}

/* ------------------------------------------------------------------ */
/* sessionStorage                                                      */
/* ------------------------------------------------------------------ */

export function saveIfamsFormData(data: IfamsFormData): void {
	try {
		window.sessionStorage.setItem(IFAMS_FORM_DATA_KEY, JSON.stringify(data));
	} catch {
		// Private mode or storage full: the pages then show the sample answers.
	}
}

export function loadIfamsFormData(): IfamsFormData | undefined {
	try {
		const raw = window.sessionStorage.getItem(IFAMS_FORM_DATA_KEY);
		if (!raw) return undefined;
		const parsed = JSON.parse(raw) as IfamsFormData;
		return parsed.version === 1 ? parsed : undefined;
	} catch {
		return undefined;
	}
}
