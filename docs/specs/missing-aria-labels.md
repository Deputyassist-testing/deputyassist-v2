# Missing/placeholder ARIA labels

Accessible-name strings introduced without a confirmed Figma source. Each entry
must be reconciled against the real Figma file for its flow before shipping,
and removed from this list once confirmed.

## `SgdsDrawer` — `ariaLabel="Example details"`

- **Location:** `apps/web/src/app/example/example-page-content.tsx`, on the
  `SgdsDrawer` element (marked `// PLACEHOLDER — confirm against Figma` at the
  point of use).
- **Status:** placeholder. No Figma file exists yet for this example flow.
- **Action required:** once a real Figma file/screen backs the `/example`
  route's drawer, confirm (or replace) this accessible label against that
  source, then remove this entry.

## `StopHerePanel` — "Make an LPA" button destination

- **Location:** `apps/web/src/components/check-if-it-fits/stop-here-panel.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use), used
  on all 3 S06e-v2 steps (`may-not-need-deputy/step-1`, `step-2`, `step-3`).
- **Status:** placeholder. The Figma prototype's "Make an LPA" button (node
  `3512:58920`) has no wired link/destination in the file — only the sibling
  "Visit the OPG website" link text is visible, with no URL annotation found
  in the design.
- **Action required:** confirm the intended destination (likely the Office of
  the Public Guardian's LPA application page) against the designer/Figma file,
  then wire the button's `onClick`/`href` and remove this entry.

## "Visit the OPG website" link destination (`may-not-need-deputy/step-2`)

- **Location:** `apps/web/src/app/check-if-it-fits/medical-report-guide/may-not-need-deputy/step-2/may-not-need-deputy-step-2-page-content.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. The Figma file has no URL annotation on this link
  either — used `https://www.msf.gov.sg/opg` as a reasonable guess at
  Singapore's Office of the Public Guardian page, but this is unverified.
- **Action required:** confirm the real OPG URL against the designer, then
  update the `href` and remove this entry.

## "See an example of Form 61" link destination (S06f upload page)

- **Location:** `apps/web/src/app/check-if-it-fits/medical-report-guide/upload/upload-page-content.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder `href="#"`. The Figma node (`3512:58776`) has no URL
  annotation for this link.
- **Action required:** confirm the real destination (likely an example Form 61
  PDF/image) against the designer, then update the `href` and remove this
  entry.

## "Add report" destination after upload (S06f)

- **Location:** `apps/web/src/app/check-if-it-fits/medical-report-guide/upload/upload-page-content.tsx`,
  `handleAddReport` (marked `// PLACEHOLDER — confirm against Figma` at the
  point of use).
- **Status:** placeholder, now stale. The Figma file's own annotation on node
  `3512:60229` says "To confirm: where 'Add report' leads" — the prototype
  points to the "Family consent · S07a to S07c" section. That section is now
  **built** (`/check-if-it-fits/relevant-persons/overview` and
  `/check-if-it-fits/relevant-persons/check-and-confirm`), so the earlier
  "out of scope for this build queue" note no longer holds. The redirect here
  still routes back to `/check-if-it-fits/medical-report-guide/plan` — it has
  **not** been repointed to the new Relevant persons flow, since redirect
  destination is a UX decision for the designer to confirm, not something to
  change unilaterally.
- **Action required:** confirm with the designer whether `handleAddReport`
  should now route to `/check-if-it-fits/relevant-persons/overview` instead of
  back to the plan page, then update the redirect and remove this entry.

## "Other family involved in their care" add-person form (Relevant persons section)

- **Location:** `apps/web/src/components/check-if-it-fits/relevant-person-other-family-form-card.tsx`
  (entire component marked `// PLACEHOLDER — confirm against Figma` at the
  point of use).
- **Status:** placeholder. No dedicated Figma screen exists for this optional
  group's add-person flow (the S07a overview only shows its empty "Add a
  person" button and hint text: "For example, an uncle, aunt, nephew or
  niece."). Built a reasonable placeholder form — full name, free-text
  relationship, optional email/mobile — with no consent tiles, since this
  group only "gets a notice" per the tag legend and never needs to give
  consent.
- **Action required:** once a Figma screen for this add-person flow exists,
  confirm the field set and copy against it, then remove this entry.

## "Add a child" relationship options (Relevant persons section)

- **Location:** `apps/web/src/components/check-if-it-fits/relevant-persons-field-options.tsx`,
  `CHILD_RELATIONSHIP_OPTIONS` (marked `// PLACEHOLDER — confirm against Figma`
  at the point of definition).
- **Status:** placeholder. No dedicated Figma screen exists for an "Add a
  child" flow (the S07a overview only shows Myinfo-sourced children, Rachel
  Tan and David Tan). Inferred the two options — "Son" and "Daughter" — from
  David Tan's edit-screen relationship value.
- **Action required:** once a Figma screen for the "Add a child" flow exists,
  confirm the relationship options and copy against it, then remove this
  entry.

## "Add a file" card title/chat message for documents other than the birth certificate (Documents section)

- **Location:** `apps/web/src/components/check-if-it-fits/document-field-options.ts`,
  `getAddFileCopy()` (marked `// PLACEHOLDER — confirm against Figma` at the
  point of definition).
- **Status:** placeholder. The Figma handoff (S09c, node `3163:17044` and its
  sibling states) only mocks up the full "Add a file" card for the birth
  certificate instance. The NRIC, other deputy's birth certificate, bank
  statement (×2 accounts) and CPF statement documents reuse the same card
  shape in code, with their title/chat message text following the same
  "Add <document>. A scan or photo is accepted." pattern by inference, not a
  confirmed per-document Figma screen.
- **Action required:** once Figma screens exist for the other 5 document
  instances of this card, confirm the exact copy per document, then remove
  this entry.

## "How to get it" link destination (Documents section)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/overview/documents-overview-page-content.tsx`,
  on the `SgdsLink` elements for the bank statement and CPF statement rows
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. The Figma file (S09a, node `3169:18175`) shows a
  "How to get it" link next to these 2 rows but the designer's own
  annotation on the node notes this link has no destination drawn yet in the
  click-through.
- **Action required:** confirm the intended destination (likely a help
  article on getting a bank/CPF statement) against the designer/Figma file,
  then wire the link's `href` and remove this entry.

## Steps 3 and 4 ("Apply on iFAMS") screens

- **Location:** `apps/web/src/components/check-if-it-fits/apply-shell.tsx`,
  `apply-edit.tsx` and the pages under `apps/web/src/app/check-if-it-fits/apply/`.
  The "Start the application on iFAMS" button now goes to `/apply/start`.
- **Status:** these accessible names are not in Figma and were written by
  hand: the left rail icons ("My next step", "My plan", "My documents"), the
  help button ("Get help from a person"), the progress bar ("Fill in the form
  progress"), the step path ("Your 4 steps"), every "Edit …" button
  ("Edit <row name>"), the edit drawers ("Edit <field>") and the composer.
- **Action required:** confirm or replace the wording in Figma, then remove
  this entry.

## "See report status" click resolution (Documents · Ready screen)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/ready/ready-page-content.tsx`,
  `handleSeeReportStatus` (marked `// PLACEHOLDER — confirm against Figma` at
  the point of use).
- **Status:** placeholder. The Figma handoff's loading state
  (S09e-loading-checking) has no confirmed click-through target once it
  resolves — the only "after loading" screen in the file (S09f-2) shows the
  report already filed, reached via a time-skip rather than as a guaranteed
  outcome of this click. For this prototype, the click resolves by marking
  the medical report filed (`markReportFiled()`), so the demo can show the
  full S09f-2 "good news" state.
- **Action required:** confirm with the designer what should happen when the
  report is still *not* filed after checking (e.g. stay on this screen with
  a "still not filed" message) versus the current always-resolves-to-filed
  behaviour, then update `handleSeeReportStatus` and remove this entry.

## "What you have done" summary rows use representative, not live, copy (Documents · Ready screen)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/ready/ready-page-content.tsx`,
  the "Your answers", "Relevant persons" and "Orders you chose"
  `WhatYouHaveDoneRow`s (marked `// PLACEHOLDER — confirm against Figma` at
  the point of use).
- **Status:** placeholder. Figma's sample copy ("Tan Mei Hua cannot be
  reached", "3 orders", etc.) is reused verbatim as static text rather than
  derived live from each section's own state (Your details, Relevant
  persons, Orders), since computing a live "N orders" / "1 to follow up"
  summary here would reach into those sections' own Context/scope. Only the
  "Documents" and "Medical report" rows are wired to live state.
- **Action required:** once there's an agreed cross-section summary API (or
  it's confirmed that static copy is acceptable for this prototype), wire
  these 3 rows to live state and remove this entry.

## Medical report "filed" status copy (Documents · Medical report status screen)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/medical-report-status/medical-report-status-page-content.tsx`,
  the status row's filed-state description (marked
  `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. No dedicated S09d "filed" screen exists in the
  Figma handoff (only the "not filed yet" state is mocked up in full) — the
  copy "Filed by the doctor on 20 Oct 2026. Report number MR 123/2026
  (sample). Lasts 6 months." is inferred from the "Medical report" row text
  on the Ready screen (S09f).
- **Action required:** once a Figma "filed" state for S09d exists, confirm
  this copy against it, then remove this entry.

## "How to file it yourself" link destination (Documents · Medical report status screen)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/medical-report-status/medical-report-status-page-content.tsx`,
  on the "How to file it yourself" `SgdsLink` (marked
  `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. Routed this to the existing
  `/check-if-it-fits/medical-report-guide/file-it-yourself/step-1` route as
  the closest existing match by name, but no Figma annotation on this
  specific link confirms that destination.
- **Action required:** confirm the intended destination against the
  designer/Figma file, then remove this entry.

## "Which orders should I choose?" entry-link placement (Orders · Bank accounts screen)

- **Location:** `apps/web/src/app/check-if-it-fits/orders/choose/bank-accounts/bank-accounts-page-content.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. S08i ("Which should I pick?", node `3038:47842`)
  exists as its own screen and its "User message" bubble text ("Which orders
  should I choose?") is confirmed, but no Figma capture reviewed for this
  build shows where on the Bank-accounts order-picking screen this entry
  link is actually placed — it was added as a ghost button next to the
  selection summary line as a reasonable spot.
- **Action required:** confirm the real placement/trigger against the
  designer/Figma file, then move the link if needed and remove this entry.

## "Share a summary of my progress" button destination (Orders · Which should I pick screen)

- **Location:** `apps/web/src/app/check-if-it-fits/orders/help/help-page-content.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder. No destination for this action is defined
  anywhere in the Figma file reviewed for this build — the button currently
  stays on the same page rather than navigating anywhere.
- **Action required:** confirm the intended behaviour (likely a share/export
  summary feature) against the designer/Figma file, then wire it up and
  remove this entry.

## "Next: Home and property" button (Orders · Bank accounts screen)

- **Location:** `apps/web/src/app/check-if-it-fits/orders/choose/bank-accounts/bank-accounts-page-content.tsx`
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder, left disabled. "Home and property" is one of the
  7 other Money and property topics shown read-only (with order counts but
  no pickable orders) on `/check-if-it-fits/orders/choose` — no Figma
  screens for its own order-picking flow were available in this build.
- **Action required:** once a Home and property order-picking flow is
  built, enable this button and wire its route, then remove this entry.

## "See an example of Form 61" button reused on the Add medical report copy screen

- **Location:** `apps/web/src/app/check-if-it-fits/documents/add-medical-report-copy/add-medical-report-copy-page-content.tsx`,
  on the "See an example of Form 61" `SgdsButton` (ghost variant; marked
  `// PLACEHOLDER — confirm against Figma` was logged at the point of use —
  the live S09g Figma markup confirmed this control is actually a plain
  ghost `Button`, not an `SgdsLink`-wrapped anchor, so it opens the file via
  `window.open` rather than navigating).
- **Status:** placeholder. Reuses the same unconfirmed URL already logged
  above under "See an example of Form 61" link destination (S06f upload
  page) — this is a second usage of that same placeholder destination, on
  S09g/h, not a separate unconfirmed URL.
- **Action required:** once the real destination for that link is confirmed,
  update both usages (this one and the S06f upload page one) and remove both
  entries together.

## "My documents" inline link destination (Documents · Overview screen)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/overview/documents-overview-page-content.tsx`,
  on the "Your files are saved in **My documents**" Note box's inline link
  (marked `// PLACEHOLDER — confirm against Figma` at the point of use).
- **Status:** placeholder `href="#"`. The sidebar's own "My documents" nav
  item (`check-if-it-fits-shell.tsx`) is plain static text, not a routed
  link, in this prototype build — there is no `/check-if-it-fits/documents`
  file-listing route yet for this inline link (or the sidebar item) to point
  to.
- **Action required:** once a "My documents" file-listing screen/route is
  built, wire both this inline link and the sidebar nav item to it, then
  remove this entry.

## "Add file" button leading icon only on the first-add state (Documents · Overview/S09a/S09b screens)

- **Location:** `apps/web/src/app/check-if-it-fits/documents/overview/documents-overview-page-content.tsx`,
  the `DocumentRow` helper's ghost `SgdsButton`.
- **Status:** resolved, not a placeholder — logged here only as a note for
  future bulk edits. Confirmed against the live S09a/S09b Figma dumps: the
  "Add file" button (not-yet-added state) has a leading `plus` icon; the
  "Replace" button (already-added state) does not. Matches the pattern
  already used for group-level "+ Add a sibling"-style actions elsewhere in
  this codebase (see common-pitfalls-of-this-fe-implementation skill, #15).

## Preview screen (Apply step 4): Edit, Download PDF and orders toggle

- **Location:** `apps/web/src/app/check-if-it-fits/apply/preview/preview-page-content.tsx`
  and `apps/web/src/components/check-if-it-fits/preview-card.tsx`.
- **Status:** placeholders (marked `// PLACEHOLDER — confirm against Figma`).
  Figma gives no accessible names for: the six section **Edit** buttons
  (prototype uses "Edit application details", "Edit your details" and so on),
  **Download PDF** (uses its visible text), the bank-accounts group toggle
  (a button whose accessible name is its visible text plus `aria-expanded`),
  the combined documents file card, and the progress bar on step 4.
- **Action required:** confirm the wording, then remove this entry.

## Step 4 check, loading and submit placeholder screens

- **Location:** `apps/web/src/app/check-if-it-fits/apply/step-4/`,
  `opening-ifams/` and `submit/`.
- **Status:** the "What happens next" numbered list, the "Opening iFAMS with
  your answers" loading indicator, and the A6 placeholder have no accessible
  names in Figma. The prototype uses the visible text.
- **Action required:** confirm against Figma when A6 is designed.

## Step 4 submit (A6-v2) and submitted (A7-v2) with the iFAMS pane

- **Location:** `apps/web/src/components/check-if-it-fits/ifams-pane.tsx`,
  `apps/web/src/app/check-if-it-fits/apply/submit/submit-page-content.tsx`,
  `apps/web/src/app/check-if-it-fits/apply/submitted/submitted-page-content.tsx`.
- **Status:** placeholders (marked `// PLACEHOLDER — confirm against Figma`).
  Figma gives no accessible names for: the pane region ("iFAMS, the court’s
  system"), the two pane icon buttons ("Make iFAMS bigger" / "Make iFAMS
  smaller" and "Close iFAMS"), the iframe titles ("iFAMS: Summary and
  declaration", "iFAMS: Application submitted"), the declaration tick box
  (uses its visible text), the "Submit my application", "Open iFAMS" and
  "Download a copy (PDF)" buttons (visible text), and the progress bar.
- **Action required:** confirm the wording, then remove this entry.

## Composer paperclip — `ariaLabel="Attach a file"`

- **Location:** `apps/web/src/components/check-if-it-fits/check-if-it-fits-shell.tsx`
  (`composerAttach`), shown on the Get the medical report screens.
- **Status:** placeholder. Figma's "DA/Composer compact" (Attach on) has no
  accessible name for the button.
- **Action required:** confirm the label against Figma, then remove this entry.

## S04-1 "Others" text box — label "How are you related to them?"

- **Location:** `apps/web/src/components/check-if-it-fits/relationship-reveals.tsx`
  (`buildRelationshipOptions`, the "others" follow-up).
- **Status:** placeholder. Figma shows the "Others" tile but no field or label
  after it.
- **Action required:** confirm the label against Figma, then remove this entry.

## Left nav — step names for screen readers

- **Location:** `apps/web/src/components/check-if-it-fits/left-nav.tsx`
  (`PathStep` and `CollapsedRail`).
- **Status:** placeholders (marked `// PLACEHOLDER — confirm against Figma`).
  The number circles are hidden from screen readers, so each step gets hidden
  text instead: "Step 3: Fill in the form" in the expanded panel (plus ",
  done" / ", not started" / ", current step" when no status line shows), and
  "Step 3, Fill in the form, current step" on each number in the collapsed
  rail. The lists are named "Get ready steps", "Apply on iFAMS steps" and
  "Your 4 steps". Figma's DA/Left nav components (4412:901) give no wording.
- **Action required:** confirm the wording, then remove this entry.

## Relevant persons rows (S07a)

- **Where:** `components/check-if-it-fits/relevant-person-row.tsx`
- **What:** Edit button is named "Edit details for {full name}". Figma only
  shows the visible word "Edit".
- **Action required:** confirm the wording, then remove this entry.

## Part 5 order answer cards (A3d-v4)

- **Where:** `app/check-if-it-fits/apply/part-5-questions/part-5-questions-page-content.tsx`
- **What:** Each card's Edit button is named "Edit your answer. {question}".
  Figma only shows the visible word "Edit".
- **Action required:** confirm the wording, then remove this entry.

## Ask DeputyAssist window, Option B2 (UT build, 18 Dec)

- **Where:** `components/b2/b2-chat.tsx`
- **What:** Close button is named "Close Ask DeputyAssist"; the round Send
  button is named "Send"; the input's hidden label is "Ask a question".
  Figma shows only the cross and arrow icons.
- **Action required:** confirm the wording, then remove this entry.
