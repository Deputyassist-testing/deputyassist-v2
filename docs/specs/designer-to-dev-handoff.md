# What the designer still needs to give the dev

The prototype makes some guesses where Figma is silent or where the real rule
lives outside the design. A developer porting this into the real product
cannot guess these. Each item below is something **the designer has to supply
(or confirm)**. Remove an item (or tick it and add the answer) once it is
settled.

Claude: when you finish a piece of work, check whether you added anything to
this list, and remind the designer that this file exists. Also add any new
"the dev needs a rule or content from the designer" item you come across.
Placeholders that only affect accessible names go in
`missing-aria-labels.md` instead.

## Rules and logic

- [ ] **Answer → suggested orders table.** Figma now has the full table (26 Nov:
  handoff panel "Handoff · S04-3 · Options and suggested orders", node
  4306:36100): each of the 11 S04-3 options has a key (`bank_bills`,
  `cpf_gov`, `care`, `home`, `insurance`, `shares_car`, `debts`, `work`,
  `overseas`, `court`, `other`) that links to order groups and suggested
  orders. The keys are saved with the answers (`Task` in
  `lib/check-if-it-fits/check-if-it-fits-state.tsx`). On
  `/check-if-it-fits/orders/choose` (S08b v4) the suggested sets are now
  built for all 11 keys: topic rows with suggested orders show a cyan
  "Suggested" badge, and those orders sit at the top of their group inside
  the topic. Judiciary still to confirm the sets.
- [ ] **Relevant persons prefill from the applicant's Myinfo.** Myinfo only
  returns the applicant's own spouse and children
  ([Myinfo family catalog](https://docs.developer.singpass.gov.sg/docs/data-catalog-myinfo/catalog/family)).
  What we built, by "who is the patient to the applicant":
  - Applying for a parent → only the applicant, under "Their children", tagged "This is you".
  - Applying for a spouse → "Their spouse – This is you", plus the applicant's children from Myinfo.
  - Applying for a child → only the applicant, as their parent.
  - Applying for a brother or sister → only the applicant, as their sibling.
  - Other relative / other → nothing prefilled.

  The designer must confirm or correct these, and answer the open points:
  - Parent case: is the applicant "Mother" or "Father"? Real data would use
    the sex on Myinfo; the prototype mock is female so it shows "Mother".
  - Parent case: should the applicant's other children (the patient's other
    children) or the applicant's spouse be prefilled? Today they are not,
    because they are not the patient's relatives from Myinfo's point of view.
  - If the user has not answered the relationship question, the prototype
    behaves like "I am their child". What should happen in the real flow?
  - If Myinfo returns no spouse or no children, or the call fails: what does
    the user see? (Today: "Not added yet" / "No children added yet".)
  Code: `myinfoPrefill()` in
  `apps/web/src/lib/check-if-it-fits/relevant-persons-state.tsx` (has unit
  tests).
- [ ] **"See report status" outcome.** In Figma the loading state has no
  result. The prototype resolves it by marking the report as filed. The dev
  needs the real rule (how and when the report becomes "filed").
- [ ] **Where "Add report" leads** after uploading the medical report
  (Figma note on node 3512:60229: "To confirm: where 'Add report' leads").
  The prototype goes back to My plan.
- [ ] **What "Start the application on iFAMS" does** (Figma says "Not linked
  in the click-through").
- [ ] **Live summaries on the "Ready to fill in the form" screen.** The three
  rows (Your answers, Relevant persons, Orders you chose) use Figma's sample
  copy ("Tan Mei Hua cannot be reached", "3 orders"). The dev needs the rule
  for what each summary line says from real data.

## Content and screens that do not exist yet

- [ ] **Order topic pages.** Only "Bank accounts" has real orders to tick.
  Every other topic (Home and property, CPF, Insurance and trust, Credit
  card/shares/car, Debts, Government benefits and agencies, Tax and work, and
  the Care and daily life / Court cases tabs) opens a read-only placeholder
  page. Needed per topic: the full list of orders, each order's description and
  court wording. Counts in Figma versus the orders we know about:
  Home and property 6 vs 5, CPF 2 vs 1, Insurance and trust 9 vs 8.
  Code: `apps/web/src/lib/check-if-it-fits/orders-topics.ts`.
- [x] **Court wording for every order.** Done 30 Nov — see "Court wording side
  panels, all 39 orders (30 Nov)" below.
- [ ] **Description for "Take money out of an existing account"** (stayed
  collapsed in every Figma capture; only the title is confirmed).
- [ ] **"Which should I pick?" (S08i) entry point** on the bank accounts page.
  Placed next to the selection summary as a guess.
- [ ] **Sidebar for steps 3 and 4.** Labels "What happens now" and "Preview and
  submit" are placeholders, and the expanded sidebar for steps 3–4 has no
  design.
- [ ] **"Add a child" / other-family / "Add a file" screens.** No dedicated
  Figma screens. Relationship options (Son, Daughter…) and the add-file copy
  were inferred from nearby screens.
- [ ] **Medical report "filed" state (S09d).** Only the "with the doctor" state
  is designed. The "filed" description ("Filed by the doctor on 20 Oct 2026.
  Report number MR 123/2026 … Lasts 6 months.") is inferred.
- [ ] **Preview orders page** still uses the old dropdown groups. If it should
  match the new "each topic opens its own page" pattern, say so.

## Links with no destination in Figma

- [ ] Office of the Public Guardian link (may-not-need-deputy, step 2). The
  prototype uses `https://www.msf.gov.sg/opg`.
- [ ] Form 61 link on the upload page (node 3512:58776). The prototype points
  at a judiciary.gov.sg Word file.
- [ ] Orders help page action, "Make an LPA" button, documents overview link,
  and "Next: Home and property" (disabled). See `missing-aria-labels.md` and
  the `PLACEHOLDER` comments in the code (`grep -rn PLACEHOLDER apps/web/src`).
- [x] **Left panel "My plan" and "My documents" (repo QA #10, 26 Nov).**
  Resolved 27 Nov: each now has its own page (see "Left menu pages" below).
  The links in `components/check-if-it-fits/sidebar-nav.tsx` point to
  `/check-if-it-fits/my-plan` and `/check-if-it-fits/my-documents`.

## Left menu pages: My plan and My documents (27 Nov)

Figma section 4101:32527, handoff panel 4457:2. Routes
`/check-if-it-fits/my-plan` and `/check-if-it-fits/my-documents`. Each has 4
states. Open any state with `?state=` (my-plan: `step-1`, `step-2`, `step-3`,
`submitted`; my-documents: `none`, `some`, `ready`, `submitted`). Without it,
the page picks the state from where the user is (report filed, files added).

- [ ] **Submitted state is demo-only.** The prototype has no "submitted" flag,
  so the Submitted pages open only with `?state=submitted`. The dev needs the
  real submitted status, date and time (sample: 21 October 2026, 2:41pm).
- [ ] **"Continue" and "Start".** The big button reads "Continue in My next step" (27 Nov, there is no chat button). They go to My next step, the chat for that step (step 1 to the
  first question, step 2 to the Prepare 4 things chat, step 3 to Start my
  application). Handoff asks: does "Continue" go to the chat message for that
  task? Confirm.
- [ ] **"Add file" on both pages** opens the documents overview (S09c). On the
  Submitted pages, confirm if the user can add a file and if it reaches the
  court (a copy added in DeputyAssist is not filed with the court).
- [ ] **"View"** on an added file goes to the documents overview. The View file
  screen is not drawn.
- [ ] **"See status"** on the medical report goes to S09d, or S09f when filed.
- [ ] **"Download your submitted iFAMS form (PDF)"** does nothing yet. There is
  no PDF in the prototype.
- [ ] **Sample data.** David Tan, Dr Lim, MR 123/2026, added dates (18 and 19
  October 2026) and "Saved 2:14pm" are the Figma sample, not real values.
- [ ] **Step 2 plan row** reads "2 of 4 documents added" as drawn. It is not
  yet counted from the real documents.
- [ ] **Relevant person name** with 2 or more people, and "6 parts" on step 3
  (A3f Part 6 is still a draft). Open in Figma.
- [ ] Not drawn, so not built: step 4 in progress, after consent, after the
  court's decision, 2 deputies, loading and error states.

## Steps 3 and 4 (Apply on iFAMS), batch 1: guide, parts 1 to 5

Things the prototype guessed. Each one is also marked `PLACEHOLDER` in the code.

- [ ] **REVISIT: iFAMS answer limit.** Figma shows a "too long" state but not the
  number. The prototype uses 500 characters per Part 5 answer
  (`ANSWER_CHARACTER_LIMIT` in `apply-logic.ts`). Dev needs the real iFAMS limit.
- [ ] **Part 5 question wording and which orders ask which question.** Only
  four questions are designed. Mapping used: "Why does the person need a
  deputy?" always; bills and costs for "Open a new bank account"; money into
  the new account for "Put money into a new account"; "close or take out" for
  the close, one-off and monthly withdrawal and fixed deposit orders. The
  automatic-payment (GIRO) question was invented. The MINDS template and the
  court's reviewer should confirm the wording.
- [ ] **Part 5 when no orders are picked.** The prototype falls back to three
  sample orders so the screen is never empty.
- [ ] **Spelling and grammar check.** Rule-based mock that only fixes the
  Figma example sentence and a few common mistakes. The real product needs a
  language service.
- [ ] **"Are you already a deputy for someone else, or a donee?"** hint and
  placeholder copy inferred. Default is "No", as drawn.
- [ ] **Mock values.** Applicant NRIC S1234123A, date of birth, mobile
  9123 4567, address and the person's NRIC S4123456B and date of birth
  2 August 1951 come from the Figma samples. Steps 1 and 2 never ask for them.
- [ ] **Edit buttons.** Only the person's NRIC drawer is designed. Part 1
  shows no Edit on that row, but the prototype adds one so the drawer can be
  reached. The other drawers (how many applying, court order, salutation,
  name, date of birth, nationality, address, care home, contact details) reuse
  the same pattern with inferred titles and hints. Part 4 Edit goes to the
  relevant persons overview because no drawer is designed.
- [ ] **Progress bar.** Figma draws the "Part N of 6" bar full on every
  screen. The prototype fills it by part (1/6, 2/6 …).
- [ ] **Left sidebar.** No expanded sidebar is designed for steps 3 and 4, so
  the rail cannot be expanded.
- [ ] **Loading timings.** The 2 second wait after "Start my application" and
  the 5 second "this is taking longer" line were invented.
- [ ] **Monthly withdrawal.** Mapped to the "close or take out" question.
- [ ] **Part 5 documents.** "Preview the combined file" shows a placeholder
  message.

## Steps 3 and 4 (Apply on iFAMS), batch 2: check your application, preview, iFAMS pages

Things the prototype guessed or simplified. Each is also marked `PLACEHOLDER`
in the code where it is invented text or a value.

### To revisit

- [ ] **REVISIT: iFAMS answer limit.** The 500-character limit on each Part 5
  answer is kept for now. Figma also says "to confirm with Austin". Change
  `ANSWER_CHARACTER_LIMIT` in `apply-logic.ts` once the real iFAMS limit is known.
- [x] **Medical report "Edit" (preview section 6).** Now opens Part 6 (A3f), see
  "Fill in and submit, 24 to 27 Nov" below.
- [ ] **Part 4 "Edit".** Goes to Part 4 with a "return to preview" marker, not to
  the step 2 relevant persons overview.
- [ ] **Step 4 progress bar and rail.** The bar is full on step 4 as drawn. The
  rail circle positions on the step 4 Figma frames sit slightly higher than on
  the step 3 frames; the prototype keeps one rail layout for both.

### Sample values on the check and preview screens

- [ ] **Medical report.** Reference MR 123/2026, filed 20 Oct 2026 by
  Dr Lim Wei Ming are Figma samples (`SAMPLE_MEDICAL_REPORT`). The screens always
  say "filed with the court". "Valid until" is 6 months after the filed date
  (20 Apr 2027) and the iFAMS pages show "submitted by the doctor".
- [ ] **Relationship** on the preview defaults to "Child" when step 1 was skipped.
- [ ] **Combined documents file.** All added documents are shown as one PDF
  (3.2 MB is the Figma sample size). The file name is plain text, not a link.
- [ ] **Alert colour.** The step 4 alert is the pale yellow warning from Figma,
  built as a styled box because the SGDS alert has no such fill.
- [ ] **Loading text and timing.** "Opening iFAMS with your answers" and the
  2 second wait are invented. The next screen is A6-v2 (see batch 3 below).

### The ported iFAMS pages (`/ifams/...`)

The mock site's pages 2 to 8 are ported with the mock's own markup, classes and
styling (a local Bootstrap 3 copy, isolated from the SGDS app). The mock's
JavaScript is re-written in TypeScript. The Singpass sign-in page, the Myinfo
page and the "resume draft" popup are left out.

- [ ] **Prefill.** Answers from DeputyAssist are written to sessionStorage
  (`ifams-form-data`, see `lib/ifams/ifams-form-data.ts`) and the pages fill
  from it. Guesses: "Mdm" becomes MRS; the applicant's sex follows the
  salutation (to choose Son or Daughter); "Take out a monthly amount" has no
  matching order on the mock iFAMS form, so nothing is ticked; only the first
  account of "close and move the money" is filled in; birth years missing from
  the mock's year list are added.
- [ ] **Who maps DeputyAssist orders to iFAMS order boxes (front end or back
  end).** In the prototype the front end does it, from one table
  (`POWER_BY_ORDER` in `lib/ifams/ifams-form-data.ts`), when it writes the stored
  form copy. In the real product the back end should own that table, because it
  builds the final copy and runs the Playwright fill with the same ids. Dev needs
  from the designer: the full order list with the real iFAMS box for each (only
  "Bank accounts" is mapped today) and an answer for orders with no box.
  Orders are held in memory only, so a page reload clears them. When nothing is
  picked, Part 5, the preview and the iFAMS pane all fall back to the same three
  demo bank orders.
- [x] **Page 8 (submit)** now has the Declaration (see batch 3 below). The mock
  had no declaration or "Application submitted" page, so both were written from
  the Figma text and the iFAMS manual. Invented, to check against the real iFAMS.
- [x] **Iframe or inline.** Decided (Nov 2026): the chat's right pane is a
  same-origin iframe of the ported `/ifams/...` pages (`?embedded=1`).

### PDF download

- [ ] **How it works.** "Download PDF" asks `/api/ifams-pdf` to open the ported
  iFAMS pages (all pages in order, prefilled) in a headless Chromium (Playwright)
  and print them to PDF. Each page carries "Draft, not yet sent".
- [ ] **Limits.** It needs a Chromium on the server, so it does not work on
  serverless hosting. If Playwright's own Chromium is missing, set
  `IFAMS_PDF_CHROMIUM_PATH` to a Chromium or headless shell. If it cannot start,
  the page falls back to the browser's print window ("Save as PDF"), which is
  plainer.
- [ ] **Real product.** The real iFAMS would produce this PDF itself; this route
  exists only so the prototype can show it.

- [ ] **Medical report Edit on the preview (A5).** The designer will design this
  later (no Part 6 frame yet). For now the Edit button on "6. Medical report"
  does nothing. Code: `apply/preview/preview-page-content.tsx`.

### The form copy, the iFAMS mock and the real submission

How it is meant to work (designer, Nov 2026): the iFAMS pages in this prototype
are a **stand-in for the court's real iFAMS**. The copy of the form stored in
DeputyAssist (including edits made on the mock iFAMS pages) is the final copy.
It is sent to the back end, which opens a headless Chromium and fills in the
real iFAMS with Playwright. The same copy is used for the PDF download.

- [x] **Answered (Nov 2026): which copy wins when the same answer is edited in
  two places?** The iFAMS copy is the master. Before iFAMS has opened, the
  chat answers seed the copy. Once iFAMS has opened, a later edit in the chat
  overwrites **only** the one matching iFAMS field; everything else the user
  changed on iFAMS stays. How it is built: `lib/ifams/ifams-form-copy.ts` keeps
  three things in session storage: what the chat knows (`ifams-form-data`), what
  the iFAMS pages hold (`ifams-draft`) and what iFAMS looked like right after it
  was last filled from the chat (`ifams-baseline`). A field is overwritten by
  the chat only if the chat's answer changed since that baseline. The preview
  (A5), the PDF and the iFAMS pane all read the merged copy. Dev: in the real
  product keep one server record per application with the same three layers (or
  a per-field "last edited in chat / in iFAMS" stamp).
- [x] **Answered (Nov 2026): who presses Submit on the real iFAMS?** Option (b):
  the back end fills everything and submits **for** the user, after the user
  confirms the declaration in the chat. The user never presses Submit on iFAMS.
  The Submit button inside the pane is hidden (`?embedded=1`), and the pane's two
  declaration tick boxes follow the chat confirmation. Dev: the Playwright run
  must tick both declaration boxes (`declarationConfirm1`, `declarationConfirm2`)
  on iFAMS page 8 and select Submit only when the user's confirmation is
  recorded. Keep that confirmation (and when it was given) with the application.
- [ ] **Dev: keep the mock's field names identical to the real iFAMS.** The
  Playwright script will find fields by their ids and names. The ported pages
  keep the mock's ids and names, so the mock is the contract. Any change to the
  mock form must be checked against the real iFAMS.
- [ ] **Dev: where the master copy lives.** Prototype: browser session storage
  (`ifams-form-data`). Real product: a saved record on the server, loaded by id,
  for the chat, the iFAMS pane, the PDF and the Playwright run.

## Steps 3 and 4 (Apply on iFAMS), batch 3: submit and submitted

Routes: `/check-if-it-fits/apply/submit` (Figma A6-v2, A6-v2b, loading) and
`/check-if-it-fits/apply/submitted` (A7-v2). Marked `PLACEHOLDER` in the code.

### Invented or guessed (check these)

- [ ] **Declaration on iFAMS page 8.** The mock site had no declaration. The
  layout, the two tick boxes (`declarationConfirm1`, `declarationConfirm2`), the
  "past applications" radios (`pastApplicationsNone` / `pastApplicationsSome`,
  case numbers `pastApplicationCaseNos`) and the sections 1 to 3 text come from
  the Figma A6-v2 frame and the iFAMS manual, slide 24. Check the wording and
  ids against the real iFAMS.
- [ ] **"Application submitted" page** (`/ifams/submitted`) is built in the mock's
  styling from the Figma A6-v2 loading frame. Not a copy of the real page.
- [ ] **Application number.** Shown as "To come from iFAMS". Real number comes
  from the iFAMS acknowledgement. Dev: capture it after the Playwright submit.
- [ ] **Confirmation tick box wording** in the chat ("I have read the declaration.
  I confirm everything in it is true.") is placeholder legal wording. Needs
  sign-off from whoever owns the declaration wording.
- [ ] **Proceed button** on iFAMS page 8 does nothing (it is the last page).
- [ ] **Part 5 "information" box.** On iFAMS the five Part 5 answers are one text
  box. If the user changes any answer in the chat after iFAMS opened, the whole
  box is overwritten with the chat's answers, not just the one answer.
- [ ] **A7 consent step** is built from the relevant persons who can give consent
  and have an email or mobile number; "late documents" are the Part 5 documents
  not added. Rules in `lib/check-if-it-fits/submitted-logic.ts` (tested).
- [ ] **Times** in the header ("Saved 2:39pm", "Submitted 2:41pm") are samples on
  the submit screen; on the submitted screen the time is when the user pressed
  Submit.
- [ ] **Loading wait** (2 seconds) stands in for the back end filling in and
  submitting the real iFAMS.

### Designer to update Figma

The prototype follows decision D (the back end submits after the user confirms in
the chat). These Figma strings no longer match the code. Update Figma so the two
stay in sync (old → new):

- A6-v2 chat: "Your form is ready on iFAMS, on the right. We filled it in with
  your answers. The last step is yours: submit it on iFAMS." → "Your form is
  ready on iFAMS, on the right. We filled it in with your answers. Check it, then
  confirm the declaration here. We submit it for you."
- A6-v2 step 2: "Read the declaration and tick the box." / "You will find it under
  Declaration." → "Read the declaration and tick the box below." / "The declaration
  is in plain words here. The full wording is on iFAMS, under Declaration."
- A6-v2 step 3: "Select Submit." / "This sends your application to the court." →
  "Select Submit my application." / "We send your application to the court for
  you."
- A6-v2 plain-words alert, last line: "Read the full wording on iFAMS before you
  tick." → "The full wording is on iFAMS, under Declaration."
- A6-v2 (new, not in Figma): the tick box "I have read the declaration. I confirm
  everything in it is true.", its error state (alert "Confirm the declaration to
  submit" / "Read the declaration, then tick the box. We cannot submit your
  application until you do." and the field text "Tick the box to confirm the
  declaration."), and the primary button "Submit my application" (never disabled).
- A6-v2 frame label: "Submit on iFAMS yourself (split screen)" → "Confirm and
  submit (split screen)".
- A6-v2b chat: "iFAMS is closed. Open it again to check your form and submit it.
  Your answers are still there." → "iFAMS is closed. Open it again to check your
  form. Your answers are still there. When you are ready, confirm the declaration
  here and we submit it for you." The v2b card now also has the tick box and
  Submit button, and "Open iFAMS" is an outline button, not primary.
- Loading frame: "Checking iFAMS" → "Sending your application to iFAMS".
- A7-v2 chat: "Well done. You submitted your application on iFAMS." → "Well done.
  We submitted your application on iFAMS for you."
- A7-v2 alert title: "You submitted your application" → "Your application is
  submitted"; body now starts "We submitted your application on iFAMS on …".
- A7-v2 frame label: "A7-v2 · Submitted on iFAMS by the user" → "A7-v2 ·
  Submitted on iFAMS for the user". Top bar has no "Save and exit" (matches).
- Step 4 check screen, third item: "Then submit it on iFAMS yourself." / "iFAMS
  opens with your answers. You tick the declaration and select Submit there." →
  "Then confirm and we submit it for you." / "iFAMS opens with your answers. You
  confirm the declaration here, and we submit it on iFAMS." Footer: "Nothing is
  sent to the court until you select Submit on iFAMS." → "Nothing is sent to the
  court until you confirm the declaration and select Submit."
- Start screen (A1), step 3 card: "You check it and submit it there." → "You
  check it, then confirm and we submit it for you." Same footer change as above.

## Before you start (S04-2, After-UT design, 25 Nov)

Built from Figma node 3989:61047 on "[Jes WIP] After UT report", plus its
states (error 4090:23732, term tooltip 3989:61672, get help 4091:29249).

### Invented or guessed (check these)

- [ ] **Flow order.** The Figma notes say S04-1 ("How are you related") comes
  first, from login, then S04-2, and "Yes → S04-3". The prototype still opens
  on `/before-you-start` and goes Yes → S04-1 → S04-3. Confirm which order is
  right before the dev ports it.
- [ ] **Back on S04-2 does nothing.** It depends on the flow order above.
- [ ] **"Get help from a person" is now the same on every screen** that uses
  the main shell (sidebar button and the Doctor's view link). It hides the
  question and progress bar and shows the H1 help reply; "Back to the question"
  brings the question back with answers kept. Not yet on the steps 3–4
  (iFAMS) shell.
- [ ] **Motion on this screen only for now:** typing dots, then the reply,
  then the progress bar and card fade in (ported from Lovable). Turned off for
  reduced motion. Other screens do not animate yet.
- [x] **Progress bar placement.** Now in the chat, under DeputyAssist's reply,
  on every screen that uses the main shell (25 Nov, see below).
- [x] **Tile style.** Bold label, control on the right, on all Check if it
  fits screens (25 Nov, see below).

### Designer to update Figma

- H1 help reply: the "Get help from a person" bubble is on the **left** in
  Figma. The prototype keeps it on the **right**, like every other "you said"
  bubble and the Lovable build. Update H1 if right is correct.
- Glossary terms: "discharged" is grey in Figma but LPA, orders and deputy are
  purple. The prototype makes all four purple (links and terms are purple per
  the colour rule). Update the "discharged" style in Figma if that is right.

## Check if it fits section matched to Figma (S04-1 to S05-v3, 25 Nov)

Source: "[Jes WIP] After UT report" page, section "Check if it fits · S04-1 to
S05-v3" (node 3989:61046).

What changed, for the dev:
- **Progress panel** sits in the chat between the reply and the card on every
  main-shell screen (Jes's rule: never pinned). On Q1–Q7 (and the "may not fit"
  screen) it is Figma's "Progress bar · 7 steps": 7 flat 4px segments, one per
  question. Other screens use a flat 4px bar in the same colours. Built in
  `components/check-if-it-fits/chat-progress.tsx` because SGDS's bar only
  steps in 25%.
- **Composer fade** (from the Lovable build): an 80px fade from clear to
  white above the input box, across the whole chat area.
- **Tiles** on S04-1 to S05: 24px padding, 16/20 semibold label left, control
  right, 10px apart. Error state: the bold red line with icon above the tiles
  (per-screen message from Figma), red #af4546 tile borders, focus moves to the
  message.
- **Copy** updated to Figma on Q1–Q7, S04-2E (5 rows), the "Why we ask" boxes
  and S05's "Who can apply" row. Glossary terms in titles are now 24px
  semibold.

### Invented or guessed (check these)

- [x] **"Which relative are you?" options.** Settled 25 Nov (Jes): use the 8
  options from Figma (Grandson, Granddaughter, Grandfather, Grandmother, Niece,
  Nephew, Aunt, Uncle). Each maps straight to its iFAMS relationship code
  (REL701/702/301/302 for the grand- ones), so the grandchild/grandparent
  answers no longer depend on the applicant's salutation.
- [ ] **Order counts on S04-9** still differ from Figma (Bank accounts 8 vs 7,
  Home and property 5 vs 6, CPF 1 vs 2, Insurance and trust 8 vs 9). Counts
  come from the orders data, not the design.
- [ ] **Later sections** (medical report, family consent, orders, documents)
  now also show the progress panel in the chat, because it is shared. Their
  tiles and copy have not been checked against Figma yet.

### Designer to update Figma

- Glossary "Specified persons" (node 4050:23935): Figma lists "or cousin". The
  prototype leaves cousin out, per the 24 Nov decision to wait for Austin.
  Old → new: "…grandchild, aunt or uncle, niece or nephew, or cousin. A
  professional…" → "…grandchild, aunt or uncle, or niece or nephew. A
  professional…"

## Check if it fits QA fixes (S04-1 follow-ups, S05 choices, 27 Nov)

Repo QA against "Check if it fits · S04-1 to S05-v3" (node 3989:61046).

What changed, for the dev:
- **S04-1 follow-ups for every answer.** Each relationship now opens a
  two-tile follow-up, like Figma: son / daughter, mother / father, husband /
  wife, brother / sister, which relative (8 options, as before), and
  professional deputy / others. All answers live in `relationshipReveals` in
  the check-if-it-fits state.
- **iFAMS relationship code** now comes from the follow-up answer (e.g. "I’m
  the daughter" → REL402). It only falls back to the salutation if there is no
  follow-up answer.
- **S05 "Standard application" and "I need help deciding"** no longer go on to
  the medical report. Continue shows the user's choice as a bubble, a reply and
  the "People who can help" card, with "Back to compare" (Figma 4097:32776).
- **S04-7** "Their NRIC or FIN" → "Their identification number". When the
  answer is Yes, "Why we ask" adds the line about deciding together.
- **S04-2 reply** → "Great, let’s get started. First, let’s check that you can
  apply."
- **Tiles** are 68px tall (23px padding + border), like Figma.

### Invented or guessed (check these)

- [ ] **Follow-up error messages.** Figma has no error state for the S04-1
  follow-ups. Guessed: "Select if you are their son or daughter." (and the same
  for mother or father, husband or wife, brother or sister), "Select which one
  you are." and "Enter how you are related to the patient."
- [ ] **"Others" text box.** Figma shows the "Others" tile but nothing after
  it. The prototype adds a text box, "How are you related to them?", which must
  be filled in before Continue. Confirm the label, or remove the box.
- [ ] **iFAMS code for "Professional deputy" and "Others".** No code is set
  from these yet. Confirm which iFAMS codes they map to.
- [ ] **"I need help deciding" reply** is guessed from the Standard one: "We
  cannot choose for you. You decide which application to make. These people can
  help you decide."

## Your details matched to Figma (S06g to S06j, 27 Nov)

Repo QA against "Your details · S06g to S06j" (node 3989:79058) and its
handoff frame (3989:79787).

What changed, for the dev:
- **Copy:** S06h "Copy these from the person’s ID…" and "Full name, as on
  their ID" (S06h and S06i), as drawn.
- **ID number field:** the example now sits inside the field as a placeholder
  (NRIC "For example, S1234567D", FIN "For example, F1234567N", Passport "As
  shown on their passport"), not as hint text under it. Changing the ID type
  clears the number. Empty-field error follows the type: "Enter the NRIC
  number." / "Enter the FIN number." / "Enter the passport number."
- **Date of birth:** removed the hint "We work out their age from this." It is
  not in Figma.
- **Tiles** ("Is their home address the same as yours?", "How will you 2 make
  decisions?"): bold label on the left, radio on the right, and the bold red
  error line with icon above the tiles, like Check if it fits.
- **Address fields** open under the tiles with no grey line or indent, 24px
  apart, as drawn in "S06h · State · Address is different".
- **Progress bar:** Step 1 of 2 is a quarter full, the last step is full. My
  plan's bar fills by tasks done (1 of 4 = a quarter).
- **Composer** on S06g to S06i has the paperclip, as drawn.
- **Errors:** Save and continue moves focus to the first field with an error.
- **S06j:** after saving, My plan shows "Thank you. Your details and the
  person’s details are saved. You can edit them any time before you apply. 3
  things left to prepare." The card reads "Saved. Edit them any time before you
  apply." The reply goes back to normal once the user opens another task.

### Settled 27 Nov (Jes)

- [x] **S06g:** only salutation and email can be edited. Singpass and Myinfo
  details are read-only (no Edit button or drawer). Figma handoff frame updated.
- [x] **Sample NRIC** is S****123A, as in the handoff frame and step 3.
- [x] **Full name error** is "Enter their full name, as on their ID."
- [x] **Text under the chat box** is "DeputyAssist helps you fill in the form."
  everywhere. Figma S06g to S06i updated.
- [x] **2 deputies:** new Figma frames "S06g · State · 2 deputies (Step 1 of 3)"
  (4422:36565) and "S06h · State · 2 deputies (Step 2 of 3)" (4422:36842). Bar:
  1 of 3 a quarter full, 2 of 3 half full, 3 of 3 full.

### Invented or guessed (check these)

- [ ] **S06j reply count** ("3 things left") is worked out from tasks done, so
  it changes if other tasks are already done.
- [ ] **Nationality "Other" follow-up (S06h, Jes asked 27 Nov).** Picking
  "Other" now shows a searchable list (SGDS combo box). Label, placeholder and
  error are new copy. The country list is copied from the iFAMS "Citizen of"
  list (iFAMS codes kept, Singapore removed). It still has iFAMS's old names
  (Zaire, Yugoslavia, Upper Volta) plus "Unknown" and "Others". Dev to confirm:
  keep the iFAMS list as is, or use a current list? And if "Others" is picked,
  iFAMS asks for free text, which the prototype does not. Stateless people have
  no follow-up yet. Check what shows: "Citizen of Malaysia".
- [ ] **Dropdown arrow flips up when open.** SGDS draws a fixed down arrow; the
  prototype adds a style inside the component (`SelectField` in
  `components/form/fields.tsx`) to turn it up while the menu is open. Jes asked
  for this 27 Nov. Dev: the real product needs the same tweak, or an SGDS fix.

### Designer to update Figma

- S06h person's details: under Nationality, when "Other" is picked, add the
  field. New strings:
  - (none) → label "Which country are they a citizen of?"
  - (none) → placeholder "Type to search"
  - (none) → error "Select the country they are a citizen of."
- All dropdowns: draw the open state with the arrow pointing up.

## Welcome screen and S04-3 options (26 Nov)

Source: "[Jes WIP] After UT report" page, section "Check if it fits · S04-1 to
S05-v3" (node 3989:61046).

What changed, for the dev:
- **New S04-0 Welcome** at `/welcome` (node 4343:36212, error 4343:36485):
  greeting, "3 things to know about me" (numbered, not selectable), an "I
  understand…" tick box and "Let's start" → Before you start. "Let's start"
  with the box unticked shows "Tick the box to confirm that you
  understand." and moves focus to it. No progress bar (not counted as a
  question).
- **S04-3 options** (node 3989:61127, open state 4297:35796): 11 options with
  keys (see the suggested-orders item above). First 5 show, then an SGDS ghost
  button "Show 6 more" (aria-expanded=false). Open: the 6 tiles show, focus
  moves to the first new one, and the button moves to the bottom as "Show
  fewer" (aria-expanded=true); "Show fewer" puts focus back on the button. A
  ticked hidden option loads the list open. The error does not open it.
  Hidden tiles stay in the checkbox group so their ticks are kept.
- The S05-v3 "Your other answers" row and its edit drawer use the same 11
  options (the drawer shows all 11, no toggle).

### Invented or guessed (check these)

- [ ] **Welcome "shows once, after login".** There is no login in the
  prototype, so `/welcome` is the new start page and shows every time it is
  opened. The real product should show it once per user and skip it after.
- [ ] **Back on S04-2 Before you start** still goes nowhere (as before). Should
  it go back to Welcome, or be removed since Welcome shows once?
- [ ] **The Welcome tick is not saved.** It is only needed to pass the screen.
  If the court needs a record of it, the dev needs to store it.

## Motion: card swipe and tile easing (25 Nov)

Ported from the Lovable build (`useChatSequence.ts` swipeOut/takeEnter and
`styles.css` "Stepper cards: swipe between cards" / "Motion pass 2"):

- **Continue / Back swipe.** The card slides 32px and fades out (120ms,
  cubic-bezier(0.4,0,1,1)), left on Continue and right on Back. The next card
  slides in from the opposite side (200ms, cubic-bezier(0,0,0.2,1)). Clicks
  during a swipe are ignored. The card is inert while it leaves. No swipe
  when Continue shows an error. Code: `lib/motion/swipe.ts`,
  `components/check-if-it-fits/swipe-card.tsx`.
- **Focus** moves to the new question heading after a swipe in.
- **Tiles** ease border and highlight over 120ms linear when picked.
- **Buttons** press in to 97% scale (120ms). Lovable uses 93%; 97% is gentler
  on the larger SGDS buttons. Say if you want 93%.
- All of this is off for reduced motion.
- Wired on the Check if it fits screens and on every screen's shared Back
  button (`QuestionNavigation`). Other sections' Continue buttons still change
  page without the swipe until they are wired up.

## Get the medical report matched to Figma (S06a to S06f, 26 Nov)

Built from the "[Jes WIP] After UT report" page, section "Get the medical
report · S06a to S06f" (node 3989:63739). Routes are unchanged
(`/check-if-it-fits/medical-report-guide/...`).

What changed:

- **Layout.** Progress sits at the top of the chat (not pinned), then the
  user's message, DeputyAssist's reply and the cards, 48px apart. The
  composer has the paperclip (Attach on in step 2).
- **My plan (S06a / S06a "Doctor is preparing it" / S06b).** Separate task
  cards. "Start here" is primary. After "My doctor will file it on iFAMS" or
  "Back to My plan", S06b shows (user message echoes the button), with
  "Suggested next" + primary Start on Relevant persons. The Q7 answer "A
  doctor is preparing it" opens the doctor-preparing state; its Continue
  opens the guide at Step 4. S06b Continue reopens the guide at the last step
  seen.
- **Guides (S06c-v2, S06d-v2, S06e-v2).** One card each, with local step
  state: Next / Back swipe only the step inside the card (header, bar and
  buttons stay still, no chat scroll), focus goes to the step title, "Step n
  of N" is read out. Back is a ghost button with an arrow. Step 4 of S06c has
  the divider and the 3 "what the doctor said" buttons, then Back. The step-N
  routes only choose which step the card opens on.
- **Working indicator.** "Start here", the 3 doctor buttons and "Upload
  medical report" show the echoed message plus "Working on your answer"
  about 45% down for 1.2s, then the reply and card fade in. After 5s it would
  change to "Still working · Ns" with the hint line.
- **Upload (S06f).** Custom upload area (SGDS buttons, badge, icons): files
  start adding as soon as they are picked or dropped, rows show progress then
  "Added" + Remove, file names open a preview. Errors (too big, wrong type, no
  file) sit above a red dashed upload area and take focus. "Add report" shows
  the SGDS loading state ("Adding your report"), Cancel and Remove are
  disabled.
- **Q7 routing.** "Yes, I have it" now goes from Compare and choose straight
  to S06f Upload; the other answers go to My plan.

### Invented or guessed (check these)

- [ ] **After "Add report".** Still goes back to My plan. The plan then shows
  the report as "Filed" with stand-in copy: chat "Your medical report is added.
  Start the other 3 things." and card "You added the medical report (Form
  61)." with an Edit button back to Upload. Figma only says "DeputyAssist
  confirms in the chat and moves on".
- [ ] **"Started 11 Oct" on S06b** uses the real date the guide was started.
- [ ] **Working time** is a fixed 1.2s in the prototype.
- [ ] **Drag-over** on the upload area is not drawn. It uses a purple dashed
  border on the purple muted fill, as the handoff suggests.
- [ ] **"See an example of Form 61"** opens the blank Form 61 from the
  Judiciary until the sample exists.
- [ ] **Wrong-type error** copy comes from the handoff States table ("[file]
  cannot be added. Use a PDF, Word, JPG or PNG file.").
- [ ] **iFAMS file limits** (10 MB, types) still to confirm with Austin.

### Designer to update Figma (inconsistencies kept as drawn)

- S06a cards are 16px apart with 24px padding. On S06b and the
  doctor-preparing state the cards are 24px apart and Medical report,
  Relevant persons and Orders have 16px top/bottom padding (Your details keeps
  24px). Built as drawn; say if they should all match S06a.
- S06b shows "Cost: Free" on Relevant persons and Orders; S06a and the
  doctor-preparing state do not.
- S06a's alert says "the other 3 items"; the doctor-preparing alert says "the
  other 3 things".
- The My plan alerts use color-subtle text, while the 3 Nov rule says text in
  containers uses color-default. Built as drawn (subtle).
- S06d-v2 Step 3 paragraphs are grey (color-subtle); the other steps are
  default. Built as drawn.
- The S06c / S06d / S06e frame names say "Step n of 5" but the cards say
  "of 4" (S06e "of 3"). Built to the card text.

## Shared left panel and brand colour (repo QA round 1, 26 Nov)

Fixed from the repo QA tracker (rows 1 to 10), all from S06a (3989:63740):

- Brand purple: the whole SGDS primary scale is overridden in `globals.css`
  so 600 is #5735df and 700 is #4d34bf, as in Figma. Before, the app used
  SGDS's lighter default (#6b4feb). This changes every primary button, link,
  stepper and badge in the app.
- Focus rings are brand purple (#5735df), not SGDS blue, app-wide. The
  government masthead at the very top is an SGDS component and keeps its own
  blue ring.
- Left panel: stage headers 20px semibold (64px rows); completed step shows
  its number, not a tick; active step has the 40px viewing ring; sub-tasks
  16px / 14px, 56px apart; "Get help from a person" is the small button,
  224px wide; logo sparkle is brand purple.
- "Start here" on S06a no longer flashes the S06b state. The guide now marks
  itself started when it opens.

### Invented or guessed (check these)

- Primary 300, 400, 500, 800 and 900 are not in the Figma variables we could
  read. 300 to 500 are blended between Figma's 200 and 600; 800 and 900
  follow SGDS's own ramp below 700. They show up in hover and pressed states.
- "0 of 4 done" in the left panel now counts finished sub-tasks (it was
  always 0). Same count as the plan page.


## Left nav built from the Figma components (27 Nov)

Every screen now uses one shared left nav (`components/check-if-it-fits/left-nav.tsx`),
built from the "DA components · Left nav" section in Figma (4412:901): Step
marker, Sub-step, Step, Stage and Collapsed rail.

- Steps 1–2 screens open with the panel expanded. Steps 3–4 screens open with
  the collapsed rail, as in Figma. The expand button on steps 3–4 now works and
  shows Stage 2 with its sub-steps.
- The collapsed rail on steps 1–2 now shows the 1–4 numbers too (it was blank).
- Stage 2 step names changed from the placeholders "What happens now" and
  "Preview and submit" to Figma's "Fill in the form" and "Check and submit".
- Done sub-steps now use a purple tick and grey "Done", as in Figma (the code
  used green before).
- Sub-step markers (27 Nov, agreed with designer, Figma updated): Not started
  is a grey dashed circle; Current is a purple dashed circle with a soft purple
  fill. They replace the 6px dots. Updated in the Figma Sub-step component and
  on every sub-task list on the "[Jes WIP] After UT report" page (the
  design-freeze page was left as it was). Step titles stay dark for every state (the code greyed
  out future steps before).

### Invented or guessed (check these)

- **Step 2 when it is done.** Figma shows "x of 4 done" and the 4 sub-steps only
  while step 2 is current. After that, the code shows just "Prepare 4 things"
  with no status line.
- **Stage 2 while on steps 1–2.** The code shows steps 3 and 4 as not started,
  with no status line and no sub-steps.
- **Step 4 status line.** "0 of 2 done" on Preview, "1 of 2 done" on Submit,
  "2 of 2 done" once submitted. Step 3 shows "Not started" under step 4 while
  you are still filling in the form.
- **Which step 4 sub-step is current** comes from the screen's progress label
  ("SUBMIT ON IFAMS" = Submit on iFAMS, otherwise Preview).
- **"Get help from a person" on steps 3–4** is not wired to anything yet, same
  as before. On steps 1–2 it opens the help chat.
- **Screen reader wording** for steps: see `missing-aria-labels.md`.

- **Expand / collapse easing (added 27 Nov, guessed: Figma has no motion
  spec for this).** The panel width eases between 72px and 288px over 240ms
  with the repo's standard curve, cubic-bezier(0.2, 0, 0, 1) (fast start,
  soft landing). The new contents fade in over 160ms, starting 80ms in, so
  text never squashes while the width changes. No motion on first load. Off
  for reduced motion. Keyboard focus moves to the new Expand / Collapse
  button. Code: `LeftNavFrame` in `left-nav.tsx`, section 8 of `globals.css`.

- **Previous stage, hover and selected (added 27 Nov, from Figma Stage
  `State=Previous / Previous hover / Previous selected`).** Stage 1 counts as
  "previous" once the user is on step 3 or 4: title in color-subtle, grey
  header on hover, one line only under the header while it is open.
  Guess: Figma does not say when "Previous selected" applies. The code has the
  style (`da-stage-selected`: soft purple header with a 4px purple bar) but
  nothing turns it on yet. Dev needs the rule, for example "the previous stage
  the user is viewing a step of".
- **Done step and sub-step hover (added 27 Nov, Figma `State=Done hover`).**
  Only finished steps and sub-steps get hover (they are the only links). The
  label turns dark purple with no underline and no box; the step number circle
  fills purple. This replaces the old underline. Guess: the circle fill uses
  `--sgds-stepper-hover-bg` when it exists, else `--sgds-primary-color-emphasis`.

### Designer to update Figma

Nothing required. The code follows the Figma components; the only extras are
hidden screen reader text and the easing above. If you want the easing
recorded in Figma, add a Smart Animate prototype link between the Stage
Expanded and Collapsed variants (240ms, ease out).

## Family consent matched to Figma (S07a to S07g, 27 Nov)

Built from "Family consent · S07a to S07c" (node 3989:67120) and its handoff
frame (3989:69602).

What changed, for the dev:
- **S07a:** new two-paragraph chat message, no "Back to My plan" button on any
  S07 screen, empty states are plain grey panels, row subtitles show
  relationship · From Myinfo · contact (or "This is you", "Passed away", "No
  contact details") · successor deputy order. Parents not added yet show
  "Father" / "Mother" with "Not added yet" and an "Add details" button. Rows no
  longer have a trash button; removing is done inside the edit form.
- **Progress label** (top right) follows the screen: "Relevant persons", "Add a
  sibling", "Add a parent", "Add a care home", "Edit details", "Check and
  confirm".
- **Add and edit forms (S07b, S07e, S07g):** one form for parents, spouse,
  children and siblings. Parents no longer have an "Are they alive?" question.
  A parent who has passed away is "No, they cannot give consent" → "They have
  passed away". We still save `alive = "no"` for them, so the preview and
  iFAMS mapping keep working. Consent tiles have the radio on the right, and
  their follow-up questions show below both tiles. "Yes" asks for email and
  mobile (one of them is required) and the successor deputy questions. "No"
  asks for the reason; "I cannot reach them" asks why, with a textbox for
  "Another reason".
- **Successor deputy:** "First or second successor deputy?" is asked when they
  agree to be one. Each order can only be used once across all people.
- **Edit:** title "Edit {name}'s details", button "Save changes", and a
  "Remove {name}" button that opens the remove modal. The modal's Remove
  button is red (`tone="danger"`).
- **S07d:** chat "Thank you. Now step 2 of 2: check and confirm.", Declaration
  panel in the Part 2 style with the tick boxes on the right, new "What
  happens next" copy. Continue goes to Orders (S08a).

### Invented or guessed (check these)

- [ ] **"When court rules say consent is not needed" link** has no URL
  (`COURT_RULES_CONSENT_URL = "#"`). PLACEHOLDER.
- [ ] **ID number error.** The Figma error frame shows "Enter their NRIC
  number, or tick “I’m not sure”", but the handoff says ID fields are
  optional. The prototype shows no error for an empty ID. Which is right?
- [ ] **Email and mobile format errors** are not built. Only "Add an email
  address or a mobile number." shows.
- [ ] **Successor deputy question for parents.** Figma draws it for siblings.
  The prototype asks it for parents, spouse and children too.
- [ ] **Edit on a parent who has passed away.** Not drawn. The prototype keeps
  the Edit button.
- [ ] **Add a child** chat ("Add their child’s details. Add what you know.")
  and progress label "Add a child" are not drawn. Copied from the sibling
  screen. Same for "Add a person" (other family) and "Add a spouse".
- [ ] **Follow-up bar for 2 or more people.** Figma only shows "1 to follow
  up: {name} cannot be reached." The prototype lists all names.
- [ ] **S07d Continue → S08a.** Figma goes straight to Orders. Medical report
  and Your details go back to My plan. The prototype follows Figma.
- [ ] **Focus after saving** an edit goes back to the top of the page, not to
  the person's Edit button. Not specified.

## Documents and waiting matched to Figma (S09a to S09j, 27 Nov)

Figma section "Documents and waiting · S09a to S09j" (node 3989:72868). The
prototype follows it. These are the guesses and open points the designer must
settle.

- [ ] **Figma's own "To confirm" items.** Late documents; the 10 MB limit (a
  placeholder); a second deputy needing more documents; what the main button on
  S09d does; where "Back to My plan" goes on S09e; whether to keep S09f. **27 Nov:** the 10 MB limit is still unknown.
- [ ] **Document checklist PDF.** "Download document checklist (PDF, 1 page)" has
  no file. It is a `#` placeholder link. **Decided 27 Nov:** keep the placeholder. Jes gives the dev the PDF later.
- [x] **"My documents" link.** In the "Your files are saved in My documents"
  alert, the link opens the same page as the left menu (documents overview).
  Figma shows no separate page. **Settled 27 Nov:** link opens the documents overview, same as the left menu.
- [x] **Wording when all documents are added.** Figma only shows the partly
  added wording. The "all added" lines in `documentsSummaryText` are our guess. **Settled 27 Nov:** now "All 4 added. You can continue now."
- [x] **"How to get it" steps (bank, CPF).** The three steps are our wording.
  Please check them with the real process. **Settled 27 Nov:** Jes confirmed the wording.
- [x] **Drag-over style** on the "Add a file" drop zone. **Settled 27 Nov:** drawn in Figma as "S09c · State · Dragging a file over" (4443:41063). Purple 2px dashed border, light purple fill, text "Drop the file here to add it". The code matches.
- [x] **Status check is simulated.** The first "See status" says not filed and
  opens S09d. The next one says filed (S09f-2, "A few days later · 20 Oct
  2026"). The real app reads this from iFAMS. S09f has no link into it in
  Figma, so it only shows when the report is already filed. **Settled 27 Nov:** keep the simulation for the prototype. The dev reads real status from iFAMS.
- [x] **S09d when the report is filed.** Figma has no filed version of S09d. We
  show "The report is filed" with the filed row and hide the two grey alerts. **Settled 27 Nov:** drawn in Figma as "S09d · Medical report: filed" (4443:41312). The code already matched it. The left panel still shows "Medical report · You are here" (not changed).
- [x] **Sample copy on the S09e rows.** "Your answers", "Relevant persons" and
  "Orders you chose" use Figma's sample text, not the person's live answers. **Settled 27 Nov:** keep the sample text. The dev builds live text from real answers.
- [x] **"How to get it" reply bubble.** Figma puts it on the left. The
  prototype keeps it on the right, like every other "you said" bubble.
 **Settled 27 Nov:** keep it on the right. Jes will fix the Figma frame.

### Designer to update Figma

- "How to get it" reply: move the "you said" bubble to the right, like the other bubbles.
- All-added line: "All 4 added. You can continue now."

- S09 "Add a file" error (too big): Figma wording is the 10 MB placeholder. The
  code uses "{name} is over 10 MB, so we cannot resize it. Use a smaller scan or
  photo." Keep one version in both places.
- Curly apostrophes (’) are used in the code for "person’s" and "doctor’s".
  Check Figma uses the same.

## Orders matched to Figma (S08a to S08m, S08b v4, S08e v3, 27 Nov)

All 14 topics are now built from one list (`lib/check-if-it-fits/orders-catalog.ts`).

- [x] **Court wording for every order.** Done 30 Nov — see "Court wording side panels, all 39 orders (30 Nov)" below.
- [ ] **Bank list and insurer list.** Samples only (DBS Bank, POSB, OCBC, UOB, Standard Chartered, Others / AIA, Great Eastern, Income Insurance, Manulife, Prudential). The dev needs the real iFAMS lists. "Others" opens a "Name of the bank" box.
- [ ] **Details asked for each order.** Field lists follow the Figma "ticked with details" frames. Check them against iFAMS Part 1 (for example: debt amount and who it is owed to, car plate number, SNTC trust account number, court case description).
- [x] **"Take out a monthly amount" is back** as "Take out a set amount each month" (1r), because it is in the DeputyAssist Glossary (1 Dec). See "1 Dec 2026 · Orders matched to the updated glossary" below.
- [ ] **Still bank-only downstream.** Preview, Part 5 questions and iFAMS filling only use the Bank accounts orders. Orders from the other 13 topics are saved on the Orders screens but not carried forward yet.
- [ ] **"Why do you need these orders?" box** has a 500-character limit and is required once an order in the topic is ticked. This is a guess; confirm.
- [ ] **"Next: <topic>"** goes to the next topic in list order across tabs. Confirm that is the intended order.

## Add a copy of the medical report matched to Figma (S09g to S09j, 27 Nov)

Figma nodes: S09g 3989:73978, S09h 3989:74097, S09i 3989:74224, S09j 3989:74359.
One route with in-page states (`/check-if-it-fits/documents/add-medical-report-copy`).

- [ ] **Do the five "check your file" ticks need to be ticked before "Add
  report"?** Figma does not say. The prototype does not block. It saves with
  any ticks.
- [ ] **"View" on an added file.** The prototype opens the file in a new tab. The
  real app needs a viewer or preview for Word files.
- [ ] **Page count in the file line.** Figma shows "PDF · 2.4 MB · 3 pages". The
  prototype cannot count pages, so it shows "PDF · 2.3 MB · Added just now". The
  dev must decide if page count is real or dropped.
- [ ] **"Replace".** Swaps one file for the one you pick. Figma shows the
  button only, no flow.
- [ ] **"Add report" while a file is still adding.** The prototype waits and does
  nothing. Figma has no state for it.
- [ ] **Sample of Form 61 link.** Still opens the blank Form 61 from the
  Judiciary (same placeholder as S06f).

### Designer to update Figma

- S09j "wrong type" error is not drawn. Code: "Choose a PDF, Word, JPG or PNG file."
- S09g to S09j copy "Is sworn before a Commissioner for Oaths, if you file it
  yourself" vs the S09i tile "It is sworn before a Commissioner for Oaths". Check
  these are meant to differ.

## Fill in and submit matched to Figma (A1-v2 to A7-v2, 24 to 27 Nov)

Source: "[Jes WIP] After UT report" page, section "Fill in and submit · Steps 3
and 4 · A1-v2 to A7-v2" (node 3989:76251) and its handoff panel (node
3989:78622, updated 27 Nov).

What changed in the code:

- **Part 5 (A3d-v4)** now asks 1 question: "Why does the person need a deputy?"
  (500 characters, Check spelling and grammar). Under it, "Your answers about the
  orders" shows the "Why do you need these orders?" answer from step 2, one card
  per topic that has a ticked order. Edit opens the "Go back to step 2?" modal,
  then the topic page. Saving there brings the user back to Part 5.
- **Part 6 (A3f)** is a new screen: `/check-if-it-fits/apply/part-6`. A3e "These
  are correct" goes to Part 6, then A4. Preview section 6 Edit opens Part 6.
- **Preview (A5)** section 5 shows "Why a deputy is needed" first, the group
  "Bank accounts", and "Why you need these orders" as a quote inside the group.
  The old "Your answers" block is gone. Button reads "Download draft (PDF)".
- **A6-v2** "Back to the preview" opens the "Leave the iFAMS form?" modal.
- The iFAMS "information" box now holds question 1 plus the step 2 answers.

### Invented or guessed (check these)

- [ ] **Order answers come from step 2.** One question per topic ("Why do you
  need these bank account orders?" etc.), not one per order. The card label is
  "For:" plus the ticked order names. Confirm this is the intended mapping (the
  Figma "Part 5 Mapping table" still shows the old four questions).
- [ ] **Order answers on the preview are one paragraph.** The step 2 answers are
  joined with a space into the "Why you need these orders" quote. Confirm.
- [ ] **No orders picked.** Part 5 and the preview still fall back to three
  sample orders and sample answers so the screen is never empty.
- [ ] **Section 5 Edit on the preview** goes to Part 5 (question 1 and the
  review cards), not straight to the "Go back to step 2?" modal. Only the Edit
  on a card in Part 5 opens the modal. After saving in step 2 the user lands on
  Part 5, not back on the preview. Confirm the intended return point.
- [ ] **Part 6 values.** Doctor, report number and dates are the Figma sample
  (MR 123/2026, filed 20 October 2026, valid until 20 April 2027). Real values
  come from the doctor's filing.
- [ ] **Part 6 Edit** shows the same read-only screen. There is nothing to edit
  on it in Figma.
- [ ] **Modal focus and motion** for both new modals are the SGDS defaults.
  Figma does not specify focus return or animation.

### Designer to update Figma

- ~~A6-v2d "Show me where"~~ removed on 1 Dec (Jes). The button and the
  coachmark are gone from the code, and A6-v2c is deleted from Figma.
- A6-v2 and A6-v2b still say the user submits on iFAMS. Update their copy:
  step 3 "Select “Submit my application” below." and "This sends
  your application to the court. You do not need to submit on iFAMS."
- A6-v2 still says the user submits on iFAMS (see the batch 3 list above).

### Designer to update Figma (My plan and My documents, 27 Nov)

- Delete the hidden layers in the 8 frames: "Section · WAITING ON" (My plan
  step 1 and step 3), the Help card "Row" and "Legal Aid Bureau…" text, and
  hidden Buttons.
- Add prototype links from the left menu on the other screens to the 8 frames.
- Code and Figma copy match. No strings changed.

## Left panel links: going back to finished steps (27 Nov)

Code: `lib/check-if-it-fits/path-links.ts` (rules, with tests) and
`components/check-if-it-fits/left-nav.tsx`. The leaving-iFAMS modals are in
`confirm-leave-modal.tsx`; `apply-shell.tsx` shows them.

Rules from the designer:

- Finished steps and sub-steps in the left panel are links. The step you are on
  and any step ahead are plain text. Same for the collapsed rail numbers.
- Going back to a finished step opens the summary of its answers.
- On steps 3 and 4, selecting step 1 or step 2 shows a modal first ("Go back
  to step 2?", Figma 4071:25795), then goes there.
- "My next step", "My plan" and "My documents" are unchanged.
- After the application is submitted, nothing in the panel is a link.

Where each link goes:

| Link | Goes to |
| --- | --- |
| Step 1 Check if it fits | S05 compare and choose (`/compare-choose`) |
| Step 2 Prepare 4 things | S09f "You are ready to fill in the form" in the chat (`/documents/ready`) |
| Medical report | Medical report guide plan |
| Your details | Your details (applicant) |
| Relevant persons | Relevant persons overview |
| Orders and documents | Choose orders |
| Step 3 part N (done) | That part. From step 4 it returns to the preview. |
| Step 4 Preview (from Submit) | Preview, after the "Leave the iFAMS form?" modal |

### Invented or guessed (check these)

- [ ] **Step 1 summary.** There is no "summary of your answers" screen in the
  repo. Step 1 goes to S05 compare and choose, which shows the user's answers
  next to each row. Confirm, or design a dedicated summary.
- [ ] **Step 2 summary.** Step 2 opens S09f "You are ready to fill in the form"
  in the chat (My next step tab), which lists the four Prepare things. It used
  to open My plan, which switched the user to the My plan tab (bug fixed
  1 Dec 2026). Confirm S09f is the right summary, or design a dedicated one.
- [ ] **"Go back to step 1?" modal.** Only the step 2 modal is in Figma. Step 1
  reuses its wording with step 1 swapped in ("check your answers in step 1,
  Check if it fits"; button "Go to step 1").
- [ ] **No way back to iFAMS yet.** The step 2 modal says "we bring you back to
  submit on iFAMS". Only the Part 5 Edit flow does that today. From the panel,
  the user lands on the step 1 or 2 screen and has to use the panel (or the
  browser) to get back. Needs a decision (a "Back to submit on iFAMS" link?).
- [ ] **Medical report "Not filed yet"** is also a link (the user has finished
  that task and is waiting). Confirm.
- [ ] **Step 3 title on step 4** links to part 1 and returns to the preview.
- [ ] **Hover and focus.** Links look like plain text. The label underlines on
  hover and gets the purple focus ring. Not in Figma yet.

Designer to update Figma: add the "Go back to step 1?" modal, and the link
hover and focus states on the left panel step and sub-step components.

## "What happens now" guide, step 4 check screen, Part 5 question 1 (27 Nov, Austin's comments)

Matched to Figma A1-v2 (3989:76252, 3989:76328, 3989:76405), A4 (3989:77048) and
A3d-v4 (4070:25423).

- **"6 parts" removed.** No "The court's form on iFAMS has 6 parts" line on the
  guide, no "Part 1 of 6" label on the guide, and the step 4 check screen says
  "Your answers are checked" and "See all your answers in one place".
- **Guide steps rewritten** to follow Austin: check, we fill in, you declare, you
  submit. Titles: "Check your answers", "Declare that your answers are true",
  and step 3 (see below). The step 2 info box reads "You can still change any
  answer before you submit."
- **Guide button** "Start my application" is now "Review my answers" (stakeholders
  said "Start" feels like a new form). The loading screen echoes the same label.
  The My plan page card still says "Start my application" and "6 parts". Not
  changed, because Figma P1 still has them.
- **Part 5 question 1** now starts filled in with the applicant's own words, with a
  grey info box above it: "We filled this in from what you told us at the start.
  Check that it is correct. You are responsible for the answers you submit." The
  lead-in is "Add or change anything. Keep it to 2 to 4 short sentences. You can
  include:". The preview and the iFAMS form use the same text if the user never
  edits it.
- **"Your answers about the orders"** says "These are the orders you picked in
  step 2, with your answers." The cards come from the orders picked in step 2 (one
  per topic, only picked orders). If none are picked, the prototype shows the
  demo cards. Figma's note says to hide the section instead.

### To confirm

- [ ] **Pre-fill source.** The prototype has no free-text answer from the start of
  the chat yet, so the pre-fill is the Figma sample sentence
  (`PART5_REASON_PREFILL` in `apply-logic.ts`). Real build: use the user's exact
  words from the first question.
- [ ] **Step 3 wording and decision D.** Figma A1-v2 step 3 says "Submit it
  yourself" / "iFAMS opens with all your answers at the end." → "After you check
  everything, iFAMS opens with all your answers." / "You select Submit there. We
  cannot submit for you." The prototype follows decision D, so the code says
  "Confirm and submit" / "You confirm the declaration and select Submit here. We
  send it to iFAMS for you."

### Designer to update Figma

- A1-v2 step 3 (3989:76405): "Submit it yourself" → "Confirm and submit"; "You
  select Submit there. We cannot submit for you." → "You confirm the declaration
  and select Submit here. We send it to iFAMS for you." (only if decision D
  stands; otherwise tell the dev and we change the code back).
- A3d-v4: the hidden-section note ("if no order is picked, hide this section")
  does not match the prototype, which shows the demo cards.

## Copy sync with Figma "After UT report" page (28 Nov 2026)

Copy-only update. Figma wording was copied into the prototype for Before you start, Check if it fits, Get the medical report, Your details, Family consent, Orders, Documents and waiting, and Fill in and submit. The main rules applied: formal tone with no contractions or "please", "the patient" instead of "the person", "MyInfo" casing, Oxford commas, numbers one to nine spelled out in sentences, and "Thank you." openers removed.

### To confirm

- [ ] **"Cousin" in the glossary.** Specified persons wording leaves out "cousin" until Austin confirms (24 Nov). Figma and the code should say the same once he answers.
- [ ] **Who presses Submit (decision D).** Figma A6-v2, A6-v2b, A7-v2 and A1-v2 still say the user selects Submit on iFAMS. The code keeps decision D (we submit after the user confirms). Copy on those screens was NOT changed to Figma's, apart from "six parts" and "one question".
- [ ] **A4 alert.** Figma says "Medical report is valid for six months" with no date. The code shows the real end date ("valid until 20 Apr 2027"). Left as is until the designer says which one wins.
- [ ] **"Thank you." on three screens.** CPF, Other deputy, and Tasks still show "Thank you." as the whole chat message, because Figma still does.
- [ ] **Medical report "valid for" wording.** Figma S09d (filed) says "Lasts 6 months." and S09f-2 says "Valid for six months." The code uses "Lasts 6 months." on the status page and "Valid for six months." on the ready page.
- [ ] **MINDS ADAP card** on the Orders help page shows only when the applicant is the patient's parent (S04-1). Source: Figma note on S08i.
- [ ] **Not coded:** the "[After 3 Dec] About the patient" section and the A3d-v5 frames.

### Designer to update Figma

- Orders help page (S08i): the "Close the patient's bank account" example now uses the real order names, as in Figma. No change needed.
- No other copy in the code differs from Figma beyond the items above.

## Orders: GIRO and Singpass, and Part 5's 4 court questions (30 Nov)

Figma page "[Jes WIP] After UT report": Orders section (3989:69909), S04-9 preview (3989:61046), Part 5 A3d-v4 (4070:25423), A5 preview (3989:77131).

What changed:
- Bank accounts group 1 now has 4 orders: Open a new account, Put the money into it, **Set up GIRO and online banking** (new), **Stop automatic payments (GIRO)** (moved here from group 3). Stop GIRO description: "Cancel GIRO, standing instructions and other direct debits from the patient's account." Group 1 note: "None of these orders needs a document…".
- New topic **Singpass** (Care and daily life, after Overseas travel) with the order "Use the patient's Singpass" and its "why" box.
- S04-9 "Preview the orders": Bank accounts shows 8 orders in the new order; Care and daily life has a Singpass item (1 order).
- Part 5: "Why does the patient need a deputy?" is replaced by the court's 4 "Necessity for this application" questions (word for word, all required). Q1 keeps the prefill. Each has a 500-character box and a spelling check. The A5 preview and the iFAMS "information" box now carry all 4.

### Invented or guessed (check these)
- Set up GIRO and Use the patient's Singpass are not on the iFAMS form, so they tick nothing on iFAMS. How they reach iFAMS (e.g. "Something not listed") is not decided.
- Singpass is never suggested (no S04-3 option points to it yet).
- "You must answer all 4 before you submit" is shown, but submit is not blocked when they are empty. Waiting for the rule.
- Q4 says "the patient" where the court wording has "P". Confirm with Austin/Judiciary.
- Group 1 is still called "Set up the patient's new account" though Stop GIRO is about existing accounts.
- The "Going back to step 2" modal has no answers block in code, so the 4-question block from Figma frame 4071:25795 is not shown.

## 30 Nov 2026 · Swipe vs chat stacking

Figma note: "Interaction rules · Swipe vs chat stacking", page "[Jes WIP] After UT report" (above the handoff overviews).

- Swipe for form steps (answers show again on a summary). Stack for replies that depend on what the user just said.
- Built so far: Get the medical report. After the doctor-outcome buttons ("I will file it myself on iFAMS", "The doctor says they can still make their own decisions"), the earlier turn stays above as read-only text plus one line for the card. "My doctor will file it" goes to My plan and starts clean.
- Code: `lib/motion/chat-stack.ts`, `PastTurns` in `chat-turns.tsx`, `medical-report-guide-shell.tsx` (`goWorking(href, { stack: true })`).
- "See status" → report filed (`documents/ready`): the "waiting" turn stays above as read-only text plus one grey line, then "See status", the time-skip divider and the "Good news" reply. Not clicked through in the browser yet (typecheck only).
- "Why you need these orders" → Check spelling and grammar (`spelling-check.tsx`): each check stays as a read-only turn with "What you wrote" and "Suggested". After "Use this version" or "Keep mine" it shows a one-line outcome and the button comes back for another check.
- Typed chat messages (`check-if-it-fits-shell.tsx`): the message and a reply stack under the card. PLACEHOLDER reply: "This prototype cannot answer typed questions yet. Choose Get help from a person." Needs real copy.
- Deviation from Figma: the stacked card is shown as one grey line, not a copy of the card.

## 30 Nov 2026 · Left nav step easing

Figma: Local assets 🧱 → "DA components · Left nav (27 Nov 2026)" → "Interaction · Left nav step easing (30 Nov 2026)" (4671:1894). Code: `lib/motion/step-move.ts`, hooked into `LeftNavSidebar` (left-nav.tsx), CSS in globals.css section 10.

Guesses to confirm with the designer:
- Timings were chosen by us (Figma notes now match code): circle slide 320ms, sub-steps open 280ms, close 240ms, all on the existing --ease-standard / --ease-enter curves.
- Only clicks in the left nav play it. Moving on through the chat (Continue) changes the step with no motion.
- Updated later on 30 Nov (designer asks):
  - Fix: the moving circle now shows the new step's number the whole way. It used to be blank while moving and fade the number in after landing, so the number looked missing for a moment.
  - Sub-steps ease in one by one when a step opens: each fades in and rises 4px, 160ms, the first after 80ms, then 40ms apart (`substepInDelay`). Replaces the single 200ms fade of the whole list. Timings are our pick.
  - Moving between sub-steps in the same step (e.g. Relevant persons → Your details) now slides the dashed "You are here" marker up or down, 240ms standard; the new status fades in on landing (120ms). Timings are our pick. Figma note "2b. Moving between sub-steps" (4685:19).
  - Fix: leaving a page that had just played the motion wiped the next click, so a second move in a row (e.g. step 2 → 1, then back to 2) did not play.
- When the nav switches between expanded and collapsed (steps 3–4 open collapsed), the new circle fades and scales in instead of sliding.
- Connector line colours change at once; they do not fade.

## 30 Nov 2026 · Sub-steps keep their progress after going back

Bug (designer): on Orders and documents, going back to Your details from the left panel showed Orders and documents as "Not started".
Cause: each screen passes the left panel fixed sub-step statuses for the normal path through the flow.
Fix: `progress-state.tsx` remembers each sub-step's furthest state (visited, waiting, done) and its last page. The left panel merges that in: finished sub-steps stay Done; one the user was on but did not finish shows "Pick up where you left off" and links to its last page. Also applies to the 6 form parts in step 3. Figma example: "Example · Back on Your details, Orders to pick up" (4674:1911) in the Left nav components section.

To confirm:
- A sub-step never moves backwards (e.g. if the user later removes all orders, it stays Done). The real rule should come from the answers, not from which pages were visited.
- Step 4's 2 tasks are not remembered this way.

## Court wording side panels, all 39 orders (30 Nov)

Figma: section "Orders · S08a to S08m" (3989:69909), frames "Panel · Court wording · [order]" and slot components "Slot content · Court wording · [order]". Code: `lib/check-if-it-fits/orders-court-wording.ts` (content, one entry per order id) and `components/check-if-it-fits/court-wording-drawer.tsx` (layout). The placeholder text is gone.

Panel: title "Court wording on iFAMS", order name as the description, intro line A / B / C, the iFAMS wording word for word in a neutral outlined alert with an info icon, then "What the words mean" (hidden only for "Arrange day care"). Small drawer (512px). Close by ×, Esc or the scrim.

### To confirm
- [ ] **Judiciary to confirm** all 3 intro lines and every "What the words mean" meaning. These are design drafts. The court wording itself is from the Glossary sheet.
- [ ] **Handle the patient's CPF:** uses the 5-paragraph version with a fixed $60,000 (the sheet also has a 3-paragraph "Specified Sum" version). Confirm which iFAMS shows.
- [ ] **Sell the patient's car:** decided 30 Nov (Jes) to use the "Motor Vehicle … Minimum Sum" wording (the glossary also has a "Car … Stipulated Sum" version). Still open: iFAMS has no box for the Minimum Sum. Confirm whether the user must give one.
- [ ] **Set up GIRO and online banking** and **Use the patient's Singpass** are not on the iFAMS form (intro C). How they reach iFAMS is still open.
- [ ] **Arrange day care** and **Something else not listed** have no official plain wording. iFAMS also asks for the day care provider and monthly cost, which the order row does not collect.
- [ ] **Look after the patient's property**, **Pay the patient's insurance premiums** and **See the patient's CPF information** were not seen on the iFAMS sandbox (27 Nov). Check before build.
- Settled 30 Nov (Jes): "Open a new bank account" follows Figma (the glossary has a stray quote mark after "P's New Bank Account"). "Use the patient's Singpass" follows the glossary ("a copy of this Order of Court…", small "a").
- [ ] Court wording keeps iFAMS spelling as is ("Dependent's Protection Scheme", "Medishield", "SingPass"). Do not correct it.

### Designer to update Figma
- ~~Three order names differed from Figma, and the Singpass 4th line started with a capital "A".~~ Resolved 1 Dec: Figma and code now both use the glossary names and wording (see "1 Dec 2026 · Orders matched to the updated glossary").

## 30 Nov 2026 · Orders: accordion easing and court wording slide

Designer reported the orders accordions and the "See court wording" panel had no motion.
- Order groups on each topic page (e.g. "1. Set up the patient's new account") and the "Orders you ticked in …" summary above the "Why" box now open and close with the same eased height as "Show N more" (`da-collapse`, globals.css section 9: 240ms standard, content fades). Chevron turns 180° instead of swapping icons. Rows stay mounted while closed, so typed details are kept; `inert` keeps a closed group out of the tab order and away from screen readers.
- The court wording drawer now stays on the page and opens/closes with SGDS's own slide in and out. It keeps the last order's content while it slides out.
- Reduced motion: no motion.
- Not changed: the "Your orders" box on S08b (its closed and open views show different content) and the A5 preview cards. Guess: these keep instant open/close until the designer asks.

## 1 Dec 2026 · Repo QA round 2 decisions (Jes)

- **Disclaimer under the chat box:** every screen now says "DeputyAssist guides
  you through the form. It cannot give legal advice." (was "helps you fill in
  the form" on steps 1 and 2). Figma updated to match (103 frames).
- **"Show me where" (A6-v2d) removed** from the submit screen
  (`submit-page-content.tsx`) and `submit-coachmark.tsx` deleted. Figma: the
  button row on A6-v2, the A6-v2c frame and its handoff row are deleted.
- **Hint to first answer is 24px.** SGDS radio and checkbox groups added 8px
  (radio) or 12px (checkbox) above the tiles. `tile-options.tsx` now zeroes
  `--sgds-form-gap-md` and `--sgds-padding-2-xs` on the group only. This applies
  to every tile question. Figma S04-3 (3 frames) now matches S04-1: hint sits
  8px under the heading, first tile 24px under the hint.
- **Order badges:** keep "Suggested" (code). Figma S08b badges changed from
  "Suggested orders" to "Suggested".
- **Motion timings:** keep the SGDS defaults (accordions 300ms, drawers 250ms)
  even where the Figma Motion tables say 200ms / 280ms.

## 1 Dec 2026 · Repo QA round 2 fixes (tracker rows 1-56)

Code now follows Figma for these rows (see the "DeputyAssist · Repo QA tracker" sheet for each one):

- **Copy:** preview orders chat line, "Credit card, shares and motor vehicle" (group label), "Pay the patient’s insurance premiums" added to the S04-9 Insurance group (9 orders), curly apostrophes in order titles, "ORDERS" eyebrow is a glossary term, "no existing deputyship order" (glossary term), assets hint ("bank account", "motor vehicle"), "No, I do not have it yet", "the other 3 things", lower-case "Start your details / relevant persons / orders and documents", S06b alert ", or tell us", "last 6 months", S06g "TO ADD" and "Mobile number", "Show the orders", S08b intro (adds the Suggested sentence, "open a group"), S08e intro adds "Orders marked Suggested match what you told us.", "Also used for your three orders.", "You do not need all four documents…", "My doctor says the patient can still make their own decisions", "Next, check your documents."
- **Badges:** S08e topic title "N orders selected"; S08g "N selected" (group headers keep "N of M selected").
- **Layout / components:** S08e has no chat message; Suggested badge sits above the order title; suggested orders keep the catalog order (no sort to top); only groups with suggested orders open by default; info icons on the MyInfo, duties and group-note alerts; S05-v3 part 2 panel uses Figma colour/brand/100 (#faf8fd, `--da-colour-brand-100`); A2b Yes/No cards have the radio on the right; A3f rows 16/20 + 14/16 text; My documents column 960px; no plus icon on My documents "Add file"; progress bars (Relevant persons 25%, S08b 50%, S08g 75%); left nav stage header 18px lower so the rail matches Figma.
- **Left nav statuses:** Relevant persons, Orders and Documents screens read the real Your details / Relevant persons status (was always "Done").
- **Motion:** swipe on Your details, Orders and steps 3-4 (`useApplyRouting`, `SwipeCard` in `ApplyCard`); tab panels slide 32px (`lib/motion/tab-slide.ts`); "Your orders" box and order fields ease open (`da-collapse`, `ExpandIn`); S07 add form and S09 add file card fade (200ms), new upload rows fade (120ms), See status → status page fades (200ms); fields after a choice in S07b/S07c ease open (closing is instant; Figma asks for the reverse too, see open items); working indicator and its reply fade 120ms; dot animation uses longhand properties.

### Settled with the designer (1 Dec, later)
- [x] **A2 NRIC Edit (row 17):** the applicant types the patient's NRIC on S06h (it is not from Singpass), so Edit stays. Figma A2 now has Edit on that row.
- [x] **Part N of 6 bar (row 15):** a custom bar in Figma fills by sixths, like the code (SGDS bar hidden on the A2–A3f frames).
- [x] **"Back to My plan" on the Orders screens (row 7):** removed from `OrdersGuideShell`. Topic pages and S08g use "Back to all orders" inside the card. Documents screens never had it.
- [x] **Steps 3–4 motion (row 58):** cards swipe between steps (A1-v2 steps change in place with a slide; A4 and A5 swipe like the parts), and A5 preview cards ease open and closed. Figma note "Motion · Fill in and submit (steps 3 and 4) · 1 Dec 2026" under the handoff overview.
- [ ] Fields that hide after a choice close at once (Figma asks for height + fade in reverse).

### Figma updated to match the code (1 Dec)
"Thank you." replies shown on S04-3, S04-5, S04-7 (and their error/state frames); A1-v2, A4, A6-v2, A6-v2b, A7-v2 copy for decision D; tick box and "Submit my application" on A6-v2 and A6-v2b (plus "Open iFAMS" on v2b); new frame "A6-v2 · Error · Declaration not ticked"; A4 alert "Medical report valid until 20 April 2027"; stacked past-turn line on S06d-v2 and S06e-v2 step 1; A3d-v4 Q1 info alert shown; frame names "Confirm and submit (split screen)" and "Submitted on iFAMS for the user".

## 1 Dec — Round 3 QA (screens skipped in round 2)

Checked: S06h, S07c, S07d, S08i, S09c, S09d, S09e. Not checked yet: S06i–j, S07e–g, S08h, S08j–m, court wording panels, S09b, S09f–j, error and loading frames.

### Designer to update Figma

- **S07c "What did you try, and when?" hint position.** Figma shows the hint above the text box. The code keeps it below, because that is where SGDS puts every hint (same as "We use this to calculate their age" on the same screen). Move the Figma hint below the text box.
- **S09e heading.** The heading is cut off in Figma ("…file the med"). Fix the text box size in Figma. No code change.
- **S08i chat bubble.** The user's reply sits on the left in Figma and on the right in code (existing item). Move it right in Figma.

### Fixed in code

- S07c hint copy: "…Asked our cousins.” The court often asks this." → "…Asked our cousins.” The court may ask about this." (matches Figma)
- S07d declaration wording, intro, error and panel colour now match Figma (commit f89b0b4).

### Round 3, part 2 (copy check of the remaining screens)

Checked by comparing the Figma text with the code: S06i–j, S07e–g, S08h, S08k–m, S09b, S09f–j, their loading frames, and all 41 court wording panels (spot-checked 23 strings, all match). Not checked visually (spacing, colour, motion).

Fixed in code (now matches Figma):
- Successor deputy hint: "The court decides if they can." → "The court decides if this person can take over."
- Order descriptions: "Asks for 4 details." → "You will enter four details."; "Asks for 2 details." → "You will enter two details."
- Account number hint and error: "Example: 012-3-456789" → "For example, 012-3-456789"
- S08l hint: "For example: the account is shared with the patient's spouse." → "For example, the account is shared with the patient’s spouse." (and curly apostrophe in the label)

Also fixed in code on 1 Dec (now matches Figma):
- S07e-2 remove confirm: "We will take them off the list. If they need to be listed, you can add them again." → "We will remove them from the list. You can add them again later."
- S08h dependency alert: title "You cannot proceed with this order yet" → "This order needs another order first"; body and link now name "Open a new bank account for the patient" in full.
- S08h GIRO description: "Cancel GIRO, standing instructions and other direct debits from the patient's account." → "Stops regular payments going out of an account. You will enter two details."
- Why box lead-in: "Tell the court about:" → "The court reads this. Write about all the {topic} orders you ticked. You can write about:" (all topics)
- S08k: new error summary at the top of the card, "Fix N things to continue" with a numbered list (replaces "Check the boxes marked in red, then try again." at the bottom). Bank now shows "Choose a bank" when empty. Info icon added to the "Use 100%…" alert. "Patient's share" → "Patient’s share".

Guess for the dev to confirm:
- PLACEHOLDER: S08k only shows the error summary lines for the bank account order. For other orders with missing details the summary says "Fill in the details for “{order title}”.", and for an empty Why box "Tell the court why you need these orders." Confirm wording with the designer.

## 1 Dec 2026 · Orders matched to the updated glossary

Source: the DeputyAssist Glossary sheet ("mapping order ids" and "specific orders" tabs, updated 1 Dec) and the Figma page "[Jes WIP] After UT report", section "Orders · S08a to S08m" (3989:69909). Figma was updated first; the code now follows it.

Changed in code:
- Order titles now match the glossary's simplified wording:
  - "Stop automatic payments (GIRO)" → "Stop automatic payments from the patient's account"
  - "Take out a one-off amount" → "Take out a one-off amount from the patient's account"
  - "Close an account and move the patient's share to another account" → "Close an account and move the money to another account"
  - "Put some of the patient's money in a fixed deposit" → "Put the patient's money in a fixed deposit"
  - "Replace the patient's property title document" → "Replace the title document for the patient's property"
  - "Handle the patient's CPF" → "Manage the patient's CPF"
  - "See the patient's CPF information" → "Get the patient's CPF information"
  - "Claim under DPS" → "Claim under the Dependants' Protection Scheme"
  - "MediShield Life applications" → "Apply for MediShield Life for the patient"
  - "Set up an SNTC trust for the patient" → "Set up a trust for the patient with SNTC"
  - "Sell the patient's car" → "Sell the patient's vehicle" (field "Car plate number" → "Vehicle number")
  - "Pay the patient's debts (or pay yourself back)" → "Pay the patient's debts"
  - "Arrange day care" → "Arrange day care for the patient"
  - "Agree to the patient's medical and dental treatment" → "Agree to medical and dental treatment for the patient"
  - "Something else not listed" → "Ask for something not listed" (the topic stays "Something not listed")
- Every order description now uses the glossary's "Note shown to the user". The "You will enter two/four details" lines are gone.
- New order **"Take out a set amount each month"** (1r, id `take-out-monthly-amount`): Bank accounts, group 2, after the one-off amount. Fields: Bank, Account number, "Most you can take out each month" ($). Repeatable. Has a court wording panel.
- New order **"Represent the patient in court"** (4a, id `represent-in-court`): top of Court cases. No fields. No "See court wording" button, because the glossary has no court wording for it yet.
- The "See court wording" button only shows for orders that have court wording.
- Singpass court wording: line break after "in relation to the following:", as in the glossary.
- S04-9 Preview the orders: new names; Bank accounts 9 orders (adds 1r); Care services 2 orders (adds day care, as in Figma); Court cases 2 orders (adds 4a).

Open for the dev / Judiciary:
- [ ] **1r and 4a are not on the mock iFAMS form**, so they tick nothing there. Confirm their iFAMS order ids.
- [ ] **4a court wording.** The glossary's Fixed terms tab only says "For court". Add it to the sheet, then add a panel.
- [ ] **1r court wording meanings.** "Maximum Monthly Withdrawal Sum" was added to the "specific orders" tab on 1 Dec (design draft, not yet confirmed by the Judiciary).
- [ ] **Day care court wording** is still "For day care" in Figma and code; the glossary has none.


## Documents overview: file names and previews (3 Dec)

Changed in code:
- Every row on the Documents overview (S09a/S09b) now lists the files the user added: one line per file, "name · size". The **bank statement row** did not list names before; it now lists the files from both accounts under its text.
- Each file name is a link that opens a preview of that file in a new browser tab (same pattern as the S09c file row). Word files may download instead of previewing, because browsers cannot show them.
- A document can now hold **more than one file**. S09c "Add a file" lets the user pick or drop several files, each with its own Remove button. Opening "Add file" or "Replace" on a document that already has files shows them, so the user can add more or remove some. Save file keeps exactly what is listed.
- The data shape changed from one file name and size per document to a list of files per document (`DocumentFileState = { added, files: DocumentFile[] }`). Page 7 of the mock iFAMS form lists every file, one row each.

Designer to update Figma:
- S09c "Add a file": Figma shows one file per document. The prototype allows several, each as its own "Added" row with Remove. Add this to S09c.
- S09a/S09b rows: show every added file name (purple link, "name · size") on each row, including the bank statement row.

Open for the dev:
- [ ] **Uploaded files are not really stored (prototype only).** The prototype keeps the document list (file names and sizes, not the files) in sessionStorage, so leaving and coming back, or a refresh, still shows the names. The file itself is never saved, so after a refresh a name is listed but cannot be previewed. Within one page load, previews keep working across /welcome and /before-you-start. The real product must store the files and the document list. Agreed with the frontend session on 3 Dec: file storage belongs to the real product.

## Bank statements follow the orders picked (3 Dec)

Before, the Documents overview always asked for 2 bank statements ("1 of 2 accounts"), even when no bank order was picked. Now the bank statement row follows the orders. Part 5, the A5 preview and the "submitted" to-do list use the same rule.

Changed in code:
- A bank statement is needed for each **existing account** an order names. Orders that only use the new account (open a new account, put money into it, set up GIRO) need none.
- No bank statement row, and not counted in "N of 4", when no order names an existing account. The count then reads "N of 3" (or "N of 4" with two deputies).
- One account named: one statement slot, no "1 of 2 accounts" text. Two or more: two slots, as before.
- "Also used for your three orders." now counts the picked orders that use the statement: "Also used for your order." / "…your two orders." and so on.
- The same account in two orders counts once (same bank and account number).

Designer to update Figma:
- S09a/S09b bank statement row: show it only when an existing-account order is picked. "Also used for your three orders." → "Also used for your order." / "Also used for your two orders." / … (the number of picked orders that need it).
- S09a/S09b with no bank order picked: no bank statement row, and the count drops by one (e.g. "0 of 3 added").
- Part 5 "Your documents" and the A5 preview: show only the bank statement rows the orders need (none, one or two).

Open for the dev:
- [ ] **Which orders need a bank statement is our guess.** We used: stop automatic payments, one-off and monthly take-outs, close and move to the new account, close and move to another account, fixed deposit. Not: open a new account, put money into it, set up GIRO. Confirm the real rule with the Judiciary.
- [ ] **Capped at 2 statements.** The prototype has two bank statement slots, so 3 or more accounts still ask for 2. The real product should ask for one per account.

## 9 Dec 2026 · Phase 1 changes after the judges' walkthrough (8–9 Dec Figma)

Source: Figma page "🚧 [Jes WIP 7 Dec] After judges - first cut" (4854:69983), file OWswPa7C38vncOl8RZRWow. Figma was changed first; the code now follows it.

Changed in code:
- **P1-10 · S04-0 Welcome** (4959:48491): neutral outlined alert "We use plain words, not legal words. Some wording is simplified and may not be legally precise." between the 3 points and the tick box.
- **P1-05 · S04-2 Before you start**: row 1 is now "1. Age" — "You are 21 years old or older. The patient is 18 years old or older."
- **S04-1 relationship in two steps** (4947:47671, states 4947:47934, 4949:48165, 4947:48197, error 4950:48346): 3 tiles with a description line (Close family / Other relatives / Not related). Under all 3 tiles, a follow-up panel asks "Your relationship to the patient": a dropdown with only that group's options (Close family, Other relatives), or 2 radios (Not related: Professional deputy / Friend, in-law or someone else). "Friend, in-law or someone else" opens "How are you related to the patient?" (placeholder "For example, son-in-law or family friend"). Changing the group clears step 2. The S05-v3 edit drawer uses the same question. The answers still map to the same iFAMS values as before (new `relationshipGroup` state; `relationship` + reveals unchanged).
- **P1-03 · "Suggested" → "To consider"** on S08b topic rows and S08e order rows, and in both intro lines (`Topics marked "To consider" match…`, `Orders marked "To consider" match…`).
- **P1-04 · 6-month rule** as a second line of the description on "Open a new bank account for the patient" and "Close an old account and move the money to the new one" (S08e, S08g, A5). Descriptions now keep line breaks ("\n").
- **P1-01 · New topic "Information about the patient"** (Money and property, after Tax and work), 1 order `info-about-patient` "Find out about the patient's money and property". Also on S04-9.
- **P1-02 · Singpass moved to Money and property**, after Information about the patient (S04-9, S08b, S08e eyebrow). Topic order is now … Tax and work → Information about the patient → Singpass → Where the patient lives → … Next links follow.
- **"Your answers" panel** (Figma components DA · Answers panel 4910:46526 / DA · Answer row 4910:46523): the applicant's own details now show in a grey label/value panel instead of grey text. Used on S08g (bank, account number, patient's share), the S08e "Orders you ticked" list (same) and A5 (bank and account number only; the account line was removed from the description). Code: `components/check-if-it-fits/answers-panel.tsx`, `lib/check-if-it-fits/order-answers.ts`.
- **P1-06 · Required reasons** (S07c, S07c-2 4931:46788, errors 4931:46915 and 4931:47041): "What did you try, and when?" is required (error "Tell us what you tried, and when."). "They are not involved in their care" opens a required box "Tell us why they are not involved" (hint "For example: “They live apart and have not visited in years.”", error "Tell us why they are not involved in the patient's care."). The not-involved reason is added to the iFAMS consent reason text.
- **Nested follow-up panel** (grey #f8f9fb, 4px purple left line, padding 20/20/20/24, 24px between questions, 12px under the answer): consent Yes (email, mobile), consent No (reasons), successor deputy Yes ("First or second successor deputy?"), care home Yes ("Name of the home", now shown only after Yes, with the example as a placeholder). Custom pattern; SGDS has no conditional reveal. Code: `followUpPanelStyle` in `tile-options.tsx`.
- **ID "I am not sure"** (4934:47825): both ID type and ID number are disabled and empty while ticked; the number is cleared.
- Family consent copy matched to Figma: placeholders "For example, name@example.com" / "For example, 9123 4567"; successor question "…if you can no longer act as deputy? (optional)".
- **P1-07 · Part 5 asks 3 questions** (A3d-v4 4854:99914): the court's Q2 and Q3 are one question ("…earlier, and what you intend to do if the Court grants them?") with the hint "On iFAMS, the court asks this as 2 questions. We put your answer in both. …". One answer fills both iFAMS fields. A5 still shows 4 rows; Q3 repeats the Q2 answer with the note "Same answer as question 2. In DeputyAssist, you answer these 2 questions as one."

Invented or guessed (check these):
- [ ] **S04-1 empty step 2 error**: "Select your relationship to the patient." (Figma only says "show the error on the step 2 field"). Empty "How are you related to the patient?" text box: "Enter how you are related to the patient." (kept from before).
- [ ] **S05-v3 "You said" for the relationship** now reads e.g. "Close family · Daughter" (Figma still shows a placeholder).
- [ ] **"Why" box for Information about the patient**: title, bullets and placeholder are drafts (no Figma frame yet).
- [ ] **Court wording for Information about the patient**: "Obtain information about the patient and their assets." from the P1-01 note, intro C (not on iFAMS form), no "What the words mean" terms. The panel itself is not drawn in Figma.
- [ ] **Answers panel for other orders with details** (amounts, policies, addresses) uses the field labels. Figma only draws it for bank accounts. A second bank row ("Account to move the money to") shows as "To bank" / "To account number".
- [ ] **S08m many accounts**: Figma condenses to "3 accounts · Account 1 / Other accounts (2 more)"; the code shows one panel per account.

Open for the dev / Judiciary:
- [ ] **Information about the patient** and **Singpass** are not on the mock iFAMS form, so they tick nothing there. Singpass is still not linked to any S04-3 answer, so it is never marked "To consider".
- [ ] **Part 5 merge**: Judiciary to confirm the iFAMS side — same answer in both fields (built), or the answer in Q2 and "See above" in Q3.
- [ ] **Edit flow (S07e) for "not involved"** has no Figma frame; the code uses the same required box as Add a sibling.
- [ ] **Radio quirk (not new)**: after a failed submit on the add-a-person form, the first click on another "Why can they not give consent?" option did nothing / cleared it. The code now ignores that empty change, so the second click works. Worth a proper look in the real build.

## 11 Dec 2026 · Medical report guide copy

### Designer to update Figma

- **Get the report, step 1 ("Find out who files the report") alert** (`/check-if-it-fits/medical-report-guide/get-the-report/step-1`): "The report must be less than 6 months old when you apply." → "The application needs to be fully filed within 6 months of the report date." Changed in code on the designer's request; skip this if Figma already has the new wording.

Not changed (still say the old rule, check whether they should match): "If you have the report, check that it is less than 6 months old." (Medical report page), "Is dated within the last 6 months" (upload and add-a-copy checklists), "The medical report is valid for 6 months. Start early so you can submit in time." (plan page).

## 11 Dec 2026 · NRIC, FIN, email and mobile checks

NRIC and FIN boxes check the number's check letter (the last letter is worked out from the digits, so a mistyped digit or letter is caught). Email and mobile boxes use the same mechanism. A text box says what it holds with `kind="nric" | "fin" | "passport" | "email" | "mobile"`; the rules live in one place, `lib/validation/field-kinds.ts` (checksum in `lib/validation/nric.ts`). The error shows when the user leaves the box and again on Continue / Save, and clears as soon as they type.

Where it applies: relevant persons (add and edit forms, including the consent email and mobile), Your details (person, other deputy), the apply preview NRIC drawer, the applicant email, and the Part 2 mobile box and its edit drawer. A passport number must be 6 to 9 letters or digits (see below). "I am not sure" skips the check.

Mobile rule: exactly 8 digits, starting with 8 or 9. Spaces are ignored, so "9123 4567" passes. A number with +65 does not pass.

### Invented or guessed (check these)

- [ ] **Error wording.** Given by the designer on 11 Dec, not from a Figma frame: "Please enter a valid NRIC" and "Please enter a valid mobile number". The FIN one, "Please enter a valid FIN", is my matching guess. The email error still reads "Enter an email address in the right format, like name@example.com."
- [ ] **Mobile rule.** Singapore numbers only (8 or 9 first). Overseas numbers and a +65 prefix are rejected. Confirm whether the real product needs to accept them.
- [ ] **Prefix is enforced (11 Dec).** The NRIC type only accepts numbers starting S or T, and the FIN type only F, G or M, on top of the check letter. The iFAMS mock pages (`/ifams/...`) still accept either prefix for either type. Confirm this matches the real rule.
- [ ] **M-series check letters.** The table for FINs starting with M is copied from the iFAMS mock. Please confirm it with the real iFAMS rule.
- [ ] **Sample NRICs fail the check.** Left as they are on purpose: `S7654321B` (seeded relevant person), `S1234123A` (apply sample), `S4123456B` (apply values), `S1234567G` (iFAMS mock). Opening Edit on the seeded relevant person and saving unchanged shows the NRIC error.
- [ ] **Passport rule: loose, any country (11 Dec).** A passport number is checked only as 6 to 9 letters or digits (the same rule as the iFAMS mock), so foreign passports work. Singapore passports are E or K, 7 digits, then a letter (for example K1234567A), with no public checksum; older ones reuse the holder's NRIC number. We did not enforce that format because a patient or relevant person may hold a foreign passport. Confirm the real rule with the dev if it needs to be stricter.
- [ ] **ID number placeholders (11 Dec).** The NRIC example "E.g. S1234567A" (from Figma) failed the check, so it is now "E.g. S1234567D". The passport hint "As shown on their passport" is now an example in the Singapore format ("E.g. K1234567A" on relevant persons, "For example, K1234567A" on Your details). The FIN example "F1234567N" was already fine.

### Designer to update Figma

- Add an error state for a wrong NRIC, a wrong FIN, a wrong passport number and a wrong mobile number on the relevant person, Your details, Part 2 and apply NRIC drawer boxes: "Please enter a valid NRIC" / "Please enter a valid FIN" / "Please enter a valid passport number" / "Please enter a valid mobile number".
- Old → new: "Enter the NRIC in the right format, like S1234567D." → "Please enter a valid NRIC"; "Enter an 8-digit mobile number." (other deputy) and "Enter an 8-digit mobile number, like 9123 4567." (Part 2) → "Please enter a valid mobile number".
- Change the ID placeholders: relevant person NRIC "E.g. S1234567A" → "E.g. S1234567D" (so the example passes the check); passport "As shown on their passport" → "E.g. K1234567A" (relevant persons) and "For example, K1234567A" (Your details).

## 15 Dec 2026 · Phase 2 changes (P2-02 to P2-04, P2-08, P2-09, part of P2-05)

Full spec for every Phase 2 ticket: `docs/specs/phase2-handover-15-dec.md`. Figma page: "🚧 [Jes WIP 14 Dec] After judges - second cut".

### Coded

- **P2-02** Check if it fits, "Will the relevant persons give consent": sixth tile "Someone is not involved in the patient's care at all" and the new "Why we ask" line. Family consent: the reason is now "They are not involved in the patient's care at all", with the weekend note above a required box (S07c-2).
- **P2-03** Reason "They lack mental capacity" with the doctor's memo note (S07c-3).
- **P2-04** Reason "Consent is not needed under a practice direction" with an inline warning and a required checkbox. Pressing Add sibling without ticking shows the error on the checkbox (S07c-4).
- **P2-08** "The court may want to know more" reminder (`role="status"`, no focus move) under the "not involved" and "cannot reach" boxes. It shows once per box after Add is pressed. AI writes nothing.
- **P2-09** Joint-account note at the top of "Reason and consent" on the bank account form (S08l).
- **P2-05 (part)** Ask.gov link on S04-7 and S06i, the S04-7 "one other deputy at most" line, and the longer successor deputy hint.
- **Cross-cutting** Court-rules link and `COURT_RULES_CONSENT_URL` removed. "Download document checklist" link removed. Examples moved from placeholders to hint text on the relevant person form. "Prepare 4 things" is now "Prepare four things".

### Invented or guessed (check these)

- [ ] **"Add to my answer" (P2-08).** Figma does not say what it does. In code it closes the reminder and puts the cursor in the reason box so the user adds their own words. Nothing is typed for them.
- [ ] **1.5 second check (P2-08).** The button shows its loading state for 1.5 seconds before the reminder appears. Figma says the prototype moves after 1.5 seconds. The real product may not need the wait.
- [ ] **Saved values unchanged.** The reason values are still `cannot-make-decisions` and `court-rules` so saved answers and the iFAMS mapping keep working. Only the labels changed. iFAMS text for the practice direction option still needs checking against the real iFAMS list.
- [ ] **New saved field.** `practiceDirectionChecked` on a relevant person. It is not sent to iFAMS.
- [ ] **New answer value.** `someone-not-involved` on the consent answer. The S05-v3 Consent row and edit drawer show its label, but the Figma design for that row is still open (S04-6-06).
- [ ] **Joint-account note on S08e.** It shows wherever the shared bank account form shows. Figma also draws it on "S08e v3 · All orders ticked, with details · Bank accounts". Check that frame against the code.
- [ ] **NRIC example.** The hint says "For example, S1234567D" (not "…A" as in Figma) because the A example fails the checksum (see 11 Dec).

### Not built yet

- **P2-05:** built on 17 Dec, see "17 Dec 2026 · P2-05 and P2-23" below. Still open: can the other deputy also be a successor, iFAMS applicant 2 fields.
- **P2-06:** all medical report timing screens and dates (two time limits alert, report date plus six months, A4 "less than four weeks left"). Needs the report date from iFAMS first.
- **P2-07:** blocked on the Judiciary. Do not build.
- **Spelled-out numbers** on screens other than the relevant person form (Your details, Part 2, orders). The "1 to 9 in words" rule is only applied to the lines changed above. Hint text was finished on 17 Dec (P2-23).
- **Chat reply (P2-08):** "Can you write the reason for me?" and the AI reply are not wired.

### Designer to update Figma

- Relevant person NRIC hint: "For example, S1234567A." → "For example, S1234567D."
- Consent tile order and copy match Figma. No other copy differs from the Figma screens read today.
- Confirm the Figma frame for "Add to my answer" (what it does).

## 16 Dec 2026 · Form 61 download link moved to "File the report yourself"

Figma page: "🚧 [Jes WIP 14 Dec] After judges - second cut". Source: the judges' 3 Dec walkthrough (about 17:25 in the Granola recording). They said showing Form 61 up front may confuse people, because it is only needed when the applicant files the report themselves. If the doctor files on iFAMS, the form is not needed.

### Coded

- **S06c-v2 · How to get the medical report, step 2 "Get ready before the visit":** the link "Download Form 61 for the Mental Capacity Assessment Report (Word file)" is removed. The quote box now goes straight to "Also tell them".
- **S06d-v2 · File the report yourself, step 1 "Get the signed report":** the same link is added after the checklist (name and NRIC, date, signature). It points to the same judiciary.gov.sg Word file as before.
- Both frames in Figma were resized by 40px (the link and its 16px gap) so the chat box stays 24px from the bottom.

### Invented or guessed (check these)

- [ ] **Link placement on S06d step 1.** The old Figma had no download link on S06d. It sits under the checklist, not between "Ask the doctor for the signed Form 61" and the list, so the intro and its list stay together. Check this is where you want it.
- [ ] **Link target.** The Word file URL on judiciary.gov.sg has not been checked for a moved or renamed file. Linking to the Judiciary's forms page is the safer option if the file moves.

### Not changed

- "See an example of Form 61" on the upload screens (S06f and S09g to S09j) still opens the blank Form 61. Not part of this change.

### Designer to update Figma

- Nothing. Figma was changed first and the code matches it.

## 16 Dec 2026 · Check if it fits changes (Two ways to apply)

Figma page: "🚧 [Jes WIP 14 Dec] After judges - second cut", section "Check if it fits · S04-1 to S05-v3" (5013:49558). Ticket P2-29 (FB-001, FB-061).

### Coded

- **S04-10 · Two ways to apply** (5156:54361, error 5157:55062): new screen at `/check-if-it-fits/two-ways-to-apply`, after "Yes" on S04-2.
- **S04-10 · Standard application** (5157:55322): opens as a reply in the chat. Back returns to the screen it was opened from.
- **S04-1E · May not fit, friend, in-law, or someone else** (5157:55584): `/check-if-it-fits/may-not-fit?from=relationship`. Not shown for a professional deputy.
- **S04-4E** (5013:51374): new button "See the standard application".
- **Four-question route** (5157:55822, 5157:56026): "All four apply" → S04-1, S04-3, S04-7, S04-8 → step 2, with "of 4". "I am not sure" → all seven → S05-v3. Rules and tests: `lib/check-if-it-fits/check-route.ts`.
- **Limits:** $80,000 and $60,000 are one setting each in `check-route.ts` (`ASSETS_LIMIT`, `CPF_LIMIT`). The Orders screens and court wording still have their own copy.
- **S04-2E** (5013:50108): new row "The patient is under 18", row headings top-aligned.
- **S04-7 · Yes** (5013:51214): indented panel, "jointly" and "jointly and severally" tooltips (definitions from the Figma glossary), plain "Why we ask" text, Ask.gov link under the box.
- **SGDS writing pass** on S04-0 to S05-v3 and S04-9: numbers in words, commas before the last item, "motor vehicle". The S04-1 example is now hint text.
- **Keyboard fix for every radio tile** (`RadioTileList` in `tile-options.tsx`): Tab, Space and the arrow keys did nothing on radio tiles, on all screens, because SgdsRadioGroup only looks at its direct children. They now work. Carry this over to the real product if it wraps `sgds-radio` in a tile.
- Click-through script: `apps/web/e2e/check-if-it-fits-routes-check.mjs`.

### Invented or guessed (check these)

- [ ] **Step 1 summary after the four-question route.** The left panel opens S05-v3. Assets, CPF and consent were not asked, so those rows show no "You said" line and do not block Continue. "Simplified application" is already chosen. Figma has no frame for this.
- [ ] **Where step 2 starts on the four-question route.** Figma links to S06a. The code uses the same rule as S05-v3: "Yes, I have it" goes to S06f Upload, the other answers go to S06a.
- [ ] **User message from S04-1E and S04-4E** repeats the button, "See the standard application".
- [ ] **S04-4E for CPF** keeps its earlier wording. Figma only shows the assets version.
- [ ] **"My next step" from My plan, on step 1,** now opens S04-10 (was S04-1).

### Open

- [ ] **S04-0 says DeputyAssist submits the form on iFAMS for the user** (16 Dec decision). Steps 3 and 4 in the prototype still ask the user to submit on iFAMS themselves.
- [ ] **S05-v3 Consent row** now matches Figma. Old: "All relevant persons give consent within 3 months. If you cannot reach someone, tell the court why. The court may contact them later." New: "People who have an interest in the patient's care, property, and affairs give consent." The wording is still open with the Judiciary.
- [ ] Judiciary to confirm: condition 4 (Family), selling a home, who is not included, and the under 18 wording.

- [ ] **Production build fails on My documents** (`next build`: `useSearchParams()` needs a Suspense boundary). It failed before this change too. The local preview (`next dev`) is not affected.
- [ ] `relevant-persons-check.mjs` and `click-through-check.mjs` look for buttons that are no longer on the page. They stopped at the same step before this change.

### Not built

- Phone versions: not part of this change.

### Designer to update Figma

- **Wrong link targets in Figma.** "How to make a standard application" (S04-10 standard) and "How to apply for a variation" (S04-2E) both point to the LPA page. The code uses the Judiciary standard application page and the Ask.gov variation page.
- **User message** sits on the left in the three help and standard frames. The prototype keeps it on the right, like the other chat screens.
- **S04-7 · Yes** has no "Thank you." message. The other S04-7 frames and the prototype do.
- **Glossary, specified persons:** Figma includes "cousin". The code leaves it out until Austin confirms.

## 17 Dec 2026 · P2-05 and P2-23 (successor deputies, examples in hint text)

Figma page: "🚧 [Jes WIP 14 Dec] After judges - second cut" (5013:49557). Tickets P2-05 (FB-023) and P2-23 (FB-083).

### Coded

- **S07b · Place not picked** (5063:50409, S07b-S-03): "Yes" with no first or second shows "Select first or second successor deputy." after Add or Save. Focus moves to the error.
- **S07b · Place already taken** (5063:50801, S07b-S-04): names the person who holds the place. Shows as soon as the place is picked, and blocks Add. The old message for this never showed, because the tiles hid errors once something was picked.
- **S07b · Two already named** (5063:51199, S07b-S-05): shows as soon as "Yes" is picked, with no First / Second question. Blocks Add.
- **S07a badge** (5063:51602, S07b-S-01, S07b-S-02): purple badge "Successor deputy · First" or "· Second". It was plain text in the subtitle ("1st", "2nd").
- **S09a successor documents** (5063:52349, S09a-S-01, S09a-S-02): NRIC and birth certificate for each successor deputy. The patient's spouse gives a marriage certificate. Rows go when the answer changes to No (S07b-S-06). Files are kept by person, so they never move to someone else.
- **S06i** (5013:82555, error 5063:51938, S06i-02): error copy matches Figma, and the Ask.gov link sits above the options.
- **P2-23:** every example is hint text. Changed: the "why" box on all 16 order topics, ID number on S06h and S06i, care home name on S07f. "Type here" is gone from S07d. Two order examples reworded to match Figma (credit card, shares and car; information about the patient).
- Rules and tests: `lib/check-if-it-fits/successor-deputies.ts`. Click-through: `apps/web/e2e/successor-and-hints-check.mjs`.

### Invented or guessed (check these)

- [ ] **When the two "taken" errors show.** On pick, read out to screen readers, without moving focus. Focus moves to them only after Add or Save. Figma does not say.
- [ ] **Character count on the order "why" boxes.** Now the SGDS count at the bottom right ("22/500"), because the example took the hint slot. Figma does not draw a count there. The Figma layer name says 1,000 characters; the code keeps 500 (4 Nov decision).
- [ ] **Successor deputy with a FIN or passport.** The row still says "NRIC", as in Figma.
- [ ] **"Add a file" card for successor documents** follows the same pattern as the other documents: "Add Tan Mei Hua’s NRIC".
- [ ] **FIN and passport versions** of "Enter their NRIC number." on S06i.

### Not built

- Successor documents in Part 5, the preview and the submitted screen. Figma has no frame. The other deputy's birth certificate is missing there too.
- iFAMS applicant 2 fields, and what happens when S04-7 changes from Yes to No after S06i is filled (S04-7-04).
- "What do the tags mean?" has no line for the new successor deputy badge. Figma has none.

### Designer to update Figma

- **S09a · Successor deputy documents:** the count says "0 of 5" and "all five documents", but six documents are listed. The code counts six.
- **Successor deputy hint:** "You can name up to 2" → "You can name up to two".
- **S07b example:** "For example, S1234567A." → "For example, S1234567D." (A fails the NRIC check.)

## 17 Dec 2026 · Add a person forms match Figma

Figma: S07b-0 (5013:58733), S07g (5013:60808), S07h (5013:61417), S07i (5013:61548).

### Coded

- The button reads **"Add person"** on the sibling, child, parent and spouse forms (Jes, 16 Dec). Old: "Add sibling", "Add child", "Add father", "Add mother", "Add spouse". "Add care home" stays, as in Figma. The S07a links ("Add a child", "Add a sibling") stay.
- Chat line: "Add the details of the patient’s sibling. You can skip the fields marked optional." (or child, father, mother, spouse).
- Intro line: "Enter their full name as it appears on their ID."
- "Date of birth (optional)" on the add and edit forms.
- Full name has no example ("For example, Tan Mei Ling." removed), and the intro line uses the grey text colour.
- **NRIC number missing** (S07b-0 · Error, 5013:59418): Add or Save shows "Enter their NRIC number or tick “I am not sure”." Applies to every add and edit form with an ID number. Old: both could be left empty.
- **Errors stay until they are fixed, on every screen.** SGDS fields cleared our error when the user left the field, and the form jumped, so the next click could miss. The shared fields in `components/form/fields.tsx` now use the SGDS `noValidate` setting. Carry this over to the real product.
- **"Select if this person can give consent."** now shows under the tiles (5013:59418). Before, the tiles turned red with no message. Same fix on S07f for "Select if the patient lives in a nursing home or care home." (Figma has no error frame for S07f).
- **Quick answers are kept.** Ticking "I am not sure" and answering the next question very quickly could lose the tick.
- **Edit form link** (S07e, 5013:60123): "Remove this person" (old: "Remove Tan Mei Hua"). The pop-up still names the person, as in Figma (S07e-2, 5013:60369). Same link on the "other family" edit form.

### Invented or guessed (check these)

- [ ] The FIN and passport versions of the missing number error: "Enter their FIN number or tick…" and "Enter their passport number or tick…". Figma shows NRIC only.

### Still different from Figma

- One Figma frame (S07b-0 · Relationship dropdown open, 5013:61050) still shows "For example, Tan Ah Hock." under Full name. The other frames do not.

## 18 Dec 2026 · UT build: Get the medical report, A/B test

Repo `da-ut-medical-report-v2` is a copy of da-fe-figma made for the
unmoderated A/B test. It is a static export for GitHub Pages
(`.github/workflows/pages.yml`). Start links: `/ut/a` (version A, current
layout, opens S06a Your plan) and `/ut/b` (version B, Option B2, clears earlier
answers and opens Your application).

Version B screens, from Figma page "[18 Dec] New design - A/B testing",
section 5343:65410: Your application (Flow 1, and Flow 7 after "My doctor
will file it"), Parts 1 to 4, What happens next, Check the status, the two
open accordions (5354:9887, 5354:9934) and Ask DeputyAssist open
(5354:10271). Code in `app/b2`, `components/b2`, `lib/b2`. Motion follows the
Interaction handover frame 5360:10636.

Guesses where Figma is silent (designer to confirm):

- [ ] Buttons that leave the medical report flow (Review on Check if it fits,
  Start on the other three things, Start relevant persons, See my documents,
  and Part 4 answers "I will file it myself" and "the patient can still make
  their own decisions") go to a "This part is not in this test" page with Go
  back.
- [ ] Save and exit goes to a "Your application is saved" page with Go back.
- [ ] Part 4 Continue with nothing picked shows "Select what the doctor said."
- [ ] Ask DeputyAssist answers are canned: written answers for the three
  suggested questions; typed questions get the current prototype's holding
  reply; "Get help from a person" and "No, get help from a person" get "You
  can talk to a person at ServiceSG. In this prototype, this is where we
  would connect you." "Yes" just removes the follow-up question.
- [ ] Chat button and window are fixed to the bottom right of the screen
  (32px in), so they stay in view when the page scrolls. Figma shows them at
  the bottom of the frame.
- [ ] The SGDS accordion motion is set through its animation registry (the
  open and close in one keyframe set): open 240ms, content visible from 60ms;
  close 200ms, content gone by 120ms.
- [ ] Version A: the iFAMS PDF download (`/api/ifams-pdf`) is removed, as
  GitHub Pages cannot run server code. It is outside the medical report flow.

## 19 Dec 2026 · Option B2: content centred with a 1168px max width

Figma: page "[18 Dec] New design - A/B testing", Flow 1 (5343:65411) and Flow 2 (5343:65466), and the "DA guided / Top bar" component. Reference: SupportGoWhere.

- Top bar: logo, nav, "Saved" and "Save and exit" now sit in a centred container, 1168px at most. The white bar and its bottom border still run full width.
- Page content (Your application, medical report parts 1 to 4, status pages): centred column, 1168px at most.
- Guide pages: the step progress uses the full 1168px. The 768px question column is centred under it (it used to be flush left).
- Side gutter is now 32px (was 136px). At 1440px wide the pages look the same as before; on wider screens the content stays centred.
- Not changed: SGDS masthead and footer.

Guesses: none. Open question for Jes: on guide pages the centred 768px column no longer lines up with the logo and step progress on the left. Kept as in Figma for now.

## 19 Dec 2026 · Option B2: moving graphics on Home (clipboard and family tree)

Figma: Hairline / clipboard 5263:60615 (Medical report) and Hairline / family tree 5346:8543 (Relevant persons), in the purple card on B2 Home. Static SVGs: `public/illustrations/` (kept, now unused on Home).

- The purple card on Home now shows moving versions instead of the static SVGs: the clipboard when the medical report is suggested, the family tree after "My doctor will file it".
- Clipboard: where the pointer is between the free edge and the clip picks a sheet; the sheets above it turn back over the clip like pages, and the picked sheet gets the dark edge. Four sheets: pulse, checklist, temperature curve, grid of doses. Same as the moving version from 17 Dec (claude.ai artifact 5jHKWGUACGwiz2fqF2Veqg). (Fixed 19 Dec: the first push used a different, sliding version by mistake.)
- Family tree: the person under the pointer lifts and their line to the patient lights up. Same as the moving version from 18 Dec (claude.ai artifact XALDwnpd2w5tgxcr3p9daS).
- Built on the Hairline engine (`@lucasmarkes/hairline`, MIT), vendored unchanged in `src/lib/b2/hairline/kernel.js` with its LICENSE. Figures: `clipboard.js`, `family-tree.js`. Component: `components/b2/b2-hairline.tsx`. The folder is left out of Biome.
- Colours: the engine's greys swapped for SGDS product primary 400/300/200, highlight primary/700, as in the static SVGs. Line weight 0.9px.
- Accessibility: decorative, `aria-hidden`, not focusable. Reduced motion: every move lands at once and the intro is skipped. No loop.

Guesses for Jes to confirm:
- On load, each graphic plays one short pass on its own (about 3 seconds, under the 5 seconds of WCAG 2.2.2), then waits for the pointer. The clipboard turns back the top sheet to sheet 2, then lets it fall back. Figma does not say. Remove the intro if it distracts testers.
- On touch screens the graphic answers a tap, as the engine does by default.

## 19 Dec 2026 · Option B2: arrow nudge on the Home card button

- Asked for by Jes (not drawn in Figma): on the purple card's button on B2 Home ("Start medical report", and the same button in the family tree state), the arrow icon moves right by 4px on hover and on keyboard focus. 200ms, `--ease-standard`. With reduced motion the arrow stays put.
- Code: class `da-arrow-nudge` on the button (`app/b2/page.tsx`), styles at the end of `app/globals.css`.

### Designer to update Figma
- B2 Home card button: add the hover state (arrow 4px to the right) or an interaction note, as Figma shows no hover for it yet.

## 19 Dec 2026 · Option B2: swipe between pages (replaces the fade-through)

Asked for by Jes: moving between parts no longer reloads the whole page. Only the main content changes, with a swipe.

- Next (and every forward button: Start, Continue, See status, Next: …): the old content slides 48px left and fades out (160ms, `--ease-exit`), then the new content slides in from 48px on the right (240ms, `--ease-enter`).
- Back: the same, mirrored. The old content leaves to the right, the new content comes in from the left.
- Between two medical report pages (Part 1 to 4, What happens next, Check the status), only the content column swipes. The "Step 2 of 4" progress row stays still. Going to or from Your application, Saved, or "not in this test", the whole Main swipes.
- Top bar, footer and the Ask chat button never move. No horizontal scrollbar while moving.
- "Your application" in the top bar keeps the small 8px rise (it is not Next or Back). The Next button at the end of the flow that goes to Your application now swipes left like any other Next.
- Focus moves to the new page's h1 at once. The leaving content is inert and hidden from screen readers. Selecting a button again while the old page is still leaving goes straight to the new page.
- Reduced motion: the page changes at once, no movement.
- Code: `useB2Navigate` and `B2Main` in `components/b2/b2-chrome.tsx` (values at the top: `SWIPE_X`, `SWIPE_OUT_MS`, `SWIPE_IN_MS`); `data-b2-swipe` on the B2GuidePage content column; `overflow-x: clip` in `components/b2/b2-shell.tsx`.

### Designer to update Figma
- Done 19 Dec: Interaction handover 5360:10636, row 1 "Page to page" now describes the swipe. The Figma prototype links keep Dissolve as a stand-in, because Figma's slide transitions move the whole screen, top bar included.

### Not related, seen while checking
- At 375px wide the B2 top bar buttons run past the screen edge (page is 582px wide), so phones get a sideways scroll. This was there before the swipe.

## 19 Dec 2026 · Option B2: fixes from Jes's review of the live link

Asked for by Jes (not drawn in Figma):
- **Top bar is sticky.** It stays at the top of the screen while the page scrolls (`position: sticky`, z-index 10, under the Ask chat). The masthead above it scrolls away.
- **"Your application" hover.** Text turns purple and a light purple bar (product-primary-300, 4px) shows underneath. Colour 120ms linear, bar 200ms `--ease-standard`. Same look on keyboard focus, plus the focus ring. On the current page the bar is full purple; hover darkens it. Code: `.b2-nav-link` in `app/globals.css`.
- **Accordion header hover eases** in and out (background 120ms linear). SGDS has no part for the header, so a small stylesheet is added to each item's shadow root (`MoreHelpAccordion` in `components/b2/b2-blocks.tsx`). The real build should do this through SGDS tokens if SGDS adds one.
- **Opening a long accordion scrolls to it.** After it opens, if the content runs below the screen, the page scrolls just enough to show it all, without pushing the header under the top bar. Smooth scroll; instant with reduced motion. Focus stays on the header.
- **Links are purple.** SGDS links rendered blue (#0269d0). All links on the B2 screens now use the brand purple (`--sgds-link-color-default`), e.g. "Update what the doctor said" on Check the status and "How to file a simplified deputyship application" on Part 4.

### Designer to update Figma
- Done 19 Dec: DA guided / Top bar has a new variant "Page=Step · Your application hover"; the component description notes the bar is sticky. Interaction handover 5360:10636 has a new row 11 (sticky top bar, hover, purple links).
- Done 19 Dec: handover row 3 (accordion) now covers the hover easing and the scroll-on-open (it used to say "no auto-scroll").
- No Figma change needed for the purple links: Figma already had them purple; only the code was blue.

## 19 Dec 2026 · Option B2: Ask chat stops above the footer

Asked for by Jes: the "Ask Deputyship helper" button stays fixed 32px from the bottom-right corner while you scroll, but when the footer comes into view it stops 32px above the footer and moves up with it. The chat window opens from the same spot and keeps clear of the sticky top bar (16px gap). This matches handover row 4 ("32px above the footer"), so no Figma change is needed.
- Code: `useBottomAboveFooter` in `components/b2/b2-chat.tsx` (updates on scroll, resize and page-height changes).

## 19 Dec 2026 · Option B2: "Cannot start yet" tooltip and Your application description

Asked for by Jes (copy checked against the SGDS writing guide):
- **"Cannot start yet" tags** (steps 3 and 4 on Your application) now have a tooltip on hover and keyboard focus: "You can start this step after you complete steps 1 and 2." The tag sits in a plain button so keyboard users can reach it (focus ring, no hover fill). SGDS does not link the tooltip text to the button, so the same text is in hidden screen-reader text. Uses the glossary tooltip fixes (fade, no flicker). This updates handover row 7 ("tags cannot be focused, no hover") for these two tags.
- **Your application description:** "For Tan Mei Ling." → "Deputyship application for your mother, Tan Mei Ling."
- Guess for the dev: in the real product, "your mother" comes from the "How are you related to the patient?" answer in Check if it fits. The test uses the fictional case, so it is fixed text here.

### Designer to update Figma
- Done 19 Dec: description updated on all five Your application frames; new state frame "Flow 1 · State · “Cannot start yet” tooltip (hover or focus)"; handover row 7 updated.

## 19 Dec 2026 · Option B2: Hide / Show moved beside "2. Prepare four things"

Asked for by Jes: in the action column, "Hide" could be mistaken for an action on the step (like Review or Start). The toggle now sits on the same line, right after the title "2. Prepare four things". It is a smaller ghost button (32px tall, 14px label, 16px chevron). The action column on that row is left empty so the status tags still line up. Motion and accessibility are unchanged (aria-expanded, aria-controls, region labelled by the title only).

### Designer to update Figma
- Done 19 Dec: "DA guided / Accordion row" (both variants) now has a "Title row" with the toggle right after the title; the action slot is empty. Handover row 2 updated.

## 19 Dec 2026 · Option B2: loading skeleton between pages

Asked for by Jes (option chosen from Mobbin references: skeleton in the main content, over a full-page spinner or a top progress bar).
- Figma: "Flow 2 · State · Loading (between medical report pages)" 5408:11916 and "Flow 1 · State · Loading (going to Your application)" 5408:12087, built from the SGDS v3 Skeleton component.
- Shows only if the next page has not arrived 300ms after the click (SGDS guidance: no skeleton under 300ms), so it never flashes on fast loads. Fades in over 150ms. The page jumps to the top when it shows.
- Between two medical report pages, only the content column shows the skeleton; the "Step 2 of 4" row stays real. Going to Your application shows the Your application skeleton (heading, card, step rows, My documents). Other pages use the guide skeleton.
- SGDS `sheen` shimmer; off with reduced motion. Screen readers hear "Loading" once (role=status); Main has aria-busy while it shows. The real page then swipes in as before.
- Preview: real page changes are too fast to see it. Open any B2 page with `?slowload=1` to hold page changes for 1.5s (kept for the browser tab); `?slowload=0` turns it off. This switch is for the team only, not for participants.
- Code: `components/b2/b2-loading.tsx`, and `B2Main` / `useB2Navigate` in `components/b2/b2-chrome.tsx`; new `SgdsSkeleton` wrapper in `lib/sgds/dynamic-components.ts`.

## 19 Dec 2026 · Option B2: page titles use SGDS heading-xl

After checking against the SGDS H1 pattern (Jes): every B2 page title (Your application, Parts 1 to 4, What happens next, Check the status, File it yourself parts, Saved, Not in this test) uses heading-xl, which steps with the screen like SGDS themes/responsive.css: 32/40 below 1024px, 36/44 from 1024px, 40/48 from 1440px. Part titles were 32/40 (heading-lg) before. Code: `.b2-h1` in `app/globals.css`. Figma: the 14 part titles now use the "heading/xl-bold" text style; the mobile frames use the Responsive collection's Mobile mode, so they show 32/40.
- The B2 app does not import SGDS `themes/responsive.css` (it would also resize other components at 1024–1439px), so only page titles step for now. The real build should decide whether to load it.

## 19 Dec 2026 · Option B2: mobile layout (below 768px)

Figma: section "Mobile · Option B2 · 390" 5414:12096 — M1 Your application 5414:12495, M1b Ask Deputyship guide open 5414:12972, M2 Part 1 of 4 5414:12113. Checked against the SGDS layouts and patterns skills.
- Breakpoint: below 768px. Layout is CSS (`app/globals.css`, "B2 mobile"), so phones get it on first paint. `useIsMobile` (`lib/b2/use-is-mobile.ts`) only changes button order and fullWidth.
- Page frame: 20px sides (SGDS container below 512px), 24px top, 104px bottom; SGDS mobile type (page title 32/40, card title 28/32, stage titles 20/24, section titles 18/24, lead 18/28).
- Top bar 56px: logo and name; Save and exit and Menu as SGDS icon buttons (aria-labels "Save and exit", "Menu"). Menu opens an SGDS drawer from the right with Your application, My documents (not in the test) and Get help from a person (opens the chat and asks for a person). The Ask button hides while the menu is open.
- Your application: card stacks, graphic hidden, full-width button; steps then My documents in one column. Step rows: title and detail, then the tag; Start / Review on the right; rows without an action drop the empty column.
- Part pages: progress labels stack; Back / Next are full width and stacked with Next first. The DOM order changes with the layout, so focus order matches what is seen.
- Ask Deputyship guide: opens as a sheet 48px from the top, full width, 16px top corners, page dimmed (rgba 0,0,0,0.4) and not scrollable behind. Selecting the dimmed page closes it, like × and Escape. Button sits 20px from the right.
- Loading skeleton fits the screen width.

### Guesses (check these)
- Menu contents and the drawer for it (SGDS drawer, placement end) are our pick; Figma shows only the icon buttons.
- Selecting the dimmed page closes the chat (not drawn in Figma).
- The chat window stays aria-modal=false on mobile, though it covers the page.

### Designer to update Figma
- Add a "Menu open" state for the mobile top bar (drawer with the three links).

## 19 Dec 2026 · Option B2: round Ask button on mobile

Asked for by Jes: below 768px the "Ask Deputyship guide" button is a round SGDS icon button (star-ai, outline, brand, size lg, 56 x 56, fully rounded), 20px from the right. Its accessible name is still "Ask Deputyship guide". Desktop keeps the labelled button.

## 21 Dec 2026 · Version A (current layout): only the test screens can be opened

Asked for by Jes: in the UT, version A participants must not reach screens outside "Get the medical report", either from a button or when the flow ends. Same idea as version B's "not in this test" page.

- Screens in the test (`lib/check-if-it-fits/ut-scope.ts`): S06a / S06b Your plan (`medical-report-guide/plan`), the medical report guide steps 1 to 4 (`medical-report-guide/get-the-report/*`), P1 My plan (`my-plan`) and S09d Medical report status (`documents/medical-report-status`, for task 6; it only opens from "See status" on My plan).
- Taken out on Jes's request (21 Dec): File the report yourself steps 1 to 4. So version A has no "doctor gives the report to you" screens; task 7 needs to match.
- Every other screen under `/check-if-it-fits` (Check if it fits, including step 1 in the left menu, your details, relevant persons, orders, documents, My documents, file it yourself, Add report upload, "may not need a deputy", apply) opens the new page "This part is not in this test" (`/check-if-it-fits/not-in-this-test`) instead. This covers the Start buttons, the left menu, My documents and the end of the flow. A guard in the check-if-it-fits layout (`components/check-if-it-fits/ut-scope-guard.tsx`) swaps the screen; nothing of the blocked screen is drawn.
- The page uses version B's copy: "This part is not in this test" / "In this test, you can only try getting the medical report. Go back to carry on." / Go back. Top bar: version A's logo and the "Saved 2:14pm" badge, no Save and exit. Go back returns to the screen the participant came from (or to Your plan if the page was opened straight from a link).
- To open every screen again, set `UT_SCOPE_ON` to `false` in `ut-scope.ts`.

### Guesses (check these)
- [ ] "Add report" upload and "may not need a deputy" (part 4 "the patient can still make their own decisions") are out of the test, to match version B.
- [ ] Top bar on the page: logo and Saved badge only.

### Designer to update Figma
- Add a "This part is not in this test" frame for version A to section 5347:65029 (Figma has none for either version).

## 21 Dec 2026 · Option B2: medical report "In progress" (Frame 9)

Figma: page "[18 Dec] New design - A/B testing", section 5343:65410, Frame 9 "Your application, medical report in progress (part 3)" 5394:10702. Needed for A/B test task 3 (stop, come back, which part?).

- B2 state remembers the medical report part opened last (`lastPart` in `lib/b2/b2-state.tsx`, set by `B2GuidePage part={n}` on parts 1 to 4). /ut/b clears it.
- Once a part has been opened, and until "My doctor will file it" is chosen on part 4, Your application shows Frame 9: card caption "Continue where you left off", title "Get the medical report", "You are on part n of 4: <part title>. We saved your answers.", button "Continue medical report"; Medical report row detail "Part n of 4: <part title>", tag "In progress" (primary, outlined), action "Continue". Both open part n.
- "My doctor will file it" still wins: Your application shows Flow 7 (Pending, Relevant persons suggested next).

### Guesses (check these)
- [ ] "In progress" starts as soon as part 1 opens, even if the participant goes straight back. Figma shows only the part 3 example.
- [ ] Part titles in the text come from the part page headings: "Start with the patient’s own doctor", "Get ready before the visit", "Go to the visits", "Find out who files the report".

## 22 Dec 2026 · Version A (current layout): My plan shows the real progress in the test

Asked for by Jes: after opening My plan, the page and the left menu said "2 of 4 done" (Your details and Relevant persons Done), while Your plan said "0 of 4 done". A/B test mission 3 sends participants to My plan, so both now say 0 of 4.

- Only when `UT_SCOPE_ON` is true (`utStepTwoContent` in `lib/check-if-it-fits/my-pages-logic.ts`). The Figma sample is still there with `?state=step-2`, and comes back when the switch is off.
- Medical report: "Not started" until the guide is opened, then "Not filed yet" with "See status", as before. The other three things are "Not started", in the left menu too.
- `/ut/a` now clears the saved left-menu progress, as `/ut/b` does for version B.

### Guesses (check these)
- [ ] "Start" on the rows opens Your plan (as "Continue" did), where each thing has its own Start button.

### Figma
Done 22 Dec: My plan in section 5347:65029 (screen 8, 5347:64767) shows 0 of 4 done, the three "Not started" rows, and no sample name. Not drawn in Figma: My plan before the guide is opened ("0 of 4 done. Start with the medical report. It takes the longest.", with a Medical report row "Usually 4 to 12 weeks, plus waiting time. · Not started · Start").

## 22 Dec 2026 · Version A (current layout): Your plan after "My doctor will file it on iFAMS"

Asked for by Jes for A/B test mission 5: Your plan (S06b) still told people to see the doctor and come back, after they had said the doctor will file the report. Version B says "You do not need to do anything for it now". Both versions now give the same message.

- `doctorWillFile` in `lib/check-if-it-fits/medical-report-guide-state.tsx`, set at step 4. Choosing another answer clears it. "Back to My plan" without an answer keeps the old S06b copy.
- Reply: "Your doctor will file the medical report on iFAMS. You do not need to do anything for it now. While you wait, start the other three things."
- Medical report card: "Your doctor will file the report on iFAMS. You do not need to do anything for it now. You can check the status in My plan." Button "Edit" (was "Continue") reopens step 4.
- Alert: "Select Edit on the medical report to change what the doctor said. You need to submit and pay within six months of the report date."
- Medical report status page: the left menu no longer marks Orders and documents as Done in the test.
- Figma updated the same day: section 5347:65029, screen 7 (5347:64629).

### Guesses (check these)
- [ ] Button label "Edit", as on the card after a report is added.
