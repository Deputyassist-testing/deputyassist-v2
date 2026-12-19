import HL from "./kernel.js";

/**
 * Family tree: a board with round tokens joined by lines, like a family tree
 * chart. The patient's token is in the middle and a little bigger, with two
 * parents above, a sibling beside, a spouse on the other side and two
 * children below. The token under the pointer lifts, and the line from it to
 * the patient lights up: the read-out says how they are related. The slider
 * is how high the token lifts.
 *
 * Copied from the moving version (claude.ai artifact XALDwnpd2w5tgxcr3p9daS, 18 Dec 2026).
 * The pattern: discrete items and tweens. The pointer is read on the board,
 * which never moves, against the tokens at rest.
 */
const {
  Cam, circ, facing, fit, open, prism, proj, tdone, tset, tval, tween, unproj,
  disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const BR = 70, R = 8, RP = 10.5, TH = 4, K = 0.75;      // the round board, a token, the patient's token, their height, the layout's scale
/** Lays the tree out on screen terms, h across and v down, onto the board: generations go down the picture, not along its diagonal. */
const w = ([h, v]) => [K * (v + h), K * (v - h)];
const ME = w([0, 0]);
const PEOPLE = [                                        // where each token is, what it reads, and its line to the patient
  { at: [-20, -38], is: "parent", path: [[-20, -38], [0, -38], [0, 0]] },
  { at: [20, -38], is: "parent", path: [[20, -38], [0, -38], [0, 0]] },
  { at: [-46, 0], is: "sibling", path: [[-46, 0], [-46, -19], [0, -19], [0, 0]] },
  { at: [40, 0], is: "spouse", path: [[40, 0], [0, 0]] },
  { at: [6, 40], is: "child", path: [[6, 40], [6, 22], [20, 22], [20, 0], [0, 0]] },
  { at: [34, 40], is: "child", path: [[34, 40], [34, 22], [20, 22], [20, 0], [0, 0]] },
].map((q) => ({ ...q, at: w(q.at), path: q.path.map(w) }));
const LINES = [[[-20, -38], [20, -38]], [[0, -38], [0, 0]], [[-46, -19], [0, -19]], [[-46, -19], [-46, 0]],
  [[0, 0], [40, 0]], [[20, 0], [20, 22]], [[6, 22], [34, 22]], [[6, 22], [6, 40]], [[34, 22], [34, 40]]].map((l) => l.map(w));
const at = (ring, [x, y]) => ring.map((q) => ({ ...q, u: q.u + x, v: q.v + y }));

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;

  const C = Cam(45, 0.5, 1.9);
  const rim = circ(BR, 16).map((q) => [q.u, q.v]);
  fit(C, [...rim.map(([x, y]) => [x, y, -5]), ...rim.map(([x, y]) => [x, y, 0]), ...PEOPLE.slice(0, 2).map((q) => [...q.at, 20 + TH + 18])], 200, 166);
  const P = proj(C), front = facing(C);
  const flat = (pts, z = 0) => open(pts.map(([x, y]) => P(x, y, z)));
  const g = mk("g", {}, svg);

  const board = circ(BR, 96), boardIn = circ(BR - 1.6, 96);
  reflect(svg, g, P, front, board, -5, 12);
  put(solid(g), prism(P, front, board, boardIn, -5, 0));
  mk("path", { d: LINES.map((l) => flat(l)).join(""), class: "nf" }, g);
  const glow = mk("path", { class: "nf hi" }, g), stem = mk("path", { class: "nf hi" }, g);

  // the tokens, far to near; the patient's has a ring on top
  const all = [{ at: ME, is: "patient", path: null, r: RP }, ...PEOPLE.map((q) => ({ ...q, r: R }))]
    .map((q, k) => ({ ...q, k })).sort((a, b) => a.at[0] + a.at[1] - (b.at[0] + b.at[1]));
  for (const tk of all) {
    tk.grp = mk("g", {}, g);
    tk.el = solid(tk.grp);
    put(tk.el, prism(P, front, at(circ(tk.r, 48), tk.at), at(circ(tk.r - 1.4, 48), tk.at), 0, TH));
    if (tk.is === "patient") tk.mark = mk("path", { d: open([...at(circ(tk.r - 4.5, 40), tk.at), at(circ(tk.r - 4.5, 40), tk.at)[0]].map((q) => P(q.u, q.v, TH))), class: "nf hi" }, tk.grp);
    tk.t = tween(0); tk.was = NaN;
  }
  const up = P(0, 0, 0)[1] - P(0, 0, 1)[1];

  let act = null;
  const L = register(stage, (_dt, now) => {
    let moving = false;
    for (const tk of all) {
      const t = tval(tk.t, now);
      if (t !== tk.was) {
        tk.was = t;
        tk.grp.setAttribute("transform", `translate(0 ${(-t * lift * up).toFixed(2)})`);
        // a lifted person stays tied to the tree: their lit line runs up into the token
        if (tk === act && tk.path) stem.setAttribute("d", open([P(...tk.at, 0), P(...tk.at, t * lift + TH / 2)]));
      }
      if (!tdone(tk.t, now)) moving = true;
    }
    return moving;
  });
  bag.add(L.unregister);

  /** The token under a point, read on the board at rest; null off them. */
  function hit([x, y]) {
    const [wx, wy] = unproj(C, x, y, TH / 2);
    let best = null, bd = Infinity;
    for (const tk of all) { const d = Math.hypot(wx - tk.at[0], wy - tk.at[1]) - tk.r; if (d < 5 && d < bd) { bd = d; best = tk; } }
    return best;
  }

  /** Lifts token a and lights its line to the patient; null puts them all down. */
  function pick(a) {
    if (a === act) return;
    const now = performance.now();
    act = a;
    for (const tk of all) {
      tset(tk.t, tk === a ? 1 : 0, now, 0);
      const lit = tk === a || (!!a && tk.is === "patient");
      tk.el.sil.classList.toggle("hi", lit);
    }
    glow.setAttribute("d", a?.path ? flat(a.path) : "");
    stem.setAttribute("d", "");
    for (const tk of all) tk.was = NaN;
    all.find((tk) => tk.mark).mark.classList.toggle("hi", !a);
    read.textContent = a ? a.is : "rest";
    L.wake();
  }

  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; for (const tk of all) tk.was = NaN; L.wake(); },
    destroy: bag.dispose,
  };
}

export default {
  name: "family-tree",
  means: "A family tree around the patient: the person under the pointer lifts, and their line to the patient lights up.",
  rules: [1, 4, 5, 10],
  range: [8, 14, 20],
  tour: [[160, 134], [281, 172], [212, 212], null],
  mount,
};
