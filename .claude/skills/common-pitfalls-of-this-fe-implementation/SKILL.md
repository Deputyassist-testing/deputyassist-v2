---
name: "common-pitfalls-of-this-fe-implementation"
description: "Project-specific mistakes already made once when turning Figma designs into SGDS code in this repo. Read before coding out any new Figma screen — these are not SGDS docs, they are traps found by comparing a rendered screen against its Figma reference pixel-by-pixel."
---

# Common pitfalls of this FE implementation

This repo is a Figma-to-prototype pipeline (see root `CLAUDE.md`). The first screen built this way (`/before-you-start`, from the DeputyAssist Figma file) looked "close enough" when judged from code alone, but a side-by-side screenshot diff against the actual Figma render turned up several real mismatches. None of these were typos — each one came from assuming an SGDS component's default look matches Figma's, without checking.

**Read this before starting a new screen. When you finish a screen, screenshot it next to the Figma reference and check this list still holds — add anything new you find.**

## 1. Badges and alerts default to a dark "emphasis" fill — pass `outlined` for the light/pastel look

`<SgdsBadge variant="...">` and `<SgdsAlert variant="...">` render a **solid, dark** background by default (`neutral-surface-emphasis`, `success-surface-default`, etc). Figma designs that show a pale, pastel chip or a light-grey info box are using the **outlined** variant, not the default.

```tsx
// Wrong — renders solid dark, not the pale pastel chip Figma shows
<SgdsBadge variant="success">Saved 2:14pm</SgdsBadge>

// Right
<SgdsBadge variant="success" outlined>Saved 2:14pm</SgdsBadge>
```

Same applies to `<SgdsAlert variant="neutral">` — add `outlined` for the light grey callout box, omit it only if Figma genuinely shows a solid dark block.

**Before using any badge/alert/similarly-"variant"-driven component, grep its compiled `.js` in `node_modules/@govtechsg/sgds-web-component/components/<Name>/<name>.js` for `[outlined]` in the CSS and check which one matches the Figma screenshot — don't assume the bare variant name is the light version.**

## 2. `SgdsLink` already renders its own external-link icon — never add one manually

`<sgds-link>` auto-appends an external-link arrow icon via a CSS `::slotted(a):after` rule on **every** slotted anchor, unconditionally — not just when `target="_blank"` is set. Manually adding `<SgdsIcon name="box-arrow-up-right" slot="rightIcon">` inside the anchor produces **two** external-link icons side by side.

```tsx
// Wrong — produces two icons
<SgdsLink>
  <a href="..." target="_blank">
    What a medical report is
    <SgdsIcon slot="rightIcon" name="box-arrow-up-right" />
  </a>
</SgdsLink>

// Right — SgdsLink adds the icon itself
<SgdsLink>
  <a href="..." target="_blank" rel="noopener noreferrer">
    What a medical report is
  </a>
</SgdsLink>
```

Read `sgds-components/reference/link.md` before using `SgdsLink` with icons — it documents that icon placement/sizing is automatic and should never be hand-added except for a genuinely different leading icon.

## 3. `SgdsTextarea` has a hard-coded 136px min-height, even with `rows={1}` and `resize="auto"`

The compiled component CSS sets `min-height: var(--sgds-dimension-136)` (136px) on the inner `<textarea class="form-control-group">`, overriding the shared form-control base height. Setting `rows={1}` or `resize="auto"` does **not** remove this — they control growth behavior, not the floor. If Figma shows a compact, single-line composer bar, the rendered component will look much taller than the design unless this is overridden.

No CSS part is exposed on this component (confirmed: `sgds-textarea.d.ts` declares no `exportparts`, and the skill doc says "No CSS styling modifications — custom properties and CSS parts are not exposed on this component"). The workaround is to override the `--sgds-dimension-136` custom property on a wrapper around just that one textarea instance — CSS custom properties pierce shadow DOM boundaries even when parts don't:

```tsx
<div style={{ flex: "1 0 0", "--sgds-dimension-136": "44px" } as CSSProperties}>
  <SgdsTextarea resize="auto" rows={1} ... />
</div>
```

Check `grep -rn "dimension-136" node_modules/@govtechsg/sgds-web-component/components` first to confirm no other component shares that token before scoping the override globally instead of to a wrapper.

## 4. Icon badges/avatars need an explicit `color`, or the icon renders in default dark text color

`<SgdsIcon>` has `color: inherit` — it does not pick up a sensible contrast color automatically when placed on a colored background. A circular icon badge with `backgroundColor: var(--sgds-primary-surface-emphasis)` (dark purple) will render its icon in the ambient dark text color unless `color: var(--sgds-color-fixed-light)` is explicitly set on the container.

```tsx
// Wrong — icon renders dark-on-dark, nearly invisible
<span style={{ backgroundColor: "var(--sgds-primary-surface-emphasis)" }}>
  <SgdsIcon name="star-ai" size="sm" />
</span>

// Right
<span style={{
  backgroundColor: "var(--sgds-primary-surface-emphasis)",
  color: "var(--sgds-color-fixed-light)",
}}>
  <SgdsIcon name="star-ai" size="sm" />
</span>
```

Any time an icon sits on a colored/dark fill (badges, avatars, buttons styled as plain divs rather than `SgdsButton`), set `color` explicitly and check it against the Figma screenshot — don't trust that it "just works."

## 5. Never assume a GT theme color "exactly matches" a Figma brand color — check the actual token values first

A prior pass imported `themes/gt/purple.css` and mapped it onto `--sgds-product-primary-*`, reasoning from eyeballing a screenshot that it was "an exact match" for the Figma brand color. It wasn't checked against real numbers and was measurably off (`gt-color-600 #8055BB` vs. the Figma file's actual `primary/color-default #5735df` — a real, visible hue/saturation difference).

Before theming:
1. Pull the Figma file's variables with `get_variable_defs` on the target node and read the actual hex values for `sgds/primary/color-default`, `sgds/primary/surface-emphasis`, `sgds/primary/surface-muted` (or equivalent brand tokens) — don't eyeball a screenshot.
2. Compare those hex values against **both** the SGDS default (unthemed) purple scale (`themes/root.css`) and each `themes/gt/<colour>.css` file.
3. Pick whichever is numerically closest. In this repo's case, the Figma file's brand purple turned out to be closer to SGDS's own **default** purple than to any GT theme — so no GT import or override was needed at all, and the override block in `globals.css` was deleted.
4. If a genuine custom override is still needed, override the full `--sgds-product-primary-100..900` scale (see `sgds-theming` skill) — never hand-pick one shade in isolation, since that breaks the ramp's internal consistency (hover/emphasis/muted states derive from the full scale).

## 6. A nested `SgdsRadioGroup`'s own change event bubbles into an outer radio group — `stopPropagation` on `click` alone is not enough

Every SGDS component event is dispatched via the shared `SgdsElement.emit()` helper with `{ bubbles: true, cancelable: false, composed: true }`, unconditionally — including a radio group's own `sgds-change` event, not just native DOM events like `click`. So a "reveal" block that renders a *second*, nested `SgdsRadioGroup` inside an option of an *outer* `SgdsRadioGroup` (e.g. "How are you related to the patient?" → select "I am their child" → reveals "Is the patient your mother or your father?", itself a radio group) will have the inner group's `sgds-change` bubble straight into the outer group's `onSgdsChange` listener too — overwriting the outer group's selected value with the inner one, and since the outer value no longer matches the option that renders the reveal, the reveal block closes and the outer selection appears to vanish.

A `click`-only `stopPropagation()` fix is **not sufficient** — it stops native click bubbling, but `sgds-change` is a separate custom event that bubbles independently of the click event's propagation path (`@lit/react`'s `createComponent` wires `onSgdsChange` via a plain `addEventListener` with no `event.target`/`composedPath()` filtering, so there's nothing on the listening side to guard against it).

```tsx
// Wrong (incomplete) — only stops native click bubbling
useEffect(() => {
  const node = ref.current;
  if (!node) return;
  const stop = (event: Event) => event.stopPropagation();
  node.addEventListener("click", stop);
  return () => node.removeEventListener("click", stop);
}, []);

// Right — must also stop the SGDS custom change event
useEffect(() => {
  const node = ref.current;
  if (!node) return;
  const stop = (event: Event) => event.stopPropagation();
  node.addEventListener("click", stop);
  node.addEventListener("sgds-change", stop);
  return () => {
    node.removeEventListener("click", stop);
    node.removeEventListener("sgds-change", stop);
  };
}, []);
```

Any time a reveal/nested block contains its own interactive SGDS form component (radio group, checkbox group, select, etc.) inside an outer one of the same type, stop that component's specific change event (`sgds-change`, `sgds-input`, …) on the wrapper, not just `click` — check the compiled component's `.js` for which event name it emits.

## 7. `SgdsTextarea` also draws its own internal border — don't just nest it inside another bordered wrapper

Separately from pitfall #3's height issue, `SgdsTextarea`'s shadow-DOM `.form-control-group` element draws its **own** `1px solid var(--sgds-border-color-default)` border (plus radius and background) via the shared `form-text-control.css` styles, independent of whatever wrapper div it sits in. If a composer/input bar wraps the textarea in its own div that *also* has a border + border-radius + shadow (a common pattern for a chat-input-style bar), the two borders nest and render as a visible double box — not a single clean pill.

Fix the same way as the height override: scope a `--sgds-form-border-width-default: "0"` custom-property override onto the wrapper around just that textarea instance.

```tsx
<div
  style={{
    flex: "1 0 0",
    "--sgds-dimension-136": "44px",
    "--sgds-form-border-width-default": "0",
  } as CSSProperties}
>
  <SgdsTextarea resize="auto" rows={1} ... />
</div>
```

Check `grep -rn "form-border-width-default" node_modules/@govtechsg/sgds-web-component` before scoping — other form components share this same token, so an override meant for one textarea instance should stay on a wrapper, not go global.

## 8. `SgdsTooltip`'s default trigger is `"hover focus"` — don't set `trigger="click"` unless Figma explicitly shows a click-to-open tooltip

Setting `trigger="click"` opts a tooltip **out** of hover-triggering entirely — it then only opens on click, not on mouse hover. For a glossary-term-style tooltip (dotted-underline term, definition on hover), leave `trigger` unset (defaults to `"hover focus"`) rather than copying a `trigger="click"` pattern from elsewhere in the codebase.

## 9. `href`-based navigation (`<a href>`, `router push` via a plain anchor) resets React Context state — use `router.push()` on an in-app button for Back/Continue

Any navigation that triggers a full `<a href="...">` page load (or Playwright's `page.goto()` in a test) throws away all client-side React state, including Context providers. If a flow's Back/Continue buttons need to preserve in-progress form state across steps, they must call Next.js's `router.push()` from an `onClick` handler on an actual `<SgdsButton>`, not render as a plain anchor — and when testing this in Playwright, drive it by clicking the real in-app button, not `page.goto()`, since `goto()` is itself a hard navigation and will falsely "prove" the bug is still there.

## 10. A sidebar sub-task list needs an explicit marker/active-state treatment — plain text rows silently drop Figma's status signal

Figma's sub-step list (the `DA/Left nav/Sub-step` component, 4412:939) marks each row's state with a marker, not just a label change. Since 27 Nov 2026 the markers are: **Current** = purple dashed circle with a soft purple fill (`--sgds-primary-color-default` stroke, `--sgds-primary-surface-muted` fill) plus bold purple label; **Not started** = grey dashed circle (`--sgds-color-subtle`); **Done** = purple `check-circle-fill`; **Waiting** = grey `clock`. Rendering the rows as plain text with only the status *label* changing ("You are here" vs "Not started") drops this distinction and the active item becomes indistinguishable at a glance.

The code lives in `SubStep` / `DashedCircle` in `components/check-if-it-fits/left-nav.tsx` — reuse it, don't redraw markers per screen. The dashed circle is an SVG (13.33px, 1.5px stroke, dashes 2.5/2) because a CSS `border: dashed` can't match Figma's dash length. Older Figma frames called these `marker · current` / `marker · todo` / `marker · waiting`; an earlier version used 6px dots.

## 11. Don't invent a sidebar status value that isn't in the Figma file's actual status set for that row — audit every screen, not just a couple

A later pass introduced a `medicalReportStatus="not-filed-yet"` prop override on 8 guide/branch screens, on the assumption that "any screen past the initial plan view should show the medical report as not yet filed." Auditing every one of the ~13 new screens against the Figma XML showed this was wrong for all but one of them (`S06b`, the "back to plan while waiting" overview) — every other guide/branch step screen shows the medical report row as `"You are here"` in the sidebar, matching the shell's existing default.

Don't generalize a status prop's correct value from one or two screens and assume it holds for the rest of a bulk-generated set — grep every occurrence of the Figma node that drives that prop (e.g. `Sub-task · Medical report · <status>`) and map each one to its specific parent screen before setting the prop on every caller.

## 12. A "user message" chat bubble echoing the prior navigation action appears on nearly every guide/branch screen — easy to miss if you only check the assistant's reply

Every screen in the `medical-report-guide` flow (S06c/d/e steps, S06f upload, and S06b's "back to plan") shows a right-aligned grey rounded bubble between the progress bar and DeputyAssist's reply, echoing the button/answer that led to that screen (e.g. `"Start here"`, `"I will file it myself on iFAMS"`, `"The doctor says they can still make their own decisions"`, `"Upload medical report"`, `"Back to My plan"`). The *first* arrival at a section (e.g. S06a, before anything has been clicked) has no such bubble — it's conditional on there being a prior action to echo, not unconditional chrome.

It's easy to build the "assistant message" block correctly (avatar, name, reply text) and still miss this entirely, because it's visually quieter than the badges/alerts callouts covered elsewhere in this list, and nothing about the component tree "looks broken" without it — the page still renders, lint/typecheck still pass. The only way this surfaced was screenshotting an early screen next to its Figma node and noticing an entire chat turn was missing. Grep the Figma XML for `User message` frames and their child `text` nodes to get the exact copy per screen — don't guess at phrasing from the chatMessage reply alone.

## 13. `SgdsInput` defaults its `placeholder` property to the literal string `"placeholder"` — always pass an explicit `placeholder` (even `""`)

The compiled `sgds-input.js` sets `this.placeholder = "placeholder";` in the component's own constructor — a real default value, not an empty/unset one. Any wrapper (like this repo's `TextField` in `components/form/fields.tsx`) that forwards an optional `placeholder` prop without defaulting it will render the literal word **"placeholder"** inside every empty input, looking exactly like real typed text in a screenshot. This is easy to miss because it reads as plausible UI chrome, not an obvious bug — it only became visible by screenshotting a specific field (NRIC number) and reading the text that was "in" it.

```tsx
// Wrong — SgdsInput's own default leaks through when no placeholder prop is passed
<SgdsInput label={label} name={name} value={value} ... />

// Right
<SgdsInput label={label} name={name} value={value} placeholder="" ... />
```

`SgdsSelect` and `SgdsDatepicker` do **not** have this bug (`SgdsSelect`'s placeholder only renders via `ifDefined(this.placeholder)`, so it stays unset by default) — this is specific to `SgdsInput`. Grep `grep -n "this.placeholder" node_modules/@govtechsg/sgds-web-component/components/*/sgds-*.js` on any new text-input-like component before trusting its unset default is actually empty.

## 14. Playwright's `page.goto()` resets in-memory React Context state — don't use it to "jump into" a step that depends on a prior step's Context value

Building directly on pitfall #9: this bites test scripts specifically, not just app navigation. A click-through test that sets some Context value via one page (e.g. selecting "Yes" on a radio question) and then uses `page.goto()` to jump to a *different* route tree to continue the flow will silently lose that value — the full page load tears down and remakes every Context provider from its defaults. The downstream page's conditional logic (e.g. "show step 3 of 3 only if otherDeputy === 'yes'") will then read the reset default instead of the value the test just set, and the test fails in a way that looks like an app bug but is actually a test-script design flaw.

The fix isn't always "use `router.push()` instead" — that only works if a real, wired, client-side-navigable path exists between the two points in the app. If no such path exists yet (e.g. the main Q&A flow and a separate guide sub-flow aren't cross-linked), don't fabricate a fake client-side route through `page.goto()` chaining — either test the downstream step in isolation via direct navigation (accepting its Context defaults), or skip the cross-flow assertion until the app itself grows a real connecting link.

## 15. A group's "+ Add X" action matches the `ghost`/text-link style used for Edit, not the bordered `outline` button style

Figma's relevant-persons overview screen (S07a) renders every section-level add action ("Add details", "Add a child", "Add a sibling", "Add a person", "Add a care home") as a plain purple text link with a leading `+` icon and no border — visually identical in weight to the row-level "Edit" action, which already correctly used `SgdsButton variant="ghost"`. A first pass gave the group-level add actions `variant="outline"` instead, producing a bordered button that looks heavier/more prominent than Figma shows. This is an easy mistake to repeat because `outline` "looks reasonable" for a secondary action in isolation — the only way to catch it was a side-by-side screenshot showing a border where Figma has none.

```tsx
// Wrong — renders a bordered button, heavier than Figma's plain text link
<SgdsButton variant="outline" ariaLabel="Add a sibling" onClick={...}>
  <SgdsIcon slot="leftIcon" name="plus" />
  Add a sibling
</SgdsButton>

// Right — matches the same borderless treatment as "Edit"
<SgdsButton variant="ghost" ariaLabel="Add a sibling" onClick={...}>
  <SgdsIcon slot="leftIcon" name="plus" />
  Add a sibling
</SgdsButton>
```

Don't confuse this with the page-level `Back` button, which genuinely is `outline` (bordered) in the same screen — the distinction is row/group-level add-or-edit actions (ghost) vs. page-level primary/secondary navigation (outline/primary).

## 16. Re-derived legal/declaration copy from an earlier cached export can silently drift from the live Figma file — re-pull `get_design_context` for text-heavy legal screens, don't reuse a stashed `.tsx` dump

The Check-and-confirm screen (S07d)'s declaration block was first built from a cached Figma `.tsx` export that showed 3 combined declaration statements. By the time the screen was actually implemented, the live Figma file had been edited to 5 separate, more narrowly-scoped statements (no living spouse / no living children / no living siblings / no other relevant persons / consent-sharing & email notice), plus a "Read each declaration… tick all 5" helper line and a bordered grey card wrapper around the whole declaration group — none of which existed in the stale cached version. The screen still rendered, lint/typecheck still passed, and the visual shape (a list of checkbox tiles) looked plausible — only a screenshot-vs-screenshot comparison caught that the actual legal text and count were wrong.

For any screen carrying word-for-word legal/declaration/consent copy (the kind a designer or legal reviewer will check character-by-character), re-run `get_screenshot` and, if needed, `get_design_context` against the live node right before implementing — never trust a `.tsx`/`.json` export cached from an earlier research pass, since the Figma file can change between when it was cached and when the screen actually gets coded.

## 17. `SgdsTableCell` lays out its children as flex items — wrap mixed inline text in one `<p>`

A table cell with plain text plus an inline element (a glossary term, a link) breaks the sentence into side-by-side columns ("you have been" | "discharged" | "."). Put the whole sentence inside a single `<p>` in the cell. Set the font size on that `<p>` too: Figma's requirement tables use 14px.

## 18. `SgdsTooltip` adds visible spaces around its trigger and forces 16px on it

Its host is `display: contents`, so whitespace in its shadow template shows as real spaces ("deputy ." / "( LPA )"), and the slot resets the trigger to `--sgds-font-size-label-md` (16px). `GlossaryTerm` now zeroes that token on a wrapper span to remove the spaces, and takes `size="sm"` for 14px text. Wrap a term and the punctuation after it in a `white-space: nowrap` span so the full stop does not wrap onto its own line.

## 19. A space typed after a `GlossaryTerm` can vanish ("assetsyou will")

The tooltip's shadow whitespace collapses with the next real space. `GlossaryTerm` now wraps itself in an `inline-block` span, which fixes it. Side effect: a two-word term ("relevant persons") wraps as one unit. Use `size="heading"` inside 24px question titles, `size="sm"` in 14px text.

## 20. The SGDS radio/checkbox host box is taller than its circle

In a label-left tile it made every tile about 10px taller than Figma's 68px. Wrap the control in `endControlBoxStyle` (a 20px-high flex box). The `TileRadioGroup` / `TileCheckboxGroup` `controlPosition="end"` option already does this.

## 21. `SgdsTooltip` flickers on hover (opens and closes in a loop)

SGDS renders the bubble in the text flow for one frame before positioning it. The sentence shifts, the term leaves the cursor, `mouseleave` hides it, and the loop repeats. `GlossaryTerm` adds `.tooltip{position:fixed;top:0;left:0;pointer-events:none}` to the tooltip's shadow root (adoptedStyleSheets) to fix it. Also keep enter animations on `backwards` fill, not `both`: a transform left applied by an animation makes the card the containing block for the fixed bubble, so the bubble lands in the wrong place.

## 22. SGDS reboot.css adds top and bottom margins to every `<li>` and an icon after every `a[target="_blank"]`

`css/sgds.css` (reboot) gives each `li` a margin (`--sgds-list-spacing-md`) and draws an "opens in new tab" mask icon after any anchor with `target="_blank"` — including plain anchors, not just `SgdsLink`. Figma's guide lists have no space between items (24px line height), and some new-tab links have no icon (e.g. "See an example of Form 61", file preview links, the Form 61 download link). `marginBottom: 0` alone is not enough (the top margin stays): set `margin: 0` on each `li` (`GuideBulletList` does this), and add `className="da-no-external-icon"` (globals.css) to new-tab links Figma draws without the icon.

## 23. `SgdsAlert outlined` text colour comes from `--sgds-body-color-default`, not `--sgds-alert-color`

The outlined alert sets `--sgds-alert-color` on its inner `.alert` element, so overriding `--sgds-alert-color` on the host does nothing. To get Figma's grey (color-subtle) alert text, set `--sgds-body-color-default: var(--sgds-color-subtle)` on the `SgdsAlert` host (see the My plan alerts).

## General rule: screenshot-diff every screen against its Figma reference before calling it done

Typecheck, lint, and "zero console errors" catch code-level problems. They do not catch component defaults that render differently than the design — wrong variant, wrong fill, missing override, duplicated decoration. The only way those surface is a direct visual comparison:

1. `get_screenshot` (or `get_design_context`'s screenshot) on the Figma node.
2. A real browser screenshot of the running page (Playwright) at the same viewport width.
3. Look at them side by side, not sequentially from memory — open both images in the same turn and compare specific regions (badges, icons, spacing, color).

This is slower per-screen than skipping it, but catching one wrong variant now is cheaper than catching the same wrong variant repeated across ten bulk-generated screens later.
