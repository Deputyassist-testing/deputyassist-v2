// Generated once from the mock iFAMS site (deputyship-mock-site/page7.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page7Markup() {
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
					<div className="wizard-step wizard-step--active">
						<span className="wizard-step__circle">5</span>{" "}
						<span className="wizard-step__label">
							Supporting
							<br />
							Documents (Active)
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
						defaultValue="7"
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
					<p>
						You will need to provide the necessary background information to
						show why this application is necessary, i.e. why you need to be
						authorised to consent to medical and dental treatment for P. You
						will also need to file the following documents: (a) documents to
						prove that you are related to P (e.g. birth certificate, marriage
						certificate, adoption order), and (b) documents from P's doctor
						and/or dentist (if available).
					</p>
					<p>
						Please also provide the following documents to support your
						application:
					</p>
					<ol id="requiredDocsList" />
					<p>Please combine all your supporting documents into 1 file.</p>
					<div className="table-responsive">
						<table className="table table-bordered table-striped table-hover">
							<thead>
								<tr>
									<th>S/N</th>
									<th>File Type</th>
									<th>File</th>
									<th>Action</th>
								</tr>
							</thead>
							<tbody id="docTb">
								<tr id="nodocTr">
									<td colSpan={4}>No records found.</td>
								</tr>
							</tbody>
						</table>
					</div>
					<div className="text-right">
						<button type="button" className="btn btn-default" id="addDocBtn">
							+ Add a document
						</button>
					</div>
					<div
						className="draft-modal-backdrop"
						id="fileUploadMdlBackdrop"
						hidden
					>
						<div className="draft-modal person-modal">
							<button
								type="button"
								className="close draft-modal__close"
								aria-label="Close"
								data-mdl-close=""
							>
								&times;
							</button>
							<h4 className="modal-title">File Upload</h4>
							<div className="alert alert-info" role="alert">
								<b>Instructions:</b>
								<br />
								Please note that only PDF documents are allowed.
							</div>
							<div className="form-horizontal">
								<div className="form-group">
									<label className="col-md-5 control-label">
										Type
										<span className="text-mandatory">*</span>
									</label>
									<div className="col-md-6">
										<select className="form-control" id="fuFileType">
											<option value="">Please select</option>
											<option value="UD">Uploaded Document</option>
										</select>{" "}
										<input
											type="text"
											id="fuFileTypeOthers"
											placeholder="Please type the document name"
											maxLength={100}
											className="form-control"
											hidden
											style={{ marginTop: ".5rem" }}
										/>
									</div>
								</div>
								<div className="fu-uploader" id="fuUploader">
									<div className="fu-uploader__header">
										<div className="fu-uploader__title">Select files</div>
										<div className="fu-uploader__subtitle">
											Add files to the upload queue and click the start button.
										</div>
									</div>
									<div className="fu-uploader__listheader">
										<span>Filename</span>
										<span>Size</span>
										<span>Status</span>
									</div>
									<ul className="fu-uploader__filelist" id="fuFileList">
										<li className="fu-uploader__empty">Drag files here.</li>
									</ul>
									<div className="fu-uploader__footer">
										<span id="fuUploadStatus" />{" "}
										<span id="fuTotalSize">0 b</span>{" "}
										<span id="fuTotalPercent">0%</span>
									</div>
								</div>
								<input
									type="file"
									id="fuFileInput"
									accept=".pdf"
									multiple
									hidden
								/>
								<div className="alert alert-warning" role="alert">
									Please combine all files into a single document and keep the
									final upload under 20MB. If the documents serve different
									purposes or formats, you may submit them as separate files,
									each no larger than 20MB.
								</div>
								<div id="fileNameErrorDv" />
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
									id="fuFileSveBtn"
									disabled
								>
									Save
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
								data-next="page6.html"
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
								data-next="page8.html"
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
