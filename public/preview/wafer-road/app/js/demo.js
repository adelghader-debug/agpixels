// Plays a sample by itself with a visible fingertip. Any real touch hands control back.
import { S, E, G, enterHome, post } from './app.js';
import { $, Body, Run, quiet, reduced } from './core.js';
import { linger } from './land.js';
let r = null, f = null; const init = () => { if (f) return; f = new Body({ x: 0, y: 0, s: 1, o: 0 }, (p) => { E.finger.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; E.finger.style.opacity = p.o; }); f.fine = { s: 0.002, o: 0.004 }; };
const over = () => { S.demo = false; f.to({ o: 0 }, { dur: 0.25 }); linger(); }, stop = () => { if (r) { r.stop(); r = null; over(); post({ type: 'done' }); } };
addEventListener('pointerdown', (e) => { if (e.isTrusted) stop(); }, true); addEventListener('wheel', () => stop(), { passive: true, capture: true });
const at = (el, dx = 0.5, dy = 0.5) => { const a = document.getElementById('app').getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width * dx, y: b.top - a.top + b.height * dy }; };
async function tap(run, el, { dx, dy, hold = 120, travel = 520, click = true } = {}) { if (typeof el === 'string') el = $(el); if (!el) return; const p = at(el, dx, dy); if (f.p.o < 0.05) f.set({ x: p.x + 46, y: p.y + 90, s: 1, o: 0 }); f.to({ ...p, o: 1 }, { dur: travel / 1000 }); await run.wait(travel); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(hold); if (click) el.click(); f.to({ s: 1 }, { dur: 0.3, bounce: 0.2 }); }
const away = () => f.to({ o: 0, y: f.p.y + 40 }, { dur: 0.36 });
function glide(run, to, ms, el = E.scroll, way = 'scrollTop') { return new Promise((ok) => { const a = el[way], t0 = performance.now(), d = reduced() ? 1 : ms; const s = (n) => { if (run.off) { ok(); return; } const k = Math.min(1, (n - t0) / d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; el[way] = a + (to - a) * e; k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); }); }

// the screen is left alone: the same quiet wait as on the real page, only shorter
const alone = async (run, walk) => { linger(2000, true); await run.wait(2000 + walk + 900); };

const goal = (i) => $(`.thing[data-g="${i}"]`, E.land), scenes = {
  // the whole Home screen in one go: up the road, quickly past all the goals, one that is nearly reached, back to the completed ones, then left alone: on to the next goals by itself and round to the start, down the page and back
  async walk(run) {
    enterHome(); await run.wait(1500); while (E.land.dataset.walk !== 'done') await run.wait(60); await run.wait(350); await tap(run, goal(0), { dx: 0.3, dy: 0.8 }); away(); await run.wait(1500);
    await tap(run, '#prev', { dx: 0.4 }); away(); await run.wait(1700); await tap(run, goal(8)); away(); await run.wait(1500); await tap(run, '#next'); away(); await run.wait(1500);
    await alone(run, 1600); await alone(run, 1600); await alone(run, 2200);
    const max = E.scroll.scrollHeight - G.H, g = $('.goals'), way = S.lang === 'ar' ? -1 : 1; await glide(run, Math.min(max, G.hero - G.safe - 30), 1300); await run.wait(450); g.style.scrollSnapType = 'none'; await glide(run, way * 939, 1100, g, 'scrollLeft'); g.style.scrollSnapType = ''; await run.wait(750); await glide(run, max, 1600); g.scrollLeft = 0; await run.wait(1500); await glide(run, 0, 1150); await run.wait(500);
  },
};
export async function play(name) { init(); stop(); if (!name || !scenes[name]) return; const run = (r = new Run()); S.demo = true; post({ type: 'playing', scene: name }); await quiet(scenes[name](run)); if (r === run) { r = null; over(); post({ type: 'done', scene: name }); } }
