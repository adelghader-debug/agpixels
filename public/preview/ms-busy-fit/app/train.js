// The workout. Every set is a hill on the line, and the weight lifts the one that is next. For the rest the line closes into a ring that empties.
import { LOWER, LISTS, WEEK, COACH, PERWEEK, RACE, DAYS } from './data.js';
import { $, $$, calm, wait } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, SHAPE, STEP, heft, app, view, views, go, isTab, icon, pic, fmt, clamp, buzz, move, roll, count, toast, btn, backBar, face, head, press, pills, only, ask, shut, safe, tick, changed, line, bend, low } from './core.js';
import { hill, loop, on, bump, SOFT, OUT } from './curve.js';
import { T, week, letters, day, days, rank } from './today.js';
export const WK = { i: 0, s: 0, w: 105, r: 8, log: [], rest: null, kind: 'bar', live: false };
const u = () => S.unit, BAR = { lb: 45, kg: 20 };
export const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; export const digits = (s) => [...clock(s)].map((c) => `<i class="${c === ':' ? 'c' : ''}">${c}</i>`).join('');
const load_ = (e) => (e.kind === 'body' ? '' : `${heft(e.w, e.kind)} ${u()}${e.kind === 'db' ? ' each' : ''}`);

/* the plan of one day */
const plan = view('plan', 'Exercises', `${backBar()}<div class="say"><h1></h1><p class="sub"></p></div><div class="gear"></div>`, '<div class="memo"></div><ol class="exs"></ol>', { cls: 'roomy', foot: '<div class="acts"></div>' });
ACT.plan = (x) => {
  const d = WEEK[+x], l = LISTS[d.list], h = $('h1', plan); if (!l) return; h.innerHTML = d.head.join('<br>'); $('.sub', plan).textContent = `${+x === 3 ? 'Today' : d.day}, ${l.length} exercises, about ${d.min} min`;
  $('.gear', plan).innerHTML = [...new Set(l.map((e) => e.gear || { bar: 'Barbell', db: 'Dumbbells', stack: 'Cable machine', body: 'No equipment' }[e.kind]))].map((g) => `<span>${g}</span>`).join('');
  $('.memo', plan).innerHTML = `<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b><span>${COACH[d.list]}</span></span></div>`;
  $('.exs', plan).innerHTML = l.map((e, i) => `<li><b class="n">${i + 1}</b><span class="tx"><b>${e.name}</b><small>${e.sets} sets of ${e.reps}${e.rest ? `, rest ${clock(e.rest)}` : ''}</small></span>${e.w ? `<em>${load_(e)}</em>` : ''}</li>`).join('');
  $('.foot .acts', plan).innerHTML = d.is === 'today' ? btn('w', 'Start workout', 'data-act="start"') : d.is === 'done' ? btn('w', 'See summary', `data-open="record" data-x="${x}"`) : btn('g', 'Reschedule', `data-open="shift" data-x="2026-12-${d.date}"`); go('plan');
};

/* the workout screen */
const tool = (i, t, a) => `<button ${a}>${icon(i)}${t}</button>`;
const v = view('workout', 'Workout', `<div class="top"><button class="ib" data-act="leave" aria-label="Leave workout">${icon('x')}</button><button class="tt tally" data-open="all" aria-label="All exercises"><span></span>${icon('down')}</button><button class="ib" data-act="chatwith" data-x="Taylor" aria-label="Message Taylor">${icon('talk')}</button><button class="btn g s" data-act="finish">Finish</button></div><div class="segs" aria-hidden="true"></div>
  <div class="load"><h1></h1><p class="sub cue"></p><div class="lift"><p class="huge"><span></span><small></small></p><div class="pm"><button class="rb" data-act="kg" data-x="-1" aria-label="Less weight">${icon('minus')}</button><button class="rb" data-act="kg" data-x="1" aria-label="More weight">${icon('plus')}</button></div></div></div><div class="slot"><p class="best"><span></span></p></div>`,
`<div class="lift-ui"><div class="sets" role="group" aria-label="Sets"></div><div class="reps"><p><b>Reps</b><span></span></p><button class="rb" data-act="rep" data-x="-1" aria-label="One rep less">${icon('minus')}</button><output class="num"></output><button class="rb" data-act="rep" data-x="1" aria-label="One rep more">${icon('plus')}</button></div><button class="btn w xl" data-act="set">Set done</button><div class="tools">${tool('play', 'Video', 'data-open="film"')}${tool('swap', 'Swap', 'data-open="exswap"')}${tool('clock', 'Timer', 'data-open="timer"')}${tool('pen', 'Note', 'data-open="memo"')}${tool('skip', 'Skip', 'data-act="skip"')}</div></div>
  <div class="rest-ui" inert><p class="q">How was that?</p><div class="feel" role="group" aria-label="How was that?">${[['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too hard']].map(([a, t]) => `<button data-act="feel" data-x="${a}" aria-pressed="false">${t}</button>`).join('')}</div><p class="tips"></p><p class="nx"></p><div class="trio"><button class="btn g" data-act="more" data-x="-15" aria-label="15 seconds less">−15 s</button><button class="btn w" data-act="resume">Skip rest</button><button class="btn g" data-act="more" data-x="15" aria-label="15 seconds more">+15 s</button></div></div><p class="sr" role="status"></p>`, { cls: 'full' });
const huge = $('.huge span', v), slot = $('.slot', v), liftUi = $('.lift-ui', v), restUi = $('.rest-ui', v), left = $('.left'); $('.prop', v).append(left);
const E = () => LOWER[WK.i], L = () => WK.log[WK.i], step = (k) => STEP[u()][k] || 5, best = () => WK.best?.[E().id] ?? heft(E().best, E().kind);
const least = (k) => (k === 'bar' ? BAR[u()] : k === 'stack' ? step('stack') : u() === 'lb' ? 5 : 2.5), most = (k) => (k === 'bar' ? (u() === 'lb' ? 315 : 142.5) : k === 'stack' ? step('stack') * 10 : u() === 'lb' ? 80 : 35);

/* the line under the weight. x and h are where the tall hill is and how high, tx and th where it wants to be */
const Q = { x: 0, h: 0, vx: 0, vh: 0, tx: 0, th: 0, t: 0, c: [], old: null, t0: 0, way: 1 }, UP = 12;
const hills = (c, x, h) => { const k = S.k; return (q) => h * bump(q - x, 47 * k) + c.reduce((a, z) => a + 11 * k * bump(q - z, 21 * k) * (1 - bump(z - x, 84 * k)), 0); };
function aim(jump) {
  const k = S.k, top = slot.offsetHeight - 40 * k, b = best(), box = $('.sets', v), hb = Math.min(top * 0.62, top - UP * 2.4 * k); Q.c = $$('[data-x]', box).map((e) => e.offsetLeft + e.offsetWidth / 2 - box.scrollLeft); Q.tx = Q.c[WK.s] ?? S.W / 2; Q.th = clamp(hb + (WK.w - b) / step(WK.kind) * UP * k, 20 * k, top);
  const m = $('.best', v); m.style.transform = `translateY(${slot.offsetHeight - 14 * k - hb}px)`; m.classList.toggle('over', WK.w > b); m.classList.toggle('l', Q.tx > S.W * 0.56); $('span', m).textContent = `Best ${b} ${u()}`; if (jump) Object.assign(Q, { x: Q.tx, h: Q.th, vx: 0, vh: 0, old: null }); line.wake();
}
const pull = (n, stiff, brake, dt) => { for (let i = 0; i < 4; i++) { Q[`v${n}`] += ((Q[`t${n}`] - Q[n]) * stiff - Q[`v${n}`] * brake) * dt / 4; Q[n] += Q[`v${n}`] * dt / 4; } };
function sway(now) {
  const dt = Math.min(0.034, Math.max(0, (now - Q.t) / 1000)); Q.t = now; pull('x', 105, 20.5, dt); pull('h', 210, 25, dt); const base = low(v) - 14 * S.k, far = S.W + 130 * S.k, f = hills(Q.c, Q.x, Q.h), o = Q.old, p = o ? SOFT(clamp((now - Q.t0) / 680, 0, 1)) : 1; if (p >= 1) Q.old = null;
  // the next exercise comes in from the side, on the same line
  const side = Q.way * far, y = p >= 1 ? f : (x) => { const w = x + p * side; return (w - side / 2) * Q.way < S.W / 2 * Q.way ? o.f(w) : f(w - side); }, was = o ? o.x - p * side : 0, dot = p < 1 && was > -30 && was < S.W + 30 ? was : Q.x + (1 - p) * side;
  return { ...hill((x) => base - y(x), { b: on(dot), u: on(dot) }), live: p < 1 || Math.abs(Q.vx) + Math.abs(Q.vh) + Math.abs(Q.tx - Q.x) + Math.abs(Q.th - Q.h) > 0.3 };
}
function weigh(w, up) { w = clamp(w, least(WK.kind), most(WK.kind)); if (w === WK.w) return; WK.w = w; L().sets.forEach((s, i) => { if (i >= WK.s && !s.done) s.w = w; }); roll(huge, w, up); sets(); buzz(); }
// the dot can be pulled up and down as well
{ let y0 = null, w0 = 0; slot.addEventListener('pointerdown', (e) => { if (WK.rest) return; y0 = e.clientY; w0 = WK.w; }); addEventListener('pointermove', (e) => { if (y0 === null) return; const w = w0 + Math.round((y0 - e.clientY) / S.z / (UP * S.k)) * step(WK.kind); weigh(w, w > WK.w); }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { y0 = null; })); }
export function sets() {
  $('.sets', v).innerHTML = L().sets.map((s, i) => `<button data-act="pickset" data-x="${i}" class="${s.done ? 'done' : i === WK.s ? 'now' : ''}" aria-label="Set ${i + 1}${s.done ? ', done' : ''}"${i === WK.s ? ' aria-current="step"' : ''}><b>${s.w} × ${s.r}</b>${s.done ? 'Done' : `Set ${i + 1}`}</button>`).join('') + `<button class="add" data-act="addset" aria-label="Add a set">${icon('plus')}</button>`;
  const now = $('.sets .now', v); if (now) now.parentElement.scrollTo({ left: now.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }); $('.num', v).textContent = WK.r; bits(); if (S.view === 'workout') aim();
}
$('.sets', v).addEventListener('scroll', () => { if (S.view === 'workout' && !WK.rest) { aim(); Q.x = Q.tx; } }, { passive: true });
const tally = () => { const all = WK.log.flatMap((l) => l.sets); return [all.filter((s) => s.done).length, all.length]; };
function bits() { const [a, b] = tally(); $('.tally span', v).innerHTML = `${a} of ${b}<i> sets</i>`; $('.segs', v).innerHTML = WK.log.map((l, i) => `<i class="${i === WK.i ? 'now' : ''}"><u style="transform:scaleX(${l.sets.filter((s) => s.done).length / l.sets.length})"></u></i>`).join(''); }
export function exercise(i, how = '') {
  const was = WK.i; if (how === 'next' && was !== i && S.live && !calm.matches) Object.assign(Q, { old: { f: hills(Q.c, Q.x, Q.h), x: Q.x }, t0: performance.now(), way: i > was ? 1 : -1 }); WK.i = i; const e = E(); WK.kind = e.kind; WK.s = L().sets.findIndex((s) => !s.done); if (WK.s < 0) WK.s = L().sets.length - 1; const s = L().sets[WK.s]; WK.w = s.w; WK.r = s.r;
  $('h1', v).textContent = e.name; $('.cue', v).textContent = e.note; huge.textContent = s.w; $('.huge small', v).textContent = e.kind === 'db' ? `${u()} each` : u(); $('.reps p span', v).textContent = `Aim for ${e.reps}. Last time ${heft(e.last[0], e.kind)} × ${e.last[1]}`.replaceAll(' × ', '\u00a0×\u00a0'); $('.sets', v).scrollLeft = 0; sets();
  if (how === 'next') { const { old } = Q; aim(true); Q.old = old; if (old) [$('h1', v), $('.cue', v), $('.huge', v)].forEach((x) => move(x, [{ opacity: 0, transform: `translate3d(${Q.way * 34}px,0,0)` }, { opacity: 1, transform: 'none' }], 460)); }
}
export function begin() { WK.log = LOWER.map((e) => ({ sets: Array.from({ length: e.sets }, () => ({ w: heft(e.w, e.kind), r: e.r, done: false })), feel: '', note: '' })); Object.assign(WK, { t0: Date.now(), pb: {}, was: { ...WK.best }, rest: null, live: true, kind: LOWER[0].kind, i: 0 }); S.trail = []; resting(false); T.day = 3; go('workout'); }
SHOW.workout = ({ back }) => { if (!(back && WK.live)) exercise(WK.i); aim(true); };
SHAPE.workout = () => (WK.rest ? ringing : sway);
function resting(on) { v.classList.toggle('resting', on); liftUi.inert = on; $('.lift', v).inert = on; restUi.inert = !on; }

/* a set is done: the line closes into a ring and counts the rest */
export function done() {
  const e = E(), s = L().sets[WK.s]; if (WK.rest || !s) return; const pb = WK.w > best(); Object.assign(s, { done: true, w: WK.w, r: WK.r }); buzz(18); if (pb) { (WK.best ??= {})[e.id] = WK.w; WK.pb[e.id] = `${e.name}, ${WK.w} ${u()}${e.kind === 'db' ? ' each' : ''}`; } sets();
  let i = WK.i; if (L().sets.every((x) => x.done)) { i = LOWER.findIndex((_, n) => WK.log[n].sets.some((x) => !x.done)); if (i < 0) { finish(); return; } } rest(e.rest, i, pb);
}
let O = null;                                                                  // the ring: where it stands, and its shape
const circle = () => { const edge = low(v), top = $('.load', v).offsetTop + $('h1', v).offsetHeight, r = Math.min(112 * S.k, (edge - top - 52 * S.k) / 2), y = top + (edge - top) / 2 + 2 * S.k; O = { r, y, s: loop(S.W / 2, y, r, edge) }; left.style.transform = `translate3d(${S.W / 2}px,${y}px,0) scale(${(r / 112).toFixed(3)})`; return O.s; };
const over = () => { const r = WK.rest; return r ? clamp((r.end - Date.now()) / 1000 / r.all, 0, 1) : 0; }, part = (p) => ({ ...O.s, a: 1 - p, u: 1 - p }), ringing = () => ({ ...part(over()), slow: 30 });
export async function rest(sec, next = WK.i, pb = false) {
  const n = LOWER[next], l = WK.log[next], i = Math.max(0, l.sets.findIndex((x) => !x.done)), lap = pb ? 1500 : 0, r = WK.rest = { end: Date.now() + (sec + (lap + 900) / 1000) * 1000, all: sec, next }; resting(true);
  $('h1', v).textContent = pb ? 'New personal best' : 'Rest'; $('.nx', v).innerHTML = `Next: <b>${next === WK.i ? `set ${i + 1} of ${l.sets.length}` : n.name}</b>, ${l.sets[i].w} ${u()} × ${l.sets[i].r}`; $$('.feel button', v).forEach((b) => press(b, b.dataset.x === L().feel)); tips(); left.innerHTML = pb ? `<em>${WK.w}</em><small>${u()}</small>` : digits(sec); $('.sr', v).textContent = `Rest, ${clock(sec)}`; clearTimeout(WK.tt);
  const full = circle(); left.classList.add('on'); if (!await line.to(pb ? part(0) : full, S.live ? 900 : 0) || WK.rest !== r) return;
  if (pb) { buzz([20, 60, 40]); move(left, [{ opacity: 1, scale: 0.8 }, { opacity: 1, scale: 1.1 }, { opacity: 1, scale: 1 }], 620); if (!await line.to(full, lap, SOFT) || WK.rest !== r) return; await wait(260); if (WK.rest !== r) return; } r.end = Date.now() + sec * 1000; line.to(ringing, 0); ticking();
}
export const skim = (sec) => { const r = WK.rest; if (!r) return; clearTimeout(WK.tt); r.end = Date.now() + sec * 1000; left.innerHTML = digits(Math.ceil(sec)); line.set({ a: 1 - over(), u: 1 - over() }); };
export function ticking() { clearTimeout(WK.tt); const r = WK.rest; if (!r) return; const ms = r.end - Date.now(), s = Math.max(0, Math.ceil(ms / 1000)); left.innerHTML = digits(s); if (s <= 0) { buzz(60); resume(); return; } WK.tt = setTimeout(ticking, Math.max(60, ms - (s - 1) * 1000)); }
export function resume() { const r = WK.rest; if (!r) return; WK.rest = null; clearTimeout(WK.tt); resting(false); left.classList.remove('on'); exercise(r.next); aim(true); bend(820); }
const TIPS = { easy: 'Next time: more reps, about 5% more weight, or a slower tempo (3-1-3).', hard: 'Drop to 6 to 8 reps, take 10% off, or rest 30 to 60 seconds longer.', right: 'Right where it should be.' };
function tips() { const t = $('.tips', v), f = TIPS[L().feel] || 'Your answer goes to Taylor with the set.'; if (t.textContent !== f) { t.textContent = f; if (WK.rest) move(t, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 260); } }

/* done: the line becomes the week again, and the dot climbs today's hill */
const f = view('finish', 'Session complete', '<div class="top"></div><div class="say"><h1>Session <br>complete</h1><p class="sub">Lower Body Strength</p></div><div class="slot"></div>', '<div class="days dead" aria-hidden="true"></div><dl class="trip"><div><dt>Minutes</dt><dd></dd></div><div><dt>Sets</dt><dd></dd></div><div><dt></dt><dd></dd></div></dl><p class="pb"></p><button class="btn w xl" data-go="today">Return home</button>', { cls: 'full' });
const tall = () => $('.slot', f).offsetHeight, climbed = (k) => { const w = week(low(f), tall(), { dot: 3 }), x = w.u, from = on(145 * S.k); return { ...w, u: from + (x - from) * k, b: from + (x - from) * k, c: 0 }; };
SHAPE.finish = () => ({ ...climbed(1), c: 1 }); SHOW.finish = ({ still }) => !still;
const bests = (l) => `<b>${l.length} new personal best${l.length > 1 ? 's' : ''}</b>${l.slice(0, 2).join('<br>')}${l.length > 2 ? `<br>and ${l.length - 2} more` : ''}`;
export function finish() {
  const all = WK.log.flatMap((l, i) => l.sets.filter((s) => s.done).map((s) => s.w * s.r * (LOWER[i].kind === 'db' ? 2 : 1) * (LOWER[i].legs || 1))), sum = { min: WK.mins || Math.max(1, Math.round((Date.now() - WK.t0) / 60000)), sets: all.length, vol: all.reduce((a, b) => a + b, 0), unit: u(), log: structuredClone(WK.log), pb: Object.values(WK.pb) }; WK.mins = 0; WK.live = false;
  const d = WEEK[3]; WK.rest = null; clearTimeout(WK.tt); $('.days', f).innerHTML = letters(3, 'span');
  const dd = $$('dd', f); const dt = $$('dt', f); dt[0].textContent = sum.min === 1 ? 'Minute' : 'Minutes'; dt[1].textContent = sum.sets === 1 ? 'Set' : 'Sets'; dt[2].textContent = u() === 'lb' ? 'Pounds lifted' : 'Kilos lifted'; [sum.min, sum.sets, sum.vol].forEach((n, i) => { dd[i].dataset.v = 0; dd[i].textContent = 0; setTimeout(() => count(dd[i], n, 1100), calm.matches ? 0 : 700); }); $('.pb', f).innerHTML = sum.pb.length ? `${pic('cup')}<span>${bests(sum.pb)}</span>` : `${pic('check')}<span><b>3 workouts this week</b>2 to go: Full Body Power and a walk</span>`;
  S.trail = []; go('finish'); resting(false); left.classList.remove('on');
  const won = () => { buzz(30); Object.assign(d, { is: 'done', sum }); PERWEEK[7] = 3; RACE.board.find(([n]) => n === 'Maya')[1] = 11; rank(); days(); day(3, true); $('.days', f).innerHTML = letters(3, 'span'); changed(); };
  line.to(climbed(0), 860).then(async (ok) => { if (ok) ok = await line.to(climbed(1), 900, SOFT); won(); if (ok) line.to({ ...climbed(1), c: 1 }, 260, OUT); });
}
const quit = () => { clearTimeout(WK.tt); WK.rest = null; WK.live = false; Q.old = null; left.classList.remove('on'); resting(false); };

/* taps */
Object.assign(ACT, {
  start: () => { shut(); begin(); }, set: done, resume, more: (x) => { const r = WK.rest; if (!r) return; r.end = Math.max(Date.now() + 1000, r.end + x * 1000); r.all = Math.max(r.all, (r.end - Date.now()) / 1000); left.innerHTML = digits(Math.ceil((r.end - Date.now()) / 1000)); clearTimeout(WK.tt); WK.tt = setTimeout(ticking, 280); line.to(part(over()), 320, OUT).then((ok) => { if (ok && WK.rest === r) line.to(ringing, 0); }); buzz(); },
  kg: (x) => weigh(WK.w + x * step(WK.kind), x > 0), rep: (x) => { WK.r = clamp(WK.r + +x, 1, 40); const s = L().sets[WK.s]; if (!s.done) s.r = WK.r; roll($('.num', v), WK.r, x > 0); const c = $('.sets .now b', v); if (c) c.textContent = `${WK.w} × ${WK.r}`; buzz(); },
  pickset: (x) => { const s = L().sets[+x]; WK.s = +x; WK.r = s.r; const up = s.w > WK.w; if (s.w !== WK.w) { WK.w = s.w; roll(huge, s.w, up); } sets(); buzz(); }, addset: () => { const l = L().sets; l.push({ w: WK.w, r: WK.r, done: false }); if (l[WK.s].done) WK.s = l.length - 1; sets(); $('.sets', v).scrollLeft = 1e4; buzz(); },
  skip: () => { const n = LOWER.findIndex((_, i) => i > WK.i && WK.log[i].sets.some((s) => !s.done)); if (n < 0) { OPEN.end(); return; } exercise(n, 'next'); }, feel: (x, b) => { L().feel = x; only(b); tips(); buzz(); }, leave: () => (tally()[0] ? OPEN.leave() : (quit(), go('today'))), finish: () => (tally()[0] ? OPEN.end() : OPEN.leave()), end: () => { shut(); finish(); }, quit: () => { shut(); quit(); WK.best = WK.was; go('today'); },
  toex: (x) => { shut(); if (WK.rest) { WK.rest.next = +x; resume(); } else exercise(+x, 'next'); }, takeex: (x) => { shut(); E().name = x; $('h1', v).textContent = x; toast('Swapped for today'); }, keepnote: () => { L().note = $('.modal textarea').value.trim(); shut(); toast('Note saved'); }, justrest: (x) => { shut(); rest(+x, WK.i); },
});
const lines = (l) => `<div class="lines">${l.join('')}</div>`;
export const film = (act = 'data-act="say" data-x="Your coach\'s video plays here in the real app."') => `<button class="film" ${act}><svg viewBox="0 0 342 178" preserveAspectRatio="none" aria-hidden="true"><path class="gr" d="M-6 150C60 150 88 62 171 62S282 150 348 150V184H-6Z"/><path class="lt" d="M-6 150C60 150 88 62 171 62S282 150 348 150"/></svg><span class="rb w">${icon('play')}</span></button>`;
Object.assign(OPEN, {
  all: () => ask(`<h2>All exercises</h2>${lines(LOWER.map((e, i) => { const l = WK.log[i].sets, n = l.filter((s) => s.done).length; return `<button class="row" data-act="toex" data-x="${i}">${tick(n === l.length)}<span class="tx"><b>${e.name}</b><small>${n} of ${l.length} sets done</small></span></button>`; }))}`),
  film: () => { const e = E(); ask(`<h2>${e.name}</h2>${film()}<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b><span>${e.note}</span></span></div>`); },
  memo: () => ask(`<h2>Note for ${E().name}</h2><textarea class="area" rows="4" placeholder="How did it feel?">${safe(L().note)}</textarea><button class="btn w xl" data-act="keepnote">Save</button>`),
  timer: () => ask(`<h2>Rest timer</h2><div class="four">${[[30, '30 s'], [60, '1 min'], [90, '1.5 min'], [120, '2 min']].map(([s, t]) => btn('g', t, `data-act="justrest" data-x="${s}"`)).join('')}</div>`),
  exswap: () => ask(`<h2>Swap ${E().name}</h2><p class="mut">Your coach picked these swaps.</p>${lines(E().swaps.map((n) => `<button class="row" data-act="takeex" data-x="${n}"><span class="ic">${icon('swap')}</span><span class="tx"><b>${n}</b><small>${E().sets} sets of ${E().reps}</small></span></button>`))}`),
  end: () => { const [a, b] = tally(); ask(`<h2>Finish workout?</h2><p class="mut">You logged ${a} of ${b} sets.</p><button class="btn w xl" data-act="end">Finish</button><button class="btn g xl" data-act="shut">Keep going</button>`); },
  leave: () => ask(`<h2>Discard workout?</h2><p class="mut">Nothing from this session will be saved.</p><button class="btn w xl" data-act="shut">Keep going</button><button class="btn g xl" data-act="quit">Discard</button>`),
  record: (x) => { const d = WEEK[+x], s = d.sum, un = s.unit || 'lb', same = un === u(), how = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' }, list = s.log ? LOWER.map((e, i) => ({ name: e.name, sets: s.log[i].sets.filter((q) => q.done).map((q) => `${q.r} × ${q.w} ${un}`), how: s.log[i].feel, note: s.log[i].note })).filter((e) => e.sets.length) : (LISTS[d.list] || []).map((e) => ({ name: e.name, sets: e.r.map((r) => `${r} × ${heft(e.w, e.kind)} ${u()}`), how: e.how }));
    ask(`<h2>${d.head.join(' ')}</h2><p class="mut">${d.day}, December ${d.date}</p><dl class="trip"><div><dt>${s.min === 1 ? 'Minute' : 'Minutes'}</dt><dd>${s.min}</dd></div>${s.sets ? `<div><dt>${s.sets === 1 ? 'Set' : 'Sets'}</dt><dd>${s.sets}</dd></div><div><dt>${u() === 'lb' ? 'Pounds' : 'Kilos'} lifted</dt><dd>${fmt(same ? s.vol : un === 'lb' ? s.vol * 0.45359 : s.vol / 0.45359)}</dd></div>` : ''}</dl>${s.pb?.length ? `<p class="pb">${pic('cup')}<span>${bests(s.pb)}</span></p>` : ''}${list.map((e) => `<div class="did"><b>${e.name}</b>${e.how ? `<small>${how[e.how]}</small>` : ''}<p>${e.sets.map((q) => `<span>${q}</span>`).join('')}</p>${e.note ? `<p class="mut">${safe(e.note)}</p>` : ''}</div>`).join('')}`, { tall: list.length > 0 }); },
});
RESET.push(() => { quit(); WK.best = null; }); SIZED.push(() => { if (S.view === 'workout') { if (WK.rest) circle(); aim(true); bend(0); } if (S.view === 'finish') bend(0); });
