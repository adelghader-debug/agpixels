// Plays a part of the sample by itself with a visible fingertip. Any real touch hands control back.
import { S, E, G, atHome, enterHome, visit, dock, wallet, hush, post } from './app.js';
import { GOALS, restart } from './copy.js';
import { $, $$, Body, Run, quiet, reduced, clamp } from './core.js';
import { linger } from './land.js';
import { loadGoals, R } from './goals.js';
import { enterLogin, loadLogin } from './login.js';
let r = null, f = null; const init = () => { if (f) return; f = new Body({ x: 0, y: 0, s: 1, o: 0 }, (p) => { E.finger.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; E.finger.style.opacity = p.o; }); f.fine = { s: 0.002, o: 0.004 }; };
const over = () => { S.demo = false; f.to({ o: 0 }, { dur: 0.25 }); linger(); }, stop = () => { if (r) { r.stop(); r = null; over(); post({ type: 'done' }); } };
addEventListener('pointerdown', (e) => { if (e.isTrusted) stop(); }, true); addEventListener('wheel', () => stop(), { passive: true, capture: true });
const at = (el, dx = 0.5, dy = 0.5) => { const a = document.getElementById('app').getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width * dx, y: b.top - a.top + b.height * dy }; };
async function reach(run, p, travel = 520) { if (f.p.o < 0.05) f.set({ x: p.x + 46, y: p.y + 90, s: 1, o: 0 }); f.to({ ...p, o: 1 }, { dur: travel / 1000 }); await run.wait(travel); }
async function tap(run, el, { dx, dy, hold = 120, travel = 520, click = true } = {}) { if (typeof el === 'string') el = $(el); if (!el) return; await reach(run, at(el, dx, dy), travel); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(hold); if (click) el.click(); f.to({ s: 1 }, { dur: 0.3, bounce: 0.2 }); }
const away = () => f.to({ o: 0, y: f.p.y + 40 }, { dur: 0.36 }), until = async (run, ok, most = 9000) => { for (let n = 0; !ok() && n < most; n += 60) await run.wait(60); };
function glide(run, to, ms, el = E.scroll, way = 'scrollTop') { return new Promise((ok) => { const a = el[way], t0 = performance.now(), d = reduced() ? 1 : ms; const s = (n) => { if (run.off) { ok(); return; } const k = Math.min(1, (n - t0) / d), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; el[way] = a + (to - a) * e; k < 1 ? requestAnimationFrame(s) : ok(); }; requestAnimationFrame(s); }); }
// a finger that really pulls: the page gets the same events as from a hand
async function pull(run, el, by, { dx = 0.5, dy = 0.5, ms = 300 } = {}) {
  if (typeof el === 'string') el = $(el); if (!el) return; const p = at(el, dx, dy), send = (type, x) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, isPrimary: true, pointerType: 'touch', button: 0, buttons: 1, clientX: x, clientY: p.y })); await reach(run, p); f.to({ s: 0.76 }, { dur: 0.14 }); await run.wait(110); send('pointerdown', p.x);
  await new Promise((ok) => { const t0 = performance.now(), go = (n) => { const q = clamp((n - t0) / ms, 0, 1), x = p.x + by * (1 - (1 - q) ** 1.7); f.set({ x }); send('pointermove', x); if (q < 1 && !run.off) requestAnimationFrame(go); else { send('pointerup', x); ok(); } }; requestAnimationFrame(go); }); run.check(); f.to({ s: 1, o: 0 }, { dur: 0.3 });
}
async function type(run, el, text) { for (const c of text) { el.value += c; el.scrollLeft = S.lang === 'ar' ? -el.scrollWidth : el.scrollWidth; await run.wait(c === ' ' ? 62 : 36); } }

// the screen is left alone: the same quiet wait as on the real page, only shorter
const alone = async (run, walk) => { linger(2000, true); await run.wait(2000 + walk + 900); };
const begin = (to = atHome) => { S.busy = false; dock.close(); hush(); restart(); wallet.reset(); to(); };          // every scene starts with the same figures
const chip = (n) => $$('.g-c', E.trail)[R.L.findIndex((s) => s.g?.en === n)], way = () => (S.lang === 'ar' ? 1 : -1), answered = (run) => until(run, () => $('[data-say]', E.trail));
const fromBox = async (run, to) => { await run.wait(700); await tap(run, '[data-tab=sav]'); await run.wait(1050); await tap(run, `[data-go=${to}]`, { travel: 460 }); away(); };

const goal = (i) => $(`.thing[data-g="${i}"]`, E.land), scenes = {
  // the opening, then signing in, up to Home
  async login(run) {
    await loadLogin(); run.check(); begin(() => (S.screen === 'login' ? enterLogin() : visit('login'))); await run.wait(5300); await tap(run, '.l-form .go', { travel: 640 }); away(); await until(run, () => S.screen === 'home'); await run.wait(2300);
  },
  // the whole Home screen in one go: up the road, quickly past all the goals, one that is nearly reached, back to the completed ones, then left alone: on to the next goals by itself and round to the start, down the page and back
  async walk(run) {
    begin(enterHome); await run.wait(1500); while (E.land.dataset.walk !== 'done') await run.wait(60); await run.wait(350); await tap(run, goal(0), { dx: 0.3, dy: 0.8 }); away(); await run.wait(1500);
    await tap(run, '#prev', { dx: 0.4 }); away(); await run.wait(1700); await tap(run, goal(8)); away(); await run.wait(1500); await tap(run, '#next'); away(); await run.wait(1500);
    await alone(run, 1600); await alone(run, 1600); await alone(run, 2200);
    const max = E.scroll.scrollHeight - G.H, g = $('.goals'), way = S.lang === 'ar' ? -1 : 1; await glide(run, Math.min(max, G.hero - G.safe - 30), 1300); await run.wait(450); g.style.scrollSnapType = 'none'; await glide(run, way * 939, 1100, g, 'scrollLeft'); g.style.scrollSnapType = ''; await run.wait(750); await glide(run, max, 1600); g.scrollLeft = 0; await run.wait(1500); await glide(run, 0, 1150); await run.wait(500);
  },
  // the goals page: the nearest goal gets a higher share and is reached, then along the road to the last one, which gets another picture
  async goals(run) {
    await loadGoals(); run.check(); begin(); await fromBox(run, 'goals'); await until(run, () => $('[data-w=yes]', E.trail)); await run.wait(2300); await tap(run, '[data-w=yes]'); away(); await run.wait(2100);
    await tap(run, '[data-w=money]'); await run.wait(620); await tap(run, $$('[data-w=pay]', E.trail).pop(), { travel: 420 }); away(); await run.wait(3700); await pull(run, '.r-rise', way() * 190, { dy: 0.3 }); await run.wait(1700);
    await tap(run, chip('Emergency fund'), { travel: 460 }); away(); await run.wait(2300); chip('New home')?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); await run.wait(420); await tap(run, chip('New home'), { travel: 420 }); away(); await run.wait(3300);
    await tap(run, '[data-w=pics]'); await run.wait(850); await tap(run, '.g-gr [data-p=sofa]', { travel: 460 }); away(); await run.wait(1500); await tap(run, '.g-pk .link', { travel: 460 }); away(); await run.wait(900); await tap(run, '[data-w=out]', { travel: 620 }); away(); await run.wait(2300);
  },
  // the person as an assistant: a higher share for the car, then a new goal in one sentence
  async talk(run) {
    await loadGoals(); run.check(); begin(); await run.wait(500); visit('goals', { at: GOALS.find((g) => g.pic === 'car') }); await until(run, () => R.bub); await run.wait(700); await tap(run, '.r-me', { dy: -2 }); away(); await answered(run); await run.wait(900);
    await tap(run, '[data-to=raise]'); await answered(run); await run.wait(1100); await tap(run, $$('[data-say]', E.trail)[0], { travel: 420 }); away(); await answered(run); await run.wait(1300);
    await tap(run, '.t-form input', { click: false }); away(); await type(run, $('.t-form input'), S.lang === 'ar' ? 'أنشئ لي هدف رحلة إلى اليابان بمبلغ 12,000 ريال حتى يونيو 2027' : 'Create a goal: trip to Japan, 12,000 by June 2027'); await run.wait(350); await tap(run, '.t-send', { travel: 420 }); away(); await answered(run); await run.wait(1500);
    await tap(run, '[data-to=make]'); away(); await until(run, () => !R.talk && R.bub); await run.wait(3400);
  },
  // the saved cards: another one to the front, make it the default, send it to the back, add one, remove one
  async cards(run) {
    begin(); await fromBox(run, 'cards'); await until(run, () => S.screen === 'cards'); await run.wait(2100); await tap(run, wallet.get(2)?.el, { dy: 0.12 }); away(); await run.wait(1450); await tap(run, '[data-act=setdef]'); away(); await run.wait(1700); hush();
    await pull(run, wallet.front.el, 170, { dx: 0.4, dy: 0.5, ms: 260 }); await run.wait(1500); await tap(run, '[data-act=addcard]'); away(); await run.wait(2500); await tap(run, '[data-act=rm]'); await run.wait(1150); await tap(run, '[data-a="1"]', { travel: 420 }); away(); await run.wait(2500);
  },
};
export async function play(name) { init(); stop(); if (!name || !scenes[name]) return; const run = (r = new Run()); S.demo = true; post({ type: 'playing', scene: name }); await quiet(scenes[name](run)); if (r === run) { r = null; over(); post({ type: 'done', scene: name }); } }
