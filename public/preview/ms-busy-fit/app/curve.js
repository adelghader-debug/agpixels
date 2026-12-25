// One smooth line with a white dot on it. It can lie over the floor as hills, run down as a graph or close into a ring,
// and it flows from one shape into the next. Everything is drawn live, there are no pictures.
import { $, calm } from './stage.js';
export const N = 129, PAD = 40, WIDE = 9, DOT = 12.5;                          // points on the line, how far it runs past both edges, its width, the size of the dot
const mid = (N - 1) / 2, mix = (a, b, k) => a + (b - a) * k, each = (f) => Float64Array.from({ length: N }, (_, i) => f(i));
// the same curves the style sheet uses, for movement drawn here
export const bezier = (x1, y1, x2, y2) => (x) => { let t = x; for (let i = 0; i < 7; i++) { const u = 1 - t, d = 3 * u * u * x1 + 6 * u * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(d) < 1e-5) break; t -= (3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 - x) / d; } const u = 1 - t; return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3; };
export const SOFT = bezier(0.36, 0, 0.12, 1), OUT = bezier(0.22, 0.9, 0.3, 1);

export const bump = (d, w) => Math.exp(-(d * d) / (w * w));                      // a soft round hill, w wide
// A soft way through points: a step from one to the next, then a soft average over it. It never has a kink.
// Hills use round steps; a graph uses straight ones, so that it stays with its numbers
export function flow(pts, soft, graph = false) {
  const n = pts.length, at = (x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < n; i++) if (x <= pts[i][0]) { const t = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]); return mix(pts[i - 1][1], pts[i][1], graph ? t : t * t * (3 - 2 * t)); } return pts[n - 1][1]; };
  const w = []; let sum = 0; for (let d = -2.8; d <= 2.81; d += 0.35) { const g = Math.exp(-d * d / 2); w.push([d * soft, g]); sum += g; } return (x) => w.reduce((a, [d, g]) => a + g * at(x + d), 0) / sum;
}
const BASE = { a: 0, b: 1, u: 0.5, w: WIDE, r: DOT, o: 1, d: 1, c: 0, n: 0, sea: 0, m: 0 };   // lit from a to b, dot at u, width, dot size, line and dot visible, tick and number in the dot, water below the line, marks (their places are in mk)
let W = 390; export const wide = (w) => { W = w; }, on = (x) => (x + PAD) / (W + 2 * PAD), xs = (i) => -PAD + (W + 2 * PAD) * i / (N - 1);
// hills: the floor reaches up to the line. f gives the height at every place across the screen
export const hill = (f, o = {}) => { const y = each((i) => f(xs(i))); return { ...BASE, x: each(xs), y, g: o.edge === undefined ? y : each(() => o.edge), ...o }; };
// hills for many days, from 0 on a rest day up to 1. share(i) says how high day i is, counted from the Monday of this week
export function range(share, from, to, k = 1) {
  const spot = (i) => (45 + 50 * i) * k, days = Array.from({ length: to - from + 1 }, (_, n) => from + n), f = flow(days.map((i) => [spot(i), share(i)]), 15 * k);
  // a soft average moves a summit to its gentler side: this brings it back, exactly over its day
  const back = days.filter((i) => share(i) > share(i - 1) && share(i) > share(i + 1)).map((i) => { const x = spot(i); let top = x; for (let q = x - 20 * k; q <= x + 20 * k; q += k / 2) if (f(q) > f(top)) top = q; return [x, top - x]; });
  return (x) => f(x + back.reduce((n, [c, d]) => n + d * bump(x - c, 38 * k), 0));
}
// the first look: a wave runs through the flat line from the left and lifts the hills, and the dot rides along
const RIDE = bezier(0.45, 0, 0.2, 1), part = (v) => Math.min(1, Math.max(0, v));
export const lift = (x, t, from = -PAD) => SOFT(part((t - (x - from) / (1.1 - Math.min(0, from + PAD) / 1100)) / 870));
export const span = (from, to) => 1100 + (to - from) * 0.8, ride = (t, from, to) => from + (to - from) * RIDE(part(t / span(from, to)));
// a ring, standing free above the floor. It starts at the top and runs around like a clock; part is how much of it is lit
export const loop = (x, y, r, edge, part = 1, o = {}) => ({ ...BASE, round: true, x: each((i) => x - r * Math.sin(2 * Math.PI * i / (N - 1))), y: each((i) => y - r * Math.cos(2 * Math.PI * i / (N - 1))), g: each(() => edge), a: 1 - part, b: 1, u: 1 - part, ...o });
const NUM = ['a', 'b', 'u', 'w', 'r', 'o', 'd', 'c', 'n', 'sea', 'm'];
// directions and lengths of the pieces of a line, counted from its middle outwards, so that a hill can bend up into a ring
function bends(s) { const h = new Float64Array(N - 1), l = new Float64Array(N - 1); for (let i = 0; i < N - 1; i++) { const dx = s.x[i + 1] - s.x[i], dy = s.y[i + 1] - s.y[i]; h[i] = Math.atan2(dy, dx); l[i] = Math.hypot(dx, dy); } const near = (i, j) => { while (h[i] - h[j] > Math.PI) h[i] -= 2 * Math.PI; while (h[i] - h[j] < -Math.PI) h[i] += 2 * Math.PI; }; for (let i = mid + 1; i < N - 1; i++) near(i, i - 1); for (let i = mid - 1; i >= 0; i--) near(i, i + 1); return [h, l]; }
export function between(A, B, k) {
  if (k >= 1) return B; const s = { round: B.round, mk: B.mk || A.mk, x: new Float64Array(N), y: new Float64Array(N), g: each((i) => mix(A.g[i], B.g[i], k)) }; NUM.forEach((n) => { s[n] = mix(A[n], B[n], k); });
  if (!A.round === !B.round && !A.bent) { for (let i = 0; i < N; i++) { s.x[i] = mix(A.x[i], B.x[i], k); s.y[i] = mix(A.y[i], B.y[i], k); } return s; }
  const [ha, la] = bends(A), [hb, lb] = bends(B); s.bent = true; s.x[mid] = mix(A.x[mid], B.x[mid], k); s.y[mid] = mix(A.y[mid], B.y[mid], k);
  for (let i = mid; i < N - 1; i++) { const h = mix(ha[i], hb[i], k), l = mix(la[i], lb[i], k); s.x[i + 1] = s.x[i] + Math.cos(h) * l; s.y[i + 1] = s.y[i] + Math.sin(h) * l; }
  for (let i = mid - 1; i >= 0; i--) { const h = mix(ha[i], hb[i], k), l = mix(la[i], lb[i], k); s.x[i] = s.x[i + 1] - Math.cos(h) * l; s.y[i] = s.y[i + 1] - Math.sin(h) * l; } return s;
}
export const place = (s, u) => { const q = Math.min(N - 1.001, Math.max(0, u * (N - 1))), i = Math.floor(q), f = q - i; return [mix(s.x[i], s.x[i + 1], f), mix(s.y[i], s.y[i + 1], f)]; };

export class Line {
  constructor(el) { this.el = el; ['sea', 'gr', 'dm', 'lt', 'mk', 'dot', 'ck', 'nm'].forEach((n) => { this[n] = $(`.${n}`, el); }); this.s = null; this.run = 0; this.after = []; }
  // the shape it has right now, moved with the page when it changes to another screen
  shift(dy) { const s = this.s; if (!s || !dy) return; this.s = { ...s, y: s.y.map((v) => v + dy), g: s.g.map((v) => v + dy) }; }
  set(o) { if (!this.s) return; this.run++; this.busy = false; Object.assign(this.s, o); this.draw(); }
  // go to a shape. goal can also be a function: then the shape lives on, and is asked for again in every picture
  to(goal, ms = 720, ease = SOFT) {
    const me = ++this.run, live = typeof goal === 'function', want = live ? goal : () => goal, from = this.s; if (!from || !ms || calm.matches) { this.busy = false; this.s = want(performance.now()); this.draw(); if (live) this.keep(me, want); return Promise.resolve(true); }
    const t0 = performance.now(); this.busy = true; return new Promise((ok) => { const f = (now) => { if (me !== this.run) { ok(false); return; } const t = Math.min(1, Math.max(0, (now - t0) / ms)); this.s = between(from, want(now), ease(t)); this.draw(); if (t < 1) requestAnimationFrame(f); else { this.busy = false; ok(true); if (live) this.keep(me, want); } }; requestAnimationFrame(f); });
  }
  keep(me, want) { const f = (now) => { if (me !== this.run) return; const s = want(now); this.s = s; this.draw(); if (s.slow) setTimeout(() => requestAnimationFrame(f), s.slow); else if (s.live) requestAnimationFrame(f); else this.idle = () => { if (me === this.run) requestAnimationFrame(f); }; }; requestAnimationFrame(f); }
  write(t) { const e = this.nm; if (e.textContent !== String(t)) e.textContent = t; }
  wake() { const f = this.idle; this.idle = null; f?.(); }
  draw() {
    const s = this.s; let d = '', g = '', len = 0, L = null; if (s.x !== this.dx || s.y !== this.dy) { L = new Float64Array(N); for (let i = 0; i < N; i++) { if (i) L[i] = len += Math.hypot(s.x[i] - s.x[i - 1], s.y[i] - s.y[i - 1]); d += `${i ? 'L' : 'M'}${s.x[i].toFixed(1)} ${s.y[i].toFixed(1)}`; } this.L = L; this.dx = s.x; this.dy = s.y; this.dm.setAttribute('d', d); this.lt.setAttribute('d', d); }
    if (s.g !== this.dg) { for (let i = 0; i < N; i++) g += `${i ? 'L' : 'M'}${xs(i).toFixed(1)} ${s.g[i].toFixed(1)}`; this.gr.setAttribute('d', `${g}V3000H-60Z`); this.dg = s.g; }
    if (s.sea > 0.001) { const e = s.g[mid]; this.sea.setAttribute('d', `${this.dm.getAttribute('d')}V${e + 1}H-60Z`); } this.sea.style.opacity = s.sea;
    const at = (u) => { const q = Math.min(N - 1.001, Math.max(0, u * (N - 1))), i = Math.floor(q); return mix(this.L[i], this.L[i + 1], q - i); }, a = at(s.a), n = Math.max(0, at(s.b) - a), w = s.w.toFixed(2);
    this.dm.setAttribute('stroke-width', w); this.lt.setAttribute('stroke-width', w); this.lt.setAttribute('stroke-dasharray', `${n.toFixed(1)} 9999`); this.lt.setAttribute('stroke-dashoffset', (-a).toFixed(1)); this.dm.style.opacity = s.o; this.lt.style.opacity = n < 0.4 ? 0 : s.o;
    this.mk.style.opacity = s.m; if (s.m > 0.01) this.mk.setAttribute('d', s.mk.map((q) => { const [x, y] = place(s, q); return `M${x.toFixed(1)} ${y.toFixed(1)}h0`; }).join(''));
    const [x, y] = place(s, s.u); this.dot.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${(s.r / DOT * Math.max(0.001, s.d)).toFixed(3)})`); this.dot.style.opacity = Math.min(1, s.d * 1.6); this.ck.style.opacity = s.c; this.nm.style.opacity = s.n; this.told?.(s);
  }
}
