import HL from "./kernel.js";

/**
 * Clipboard: a patient's chart on a board. Four sheets are held by a metal
 * clip, the near corner of the top one already lifted. Where the pointer is
 * between the free edge and the clip picks a sheet: the ones above it turn
 * back over the clip, staggered from the last one read, and the picked one gets the bright
 * edge. Each sheet is known by its marks: a pulse, a checklist, a temperature
 * curve, a grid of doses. The slider is how far the sheets turn, in degrees.
 *
 * Copied from the moving version (claude.ai artifact 5jHKWGUACGwiz2fqF2Veqg, 17 Dec 2026).
 * The pattern: discrete items, tweens, and a hit test on the board, which
 * never moves. A sheet bends along its length, so it is drawn in two pieces:
 * the part that shows its face, and the part that has turned its back.
 */
const {
  Cam, clamp, facing, fit, lerp, open, poly, prism, proj, rad, rings, rrect, unproj,
  tdone, tset, tval, tween, disposer, mk, pointer, put, reflect, register, solid,
} = HL;

const N = 4, BW = 108, BL = 146, BZ = 5;                 // the board
const W = 92, L = 106, SX = 8, SY = 30, HEAD = 18;       // a sheet, from the clip's lip; HEAD runs under the clip
const OFF = [[0, 0], [2.2, 2.4], [-1.8, 1], [1, 4]];     // how squarely each sheet sits
const CURL = [29, 8, 4, 0], PICK = 37, FAN = 9, STEP = 50;
const TURN = 39, BEND = 34, NS = 44;                     // past TURN degrees the camera sees a sheet's back
const US = [0, 0.4, 1.3, 2.7, 4.5, 14, 26, 38, 50, 62, 74, 82, 87.5, 89.3, 90.7, 91.6, W];

const ss = (t) => { const c = clamp(t, 0, 1); return c * c * (3 - 2 * c); };
const line = (u0, u1, s, n = 8) => Array.from({ length: n + 1 }, (_, i) => [lerp(u0, u1, i / n), s]);
const box = (u, s, r) => rrect(u - r, s - r, u + r, s + r, r * 0.45, 3).map((q) => [q.u, q.v]);
const close = (pts) => [...pts, pts[0]];

/** What is on each sheet, as polylines in its own (across, down) plane: `mark` is what it is known by, `rest` is the quiet print. */
function print(i) {
  if (i === 0) return {
    mark: [[[9, 50], [27, 50], [31, 45], [35, 50], [39, 50], [41, 54], [49, 29], [58, 66], [63, 50], [68, 50], [72, 45], [76, 50], [83, 50]]],
    rest: [line(9, 44, 10), line(9, 83, 84), line(9, 62, 93)],
  };
  if (i === 1) return {
    mark: [24, 42, 60, 78].map((s) => close(box(14, s, 4.4))),
    rest: [line(9, 50, 10), ...[24, 42, 60, 78].map((s, k) => line(26, [80, 66, 83, 58][k], s))],
  };
  if (i === 2) return {
    mark: [[[14, 70], [26, 58], [38, 62], [50, 36], [62, 30], [74, 46], [83, 50]]],
    rest: [line(9, 38, 10), [[9, 22], [9, 82], [83, 82]], line(9, 83, 52), line(9, 60, 93)],
  };
  return {
    mark: [26, 44, 62].flatMap((s, r) => [16, 32, 48, 64, 79].slice(0, 5 - r).map((u) => close(box(u, s, 3.6)))),
    rest: [line(9, 56, 10), line(9, 83, 35), line(9, 83, 53), line(9, 83, 74)],
  };
}

/** A sheet turned by `turn` degrees with its near corner curled by `curl`: for each column of US, its points down the length and where it turns its back. */
function bend(turn, curl) {
  const ds = L / NS;
  return US.map((u) => {
    const w = (u / W) ** 1.6, r = 4.5, e = Math.min(u, W - u);
    const end = L - (e < r ? r - Math.sqrt(r * r - (r - e) ** 2) : 0);
    const ang = (s) => turn * (0.62 * ss(s / BEND) + 0.38 * clamp(s / L, 0, 1)) + curl * w * ss((s - 44) / 56);
    const pts = [[0, 0]];
    let y = 0, z = 0, back = end;
    for (let k = 0; k < NS; k++) {
      const a = ang((k + 0.5) * ds);
      if (a > TURN && back === end) back = Math.min(end, k * ds);
      y += Math.cos(rad(a)) * ds; z += Math.sin(rad(a)) * ds;
      pts.push([y, z]);
    }
    return { pts, end, back };
  });
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let most = value;

  // fitted to the board with sheets turned back, so every pose stays in the frame
  const C = Cam(45, 0.5, 1.6);
  fit(C, [[0, 0, -BZ], [BW, BL, -BZ], [BW, 0, 0], [0, BL, 0], [SX, 12, 72], [BW - SX, 12, 72]], 200, 157);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [outer, crease] = rings(0, 0, BW, BL, 9, 1.8);
  reflect(svg, g, P, front, outer, -BZ, 12);
  put(solid(g), prism(P, front, outer, crease, -BZ, 0));

  const faces = mk("g", {}, g), clip = mk("g", {}, g), backs = mk("g", {}, g);

  // faces are painted from the bottom sheet up; backs the other way, since a lower sheet turns outside the one above it
  const sheets = [];
  for (let i = 0; i < N; i++) sheets.push({ i, ...print(i), f: tween(0), c: tween(CURL[i]), was: "" });
  for (const sh of sheets.slice().reverse()) {
    const q = mk("g", {}, faces);
    sh.face = mk("path", { class: "sil" }, q);
    sh.quiet = mk("path", { class: "nf lo" }, q);
    sh.sign = mk("path", { class: "nf" + (sh.i ? "" : " hi") }, q);
  }
  for (const sh of sheets) sh.back = mk("path", { class: "sil" }, backs);

  // the clip: a plate across the sheets, and a tab standing on it with a hole to hang the board by
  const plate = rings(BW / 2 - 29, 9, BW / 2 + 29, 27, 4, 1.4);
  put(solid(clip), prism(P, front, plate[0], plate[1], 0, 8));
  const up = (ring, y) => ring.map((q) => P(q.u, y, q.v)), m = BW / 2;
  const tab = rrect(m - 15, 8, m + 15, 25, 7, 8), hole = rrect(m - 4.5, 13, m + 4.5, 21.5, 4.2, 6);
  mk("path", { d: poly(up(tab, 13)), class: "sil" }, clip);
  mk("path", { d: poly(up(tab, 15.5)), class: "sil" }, clip);
  mk("path", { d: poly(up(hole, 15.5)), class: "nf" }, clip);

  function draw(sh, f, curl) {
    const key = f.toFixed(4) + "|" + curl.toFixed(2) + "|" + most;
    if (key === sh.was) return;
    sh.was = key;
    const [ox, oy] = OFF[sh.i], z0 = (N - sh.i) * 0.9, ds = L / NS;
    const cols = bend(f * (most - sh.i * FAN), curl * (1 - f));
    const on = (c, s) => {
      const k = clamp(s / ds, 0, NS - 1e-6), j = Math.floor(k), a = cols[c].pts[j], b = cols[c].pts[j + 1];
      return P(SX + ox + US[c], SY + oy + lerp(a[0], b[0], k - j), z0 + lerp(a[1], b[1], k - j));
    };
    const side = (c, s0, s1) => Array.from({ length: 25 }, (_, k) => on(c, lerp(s0, s1, k / 24)));
    const across = (key2) => US.map((_, c) => on(c, cols[c][key2]));
    const last = US.length - 1, far = (u) => P(SX + ox + u, SY + oy - HEAD, z0);
    sh.face.setAttribute("d", poly([far(0), ...side(0, 0, cols[0].back), ...across("back"), ...side(last, 0, cols[last].back).reverse(), far(W)]));
    const turned = cols.some((q) => q.end - q.back > 0.5);
    sh.back.setAttribute("d", turned ? poly([...across("back"), ...side(last, cols[last].back, cols[last].end), ...across("end").reverse(), ...side(0, cols[0].back, cols[0].end).reverse()]) : "");
    // print follows the bend, and stops where the sheet turns its back
    const spot = ([u, s]) => {
      let c = 0;
      while (c < last - 1 && US[c + 1] < u) c++;
      const t = (u - US[c]) / (US[c + 1] - US[c]);
      if (s > lerp(cols[c].back, cols[c + 1].back, t) - 1) return null;
      const a = on(c, s), b = on(c + 1, s);
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    };
    const ink = (lines) => lines.map((l) => { const p = l.map(spot), n = p.indexOf(null), q = n < 0 ? p : p.slice(0, n); return q.length > 1 ? open(q) : ""; }).join("");
    sh.quiet.setAttribute("d", ink(sh.rest));
    sh.sign.setAttribute("d", ink(sh.mark));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    let above = 1;
    for (const sh of sheets) {
      above = Math.min(above, tval(sh.f, now));   // a sheet never turns past the one lying on it
      draw(sh, above, tval(sh.c, now));
      if (!tdone(sh.f, now) || !tdone(sh.c, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  /** The sheet for a point: four bands across the board at rest, from its free edge to the clip; -1 off the board. */
  function hit([x, y]) {
    const [wx, wy] = unproj(C, x, y, 0);
    if (wx < -4 || wx > BW + 4 || wy < -4 || wy > BL + 4) return -1;
    return clamp(Math.floor((BL - wy) / 31), 0, N - 1);
  }

  let act = -1;
  /** Turns to sheet a (-1 lets them all fall back). The stagger spreads from the sheet read last, the top one at first. */
  function turnTo(a) {
    if (a === act) return;
    const now = performance.now(), from = Math.max(act, 0);
    act = a;
    for (const sh of sheets) {
      const delay = Math.abs(sh.i - from) * STEP;
      tset(sh.f, sh.i < a ? 1 : 0, now, delay);
      tset(sh.c, sh.i === a ? PICK : CURL[sh.i], now, delay);
      for (const el of [sh.face, sh.back]) el.classList.toggle("hi", sh.i === a);
      sh.sign.classList.toggle("hi", sh.i === Math.max(a, 0));
    }
    read.textContent = a < 0 ? "rest" : "sheet " + (a + 1);
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => turnTo(hit(p)), leave: () => turnTo(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { most = v; B.wake(); },
    destroy: bag.dispose,
  };
}

export default {
  name: "clipboard",
  means: "A patient's chart on a clipboard: the pointer turns back the sheets to the one you want to read.",
  rules: [1, 2, 6, 10],
  range: [110, 165, 205],
  tour: [[112, 214], [160, 216], [249, 173], null],
  // the one stop played on load in the prototype: turns back the top sheet to sheet 2
  intro: [160, 216],
  mount,
};
