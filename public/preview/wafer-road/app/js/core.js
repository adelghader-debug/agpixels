// Small helpers: springs, waiting, icons, money.
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const keyed = (e) => { try { return !!e?.matches?.(':focus-visible'); } catch { return false; } };                                    // was it pressed with the keyboard? (iPhones before 15.4 do not know the question)
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const icon = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export const fmt = (v, d = 2) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const money = (v, d = 2) => `<span class="money" dir="ltr"><svg class="sar" aria-hidden="true"><use href="#sar"/></svg><span>${typeof v === 'number' ? fmt(v, d) : v}</span></span>`;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const EASE = { out: 'cubic-bezier(.23,1,.32,1)', io: 'cubic-bezier(.77,0,.175,1)', drawer: 'cubic-bezier(.32,.72,0,1)', rise: 'cubic-bezier(.35,.15,.2,1)' };

// ── one clock for every spring ──
const live = new Set(); let last = 0, raf = 0;
function tick(t) {
  const dt = Math.min(0.034, Math.max(0.001, (t - last) / 1000)); last = t;
  for (const b of live) { let on = false; try { on = b.step(dt); } catch (e) { setTimeout(() => { throw e; }); } if (!on) live.delete(b); }          // one that fails does not stop the others
  raf = live.size ? requestAnimationFrame(tick) : 0;
}
function wake(b) { live.add(b); if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }

// A thing on screen whose values chase their targets. Interrupt it at any time: it keeps its speed.
export class Body {
  constructor(vals, render) { this.p = { ...vals }; this.t = { ...vals }; this.v = {}; this.c = {}; for (const k in vals) this.v[k] = 0; this.render = render; this.timers = new Set(); render(this.p); }
  set(vals) { this.hush(); for (const k in vals) { this.p[k] = this.t[k] = vals[k]; this.v[k] = 0; } this.render(this.p); return this; }
  hush() { for (const x of this.timers) clearTimeout(x); this.timers.clear(); }
  // dur: seconds to arrive, bounce: 0 (none) to about .3
  to(vals, { dur = 0.5, bounce = 0, delay = 0, v = {} } = {}) {
    if (delay && !reduced()) { const id = setTimeout(() => { this.timers.delete(id); this.to(vals, { dur, bounce, v }); }, delay); this.timers.add(id); return this; }
    if (reduced()) return this.set(vals);
    const w = (2 * Math.PI) / dur, z = 1 - bounce, cfg = [w * w, 2 * z * w];
    for (const k in vals) { this.t[k] = vals[k]; this.c[k] = cfg; if (v[k] !== undefined) this.v[k] = v[k]; }
    wake(this); return this;
  }
  step(dt) {
    let busy = false; const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
    for (const k in this.p) {
      const cfg = this.c[k]; if (!cfg) continue; let p = this.p[k], v = this.v[k]; const t = this.t[k];
      for (let i = 0; i < n; i++) { v += (-cfg[0] * (p - t) - cfg[1] * v) * h; p += v * h; }
      const eps = this.fine?.[k] ?? 0.05; if (Math.abs(p - t) < eps && Math.abs(v) < eps * 12) { p = t; v = 0; } else busy = true;
      this.p[k] = p; this.v[k] = v;
    }
    this.render(this.p); return busy;
  }
}
// A run of steps that can be stopped: every wait throws once the run is cancelled.
export class Run {
  constructor() { this.off = false; }
  stop() { this.off = true; }
  wait(ms) { return new Promise((ok, no) => setTimeout(() => (this.off ? no(STOP) : ok()), ms)); }
  check() { if (this.off) throw STOP; }
}
export const STOP = Symbol('stop');
export const quiet = (p) => p.catch((e) => { if (e !== STOP) throw e; });
let flat = false;                                                                // true while the picture behind a cross-fade is being prepared
export function anim(el, frames, o) {
  if (!el) return; if (!reduced()) return el.animate(frames, { fill: 'both', easing: EASE.out, ...o });
  const a = frames[0].opacity, z = frames[frames.length - 1].opacity;             // less motion: short fades stay, whatever would move is simply in place
  return a !== z && !flat ? el.animate([{ opacity: a ?? 1 }, { opacity: z ?? 1 }], { fill: o.fill || 'both', duration: 160, easing: 'ease' }) : el.animate(frames, { fill: 'both', ...o, duration: 0, delay: 0 });
}
// less motion: a change of place becomes one short cross-fade of the whole picture
let next = null;                                                                 // a cross-fade that was asked for and has not started: later changes of the same moment join it
export function soft(fn) {
  if (!reduced() || !document.startViewTransition || document.hidden) { fn(); return Promise.resolve(); }
  if (next) { next.fns.push(fn); return next.done; } const q = (next = { fns: [fn] });
  const v = document.startViewTransition(() => { next = null; flat = true; try { q.fns.forEach((f) => f()); } finally { flat = false; } }); v.finished.catch(() => {}); v.ready.catch(() => {}); return (q.done = v.updateCallbackDone.catch(() => {}));
}
// fade + small rise, one after another
export function arrive(els, { y = 14, gap = 40, delay = 0, dur = 480 } = {}) {
  els.forEach((el, i) => { const a = anim(el, [{ opacity: 0, transform: `translateY(${reduced() ? 0 : y}px)` }, { opacity: 1, transform: 'translateY(0)' }], { duration: dur, delay: delay + i * gap }); a.finished.then(() => a.cancel(), () => {}); });
}
// rolling digits
export function digits(str) { return [...str].map((c, i) => (/\d/.test(c) ? `<span class="dg" style="--n:0;--i:${i}" data-n="${c}"><i>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</i></span>` : `<span class="dc">${c}</span>`)).join(''); }
export function roll(el, instant) { if (!el) return; el.classList.toggle('still', !!instant); $$('.dg', el).forEach((d) => d.style.setProperty('--n', 0)); if (!instant) void el.offsetWidth; $$('.dg', el).forEach((d) => d.style.setProperty('--n', d.dataset.n)); }
// from the figure that stands there to another one: every digit turns from its old place, counted from the right
export function reroll(el, str) { const was = $$('.dg', el).map((d) => d.dataset.n).reverse(); el.innerHTML = digits(str); const D = $$('.dg', el).reverse(); el.classList.add('still'); D.forEach((d, i) => d.style.setProperty('--n', was[i] ?? 0)); void el.offsetWidth; el.classList.remove('still'); D.forEach((d) => d.style.setProperty('--n', d.dataset.n)); }
