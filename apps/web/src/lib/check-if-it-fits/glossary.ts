// Scoped subset of docs/form-flow/source.md's Appendix A glossary table
// (node 1:5208-1:5226, 16 terms total) — only the terms q6-other-deputy,
// q7-medical-report, info-preview-orders and outcome-compare-choose
// actually show as inline glossary links this pass. The full 16-term
// table, a per-screen id-mapping file, and a real glossary mechanism (e.g.
// a glossary page/drawer) stay deferred to a future task — this is deliberately
// not that; gate-requirements-content.tsx's 4 existing Tooltips keep their
// own hardcoded placeholder string, untouched.
export type GlossaryTermId =
	| "lpa"
	| "deputy"
	| "jointly"
	| "jointly-and-severally"
	| "deputyship-order"
	| "medical-capacity"
	| "discharged"
	| "medical-report"
	| "relevant-persons"
	| "specified-persons"
	| "close-family"
	| "consent"
	| "assets"
	| "cpf"
	| "order"
	| "variation"
	| "simplified-application"
	| "standard-application"
	| "ifams"
	| "certificate-of-title";

export const GLOSSARY_TERMS: Record<GlossaryTermId, string> = {
	lpa: "A legal document a person makes while they can still decide. It names someone to make decisions for them later.",
	deputy:
		"A person the court names to make decisions for someone who cannot decide for themselves.",
	// Figma "Glossary · Tooltip text for underlined terms" (5013:50271).
	jointly: "You and the other deputy must always decide together.",
	"jointly-and-severally":
		"You can decide together, or each of you can decide on your own.",
	"deputyship-order":
		"The court's decision that names the deputy and says what they can do.",
	"medical-capacity":
		"Being able to make your own decisions. A person has lost mental capacity if they cannot understand, remember, weigh up, or communicate decisions. These can be about their personal welfare, or their property and affairs.",
	discharged: "Your bankruptcy has ended. You are no longer bankrupt.",
	"medical-report":
		"A report from a doctor on Form 61. It says if the patient has lost mental capacity. A memo or letter from the doctor is not enough. The court needs it for your application.",
	"relevant-persons":
		"People with an interest in the patient's care, and their property and affairs. For example, their parents, husband or wife, children, siblings, uncles and aunts, cousins, nephews and nieces, and others aged 21 or older.",
	"specified-persons":
		"The people who can make the simplified application. This is the patient's parent or grandparent. Or, if aged 21 or older, their husband or wife, child, brother or sister, grandchild, aunt or uncle, or niece or nephew. A professional deputy who is not related to them can also apply.",
	"close-family":
		"Close family the court must tell about your application. For example, the patient's husband or wife, parents, and children and siblings aged 21 or older.",
	consent: "Telling the court that you agree.",
	assets:
		"Things the patient owns that have money value. For example, money in the bank, shares, or a motor vehicle.",
	cpf: "Central Provident Fund. Savings for old age, a home and health care.",
	order: "A written permission from the court. It says what a deputy can do.",
	variation: "Asking the court to change a deputyship order it has made.",
	"simplified-application":
		"A way to apply online on iFAMS, for cases that meet set rules. You can do it on your own.",
	"standard-application":
		"The way to apply for cases the simplified one does not cover. Many people use a lawyer.",
	ifams: "The court's website for family cases.",
	"certificate-of-title": "The document that shows who owns a property.",
};
