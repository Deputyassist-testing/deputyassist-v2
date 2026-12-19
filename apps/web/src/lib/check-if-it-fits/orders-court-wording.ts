/**
 * "See court wording" side panel content for every order that has court
 * wording (41 of 42; "Represent the patient in court" has none yet).
 *
 * Source: Figma "2026-09 - Deputyship helper v1", section "Orders · S08a to S08m"
 * (3989:69909), panels "Panel · Court wording · [order]" and slot components
 * "Slot content · Court wording · [order]" (30 Nov 2026). Court wording is
 * from the Deputyship helper Glossary sheet (Wording on iFAMS), word for word —
 * keep iFAMS spelling as is (e.g. "Medishield", "SingPass").
 *
 * Intro lines and "What the words mean" meanings are design drafts still to
 * be confirmed by the Judiciary (see docs/specs/designer-to-dev-handoff.md).
 */

export type GlossaryEntry = { term: string; definition: string };

/**
 * A · on iFAMS, nothing to fill in
 * B · on iFAMS, with details the user entered
 * C · not on the iFAMS form
 */
export type CourtWordingIntro = "A" | "B" | "C";

/** Glossary sheet status for the court wording. */
export type CourtWordingStatus =
	| "Judiciary wording"
	| "Check with Judiciary"
	| "No official wording";

export type CourtWording = {
	/** iFAMS order ID, or "Not on iFAMS form (#n)". */
	ifamsId: string;
	status: CourtWordingStatus;
	intro: CourtWordingIntro;
	/** Line breaks ("\n") are kept when shown. */
	wording: string;
	glossary: GlossaryEntry[];
};

export const COURT_WORDING_INTRO: Record<CourtWordingIntro, string> = {
	A: "This is how the court writes this order on iFAMS. You do not need to type it. Deputyship helper fills it in for you.",
	B: "This is how the court writes this order on iFAMS. You do not need to type it. Deputyship helper fills it in for you, with the details you entered.",
	C: "This order is not on the iFAMS form. This is how the court usually writes it. You do not need to type it.",
};

const P: GlossaryEntry = {
	term: "“P”",
	definition: "The patient. This is the patient you are applying for.",
};
const JOINT_ACCOUNT_HOLDERS: GlossaryEntry = {
	term: "“joint account holders”",
	definition:
		"Other people who own the account with the patient. They must agree first.",
};
const JOINT_OWNERS: GlossaryEntry = {
	term: "“joint owners”",
	definition:
		"Other people who own the property with the patient. They must agree first.",
};
const NEW_BANK_ACCOUNT: GlossaryEntry = {
	term: "“P’s New Bank Account”",
	definition: "The new account in the patient’s name only.",
};
const AFORESAID_NEW_BANK_ACCOUNT: GlossaryEntry = {
	term: "“P’s aforesaid New Bank Account”",
	definition:
		"The new account in the patient’s name only. You ask for it with the order “Open a new bank account for the patient”.",
};
const BANK_ACCOUNT_THIS_ORDER: GlossaryEntry = {
	term: "“P’s Bank Account”",
	definition: "The account you entered for this order.",
};
const BANK_ACCOUNT_TO_CLOSE: GlossaryEntry = {
	term: "“P’s Bank Account”",
	definition: "The account you entered to close.",
};
const SPECIFIED_PERCENTAGE: GlossaryEntry = {
	term: "“Specified Percentage”",
	definition:
		"The patient’s share of the money in the account, which you entered.",
};
const PROPERTY: GlossaryEntry = {
	term: "“P’s Property”",
	definition: "The property address you entered for this order.",
};
const INSURANCE_POLICY: GlossaryEntry = {
	term: "“P’s Insurance Policy”",
	definition: "The insurer and policy number you entered for this order.",
};
const PREMIUMS: GlossaryEntry = {
	term: "“premiums”",
	definition: "The regular payments for the policy.",
};

export const COURT_WORDING: Record<string, CourtWording> = {
	/* Bank accounts */
	"open-new-account": {
		ifamsId: "1o",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To open and to operate a new bank account in P’s sole name (“P’s New Bank Account”) and to use the monies therein for P’s expenses",
		glossary: [
			P,
			NEW_BANK_ACCOUNT,
			{ term: "“monies therein”", definition: "The money in that account." },
		],
	},
	"put-money-into-new-account": {
		ifamsId: "1a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To deposit all monies received by P or by the Deputy / Deputies on behalf of P into P’s aforesaid New Bank Account",
		glossary: [
			P,
			{
				term: "“Deputy / Deputies”",
				definition: "You, and any other deputy the court appoints with you.",
			},
			AFORESAID_NEW_BANK_ACCOUNT,
		],
	},
	"set-up-giro": {
		ifamsId: "Not on iFAMS form (#34)",
		status: "Check with Judiciary",
		intro: "C",
		wording:
			"To set up and manage GIRO and internet banking arrangements on P’s New Bank Account for the expenses and maintenance of P.",
		glossary: [
			P,
			{
				term: "“GIRO”",
				definition:
					"Automatic payments from a bank account, such as for bills.",
			},
			NEW_BANK_ACCOUNT,
			{
				term: "“expenses and maintenance of P”",
				definition: "The patient’s daily costs and upkeep.",
			},
		],
	},
	"stop-giro": {
		ifamsId: "1e",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To terminate GIRO arrangements, standing instructions or any other direct debit payment arrangements relating to P’s Bank Account.",
		glossary: [
			P,
			{ term: "“terminate”", definition: "Stop or cancel." },
			{
				term: "“GIRO arrangements, standing instructions or any other direct debit payment arrangements”",
				definition:
					"Regular payments that the bank makes from the account automatically.",
			},
			BANK_ACCOUNT_THIS_ORDER,
		],
	},
	"take-out-one-off-amount": {
		ifamsId: "1b",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"Subject to the consent of the joint account holders (if any), to make a single one-off withdrawal of up to the Specified Sum from P’s Bank Account for payment of P’s expenses, and to deposit the monies withdrawn into the P’s aforesaid New Bank Account",
		glossary: [
			P,
			JOINT_ACCOUNT_HOLDERS,
			{
				term: "“Specified Sum”",
				definition:
					"The amount you entered. You can take out up to this amount, once.",
			},
			BANK_ACCOUNT_THIS_ORDER,
			AFORESAID_NEW_BANK_ACCOUNT,
		],
	},
	"take-out-monthly-amount": {
		ifamsId: "1r",
		status: "No official wording",
		intro: "B",
		wording:
			"Subject to the consent of the joint account holders (if any), to withdraw up to the Maximum Monthly Withdrawal Sum each month from P’s Bank Account for payment of P’s expenses",
		glossary: [
			P,
			JOINT_ACCOUNT_HOLDERS,
			{
				term: "“Maximum Monthly Withdrawal Sum”",
				definition: "The most you can take out each month, which you entered.",
			},
			BANK_ACCOUNT_THIS_ORDER,
		],
	},
	"close-and-move-to-new": {
		ifamsId: "1p",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"Subject to the consent of the joint account holders (if any), to close P’s Bank Account and to transfer P’s share of the monies therein into P’s aforesaid New Bank Account (P’s share of the monies in P’s Bank Account is the Specified Percentage of the monies held in the said account)",
		glossary: [
			P,
			JOINT_ACCOUNT_HOLDERS,
			BANK_ACCOUNT_TO_CLOSE,
			SPECIFIED_PERCENTAGE,
			AFORESAID_NEW_BANK_ACCOUNT,
		],
	},
	"close-and-move-to-another": {
		ifamsId: "1c",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"Subject to the consent of the joint account holders (if any), to close P’s Bank Account and to transfer P’s share of the monies therein into P’s Other Bank Account (P’s share of the monies in P’s Bank Account is the Specified Percentage of the monies held in the said account)",
		glossary: [
			P,
			JOINT_ACCOUNT_HOLDERS,
			BANK_ACCOUNT_TO_CLOSE,
			SPECIFIED_PERCENTAGE,
			{
				term: "“P’s Other Bank Account”",
				definition: "The account you entered to move the money to.",
			},
		],
	},
	"fixed-deposit": {
		ifamsId: "1d",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"Subject to the consent of the joint account holders (if any), to place monies in P’s Bank Account on fixed deposit provided that the principal sum and accrued interest are to be returned to P’s Bank Account on maturity",
		glossary: [
			P,
			JOINT_ACCOUNT_HOLDERS,
			BANK_ACCOUNT_THIS_ORDER,
			{
				term: "“principal sum and accrued interest”",
				definition: "The money you put in, and the interest it earns.",
			},
			{ term: "“on maturity”", definition: "When the fixed deposit ends." },
		],
	},

	/* Home and property */
	"home-rent-hdb": {
		ifamsId: "1f",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"Subject to the consent of the joint owners (if any), to apply to the HDB for consent to sublet P’s Flat",
		glossary: [
			P,
			JOINT_OWNERS,
			{ term: "“sublet”", definition: "Rent out." },
			{
				term: "“P’s Flat”",
				definition: "The HDB flat address you entered for this order.",
			},
		],
	},
	"home-rent-private": {
		ifamsId: "1g",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"Subject to the consent of the joint owners (if any), to rent out P’s Property provided that there are no legal or regulatory restrictions preventing this, and, if necessary, to apply to the relevant authorities to rent out P’s Property",
		glossary: [
			P,
			JOINT_OWNERS,
			PROPERTY,
			{
				term: "“legal or regulatory restrictions”",
				definition:
					"Laws or rules that stop the property from being rented out.",
			},
		],
	},
	"home-land-records": {
		ifamsId: "1h",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"To lodge a Notice of Death with the Singapore Land Authority in respect of P’s Property",
		glossary: [
			P,
			{
				term: "“lodge a Notice of Death”",
				definition:
					"Send a form to tell the Singapore Land Authority that a co-owner has died.",
			},
			PROPERTY,
		],
	},
	"home-title": {
		ifamsId: "1i",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"To apply for a replacement Certificate of Title relating to P’s property and to sign and execute all necessary documents relating to this",
		glossary: [
			P,
			{
				term: "“Certificate of Title”",
				definition: "The document that shows who owns the property.",
			},
			{ term: "“execute”", definition: "Sign and complete." },
			PROPERTY,
		],
	},
	"home-look-after": {
		ifamsId: "1j",
		status: "No official wording",
		intro: "B",
		wording:
			"To exercise powers of management (but not including sale of the property) in relation to the care and maintenance of P’s Property",
		glossary: [
			P,
			{
				term: "“powers of management”",
				definition: "Taking care of the property, such as repairs and upkeep.",
			},
			{
				term: "“not including sale of the property”",
				definition: "This order does not let you sell the property.",
			},
			PROPERTY,
		],
	},
	"home-renovate": {
		ifamsId: "1k",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To decide on upgrading or renovation of P’s Property provided that the amount expended is no more than the Maximum Expenditure Amount",
		glossary: [
			P,
			PROPERTY,
			{
				term: "“Maximum Expenditure Amount”",
				definition: "The most you will spend, which you entered.",
			},
		],
	},

	/* CPF */
	"cpf-handle": {
		ifamsId: "2a / 2c",
		status: "Judiciary wording",
		intro: "A",
		wording: [
			"(1) The deputy shall have general authority to collect any notices, applications, agreements, deeds, instruments, securities, documents and forms from CPF Board.",
			"(2) The deputy shall have general authority to obtain confidential information about P (including information in respect of P’s nomination details) and/or all P’s accounts from CPF Board.",
			"(3) The deputy shall have general authority to decide and act on P’s behalf for all transactions and applications relating to: (a) all CPF matters and/or CPF Schemes as permitted under the CPF Act and subsidiary legislation made thereunder, except for the authority to transfer monies standing to the credit of P in his CPF Account to a third party as a gift; and (b) Statutory or Government schemes in respect of which the CPF Board is the administrator, agent or trustee.",
			"(4) The deputy shall have general authority to receive all moneys on behalf of P from CPF Board, which receipt shall be a good and valid discharge to CPF Board and the Government, as applicable, of its obligations and liabilities towards P.",
			"(5) The moneys received by the deputy on behalf of P from CPF Board under paragraph 4 above shall not exceed $60,000. This limit shall not apply to moneys paid by CPF Board on a regular basis.",
		].join("\n"),
		glossary: [
			P,
			{
				term: "“general authority”",
				definition: "You can act for the patient on these matters.",
			},
			{
				term: "“nomination details”",
				definition:
					"Who the patient chose to receive their CPF savings after they pass away.",
			},
			{
				term: "“transfer … to a third party as a gift”",
				definition:
					"Give the patient’s CPF money away to someone. This order does not allow it.",
			},
			{
				term: "“good and valid discharge”",
				definition:
					"Once you receive the money, CPF Board has paid the patient.",
			},
			{
				term: "“shall not exceed $60,000”",
				definition:
					"You can receive up to $60,000 from CPF Board. Regular payouts do not count.",
			},
		],
	},
	"cpf-see": {
		ifamsId: "2b",
		status: "Check with Judiciary",
		intro: "A",
		wording: "To obtain information from CPF Board about P’s CPF accounts",
		glossary: [P],
	},

	/* Insurance and trust */
	"ins-premiums": {
		ifamsId: "14a",
		status: "Check with Judiciary",
		intro: "B",
		wording:
			"To use P’s monies to pay the premiums for P’s Insurance Policy provided that the premiums do not exceed the Stipulated Sum per year",
		glossary: [
			P,
			INSURANCE_POLICY,
			PREMIUMS,
			{
				term: "“Stipulated Sum per year”",
				definition: "The most you can pay for the policy in a year.",
			},
		],
	},
	"ins-buy-medical": {
		ifamsId: "14b",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To purchase any medical and/or personal accident insurance policy for P provided that the Deputy / Deputies are paying for the policy without recourse to P’s monies",
		glossary: [
			P,
			{
				term: "“without recourse to P’s monies”",
				definition:
					"You pay for the policy with your own money, not the patient’s.",
			},
		],
	},
	"ins-buy-another": {
		ifamsId: "14c",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To purchase the Specified Insurance Policy for P and to use P’s monies for the payment of premiums and other related expenses for this policy",
		glossary: [
			P,
			{
				term: "“Specified Insurance Policy”",
				definition: "The policy you entered for this order.",
			},
			PREMIUMS,
		],
	},
	"ins-cancel": {
		ifamsId: "14d",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To surrender P’s Insurance Policy provided that the surrender value is less than the Specified Sum",
		glossary: [
			P,
			{ term: "“surrender”", definition: "Cancel the policy before it ends." },
			{
				term: "“surrender value”",
				definition: "The money paid out when the policy is cancelled.",
			},
			INSURANCE_POLICY,
			{
				term: "“Specified Sum”",
				definition:
					"The amount you entered. The surrender value must be less than this.",
			},
		],
	},
	"ins-claim": {
		ifamsId: "14e",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To claim sums due to P under the P’s Insurance Policy provided that sum payable to P is less than the Specified Sum",
		glossary: [
			P,
			INSURANCE_POLICY,
			{
				term: "“Specified Sum”",
				definition: "The amount you entered. The claim must be less than this.",
			},
		],
	},
	"ins-dps": {
		ifamsId: "14f",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To claim monies due to P under the Dependent’s Protection Scheme Policy",
		glossary: [
			P,
			{
				term: "“Dependent’s Protection Scheme Policy”",
				definition:
					"The patient’s Dependants’ Protection Insurance Scheme (DPS) policy. You entered the policy number.",
			},
		],
	},
	"ins-medishield": {
		ifamsId: "14g",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To make the necessary applications for P under the Medishield Scheme",
		glossary: [
			P,
			{
				term: "“Medishield Scheme”",
				definition: "MediShield Life, the national health insurance scheme.",
			},
		],
	},
	"sntc-setup": {
		ifamsId: "14h",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To apply to the Special Needs Trust Company to set up a trust for P",
		glossary: [
			P,
			{
				term: "“Special Needs Trust Company”",
				definition: "SNTC. It looks after money for people with special needs.",
			},
			{
				term: "“trust”",
				definition: "An account that SNTC manages for the patient.",
			},
		],
	},
	"sntc-put-money": {
		ifamsId: "14i",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"Subject to the approval of the Special Needs Trust Company (“SNTC”), to place P’s monies into P’s Trust Account with the SNTC",
		glossary: [
			P,
			{
				term: "“Subject to the approval of”",
				definition: "SNTC must agree first.",
			},
			{
				term: "“P’s Trust Account”",
				definition: "The SNTC trust account number you entered.",
			},
		],
	},

	/* Credit card, shares and car */
	"cc-cancel": {
		ifamsId: "1l",
		status: "Judiciary wording",
		intro: "B",
		wording: "To terminate P’s Credit Card",
		glossary: [
			P,
			{ term: "“terminate”", definition: "Cancel." },
			{
				term: "“P’s Credit Card”",
				definition: "The card you entered: the bank and the last 4 digits.",
			},
		],
	},
	"shares-sell": {
		ifamsId: "1m",
		status: "Judiciary wording",
		intro: "B",
		wording: "To sell P’s Shares held in P’s CDP account",
		glossary: [
			P,
			{
				term: "“P’s Shares”",
				definition: "The company and number of shares you entered.",
			},
			{
				term: "“P’s CDP account”",
				definition:
					"The patient’s Central Depository (CDP) account that holds the shares.",
			},
		],
	},
	"car-sell": {
		ifamsId: "1n",
		status: "Judiciary wording",
		intro: "B",
		wording: "To sell P’s Motor Vehicle at a sum not less than the Minimum Sum",
		glossary: [
			P,
			{
				term: "“P’s Motor Vehicle”",
				definition: "The vehicle plate number you entered.",
			},
			{
				term: "“Minimum Sum”",
				definition: "The lowest price the vehicle can be sold for.",
			},
		],
	},

	/* Debts */
	"debts-pay": {
		ifamsId: "9a",
		status: "Judiciary wording",
		intro: "B",
		wording: "To pay P’s debt amounting to the Amount Owed to The Creditor",
		glossary: [
			P,
			{
				term: "“Amount Owed”",
				definition: "How much the patient owes, which you entered.",
			},
			{
				term: "“The Creditor”",
				definition:
					"The person or company the patient owes money to. This can be you.",
			},
		],
	},

	/* Government benefits and agencies */
	"gov-agencies": {
		ifamsId: "10a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"Subject to the approval of the relevant authority, to apply to and/or communicate with any Government agency or agency designated by the Government to administer the matter in question on behalf of P to the extent to which P would have been able to if P had mental capacity and to pay any monies received into P’s aforesaid New Bank Account",
		glossary: [
			P,
			{
				term: "“Subject to the approval of the relevant authority”",
				definition: "The agency must agree first.",
			},
			{
				term: "“to the extent to which P would have been able to if P had mental capacity”",
				definition:
					"You can do only what the patient could do if they could decide for themselves.",
			},
			AFORESAID_NEW_BANK_ACCOUNT,
		],
	},

	/* Tax and work */
	"tax-work-contracts": {
		ifamsId: "11a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To enter into employment contracts on behalf of P provided that the terms are reasonable and in P’s best interests and that the monies due to P are to be paid to P",
		glossary: [
			P,
			{ term: "“employment contracts”", definition: "Job contracts." },
			{
				term: "“in P’s best interests”",
				definition: "What is best for the patient.",
			},
		],
	},

	/* Where the patient lives */
	"where-lives": {
		ifamsId: "5a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To decide where and with whom P is to live provided that P remains within Singapore",
		glossary: [
			P,
			{
				term: "“provided that P remains within Singapore”",
				definition: "The patient must keep living in Singapore.",
			},
		],
	},

	/* Care services */
	"care-services": {
		ifamsId: "6a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To decide on provision of care services for P and to make complaints, if necessary, about such care services",
		glossary: [
			P,
			{
				term: "“provision of care services”",
				definition:
					"The care the patient gets, such as home care or nursing care.",
			},
		],
	},
	"care-day-care": {
		ifamsId: "3a",
		status: "No official wording",
		intro: "A",
		wording: "For day care",
		glossary: [],
	},

	/* Medical and dental treatment */
	"medical-dental": {
		ifamsId: "7a",
		status: "Judiciary wording",
		intro: "A",
		wording:
			"To consent to medical and dental examination and treatment on P’s behalf",
		glossary: [P, { term: "“consent”", definition: "Agree." }],
	},

	/* Overseas travel */
	"overseas-travel": {
		ifamsId: "8a",
		status: "Judiciary wording",
		intro: "A",
		wording: "To decide on overseas travel arrangements for P",
		glossary: [
			P,
			{
				term: "“overseas travel arrangements”",
				definition: "Plans for trips out of Singapore.",
			},
		],
	},

	/* Singpass */
	// P1-01, 8 Dec 2026. A Practice Direction category, not an option on the
	// iFAMS form. Wording from the Figma P1-01 note; the side panel itself is
	// not drawn yet and no glossary terms were given.
	"info-about-patient": {
		ifamsId: "Not on iFAMS form (Practice Direction)",
		status: "Check with Judiciary",
		intro: "C",
		wording: "Obtain information about the patient and their assets.",
		glossary: [],
	},
	"use-singpass": {
		ifamsId: "Not on iFAMS form (#46)",
		status: "Check with Judiciary",
		intro: "C",
		wording: [
			"To do the following in relation to P’s SingPass account:",
			"Subject to the approval of the relevant authorities, to access and manage P’s SingPass account for the purpose of transacting with government, statutory or welfare agencies on behalf of P;",
			"The deputy is to comply with the guidelines set by the organisation in charge of SingPass in relation to the following:",
			"the registration of a deputy’s particulars; and the setting up of the facilities for a deputy to use P’s SingPass account.",
			"a copy of this Order of Court shall be submitted via the Multi-User SMS 2FA application form for deputies.",
			"The deputy is to furnish a copy of this Order of Court to the organisation that the deputy wishes to transact with at least three (3) working days before the transaction.",
		].join("\n"),
		glossary: [
			P,
			{
				term: "“Subject to the approval of the relevant authorities”",
				definition: "The authorities must agree first.",
			},
			{
				term: "“transacting with”",
				definition: "Dealing with, such as making an application.",
			},
			{
				term: "“Multi-User SMS 2FA application form”",
				definition:
					"The Singpass form that deputies use to get access to the patient’s Singpass.",
			},
			{ term: "“furnish”", definition: "Give." },
			{
				term: "“three (3) working days”",
				definition:
					"Give the agency a copy of the Order of Court at least 3 working days before you deal with them.",
			},
		],
	},

	/* Court cases */
	"court-case": {
		ifamsId: "12a",
		status: "Judiciary wording",
		intro: "B",
		wording:
			"To conduct legal proceedings in P’s name or on P’s behalf in relation to the Specified Legal Matter",
		glossary: [
			P,
			{
				term: "“conduct legal proceedings”",
				definition: "Take part in a court case.",
			},
			{
				term: "“Specified Legal Matter”",
				definition: "What the court case is about, which you entered.",
			},
		],
	},

	/* Something not listed */
	"other-not-listed": {
		ifamsId: "13a",
		status: "No official wording",
		intro: "B",
		wording:
			"To do such other acts or make such other decisions as the Court may authorise",
		glossary: [
			{
				term: "“such other acts or … decisions”",
				definition: "The order you described in your own words.",
			},
			{
				term: "“as the Court may authorise”",
				definition: "The court decides whether to give you this order.",
			},
		],
	},
};
