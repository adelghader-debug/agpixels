// Plays a sample by itself with a visible fingertip. Any real touch hands control back.
import { S, E, G, enterHome, post } from './app.js';
import { $, $$, Body, Run, clamp, quiet, reduced } from './core.js';
let r = null, f = null; const init = () => { if (f) return; f = new Body({ x: 0, y: 0, s: 1, o: 0 }, (p) => { E.finger.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; E.finger.style.opacity = p.o; }); f.fine = { s: 0.002, o: 0.004 }; };
const stop = () => { if (r) { r.stop(); r = null; f.to({ o: 0 }, { dur: 0.25 }); post({ type: 'done' }); } };
addEventListener('pointerdown', (e) => { if (e.isTrusted) stop(); }, true); addEventListener('wheel', () => stop(), { passive: true, capture: true });
const at = (el, dx = 0.5, dy = 0.5) => { const a = document.getElementById('app').getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width * dx, y: b.top - a.top + b.height * dy }; };
async function tap(run, el, { dx, dy, hold = 120, travel = 520, click = true } = {}) { if (typeof el === 'string') el = $(el); if (!el) return; const p = at(el, dx, dy); if (f.p.o < 0.05) f.set({ x: p.x + 46, y: p.y + 90, s: 1, o: 0 }); f.to({ ...p, o: 1 }, { dur: travel / 1000 }); await run.wait(travel); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(hold); if (click) el.click(); f.to({ s: 1 }, { dur: 0.3, bounce: 0.2 }); }
const away = () => f.to({ o: 0, y: f.p.y + 40 }, { dur: 0.36 });
function glide(run, to, ms) { return new Promise((ok) => { const a = E.scroll.scrollTop, t0 = performance.now(), d = reduced() ? 1 : ms; const s = (n) => { if (run.off) { ok(); return; } const k = Math.min(1, (n - t0) / d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; E.scroll.scrollTop = a + (to - a) * e; k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); }); }

const shut = async (run) => { await tap(run, E.scrim, { dy: 0.12, travel: 520 }); away(); await run.wait(1100); };   // a tap beside the box closes it

// a swipe along the road: the finger sends what a real one would send
function swipe(run, ms = 430) {
  const a = document.getElementById('app').getBoundingClientRect(), ar = S.lang === 'ar', x0 = G.W * (ar ? 0.24 : 0.76), x1 = G.W * (ar ? 0.82 : 0.18), y = G.hero - 62, send = (type, x) => E.land.dispatchEvent(new PointerEvent(type, { bubbles: true, isPrimary: true, pointerId: 77, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, clientX: a.left + x, clientY: a.top + y }));
  return (async () => {
    if (f.p.o < 0.05) f.set({ x: x0 + 20, y: y + 70, s: 1, o: 0 }); f.to({ x: x0, y, o: 1 }, { dur: 0.5 }); await run.wait(540); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(130); send('pointerdown', x0);
    await new Promise((ok) => { const t0 = performance.now(), s = (n) => { const k = run.off ? 1 : clamp((n - t0) / ms, 0, 1), x = x0 + (x1 - x0) * (1 - (1 - k) ** 1.7); f.set({ x, y, s: 0.76, o: 1 }); send('pointermove', x); k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); });
    send('pointerup', x1); E.land.dispatchEvent(new MouseEvent('click', { bubbles: true })); f.to({ s: 1, o: 0, x: x1 + (ar ? 26 : -26) }, { dur: 0.36 });
  })();
}

const goal = (i) => $$('.thing', E.land)[i], scenes = {
  // the whole Home screen in one go: up the road, quickly past all the goals, one goal, the other person, on to the next goals, a goal of one's own, a swipe to the last ones, then down the page and back
  async walk(run) {
    enterHome(); await run.wait(1500); while (E.land.dataset.walk !== 'done') await run.wait(60); await run.wait(350); await tap(run, goal(1)); away(); await run.wait(1550);
    await tap(run, '[data-tab=me]'); await run.wait(900); await tap(run, `.box:not(.gone) .faces .${S.who === 'man' ? 'woman' : 'man'}`, { travel: 620 }); away(); await run.wait(1000); await shut(run); await run.wait(200);
    await tap(run, '#next'); away(); await run.wait(1650); await tap(run, goal(5), { dx: 0.4, dy: 0.3 }); away(); await run.wait(1500); await swipe(run); await run.wait(1700);
    const max = E.scroll.scrollHeight - G.H, g = $('.goals'), way = S.lang === 'ar' ? -1 : 1; await glide(run, Math.min(max, G.hero - G.safe - 30), 1300); await run.wait(350); g.scrollTo({ left: way * 939, behavior: 'smooth' }); await run.wait(1350); g.scrollTo({ left: 0, behavior: 'smooth' }); await run.wait(620); await glide(run, max, 1600); await run.wait(600); await glide(run, 0, 1150); await run.wait(500);
  },
};
export async function play(name) { init(); stop(); if (!name || !scenes[name]) return; const run = (r = new Run()); post({ type: 'playing', scene: name }); await quiet(scenes[name](run)); if (r === run) { r = null; f.to({ o: 0 }, { dur: 0.25 }); post({ type: 'done', scene: name }); } }
