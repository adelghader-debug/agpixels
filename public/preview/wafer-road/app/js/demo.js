// Plays a sample by itself with a visible fingertip. Any real touch hands control back.
import { S, E, G, enterHome, post } from './app.js';
import { pick } from './land.js';
import { $, $$, Body, Run, quiet, reduced } from './core.js';
let r = null, f = null; const init = () => { if (f) return; f = new Body({ x: 0, y: 0, s: 1, o: 0 }, (p) => { E.finger.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; E.finger.style.opacity = p.o; }); f.fine = { s: 0.002, o: 0.004 }; };
const stop = () => { if (r) { r.stop(); r = null; f.to({ o: 0 }, { dur: 0.25 }); post({ type: 'done' }); } };
addEventListener('pointerdown', (e) => { if (e.isTrusted) stop(); }, true); addEventListener('wheel', () => stop(), { passive: true, capture: true });
const at = (el, dx = 0.5, dy = 0.5) => { const a = document.getElementById('app').getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width * dx, y: b.top - a.top + b.height * dy }; };
async function tap(run, el, { dx, dy, hold = 120, travel = 520, click = true } = {}) { if (typeof el === 'string') el = $(el); if (!el) return; const p = at(el, dx, dy); if (f.p.o < 0.05) f.set({ x: p.x + 46, y: p.y + 90, s: 1, o: 0 }); f.to({ ...p, o: 1 }, { dur: travel / 1000 }); await run.wait(travel); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(hold); if (click) el.click(); f.to({ s: 1 }, { dur: 0.3, bounce: 0.2 }); }
const away = () => f.to({ o: 0, y: f.p.y + 40 }, { dur: 0.36 });
function glide(run, to, ms) { return new Promise((ok) => { const a = E.scroll.scrollTop, t0 = performance.now(), d = reduced() ? 1 : ms; const s = (n) => { if (run.off) { ok(); return; } const k = Math.min(1, (n - t0) / d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; E.scroll.scrollTop = a + (to - a) * e; k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); }); }

const shut = async (run) => { await tap(run, E.scrim, { dy: 0.12, travel: 520 }); away(); await run.wait(1100); };   // a tap beside the box closes it

const scenes = {
  // the whole Home screen in one go: opening, the goals on the road, down the page and back, then the boxes behind the tabs
  async walk(run) {
    enterHome(); await run.wait(3300); const b = $$('.thing', E.land); await tap(run, b[1]); await run.wait(1750); await tap(run, b[2], { travel: 460 }); await run.wait(1900); await tap(run, b[0], { dy: 0.8, travel: 460 }); await run.wait(1500); pick(-1); away(); await run.wait(620);
    const max = E.scroll.scrollHeight - G.H, g = $('.goals'); await glide(run, Math.min(max, G.hero - G.safe - 30), 1400); await run.wait(520); g.scrollTo({ left: S.lang === 'ar' ? -300 : 300, behavior: 'smooth' }); await run.wait(1150); g.scrollTo({ left: 0, behavior: 'smooth' }); await run.wait(700); await glide(run, max, 1900); await run.wait(850); await glide(run, 0, 1300); await run.wait(300);
    const tb = (k) => $(`[data-tab=${k}]`); await tap(run, tb('sav')); await run.wait(1750); await shut(run);
  },
  // only the top: the morning begins, then every goal is tapped once
  async top(run) { enterHome(); await run.wait(3300); const b = $$('.thing', E.land); await tap(run, b[1]); await run.wait(1750); await tap(run, b[2], { travel: 460 }); await run.wait(1900); await tap(run, b[0], { dy: 0.8, travel: 460 }); await run.wait(1500); pick(-1); away(); await run.wait(900); },
};
export async function play(name) { init(); stop(); if (!name || !scenes[name]) return; const run = (r = new Run()); post({ type: 'playing', scene: name }); await quiet(scenes[name](run)); if (r === run) { r = null; f.to({ o: 0 }, { dur: 0.25 }); post({ type: 'done', scene: name }); } }
