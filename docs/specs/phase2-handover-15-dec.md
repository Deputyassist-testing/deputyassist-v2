# Phase 2 handover to dev · screens designed or changed 14–15 Dec 2026

For: Leyi (dev). From: Jes (design).
Figma file: "2026-09 - DeputyAssist v1" (file key `OWswPa7C38vncOl8RZRWow`).
Figma page: 🚧 [Jes WIP 14 Dec] After judges - second cut (node `5013:49557`).
Repo: `lchen7809/da-fe-figma`. **The coded prototype has not been updated for anything in this file.** Every ticket below needs coding.

Sources behind the design: the district judges' walkthrough transcript (3 Dec), the iFAMS mock site, and the feedback log (rev 51). Ticket numbers (P2-xx) are from the Release plan tab. Feedback numbers (FB-xxx) are from the Feedback tab.

## How to read this file

- **Figma is the source of truth** for layout, copy and states. This file says what changed, where, and what dev must do or wait for.
- Node IDs are given so you can open each frame in Dev Mode.
- "Blocked" means do not build until the open question is answered.
- Section 11 lists everything dev must do in one place.

## 1. Index of tickets

| Ticket | What it is | Figma section | Status | Dev can build? |
|---|---|---|---|---|
| P2-02 (FB-013, FB-037) | "Not involved at all" option | Check if it fits, Family consent | In Figma | Yes, but wording to confirm |
| P2-03 (FB-048) | Reason: lacks mental capacity | Family consent, Documents and waiting | In Figma | Yes |
| P2-04 (FB-012) | Reason: practice direction warning | Family consent | In Figma | Yes, but wording to confirm |
| P2-05 (FB-023) | Up to 2 deputies, 2 successor deputies | Check if it fits, Family consent, Documents | In Figma | Partly (iFAMS applicant 2 fields open) |
| P2-06 (FB-009, FB-040) | Medical report timing | Medical report, Documents, Fill and submit | In Figma | Partly (needs report date from iFAMS) |
| P2-07 (FB-011, FB-050) | Special-school medical reports | Medical report, Documents, Fill and submit | In Figma | **Blocked** on Judiciary |
| P2-08 (FB-075) | Prompt to add more, no AI rewriting | Family consent | In Figma | Yes |
| P2-09 (FB-043) | Bank accounts and joint-account note | Orders | In Figma | Yes |
| Cross-cutting | Examples go in hint text, not placeholders | All screens with fields | Done in Figma | Yes |
| Cross-cutting | Numbers one to nine spelled out | All screens | Done in Figma | Yes |
| Cross-cutting | Two links removed | Family consent, Documents | Done in Figma | Yes |

## 2. P2-02 · "Not involved at all" option (FB-013, FB-037)

**What changed**

- Check if it fits, question S04-6 (close family consent) has a sixth tile: "Someone is not involved in the patient's care at all".
  - Frames: S04-6 · Close family consent `5013:49875`, S04-6 · Error · Continue without an answer `5013:51930`.
  - "Why we ask" now says: "Someone who visits the patient, even only on weekends, is involved in their care."
  - **Check if it fits stays a short questionnaire.** The tile has no panel, no box and no error for a missing reason. Nothing is prefilled into the later screen.
- The reason is asked only in Family consent, screen S07c-2 (`5013:61681`, error `5013:61806`).
  - Required text box. A note shows above it: "Visiting the patient counts as being involved, even if it is only on weekends."
  - Hint: "For example, when you last had contact, and whether they share any bank accounts or property with the patient."
- Option renamed to "They are not involved in the patient's care at all" on nine frames in Family consent.

**Dev must**

- Add the sixth answer to the S04-6 data and to anywhere answers are shown. S05-v3 (Consent row and edit drawer) must show the sixth answer. Design for that row is still open (S04-6-06).
- Make the S07c-2 reason box required.

**Archived, do not build:** S04-6 · State · Not involved picked `5022:48951`, S04-6 · Error · Reason not typed `5022:49237`, S07c-2 · State · Reason from your earlier answer `5022:49624`. They sit in the section "Archive · 15 Dec 2026 · P2-02 follow-up fields removed from S04-6" (`5051:49575`).

**Open**

- Judiciary: the wording "not involved … at all".
- iFAMS character limit for the S07c-2 reason (ALL-01).

## 3. P2-03 · Reason: lacks mental capacity (FB-048)

**What changed**

- Option text "They cannot make decisions" is now "They lack mental capacity". Nine live frames: S07c, S07c-1, S07c errors, S07c-2 and error, S07e, S07e-2.
- New frame S07c-3 · Add a sibling · Lacks mental capacity `5053:49527`. Neutral SGDS alert, no title: "Being old does not on its own mean a person lacks mental capacity. The court needs a memo or report from their doctor that says so. We will add it to your documents list."
- **No upload in S07c.** iFAMS takes the proof inside the combined supporting document.
- New frame S09a · State · Doctor's memo for a relevant person `5053:50696`. Row: "Doctor's memo or report for Tan Mei Hua", description "Shows that Tan Mei Hua lacks mental capacity, so they cannot give consent." The user can still submit without it (24 Nov rule).

**Dev must**

- Add the documents-list row when a relevant person has this reason.
- Use the same reason order as iFAMS: lacks mental capacity, is deceased, not involved in the patient's care at all, not contactable, under 21, consent not required under the practice direction. The Figma options already follow this order.

**Open**

- Judiciary: what proof counts (memo, letter, report) and any date limit.
- "Is deceased" also needs documentary evidence on iFAMS (a death certificate). No ticket yet.
- The person card tag on S07a for these reasons is not designed (S07a-02).
- A3c and A5 iFAMS previews are unchanged, because the sample data has no person with these reasons.

## 4. P2-04 · Practice direction warning (FB-012)

**What changed**

- Option text is now "Consent is not needed under a practice direction" (iFAMS says "Consent is not required under the PD"). Nine frames. This also covers FB-049.
- New frame S07c-4 · Add a sibling · Practice direction (warning) `5053:49882`.
  - SGDS Alert, warning. Title "Check before you pick this". Text: "This is only for some special school cases. If it does not apply to this person, they will need to sign a printed consent form. This can delay your application by 3 days or more."
  - Required SGDS Checkbox: "I have checked that this applies to this person".
- New frame S07c-4 · Error · Not confirmed `5053:50261`. Checkbox invalid. Text: "Confirm that this applies to this person, or pick another reason." It uses the SGDS feedback text style and the danger colour.

**Design decisions**

- Inline warning, not a pop-up. A pop-up that opens on a radio pick moves focus without warning for screen reader users.
- Generic wording ("this person", not the name), so it works for every relative type.
- No extra "Which practice direction applies?" field for now (S07c4-06, Later).

**Prototype links in Figma (P2-03 and P2-04)**

- Reason option 1 (lacks mental capacity) goes to S07c-3. Option 6 (practice direction) goes to S07c-4. This is set on S07c, S07c-1, the S07c error, S07c-2 and the new frames.
- Options 3 and 4 inside the new frames go back to S07c-2 and S07c.
- "Add sibling" on S07c-4 goes to the S07c-4 error frame.

**Dev must**

- Build it inline. Do not open it as a modal.
- Block adding the person until the checkbox is ticked. The error appears on the checkbox.

**Open**

- Judiciary: who the practice direction covers. "Some special school cases" is a placeholder. Austin is asking Shane (FB-097).
- "3 days or more": the judges said it is usually much longer. The number may be dropped.

## 5. P2-05 · Up to two deputies and two successor deputies (FB-023)

**Rules**

- A deputy can have one other deputy at most.
- Up to two successor deputies: a first and a second.
- Successor deputies meet the same requirements as deputies.
- Successor documents: NRIC and birth certificate. A spouse gives a marriage certificate.
- Jointly versus jointly and severally: link to Ask.gov, no extra wording in the grounds of application.

**What changed**

- S04-7 Why we ask (default, Yes and error frames): adds "You can have 1 other deputy at most, and name up to 2 successor deputies later." Link under it: "Can the court appoint more than one deputy? (Ask.gov)". Link: https://ask.gov.sg/sgcourts/questions/cmjtcty0p00d58sfxbqh7qlr5. Use the SGDS Link with the trailing external icon.
- S06i: the same link under "How will you and the other deputy make decisions?".
- Successor hint on S07b, S07b successor state, S07e-1, S07g-1, S07h, S07i: "This is called a successor deputy. They must meet the same 4 requirements as a deputy. You can name up to 2: a first and a second. The court decides if this person can take over."

**New frames**

| Frame | Node |
|---|---|
| S07b · Error · Successor place not picked | `5063:50409` |
| S07b · Error · Successor place already taken | `5063:50801` |
| S07b · Error · 2 successor deputies already named | `5063:51199` |
| S07a · State · Successor deputies named (purple badge "Successor deputy · First") | `5063:51602` |
| S06i · Error · Missing details | `5063:51938` |
| S09a · State · Successor deputy documents | `5063:52349` |

Errors follow the S04-7 pattern: icon and red text above the options, tiles invalid. The options stay active.

**Open (blocking some work)**

- Can the other deputy also be a successor deputy? Not confirmed.
- iFAMS applicant 2 fields (Leyi and ServiceSG). The iFAMS fill screens still show one applicant.
- What happens if the user changes S04-7 from Yes to No after S06i is filled.
- P2-11 (relationship options for the second deputy) is not done here.
- No prototype links added.

## 6. P2-06 · Medical report timing (FB-009, FB-040)

**Rules shown** (judges, 3 Dec)

- Examination to report: within one year. If there was more than one examination, the last one counts.
- Report to full filing, including payment: within six months of the **report date**.
- The court's leniency is not published, so it is not shown.

**What changed**

- S06c-v2 Step 4 `5013:55527`: new SGDS neutral Alert, title "Two time limits", above the "who files" buttons.
- S06c-v2 Step 3 `5013:55402`: "The doctor needs to examine the patient within one year before writing the report. If they examined the patient more than once, the last examination counts."
- "Submit and pay within six months of the report date" on S06a (two frames), S06b, S06j, S06d-v2 Step 4.
- Upload checklists (S06f x6, S09g, S09h, S09j): new line "Is based on an examination within one year before the report date". S09i: new check tile.
- S09d, S09f, S09f-2: "Report dated 20 October 2026. Submit and pay by 20 April 2027."
- A3f: "Valid until" is now "Submit and pay by", with "20 April 2027. That is six months from the date on the report."
- A4: alert title "Submit and pay by 20 April 2027".
- A7: "Pay by 20 April 2027. Your application is not complete until you pay. Do this after everyone has given consent. You will see the amount on iFAMS."
- New frame A4 · State · Less than four weeks left `5066:51856`. SGDS Alert, warning.

**Dev must**

- **The deadline is report date plus six months.** iFAMS must give us the report date, not only the date it was filed.
- Rename the left-nav step "Prepare 4 things" to "Prepare four things".

**Open**

- S06-T09: what to tell users after the six months have passed. To confirm with the judges (Austin).
- A7: "Do this after everyone has given consent" may clash with the pay-by date if consent takes long. Check with Austin.
- The payment screen in the flow is B-02 and is blocked on Leyi.

## 7. P2-07 · Special-school medical reports (FB-011, FB-050) · BLOCKED

**Do not build until the Judiciary confirms.** The judges did not say whether the three-year window can be shown on screen.

**Rules**

- The special-school question only shows when the applicant is the patient's **parent or sibling** (answer on S04-1).
- The window is three years, not six months.

**New frames**

| Frame | Node |
|---|---|
| S06-0 · Where is the medical report from (parent or sibling only) | `5066:52042` |
| S06-0 · State · Special school picked | `5066:52307` |
| S06-0 · Error · Continue without an answer | `5066:52597` |
| S06a · State · Special school report | `5066:52901` |
| S06f · State · Special school report | `5066:53041` |
| S09d · State · Special school report filed | `5066:53471` |
| A4 · State · Special school report | `5066:53726` |
| Note · AI replies on special-school reports (rules and three samples) | `5066:53906` |

**Copy**

- Options: "A doctor at a hospital, clinic or polyclinic" / "A special school the patient attends or attended". The options do not mention the time limit.
- Alert after picking the school: "The court may accept a medical report from a special school for up to three years after it was written."
- Error: "Select where the medical report is from."
- A4: "Submit and pay by 20 October 2029. That is three years from the date on the medical report, as it is from a special school."
- Pay-by date on S09d is report date plus three years.

**AI rules** (see the note frame)

- Never offer the exception first. No comparison with other reports.
- Use three years only after the flag is set, or after the user mentions a special school and confirms it.
- Parent or sibling only.
- Do not explain why. Point to the court and "Get help from a person".

**Open**

- Judiciary: can the three years be shown? Does it count from the report date or the filed date? Does the one-year examination rule still apply?
- Can DeputyAssist see which school was picked in iFAMS (Leyi and Austin)?
- The "Not sure who wrote it" path is not designed.
- No prototype links added.

## 8. P2-08 · Prompt to add more, no AI rewriting (FB-075)

**What it is.** On the Family consent reason boxes, a reminder panel asks the user whether they want to add more detail. **AI never writes or changes the text.** Scope for now: the two Family consent reason boxes (not involved, cannot reach). Part 5, the order "why" boxes and the S07d Additional information box are Later.

**New frames** (section Family consent, Layer 4, y 9159)

| Frame | Node | Label |
|---|---|---|
| S07c-2 · State · Prompt to add more (not involved) | `5087:52828` | `5087:52948` |
| S07c · State · Prompt to add more (cannot reach) | `5087:53210` | `5087:53330` |
| S07c-2 · Loading · Checking your answer | `5087:53598` | `5087:53718` |
| S07c-2 · Chat · Asked the AI to write the reason | `5087:53988` | `5087:54361` |

**Pattern.** Reuses the "Suggested fixes" panel from A3d and S08e. No new pattern.

- Title: "The court may want to know more".
- Intro: "Based on what you said earlier, the court may want to know more about this:" then topic bullets.
- Question: "Do you want to add it? This is a reminder. It is not legal advice."
- Buttons: "Continue without adding" (outline) and "Add to my answer" (primary).
- Text 14px, title 16px.
- **Accessibility:** `role="status"`, announced politely. Do not move focus.

**Behaviour**

- The prompt shows once per box, on Add sibling.
- The loading frame uses the button State=loading. The prototype moves to the prompt after 1.5 seconds.
- "Continue without adding" on both prompt frames goes to S07a · State · Sibling added · Cannot be reached (`5013:59100`).
- Topics (to confirm with the Judiciary): not involved: last contact, shared bank accounts or property. Cannot reach: how they tried, and when.

**Left out on purpose**

- The weekend-visits reminder (S07P-13) is Later. The weekend note already shows above the box on S07c-2.

**Open**

- Whether to add a spelling check to these boxes (S07P-14).
- Judiciary to confirm the topic lists.

## 9. P2-09 · Bank accounts and joint-account note (FB-043)

**Decision.** Do not tell users they can add "as many as they need". It invites long lists that are hard to put into the real iFAMS.

**Already existed.** Every bank order repeats with "Add another", with no cap. The remove icon shows from Account 2 onwards (S08m shows three accounts). The share hint covers joint accounts. S08l asks for a reason and the joint holders' agreement when the share is under 100%.

**Changed**

- New joint-account note, SGDS neutral alert, no title: "For a joint account, the court usually asks for the patient's money to be moved into an account in their name only."
- Where: at the top of "Reason and consent (share under 100%)" on S08l `5013:63192`, and on S08e v3 · All orders ticked, with details · Bank accounts `5013:70079`.

**Open**

- Joint-account wording. Whether to point users to "Close an old account and move the money to the new one" (Judiciary).
- Ask "Is this a joint account?" for each account? Left out for now.
- Many accounts into iFAMS fields (Leyi, B-07 / FB-081).
- A total over $80,000 is P2-01 (Stretch), not here.

## 10. Changes across all screens

### 10.1 Examples go in hint text, not placeholders

- One pattern only: the example sits in the hint text under the field. **Placeholders are off.** Examples start "For example," (not "E.g." and not "For example:").
- 106 SGDS Input and Text area fields changed. 26 of them already had a hint, so the example comes after it. Eight older hints were changed from "For example:" to "For example,". Long "why" examples are cut to their first two sentences.
- 28 text areas (mostly "Why you need these orders") use a cut-down component with no hint slot. In Figma they are wrapped in "Field · … (box + hint)", with an SGDS hint text layer 8px below the box. **In code, use the normal SGDS hint slot.**
- Why: a placeholder disappears on the first keystroke. Placeholder grey often fails 4.5:1 contrast (WCAG 1.4.3). Screen readers do not reliably read placeholders, and hint text is linked to the field (WCAG 3.3.2). Many users are 60 or older, and an example inside a box can look already filled in.
- Known gap: on error-state text areas without a hint slot (for example S07c-1 error), the hint sits below the red error message.

### 10.2 Numbers

- One to nine are spelled out in sentences and titles. Examples: "Prepare four things", "the other three things", "within six months", "all four requirements", "the court's three questions", "Show six more".
- Numerals stay for counters and progress ("2 of 4 done", "Question 5 of 7"), step and part numbers ("Step 2"), order badges ("9 orders"), file counters, dates, addresses, ranges ("4 to 12 weeks"), money, and court wording.
- "12 months" is written as "one year" in the P2-06 copy.
- 427 changes in total. Check the code for the same strings.

### 10.3 Two links removed

- **"When court rules say consent is not needed."** It never had a URL. The Judiciary has not named the Practice Direction, and the judges said Practice Directions are not "rules".
  - Removed from eight frames: S07c, S07c-1, S07c-1 Error, S07c Error · What you tried not typed, S07e, S07e-2, S07c-2, S07c-2 Error.
  - **Dev: remove the link and the `COURT_RULES_CONSENT_URL` constant** from the S07c consent reasons.
- **"Download document checklist (PDF, 1 page)".** The PDF has not been designed.
  - Removed from six Documents and waiting frames: S09a first visit, S09b coming back later, S09a Loading after "See status", S09b Loading after "See status", S09a State 2 deputies, S09a State Doctor's memo.
  - **Dev: remove the link** from the code.

## 11. Dev checklist

1. Add the sixth S04-6 answer and show it wherever answers are listed (P2-02).
2. Make the S07c-2 reason box required, with the weekend note and hint (P2-02).
3. Rename the S07c reason options. Put them in the iFAMS order (P2-03, P2-04).
4. Build S07c-3 (lacks mental capacity alert) and the S09a doctor's memo row (P2-03).
5. Build S07c-4 inline warning with the required checkbox and error. No modal (P2-04).
6. Add the Ask.gov link on S04-7 and S06i. Add the successor deputy copy, badge, errors and documents row (P2-05).
7. Use report date plus six months for every "submit and pay by" date. Needs the report date from iFAMS (P2-06).
8. Build the "Two time limits" alert, the new checklist lines and the "less than four weeks" state (P2-06).
9. Rename "Prepare 4 things" to "Prepare four things" (P2-06).
10. **Do not build P2-07** until the Judiciary answers.
11. Build the "add more" reminder panel with `role="status"` on the two Family consent boxes (P2-08).
12. Add the joint-account note on S08l and the bank accounts ticked state (P2-09).
13. Move field examples from placeholders to hint text everywhere. Spell out one to nine in copy (section 10).
14. Remove `COURT_RULES_CONSENT_URL` and the court-rules link. Remove the document checklist link (section 10.3).

## 12. Open questions by owner

| Owner | Question |
|---|---|
| Judiciary (via Austin) | Wording "not involved … at all". What proof counts for "lacks mental capacity". Who the practice direction covers, and the "3 days or more" line. Can the three-year special-school window be shown, and from which date. Topic lists for the "add more" panel. Joint-account wording. What to tell users after six months. |
| Leyi (dev) and ServiceSG | Report date from iFAMS. iFAMS applicant 2 fields. Many bank accounts into iFAMS fields (B-07). iFAMS character limit for the S07c-2 reason. Can we see the school picked in iFAMS? Payment screen B-02. |
| Austin (PM) | Can the other deputy also be a successor? "Do this after everyone has given consent" against the pay-by date (A7). |
| Jes (design) | S05-v3 Consent row and edit drawer for the sixth answer. S07a person card tag for the new reasons. "Not sure who wrote it" path (P2-07). Behaviour if S04-7 changes from Yes to No. |

## 13. What this file does not cover

- No prototype links were added for P2-05 and P2-07.
- Other Figma pages (design freeze, dev reference) were not changed.
- Payment (B-02) and the iFAMS applicant 2 screens are not designed yet.
- Phase 2 tickets P2-01, P2-10 to P2-28 are not covered here. P2-11 to P2-28 have no hours yet.
