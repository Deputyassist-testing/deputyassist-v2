// Generated once from the mock iFAMS site (deputyship-mock-site/page8.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page8Markup() {
	return (
		<>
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
						LIP <span data-ifams="applicant-nric">S1234567G</span>{" "}
						<span className="caret" />
					</button>
					<ul className="app-header__menu">
						<li>
							<a href="#">Home</a>
						</li>
						<li>
							<a href="#">Logout</a>
						</li>
					</ul>
				</div>
			</header>
			<main className="container">
				<h1 className="app-title">Application under the Mental Capacity Act</h1>
				<hr className="app-title__divider" />
				<div className="wizard-progress-bar--full">
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Application
							<br />
							Details (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Applicant's
							<br />
							Details (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Patient's
							<br />
							Details (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Relevant Persons
							<br />
							Details (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Supporting
							<br />
							Documents (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--active">
						<span className="wizard-step__circle">6</span>{" "}
						<span className="wizard-step__label">Summary (Active)</span>
					</div>
				</div>
				<form
					id="mainForm"
					method="post"
					noValidate
					className="form-horizontal"
				>
					<input
						type="hidden"
						name="sopEngineTabRef"
						defaultValue="17878020964548456"
					/>{" "}
					<input type="hidden" name="act" id="act" />{" "}
					<input
						type="hidden"
						name="currentStage"
						id="currentStage"
						defaultValue="8"
					/>{" "}
					<input
						type="hidden"
						name="targetStage"
						id="targetStage"
						defaultValue="8"
					/>{" "}
					<input
						type="hidden"
						name="isFromSSO"
						id="isFromSSO"
						defaultValue=""
					/>{" "}
					<input
						type="hidden"
						name="isSaveDraft"
						id="isSaveDraft"
						defaultValue="N"
					/>
					<h4 className="section-heading">SUMMARY</h4>
					<p>
						Please review the details below before submitting your application.
						Once submitted, you will not be able to make further changes online.
					</p>
					<div className="table-responsive">
						<table className="table table-bordered">
							<tbody>
								<tr>
									<th style={{ width: "30%" }}>Applicant's Name</th>
									<td id="summaryAName">&ndash;</td>
								</tr>
								<tr>
									<th>Applicant's Identification No.</th>
									<td id="summaryAId">&ndash;</td>
								</tr>
								<tr>
									<th>P's Name</th>
									<td id="summaryPName">&ndash;</td>
								</tr>
								<tr>
									<th>P's Identification No.</th>
									<td id="summaryPId">&ndash;</td>
								</tr>
							</tbody>
						</table>
					</div>
					<h4 className="section-heading">DECLARATION</h4>
					<div className="ifams-declaration" id="declarationSection">
						<div className="checkbox">
							<label htmlFor="declarationConfirm1">
								<span className="text-mandatory">*</span>{" "}
								<input
									type="checkbox"
									id="declarationConfirm1"
									name="declarationConfirm1"
								/>{" "}
								I, <strong data-ifams="declaration-name">APPLICANT</strong>,
								confirm the following:
							</label>
						</div>
						<div className="ifams-declaration__text">
							<p>
								<strong>1. Consents and past applications concerning P</strong>
							</p>
							<ol type="a">
								<li>
									All the Relevant Persons whose consent can be obtained have
									consented to this application.
								</li>
								<li>P has not registered a Lasting Power of Attorney.</li>
								<li className="ifams-declaration__choice">
									<label htmlFor="pastApplicationsNone">
										<input
											type="radio"
											id="pastApplicationsNone"
											name="pastApplications"
											defaultChecked
										/>{" "}
										c. There has not been any past application or order made
										relating to P under the Mental Capacity Act or the repealed
										Mental Disorders and Treatment Act.
									</label>
								</li>
								<li className="ifams-declaration__choice">
									<label htmlFor="pastApplicationsSome">
										<input
											type="radio"
											id="pastApplicationsSome"
											name="pastApplications"
										/>{" "}
										There have been one or more past applications or orders made
										relating to P under the Mental Capacity Act or the repealed
										Mental Disorders and Treatment Act. The case nos. of these
										past applications are as follows:{" "}
										<input
											type="text"
											id="pastApplicationCaseNos"
											name="pastApplicationCaseNos"
											className="ifams-declaration__line"
											aria-label="Case numbers of the past applications"
										/>
									</label>
								</li>
							</ol>
							<p>
								<strong>2. Duties and Responsibilities</strong>
							</p>
							<ol type="a">
								<li>
									I understand my responsibilities if I am appointed as Deputy.
									In particular, I understand that I must act with honesty and
									integrity and ensure that my personal interests do not
									conflict with my duty as P&rsquo;s deputy, and I will not use
									my position for any personal benefit.
								</li>
								<li>
									I will have regard to the guidance in the Mental Capacity Act
									Code of Practice and act in accordance with the principles set
									out in Section 3 of the Mental Capacity Act. In particular, I
									will act and make decisions for P in P&rsquo;s best interests.
								</li>
								<li>
									I will inform the Public Guardian if I have any reason to
									believe that P no longer lacks capacity and may be able to
									make his/her own decisions about the matters for which a
									deputy is sought to be appointed. I understand that I will not
									have the power to make a decision on P&rsquo;s behalf in
									relation to a matter if I know or have reasonable ground for
									believing that P has capacity in relation to the matter.
								</li>
							</ol>
							<p>
								<strong>3. Eligibility issues</strong>
							</p>
							<ol type="a">
								<li>
									To the best of my knowledge and belief, I have not been the
									subject of any formal complaint to the Office of the Public
									Guardian.
								</li>
								<li>
									I have not been suspended or removed in respect of any
									appointment as Donee or Deputy for anyone.
								</li>
								<li>I am not an undischarged bankrupt.</li>
							</ol>
						</div>
						<div className="checkbox">
							<label htmlFor="declarationConfirm2">
								<span className="text-mandatory">*</span>{" "}
								<input
									type="checkbox"
									id="declarationConfirm2"
									name="declarationConfirm2"
								/>{" "}
								I, <strong data-ifams="declaration-name">APPLICANT</strong>,
								confirm and declare that:
							</label>
						</div>
						<div className="ifams-declaration__text">
							<ol>
								<li>
									the information in this application form is true and correct
									to the best of my knowledge, information and belief;
								</li>
								<li>
									the scanned copies of the documents submitted herewith are
									true copies of the originals;
								</li>
								<li>
									I understand that I commit an offence under Section 199 of the
									Penal Code 1871 if I make, in this application form or any
									supporting document, any statement which is false, and which I
									know or believe to be false or do not believe to be true,
									touching any point material to the object for which this
									application or supporting document is made or used.
								</li>
							</ol>
						</div>
						<p className="ifams-declaration__submit-note">
							<strong>
								Please note that once the &quot;Submit&quot; button is clicked,
								the application will be submitted.
							</strong>
						</p>
						<div id="submitErrorDv" />
						<div id="submitSuccessDv" />
						<div className="ifams-declaration__chat-note" role="note">
							<strong>You do not submit on iFAMS.</strong>
							<span>
								Select “Submit my application” on the left. We send it for you.
							</span>
						</div>
						<p className="ifams-declaration__submit">
							<button
								type="button"
								className="btn button-primary"
								id="submitApplicationBtn"
							>
								Submit
							</button>
						</p>
					</div>
					<hr className="app-footer-divider" />
					<div className="row app-actions">
						<div className="col-sm-4 text-left">
							<a href="#" className="app-actions__cancel" data-cancel-exit="">
								&lt; Cancel &amp; Exit
							</a>
						</div>
						<div className="col-sm-8 text-right app-actions__group">
							<button
								type="button"
								className="btn btn-default"
								data-next="page7.html"
							>
								Previous
							</button>{" "}
							<button
								type="button"
								className="btn btn-default"
								data-save-draft=""
							>
								Save As Draft
							</button>{" "}
							<button
								type="button"
								className="btn button-primary"
								id="proceedBtn"
							>
								Proceed
							</button>
						</div>
					</div>
				</form>
			</main>
			<footer className="ifams-footer">
				<div className="ifams-footer__inner">
					<div className="ifams-footer__brand">SINGAPORE COURTS</div>
					<div className="ifams-footer__links">
						<a href="#">Contact Info</a> <a href="#">Feedback</a>{" "}
						<a href="#">About iFAMS</a>
					</div>
					<hr className="ifams-footer__divider" />
					<div className="ifams-footer__bottom">
						<div className="ifams-footer__links">
							<a href="#">
								Report Vulnerability{" "}
								<span className="ifams-footer__ext">&#8599;</span>
							</a>{" "}
							<a href="#">Privacy Statement</a> <a href="#">Terms of Use</a>{" "}
							<a href="#">
								Reach.gov.sg <span className="ifams-footer__ext">&#8599;</span>
							</a>
						</div>
						<div className="ifams-footer__legal">
							&copy; 2026 Government of Singapore
							<br />
							Last updated: 11 June 2026
						</div>
					</div>
				</div>
			</footer>
		</>
	);
}
