// Generated once from the mock iFAMS site (deputyship-mock-site/page2.html) and kept as the source of truth.
// Markup, classes and ids are unchanged on purpose: do not restyle.
export function Page2Markup() {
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
				<hr className="app-title__divider" />
				<form id="mainForm" method="post" noValidate>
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
						defaultValue="1"
					/>{" "}
					<input
						type="hidden"
						name="targetStage"
						id="targetStage"
						defaultValue="2"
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
						defaultValue=""
					/>
					<div className="instructions-box">
						<h4>Instructions</h4>
						<p>
							This form will take approximately <strong>20 minutes</strong> to
							complete.
						</p>
						<p>
							Please ensure that you have a valid email address for changes to
							be sent.
						</p>
						<p>
							Please note that if the application is not in order, it is liable
							to be rejected or dismissed.
						</p>
						<p>
							Please also note that, depending on the nature of the application
							filed, further documents will be required. These will be set out
							in the relevant section(s).
						</p>
						<p>
							In subsequent sections of the Application, the Patient may be
							referred to as "P".
						</p>
					</div>
					<div className="row app-actions">
						<div className="col-sm-4 text-left">
							<a href="#" className="app-actions__cancel" data-cancel-exit="">
								&lt; Cancel &amp; Exit
							</a>
						</div>
						<div className="col-sm-4 text-center app-actions__group">
							<button
								type="button"
								className="btn button-primary"
								data-next="page3.html"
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
