// Generated once from the mock iFAMS site (deputyship-mock-site/page4.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page4Markup() {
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
					<div className="wizard-step wizard-step--completed">
						<span className="wizard-step__circle">&#10003;</span>{" "}
						<span className="wizard-step__label">
							Application
							<br />
							Details (Completed)
						</span>
					</div>
					<div className="wizard-step__connector" />
					<div className="wizard-step wizard-step--active">
						<span className="wizard-step__circle">2</span>{" "}
						<span className="wizard-step__label">
							Applicant's
							<br />
							Details (Active)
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
						defaultValue="4"
					/>{" "}
					<input
						type="hidden"
						name="targetStage"
						id="targetStage"
						defaultValue="5"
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
						defaultValue="A"
					/>
					<div className="row">
						<div className="col-md-3 left-panel-col">
							<div className="left-panel">
								<span>APPLICANT'S Details</span>
								<ul className="nav nav-stacked">
									<li className="active">
										<a href="#identificationDetailsSection">
											Identification Details
										</a>
									</li>
									<li>
										<a href="#residentialAddr">Residential Address</a>
									</li>
									<li>
										<a href="#appContactDetails">Contact Details</a>
									</li>
								</ul>
							</div>
						</div>
						<div className="col-md-9">
							<div id="identificationDetailsSection">
								<h4 className="section-heading">Identification Details</h4>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Applicant's Name
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-3">
										<select
											className="form-control"
											id="aSalution"
											name="aSalution"
										>
											<option value="">Please select</option>
											<option value="MR">Mr</option>
											<option value="MRS">Mrs</option>
											<option value="MS">Ms</option>
										</select>
									</div>
									<div className="col-md-4">
										<input
											type="text"
											autoComplete="OFF"
											placeholder="Name"
											name="aName"
											id="aName"
											maxLength={66}
											className="upper form-control __safly_input_chrome __safly_input_ms"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Identification Type
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-7 form-control-static">NRIC</div>
									<input
										type="hidden"
										name="aIdType"
										id="aIdType"
										defaultValue="SP"
									/>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Identification No.
										<span className="text-mandatory">*</span>
									</label>
									<div
										className="col-md-7 form-control-static"
										data-ifams="applicant-nric"
									>
										S1234567G
									</div>
									<input
										type="hidden"
										name="aId"
										id="aId"
										defaultValue="S1234567G"
									/>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Date of Birth
										<span className="text-mandatory">*</span>
									</label>{" "}
									<input type="hidden" name="aDob" id="aDob" defaultValue="" />
									<div className="col-md-2">
										<select
											className="form-control"
											id="aDobDay"
											name="aDobDay"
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
											className="form-control"
											id="aDobMonth"
											name="aDobMonth"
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
									<div className="col-md-2">
										<select
											className="form-control"
											id="aDobYear"
											name="aDobYear"
										>
											<option value="">YYYY</option>
											<option value="2005">2005</option>
											<option value="2000">2000</option>
											<option value="1995">1995</option>
											<option value="1990">1990</option>
											<option value="1985">1985</option>
											<option value="1980">1980</option>
											<option value="1975">1975</option>
											<option value="1970">1970</option>
											<option value="1960">1960</option>
											<option value="1950">1950</option>
											<option value="1940">1940</option>
											<option value="1930">1930</option>
											<option value="1920">1920</option>
											<option value="1907">1907</option>
										</select>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Nationality
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-4">
										<select
											className="form-control"
											id="aNationality"
											name="aNationality"
										>
											<option value="">Please select</option>
											<option value="SC">Singapore Citizen</option>
											<option value="SP">Singapore PR</option>
											<option value="FR">Foreigner</option>
											<option value="ST">Stateless</option>
										</select>
									</div>
									<div id="foreignNation" className="form-group-subrow" hidden>
										<label className="col-md-5 control-label">Citizen of</label>
										<div className="col-md-4">
											<select
												className="form-control"
												id="aNationOther"
												name="aNationOther"
											>
												<option value="">Please select</option>
												<option value="AF">Afghanistan</option>
												<option value="AL">Albania</option>
												<option value="DZ">Algeria</option>
												<option value="AS">American Samoa</option>
												<option value="AD">Andorra</option>
												<option value="AO">Angola</option>
												<option value="AI">Anguilla</option>
												<option value="AG">Antigua</option>
												<option value="AR">Argentina</option>
												<option value="AM">Armenia</option>
												<option value="AB">Aruba</option>
												<option value="AU">Australia</option>
												<option value="AT">Austria</option>
												<option value="AZ">Azerbaijan</option>
												<option value="BS">Bahamas</option>
												<option value="BH">Bahrain</option>
												<option value="BD">Bangladesh</option>
												<option value="BB">Barbados</option>
												<option value="BL">Belarus</option>
												<option value="BE">Belgium</option>
												<option value="BZ">Belize</option>
												<option value="BJ">Benin</option>
												<option value="BM">Bermuda</option>
												<option value="BT">Bhutan</option>
												<option value="BO">Bolivia</option>
												<option value="BA">Bosnia-Herzegovina</option>
												<option value="BW">Botswana</option>
												<option value="BR">Brazil</option>
												<option value="BQ">British Antarctic Territory</option>
												<option value="IO">
													British Indian Ocean Territory
												</option>
												<option value="VG">British Virgin Islands</option>
												<option value="BN">Brunei</option>
												<option value="BG">Bulgaria</option>
												<option value="BF">Burkina Faso</option>
												<option value="BI">Burundi</option>
												<option value="KA">Cambodia</option>
												<option value="CM">Cameroon</option>
												<option value="CA">Canada</option>
												<option value="CT">
													Canton &amp; Enderbury Islands
												</option>
												<option value="CV">Cape Verde</option>
												<option value="KY">Cayman Islands</option>
												<option value="CF">Central African Republic</option>
												<option value="TD">Chad</option>
												<option value="CD">Channel Islands</option>
												<option value="CL">Chile</option>
												<option value="CN">China</option>
												<option value="CX">Christmas Island</option>
												<option value="CC">Cocos Keeling Island</option>
												<option value="CO">Colombia</option>
												<option value="KM">Comoros</option>
												<option value="CG">Congo</option>
												<option value="CK">Cook Islands</option>
												<option value="CR">Costa Rica</option>
												<option value="CB">Croatia</option>
												<option value="CU">Cuba</option>
												<option value="CY">Cyprus</option>
												<option value="CZ">Czech Republic</option>
												<option value="DK">Denmark</option>
												<option value="DJ">Djibouti</option>
												<option value="DM">Dominica</option>
												<option value="DO">Dominican Republic</option>
												<option value="TP">East Timor</option>
												<option value="EC">Ecuador</option>
												<option value="EG">Egypt</option>
												<option value="SV">El Salvador</option>
												<option value="GQ">Equatorial Guinea</option>
												<option value="ER">Eritrea</option>
												<option value="EN">Estonia</option>
												<option value="ET">Ethiopia</option>
												<option value="FO">Faeroe Islands</option>
												<option value="FK">Falkland Islands</option>
												<option value="FJ">Fiji</option>
												<option value="FI">Finland</option>
												<option value="FR">France</option>
												<option value="GF">French Guiana</option>
												<option value="PF">French Polynesia</option>
												<option value="FQ">
													French Southern &amp; Antarctic Territories
												</option>
												<option value="GA">Gabon</option>
												<option value="GM">Gambia</option>
												<option value="GZ">Gaza</option>
												<option value="GO">Georgia</option>
												<option value="DG">Germany</option>
												<option value="GH">Ghana</option>
												<option value="GI">Gibraltar</option>
												<option value="GR">Greece</option>
												<option value="GL">Greenland</option>
												<option value="GD">Grenada</option>
												<option value="GP">Guadeloupe</option>
												<option value="GU">Guam</option>
												<option value="GT">Guatemala</option>
												<option value="GK">
													Guernsey &amp; Antarctic Territories
												</option>
												<option value="GN">Guinea</option>
												<option value="GW">Guinea-Bissau</option>
												<option value="GY">Guyana</option>
												<option value="HT">Haiti</option>
												<option value="HM">
													Heard Island &amp; Mcdonald Islands
												</option>
												<option value="HN">Honduras</option>
												<option value="HK">Hong Kong</option>
												<option value="HS">Hong Kong Sar</option>
												<option value="HU">Hungary</option>
												<option value="IS">Iceland</option>
												<option value="IN">India</option>
												<option value="ID">Indonesia</option>
												<option value="IR">Iran</option>
												<option value="IQ">Iraq</option>
												<option value="IE">Ireland</option>
												<option value="MM">Isle Of Man</option>
												<option value="IL">Israel</option>
												<option value="IT">Italy</option>
												<option value="CI">Ivory Coast</option>
												<option value="JM">Jamaica</option>
												<option value="JP">Japan</option>
												<option value="JT">Johnston Island</option>
												<option value="JO">Jordan</option>
												<option value="KZ">Kazakhstan</option>
												<option value="KE">Kenya</option>
												<option value="KG">Kirghizia</option>
												<option value="KI">Kiribati</option>
												<option value="KP">Korea, North</option>
												<option value="KR">Korea, South</option>
												<option value="KV">Kosovo</option>
												<option value="KW">Kuwait</option>
												<option value="KS">Kyrgyzstan</option>
												<option value="LA">Laos</option>
												<option value="LV">Latvia</option>
												<option value="LB">Lebanon</option>
												<option value="LS">Lesotho</option>
												<option value="LR">Liberia</option>
												<option value="LY">Libya</option>
												<option value="LI">Liechtenstein</option>
												<option value="LH">Lithuania</option>
												<option value="LU">Luxembourg</option>
												<option value="MO">Macao</option>
												<option value="MF">Macau Sar</option>
												<option value="MB">Macedonia</option>
												<option value="MG">Madagascar</option>
												<option value="MW">Malawi</option>
												<option value="MY">Malaysia</option>
												<option value="MV">Maldives</option>
												<option value="ML">Mali</option>
												<option value="MT">Malta</option>
												<option value="MH">Marshall Islands</option>
												<option value="MQ">Martinique</option>
												<option value="MR">Mauritania</option>
												<option value="MU">Mauritius</option>
												<option value="ME">Mayotte</option>
												<option value="MX">Mexico</option>
												<option value="MI">Midway Islands</option>
												<option value="MD">Moldova</option>
												<option value="MC">Monaco</option>
												<option value="MN">Mongolia</option>
												<option value="MJ">Montenegro</option>
												<option value="MS">Montserrat</option>
												<option value="MA">Morocco</option>
												<option value="MZ">Mozambique</option>
												<option value="BU">Myanmar</option>
												<option value="NA">Namibia</option>
												<option value="NR">Nauru</option>
												<option value="NP">Nepal</option>
												<option value="NL">Netherlands</option>
												<option value="AN">Netherlands Antililles</option>
												<option value="NC">New Caledonia</option>
												<option value="NZ">New Zealand</option>
												<option value="NI">Nicaragua</option>
												<option value="NE">Niger</option>
												<option value="NG">Nigeria</option>
												<option value="NU">Niue Island</option>
												<option value="NF">Norfolk Island</option>
												<option value="NO">Norway</option>
												<option value="OM">Oman</option>
												<option value="PC">
													Pacific Island Trust Territory
												</option>
												<option value="PK">Pakistan</option>
												<option value="PW">Palau</option>
												<option value="PB">Palestine</option>
												<option value="PA">Panama</option>
												<option value="PZ">Panama Canal Zone</option>
												<option value="PG">Papua New Guinea</option>
												<option value="PY">Paraguay</option>
												<option value="PE">Peru</option>
												<option value="PH">Philippines</option>
												<option value="PN">Pitcairn Island</option>
												<option value="PL">Poland</option>
												<option value="PT">Portugal</option>
												<option value="PR">Puerto Rico</option>
												<option value="QA">Qatar</option>
												<option value="RE">Reunion</option>
												<option value="RO">Romania</option>
												<option value="RF">Russia</option>
												<option value="RW">Rwanda</option>
												<option value="WM">Samoa</option>
												<option value="SM">San Marino</option>
												<option value="SA">Saudi Arabia</option>
												<option value="SN">Senegal &amp; Miquelon</option>
												<option value="RS">Serbia</option>
												<option value="SF">Serbia/Montenegro</option>
												<option value="SC">Seychelles</option>
												<option value="SL">Sierra Leone</option>
												<option value="SG">Singapore</option>
												<option value="SK">Slovak Republic</option>
												<option value="SI">Slovenia</option>
												<option value="SB">Solomon Islands</option>
												<option value="SO">Somalia</option>
												<option value="ZA">South Africa</option>
												<option value="ES">Spain</option>
												<option value="LK">Sri Lanka</option>
												<option value="SH">St. Helena</option>
												<option value="KN">St. Kitts-Nevis</option>
												<option value="LC">St. Lucia</option>
												<option value="VC">St. Vincent</option>
												<option value="SD">Sudan</option>
												<option value="SR">Suriname</option>
												<option value="SZ">Swaziland</option>
												<option value="SE">Sweden</option>
												<option value="CH">Switzerland</option>
												<option value="SY">Syria</option>
												<option value="PM">T. Pierre &amp; Miquelon</option>
												<option value="TW">Taiwan</option>
												<option value="TI">Tajikistan</option>
												<option value="TZ">Tanzania</option>
												<option value="TH">Thailand</option>
												<option value="TE">Timor</option>
												<option value="TG">Togo</option>
												<option value="TK">Tokelau Islands</option>
												<option value="TO">Tonga</option>
												<option value="TT">
													Trinidad &amp; Tobago &amp; Caicos Islands
												</option>
												<option value="TN">Tunisia &amp; Tobago</option>
												<option value="TR">Turkey</option>
												<option value="TM">Turkmenistan</option>
												<option value="TC">Turks &amp; Caicos Islands</option>
												<option value="TV">Tuvalu</option>
												<option value="UG">Uganda</option>
												<option value="UR">Ukraine</option>
												<option value="AE">United Arab Emirates</option>
												<option value="GB">United Kingdom</option>
												<option value="US">United States</option>
												<option value="HV">Upper Volta</option>
												<option value="UY">Uruguay</option>
												<option value="VI">Us Virgin Islands</option>
												<option value="UZ">Uzbekistan</option>
												<option value="VU">Vanuatu</option>
												<option value="VA">Vatican City State</option>
												<option value="VE">Venezuela</option>
												<option value="VN">Vietnam</option>
												<option value="WK">Wake Island</option>
												<option value="WF">Wallis And Futuna</option>
												<option value="EH">Western Sahara</option>
												<option value="YM">Yemen</option>
												<option value="YU">Yugoslavia</option>
												<option value="ZR">Zaire</option>
												<option value="ZM">Zambia</option>
												<option value="ZW">Zimbabwe</option>
												<option value="EW">ESWATINI</option>
												<option value="NM">NORTH MACEDONIA</option>
												<option value="ST">SAO TOME &amp; PRINCIPE</option>
												<option value="SX">SOUTH SUDAN</option>
												<option value="UN">UNKNOWN</option>
												<option value="XX">Others</option>
											</select>
										</div>
									</div>
									<div
										id="foreignNationOthers"
										className="form-group-subrow"
										hidden
									>
										<label className="col-md-5 control-label">&nbsp;</label>
										<div className="col-md-4">
											<input
												type="text"
												autoComplete="OFF"
												name="aNationalityOthers"
												id="aNationalityOthers"
												placeholder="Others"
												maxLength={100}
												className="form-control"
											/>
										</div>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="Please note eligibility rules for who may file this application."
										>
											Relationship
										</span>
										&nbsp;
										<span className="text-mandatory">*</span>
									</label>{" "}
									<div className="col-md-7 relationship-inline">
										<span>The Applicant is the</span>{" "}
										<select
											className="form-control"
											id="aRelPatient"
											name="aRelPatient"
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
											<option value="REL803">Nephew</option>
											<option value="REL804">Niece</option>
											<option value="REL301">Grandfather</option>
											<option value="REL302">Grandmother</option>
											<option value="REL701">Grandson</option>
											<option value="REL702">Granddaughter</option>
										</select>{" "}
										<span>of P.</span>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Is the Applicant a Donee or Deputy for any other person?
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-7">
										<div className="radio-inline">
											<label>
												<div className="radio" id="uniform-isDeputyY">
													<span>
														<input
															type="radio"
															name="isDeputy"
															id="isDeputyY"
															value="Y"
															data-reveal-target="deputyInfoDiv"
															data-reveal-show="true"
														/>
													</span>
												</div>
												Yes
											</label>
										</div>{" "}
										<div className="radio-inline">
											<label>
												<div className="radio" id="uniform-isDeputyN">
													<span>
														<input
															type="radio"
															name="isDeputy"
															id="isDeputyN"
															value="N"
															data-reveal-target="deputyInfoDiv"
															data-reveal-show="false"
														/>
													</span>
												</div>
												No
											</label>
										</div>
										<div id="deputyInfoDiv" hidden>
											<textarea
												name="deputyInfo"
												id="deputyInfo"
												maxLength={400}
												className="form-control"
												style={{ height: "80px" }}
											/>
										</div>
									</div>
								</div>
							</div>
							<hr className="app-footer-divider" />
							<div id="residentialAddr">
								<h4 className="section-heading">Residential Address</h4>
								<input type="hidden" name="type" defaultValue="L" />
								<div id="localAddrDivHide">
									<input
										type="hidden"
										name="AIsBlockNoLabel"
										id="AIsBlockNoLabel"
										defaultValue="false"
									/>{" "}
									<input
										type="hidden"
										name="AIsSingpostAddress"
										defaultValue=""
									/>{" "}
									<input
										type="hidden"
										name="AIsPostalCodeRetrieved"
										defaultValue="N"
									/>
									<div className="form-group">
										<label className="col-md-5 control-label">
											Postal Code
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-3" id="APostalCodeDiv">
											<input
												type="text"
												name="APostalCode"
												id="APostalCode"
												placeholder="Postal Code"
												maxLength={6}
												autoComplete="off"
												className="form-control __safly_input_chrome __safly_input_ms"
											/>
										</div>
										<div className="col-md-1">
											<button
												type="button"
												className="btn button-primary"
												id="APostalCodeBtn"
												data-reveal-target="APostalCodeDetailDiv"
											>
												Retrieve Address
											</button>
										</div>
									</div>
									<div id="APostalCodeDetailDiv" hidden>
										<div className="form-group">
											<label className="col-md-5 control-label">
												Block / House No.
												<span className="text-mandatory">*</span>
											</label>
											<div className="col-md-3">
												<input
													type="text"
													name="ABlkHouseNo"
													id="ABlkHouseNo"
													placeholder="Block / House No."
													maxLength={10}
													autoComplete="off"
													className="form-control __safly_input_chrome __safly_input_ms"
												/>
											</div>
										</div>
										<div className="form-group">
											<label className="col-md-5 control-label">
												Street Name
												<span className="text-mandatory">*</span>
											</label>
											<div className="col-md-6">
												<input
													type="text"
													name="AStreetName"
													id="AStreetName"
													placeholder="Street Name"
													maxLength={32}
													autoComplete="off"
													className="form-control __safly_input_chrome __safly_input_ms"
												/>
											</div>
										</div>
										<div className="form-group">
											<label className="col-md-5 control-label">
												Floor / Unit
											</label>
											<div className="col-md-3">
												<input
													type="text"
													name="AFloor"
													id="AFloor"
													placeholder="Floor No."
													maxLength={3}
													autoComplete="off"
													className="form-control __safly_input_chrome __safly_input_ms"
												/>
											</div>
											<div className="col-lg-12 form-control-static">
												<span>-</span>
											</div>
											<div className="col-md-3">
												<input
													type="text"
													name="AUnit"
													id="AUnit"
													placeholder="Unit No."
													maxLength={5}
													autoComplete="off"
													className="form-control __safly_input_chrome __safly_input_ms"
												/>
											</div>
										</div>
										<div className="form-group">
											<label className="col-md-5 control-label">
												Building Name
											</label>
											<div className="col-md-6">
												<input
													type="text"
													name="ABuilding"
													id="ABuilding"
													placeholder="Building Name"
													maxLength={65}
													autoComplete="off"
													className="form-control __safly_input_chrome __safly_input_ms"
												/>
											</div>
										</div>
									</div>
									<div className="form-group">
										<label className="col-md-5 control-label">
											Is P's address the same as the Applicant's address?
											<span className="text-mandatory">*</span>
										</label>
										<div className="col-md-7">
											<div className="radio-inline">
												<label>
													<div className="radio" id="uniform-isAddSameY">
														<span>
															<input
																type="radio"
																name="isAddSame"
																id="isAddSameY"
																value="Y"
															/>
														</span>
													</div>
													Yes
												</label>
											</div>{" "}
											<div className="radio-inline">
												<label>
													<div className="radio" id="uniform-isAddSameN">
														<span>
															<input
																type="radio"
																name="isAddSame"
																id="isAddSameN"
																value="N"
															/>
														</span>
													</div>
													No
												</label>
											</div>
										</div>
									</div>
								</div>
							</div>
							<hr className="app-footer-divider" />
							<div id="appContactDetails">
								<h4 className="section-heading">Contact Details</h4>
								<div className="form-group">
									<label className="col-md-5 control-label">
										&nbsp;
										<span
											className="new-tooltip"
											title="As orders will be sent to this email address, please re-enter the email address to confirm that the correct email address has been provided."
										>
											Email Address
										</span>
										&nbsp;
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-6">
										<input
											type="text"
											autoComplete="OFF"
											name="email"
											id="email"
											placeholder="Email Address"
											maxLength={320}
											className="form-control __safly_input_chrome __safly_input_ms"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Re-enter Email Address
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-6">
										<input
											type="text"
											autoComplete="OFF"
											name="applicantReEmail"
											placeholder="Email Address"
											id="applicantReEmail"
											maxLength={320}
											className="form-control __safly_input_chrome __safly_input_ms"
										/>
									</div>
								</div>
								<div className="form-group">
									<label className="col-md-5 control-label">
										Mobile Number
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-6">
										<input
											type="text"
											autoComplete="OFF"
											name="contact"
											placeholder="Mobile Number"
											id="contact"
											className="integer form-control __safly_input_chrome __safly_input_ms"
											maxLength={8}
										/>
									</div>
								</div>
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
								data-next="page3.html"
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
								data-next="page5.html"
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
