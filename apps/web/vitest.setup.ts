import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/react";

// Raise Testing Library's default `findBy*`/`waitFor` timeout (1000ms) to
// absorb the cold-`dynamic()`-import latency on a component's first render
// in a test — the real cause of flakes observed on `SgdsButton`/`SgdsInput`/
// etc., not an actual bug in the components under test.
configure({ asyncUtilTimeout: 5000 });

// SGDS's lit-based web components (SgdsInput, SgdsRadioGroup, ...) render
// their visible content — labels, the native <input>/<label> pair, invalid-
// feedback text — inside a real, open ShadowRoot. None of that content is
// exposed via a <slot>, a mirrored ARIA attribute, or any other light-DOM-
// visible mechanism; it only exists inside `element.shadowRoot`.
//
// @testing-library/dom's queries (`findByLabelText`, `findByText`, ...) walk
// `container.querySelectorAll(...)`, and plain DOM querySelectorAll does not
// cross shadow boundaries, even for `{ mode: "open" }` roots. Verified
// directly against this exact component: after rendering
// `<SgdsInput label="Name" .../>`, `document.querySelectorAll("input")` and
// `document.querySelectorAll("label")` both return 0 matches, while
// `sgdsInputEl.shadowRoot.querySelector("label")` finds the real, rendered
// `<label>Name</label>`. So without intervention, no test can ever find
// SGDS-rendered form content via Testing Library's standard queries,
// regardless of how the React wrapper around it is written.
//
// This patches `querySelectorAll`/`querySelector` on `Element`, `Document`,
// and `DocumentFragment` (the interface `ShadowRoot` implements) — test
// environment only, never shipped to the app bundle — to recursively
// traverse into *open* shadow roots, matching the "flattened tree" browsers
// use for rendering and accessibility. This lets Testing Library's real
// DOM-walking queries (and the standard `<input>.labels` / `<label for>`
// association they rely on) work correctly against real, unmocked SGDS web
// components, rather than requiring every test to manually reach into
// `element.shadowRoot`.
function patchShadowPiercingQueries() {
	const originalElementQSA = Element.prototype.querySelectorAll;
	const originalElementQS = Element.prototype.querySelector;
	const originalDocumentQSA = Document.prototype.querySelectorAll;
	const originalDocumentQS = Document.prototype.querySelector;
	const originalFragmentQSA = DocumentFragment.prototype.querySelectorAll;
	const originalFragmentQS = DocumentFragment.prototype.querySelector;

	function originalQuerySelectorAll(
		root: ParentNode,
		selector: string,
	): Element[] {
		if (root instanceof Document) {
			return Array.from(originalDocumentQSA.call(root, selector));
		}
		if (root instanceof DocumentFragment) {
			return Array.from(originalFragmentQSA.call(root, selector));
		}
		return Array.from(originalElementQSA.call(root as Element, selector));
	}

	function shadowHostsOf(root: ParentNode): Element[] {
		return originalQuerySelectorAll(root, "*").filter(
			(el) => el.shadowRoot !== null,
		);
	}

	function deepQuerySelectorAll(root: ParentNode, selector: string): Element[] {
		const direct = originalQuerySelectorAll(root, selector);
		const nested = shadowHostsOf(root).flatMap((host) =>
			deepQuerySelectorAll(host.shadowRoot as ShadowRoot, selector),
		);
		return [...direct, ...nested];
	}

	function deepQuerySelector(
		root: ParentNode,
		selector: string,
	): Element | null {
		return deepQuerySelectorAll(root, selector)[0] ?? null;
	}

	Element.prototype.querySelectorAll = function (selector: string) {
		return deepQuerySelectorAll(this, selector) as unknown as ReturnType<
			typeof originalElementQSA
		>;
	};
	Element.prototype.querySelector = function (selector: string) {
		return deepQuerySelector(this, selector) as ReturnType<
			typeof originalElementQS
		>;
	};
	Document.prototype.querySelectorAll = function (selector: string) {
		return deepQuerySelectorAll(this, selector) as unknown as ReturnType<
			typeof originalDocumentQSA
		>;
	};
	Document.prototype.querySelector = function (selector: string) {
		return deepQuerySelector(this, selector) as ReturnType<
			typeof originalDocumentQS
		>;
	};
	DocumentFragment.prototype.querySelectorAll = function (selector: string) {
		return deepQuerySelectorAll(this, selector) as unknown as ReturnType<
			typeof originalFragmentQSA
		>;
	};
	DocumentFragment.prototype.querySelector = function (selector: string) {
		return deepQuerySelector(this, selector) as ReturnType<
			typeof originalFragmentQS
		>;
	};
}

patchShadowPiercingQueries();

// jsdom 31's `ElementInternals` implementation only covers `shadowRoot`,
// `labels`, and the ARIA-reflection mixin properties. It has no support at
// all for the form-participation portion of the spec: `setFormValue`,
// `setValidity`, `checkValidity`, `reportValidity`, `.validity`,
// `.validationMessage`, `.willValidate`, `.form`. (Confirmed directly:
// `Object.getOwnPropertyNames` on jsdom's generated
// `lib/generated/idl/ElementInternals.js` has no entries for any of these;
// `lib/jsdom/living/custom-elements/ElementInternals-impl.js` likewise only
// implements `shadowRoot`/`labels`.) This is a known jsdom gap for
// form-associated custom elements, not something introduced by this
// component or this wrapper.
//
// SGDS's form-associated components (`SgdsInput`, `SgdsRadioGroup`, ...)
// call `this._internals.setFormValue(...)` unconditionally from
// `firstUpdated` (via `SgdsFormValidatorMixin`), and their
// `InputValidationController` calls `setValidity`/`checkValidity`/
// `reportValidity`/`.validity`/`.validationMessage` during normal input and
// change handling. Without these, every render or keystroke against a real
// SGDS form component throws `TypeError: this._internals.setFormValue is
// not a function` as an unhandled rejection, which fails the overall test
// run even when the individual `it(...)` assertions themselves pass.
//
// This stubs the missing methods/getters as inert no-ops (always "valid",
// no-op setters) directly on `ElementInternals.prototype` — test
// environment only, never shipped to the app bundle. It does not fake or
// skip SGDS's *own* validation logic (SGDS's `invalid`/`invalidFeedback`
// reactive properties, which this task's wrapper reads, are driven by
// SGDS's own component state, not by these internals calls) — it only fills
// in the missing browser-level ElementInternals primitives that SGDS's
// lifecycle code expects to exist.
function patchElementInternalsFormParticipation() {
	const proto = ElementInternals.prototype as unknown as Record<
		string,
		unknown
	>;
	if (typeof proto.setFormValue === "function") return; // already implemented; nothing to patch
	proto.setFormValue = () => {};
	proto.setValidity = () => {};
	proto.checkValidity = () => true;
	proto.reportValidity = () => true;
	Object.defineProperty(proto, "validity", {
		configurable: true,
		get() {
			return { valid: true };
		},
	});
	Object.defineProperty(proto, "validationMessage", {
		configurable: true,
		get() {
			return "";
		},
	});
	Object.defineProperty(proto, "willValidate", {
		configurable: true,
		get() {
			return true;
		},
	});
	Object.defineProperty(proto, "form", {
		configurable: true,
		get() {
			return null;
		},
	});
}

patchElementInternalsFormParticipation();

// jsdom 31 implements no part of the Web Animations API: neither
// `Element.prototype.animate` nor `Element.prototype.getAnimations` exist
// (confirmed directly: both are `undefined` on a jsdom-created element).
// SGDS's animated components (`SgdsDrawer`, and others sharing
// `utils/animate.ts`) call `el.getAnimations()` and `el.animate(...)`
// unconditionally from their open/close lifecycle (e.g. `SgdsDrawer`'s
// `handleOpenChange` awaits `stopAnimations(...)`, which calls
// `el.getAnimations()`, then `animateTo(...)`, which calls `el.animate(...)`).
// Without a shim, toggling `open` on a real SGDS drawer under jsdom throws
// `TypeError: el.getAnimations is not a function` as an unhandled rejection
// from the component's internal async lifecycle — outside any test's own
// await chain — which fails the overall Vitest run even when every
// individual `it(...)` assertion passes.
//
// This stubs both APIs as inert no-ops directly on `Element.prototype` —
// test environment only, never shipped to the app bundle. `getAnimations`
// returns an empty list (nothing to stop). `animate` returns a minimal
// Animation-like object whose `finish` event fires on the next microtask, so
// `animateTo`'s event-driven promise resolves instead of hanging, without
// actually running any animation (there is nothing to visually animate under
// jsdom).
function patchWebAnimationsApi() {
	const proto = Element.prototype as unknown as Record<string, unknown>;
	if (typeof proto.animate === "function") return; // already implemented; nothing to patch

	function createNoopAnimation(): Animation {
		const listenersByType = new Map<string, Set<EventListener>>();

		function dispatch(type: string) {
			for (const listener of listenersByType.get(type) ?? []) {
				listener(new Event(type));
			}
		}

		const animation = {
			cancel: () => dispatch("cancel"),
			finish: () => dispatch("finish"),
			addEventListener: (type: string, listener: EventListener) => {
				if (!listenersByType.has(type)) listenersByType.set(type, new Set());
				listenersByType.get(type)?.add(listener);
			},
			removeEventListener: (type: string, listener: EventListener) => {
				listenersByType.get(type)?.delete(listener);
			},
		} as unknown as Animation;

		queueMicrotask(() => dispatch("finish"));

		return animation;
	}

	proto.animate = () => createNoopAnimation();
	proto.getAnimations = () => [];
}

patchWebAnimationsApi();

// jsdom 31 also has no `window.matchMedia` implementation (confirmed
// directly: `typeof window.matchMedia` is `"undefined"` under jsdom).
// `utils/animate.ts`'s `prefersReducedMotion()` — called from `animateTo`,
// itself called by `SgdsDrawer`'s open/close lifecycle — calls
// `window.matchMedia("(prefers-reduced-motion: reduce)")` unconditionally,
// so without a shim the same drawer lifecycle throws `TypeError:
// window.matchMedia is not a function` as a second unhandled rejection.
//
// This stubs `matchMedia` as a no-op returning `matches: false` (never
// "prefers reduced motion") with inert listener methods — test environment
// only, never shipped to the app bundle.
function patchMatchMedia() {
	if (typeof window.matchMedia === "function") return; // already implemented; nothing to patch

	window.matchMedia = (query: string) =>
		({
			matches: false,
			media: query,
			onchange: null,
			addListener: () => {},
			removeListener: () => {},
			addEventListener: () => {},
			removeEventListener: () => {},
			dispatchEvent: () => false,
		}) as unknown as MediaQueryList;
}

patchMatchMedia();
