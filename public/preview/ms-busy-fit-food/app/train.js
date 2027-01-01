// The workout. The plates on the bar are the weight, and the rest is a plate that empties.
import { LOWER, LISTS, WEEK, COACH, PERWEEK, RACE, DAYS } from './data.js';
import { $, $$, calm, wait, Ring, across } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, STEP, heft, app, view, views, go, isTab, icon, fmt, clamp, buzz, move, roll, count, toast, btn, backBar, face, head, press, pills, only, ask, shut, sheet, safe, tick, changed } from './core.js';
import { shows } from './period.js';
import { bar, B, at, carry, stand, away } from './bar.js';
import { T, weekOn, letters, day, days, rank } from './today.js';
export const ring = new Ring($('#ring'));
export const WK = { i: 0, s: 0, w: 105, r: 8, log: [], rest: null, kind: 'bar', live: false };
const u = () => S.unit, BAR = { lb: 45, kg: 20 }, PLATES = { lb: [45, 35, 25, 10, 5, 2.5], kg: [20, 15, 10, 5, 2.5, 1.25] }, PIC = ['w45', 'w35', 'w25', 'w10', 'w5', 'w2'], THICK = [32, 28, 25, 19, 15, 12], DIAM = [186, 166, 144, 110, 84, 62];
export const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; export const digits = (s) => [...clock(s)].map((c) => `<i class="${c === ':' ? 'c' : ''}">${c}</i>`).join('');
const load_ = (e) => (e.kind === 'body' ? '' : `${heft(e.w, e.kind)} ${u()}${e.kind === 'db' ? ' each' : ''}`);

/* the plan of one day */
const plan = view('plan', 'Exercises', `${backBar('', '', 'Your session')}<div class="cover" aria-hidden="true"></div><div class="say"><h1></h1><p class="sub"></p></div><div class="gear"></div>`, '<div class="memo"></div><ol class="exs"></ol>', { cls: 'roomy', foot: '<div class="acts"></div>' });
// a long instruction shows its first lines, with more and less
const long2 = (t) => `<span class="${t.length > 96 ? 'cl' : ''}">${t}</span>${t.length > 96 ? '<button class="lk" data-act="moreless" aria-expanded="false">more</button>' : ''}`;
ACT.moreless = (x, b) => { const e = b.previousElementSibling, on = e.classList.toggle('cl'); b.textContent = on ? 'more' : 'less'; b.setAttribute('aria-expanded', !on); };
ACT.plan = (x) => {
  const d = WEEK[+x], l = LISTS[d.list], h = $('h1', plan); if (!l) return; h.innerHTML = d.head.join('<br>'); $('.sub', plan).textContent = `${+x === 3 ? 'Today' : d.day}, ${l.length} exercises, about ${d.min} min`;
  $('.gear', plan).innerHTML = [...new Set(l.map((e) => e.gear || { bar: 'Barbell', db: 'Dumbbells', stack: 'Cable machine', body: 'No equipment' }[e.kind]))].map((g) => `<span>${g}</span>`).join('');
  $('.memo', plan).innerHTML = `<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b>${long2(COACH[d.list])}</span></div>`; $('.cover', plan).innerHTML = FILM[l[0].kind] || FILM.bar;
  $('.exs', plan).innerHTML = l.map((e, i) => `<li><b class="n">${i + 1}</b><span class="tx"><b>${e.name}</b><small>${e.sets} sets of ${e.reps}${e.rest ? `, rest ${clock(e.rest)}` : ''}</small></span>${e.w ? `<em>${load_(e)}</em>` : ''}</li>`).join('');
  $('.foot .acts', plan).innerHTML = d.is === 'today' ? btn('w', 'Start workout', 'data-act="start"') : d.is === 'done' ? btn('w', 'See summary', `data-open="record" data-x="${x}"`) : btn('g', 'Reschedule', `data-open="shift" data-x="2026-12-${d.date}"`); go('plan');
};
SHOW.plan = away;

/* the workout screen */
const tool = (i, t, a) => `<button ${a}>${icon(i)}${t}</button>`;
const v = view('workout', 'Workout', `<div class="top"><button class="ib" data-act="leave" aria-label="Leave workout">${icon('x')}</button><button class="tt tally" data-open="all" aria-label="All exercises"><span></span>${icon('down')}</button><button class="ib" data-act="chatwith" data-x="Taylor" aria-label="Message Taylor">${icon('talk')}</button><button class="btn g s" data-act="finish">Finish</button></div><div class="segs" aria-hidden="true"></div>
  <div class="load"><h1></h1><p class="sub cue"></p><div class="lift"><p class="huge"><span></span><small></small></p><div class="pm"><button class="rb" data-act="kg" data-x="-1" aria-label="Less weight">${icon('minus')}</button><button class="rb" data-act="kg" data-x="1" aria-label="More weight">${icon('plus')}</button></div></div></div><div class="slot"><p class="marks"><b></b><span></span></p><div class="hand"><img class="far" src="img/db.webp" alt=""><img class="near" src="img/db.webp" alt=""></div><div class="pile"></div></div>`,
`<div class="lift-ui"><div class="sets" role="group" aria-label="Sets"></div><div class="reps"><p><b>Reps</b><span></span></p><button class="rb" data-act="rep" data-x="-1" aria-label="One rep less">${icon('minus')}</button><output class="num"></output><button class="rb" data-act="rep" data-x="1" aria-label="One rep more">${icon('plus')}</button></div><button class="btn w xl" data-act="set">Set done</button><div class="tools">${tool('play', 'Video', 'data-open="film"')}${tool('swap', 'Swap', 'data-open="exswap"')}${tool('clock', 'Timer', 'data-open="timer"')}${tool('pen', 'Note', 'data-open="memo"')}${tool('skip', 'Skip', 'data-act="skip"')}</div></div>
  <div class="rest-ui" inert><p class="q">How was that?</p><div class="feel" role="group" aria-label="How was that?">${[['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too hard']].map(([a, t]) => `<button data-act="feel" data-x="${a}" aria-pressed="false">${t}</button>`).join('')}</div><p class="tips"></p><p class="nx"></p><div class="trio"><button class="btn g" data-act="more" data-x="-15" aria-label="15 seconds less">−15 s</button><button class="btn w" data-act="resume">Skip rest</button><button class="btn g" data-act="more" data-x="15" aria-label="15 seconds more">+15 s</button></div></div><p class="sr" role="status"></p>`, { cls: 'full' });
const hero = $('.hero', v), hand = $('.hand', v), pile = $('.pile', v), huge = $('.huge span', v), liftUi = $('.lift-ui', v), restUi = $('.rest-ui', v), prop = $('.prop', v); prop.append(ring.el);
const E = () => LOWER[WK.i], L = () => WK.log[WK.i], edge = () => hero.offsetHeight, step = (k) => STEP[u()][k] || 5;
const least = (k) => (k === 'bar' ? BAR[u()] : k === 'stack' ? step('stack') : u() === 'lb' ? 5 : 2.5), most = (k) => (k === 'bar' ? (u() === 'lb' ? 315 : 142.5) : k === 'stack' ? step('stack') * 10 : u() === 'lb' ? 80 : 35);
function side(w) { let s = (w - BAR[u()]) / 2; const o = []; PLATES[u()].forEach((p, i) => { while (s >= p - 1e-6) { o.push(i); s -= p; } }); return o; }
const room = () => { const s = $('.slot', v); return { top: s.offsetTop, h: s.offsetHeight, s: Math.min(S.k * 1.2, (s.offsetHeight - 10) / 192) }; };

/* where the weight stands */
function place(still = !S.live) {
  const r = room(), y = edge(), big = Math.max(...side(WK.w).map((i) => DIAM[i]), 28); hand.classList.toggle('on', WK.kind === 'db' && !WK.rest); pile.classList.toggle('on', WK.kind === 'stack' && !WK.rest);
  if (WK.kind === 'bar') stand({ edge: y, s: r.s, big, x: WK.rest ? -S.W - 100 : 0, still, show: WK.rest ? '' : 'rod' }); else { at.style.opacity = 0; away(); }
  const f = Math.min(S.k, r.h / 150), n = clamp((WK.w - least('db')) / (most('db') * 0.6), 0, 1.15); hand.style.transform = `translate3d(${S.W * 0.52}px,0,0) scale(${(f * (0.68 + 0.36 * n)).toFixed(3)})`; pile.style.transform = `translate3d(${S.W * 0.5}px,0,0) scale(${Math.min(S.k, (r.h - 8) / 200).toFixed(3)})`;
}
function load(w, clip) {
  const x0 = 66, list = [{ key: 'collar', img: 'collar', x: x0 }], seen = {}, on = side(w); let a = 9;
  on.forEach((i) => { const t = THICK[i], n = seen[i] = (seen[i] || 0) + 1; a += t / 2; list.push({ key: `w${i}-${n}`, img: PIC[i], x: x0 + across(a) }); a += t / 2 + 12; });
  if (clip) list.push({ key: 'clip', img: 'clip', x: x0 + across(a + 5) }); bar.show(list, { step: 110, late: WK.late || 0, still: !S.live });
  says(on.length ? on.map((i) => PLATES[u()][i]).join(' + ') : '0', on.length ? `on each side<br>of a ${BAR[u()]} ${u()} bar` : `only the<br>${BAR[u()]} ${u()} bar`);
}
function says(a, b) { const m = $('.marks', v); if ($('b', m).textContent === a && m.classList.contains('on')) return; m.classList.remove('on'); clearTimeout(m.t); if (!a) return; m.t = setTimeout(() => { $('b', m).textContent = a; $('span', m).innerHTML = b; m.classList.add('on'); }, calm.matches || !S.live ? 0 : WK.late ? 900 : 260); }
function heavy() {
  says(''); if (WK.kind !== 'stack') return; const n = Math.round(WK.w / step('stack')); if (!pile.children.length) pile.innerHTML = `<i class="rods"></i>${Array.from({ length: 10 }, (_, i) => `<img src="img/slabdim.webp" alt="" style="top:${i * 18}px"><img class="b" src="img/slablit.webp" alt="" style="top:${i * 18}px">`).join('')}<img class="pin" src="img/pin.webp" alt="">`;
  $$('.b', pile).forEach((b, i) => { b.style.opacity = i < n ? 1 : 0; }); $('.pin', pile).style.transform = `translate3d(0,${(n - 1) * 18}px,0)`;
}
function weigh(w, up) {
  w = clamp(w, least(WK.kind), most(WK.kind)); if (w === WK.w) return; WK.w = w; L().sets.forEach((s, i) => { if (i >= WK.s && !s.done) s.w = w; }); roll(huge, w, up); sets(); buzz(); place(false);
  if (WK.kind === 'bar') { load(w, false); clearTimeout(WK.ct); WK.ct = setTimeout(() => { if (S.view === 'workout' && WK.kind === 'bar') load(WK.w, true); }, calm.matches ? 0 : 640); } else heavy();
}
export function sets() {
  $('.sets', v).innerHTML = L().sets.map((s, i) => `<button data-act="pickset" data-x="${i}" class="${s.done ? 'done' : i === WK.s ? 'now' : ''}" aria-label="Set ${i + 1}${s.done ? ', done' : ''}"${i === WK.s ? ' aria-current="step"' : ''}><b>${s.w} × ${s.r}</b>${s.done ? 'Done' : `Set ${i + 1}`}</button>`).join('') + `<button class="add" data-act="addset" aria-label="Add a set">${icon('plus')}</button>`;
  const now = $('.sets .now', v); if (now) now.parentElement.scrollTo({ left: now.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }); $('.num', v).textContent = WK.r; bits();
}
const tally = () => { const all = WK.log.flatMap((l) => l.sets); return [all.filter((s) => s.done).length, all.length]; };
function bits() { const [a, b] = tally(); $('.tally span', v).innerHTML = `${a} of ${b}<i> sets</i>`; $('.segs', v).innerHTML = WK.log.map((l, i) => `<i class="${i === WK.i ? 'now' : ''}"><u style="transform:scaleX(${l.sets.filter((s) => s.done).length / l.sets.length})"></u></i>`).join(''); }
export function exercise(i, still) {
  if (LOWER[i].kind !== WK.kind) pile.innerHTML = ''; WK.i = i; const e = E(); WK.kind = e.kind; WK.s = L().sets.findIndex((s) => !s.done); if (WK.s < 0) WK.s = L().sets.length - 1; const s = L().sets[WK.s]; WK.w = s.w; WK.r = s.r;
  $('h1', v).textContent = e.name; $('.cue', v).textContent = e.note; huge.textContent = s.w; $('.huge small', v).textContent = e.kind === 'db' ? `${u()} each` : u(); $('.reps p span', v).textContent = `Aim for ${e.reps}. Last time ${heft(e.last[0], e.kind)} × ${e.last[1]}`.replaceAll(' × ', '\u00a0×\u00a0'); sets(); place(still); if (e.kind === 'bar') load(WK.w, true); else heavy();
}
export function begin() { WK.log = LOWER.map((e) => ({ sets: Array.from({ length: e.sets }, () => ({ w: heft(e.w, e.kind), r: e.r, done: false })), feel: '', note: '' })); Object.assign(WK, { t0: Date.now(), pb: {}, was: { ...WK.best }, rest: null, live: true, kind: LOWER[0].kind, i: 0, late: 260 }); S.trail = []; resting(false); T.hole = false; T.day = 3; go('workout'); }
SHOW.workout = ({ still, back }) => { carry('workout'); prop.append(ring.el); if (back && WK.live) { place(true); return; } if (WK.kind === 'bar') at.style.opacity = 1; exercise(WK.i, still); WK.late = 0; };
function resting(on) { v.classList.toggle('resting', on); liftUi.inert = on; $('.lift', v).inert = on; restUi.inert = !on; }

/* a set is done: the ring rolls in and counts the rest */
export function done() {
  const e = E(), s = L().sets[WK.s]; if (WK.rest || !s) return; Object.assign(s, { done: true, w: WK.w, r: WK.r }); buzz(18); const top = WK.best?.[e.id] ?? heft(e.best, e.kind), pb = WK.w > top; if (pb) { (WK.best ??= {})[e.id] = WK.w; WK.pb[e.id] = `${e.name}, ${WK.w} ${u()}${e.kind === 'db' ? ' each' : ''}`; } sets();
  let i = WK.i; if (L().sets.every((x) => x.done)) { i = LOWER.findIndex((_, n) => WK.log[n].sets.some((x) => !x.done)); if (i < 0) { finish(); return; } } rest(e.rest, i, pb);
}
const spot = () => { const y = edge(), top = $('.load', v).offsetTop + $('h1', v).offsetHeight + 12, s = Math.min(S.k * 1.02, (y - top) / 280); return { x: S.W / 2, y: y + 5 - 138 * s, s }; };
export async function rest(sec, next = WK.i, pb = false) {
  const n = LOWER[next], l = WK.log[next], i = Math.max(0, l.sets.findIndex((x) => !x.done)), t = $('.left', ring.el); WK.rest = { end: Date.now() + sec * 1000, all: sec, next }; resting(true);
  $('h1', v).textContent = pb ? 'New personal best' : 'Rest'; $('.nx', v).innerHTML = `Next: <b>${next === WK.i ? `set ${i + 1} of ${l.sets.length}` : n.name}</b>, ${l.sets[i].w} ${u()} × ${l.sets[i].r}`; $$('.feel button', v).forEach((b) => press(b, b.dataset.x === L().feel)); tips(); t.innerHTML = pb ? `<em>${WK.w}</em><small>${u()}</small>` : digits(sec); ring.part(1); $('.sr', v).textContent = `Rest, ${clock(sec)}`; place(false);
  const to = spot(), s0 = to.s * 0.6; if (await ring.roll({ x: S.W + 150 * S.k, y: edge() + 5 - 138 * s0, s: s0 }, to, 900)) { if (pb) { buzz([20, 60, 40]); move(t, [{ transform: 'scale(.6)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], 620); await wait(1700); } if (WK.rest) ticking(); }
}
function ticking() { clearTimeout(WK.tt); const r = WK.rest; if (!r) return; const ms = r.end - Date.now(), left = Math.max(0, Math.ceil(ms / 1000)); $('.left', ring.el).innerHTML = digits(left); ring.part(clamp((ms - 1000) / 1000 / r.all, 0, 1), 1000); if (left <= 0) { buzz(60); resume(); return; } WK.tt = setTimeout(ticking, Math.max(60, ms - (left - 1) * 1000)); }
export async function resume() { const r = WK.rest; if (!r) return; WK.rest = null; clearTimeout(WK.tt); resting(false); WK.late = r.next !== WK.i ? 200 : 0; exercise(r.next); WK.late = 0; const s = ring.s * 0.62; if (await ring.roll({ x: ring.x, y: ring.y, s: ring.s }, { x: S.W + 190 * S.k, y: edge() + 5 - 138 * s, s }, 460, true) && !WK.rest) ring.hide(); }
const TIPS = { easy: 'Next time: more reps, about 5% more weight, or a slower tempo (3-1-3).', hard: 'Drop to 6 to 8 reps, take 10% off, or rest 30 to 60 seconds longer.', right: 'Right where it should be.' };
function tips() { const t = $('.tips', v), f = TIPS[L().feel] || 'Your answer goes to Taylor with the set.'; if (t.textContent !== f) { t.textContent = f; if (WK.rest) move(t, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 260); } }

/* done: the plate rolls to its place in the week */
const f = view('finish', 'Session complete', '<div class="top"></div><div class="say"><h1>Session <br>complete</h1><p class="sub">Lower Body Strength</p></div><div class="slot"></div>', '<div class="days dead" aria-hidden="true"></div><dl class="trip"><div><dt>Minutes</dt><dd></dd></div><div><dt>Sets</dt><dd></dd></div><div><dt></dt><dd></dd></div></dl><p class="pb"></p><button class="btn w xl" data-go="today">Return home</button>', { cls: 'full' });
const base = () => { const s = $('.slot', f), e = $('.hero', f).offsetHeight; return { edge: e, s: Math.min(S.k, (s.offsetHeight - 14) / 164) }; };
SHOW.finish = ({ still }) => { carry('finish'); $('.prop', f).append(ring.el); const b = base(); stand({ ...b, big: 164, still }); bar.show(weekOn(-1), { still: !S.live }); };
const bests = (l) => `<b>${l.length} new personal best${l.length > 1 ? 's' : ''}</b>${l.slice(0, 2).join('<br>')}${l.length > 2 ? `<br>and ${l.length - 2} more` : ''}`;
export function finish() {
  const all = WK.log.flatMap((l, i) => l.sets.filter((s) => s.done).map((s) => s.w * s.r * (LOWER[i].kind === 'db' ? 2 : 1) * (LOWER[i].legs || 1))), sum = { min: WK.mins || Math.max(1, Math.round((Date.now() - WK.t0) / 60000)), sets: all.length, vol: all.reduce((a, b) => a + b, 0), unit: u(), log: structuredClone(WK.log), pb: Object.values(WK.pb) }; WK.mins = 0; WK.live = false;
  const r = WK.rest, from = r ? { x: ring.x, y: ring.y, s: ring.s } : { x: S.W + 170 * S.k, y: S.H * 0.4, s: S.k * 0.8 }, d = WEEK[3]; WK.rest = null; clearTimeout(WK.tt); T.hole = true; d.img = 'd164-now'; $('.days', f).innerHTML = letters(3, 'span');
  const dd = $$('dd', f); const dt = $$('dt', f); dt[0].textContent = sum.min === 1 ? 'Minute' : 'Minutes'; dt[1].textContent = sum.sets === 1 ? 'Set' : 'Sets'; dt[2].textContent = u() === 'lb' ? 'Pounds lifted' : 'Kilos lifted'; [sum.min, sum.sets, sum.vol].forEach((n, i) => { dd[i].dataset.v = 0; dd[i].textContent = 0; setTimeout(() => count(dd[i], n, 1100), calm.matches ? 0 : 700); }); $('.pb', f).innerHTML = sum.pb.length ? `<img src="img/bd-1.webp" alt=""><span>${bests(sum.pb)}</span>` : '<img src="img/mini-now.webp" alt=""><span><b>3 workouts this week</b>2 to go: Full Body Power and a walk</span>';
  S.trail = []; go('finish'); resting(false); const b = base();
  ring.roll(from, { x: 195 * S.k, y: B.y, s: b.s * 164 / 276 }, 980, true).then(async (ok) => { if (!ok) return; T.hole = false; bar.show(weekOn(-1), { still: true }); ring.hide(); buzz(30); const p = bar.on.get('d3'); if (p) { bar.knock(p); await wait(420); bar.paint('d3', 'd164-lit'); } d.img = 'd164-lit'; d.is = 'done'; d.sum = sum; PERWEEK[7] = 3; RACE.board.find(([n]) => n === 'Maya')[1] = 11; rank(); days(); day(3, true); $('.days', f).innerHTML = letters(3, 'span'); changed(); });
}
const quit = () => { clearTimeout(WK.tt); clearTimeout(WK.ct); WK.rest = null; WK.live = false; ring.hide(); resting(false); };

/* taps */
Object.assign(ACT, {
  start: () => { shut(); begin(); }, set: done, resume, more: (x) => { const r = WK.rest; if (!r) return; r.end = Math.max(Date.now() + 1000, r.end + x * 1000); r.all = Math.max(r.all, (r.end - Date.now()) / 1000); ring.part(clamp((r.end - Date.now()) / 1000 / r.all, 0, 1), 260); $('.left', ring.el).innerHTML = digits(Math.ceil((r.end - Date.now()) / 1000)); clearTimeout(WK.tt); WK.tt = setTimeout(ticking, 280); buzz(); },
  why: (x, b) => { only(b); buzz(); },
  kg: (x) => weigh(WK.w + x * step(WK.kind), x > 0), rep: (x) => { WK.r = clamp(WK.r + +x, 1, 40); const s = L().sets[WK.s]; if (!s.done) s.r = WK.r; roll($('.num', v), WK.r, x > 0); const c = $('.sets .now b', v); if (c) c.textContent = `${WK.w} × ${WK.r}`; buzz(); },
  pickset: (x) => { const s = L().sets[+x]; WK.s = +x; WK.r = s.r; const up = s.w > WK.w; if (s.w !== WK.w) { WK.w = s.w; roll(huge, s.w, up); place(false); if (WK.kind === 'bar') load(s.w, true); else heavy(); } sets(); }, addset: () => { const l = L().sets; l.push({ w: WK.w, r: WK.r, done: false }); if (l[WK.s].done) WK.s = l.length - 1; sets(); $('.sets', v).scrollLeft = 1e4; buzz(); },
  skip: () => { const n = LOWER.findIndex((_, i) => i > WK.i && WK.log[i].sets.some((s) => !s.done)); if (n < 0) { OPEN.end(); return; } WK.late = 160; exercise(n); WK.late = 0; }, feel: (x, b) => { L().feel = x; only(b); tips(); buzz(); }, leave: () => (tally()[0] ? OPEN.leave() : (quit(), go('today'))), finish: () => (tally()[0] ? OPEN.end() : OPEN.leave()), end: () => { shut(); finish(); }, quit: () => { shut(); quit(); WK.best = WK.was; go('today'); },
  toex: (x) => { shut(); if (WK.rest) { WK.rest.next = +x; resume(); } else { WK.late = 160; exercise(+x); WK.late = 0; } }, takeex: (x) => { shut(); E().name = x; $('h1', v).textContent = x; toast('Swapped for today'); }, keepnote: () => { L().note = $('.modal textarea').value.trim(); shut(); toast('Note saved'); }, justrest: (x) => { shut(); rest(+x, WK.i); },
});
const lines = (l) => `<div class="lines">${l.join('')}</div>`, part = (n, x, y, w) => `<img src="img/${n}.webp" alt="" style="left:${x}px;top:${y}px;width:${w}px">`, FILM = { bar: `<u></u>${part('w45', 22, -6, 122)}${part('w25', 84, 19, 95)}`, db: part('db', 60, 20, 300), stack: [0, 1, 2, 3, 4, 5].map((i) => part(i < 4 ? 'slablit' : 'slabdim', 40, 26 + i * 25, 270)).join('') };
export const film = (kind, act = 'data-act="say" data-x="Your coach\'s video plays here in the real app."') => `<button class="film" ${act}>${FILM[kind]}<span class="rb w">${icon('play')}</span></button>`;
Object.assign(OPEN, {
  all: () => ask(`<h2>All exercises</h2>${lines(LOWER.map((e, i) => { const l = WK.log[i].sets, n = l.filter((s) => s.done).length; return `<button class="row" data-act="toex" data-x="${i}">${tick(n === l.length, i === WK.i ? 'now' : 'dim')}<span class="tx"><b>${e.name}</b><small>${n} of ${l.length} sets done</small></span></button>`; }))}`),
  film: () => { const e = E(); ask(`<h2>${e.name}</h2>${film(e.kind)}<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b>${long2(e.note)}</span></div>`); },
  memo: () => ask(`<h2>Note for ${E().name}</h2><textarea class="area" rows="4" placeholder="How did it feel?">${safe(L().note)}</textarea><button class="btn w xl" data-act="keepnote">Save</button>`),
  timer: () => ask(`<h2>Rest timer</h2><div class="four">${[[30, '30 s'], [60, '1 min'], [90, '1.5 min'], [120, '2 min']].map(([s, t]) => btn('g', t, `data-act="justrest" data-x="${s}"`)).join('')}</div>`),
  exswap: () => { const why = ['Machine is taken', 'No equipment', 'It hurts', 'Too hard', ...(shows() ? ['Period symptoms'] : [])]; ask(`<h2>Swap ${E().name}</h2><p class="mut">Your coach sees the change. A reason helps them.</p>${pills(why, [], 'why', 'Reason')}<div data-swaps><h3>Your coach picked these swaps</h3>${lines(E().swaps.map((n) => `<button class="row" data-act="takeex" data-x="${n}"><span class="ic">${icon('swap')}</span><span class="tx"><b>${n}</b><small>${E().sets} sets of ${E().reps}</small></span></button>`))}</div>`); },
  end: () => { const [a, b] = tally(); ask(`<h2>Finish workout?</h2><p class="mut">You logged ${a} of ${b} sets.</p><button class="btn w xl" data-act="end">Finish</button><button class="btn g xl" data-act="shut">Keep going</button>`); },
  leave: () => ask(`<h2>Discard workout?</h2><p class="mut">Nothing from this session will be saved.</p><button class="btn w xl" data-act="shut">Keep going</button><button class="btn g xl" data-act="quit">Discard</button>`),
  record: (x) => { const d = WEEK[+x], s = d.sum, un = s.unit || 'lb', same = un === u(), how = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' }, list = s.log ? LOWER.map((e, i) => ({ name: e.name, sets: s.log[i].sets.filter((q) => q.done).map((q) => `${q.r} × ${q.w} ${un}`), how: s.log[i].feel, note: s.log[i].note })).filter((e) => e.sets.length) : (LISTS[d.list] || []).map((e) => ({ name: e.name, sets: e.r.map((r) => `${r} × ${heft(e.w, e.kind)} ${u()}`), how: e.how }));
    ask(`<h2>${d.head.join(' ')}</h2><p class="mut">${d.day}, December ${d.date}</p><dl class="trip"><div><dt>${s.min === 1 ? 'Minute' : 'Minutes'}</dt><dd>${s.min}</dd></div>${s.sets ? `<div><dt>${s.sets === 1 ? 'Set' : 'Sets'}</dt><dd>${s.sets}</dd></div><div><dt>${u() === 'lb' ? 'Pounds' : 'Kilos'} lifted</dt><dd>${fmt(same ? s.vol : un === 'lb' ? s.vol * 0.45359 : s.vol / 0.45359)}</dd></div>` : ''}</dl>${s.pb?.length ? `<p class="pb"><img src="img/bd-1.webp" alt=""><span>${bests(s.pb)}</span></p>` : ''}${list.map((e) => `<div class="did"><b>${e.name}</b>${e.how ? `<small>${how[e.how]}</small>` : ''}<p>${e.sets.map((q) => `<span>${q}</span>`).join('')}</p>${e.note ? `<p class="mut">${safe(e.note)}</p>` : ''}</div>`).join('')}`, { tall: list.length > 0 }); },
});
RESET.push(() => { quit(); WK.best = null; }); SIZED.push(() => { if (S.view === 'workout') { place(true); if (WK.kind === 'bar') load(WK.w, true); if (WK.rest) { const t = spot(); ring.at(t.x, t.y, t.s); } } if (S.view === 'finish') SHOW.finish({ still: true }); });
