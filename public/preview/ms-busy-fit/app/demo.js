// The sample plays itself: a finger moves over the screen and taps, the way a person would. A real touch takes over at once.
import { $, $$, calm } from './stage.js';
import { S, app, views, tell, clamp } from './core.js';
import { fresh, enter, follow } from './run.js';
import { WK, skim, sets, exercise, resume } from './train.js';
import { G } from './progress.js';

const hand = document.createElement('i'); hand.className = 'finger'; app.append(hand);
let run = 0, at = { x: 195, y: 760 }, held = null;
class Stop extends Error {}
const nap = (me, ms) => new Promise((ok, no) => setTimeout(() => (me === run ? ok() : no(new Stop())), ms));
const frames = (me, ms, f) => new Promise((ok, no) => { const t0 = performance.now(), go = (n) => { if (me !== run) { no(new Stop()); return; } const t = clamp((n - t0) / ms, 0, 1); f(t); if (t < 1) requestAnimationFrame(go); else ok(); }; requestAnimationFrame(go); });
const soft = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), out = (t) => 1 - (1 - t) ** 3;
const show = (v) => { hand.style.opacity = v ? 1 : 0; }, put = (x, y) => { at = { x, y }; hand.style.transform = `translate3d(${x}px,${y}px,0)`; };
const mid = (el, dx = 0, dy = 0) => { const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); return [r.left - a.left + r.width / 2 + dx, r.top - a.top + r.height / 2 + dy]; };
const fire = (el, type, x, y) => { const a = app.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x + a.left, clientY: y + a.top, pointerId: 7, pointerType: 'touch' })); };

function acting(me) {
  const glide = async (x, y, ms) => { const f = { ...at }, d = Math.hypot(x - f.x, y - f.y); show(true); await frames(me, ms || clamp(240 + d * 0.7, 280, 580), (t) => { const e = soft(t); put(f.x + (x - f.x) * e + Math.sin(t * Math.PI) * d * 0.05, f.y + (y - f.y) * e); }); };
  const tap = async (el, after = 500, dx, dy) => {
    if (typeof el === 'string') el = $(el, app); const [x, y] = mid(el, dx, dy); await glide(x, y); hand.classList.add('down'); el.classList.add('press'); await nap(me, 130); el.classList.remove('press'); hand.classList.remove('down'); el.click(); await nap(me, after);
  };
  // one finger down, along a few points, and up again
  const drag = async (el, from, stops, after = 400) => {
    await glide(...from); hand.classList.add('down'); await nap(me, 120); fire(el, 'pointerdown', ...from); let p = from; held = el;
    for (const [x, y, ms, hold = 0] of stops) { const a = p; await frames(me, ms, (t) => { const e = soft(t); put(a[0] + (x - a[0]) * e, a[1] + (y - a[1]) * e); fire(el, 'pointermove', at.x, at.y); }); p = [x, y]; if (hold) await nap(me, hold); }
    fire(el, 'pointerup', ...p); held = null; hand.classList.remove('down'); await nap(me, after);
  };
  // a swipe: the screen follows the finger, then glides on
  const swipe = async (dy, after = 500) => {
    const v = views[S.view], y0 = v.scrollTop, to = clamp(y0 + dy, 0, v.scrollHeight - v.clientHeight), way = Math.sign(to - y0); if (!way) return; const go = Math.min(Math.abs(to - y0), 300);
    await glide(322, way > 0 ? 590 : 270, 320); hand.classList.add('down'); await nap(me, 60); const { x, y } = at; await frames(me, 310, (t) => { const e = t * t * (3 - 2 * t) * 0.5 + t * 0.5; put(x - 6 * e, y - way * go * e); v.scrollTop = y0 + way * go * e; });
    hand.classList.remove('down'); show(false); const s = v.scrollTop; if (Math.abs(to - s) > 1) await frames(me, clamp(340 + Math.abs(to - s) * 0.6, 360, 860), (t) => { v.scrollTop = s + (to - s) * out(t); }); await nap(me, after);
  };
  // swipe until a part of the screen stands at a height
  const see = (el, y = 110, after) => { if (typeof el === 'string') el = $(el, app); return swipe(el.getBoundingClientRect().top - app.getBoundingClientRect().top - y, after); };
  return { glide, tap, drag, swipe, see, nap: (ms) => nap(me, ms), frames: (ms, f) => frames(me, ms, f) };
}

const SCENES = {
  async today({ nap, drag, tap, swipe, see }) {
    fresh('today'); enter(); await nap(1500);
    const d = $('#today .days'), [, y] = mid(d), x = (i) => 45 + 50 * i; await drag(d, [x(3), y - 30], [[x(0), y - 30, 800, 480], [x(4), y - 30, 860, 480], [x(3), y - 30, 320]], 360);
    await see('#today .also', 210, 320); await tap('#today .also [data-act=eat]', 1050); await see('#today [data-rows]', 170, 280); await tap('#today .water [data-act=ml][data-x="1"]', 420); await tap('#today .water [data-act=ml][data-x="1"]', 520); await tap('#today [data-act=habit][data-x="2"]', 800, -90);
    await see('#today .road', 250, 900); await see('#today .shelf', 330, 900); await swipe(-9000, 500);
  },
  async workout({ nap, tap, frames }) {
    fresh('today'); await nap(450); await tap('#today [data-act=start]', 1700); await tap('#workout [data-act=kg][data-x="1"]', 1050); await tap('#workout [data-act=set]', 2900); await tap('#workout .feel [data-x=right]', 260); show(false);
    const all = (WK.rest.end - Date.now()) / 1000; await frames(1700, (t) => skim(all * (1 - soft(t)))); resume(); await nap(900);
    const tick = async (keep = 0) => { const l = WK.log[WK.i].sets; for (const s of l.slice(0, l.length - keep)) { if (s.done) continue; s.done = true; WK.s = Math.min(l.indexOf(s) + 1, l.length - 1); sets(); await nap(115); } };
    await tick(); await nap(180); for (let i = 1; i < 5; i++) { if (i === 3) { WK.log[3].sets.forEach((s) => { s.done = true; }); continue; } exercise(i, 'next'); await nap(i === 1 ? 950 : 760); if (i === 4) { await tap('#workout [data-act=kg][data-x="1"]', 520); show(false); } await tick(i === 4 ? 1 : 0); await nap(i === 4 ? 60 : 300); }
    WK.mins = 52; await tap('#workout [data-act=set]', 0); show(false); await nap(3700);
  },
  async nutrition({ nap, tap, drag, swipe, see }) {
    fresh('nutrition'); await nap(750); await tap('#nutrition .acts [data-act=eat]', 2250); const d = $('.dish'), [x, y] = mid(d); await drag(d, [x + 78, y + 20], [[x - 74, y + 26, 360]], 560);
    await tap('#nutrition .acts [data-open=swap]', 850); await tap('.modal .pick-list button', 1200, -40); show(false); await see('#nutrition [data-pills]', 260, 260); await tap('#nutrition [data-act=pill][data-x="1"]', 600, -60); await swipe(-9000, 260);
    await tap('#nutrition .top [data-go=grocery]', 850); await tap('#grocery .aisles .buy', 240, -90); await tap('#grocery .aisles .buy:nth-child(2)', 240, -90); await tap('#grocery .aisles .buy:nth-child(3)', 900, -90);
  },
  async progress({ nap, drag, tap, swipe, see }) {
    fresh('progress'); await nap(650); const p = (i) => [G.P[i][0] + 3, G.P[i][1] + 40], n = G.P.length - 1; await drag($('.curve'), p(n), [[...p(4), 720, 220], [...p(0), 820, 440], [...p(n), 1200]], 380);
    await see('#progress .bars', 330, 850); await see('#progress [data-tape]', 200, 300); await tap('#progress [data-open=tape][data-x="1"]', 1500, -80); await tap('.veil', 420, 0, -330); await see('#progress .poses', 330, 900); await swipe(-9000, 400);
  },
  async calendar({ nap, tap, drag, swipe }) {
    fresh('calendar'); await nap(700); await tap('#calendar [data-x="2026-12-15"]', 700); await tap('#calendar .seg [data-x=week]', 900); show(false); await swipe(210, 260); const g = $('#calendar .card[data-s="2026-12-18"] .grip'), to = $('#calendar .slotday[data-s="2026-12-20"]'), [x, y] = mid(g), [, y2] = mid(to); await drag(g, [x, y], [[x - 2, y2 + 4, 900, 260]], 1300);
    await swipe(-9000, 260); await tap('#calendar .seg [data-x=month]', 1000); await tap('#calendar .top [data-x="1"]', 800); await tap('#calendar .top [data-x="-1"]', 700);
  },
  async habits({ nap, tap }) {
    fresh('habits'); await nap(1100); await tap('#habits [data-act=habit][data-x="0"]', 1000, -60); for (let i = 0; i < 5; i++) await tap('#habits .water [data-act=ml][data-x="1"]', i === 4 ? 1300 : 150); await tap('#habits [data-act=habit][data-x="2"]', 600, -60); show(false); await nap(2300);
  },
  async water({ nap, tap, drag }) {
    fresh('water'); await nap(1100); await tap('#water .pour [data-x="1"]', 1500); const h = $('#water .hold'), [x, y] = mid(h); await drag(h, [x, y], [[x + 6, y + 96, 900, 260], [x - 4, y - 30, 900, 200], [x, y - 128, 1000, 300]], 500); show(false); await nap(2600);
  },
  async community({ nap, tap, swipe, see }) { fresh('community'); await nap(750); await see('#community .poll', 330, 380); await tap('#community .poll button', 1000, -90); await tap($$('#community [data-act=react]')[1], 480); await tap($$('#community [data-act=emo]')[1], 850); await swipe(430, 800); await tap($$('#community [data-open=talk]')[2], 1500); await tap('.veil', 420, 0, -340); await swipe(-9000, 400); },
  async chat({ nap, tap }) {
    fresh('chat'); await nap(850); const i = $('#chat .write input'), t = 'Set 3 flew up. Going for 110!'; await tap(i, 250); show(false); for (const c of t) { i.value += c; await nap(34); } await nap(280); await tap('#chat .write [aria-label=Send]', 1700);
  },
};

export async function play(name) {
  const me = ++run; app.classList.add('demo'); show(false); put(300, 700); tell({ type: 'playing', scene: name }); const t0 = performance.now();
  try { await SCENES[name](acting(me)); } catch (e) { if (!(e instanceof Stop)) throw e; return; } if (me === run) stop(true, name, (performance.now() - t0) / 1000);
}
function stop(end, name, sec) { run++; show(false); hand.classList.remove('down'); $$('.press').forEach((e) => e.classList.remove('press')); if (held) { held = null; dispatchEvent(new PointerEvent('pointercancel')); } app.classList.remove('demo'); if (end !== undefined) tell({ type: 'done', scene: name, sec }); }
['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((n) => addEventListener(n, (e) => { if (e.isTrusted && app.classList.contains('demo')) stop(false); }, { capture: true, passive: true }));
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'play') play(m.scene); if (m.type === 'stop') stop(); if (m.type === 'follow') follow(); if (m.type === 'enter') { S.live = true; enter(m.from, m.at); }
  if (m.type === 'tap') { stop(false); const a = app.getBoundingClientRect(), t = document.elementFromPoint(m.x + a.left, m.y + a.top), el = t?.closest('button,input,textarea,summary'), c = t?.closest('.curve'); if (el) { el.click(); if (el.matches('input,textarea')) el.focus(); } else if (c) { fire(c, 'pointerdown', m.x, m.y); fire(c, 'pointerup', m.x, m.y); } }
});
if (calm.matches) hand.style.transition = 'none';
tell({ type: 'ready' }); window.playScene = play;
