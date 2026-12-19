import HL from "./kernel.js";

/**
 * Clipboard: a patient's chart. A board with four sheets held under a clip,
 * each sheet a little longer than the one above, so their near edges step
 * down the board. A pulse trace runs across the top sheet. The sheet under
 * the pointer slides out from under the others and its edge lights up; its
 * neighbours nudge after it, staggered by distance. The read-out names the
 * page. The slider is how far the sheet slides.
 *
 * The pattern: discrete items and tweens. The pointer is read on the plane of
 * the sheets at rest, against their resting near edges, so a sliding sheet
 * cannot change the choice.
 */
const {
  Cam, circ, facing, fit, open, poly, prism, proj, rings, rrect, tdone, tset, tval, tween, unproj,
  disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const W = 112, L = 170, BT = 5;                          // the board: width, length, thickness
const N = 4, SZ = 0.9, SG = 1.3;                          // sheets, a sheet's thickness, the step between them
const EDGE = [160, 151, 143, 136], JIT = [-1.5, 1.2, -0.6, 0];   // each sheet's near edge and its slight shift across, bottom to top
const SX0 = 7, SX1 = W - 7, SY0 = 10;                     // the sheets' sides and far edge
const CX0 = 36, CX1 = 76, CY0 = 4, CY1 = 30, CZ = 10;     // the clip's jaw
const TX0 = 45, TX1 = 67, TY = 14, TT = 3, TZ = 26;       // the clip's tab: across, where it stands, its thickness, its top
const PULSE = [[14, 84], [40, 84], [44, 80], [48, 84], [54, 84], [58, 68], [63, 98], [67, 84], [80, 84], [84, 79], [89, 84], [96, 84]];
const STAG = 45;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let slide = value;

  const C = Cam(45, 0.5, 1.5);
  fit(C, [[0, 0, -BT], [W, 0, -BT], [0, L, -BT], [W, L, -BT], [TX0, TY, TZ], [TX1, TY, TZ], [SX1, EDGE[0] + 34, 0], [SX0, EDGE[0] + 34, 0]], 200, 160);
  const P = proj(C), front = facing(C);
  const zTop = (i) => i * SG + SZ;
  const g = mk("g", {}, svg);

  // the board
  const [bo, bi] = rings(0, 0, W, L, 12, 1.8);
  reflect(svg, g, P, front, bo, -BT, 12);
  put(solid(g), prism(P, front, bo, bi, -BT, 0));

  // the sheets, bottom to top: each is a thin plate with printed lines near its foot
  const sheets = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g), el = solid(grp);
    const lines = mk("path", { class: "nf lo" }, grp);
    const trace = i === N - 1 ? mk("path", { class: "nf hi" }, grp) : null;
    sheets.push({ i, grp, el, lines, trace, t: tween(0), was: NaN });
  }

  // the clip: a jaw over the sheets' far end, and a tab standing up from it with a hole
  const jaw = rings(CX0, CY0, CX1, CY1, 6, 1.6);
  put(solid(g), prism(P, front, jaw[0], jaw[1], zTop(N - 1) + 0.4, CZ));
  const upright = (y) => (pts) => pts.map((q) => P(q.u, y, q.v));
  const tab = rrect(TX0, CZ - 2, TX1, TZ, 6, 6), hole = circ(3.2, 28).map((q) => ({ u: q.u + (TX0 + TX1) / 2, v: q.v + TZ - 8.5 }));
  mk("path", { d: poly(upright(TY)(tab)), class: "sil" }, g);
  mk("path", { d: poly(upright(TY + TT)(tab)), class: "sil" }, g);
  mk("path", { d: poly(upright(TY + TT)(hole)), class: "nf" }, g);

  /** Sheet i slid out by s and lifted a touch: its paths. */
  function draw(sh, s) {
    const i = sh.i, x0 = SX0 + JIT[i], x1 = SX1 + JIT[i], y0 = SY0 + s, y1 = EDGE[i] + s, z0 = i * SG, z1 = zTop(i) + (s > 0 ? Math.min(2, s * 0.12) : 0);
    const [o, n] = rings(x0, y0, x1, y1, 3, 1);
    put(sh.el, prism(P, front, o, n, z0, z1));
    const ly = (v) => [P(x0 + 12, v, z1), P(x0 + 12 + (x1 - x0) * 0.42, v, z1)];
    sh.lines.setAttribute("d", [y1 - 12, y1 - 18].map((v) => open(ly(v))).join("") + open([P(x1 - 34, y0 + 30, z1), P(x1 - 12, y0 + 30, z1)]));
    if (sh.trace) sh.trace.setAttribute("d", open(PULSE.map(([u, v]) => P(x0 + u, v + s, z1))));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const sh of sheets) {
      const v = tval(sh.t, now);
      if (v !== sh.was) { sh.was = v; draw(sh, v * slide); }
      if (!tdone(sh.t, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  /** The sheet under a point, read on the sheets' plane at rest: the top one covers most, the others show as steps at the foot. */
  function hit([x, y]) {
    const [wx, wy] = unproj(C, x, y, zTop(N - 1));
    if (wx < SX0 - 3 || wx > SX1 + 3 || wy < SY0 || wy > EDGE[0] + 2) return -1;
    for (let i = N - 1; i >= 0; i--) if (wy <= EDGE[i] + (i === 0 ? 2 : 0)) return i;
    return -1;
  }

  let act = -1;
  /** Slides sheet a out (-1 puts them all back); its neighbours nudge after it, staggered from it. */
  function pick(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    for (const sh of sheets) {
      const d = Math.abs(sh.i - from);
      tset(sh.t, a < 0 ? 0 : sh.i === a ? 1 : d === 1 ? 0.22 : 0, now, d * STAG);
      sh.el.sil.classList.toggle("hi", sh.i === a);
    }
    sheets[N - 1].trace.classList.toggle("hi", a < 0);
    read.textContent = a < 0 ? "rest" : "page " + (N - a);
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => pick(hit(p)), leave: () => pick(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { slide = v; for (const sh of sheets) sh.was = NaN; B.wake(); },
    destroy: bag.dispose,
  };
}

export default {
  name: "clipboard",
  means: "A patient's chart on a clipboard: the sheet under the pointer slides out from the stack, and its edge lights up.",
  rules: [1, 2, 4, 5],
  range: [14, 24, 34],
  tour: [[220, 140], [146, 183], [131, 195], null],
  mount,
};
