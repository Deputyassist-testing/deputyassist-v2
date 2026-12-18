"use client";

import { useEffect, useState } from "react";
import { loadIfamsFormData } from "../../lib/ifams/ifams-form-data";
import {
	describePersonsTold,
	formatSubmittedDate,
	loadSubmission,
	relevantPersonsTold,
} from "../../lib/ifams/ifams-submission";
import { readEmbeddedFlag } from "./ifams-page";

const STEPS = [
	"Application Details",
	"Applicant's Details",
	"Patient's Details",
	"Relevant Persons Details",
	"Supporting Documents",
];

/**
 * The mock iFAMS "Application submitted" page (Figma A6-v2 loading / A7-v2).
 * The mock site has no such page, so it is built here in the mock's own
 * markup and classes (header, wizard bar, buttons) and the Figma wording.
 * PLACEHOLDER: the application number is not known here; iFAMS gives it in
 * its acknowledgement (see docs/specs/designer-to-dev-handoff.md).
 */
export function IfamsSubmittedPage() {
	const [details, setDetails] = useState<{
		name: string;
		nric: string;
		date: string;
		told: string;
	}>();

	useEffect(() => {
		const data = loadIfamsFormData();
		document.body.dataset.ifamsEmbedded = String(readEmbeddedFlag());
		setDetails({
			name: data?.applicant.name ?? "",
			nric: data?.applicant.nric ?? "",
			date: formatSubmittedDate(loadSubmission() ?? new Date()),
			told: describePersonsTold(relevantPersonsTold(data)),
		});
		return () => {
			delete document.body.dataset.ifamsEmbedded;
		};
	}, []);

	return (
		<div
			data-ifams-page="submitted"
			data-ifams-ready={details ? "true" : "false"}
			style={details ? undefined : { visibility: "hidden" }}
		>
			<header className="ifams-header ifams-header--with-user">
				<div className="ifams-header__brand">
					<img
						src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/ifams/assets/logo-header.png`}
						alt="SG Courts | Family Justice Courts Singapore | iFAMS"
						className="ifams-header__logo-img"
					/>
				</div>
				<div className="app-header__user">
					<button className="app-header__user-btn" type="button">
						<span className="app-header__user-icon glyphicon glyphicon-user" />{" "}
						LIP {details?.nric} <span className="caret" />
					</button>
				</div>
			</header>
			<main className="container">
				<h1 className="app-title">Application under the Mental Capacity Act</h1>
				<hr className="app-title__divider" />
				<div className="wizard-progress-bar--full">
					{STEPS.map((label) => (
						<div key={label} style={{ display: "contents" }}>
							<div className="wizard-step wizard-step--completed">
								<span className="wizard-step__circle">&#10003;</span>{" "}
								<span className="wizard-step__label">{label} (Completed)</span>
							</div>
							<div className="wizard-step__connector" />
						</div>
					))}
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">Summary (Completed)</span>
					</div>
				</div>

				<h4 className="ifams-submitted__heading">
					<span className="ifams-submitted__tick">&#10003;</span> Application
					submitted
				</h4>
				<p>Your application has been submitted to the Family Justice Courts.</p>
				<div className="ifams-submitted__details">
					<dl>
						<dt>Application No.</dt>
						{/* PLACEHOLDER — confirm against Figma: the real number comes from the iFAMS acknowledgement. */}
						<dd data-ifams="application-no">To come from iFAMS</dd>
						<dt>Submitted on</dt>
						<dd>{details?.date}</dd>
						<dt>Submitted by</dt>
						<dd>{details?.name}</dd>
						<dt>Relevant persons told</dt>
						<dd>{details?.told}</dd>
					</dl>
				</div>
				<div className="ifams-submitted__actions">
					{/* PLACEHOLDER — confirm against Figma: neither button does anything in the prototype. */}
					<button type="button" className="btn btn-default">
						Download Acknowledgement
					</button>
					<button type="button" className="btn button-primary">
						Back to Home
					</button>
				</div>
			</main>
			<footer className="ifams-footer">
				<div className="ifams-footer__inner">
					<div className="ifams-footer__brand">SINGAPORE COURTS</div>
					<hr className="ifams-footer__divider" />
					<div className="ifams-footer__legal">
						&copy; 2026 Government of Singapore
					</div>
				</div>
			</footer>
		</div>
	);
}
