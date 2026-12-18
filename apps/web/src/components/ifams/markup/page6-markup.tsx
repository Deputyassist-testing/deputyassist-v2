// Generated once from the mock iFAMS site (deputyship-mock-site/page6.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page6Markup() {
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
					<div className="wizard-step wizard-step--active">
						<span className="wizard-step__circle">4</span>{" "}
						<span className="wizard-step__label">
							Relevant Persons
							<br />
							Details (Active)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step">
						<span className="wizard-step__circle">5</span>{" "}
						<span className="wizard-step__label">
							Supporting
							<br />
							Documents (Incomplete)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step">
						<span className="wizard-step__circle">6</span>{" "}
						<span className="wizard-step__label">Summary (Incomplete)</span>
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
						defaultValue="6"
					/>{" "}
					<input
						type="hidden"
						name="targetStage"
						id="targetStage"
						defaultValue="7"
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
					/>{" "}
					<input
						type="hidden"
						className="not-clear"
						name="sectionName"
						id="sectionName"
						defaultValue="R"
					/>{" "}
					<input
						type="hidden"
						id="parentsPersonsJsonField"
						name="parentsPersonsJson"
						defaultValue=""
					/>{" "}
					<input
						type="hidden"
						id="spousePersonsJsonField"
						name="spousePersonsJson"
						defaultValue=""
					/>{" "}
					<input
						type="hidden"
						id="childrenPersonsJsonField"
						name="childrenPersonsJson"
						defaultValue=""
					/>{" "}
					<input
						type="hidden"
						id="siblingsPersonsJsonField"
						name="siblingsPersonsJson"
						defaultValue=""
					/>{" "}
					<input
						type="hidden"
						id="otherPersonsJsonField"
						name="otherPersonsJson"
						defaultValue=""
					/>
					<div id="relevantDetailsDiv">
						<h4 className="section-heading">RELEVANT PERSONS DETAILS</h4>
						<p>
							Please note that{" "}
							<span
								className="new-tooltip"
								title="Relevant Persons below the age of 21 do not need to consent as they are not adults."
							>
								all Relevant Persons above the age of 21 need to consent to this
								application.
							</span>
							<br />A Relevant Person may login with Singpass to confirm that he
							or she consents to this application, or you may obtain a signed
							consent form from the Relevant Person. A copy of the consent form
							can be obtained via the relevant link on the homepage.
						</p>
						<p>
							<strong>
								The Applicant(s) should not be listed in the categories of
								Relevant Persons below.
							</strong>
						</p>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">PARENTS</h4>
						<div className="table-responsive">
							<table className="table table-bordered table-striped table-hover">
								<thead>
									<tr>
										<th>S/N</th>
										<th>Name</th>
										<th>Relationship</th>
										<th>DOB</th>
										<th>Contact Details</th>
										<th>Consent not obtainable due to</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody id="parentTb">
									<tr id="parent774Tr">
										<td>
											1<span className="text-mandatory">*</span>
										</td>
										<td id="namePar774" />
										<td>Father</td>
										<td id="dobPar774" />
										<td id="contactPar774" />
										<td id="reasonPar774" />
										<td>
											<button
												type="button"
												className="btn btn-default btn-xs"
												data-edit-parent="774"
												aria-label="Edit"
											>
												&#9998;
											</button>
										</td>
									</tr>
									<tr id="parent775Tr">
										<td>
											2<span className="text-mandatory">*</span>
										</td>
										<td id="namePar775" />
										<td>Mother</td>
										<td id="dobPar775" />
										<td id="contactPar775" />
										<td id="reasonPar775" />
										<td>
											<button
												type="button"
												className="btn btn-default btn-xs"
												data-edit-parent="775"
												aria-label="Edit"
											>
												&#9998;
											</button>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">SPOUSE</h4>
						<div className="checkbox">
							<label>
								<div className="checker" id="uniform-spouseIsConfirm">
									<span>
										<input
											type="checkbox"
											name="spouseIsConfirm"
											id="spouseIsConfirm"
											value="Y"
										/>
									</span>
								</div>
								<span className="text-mandatory">*</span>
								&nbsp;I confirm that P has no living spouse other than those
								stated below.
							</label>
						</div>
						<div className="table-responsive">
							<table className="table table-bordered table-striped table-hover">
								<thead>
									<tr>
										<th>S/N</th>
										<th>Name</th>
										<th>Relationship</th>
										<th>DOB</th>
										<th>Contact Details</th>
										<th>Consent not obtainable due to</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody id="spouseTb">
									<tr id="nospouseTr">
										<td colSpan={7}>No records found.</td>
									</tr>
								</tbody>
							</table>
						</div>
						<div className="text-center">
							<button
								type="button"
								className="btn button-primary"
								data-add-person="spouse"
							>
								Add Spouse
							</button>
						</div>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">CHILDREN</h4>
						<div className="checkbox">
							<label>
								<div className="checker" id="uniform-childrenIsConfirm">
									<span>
										<input
											type="checkbox"
											name="childrenIsConfirm"
											id="childrenIsConfirm"
											value="Y"
										/>
									</span>
								</div>
								<span className="text-mandatory">*</span>
								&nbsp;I confirm that P has no living children other than those
								stated below.
							</label>
						</div>
						<div className="table-responsive">
							<table className="table table-bordered table-striped table-hover">
								<thead>
									<tr>
										<th>S/N</th>
										<th>Name</th>
										<th>Relationship</th>
										<th>DOB</th>
										<th>Contact Details</th>
										<th>Consent not obtainable due to</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody id="childrenTb">
									<tr id="nochildrenTr">
										<td colSpan={7}>No records found.</td>
									</tr>
								</tbody>
							</table>
						</div>
						<div className="text-center">
							<button
								type="button"
								className="btn button-primary"
								data-add-person="children"
							>
								Add Child
							</button>
						</div>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">SIBLINGS</h4>
						<div className="checkbox">
							<label>
								<div className="checker" id="uniform-siblingsIsConfirm">
									<span>
										<input
											type="checkbox"
											name="siblingsIsConfirm"
											id="siblingsIsConfirm"
											value="Y"
										/>
									</span>
								</div>
								<span className="text-mandatory">*</span>
								&nbsp;I confirm that P has no living siblings other than those
								stated below.
							</label>
						</div>
						<div className="table-responsive">
							<table className="table table-bordered table-striped table-hover">
								<thead>
									<tr>
										<th>S/N</th>
										<th>Name</th>
										<th>Relationship</th>
										<th>DOB</th>
										<th>Contact Details</th>
										<th>Consent not obtainable due to</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody id="siblingsTb">
									<tr id="nosiblingsTr">
										<td colSpan={7}>No records found.</td>
									</tr>
								</tbody>
							</table>
						</div>
						<div className="text-center">
							<button
								type="button"
								className="btn button-primary"
								data-add-person="siblings"
							>
								Add Sibling
							</button>
						</div>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">
							<span
								className="new-tooltip"
								title="Please list any other people who are involved in the Patient's life and who would have an interest in the Patient's welfare."
							>
								OTHER RELEVANT PERSONS
							</span>
						</h4>
						<div className="checkbox">
							<label>
								<div className="checker" id="uniform-otherIsConfirm">
									<span>
										<input
											type="checkbox"
											name="otherIsConfirm"
											id="otherIsConfirm"
											value="Y"
										/>
									</span>
								</div>
								<span className="text-mandatory">*</span>
								&nbsp;I confirm that there are no Relevant Persons who have an
								interest in the Patient's welfare other than those listed below.
							</label>
						</div>
						<div className="table-responsive">
							<table className="table table-bordered table-striped table-hover">
								<thead>
									<tr>
										<th>S/N</th>
										<th>Name</th>
										<th>Relationship</th>
										<th>DOB</th>
										<th>Contact Details</th>
										<th>Consent not obtainable due to</th>
										<th>Action</th>
									</tr>
								</thead>
								<tbody id="otherTb">
									<tr id="nootherTr">
										<td colSpan={7}>No records found.</td>
									</tr>
								</tbody>
							</table>
						</div>
						<div className="text-center">
							<button
								type="button"
								className="btn button-primary"
								data-add-person="other"
							>
								Add Relevant Persons
							</button>
						</div>
						<hr className="app-footer-divider" />
						<h4 className="section-heading">ADDITIONAL INFORMATION</h4>
						<p>
							Please provide any additional information regarding the Relevant
							Persons.
						</p>
						<textarea
							name="additionalInfoForRel"
							id="additionalInfoForRel"
							maxLength={4000}
							className="form-control"
							style={{ height: "80px" }}
						/>
						<div style={{ marginTop: "1rem" }}>
							<label>
								<div className="checker" id="uniform-additionalInfoConfirm">
									<span>
										<input
											type="checkbox"
											name="additionalInfoConfirm"
											id="additionalInfoConfirm"
											value="Y"
										/>
									</span>
								</div>
								<span className="text-mandatory">*</span>
								&nbsp;I agree to this Application Form and any supporting
								documents filed herewith being provided to the Relevant Persons
								listed above.
							</label>
							<br />
							<label style={{ marginLeft: "43.5px" }}>
								I understand that the Court will send an email to the Relevant
								Persons whose email addresses I have provided and these Relevant
								Persons will be granted access to this Application Form and any
								supporting documents filed with it.
							</label>
						</div>
					</div>
					<div className="draft-modal-backdrop" id="parentMdlBackdrop" hidden>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title" id="parentMdlTitle">
								EDIT PARTY
							</h4>
							<div className="form-horizontal">
								<input type="hidden" id="parentId" defaultValue="" />{" "}
								<input type="hidden" id="parentValidation" defaultValue="" />
								<div className="form-group">
									<label className="col-md-5 control-label">
										Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											className="upper form-control"
											name="editName"
											id="editName"
											placeholder="Name"
											maxLength={66}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID Type</label>
									<div className="col-md-5">
										<select
											name="editIdType"
											id="editIdType"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="SP">NRIC</option>
											<option value="SO">FIN</option>
											<option value="FP">Passport</option>
											<option value="00">Others</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID No.</label>
									<div className="col-md-5">
										<input
											type="text"
											name="editIdNo"
											id="editIdNo"
											className="upper form-control"
											placeholder="ID No."
											maxLength={9}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
									</label>{" "}
									<input
										type="hidden"
										name="editBirthDate"
										id="editBirthDate"
										defaultValue=""
									/>
									<div className="col-md-2">
										<select
											id="editBirthDateDay"
											name="editBirthDateDay"
											className="form-control"
										>
											<option value="">DD</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
											<option value="13">13</option>
											<option value="14">14</option>
											<option value="15">15</option>
											<option value="16">16</option>
											<option value="17">17</option>
											<option value="18">18</option>
											<option value="19">19</option>
											<option value="20">20</option>
											<option value="21">21</option>
											<option value="22">22</option>
											<option value="23">23</option>
											<option value="24">24</option>
											<option value="25">25</option>
											<option value="26">26</option>
											<option value="27">27</option>
											<option value="28">28</option>
											<option value="29">29</option>
											<option value="30">30</option>
											<option value="31">31</option>
										</select>
									</div>
									<div className="col-md-2">
										<select
											id="editBirthDateMonth"
											name="editBirthDateMonth"
											className="form-control"
										>
											<option value="">MM</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
										</select>
									</div>
									<div className="col-md-3">
										<select
											id="editBirthDateYear"
											name="editBirthDateYear"
											className="form-control"
										>
											<option value="">YYYY</option>
											<option value="2026">2026</option>
											<option value="2020">2020</option>
											<option value="2010">2010</option>
											<option value="2000">2000</option>
											<option value="1990">1990</option>
											<option value="1980">1980</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1927">1927</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If you are unsure of the person's exact age, please enter what you believe to be the person's approximate age."
										>
											Age
										</span>
									</label>
									<div className="col-md-2">
										<input
											type="text"
											className="integer form-control"
											name="editAge"
											id="editAge"
											placeholder="Age"
											maxLength={3}
											readOnly
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										The person is the
									</label>
									<div className="col-md-3">
										<select
											name="editRelPatient"
											id="editRelPatient"
											className="form-control"
											disabled
										>
											<option value="">Please select</option>
											<option value="REL101">Husband</option>
											<option value="REL102">Wife</option>
											<option value="REL202">Father</option>
											<option value="REL201">Mother</option>
											<option value="REL401">Son</option>
											<option value="REL402">Daughter</option>
											<option value="REL601">Brother</option>
											<option value="REL602">Sister</option>
											<option value="REL801">Uncle</option>
											<option value="REL802">Aunt</option>
											<option value="REL805">Cousin</option>
											<option value="REL803">Nephew</option>
											<option value="REL804">Niece</option>
											<option value="REL301">Grandfather</option>
											<option value="REL302">Grandmother</option>
											<option value="REL701">Grandson</option>
											<option value="REL702">Granddaughter</option>
										</select>
									</div>
									<div className="col-lg-12 form-control-static">
										of the <strong>Patient</strong>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If the Relevant Person lacks mental capacity or is deceased, please submit the relevant documentary evidence. If the Relevant Person is not involved in P's care at all or is not contactable, please provide details in the Additional Information section of this form."
										>
											This person's consent cannot be obtained because he/she:
										</span>
									</label>
									<div className="col-md-4">
										<select
											name="editReason"
											id="editReason"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="LMC">lacks mental capacity</option>
											<option value="DIE">Is deceased</option>
											<option value="NPC">
												Is not involved in P's care at all
											</option>
											<option value="NCT">Is not contactable</option>
											<option value="UYA">Is under 21 years of age</option>
											<option value="CNR">
												Consent is not required under the PD
											</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Contact Number
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="editContact"
											placeholder="Contact Number"
											id="editContact"
											className="integer form-control"
											maxLength={8}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Updates and outcome of this application may be sent to this email address. Please ensure the correct email address is keyed in."
										>
											Email Address
										</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="editEmail"
											id="editEmail"
											placeholder="Email Address"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="reEditEmail"
											placeholder="Email Address"
											id="reEditEmail"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										This person is to be appointed as Successor Deputy
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div className="radio" id="uniform-isAppointSuccessorY">
													<span>
														<input
															type="radio"
															name="isAppointSuccessor"
															id="isAppointSuccessorY"
															value="Y"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div className="radio" id="uniform-isAppointSuccessorN">
													<span>
														<input
															type="radio"
															name="isAppointSuccessor"
															id="isAppointSuccessorN"
															value="N"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="appointSuccessorDiv" hidden>
											<div className="radio-inline">
												<label>
													<div className="radio" id="uniform-firstSuccessor">
														<span>
															<input
																type="radio"
																name="successorDeputy"
																id="firstSuccessor"
																value="F"
															/>
														</span>
													</div>
													1st Successor Deputy
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div className="radio" id="uniform-secondSuccessor">
														<span>
															<input
																type="radio"
																name="successorDeputy"
																id="secondSuccessor"
																value="S"
															/>
														</span>
													</div>
													2nd Successor Deputy
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div id="errorMsg" />
							<div className="draft-modal__actions">
								<button
									type="button"
									className="btn button-secondary"
									data-mdl-close=""
								>
									Close
								</button>{" "}
								<button
									type="button"
									className="btn button-primary"
									data-parent-save=""
								>
									Save
								</button>
							</div>
						</div>
					</div>
					<div className="draft-modal-backdrop" id="spouseMdlBackdrop" hidden>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title" id="spouseMdlTitle">
								Add Relevant Person
							</h4>
							<div className="form-horizontal">
								<input type="hidden" id="spouseId" defaultValue="" />{" "}
								<input type="hidden" id="spouseValidationMdl" defaultValue="" />
								<div className="form-group">
									<label className="col-md-5 control-label">
										Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-5" id="spouseNameValue">
										<input
											type="text"
											className="upper form-control"
											name="spouseNameMdl"
											id="spouseNameMdl"
											placeholder="Name"
											maxLength={66}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID Type</label>
									<div className="col-md-5">
										<select
											name="spouseIdTypeMdl"
											id="spouseIdTypeMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="SP">NRIC</option>
											<option value="SO">FIN</option>
											<option value="FP">Passport</option>
											<option value="00">Others</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID No.</label>
									<div className="col-md-5" id="spouseIdNoValue">
										<input
											type="text"
											name="spouseIdNoMdl"
											id="spouseIdNoMdl"
											className="upper form-control"
											placeholder="ID No."
											maxLength={9}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
									</label>{" "}
									<input
										type="hidden"
										name="spouseBirthDateMdl"
										id="spouseBirthDateMdl"
										defaultValue=""
									/>
									<div className="col-md-2">
										<select
											name="spouseBirthDateMdlDay"
											id="spouseBirthDateMdlDay"
											className="form-control"
										>
											<option value="">DD</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
											<option value="13">13</option>
											<option value="14">14</option>
											<option value="15">15</option>
											<option value="16">16</option>
											<option value="17">17</option>
											<option value="18">18</option>
											<option value="19">19</option>
											<option value="20">20</option>
											<option value="21">21</option>
											<option value="22">22</option>
											<option value="23">23</option>
											<option value="24">24</option>
											<option value="25">25</option>
											<option value="26">26</option>
											<option value="27">27</option>
											<option value="28">28</option>
											<option value="29">29</option>
											<option value="30">30</option>
											<option value="31">31</option>
										</select>
									</div>
									<div className="col-md-2">
										<select
											name="spouseBirthDateMdlMonth"
											id="spouseBirthDateMdlMonth"
											className="form-control"
										>
											<option value="">MM</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
										</select>
									</div>
									<div className="col-md-3">
										<select
											name="spouseBirthDateMdlYear"
											id="spouseBirthDateMdlYear"
											className="form-control"
										>
											<option value="">YYYY</option>
											<option value="2026">2026</option>
											<option value="2020">2020</option>
											<option value="2010">2010</option>
											<option value="2000">2000</option>
											<option value="1990">1990</option>
											<option value="1980">1980</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1927">1927</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If you are unsure of the person's exact age, please enter what you believe to be the person's approximate age."
										>
											Age
										</span>
									</label>
									<div className="col-md-2">
										<input
											type="text"
											className="integer form-control"
											name="spouseAgeMdl"
											id="spouseAgeMdl"
											placeholder="Age"
											maxLength={3}
											readOnly
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										The person is the
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-3" id="spouseRelPatientValue">
										<select
											name="spouseRelPatientMdl"
											id="spouseRelPatientMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="REL101">Husband</option>
											<option value="REL102">Wife</option>
										</select>
										<div id="spouseRelPatientOthersDiv" hidden>
											<input
												type="text"
												name="spouseRelPatientOthersMdl"
												id="spouseRelPatientOthersMdl"
												maxLength={100}
												className="form-control"
											/>
										</div>
									</div>
									<div className="col-lg-12 form-control-static">
										of the <strong>Patient</strong>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If the Relevant Person lacks mental capacity or is deceased, please submit the relevant documentary evidence. If the Relevant Person is not involved in P's care at all or is not contactable, please provide details in the Additional Information section of this form."
										>
											This person's consent cannot be obtained because he/she:
										</span>
									</label>
									<div className="col-md-4">
										<select
											name="spouseReasonMdl"
											id="spouseReasonMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="LMC">lacks mental capacity</option>
											<option value="DIE">Is deceased</option>
											<option value="NPC">
												Is not involved in P's care at all
											</option>
											<option value="NCT">Is not contactable</option>
											<option value="UYA">Is under 21 years of age</option>
											<option value="CNR">
												Consent is not required under the PD
											</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Contact Number
									</label>
									<div className="col-md-5" id="spouseContactValue">
										<input
											type="text"
											autoComplete="OFF"
											name="spouseContactMdl"
											placeholder="Contact Number"
											id="spouseContactMdl"
											className="integer form-control"
											maxLength={8}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Updates and outcome of this application may be sent to this email address. Please ensure the correct email address is keyed in."
										>
											Email Address
										</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="spouseEmailMdl"
											id="spouseEmailMdl"
											placeholder="Email Address"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
									</label>
									<div className="col-md-5" id="spouseReEmailValue">
										<input
											type="text"
											autoComplete="OFF"
											name="spouseReEmailMdl"
											placeholder="Email Address"
											id="spouseReEmailMdl"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										This person is to be appointed as Successor Deputy
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-spouseIsAppointSuccessorY"
												>
													<span>
														<input
															type="radio"
															name="spouseIsAppointSuccessorMdl"
															id="spouseIsAppointSuccessorY"
															value="Y"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-spouseIsAppointSuccessorN"
												>
													<span>
														<input
															type="radio"
															name="spouseIsAppointSuccessorMdl"
															id="spouseIsAppointSuccessorN"
															value="N"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="spouseAppointSuccessorDiv" hidden>
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-spouseFirstSuccessor"
													>
														<span>
															<input
																type="radio"
																name="spouseSuccessorDeputyMdl"
																id="spouseFirstSuccessor"
																value="F"
															/>
														</span>
													</div>
													1st Successor Deputy
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-spouseSecondSuccessor"
													>
														<span>
															<input
																type="radio"
																name="spouseSuccessorDeputyMdl"
																id="spouseSecondSuccessor"
																value="S"
															/>
														</span>
													</div>
													2nd Successor Deputy
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="draft-modal__actions">
								<button
									type="button"
									className="btn button-secondary"
									data-mdl-close=""
								>
									Close
								</button>{" "}
								<button
									type="button"
									className="btn button-primary"
									id="spouseMdlBut"
								>
									Add
								</button>
							</div>
						</div>
					</div>
					<div className="draft-modal-backdrop" id="childrenMdlBackdrop" hidden>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title" id="childrenMdlTitle">
								Add Relevant Person
							</h4>
							<div className="form-horizontal">
								<input type="hidden" id="childrenId" defaultValue="" />{" "}
								<input
									type="hidden"
									id="childrenValidationMdl"
									defaultValue=""
								/>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-5" id="childrenNameValue">
										<input
											type="text"
											className="upper form-control"
											name="childrenNameMdl"
											id="childrenNameMdl"
											placeholder="Name"
											maxLength={66}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID Type</label>
									<div className="col-md-5">
										<select
											name="childrenIdTypeMdl"
											id="childrenIdTypeMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="SP">NRIC</option>
											<option value="SO">FIN</option>
											<option value="FP">Passport</option>
											<option value="00">Others</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID No.</label>
									<div className="col-md-5" id="childrenIdNoValue">
										<input
											type="text"
											name="childrenIdNoMdl"
											id="childrenIdNoMdl"
											className="upper form-control"
											placeholder="ID No."
											maxLength={9}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
									</label>{" "}
									<input
										type="hidden"
										name="childrenBirthDateMdl"
										id="childrenBirthDateMdl"
										defaultValue=""
									/>
									<div className="col-md-2">
										<select
											name="childrenBirthDateMdlDay"
											id="childrenBirthDateMdlDay"
											className="form-control"
										>
											<option value="">DD</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
											<option value="13">13</option>
											<option value="14">14</option>
											<option value="15">15</option>
											<option value="16">16</option>
											<option value="17">17</option>
											<option value="18">18</option>
											<option value="19">19</option>
											<option value="20">20</option>
											<option value="21">21</option>
											<option value="22">22</option>
											<option value="23">23</option>
											<option value="24">24</option>
											<option value="25">25</option>
											<option value="26">26</option>
											<option value="27">27</option>
											<option value="28">28</option>
											<option value="29">29</option>
											<option value="30">30</option>
											<option value="31">31</option>
										</select>
									</div>
									<div className="col-md-2">
										<select
											name="childrenBirthDateMdlMonth"
											id="childrenBirthDateMdlMonth"
											className="form-control"
										>
											<option value="">MM</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
										</select>
									</div>
									<div className="col-md-3">
										<select
											name="childrenBirthDateMdlYear"
											id="childrenBirthDateMdlYear"
											className="form-control"
										>
											<option value="">YYYY</option>
											<option value="2026">2026</option>
											<option value="2020">2020</option>
											<option value="2010">2010</option>
											<option value="2000">2000</option>
											<option value="1990">1990</option>
											<option value="1980">1980</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1927">1927</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If you are unsure of the person's exact age, please enter what you believe to be the person's approximate age."
										>
											Age
										</span>
									</label>
									<div className="col-md-2">
										<input
											type="text"
											className="integer form-control"
											name="childrenAgeMdl"
											id="childrenAgeMdl"
											placeholder="Age"
											maxLength={3}
											readOnly
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										The person is the
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-3" id="childrenRelPatientValue">
										<select
											name="childrenRelPatientMdl"
											id="childrenRelPatientMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="REL401">Son</option>
											<option value="REL402">Daughter</option>
										</select>
										<div id="childrenRelPatientOthersDiv" hidden>
											<input
												type="text"
												name="childrenRelPatientOthersMdl"
												id="childrenRelPatientOthersMdl"
												maxLength={100}
												className="form-control"
											/>
										</div>
									</div>
									<div className="col-lg-12 form-control-static">
										of the <strong>Patient</strong>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If the Relevant Person lacks mental capacity or is deceased, please submit the relevant documentary evidence. If the Relevant Person is not involved in P's care at all or is not contactable, please provide details in the Additional Information section of this form."
										>
											This person's consent cannot be obtained because he/she:
										</span>
									</label>
									<div className="col-md-4">
										<select
											name="childrenReasonMdl"
											id="childrenReasonMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="LMC">lacks mental capacity</option>
											<option value="DIE">Is deceased</option>
											<option value="NPC">
												Is not involved in P's care at all
											</option>
											<option value="NCT">Is not contactable</option>
											<option value="UYA">Is under 21 years of age</option>
											<option value="CNR">
												Consent is not required under the PD
											</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Contact Number
									</label>
									<div className="col-md-5" id="childrenContactValue">
										<input
											type="text"
											autoComplete="OFF"
											name="childrenContactMdl"
											placeholder="Contact Number"
											id="childrenContactMdl"
											className="integer form-control"
											maxLength={8}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Updates and outcome of this application may be sent to this email address. Please ensure the correct email address is keyed in."
										>
											Email Address
										</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="childrenEmailMdl"
											id="childrenEmailMdl"
											placeholder="Email Address"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
									</label>
									<div className="col-md-5" id="childrenReEmailValue">
										<input
											type="text"
											autoComplete="OFF"
											name="childrenReEmailMdl"
											placeholder="Email Address"
											id="childrenReEmailMdl"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										This person is to be appointed as Successor Deputy
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-childrenIsAppointSuccessorY"
												>
													<span>
														<input
															type="radio"
															name="childrenIsAppointSuccessorMdl"
															id="childrenIsAppointSuccessorY"
															value="Y"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-childrenIsAppointSuccessorN"
												>
													<span>
														<input
															type="radio"
															name="childrenIsAppointSuccessorMdl"
															id="childrenIsAppointSuccessorN"
															value="N"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="childrenAppointSuccessorDiv" hidden>
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-childrenFirstSuccessor"
													>
														<span>
															<input
																type="radio"
																name="childrenSuccessorDeputyMdl"
																id="childrenFirstSuccessor"
																value="F"
															/>
														</span>
													</div>
													1st Successor Deputy
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-childrenSecondSuccessor"
													>
														<span>
															<input
																type="radio"
																name="childrenSuccessorDeputyMdl"
																id="childrenSecondSuccessor"
																value="S"
															/>
														</span>
													</div>
													2nd Successor Deputy
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="draft-modal__actions">
								<button
									type="button"
									className="btn button-secondary"
									data-mdl-close=""
								>
									Close
								</button>{" "}
								<button
									type="button"
									className="btn button-primary"
									id="childrenMdlBut"
								>
									Add
								</button>
							</div>
						</div>
					</div>
					<div className="draft-modal-backdrop" id="siblingsMdlBackdrop" hidden>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title" id="siblingsMdlTitle">
								Add Relevant Person
							</h4>
							<div className="form-horizontal">
								<input type="hidden" id="siblingsId" defaultValue="" />{" "}
								<input
									type="hidden"
									id="siblingsValidationMdl"
									defaultValue=""
								/>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-5" id="siblingsNameValue">
										<input
											type="text"
											className="upper form-control"
											name="siblingsNameMdl"
											id="siblingsNameMdl"
											placeholder="Name"
											maxLength={66}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID Type</label>
									<div className="col-md-5">
										<select
											name="siblingsIdTypeMdl"
											id="siblingsIdTypeMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="SP">NRIC</option>
											<option value="SO">FIN</option>
											<option value="FP">Passport</option>
											<option value="00">Others</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID No.</label>
									<div className="col-md-5" id="siblingsIdNoValue">
										<input
											type="text"
											name="siblingsIdNoMdl"
											id="siblingsIdNoMdl"
											className="upper form-control"
											placeholder="ID No."
											maxLength={9}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
									</label>{" "}
									<input
										type="hidden"
										name="siblingsBirthDateMdl"
										id="siblingsBirthDateMdl"
										defaultValue=""
									/>
									<div className="col-md-2">
										<select
											name="siblingsBirthDateMdlDay"
											id="siblingsBirthDateMdlDay"
											className="form-control"
										>
											<option value="">DD</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
											<option value="13">13</option>
											<option value="14">14</option>
											<option value="15">15</option>
											<option value="16">16</option>
											<option value="17">17</option>
											<option value="18">18</option>
											<option value="19">19</option>
											<option value="20">20</option>
											<option value="21">21</option>
											<option value="22">22</option>
											<option value="23">23</option>
											<option value="24">24</option>
											<option value="25">25</option>
											<option value="26">26</option>
											<option value="27">27</option>
											<option value="28">28</option>
											<option value="29">29</option>
											<option value="30">30</option>
											<option value="31">31</option>
										</select>
									</div>
									<div className="col-md-2">
										<select
											name="siblingsBirthDateMdlMonth"
											id="siblingsBirthDateMdlMonth"
											className="form-control"
										>
											<option value="">MM</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
										</select>
									</div>
									<div className="col-md-3">
										<select
											name="siblingsBirthDateMdlYear"
											id="siblingsBirthDateMdlYear"
											className="form-control"
										>
											<option value="">YYYY</option>
											<option value="2026">2026</option>
											<option value="2020">2020</option>
											<option value="2010">2010</option>
											<option value="2000">2000</option>
											<option value="1990">1990</option>
											<option value="1980">1980</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1927">1927</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If you are unsure of the person's exact age, please enter what you believe to be the person's approximate age."
										>
											Age
										</span>
									</label>
									<div className="col-md-2">
										<input
											type="text"
											className="integer form-control"
											name="siblingsAgeMdl"
											id="siblingsAgeMdl"
											placeholder="Age"
											maxLength={3}
											readOnly
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										The person is the
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-3" id="siblingsRelPatientValue">
										<select
											name="siblingsRelPatientMdl"
											id="siblingsRelPatientMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="REL601">Brother</option>
											<option value="REL602">Sister</option>
										</select>
										<div id="siblingsRelPatientOthersDiv" hidden>
											<input
												type="text"
												name="siblingsRelPatientOthersMdl"
												id="siblingsRelPatientOthersMdl"
												maxLength={100}
												className="form-control"
											/>
										</div>
									</div>
									<div className="col-lg-12 form-control-static">
										of the <strong>Patient</strong>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If the Relevant Person lacks mental capacity or is deceased, please submit the relevant documentary evidence. If the Relevant Person is not involved in P's care at all or is not contactable, please provide details in the Additional Information section of this form."
										>
											This person's consent cannot be obtained because he/she:
										</span>
									</label>
									<div className="col-md-4">
										<select
											name="siblingsReasonMdl"
											id="siblingsReasonMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="LMC">lacks mental capacity</option>
											<option value="DIE">Is deceased</option>
											<option value="NPC">
												Is not involved in P's care at all
											</option>
											<option value="NCT">Is not contactable</option>
											<option value="UYA">Is under 21 years of age</option>
											<option value="CNR">
												Consent is not required under the PD
											</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Contact Number
									</label>
									<div className="col-md-5" id="siblingsContactValue">
										<input
											type="text"
											autoComplete="OFF"
											name="siblingsContactMdl"
											placeholder="Contact Number"
											id="siblingsContactMdl"
											className="integer form-control"
											maxLength={8}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Updates and outcome of this application may be sent to this email address. Please ensure the correct email address is keyed in."
										>
											Email Address
										</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="siblingsEmailMdl"
											id="siblingsEmailMdl"
											placeholder="Email Address"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
									</label>
									<div className="col-md-5" id="siblingsReEmailValue">
										<input
											type="text"
											autoComplete="OFF"
											name="siblingsReEmailMdl"
											placeholder="Email Address"
											id="siblingsReEmailMdl"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										This person is to be appointed as Successor Deputy
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-siblingsIsAppointSuccessorY"
												>
													<span>
														<input
															type="radio"
															name="siblingsIsAppointSuccessorMdl"
															id="siblingsIsAppointSuccessorY"
															value="Y"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-siblingsIsAppointSuccessorN"
												>
													<span>
														<input
															type="radio"
															name="siblingsIsAppointSuccessorMdl"
															id="siblingsIsAppointSuccessorN"
															value="N"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="siblingsAppointSuccessorDiv" hidden>
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-siblingsFirstSuccessor"
													>
														<span>
															<input
																type="radio"
																name="siblingsSuccessorDeputyMdl"
																id="siblingsFirstSuccessor"
																value="F"
															/>
														</span>
													</div>
													1st Successor Deputy
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-siblingsSecondSuccessor"
													>
														<span>
															<input
																type="radio"
																name="siblingsSuccessorDeputyMdl"
																id="siblingsSecondSuccessor"
																value="S"
															/>
														</span>
													</div>
													2nd Successor Deputy
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="draft-modal__actions">
								<button
									type="button"
									className="btn button-secondary"
									data-mdl-close=""
								>
									Close
								</button>{" "}
								<button
									type="button"
									className="btn button-primary"
									id="siblingsMdlBut"
								>
									Add
								</button>
							</div>
						</div>
					</div>
					<div className="draft-modal-backdrop" id="otherMdlBackdrop" hidden>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title" id="otherMdlTitle">
								Add Relevant Person
							</h4>
							<div className="form-horizontal">
								<input type="hidden" id="otherId" defaultValue="" />{" "}
								<input type="hidden" id="otherValidationMdl" defaultValue="" />
								<div className="form-group">
									<label className="col-md-5 control-label">
										Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-5" id="otherNameValue">
										<input
											type="text"
											className="upper form-control"
											name="otherNameMdl"
											id="otherNameMdl"
											placeholder="Name"
											maxLength={66}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID Type</label>
									<div className="col-md-5">
										<select
											name="otherIdTypeMdl"
											id="otherIdTypeMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="SP">NRIC</option>
											<option value="SO">FIN</option>
											<option value="FP">Passport</option>
											<option value="00">Others</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">ID No.</label>
									<div className="col-md-5" id="otherIdNoValue">
										<input
											type="text"
											name="otherIdNoMdl"
											id="otherIdNoMdl"
											className="upper form-control"
											placeholder="ID No."
											maxLength={9}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
									</label>{" "}
									<input
										type="hidden"
										name="otherBirthDateMdl"
										id="otherBirthDateMdl"
										defaultValue=""
									/>
									<div className="col-md-2">
										<select
											name="otherBirthDateMdlDay"
											id="otherBirthDateMdlDay"
											className="form-control"
										>
											<option value="">DD</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
											<option value="13">13</option>
											<option value="14">14</option>
											<option value="15">15</option>
											<option value="16">16</option>
											<option value="17">17</option>
											<option value="18">18</option>
											<option value="19">19</option>
											<option value="20">20</option>
											<option value="21">21</option>
											<option value="22">22</option>
											<option value="23">23</option>
											<option value="24">24</option>
											<option value="25">25</option>
											<option value="26">26</option>
											<option value="27">27</option>
											<option value="28">28</option>
											<option value="29">29</option>
											<option value="30">30</option>
											<option value="31">31</option>
										</select>
									</div>
									<div className="col-md-2">
										<select
											name="otherBirthDateMdlMonth"
											id="otherBirthDateMdlMonth"
											className="form-control"
										>
											<option value="">MM</option>
											<option value="01">01</option>
											<option value="02">02</option>
											<option value="03">03</option>
											<option value="04">04</option>
											<option value="05">05</option>
											<option value="06">06</option>
											<option value="07">07</option>
											<option value="08">08</option>
											<option value="09">09</option>
											<option value="10">10</option>
											<option value="11">11</option>
											<option value="12">12</option>
										</select>
									</div>
									<div className="col-md-3">
										<select
											name="otherBirthDateMdlYear"
											id="otherBirthDateMdlYear"
											className="form-control"
										>
											<option value="">YYYY</option>
											<option value="2026">2026</option>
											<option value="2020">2020</option>
											<option value="2010">2010</option>
											<option value="2000">2000</option>
											<option value="1990">1990</option>
											<option value="1980">1980</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1927">1927</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If you are unsure of the person's exact age, please enter what you believe to be the person's approximate age."
										>
											Age
										</span>
									</label>
									<div className="col-md-2">
										<input
											type="text"
											className="integer form-control"
											name="otherAgeMdl"
											id="otherAgeMdl"
											placeholder="Age"
											maxLength={3}
											readOnly
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										The person is the
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-3" id="otherRelPatientValue">
										<select
											name="otherRelPatientMdl"
											id="otherRelPatientMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="REL801">Uncle</option>
											<option value="REL802">Aunt</option>
											<option value="REL805">Cousin</option>
											<option value="REL803">Nephew</option>
											<option value="REL804">Niece</option>
											<option value="OTH">Others</option>
										</select>
										<div id="otherRelPatientOthersDiv" hidden>
											<input
												type="text"
												name="otherRelPatientOthersMdl"
												id="otherRelPatientOthersMdl"
												maxLength={100}
												className="form-control"
											/>
										</div>
									</div>
									<div className="col-lg-12 form-control-static">
										of the <strong>Patient</strong>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="If the Relevant Person lacks mental capacity or is deceased, please submit the relevant documentary evidence. If the Relevant Person is not involved in P's care at all or is not contactable, please provide details in the Additional Information section of this form."
										>
											This person's consent cannot be obtained because he/she:
										</span>
									</label>
									<div className="col-md-4">
										<select
											name="otherReasonMdl"
											id="otherReasonMdl"
											className="form-control"
										>
											<option value="">Please select</option>
											<option value="LMC">lacks mental capacity</option>
											<option value="DIE">Is deceased</option>
											<option value="NPC">
												Is not involved in P's care at all
											</option>
											<option value="NCT">Is not contactable</option>
											<option value="UYA">Is under 21 years of age</option>
											<option value="CNR">
												Consent is not required under the PD
											</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Contact Number
									</label>
									<div className="col-md-5" id="otherContactValue">
										<input
											type="text"
											autoComplete="OFF"
											name="otherContactMdl"
											placeholder="Contact Number"
											id="otherContactMdl"
											className="integer form-control"
											maxLength={8}
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Updates and outcome of this application may be sent to this email address. Please ensure the correct email address is keyed in."
										>
											Email Address
										</span>
									</label>
									<div className="col-md-5">
										<input
											type="text"
											autoComplete="OFF"
											name="otherEmailMdl"
											id="otherEmailMdl"
											placeholder="Email Address"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
									</label>
									<div className="col-md-5" id="otherReEmailValue">
										<input
											type="text"
											autoComplete="OFF"
											name="otherReEmailMdl"
											placeholder="Email Address"
											id="otherReEmailMdl"
											maxLength={320}
											className="form-control"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										This person is to be appointed as Successor Deputy
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-otherIsAppointSuccessorY"
												>
													<span>
														<input
															type="radio"
															name="otherIsAppointSuccessorMdl"
															id="otherIsAppointSuccessorY"
															value="Y"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div
													className="radio"
													id="uniform-otherIsAppointSuccessorN"
												>
													<span>
														<input
															type="radio"
															name="otherIsAppointSuccessorMdl"
															id="otherIsAppointSuccessorN"
															value="N"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="otherAppointSuccessorDiv" hidden>
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-otherFirstSuccessor"
													>
														<span>
															<input
																type="radio"
																name="otherSuccessorDeputyMdl"
																id="otherFirstSuccessor"
																value="F"
															/>
														</span>
													</div>
													1st Successor Deputy
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div
														className="radio"
														id="uniform-otherSecondSuccessor"
													>
														<span>
															<input
																type="radio"
																name="otherSuccessorDeputyMdl"
																id="otherSecondSuccessor"
																value="S"
															/>
														</span>
													</div>
													2nd Successor Deputy
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="draft-modal__actions">
								<button
									type="button"
									className="btn button-secondary"
									data-mdl-close=""
								>
									Close
								</button>{" "}
								<button
									type="button"
									className="btn button-primary"
									id="otherMdlBut"
								>
									Add
								</button>
							</div>
						</div>
					</div>
					<hr className="app-footer-divider" />
					<div className="row app-actions">
						<div className="col-sm-4 text-left">
							<a href="#" className="app-actions__cancel" data-cancel-exit="">
								&lt; Cancel &amp; Exit
							</a>
						</div>
						<div className="col-sm-8 text-center app-actions__group">
							<button
								type="button"
								className="btn btn-default"
								data-next="page5.html"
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
								data-next="page7.html"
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
