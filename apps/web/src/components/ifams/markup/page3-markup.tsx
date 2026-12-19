// Generated once from the mock iFAMS site (deputyship-mock-site/page3.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page3Markup() {
	return (
		<>
			<header className="ifams-header ifams-header--with-user">
				<div className="ifams-header__brand">
					<h1>Deputyship helper — Form Fill</h1>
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
					<div className="wizard-step wizard-step--active">
						<span className="wizard-step__circle">1</span>{" "}
						<span className="wizard-step__label">
							Application
							<br />
							Details (Active)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step">
						<span className="wizard-step__circle">2</span>{" "}
						<span className="wizard-step__label">
							Applicant's
							<br />
							Details (Incomplete)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step">
						<span className="wizard-step__circle">3</span>{" "}
						<span className="wizard-step__label">
							Patient's
							<br />
							Details (Incomplete)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step">
						<span className="wizard-step__circle">4</span>{" "}
						<span className="wizard-step__label">
							Relevant Persons
							<br />
							Details (Incomplete)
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
						defaultValue="3"
					/>{" "}
					<input
						type="hidden"
						name="targetStage"
						id="targetStage"
						defaultValue="4"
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
					<h4 className="section-heading">Application Details</h4>
					<div className="form-group">
						<label className="col-md-5 control-label">
							Number of Applicants
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-7">
							<div id="haveSecondApplicantDiv">
								<div className="radio-inline">
									<label>
										<div className="radio" id="uniform-haveSecondApplicantN">
											<span>
												<input
													type="radio"
													name="haveSecondApplicant1"
													id="haveSecondApplicantN"
													value="N"
													data-reveal-target="secondApplicantIdDiv"
													data-reveal-show="false"
												/>
											</span>
										</div>
										1
									</label>
								</div>{" "}
								<div className="radio-inline">
									<label>
										<div className="radio" id="uniform-haveSecondApplicantY">
											<span>
												<input
													type="radio"
													name="haveSecondApplicant1"
													id="haveSecondApplicantY"
													value="Y"
													data-reveal-target="secondApplicantIdDiv"
													data-reveal-show="true"
												/>
											</span>
										</div>
										2
									</label>
								</div>
							</div>
						</div>
					</div>
					<div className="form-group">
						<label className="col-md-5 control-label">
							<span id="applicantIdLabelPrefix" />
							Applicant's Identification No.
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-3">
							<select
								className="form-control"
								id="aIdType1"
								name="aIdType1"
								disabled
							>
								<option>NRIC</option>
							</select>
						</div>
						<div className="col-md-3">
							<input
								type="text"
								className="upper form-control"
								id="aId1"
								name="aId1"
								defaultValue="S1234567G"
								disabled
							/>
						</div>
					</div>
					<div className="form-group" id="secondApplicantIdDiv" hidden>
						<label className="col-md-5 control-label">
							2nd Applicant's Identification No.
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-3">
							<select className="form-control" id="aIdType2" name="aIdType2">
								<option value="">Please select</option>
								<option value="NRIC">NRIC</option>
								<option value="FIN">FIN</option>
								<option value="PASSPORT">Passport</option>
								<option value="OTHERS">Others</option>
							</select>
						</div>
						<div className="col-md-3">
							<input
								type="text"
								autoComplete="OFF"
								name="aId2"
								placeholder="Identification No."
								className="upper form-control"
								id="aId2"
							/>
						</div>
					</div>
					<div className="form-group">
						<label className="col-md-5 control-label">
							P's Identification No.
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-3">
							<select className="form-control" id="pIdType1" name="pIdType1">
								<option value="">Please select</option>
								<option value="NRIC">NRIC</option>
								<option value="FIN">FIN</option>
								<option value="PASSPORT">Passport</option>
								<option value="OTHERS">Others</option>
							</select>
						</div>
						<div className="col-md-3">
							<input
								type="text"
								autoComplete="OFF"
								name="pId1"
								placeholder="Identification No."
								className="upper form-control __safly_input_chrome __safly_input_ms"
								id="pId1"
								defaultValue=""
								maxLength={9}
							/>
						</div>
						<input type="hidden" name="pIdType" id="pIdType" defaultValue="" />{" "}
						<input type="hidden" name="pId" id="pId" defaultValue="" />
					</div>
					<div className="form-group">
						<label className="col-md-5 control-label">
							Is there an existing order for the Patient?
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-2">
							<div id="existingOrderForPDiv">
								<div className="radio-inline">
									<label>
										<div className="radio" id="uniform-existingOrderForPY">
											<span>
												<input
													type="radio"
													name="existingOrderForP1"
													id="existingOrderForPY"
													value="Y"
													data-reveal-target="caseAndOrderDiv"
													data-reveal-show="true"
												/>
											</span>
										</div>
										Yes
									</label>
								</div>{" "}
								<div className="radio-inline">
									<label>
										<div className="radio" id="uniform-existingOrderForPN">
											<span>
												<input
													type="radio"
													name="existingOrderForP1"
													id="existingOrderForPN"
													value="N"
													data-reveal-target="caseAndOrderDiv"
													data-reveal-show="false"
												/>
											</span>
										</div>
										No
									</label>
								</div>
							</div>
							<input
								type="hidden"
								name="existingOrderForP"
								id="existingOrderForP"
								defaultValue=""
							/>
						</div>
						<div className="col-md-1" id="reportRetrieveVal">
							<button
								type="button"
								className="btn button-primary"
								id="reportRetrieveBtn"
							>
								Retrieve
							</button>
						</div>
					</div>
					<div id="caseAndOrderDiv" hidden>
						<div className="form-group">
							<label className="col-md-5 control-label">
								MCA Case No.
								<span className="text-mandatory">*</span>
							</label>
							<div id="caseNoDiv">
								<div className="col-md-3">
									<input
										type="text"
										autoComplete="OFF"
										name="existingCaseNo1"
										placeholder="MCA 800001/2026"
										className="upper form-control
  __safly_input_chrome __safly_input_ms"
										id="existingCaseNo1"
										defaultValue=""
										maxLength={15}
									/>
								</div>
							</div>
							<input
								type="hidden"
								name="existingCaseNo"
								id="existingCaseNo"
								defaultValue=""
							/>
						</div>
						<div className="form-group">
							<label className="col-md-5 control-label">
								MCA Order No.
								<span className="text-mandatory">*</span>
							</label>
							<div id="orderNoDiv">
								<div className="col-md-3">
									<input
										type="text"
										autoComplete="OFF"
										name="existingOrderNo1"
										placeholder="MCA-ORC 800001/2026"
										className="upper form-control
  __safly_input_chrome __safly_input_ms"
										id="existingOrderNo1"
										defaultValue=""
										maxLength={19}
									/>
								</div>
							</div>
							<input
								type="hidden"
								name="existingOrderNo"
								id="existingOrderNo"
								defaultValue=""
							/>{" "}
							<input
								type="hidden"
								name="isOrderRetrieved"
								id="isOrderRetrieved"
								defaultValue=""
							/>
						</div>
					</div>
					<div className="form-group" id="reportRetrieveDiv" hidden>
						<label className="col-md-5 control-label">Medical Report</label>
						<div className="col-md-7">
							<b id="reportLabel">
								MR 35/2026 submitted by Dr adsd on 29/07/2026 has been detected.
							</b>
							<div>
								<label>
									<div className="checker" id="uniform-reportConfirm">
										<span>
											<input
												type="checkbox"
												name="reportConfirm"
												id="reportConfirm"
												value="Y"
											/>
										</span>
									</div>
									<span className="text-mandatory">*</span>
									&nbsp;I confirm that this Medical Report will be used for my
									Application.
								</label>
							</div>
						</div>
					</div>
					<div className="form-group" id="appTypeSectionDiv" hidden>
						<label className="col-md-5 control-label">
							Application Type
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-7">
							<div>
								<label>
									<div className="radio" id="uniform-appTypeFRS">
										<span>
											<input
												type="radio"
												name="appTypeFRS"
												id="appTypeFRS"
												value="FRS"
											/>
										</span>
									</div>
									Fresh Application
								</label>
							</div>
						</div>
					</div>
					<div className="form-group" id="followOrderDiv" hidden>
						<label className="col-md-5 control-label">
							The Applicant is seeking the following order:
							<span className="text-mandatory">*</span>
						</label>
						<div className="col-md-7">
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d54493d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d54493d"
												id="mainPowerIdifams4d54493d"
												data-reveal-target="mainAllPowerListifams4d54493dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning where and with whom P is to
									live?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d54493dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d54493d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d54493d"
													id="mcaPowerIdifams4d54493d"
												/>
											</span>
										</div>
										To decide where and with whom P is to live provided that P
										remains within Singapore
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d544d3d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d544d3d"
												id="mainPowerIdifams4d544d3d"
												data-reveal-target="mainAllPowerListifams4d544d3dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning arrangements for care services
									for P?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d544d3dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d544d3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d544d3d"
													id="mcaPowerIdifams4d544d3d"
												/>
											</span>
										</div>
										To decide on provision of care services for P and to make
										complaints, if necessary, about such care services
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d54513d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d54513d"
												id="mainPowerIdifams4d54513d"
												data-reveal-target="mainAllPowerListifams4d54513dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning P's medical / dental
									treatment?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d54513dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d54513d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d54513d"
													id="mcaPowerIdifams4d54513d"
												/>
											</span>
										</div>
										To consent to medical and dental examination and treatment
										on P's behalf
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d54553d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d54553d"
												id="mainPowerIdifams4d54553d"
												data-reveal-target="mainAllPowerListifams4d54553dDiv"
											/>
										</span>
									</div>
									Do you need an order relating to P travelling?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d54553dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d54553d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d54553d"
													id="mcaPowerIdifams4d54553d"
												/>
											</span>
										</div>
										To decide on overseas travel arrangements for P
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d54633d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d54633d"
												id="mainPowerIdifams4d54633d"
												data-reveal-target="mainAllPowerListifams4d54633dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning P's bank accounts and related
									matters?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d54633dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d54633d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d54633d"
													id="mcaPowerIdifams4d54633d"
												/>
											</span>
										</div>
										To deposit all monies received by P or by the Deputy /
										Deputies on behalf of P into P's aforesaid New Bank Account
									</label>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d546b3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d546b3d"
													id="mcaPowerIdifams4d546b3d"
													data-reveal-target="powerVarifams4d546b3dDiv repeatBtnifams4d546b3d"
												/>
											</span>
										</div>
										Subject to the consent of the joint account holders (if
										any), to make a single one-off withdrawal of up to the
										Specified Sum from P's Bank Account for payment of P's
										expenses, and to deposit the monies withdrawn into the P's
										aforesaid New Bank Account
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d546b3d"
										hidden
										data-repeat-power="ifams4d546b3d"
										data-repeat-target="mcaSingleRepeatVarifams4d546b3dDiv"
										data-repeat-fields="Specified Sum|P's Bank Account"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d546b3dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d546b3dDiv">
										<label className="col-md-5 control-label">
											Specified Sum
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d546b3d"
												placeholder="Specified Sum"
												name="valueVar1ifams4d546b3d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d546b3dDiv">
										<label className="col-md-5 control-label">
											P's Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d546b3d"
												placeholder="P's Bank Account"
												name="valueVar2ifams4d546b3d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d546b3dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a413d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a413d"
													id="mcaPowerIdifams4d6a413d"
													data-reveal-target="powerVarifams4d6a413dDiv repeatBtnifams4d6a413d"
												/>
											</span>
										</div>
										Subject to the consent of the joint account holders (if
										any), to close P's Bank Account and to transfer P's share of
										the monies therein into P's Other Bank Account (P's share of
										the monies in P's Bank Account is the Specified Percentage
										of the monies held in the said account)
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a413d"
										hidden
										data-repeat-power="ifams4d6a413d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a413dDiv"
										data-repeat-fields="P's Bank Account|Specified Percentage|P's Other Bank Account"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a413dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a413dDiv">
										<label className="col-md-5 control-label">
											P's Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a413d"
												placeholder="P's Bank Account"
												name="valueVar1ifams4d6a413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d6a413dDiv">
										<label className="col-md-5 control-label">
											Specified Percentage
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d6a413d"
												placeholder="Specified Percentage"
												name="valueVar2ifams4d6a413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar3ifams4d6a413dDiv">
										<label className="col-md-5 control-label">
											P's Other Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar3ifams4d6a413d"
												placeholder="P's Other Bank Account"
												name="valueVar3ifams4d6a413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a413dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a453d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a453d"
													id="mcaPowerIdifams4d6a453d"
													data-reveal-target="powerVarifams4d6a453dDiv repeatBtnifams4d6a453d"
												/>
											</span>
										</div>
										Subject to the consent of the joint account holders (if
										any), to place monies in P's Bank Account on fixed deposit
										provided that the principal sum and accrued interest are to
										be returned to P's Bank Account on maturity
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a453d"
										hidden
										data-repeat-power="ifams4d6a453d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a453dDiv"
										data-repeat-fields="P's Bank Account"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a453dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a453dDiv">
										<label className="col-md-5 control-label">
											P's Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a453d"
												placeholder="P's Bank Account"
												name="valueVar1ifams4d6a453d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a453dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a493d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a493d"
													id="mcaPowerIdifams4d6a493d"
													data-reveal-target="powerVarifams4d6a493dDiv repeatBtnifams4d6a493d"
												/>
											</span>
										</div>
										To terminate GIRO arrangements, standing instructions or any
										other direct debit payment arrangements relating to P's Bank
										Account.
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a493d"
										hidden
										data-repeat-power="ifams4d6a493d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a493dDiv"
										data-repeat-fields="P's Bank Account"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a493dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a493dDiv">
										<label className="col-md-5 control-label">
											P's Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a493d"
												placeholder="P's Bank Account"
												name="valueVar1ifams4d6a493d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a493dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a4d3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a4d3d"
													id="mcaPowerIdifams4d6a4d3d"
													data-reveal-target="powerVarifams4d6a4d3dDiv"
												/>
											</span>
										</div>
										Subject to the consent of the joint owners (if any), to
										apply to the HDB for consent to sublet P's Flat
									</label>
								</div>
								<div
									id="powerVarifams4d6a4d3dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a4d3dDiv">
										<label className="col-md-5 control-label">
											P's Flat
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a4d3d"
												placeholder="P's Flat"
												name="valueVar1ifams4d6a4d3d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a513d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a513d"
													id="mcaPowerIdifams4d6a513d"
													data-reveal-target="powerVarifams4d6a513dDiv repeatBtnifams4d6a513d"
												/>
											</span>
										</div>
										Subject to the consent of the joint owners (if any), to rent
										out P's Property provided that there are no legal or
										regulatory restrictions preventing this, and, if necessary,
										to apply to the relevant authorities to rent out P's
										Property
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a513d"
										hidden
										data-repeat-power="ifams4d6a513d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a513dDiv"
										data-repeat-fields="P's Property"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a513dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a513dDiv">
										<label className="col-md-5 control-label">
											P's Property
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a513d"
												placeholder="P's Property"
												name="valueVar1ifams4d6a513d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a513dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a553d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a553d"
													id="mcaPowerIdifams4d6a553d"
													data-reveal-target="powerVarifams4d6a553dDiv repeatBtnifams4d6a553d"
												/>
											</span>
										</div>
										To lodge a Notice of Death with the Singapore Land Authority
										in respect of P's Property
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a553d"
										hidden
										data-repeat-power="ifams4d6a553d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a553dDiv"
										data-repeat-fields="P's Property"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a553dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a553dDiv">
										<label className="col-md-5 control-label">
											P's Property
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a553d"
												placeholder="P's Property"
												name="valueVar1ifams4d6a553d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a553dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a593d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a593d"
													id="mcaPowerIdifams4d6a593d"
													data-reveal-target="powerVarifams4d6a593dDiv repeatBtnifams4d6a593d"
												/>
											</span>
										</div>
										To apply for a replacement Certificate of Title relating to
										P's property and to sign and execute all necessary documents
										relating to this
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a593d"
										hidden
										data-repeat-power="ifams4d6a593d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a593dDiv"
										data-repeat-fields="P's Property"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a593dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a593dDiv">
										<label className="col-md-5 control-label">
											P's Property
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a593d"
												placeholder="P's Property"
												name="valueVar1ifams4d6a593d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a593dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a673d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a673d"
													id="mcaPowerIdifams4d6a673d"
													data-reveal-target="powerVarifams4d6a673dDiv"
												/>
											</span>
										</div>
										To decide on upgrading or renovation of P's Property
										provided that the amount expended is no more than the
										Maximum Expenditure Amount
									</label>
								</div>
								<div
									id="powerVarifams4d6a673dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a673dDiv">
										<label className="col-md-5 control-label">
											P's Property
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a673d"
												placeholder="P's Property"
												name="valueVar1ifams4d6a673d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d6a673dDiv">
										<label className="col-md-5 control-label">
											Maximum Expenditure Amount
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d6a673d"
												placeholder="Maximum Expenditure Amount"
												name="valueVar2ifams4d6a673d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d6a6b3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d6a6b3d"
													id="mcaPowerIdifams4d6a6b3d"
													data-reveal-target="powerVarifams4d6a6b3dDiv repeatBtnifams4d6a6b3d"
												/>
											</span>
										</div>
										To terminate P's Credit Card
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d6a6b3d"
										hidden
										data-repeat-power="ifams4d6a6b3d"
										data-repeat-target="mcaSingleRepeatVarifams4d6a6b3dDiv"
										data-repeat-fields="P's Credit Card"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d6a6b3dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d6a6b3dDiv">
										<label className="col-md-5 control-label">
											P's Credit Card
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d6a6b3d"
												placeholder="P's Credit Card"
												name="valueVar1ifams4d6a6b3d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d6a6b3dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a413d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a413d"
													id="mcaPowerIdifams4d7a413d"
													data-reveal-target="powerVarifams4d7a413dDiv"
												/>
											</span>
										</div>
										To sell P's Shares held in P's CDP account
									</label>
								</div>
								<div
									id="powerVarifams4d7a413dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a413dDiv">
										<label className="col-md-5 control-label">
											P's Shares
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a413d"
												placeholder="P's Shares"
												name="valueVar1ifams4d7a413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d7a413dDiv">
										<label className="col-md-5 control-label">
											P's CDP Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d7a413d"
												placeholder="P's CDP Account"
												name="valueVar2ifams4d7a413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a453d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a453d"
													id="mcaPowerIdifams4d7a453d"
													data-reveal-target="powerVarifams4d7a453dDiv repeatBtnifams4d7a453d"
												/>
											</span>
										</div>
										To sell P's Motor Vehicle at a sum not less than the Minimum
										Sum
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d7a453d"
										hidden
										data-repeat-power="ifams4d7a453d"
										data-repeat-target="mcaSingleRepeatVarifams4d7a453dDiv"
										data-repeat-fields="P's Motor Vehicle"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d7a453dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a453dDiv">
										<label className="col-md-5 control-label">
											P's Motor Vehicle
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a453d"
												placeholder="P's Motor Vehicle"
												name="valueVar1ifams4d7a453d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d7a453dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e44453d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e44453d"
													id="mcaPowerIdifams4e44453d"
												/>
											</span>
										</div>
										To open and to operate a new bank account in P's sole name
										("P's New Bank Account'") and to use the monies therein for
										P's expenses
									</label>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e54553d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e54553d"
													id="mcaPowerIdifams4e54553d"
													data-reveal-target="powerVarifams4e54553dDiv repeatBtnifams4e54553d"
												/>
											</span>
										</div>
										Subject to the consent of the joint account holders (if
										any), to close P's Bank Account and to transfer P's share of
										the monies therein into P's aforesaid New Bank Account (P's
										share of the monies in P's Bank Account is the Specified
										Percentage of the monies held in the said account)
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4e54553d"
										hidden
										data-repeat-power="ifams4e54553d"
										data-repeat-target="mcaSingleRepeatVarifams4e54553dDiv"
										data-repeat-fields="P's Bank Account|Specified Percentage"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4e54553dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4e54553dDiv">
										<label className="col-md-5 control-label">
											P's Bank Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4e54553d"
												placeholder="P's Bank Account"
												name="valueVar1ifams4e54553d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4e54553dDiv">
										<label className="col-md-5 control-label">
											Specified Percentage
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4e54553d"
												placeholder="Specified Percentage"
												name="valueVar2ifams4e54553d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4e54553dDiv" />
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4d7a493d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4d7a493d"
												id="mainPowerIdifams4d7a493d"
												data-reveal-target="mainAllPowerListifams4d7a493dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning P's insurance policies and
									trust-related matters?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4d7a493dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a4d3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a4d3d"
													id="mcaPowerIdifams4d7a4d3d"
												/>
											</span>
										</div>
										To purchase any medical and/or personal accident insurance
										policy for P provided that the Deputy / Deputies are paying
										for the policy without recourse to P's monies
									</label>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a513d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a513d"
													id="mcaPowerIdifams4d7a513d"
													data-reveal-target="powerVarifams4d7a513dDiv repeatBtnifams4d7a513d"
												/>
											</span>
										</div>
										To purchase the Specified Insurance Policy for P and to use
										P's monies for the payment of premiums and other related
										expenses for this policy
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d7a513d"
										hidden
										data-repeat-power="ifams4d7a513d"
										data-repeat-target="mcaSingleRepeatVarifams4d7a513dDiv"
										data-repeat-fields="Specified Insurance Policy"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d7a513dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a513dDiv">
										<label className="col-md-5 control-label">
											Specified Insurance Policy
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a513d"
												placeholder="Specified Insurance Policy"
												name="valueVar1ifams4d7a513d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d7a513dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a553d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a553d"
													id="mcaPowerIdifams4d7a553d"
													data-reveal-target="powerVarifams4d7a553dDiv repeatBtnifams4d7a553d"
												/>
											</span>
										</div>
										To surrender P's Insurance Policy provided that the
										surrender value is less than the Specified Sum
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d7a553d"
										hidden
										data-repeat-power="ifams4d7a553d"
										data-repeat-target="mcaSingleRepeatVarifams4d7a553dDiv"
										data-repeat-fields="P's Insurance Policy|Specified Sum"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d7a553dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a553dDiv">
										<label className="col-md-5 control-label">
											P's Insurance Policy
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a553d"
												placeholder="P's Insurance Policy"
												name="valueVar1ifams4d7a553d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d7a553dDiv">
										<label className="col-md-5 control-label">
											Specified Sum
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d7a553d"
												placeholder="Specified Sum"
												name="valueVar2ifams4d7a553d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d7a553dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a593d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a593d"
													id="mcaPowerIdifams4d7a593d"
													data-reveal-target="powerVarifams4d7a593dDiv repeatBtnifams4d7a593d"
												/>
											</span>
										</div>
										To claim sums due to P under the P's Insurance Policy
										provided that sum payable to P is less than the Specified
										Sum
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4d7a593d"
										hidden
										data-repeat-power="ifams4d7a593d"
										data-repeat-target="mcaSingleRepeatVarifams4d7a593dDiv"
										data-repeat-fields="P's Insurance Policy|Specified Sum"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4d7a593dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a593dDiv">
										<label className="col-md-5 control-label">
											P's Insurance Policy
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a593d"
												placeholder="P's Insurance Policy"
												name="valueVar1ifams4d7a593d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4d7a593dDiv">
										<label className="col-md-5 control-label">
											Specified Sum
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4d7a593d"
												placeholder="Specified Sum"
												name="valueVar2ifams4d7a593d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4d7a593dDiv" />
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a633d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a633d"
													id="mcaPowerIdifams4d7a633d"
													data-reveal-target="powerVarifams4d7a633dDiv"
												/>
											</span>
										</div>
										To claim monies due to P under the Dependent's Protection
										Scheme Policy
									</label>
								</div>
								<div
									id="powerVarifams4d7a633dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4d7a633dDiv">
										<label className="col-md-5 control-label">
											Dependent's Protection Scheme Policy
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4d7a633d"
												placeholder="Dependent's Protection Scheme Policy"
												name="valueVar1ifams4d7a633d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a673d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a673d"
													id="mcaPowerIdifams4d7a673d"
												/>
											</span>
										</div>
										To make the necessary applications for P under the
										Medishield Scheme
									</label>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4d7a6b3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4d7a6b3d"
													id="mcaPowerIdifams4d7a6b3d"
												/>
											</span>
										</div>
										To apply to the Special Needs Trust Company to set up a
										trust for P
									</label>
								</div>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e44413d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e44413d"
													id="mcaPowerIdifams4e44413d"
													data-reveal-target="powerVarifams4e44413dDiv"
												/>
											</span>
										</div>
										Subject to the approval of the Special Needs Trust Company
										("SNTC"), to place P's monies into P's Trust Account with
										the SNTC
									</label>
								</div>
								<div
									id="powerVarifams4e44413dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4e44413dDiv">
										<label className="col-md-5 control-label">
											P's Trust Account
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4e44413d"
												placeholder="P's Trust Account"
												name="valueVar1ifams4e44413d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4e44493d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4e44493d"
												id="mainPowerIdifams4e44493d"
												data-reveal-target="mainAllPowerListifams4e44493dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning payment of P's debts?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4e44493dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e44493d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e44493d"
													id="mcaPowerIdifams4e44493d"
													data-reveal-target="powerVarifams4e44493dDiv repeatBtnifams4e44493d"
												/>
											</span>
										</div>
										To pay P's debt amounting to the Amount Owed to The Creditor
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4e44493d"
										hidden
										data-repeat-power="ifams4e44493d"
										data-repeat-target="mcaSingleRepeatVarifams4e44493dDiv"
										data-repeat-fields="Amount Owed|The Creditor"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4e44493dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4e44493dDiv">
										<label className="col-md-5 control-label">
											Amount Owed
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4e44493d"
												placeholder="Amount Owed"
												name="valueVar1ifams4e44493d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
									<div className="form-group" id="powerVar2ifams4e44493dDiv">
										<label className="col-md-5 control-label">
											The Creditor
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar2ifams4e44493d"
												placeholder="The Creditor"
												name="valueVar2ifams4e44493d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4e44493dDiv" />
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4e444d3d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4e444d3d"
												id="mainPowerIdifams4e444d3d"
												data-reveal-target="mainAllPowerListifams4e444d3dDiv"
											/>
										</span>
									</div>
									Do you need an order relating to applying for government
									benefits and assistance for P?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4e444d3dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e444d3d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e444d3d"
													id="mcaPowerIdifams4e444d3d"
												/>
											</span>
										</div>
										Subject to the approval of the relevant authority, to apply
										to and/or communicate with any Government agency or agency
										designated by the Government to administer the matter in
										question on behalf of P to the extent to which P would have
										been able to if P had mental capacity and to pay any monies
										received into P's aforesaid New Bank Account
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4e44553d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4e44553d"
												id="mainPowerIdifams4e44553d"
												data-reveal-target="mainAllPowerListifams4e44553dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning P's tax, employment and
									related matters?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4e44553dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e44553d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e44553d"
													id="mcaPowerIdifams4e44553d"
												/>
											</span>
										</div>
										To enter into employment contracts on behalf of P provided
										that the terms are reasonable and in P's best interests and
										that the monies due to P are to be paid to P
									</label>
								</div>
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4e44593d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4e44593d"
												id="mainPowerIdifams4e44593d"
												data-reveal-target="mainAllPowerListifams4e44593dDiv"
											/>
										</span>
									</div>
									Do you need an order relating to conduct of legal proceedings
									involving P?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4e44593dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e44593d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e44593d"
													id="mcaPowerIdifams4e44593d"
													data-reveal-target="powerVarifams4e44593dDiv repeatBtnifams4e44593d"
												/>
											</span>
										</div>
										To conduct legal proceedings in P's name or on P's behalf in
										relation to the Specified Legal Matter
									</label>
									&nbsp;&nbsp;
									<button
										type="button"
										className="btn button-primary"
										id="repeatBtnifams4e44593d"
										hidden
										data-repeat-power="ifams4e44593d"
										data-repeat-target="mcaSingleRepeatVarifams4e44593dDiv"
										data-repeat-fields="Specified Legal Matter"
									>
										Repeat Power
									</button>
								</div>
								<div
									id="powerVarifams4e44593dDiv"
									hidden
									style={{ marginLeft: "20px" }}
								>
									<div className="form-group" id="powerVar1ifams4e44593dDiv">
										<label className="col-md-5 control-label">
											Specified Legal Matter
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												id="valueVar1ifams4e44593d"
												placeholder="Specified Legal Matter"
												name="valueVar1ifams4e44593d"
												maxLength={100}
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
									</div>
								</div>
								<div id="mcaSingleRepeatVarifams4e44593dDiv" />
							</div>
							<div className="checkbox">
								<label>
									<div
										className="checker"
										id="uniform-mainPowerIdifams4e54513d"
									>
										<span>
											<input
												type="checkbox"
												autoComplete="OFF"
												name="mainPowerId"
												value="ifams4e54513d"
												id="mainPowerIdifams4e54513d"
												data-reveal-target="mainAllPowerListifams4e54513dDiv"
											/>
										</span>
									</div>
									Do you need an order concerning P's CPF matters?
								</label>
							</div>
							<div
								id="mainAllPowerListifams4e54513dDiv"
								hidden
								style={{ marginLeft: "20px" }}
							>
								<div className="checkbox">
									<label>
										<div
											className="checker"
											id="uniform-mcaPowerIdifams4e54513d"
										>
											<span>
												<input
													type="checkbox"
													autoComplete="OFF"
													name="mcaPowerId"
													value="ifams4e54513d"
													id="mcaPowerIdifams4e54513d"
												/>
											</span>
										</div>
										(1) The deputy shall have general authority to collect any
										notices, applications, agreements, deeds, instruments,
										securities, documents and forms from CPF Board. (2) The
										deputy shall have general authority to obtain confidential
										information about P (including information in respect of P’s
										nomination details) and/or all P’s accounts from CPF Board.
										(3) The deputy shall have general authority to decide and
										act on P's behalf for all transactions and applications
										relating to: (a) all CPF matters and/or CPF Schemes as
										permitted under the CPF Act and subsidiary legislation made
										thereunder, except for the authority to transfer monies
										standing to the credit of P in his CPF Account to a third
										party as a gift; and (b) Statutory or Government schemes in
										respect of which the CPF Board is the administrator, agent
										or trustee. (4) The deputy shall have general authority to
										receive all moneys on behalf of P from CPF Board, which
										receipt shall be a good and valid discharge to CPF Board and
										the Government, as applicable, of its obligations and
										liabilities towards P. (5) The moneys received by the deputy
										on behalf of P from CPF Board under paragraph 4 above shall
										not exceed $60,000. This limit shall not apply to moneys
										paid by CPF Board on a regular basis.
									</label>
								</div>
							</div>
						</div>
					</div>
					<div className="form-group" id="instructionMcaVarDiv" hidden>
						<div className="col-md-12">
							<label style={{ fontSize: "16px" }}>
								Please provide the following information in respect of your
								application:
								<span className="text-mandatory">*</span>
							</label>
						</div>
						<div className="col-md-12">
							<div id="instructionMcaVarifams4d54493d" hidden>
								<br />
							</div>
							<div id="instructionMcaVarifams4d544d3d" hidden>
								<br />
							</div>
							<div id="instructionMcaVarifams4d54513d" hidden>
								<br />
							</div>
							<div id="instructionMcaVarifams4d54553d" hidden>
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a493d" hidden>
								Information relating to the GIRO arrangements, standing
								instructions and other direct debit payment arrangements
								relating to P's bank accounts
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a4d3d" hidden>
								Information relating to the ownership of P's property
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a513d" hidden>
								Information relating to the ownership of P's property
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a553d" hidden>
								Information relating to the ownership of P's property
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a593d" hidden>
								Information relating to the ownership of P's property
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a673d" hidden>
								Information relating to the ownership of P's property
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a6b3d" hidden>
								Information relating to P's credit card
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a413d" hidden>
								Information relating to P's shares which are to be sold, e.g.
								company name, number of shares, share price, and the reasons for
								the proposed sale
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a453d" hidden>
								Information relating to P's car and the proposed sale price
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a4d3d" hidden>
								Information relating to the insurance policies in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a513d" hidden>
								Information relating to the insurance policies in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a553d" hidden>
								Information relating to the insurance policies in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a593d" hidden>
								Information relating to the insurance policies in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a633d" hidden>
								Information relating to the insurance policies in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a673d" hidden>
								<br />
							</div>
							<div id="instructionMcaVarifams4d7a6b3d" hidden>
								Information relating to the SNTC trust
								<br />
							</div>
							<div id="instructionMcaVarifams4e44413d" hidden>
								Information relating to the SNTC trust
								<br />
							</div>
							<div id="instructionMcaVarifams4e44493d" hidden>
								Information relating to P's finances and the debts owed
								<br />
							</div>
							<div id="instructionMcaVarifams4e444d3d" hidden>
								Information relating to the proposed applications
								<br />
							</div>
							<div id="instructionMcaVarifams4e44553d" hidden>
								Information relating to the proposed employment-related matters
								<br />
							</div>
							<div id="instructionMcaVarifams4e44593d" hidden>
								Information relating to the legal proceedings in question
								<br />
							</div>
							<div id="instructionMcaVarifams4d54633d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4d546b3d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a413d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4d6a453d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4e44453d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4e54553d" hidden>
								Information relating to P's expenses, bank accounts and other
								assets
								<br />
							</div>
							<div id="instructionMcaVarifams4e54513d" hidden>
								Information relating to P's CPF account
								<br />
							</div>
						</div>
						<div className="col-md-12">
							<textarea
								name="deputyShipInfo"
								id="deputyShipInfo"
								maxLength={4000}
								className="form-control"
								style={{ height: "80px" }}
							/>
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
								data-next="page2.html"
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
								id="page3ProceedBtn"
							>
								Proceed
							</button>
						</div>
					</div>
					<input
						type="hidden"
						name="ifams-token"
						defaultValue="SGHP-IY0Z-DSJR-XN63-C55M-NAFI1P9W-FDRY"
					/>
				</form>
			</main>
		</>
	);
}
