// The sample plays itself: a finger moves over the screen and taps, the way a person would. A real touch takes over at once.
import { S, WK, go, exercise, resume, enter, fresh, app, views, ring, digits, sets, tell, clamp } from './app.js';
import { $, $$, calm } from './stage.js';

const hand = document.createElement('i'); hand.className = 'finger'; app.append(hand);
let run = 0, at = { x: 195, y: 760 };
class Stop extends Error {}
const nap = (me, ms) => new Promise((ok, no) => setTimeout(() => (me === run ? ok() : no(new Stop())), ms));
const frames = (me, ms, f) => new Promise((ok, no) => { const t0 = performance.now(); const go = (n) => { if (me !== run) { no(new Stop()); return; } const t = Math.min(1, (n - t0) / ms); f(t); if (t < 1) requestAnimationFrame(go); else ok(); }; requestAnimationFrame(go); });
const soft = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), out = (t) => 1 - (1 - t) ** 3;
const show = (v) => { hand.style.opacity = v ? 1 : 0; }, put = (x, y, s = 1) => { at = { x, y }; hand.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`; };
const mid = (el, dx = 0, dy = 0) => { const r = el.getBoundingClientRect(), a = app.getBoundingClientRect(); return [r.left - a.left + r.width / 2 + dx, r.top - a.top + r.height / 2 + dy]; };

function acting(me) {
  const glide = async (x, y, ms) => { const f = { ...at }, d = Math.hypot(x - f.x, y - f.y); show(true); await frames(me, ms || clamp(260 + d * 0.75, 300, 620), (t) => { const e = soft(t); put(f.x + (x - f.x) * e + Math.sin(t * Math.PI) * d * 0.05, f.y + (y - f.y) * e); }); };
  const tap = async (el, after = 500, dx, dy) => {
    if (typeof el === 'string') el = $(el, app); const [x, y] = mid(el, dx, dy); await glide(x, y); hand.classList.add('down'); el.classList.add('press'); await nap(me, 130); el.classList.remove('press'); hand.classList.remove('down'); el.click(); await nap(me, after);
  };
  const fire = (el, type, x, y) => { const a = app.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { bubbles: true, clientX: x + a.left, clientY: y + a.top, pointerId: 7, pointerType: 'touch' })); };
  // one finger down, along a few points, and up again
  const drag = async (el, from, stops, after = 400) => {
    await glide(...from); hand.classList.add('down'); await nap(me, 120); fire(el, 'pointerdown', ...from); let p = from; S.held = el;
    for (const [x, y, ms, hold = 0] of stops) { const a = p; await frames(me, ms, (t) => { const e = soft(t); put(a[0] + (x - a[0]) * e, a[1] + (y - a[1]) * e); fire(el, 'pointermove', at.x, at.y); }); p = [x, y]; if (hold) await nap(me, hold); }
    fire(el, 'pointerup', ...p); S.held = null; hand.classList.remove('down'); await nap(me, after);
  };
  // a swipe: the screen follows the finger, then glides on
  const swipe = async (dy, after = 500) => {
    const v = views[S.view], y0 = v.scrollTop, to = clamp(y0 + dy, 0, v.scrollHeight - v.clientHeight), way = Math.sign(to - y0); if (!way) return; const go = Math.min(Math.abs(to - y0), 300);
    await glide(322, way > 0 ? 590 : 270, 340); hand.classList.add('down'); await nap(me, 70); const [x, y] = [at.x, at.y]; await frames(me, 330, (t) => { const e = t * t * (3 - 2 * t) * 0.5 + t * 0.5; put(x - 6 * e, y - way * go * e); v.scrollTop = y0 + way * go * e; });
    hand.classList.remove('down'); show(false); const s = v.scrollTop; if (Math.abs(to - s) > 1) await frames(me, clamp(360 + Math.abs(to - s) * 0.7, 380, 900), (t) => { v.scrollTop = s + (to - s) * out(t); }); await nap(me, after);
  };
  return { glide, tap, drag, swipe, nap: (ms) => nap(me, ms), frames: (ms, f) => frames(me, ms, f) };
}

const SCENES = {
  async today({ nap, drag, tap, swipe }) {
    fresh('today'); enter(); await nap(1700);
    const d = $('#today .days'), [, y] = mid(d), x = (i) => 45 + 50 * i; await drag(d, [x(3), y], [[x(0), y, 820, 560], [x(4), y, 900, 560], [x(3), y, 340]], 420);
    await swipe(430, 380); await tap('.food [data-eat]', 1250); await swipe(500, 300); await tap('.water [data-w="1"]', 330); await tap('.water [data-w="1"]', 480); await tap('[data-tick="2"]', 1150, -120); await swipe(-2000, 500);
  },
  async workout({ nap, tap, frames }) {
    fresh('today'); await nap(500); await tap('#today [data-act=start]', 1750); await tap('#workout [data-kg="1"]', 1100); await tap('#workout [data-act=set]', 2950); await tap('.feel [value=right]', 260); show(false);
    const r = WK.rest; clearTimeout(WK.tt); const all = (r.end - Date.now()) / 1000; await frames(1700, (t) => { const left = all * (1 - soft(t)); $('.left', ring.el).innerHTML = digits(Math.ceil(left)); ring.part(left / r.all); }); resume(); await nap(560);
    const tick = async (keep = 0) => { const l = WK.log[WK.i].sets; for (const s of l.slice(0, l.length - keep)) { if (s.done) continue; s.done = true; WK.s = Math.min(l.indexOf(s) + 1, l.length - 1); sets(); await nap(120); } };
    await tick(); await nap(200); for (let i = 1; i < 5; i++) { S.enter = 60; exercise(i); S.enter = 0; await nap(i === 1 ? 1050 : 620); await tick(i === 4 ? 1 : 0); await nap(i === 4 ? 60 : 260); }
    WK.mins = 52; await tap('#workout [data-act=set]', 0); show(false); await nap(3900);
  },
  async nutrition({ nap, tap, drag, swipe }) {
    fresh('nutrition'); await nap(800); await tap('#nutrition .acts [data-eat]', 2350); const d = $('.dish'), [x, y] = mid(d); await drag(d, [x + 78, y + 20], [[x - 74, y + 26, 380]], 620);
    await tap('#nutrition [data-open=swap]', 900); await tap('.body [data-meal]', 1500, -40); show(false); await swipe(330, 1300); await swipe(-600, 400);
  },
  async progress({ nap, drag, swipe, frames }) {
    fresh('progress'); await nap(700); const c = $('.curve'), a = c.getBoundingClientRect(), o = app.getBoundingClientRect(), p = (i) => [S.P[i][0] + a.left - o.left, S.P[i][1] + a.top - o.top];
    await drag(c, p(7), [[...p(4), 760, 240], [...p(0), 860, 480], [...p(7), 1300]], 420); await swipe(430, 700); const s = $('.shelf'), w = s.scrollWidth - s.clientWidth; if (w > 8) { await frames(760, (t) => { s.scrollLeft = w * soft(t); }); await nap(480); await frames(620, (t) => { s.scrollLeft = w * (1 - soft(t)); }); } await swipe(500, 800); await swipe(-2000, 400);
  },
  async calendar({ nap, tap }) {
    fresh('calendar'); await nap(800); await tap('[data-date="2026-12-15"]', 750); await tap('[data-date="2026-12-18"]', 750); await tap('.pick [data-move]', 900); await tap('.body [data-to="2026-12-20"]', 1800, -110); await tap('[data-mon="-1"]', 1100); await tap('[data-mon="1"]', 800);
  },
  async community({ nap, tap, swipe }) { fresh('community'); await nap(800); await swipe(330, 500); const b = $$('.poll button')[0]; await tap(b, 1100, -100); await tap($$('[data-like]')[0], 900); await swipe(420, 1100); await swipe(-2000, 400); },
  async chat({ nap, tap }) {
    fresh('chat'); await nap(900); const i = $('.write input'), t = 'Set 3 flew up. Going for 110!'; await tap('.write input', 250); show(false); for (const c of t) { i.value += c; await nap(34); } await nap(300); await tap('.write [aria-label=Send]', 1700);
  },
};

export async function play(name) {
  const me = ++run; app.classList.add('demo'); show(false); put(300, 700); tell({ type: 'playing', scene: name });
  try { await SCENES[name](acting(me)); } catch (e) { if (!(e instanceof Stop)) throw e; return; } if (me === run) stop(true, name);
}
function stop(end, name) { run++; show(false); hand.classList.remove('down'); $$('.press').forEach((e) => e.classList.remove('press')); if (S.held) { dispatchEvent(new PointerEvent('pointerup')); S.held = null; } app.classList.remove('demo'); if (end !== undefined) tell({ type: 'done', scene: name }); }
['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach((n) => addEventListener(n, (e) => { if (e.isTrusted && app.classList.contains('demo')) stop(false); }, { capture: true, passive: true }));
addEventListener('message', (e) => {
  if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'play') play(m.scene); if (m.type === 'stop') stop(); if (m.type === 'enter') { S.live = true; enter(); }
  if (m.type === 'tap') { stop(false); const a = app.getBoundingClientRect(), el = document.elementFromPoint(m.x + a.left, m.y + a.top)?.closest('button,input,[data-day]'); if (el) { el.click(); if (el.matches('input')) el.focus(); } }
});
if (calm.matches) hand.style.transition = 'none';
tell({ type: 'ready' }); go; window.play = play;
