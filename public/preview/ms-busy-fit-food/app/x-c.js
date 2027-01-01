// Doing a workout, all the rest of it: supersets, circuits and drop sets in rounds, timed sets with a countdown, the small rest bar,
// typing a number, skipping, deleting, notes, the search for another exercise, leaving and coming back, saving.
// train.js draws one exercise and calls EXT on the way. Everything that only the player needs is in here.
import { LOWER } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, heft, app, view, views, go, icon, clamp, buzz, move, toast, btn, backBar, face, head, press, pills, ask, shut, sheet, safe, tick, changed } from './core.js';
import { shows } from './period.js';
import { EXT, WK, E, ring, digits, clock, tally, sets, exercise, begin, done, rest, resume, resting, spot, place, finish, quit, film, hero } from './train.js';
import { see, tab, sheetTo } from './to.js';

const v = $('#workout'), G = {}, u = () => S.unit, L = (i = WK.i) => WK.log[i], cur = () => L().sets[WK.s];
const zero = () => { clearInterval(G.mt); clearTimeout(G.tt); clearTimeout(G.et); Object.assign(G, { tm: null, mini: null, type: null, free: false, whose: null, net: '', slow: false, kept: null, wait: 'load', open: new Set(), old: false, W: null }); };

/* ---------- the plan of an exercise in words ---------- */
const timed = (e) => e.kind === 'time', bare = (e) => e.kind === 'time' || e.kind === 'body', big = (e) => (e.t >= 120 && e.t % 60 === 0 ? 60 : 1);
const secs = (t) => (t >= 120 && t % 60 === 0 ? `${t / 60} min` : `${t} s`), pause = (t) => (t < 60 ? `${t}s` : t % 60 ? `${Math.floor(t / 60)}m ${t % 60}s` : `${t / 60} min`);
const two = (e) => /\b(each|per|every|both)\s+(side|leg|arm)s?\b/.test(e.hint || ''), each = (e) => (e.kind === 'db' ? ' each' : '');
const aim = (e) => (timed(e) ? `${secs(e.t)}${e.hint ? ` ${e.hint}` : ''}` : e.reps), weightOf = (e) => (e.w ? ` at ${heft(e.w, e.kind)} ${u()}${each(e)}` : '');
const planOf = (e) => `${e.sets ? `${e.sets} ${e.sets === 1 ? 'set' : 'sets'} of ` : ''}${aim(e)}${e.sets || timed(e) ? '' : ' reps'}${weightOf(e)}${e.drop ? ', then 1 drop' : ''}`;
const say1 = (s, e) => (timed(e) ? `${secs(s.r)}${s.w ? `, ${s.w} ${u()}` : ''}` : e.kind === 'body' ? `${s.r} reps${s.w ? `, ${s.w} ${u()}` : ''}` : `${s.w} × ${s.r}`), long1 = (s, e) => (bare(e) ? say1(s, e) : `${s.w} ${u()} × ${s.r}`);
const asks = (e) => !(timed(e) || e.part === 'Warm up' || e.part === 'Cool down'), left = (l) => !l.skip && l.sets.some((s) => !s.done);
const note = (t) => { toast(t); $('.toast').classList.add('plain'); };

/* ---------- exercises for a day with everything in it ---------- */
const X = {
  walk: { id: 'walk', part: 'Warm up', name: 'Treadmill Walk', kind: 'time', gear: 'Treadmill', sets: 1, t: 300, r: 300, w: 0, rest: 0, last: [0, 300], best: 0, note: 'Easy pace, let your arms swing.', swaps: ['Easy Bike Ride'] },
  squat0: { id: 'squat0', part: 'Warm up', name: 'Bodyweight Squat', kind: 'body', gear: 'No equipment', reps: '12', r: 12, w: 0, rest: 30, last: [0, 12], best: 0, note: 'Slow and deep, just to warm up.', swaps: [] },
  a1: { id: 'thrust', part: 'Main workout', grp: 'A', gk: 'Superset', name: 'Hip Thrust', kind: 'bar', gear: 'Barbell', sets: 3, reps: '10', r: 10, w: 155, rest: 90, last: [150, 10], best: 155, note: 'Hold the top for a full second.', swaps: ['Glute Bridge', 'Cable Pull-through'] },
  a2: { id: 'rdl', part: 'Main workout', grp: 'A', gk: 'Superset', name: 'DB Romanian Deadlift', kind: 'db', gear: 'Dumbbells', sets: 3, reps: '8 to 10', r: 10, w: 45, rest: 90, last: [40, 10], best: 45, note: 'Hips back, stop when the hamstrings pull.', swaps: ['Good Morning'] },
  b1: { id: 'swing', part: 'Main workout', grp: 'B', gk: 'Circuit', name: 'Kettlebell Swing', kind: 'db', gear: 'Kettlebell', sets: 3, reps: '15', r: 15, w: 35, rest: 60, last: [30, 15], best: 35, note: 'Snap the hips, arms stay loose.', swaps: [] },
  b2: { id: 'push', part: 'Main workout', grp: 'B', gk: 'Circuit', name: 'Push-up', kind: 'body', gear: 'No equipment', sets: 3, reps: '10', r: 10, w: 0, rest: 60, last: [0, 9], best: 0, note: 'Hands on a bench is fine.', swaps: [] },
  b3: { id: 'carry', part: 'Main workout', grp: 'B', gk: 'Circuit', name: 'Farmer Carry', kind: 'time', gear: 'Dumbbells', sets: 3, t: 40, r: 40, w: 35, rest: 60, last: [35, 40], best: 35, note: 'Tall chest, short steps.', swaps: [] },
  drop: { id: 'curl', part: 'Main workout', name: 'Lying Leg Curl', kind: 'stack', gear: 'Leg curl machine', sets: 3, reps: '12', r: 12, w: 60, drop: { pct: 50, r: 8 }, rest: 60, after: 120, last: [60, 12], best: 60, note: 'Slow on the way back.', swaps: ['Seated Leg Curl'] },
  plank: { id: 'plank', part: 'Main workout', name: 'Plank', kind: 'time', gear: 'Mat', sets: 3, t: 45, r: 45, w: 0, rest: 45, last: [0, 40], best: 0, note: 'Squeeze your glutes, breathe out long.', swaps: [] },
  pigeon: { id: 'pigeon', part: 'Cool down', name: 'Pigeon Stretch', kind: 'time', gear: 'Mat', sets: 1, t: 45, r: 45, hint: 'each side', w: 0, rest: 0, last: [0, 45], best: 0, note: 'Sink a little deeper with every breath.', swaps: [] },
  lat: { id: 'lat', part: 'Cool down', name: 'Hip Flexor Stretch', kind: 'time', gear: 'Mat', sets: 1, t: 30, r: 30, hint: 'left side', w: 0, rest: 0, last: [0, 30], best: 0, note: 'Only the left, that is your tight side.', swaps: [] },
};
const day = (...k) => { LOWER.splice(0, LOWER.length, ...k.map((x) => structuredClone(typeof x === 'string' ? X[x] : x))); }, FULL = ['walk', 'a1', 'a2', 'drop', 'plank', 'pigeon'];

/* ---------- rounds: supersets, circuits and drop sets ---------- */
const lower = (w, e) => Math.round(w * e.drop.pct / 100 * 2) / 2;
EXT.seed = (e) => { const w = e.w ? heft(e.w, e.kind) : 0, l = []; for (let i = 0; i < (e.sets || 3); i++) { l.push({ w, r: e.r, done: false, n: i }); if (e.drop) l.push({ w: lower(w, e), r: e.drop.r, done: false, n: i, d: 1 }); } return { sets: l, feel: '', note: '', pick: '' }; };
const mates = (e) => LOWER.map((_, i) => i).filter((i) => LOWER[i].grp === e.grp);
function rounds(i = WK.i) {
  const e = LOWER[i]; if (e.grp) { const m = mates(e), n = Math.max(...m.map((x) => WK.log[x].sets.length)); return Array.from({ length: n }, (_, r) => m.map((x, k) => ({ x, s: r, set: WK.log[x].sets[r], tag: `${e.grp}${k + 1}`, off: WK.log[x].skip }))); }
  if (!e.drop) return null; const o = []; WK.log[i].sets.forEach((set, s) => { (o[set.n] ??= []).push({ x: i, s, set, tag: set.d ? 'D1' : 'Set' }); }); return o.filter(Boolean);
}
const on = (c) => c.set && !c.off, over = (r) => r.some(on) && r.filter(on).every((c) => c.set.done), nowIn = (rr) => { const n = rr.findIndex((r) => !over(r)); return n < 0 ? rr.length - 1 : n; };
const here = (rr) => rr.findIndex((r) => r.some((c) => c.x === WK.i && c.s === WK.s)), nextCell = (rr) => rr.find((r) => !over(r))?.find((c) => on(c) && !c.set.done);
const lastOf = (e) => (e.grp ? LOWER[mates(e).at(-1)] : e), restOf = (e) => lastOf(e).rest ?? 60;
// after a set: straight on, or a rest, or the next exercise
EXT.next = (pb) => {
  mini(null); const e = E(), s = cur(), i = WK.i, rr = rounds(); s.ew = s.er = false; G.type = null; G.whose = null;
  if (rr) { const r = rr[here(rr)], go1 = r.slice(r.findIndex((c) => c.x === i && c.s === WK.s) + 1).find((c) => on(c) && !c.set.done); if (go1) { jump(go1); return true; } const c = nextCell(rr); if (c) { wait1(restOf(e), c.x, pb); return true; } } else if (left(L())) { wait1(e.rest, i, pb); return true; }
  let n = LOWER.findIndex((_, x) => x > i && left(WK.log[x])); if (n < 0) n = WK.log.findIndex(left); if (n < 0) last(pb); else wait1(lastOf(e).after ?? restOf(e), n, pb); return true;
};
const wait1 = (sec, n, pb) => { if (sec > 0) rest(sec, n, pb); else { WK.late = 160; exercise(n); WK.late = 0; } };
function jump(c) { const e = LOWER[c.x]; WK.late = 160; exercise(c.x); WK.late = 0; if (WK.s !== c.s) ACT.pickset(c.s); nextUp(c.set.d ? `D1, ${c.set.w} ${u()}, ${c.set.r} reps` : `${c.tag}, ${e.name}`); }
function nextUp(t) { const b = $('.xc-next', v); clearTimeout(G.nt2); b.hidden = !t; v.classList.toggle('xc-nexton', !!t); if (!t) return; $('b', b).textContent = t; move(b, [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], 320); G.nt2 = setTimeout(() => nextUp(''), 6000); }

/* ---------- pieces that join the screen ---------- */
const mk = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.firstElementChild; };
{
  const load = $('.load', v), liftUi = $('.lift-ui', v), setB = $('[data-act=set]', v), restUi = $('.rest-ui', v);
  load.prepend(mk('<p class="xc-eye"></p>')); load.append(mk(`<button class="xc-min" data-act="xcmini" aria-label="Make the rest small">${'<span>Swipe down to minimize</span>'}<i>${icon('down')}</i></button>`));
  $('.slot', v).append(mk(`<div class="xc-next" role="status" hidden>${icon('right')}<span><small>Next up, no rest</small><b></b></span><button data-act="xcnoup" aria-label="Dismiss next exercise banner">${icon('x')}</button></div>`), mk(`<button class="xc-plate" data-act="xctimer" aria-label="Start the timer"><img class="reflect" src="img/ring-now.webp" alt=""><i>${icon('play')}</i><span>Body weight</span></button>`));
  liftUi.prepend(mk(`<button class="xc-rnd" data-open="xcround"><b></b><small></small>${icon('down')}</button>`)); $('.reps', v).before(mk(`<button class="xc-note" data-open="memo" hidden>${icon('pen')}<span></span></button>`)); setB.before(mk('<p class="xc-then" hidden></p>'));
  const w = mk('<div class="xc-two"></div>'); setB.before(w); w.append(mk(`<button class="btn w xl xc-go" data-act="xctimer">${icon('play')}Start timer</button>`), setB);
  $('.feel', v).before(mk('<div class="xc-who chips" role="group" aria-label="Which exercise"></div>')); restUi.append(mk('<button class="btn w xl xc-fin" data-act="finish">Complete session</button>'));
  restUi.after(mk('<div class="xc-ui"></div>')); $('.floor', v).append(mk(`<button class="xc-mini" data-act="xcmax" aria-label="Expand rest timer" hidden><i></i><b>Rest</b><em></em><span></span>${icon('up')}</button>`));
  const p = $('.reps p', v); p.dataset.act = 'xclast'; p.setAttribute('role', 'button'); p.tabIndex = 0; const h = $('.huge', v), n = $('.num', v); $('span', h).dataset.act = 'xctype'; $('span', h).dataset.x = 'a'; n.dataset.act = 'xctype'; n.dataset.x = 'b'; $('small', h).dataset.act = 'xcunit'; [$('span', h), n, $('small', h)].forEach((e) => { e.setAttribute('role', 'button'); e.tabIndex = 0; });
}
const floor = $('.floor', v), own = (k, html = '') => { v.classList.toggle('xc-own', !!k); v.dataset.own = k || ''; $('.xc-ui', v).innerHTML = html; $('.lift-ui', v).inert = !!k || v.classList.contains('resting'); };

EXT.num = () => (bare(E()) ? cur().w || '–' : WK.r);
EXT.bits = (a, b) => { $('.tally span', v).innerHTML = `<small>Lower Body Strength</small><b>${a} of ${b} sets</b>`; $$('.segs i', v).forEach((e, i) => { if (WK.log[i].skip) { $('u', e).style.transform = 'scaleX(1)'; e.classList.add('xc-dim'); } }); };
EXT.sets = () => {
  const e = E(), l = L().sets, rr = rounds(), s = cur(), box = $('.sets', v), R = rr && rr[here(rr)], rb = $('.xc-rnd', v);
  const cell = (c, name) => `<button data-act="${c.x === WK.i ? 'pickset' : 'xcgo'}" data-x="${c.x === WK.i ? c.s : `${c.x}|${c.s}`}" class="${c.off ? 'xc-skipd' : c.set.done ? 'done' : c.x === WK.i && c.s === WK.s ? 'now' : ''}${c.set.note ? ' xc-pen' : ''}${c.set.ew || c.set.er ? ' xc-hint' : ''}" aria-label="${name}${c.set.done ? ', done' : ''}"${c.x === WK.i && c.s === WK.s ? ' aria-current="step"' : ''}><b>${say1(c.set, LOWER[c.x])}</b>${c.off ? 'Skipped' : c.set.done && !rr ? 'Done' : c.set.done ? `${name}, done` : name}</button>`;
  rb.hidden = !rr; if (rr) { $('b', rb).textContent = `Round ${here(rr) + 1} of ${rr.length}`; $('small', rb).textContent = e.grp ? `${e.gk} ${e.grp}` : 'Drop set'; }
  box.innerHTML = (rr ? R.filter((c) => c.set).map((c) => cell(c, c.tag)) : l.map((set, i) => cell({ x: WK.i, s: i, set }, `Set ${i + 1}`))).join('') + `<button class="add" data-act="addset" aria-label="${rr ? 'Add a round' : 'Add a set'}">${icon('plus')}</button>`;
  v.classList.toggle('xc-round', !!rr); box.classList.toggle('xc-tight', R ? R.length > 2 : l.length > 3 && l.some((x) => `${x.w}`.length > 4)); $('.huge', v).classList.toggle('xc-long', `${bare(e) ? 1 : s.w}`.length > 4);
  const n = $('.xc-note', v); n.hidden = !s.note; $('span', n).textContent = s.note || '';
  aimNow();
  const t = $('.xc-then', v), after = lastOf(e).after; let x = ''; if (rr) { const k = R.findIndex((c) => c.x === WK.i && c.s === WK.s), nx = R.slice(k + 1).find(on); x = nx ? [e.drop ? 'No rest, lower the weight and go' : `No rest, straight into ${nx.tag}`, 'down'] : R === rr.at(-1) ? after ? [`Rest ${pause(after)}`, 'clock'] : '' : [`Then rest ${restOf(e)}s`, 'clock']; } else if (after) x = [`Rest ${pause(after)}`, 'clock']; if (s.done) x = ''; t.hidden = !x; if (x) t.innerHTML = `${icon(x[1])}${x[0]}`;
  const b = $('[data-act=set]', v); b.textContent = s.done ? 'Mark as not done' : 'Set done'; v.classList.toggle('xc-isdone', s.done);
  $('.huge', v).classList.toggle('xc-hint', !!(bare(e) ? s.er : s.ew)); $('.num', v).classList.toggle('xc-hint', !!(bare(e) ? s.ew || !s.w : s.er)); if (bare(e)) bigNum(); eye();
};
const aimNow = () => { const a = $('.xc-aim', v), e = E(); if (a) a.textContent = `Aim for ${cur().d ? e.drop.r : e.reps}. `; };
const bigNum = () => { const e = E(); $('.huge span', v).textContent = timed(e) ? cur().r / big(e) : cur().r; };
function eye() {
  const e = E(), rr = rounds(), c = rr && nextCell(rr), now = c && c.x === WK.i && c.s === WK.s, m = e.grp && mates(e), parts = LOWER.some((x) => /up|down/.test(x.part || ''));
  $('.xc-eye', v).innerHTML = `${now ? '<mark>Do this now</mark>' : ''}<span>${[m ? `${e.grp}${m.indexOf(WK.i) + 1}` : `${parts && e.part && !now ? `${e.part}, ` : ''}${WK.i + 1} of ${LOWER.length}`, e.sub ? 'subbed' : '', cur().d ? `drop to ${e.drop.pct}% of your weight` : planOf(now ? { ...e, drop: 0 } : e)].filter(Boolean).join(', ')}</span>`;
}
EXT.draw = () => {
  const e = E(), off = L().skip, b = bare(e), sm = $('.huge small', v); if (!G.type) own(''); v.classList.remove('xc-noq', 'xc-last', 'xc-timing'); G.whose = null; G.tm = null; clearTimeout(G.tt);
  v.classList.toggle('xc-bare', b); v.classList.toggle('xc-t', timed(e)); v.classList.toggle('xc-skip', !!off); nextUp('');
  sm.innerHTML = b ? (timed(e) ? (big(e) === 60 ? (cur().r === 60 ? 'minute' : 'minutes') : 'seconds') : 'reps') : `${u()}${each(e)}${icon('swap')}`; sm.setAttribute('aria-label', b ? '' : `Weight unit ${u()}, tap to switch`); if (b) { bigNum(); delete sm.dataset.act; sm.removeAttribute('role'); sm.tabIndex = -1; sm.removeAttribute('aria-label'); } else { sm.dataset.act = 'xcunit'; sm.setAttribute('role', 'button'); sm.tabIndex = 0; }
  const lt = b ? (timed(e) ? secs(e.last[1]) : `${e.last[1]} reps`) : `${heft(e.last[0], e.kind)}\u00a0×\u00a0${e.last[1]}`; $('.reps p b', v).innerHTML = b ? `Weight <button class="xc-u" data-act="xcunit" aria-label="Weight unit ${u()}, tap to switch">${u()}${icon('swap')}</button>` : 'Reps'; $('.reps p span', v).innerHTML = `${b ? '' : `<i class="xc-aim"></i>`}${e.sub ? '' : `<u>Last time ${lt}</u>`}`;
  aimNow(); [['.pm [data-x="-1"]', 'Less'], ['.pm [data-x="1"]', 'More']].forEach(([q, t]) => $(q, v).setAttribute('aria-label', `${t} ${timed(e) ? 'time' : b ? 'reps' : 'weight'}`)); [['-1', 'less'], ['1', 'more']].forEach(([x, t]) => $(`.reps .rb[data-x="${x}"]`, v).setAttribute('aria-label', b ? `${t === 'less' ? 'Less' : 'More'} weight` : `One rep ${t}`));
  $('.tools [data-open=film]', v).disabled = !!e.sub; $('.xc-plate img', v).src = `img/ring-${timed(e) ? 'now' : 'dim'}.webp`; $('.xc-plate', v).disabled = !timed(e);
  if (off) own('skip', `<p>Skipped. No sets will be logged for this exercise.</p>${btn('w xl', 'Resume', `data-act="xcback" data-x="${WK.i}"`)}${btn('g xl', 'All exercises', 'data-open="all"')}`);
};
/* weight and reps: by button and by typing */
const KG = ACT.kg, REP = ACT.rep, SET = ACT.set, ADD = ACT.addset, unitStep = () => ({ bar: u() === 'lb' ? 5 : 2.5, db: u() === 'lb' ? 5 : 2.5, stack: u() === 'lb' ? 10 : 5 }[E().kind] || (u() === 'lb' ? 5 : 2.5));
// the drop follows its set, and the sets after it keep their own weight
const follow = (e, l, i) => { if (!e.drop) return; const m = l[i]; l.forEach((x) => { if (x.done || !x.d) return; const top = l.find((y) => !y.d && y.n === x.n); if (top && (x !== m)) x.w = lower(top.w, e); }); };
Object.assign(ACT, {
  kg: (x) => { const e = E(), l = L().sets, s = cur(), up = x > 0; s.ew = bare(e) ? s.ew : false; if (bare(e)) { s.er = false; const st = timed(e) ? (big(e) === 60 ? 60 : 5) : 1; s.r = clamp(s.r + x * st, st, 3600); WK.r = s.r; sets(); buzz(); return; } const keep = s.d ? l.map((y) => y.w) : null; KG(x); s.w = WK.w; if (keep) l.forEach((y, i) => { if (y !== s) y.w = keep[i]; }); follow(e, l, WK.s); sets(); },
  rep: (x) => { const e = E(), s = cur(); if (!bare(e)) { s.er = false; REP(x); s.r = WK.r; sets(); return; } s.ew = false; s.w = Math.max(0, s.w + x * unitStep()); WK.w = s.w; sets(); buzz(); },
  set: () => { const s = cur(); if (s.done) { s.done = false; buzz(); sets(); return; } if (G.type) typeEnd(); done(); },
  addset: () => { const e = E(); if (!e.grp && !e.drop) { ADD(); return; } ACT.xcadd(); },
  xcadd: () => { const e = E(); if (e.grp) { const m = mates(e).filter((i) => !WK.log[i].skip), n = Math.max(...m.map((i) => WK.log[i].sets.length)) + 1; m.forEach((i) => { const l = WK.log[i].sets; while (l.length < n) l.push({ ...l.at(-1), done: false, note: '', n: l.length }); }); } else { const l = L().sets, n = l.at(-1).n + 1, top = l.filter((x) => !x.d).at(-1); l.push({ w: top.w, r: top.r, done: false, n }, { w: lower(top.w, e), r: e.drop.r, done: false, n, d: 1 }); } sets(); buzz(); if (app.classList.contains('ask')) roundSheet(true); else { const rr = rounds(); note(`${rr.length} rounds now`); } },
  xcgo: (x) => { const [i, s] = x.split('|').map(Number); shut(); if (WK.rest) { WK.rest.next = i; resume(); } else if (i !== WK.i) { WK.late = 160; exercise(i); WK.late = 0; } if (WK.s !== s) ACT.pickset(s); },
  xcnoup: () => nextUp(''), xcunit: () => swapUnit(),
});
const PICK = ACT.pickset; ACT.pickset = (x) => { if (v.dataset.held) { delete v.dataset.held; return; } if (bare(E())) { WK.s = +x; WK.r = cur().r; WK.w = cur().w; sets(); } else PICK(x); };
// pounds and kilograms: the other number is remembered, so switching back gives exactly the same weight
function swapUnit() {
  const to = u() === 'lb' ? 'kg' : 'lb', f = to === 'kg' ? 0.45359237 : 1 / 0.45359237, turn = (w) => Math.round(w * f * 2) / 2, s = WK.s, t = G.type;
  WK.log.forEach((l) => l.sets.forEach((x) => { const w = x.w; x.w = x.alt?.of === w ? x.alt.w : turn(w); x.alt = { of: x.w, w }; })); if (WK.best) Object.keys(WK.best).forEach((k) => { WK.best[k] = turn(WK.best[k]); });
  S.unit = to; buzz(); if (t) typeEnd(true); changed(); exercise(WK.i, true); if (WK.s !== s) ACT.pickset(s); if (t) typing(t.k);
}
const names = () => (bare(E()) ? [timed(E()) ? (big(E()) === 60 ? 'Minutes' : 'Seconds') : 'Reps', 'w'] : ['', 'r']);
function typing(k) { const e = E(), s = cur(), b = bare(e); G.type = { k: b ? (k === 'a' || k === 'r' ? 'r' : 'w') : k === 'a' || k === 'w' ? 'w' : 'r', w: s.ew || (b && !s.w) ? '' : `${s.w}`, r: s.er ? '' : `${s.r / (timed(e) ? big(e) : 1)}`, sel: true }; nextUp(''); typeDraw(); place(true); }
function typeDraw() {
  const t = G.type, e = E(), hint = { w: e.w ? heft(e.w, e.kind) : '–', r: timed(e) ? e.t / big(e) : e.r }, lab = { w: `<button class="xc-u" data-act="xcunit" aria-label="Weight unit ${u()}, tap to switch">${u()}${icon('swap')}</button>`, r: timed(e) ? names()[0] : 'Reps' };
  const box = (k) => `<div class="xc-box${t.k === k ? ' on' : ''}" data-act="xctype" data-x="${k}" role="button" tabindex="0" aria-label="${k === 'w' ? `Weight in ${u()}` : lab.r}"><small>${lab[k]}</small><p class="${t[k] ? '' : 'xc-hint'}${t.k === k && t.sel && t[k] ? ' sel' : ''}"><span>${t[k] || hint[k]}</span></p></div>`;
  const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, t.k === 'w' ? '.' : '', 0, 'del'];
  own('type', `<div class="xc-boxes">${bare(e) ? box('r') + box('w') : box('w') + box('r')}<button class="xc-tick" data-act="set" aria-label="Mark set ${WK.s + 1} complete">${tick(false, 'now')}${icon('check')}</button></div><div class="xc-pad">${keys.map((x) => (x === '' ? '<i></i>' : `<button data-act="xckey" data-x="${x}" aria-label="${x === 'del' ? 'Delete' : x === '.' ? 'Point' : x}">${x === 'del' ? DEL : x}</button>`)).join('')}</div>`);
}
function typeEnd(quiet) { const t = G.type; if (!t) return; typeSave(); G.type = null; own(''); if (!quiet) { sets(); place(true); } }
function typeSave() {
  const t = G.type, e = E(), s = cur(), l = L().sets, w = parseFloat(t.w), r = parseInt(t.r, 10), b = bare(e); s.ew = !(w > 0) && !b; s.er = !(r > 0);
  s.r = r > 0 ? r * (timed(e) ? big(e) : 1) : e.r; WK.r = s.r; const nw = w > 0 ? w : b ? 0 : s.d ? lower(heft(e.w, e.kind), e) : heft(e.w, e.kind); if (!b && !s.d && !s.done) l.forEach((x, i) => { if (i > WK.s && !x.done && !x.d) x.w = nw; }); s.w = nw; follow(e, l, WK.s); ACT.pickset(WK.s);
}
ACT.xctype = (k) => { if (WK.rest || L().skip) return; if (G.type) { typeSave(); G.type.k = k === 'a' || k === 'b' ? G.type.k : k; G.type.sel = true; typeDraw(); } else typing(k); };
ACT.xckey = (x) => { const t = G.type; if (!t) return; let s = t.sel && x !== 'del' ? '' : t.sel ? '' : t[t.k]; if (x === 'del') s = s.slice(0, -1); else if (x === '.') { if (!s.includes('.')) s = `${s || 0}.`; } else if (s.length < 5) s = s === '0' ? `${x}` : s + x; t[t.k] = s; t.sel = false; typeSave(); typeDraw(); buzz(4); };
hero.addEventListener('click', () => { if (G.type) { typeEnd(); } });
addEventListener('keydown', (e) => { if (!G.type || S.view !== 'workout' || app.classList.contains('ask')) return; if (/^[0-9.]$/.test(e.key)) ACT.xckey(e.key); else if (e.key === 'Backspace') ACT.xckey('del'); else if (e.key === 'Enter') { e.preventDefault(); typeEnd(); } });

const DEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8.500 5H20a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 19H8.500L2.500 12zM12 9.500l5 5m0-5-5 5"/></svg>';

/* ---------- skip, delete, note ---------- */
Object.assign(ACT, {
  skip: () => OPEN.xcskip(WK.i), xcskip2: (x) => { const i = +x, sheetOn = G.from === 'sheet'; WK.log[i].skip = true; G.from = ''; if (sheetOn) { sets(); OPEN.xcround(); return; } shut(); let n = LOWER.findIndex((_, k) => k > i && left(WK.log[k])); if (n < 0) n = WK.log.findIndex(left); if (n < 0) { exercise(i); } else { WK.late = 160; exercise(n); WK.late = 0; } toast(`${LOWER[i].name} skipped`, ['Resume', () => ACT.xcback(i)]); },
  xcback: (x) => { WK.log[+x].skip = false; buzz(); if (app.classList.contains('ask')) { sets(); roundSheet(true); return; } exercise(+x); },
  xcdel2: (x) => { delete v.dataset.held; const l = L().sets, i = +x, s = l[i], gone = l.filter((y) => y === s || (!s.d && y.d && y.n === s.n)); shut(); if (l.length - gone.length < 1) return; L().sets = l.filter((y) => !gone.includes(y)); WK.s = Math.min(WK.s, L().sets.length - 1); const n = L().sets.findIndex((y) => !y.done); ACT.pickset(n < 0 ? WK.s : n); buzz(18); },
  keepnote: () => { cur().note = $('textarea', sheet).value.trim(); shut(); sets(); toast('Note saved'); },
});
OPEN.xcskip = (x) => ask(`<h2>Skip this exercise?</h2><p class="mut">"${LOWER[+x].name}" will be skipped. No sets will be logged for it. You can resume it anytime.</p>${btn('w xl', 'Skip', `data-act="xcskip2" data-x="${x}"`)}${btn('g xl', 'Keep', 'data-act="shut"')}`);
OPEN.xcdel = (x) => { const s = L().sets[+x], l = L().sets, has = !s.d && l.some((y) => y.d && y.n === s.n); if (l.length < (has ? 3 : 2)) return; ask(`<h2>Delete this set?</h2><p class="mut">${has ? 'Its drop sets are removed with it. Anything typed into them is lost.' : 'Anything typed into it is lost.'}</p>${btn('w xl', 'Delete', `data-act="xcdel2" data-x="${x}"`)}${btn('g xl', 'Keep', 'data-act="shut"')}`); };
OPEN.memo = () => { const s = cur(), rr = rounds(); ask(`<h2>Note for ${rr ? `round ${here(rr) + 1}` : `set ${WK.s + 1}`}</h2><p class="mut">${E().name}, ${long1(s, E())}</p><textarea class="area" rows="4" aria-label="Note for this set" placeholder="Note: speed, incline, how it felt…">${safe(s.note || '')}</textarea>${btn('w xl', 'Save', 'data-act="keepnote"')}`); };
{ let t, x0, y0; const b = $('.sets', v), off = () => clearTimeout(t); b.addEventListener('pointerdown', (e) => { const c = e.target.closest('[data-act=pickset]'); delete v.dataset.held; if (!c) return; x0 = e.clientX; y0 = e.clientY; t = setTimeout(() => { buzz(20); v.dataset.held = 1; OPEN.xcdel(c.dataset.x); }, 520); }); b.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x0, e.clientY - y0) > 8) off(); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => b.addEventListener(n, off)); b.addEventListener('contextmenu', (e) => e.preventDefault()); }

/* ---------- the rest: who is asked, tips to pick, and the small bar ---------- */
const MORE1 = [['Add reps next time', 'Bump your target up by 2 to 3 reps next session.'], ['Add weight (~5%)', 'Increase the load slightly to keep the stimulus.'], ['Slow the tempo (3-1-3)', '3 seconds down, 1 second pause, 3 seconds up.']], LESS = [['Drop reps to 6 to 8', 'Lower the target so quality stays high.'], ['Lighten weight (−10%)', 'Smaller load, same form.'], ['Rest longer (+30 to 60s)', 'More recovery between sets.']], MORE2 = [MORE1[0], MORE1[2], ['Add a 1 to 2s pause', 'Pause at the hardest point of each rep.']], LESS2 = [LESS[0], LESS[2], ['Drop 1 set', 'Lower total volume next session.']];
const recs = (f, b) => (f === 'easy' ? (b ? MORE2 : MORE1) : f === 'hard' ? (b ? LESS2 : LESS) : []), who = () => G.whose ?? WK.i;
const tipsHtml = (i) => { const l = WK.log[i], r = recs(l.feel, bare(LOWER[i])), got = r.find(([t]) => t === l.pick); return r.length ? `<span>${got ? got[1] : l.feel === 'easy' ? 'Try one of these next time:' : 'Try this next time:'}</span><span class="xc-recs">${r.map(([t]) => `<button data-act="xcrec" data-x="${i}|${t}" aria-pressed="${t === l.pick}">${t === l.pick ? icon('check') : ''}${t}</button>`).join('')}</span>` : l.feel ? 'Right where it should be.' : 'Your answer goes to Taylor with the set.'; };
const fit = () => { if (!WK.rest || !ring.el.classList.contains('facing')) return; const p = spot(); ring.at(p.x, p.y, p.s); };
const tipsNow = (glide) => { const t = $('.tips', v), x = $('.xc-recs', t)?.scrollLeft; t.innerHTML = tipsHtml(who()); if (x && $('.xc-recs', t)) $('.xc-recs', t).scrollLeft = x; $$('.feel button', v).forEach((b) => press(b, b.dataset.x === L(who()).feel)); $$('.xc-who button', v).forEach((b) => press(b, +b.dataset.x === who())); fit(); if (glide) move(t, [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 260); };
const restsum = (n) => { const e = LOWER[n], rr = rounds(n), l = WK.log[n], i = Math.max(0, l.sets.findIndex((x) => !x.done)), s = l.sets[i], c = rr && rr.flat().find((q) => q.x === n && q.s === i); return `Next: <b>${rr ? `round ${rr.findIndex((r) => r.includes(c)) + 1}, ${e.grp ? `${c.tag} ${e.name}` : e.name}` : n === WK.i ? `set ${i + 1} of ${l.sets.length}` : e.name}</b>, ${long1(s, e)}`; };
EXT.rested = (next, pb) => {
  const e = E(), m = e.grp ? mates(e).filter((i) => !WK.log[i].skip) : [], all = m.length && m.every((i) => !left(WK.log[i])); own(''); G.whose = null; v.classList.remove('xc-last', 'xc-timing'); nextUp(''); v.classList.toggle('xc-noq', G.free || !asks(e) || (!!m.length && !all)); G.free = false;
  $('.xc-who', v).innerHTML = all ? m.map((i, k) => `<button data-act="xcwho" data-x="${i}" aria-pressed="false">${e.grp}${k + 1} ${LOWER[i].name}</button>`).join('') : ''; if (all) G.whose = m.find((i) => asks(LOWER[i])); pbLine(pb); if (next !== null) $('.nx', v).innerHTML = restsum(next); tipsNow(); [80, 980].forEach((t) => setTimeout(fit, t));
};
const pbLine = (pb) => { v.classList.toggle('xc-pbon', !!pb); if (pb) { const e = E(), h = $('h1', v); h.append(mk(`<small class="xc-pb"><img src="img/bd-1.webp" alt="">${e.name}, ${long1(cur(), e)}</small>`)); } };
Object.assign(ACT, {
  feel: (x) => { const l = L(who()); l.feel = x; l.pick = ''; tipsNow(true); buzz(); }, xcwho: (x) => { G.whose = +x; tipsNow(true); }, xcrec: (x) => { const [i, t] = x.split('|'), l = WK.log[+i]; l.pick = l.pick === t ? '' : t; buzz(); if (app.classList.contains('ask')) roundSheet(true); else tipsNow(); },
  justrest: (x) => { shut(); mini(null); G.free = true; rest(+x, WK.i); },
  xcmini: () => { const r = WK.rest; if (!r || r.tm || r.last) return; const m = { end: r.end, all: r.all, next: r.next, from: WK.i, noq: v.classList.contains('xc-noq') }; mini(m); resume(); },
  xcmax: () => { const m = G.mini; if (!m) return; mini(null); WK.i = m.from; if (m.noq) G.free = true; rest(Math.max(1, Math.ceil((m.end - Date.now()) / 1000)), m.next); WK.rest.all = m.all; ring.part(clamp((m.end - Date.now()) / 1000 / m.all, 0, 1)); },
});
function mini(m) {
  const b = $('.xc-mini', v), was = !b.hidden; clearInterval(G.mt); G.mini = m; b.hidden = !m; v.classList.toggle('xc-small', !!m); if (!m) { if (was && WK.live && S.view === 'workout') place(true); return; }
  const f = () => { const ms = m.end - Date.now(), n = Math.max(0, Math.ceil(ms / 1000)); $('em', b).textContent = clock(n); b.style.setProperty('--q', clamp(ms / 1000 / m.all, 0, 1)); if (n <= 0) { buzz(60); mini(null); } }; f(); G.mt = setInterval(f, 250);
}
{ let y0 = null; const end = (e) => { if (y0 === null) return; const d = e.clientY - y0; y0 = null; if (d > 60 && v.classList.contains('resting')) ACT.xcmini(); }; hero.addEventListener('pointerdown', (e) => { y0 = e.clientY; }); addEventListener('pointerup', end); let m0 = null; $('.xc-mini', v).addEventListener('pointerdown', (e) => { m0 = e.clientY; }); addEventListener('pointerup', (e) => { if (m0 !== null && m0 - e.clientY > 24) ACT.xcmax(); m0 = null; }); }
// the last set is done: one more question, then Complete session
function last(pb) { WK.rest = { last: true, next: WK.i, end: Date.now() + 9e9, all: 9e6 }; resting(true); $('h1', v).textContent = 'All sets done'; G.free = false; EXT.rested(null, pb); v.classList.add('xc-last'); $('.left', ring.el).innerHTML = `<span class="xc-chk">${icon('check')}</span>`; ring.part(1); place(false); roll(); }
const roll = () => { const t = spot(), s0 = t.s * 0.6; return ring.roll({ x: S.W + 150 * S.k, y: hero.offsetHeight + 5 - 138 * s0, s: s0 }, t, 900); };

/* ---------- the countdown of a timed set ---------- */
const PH = { ready: 3, change: 5 };
ACT.xctimer = () => { const e = E(), s = cur(); if (!timed(e) || WK.rest || L().skip) return; if (s.done) { toast('This set is done'); return; } mini(null); G.type = null; WK.rest = { tm: true, next: WK.i, end: Date.now() + 9e9, all: 1 }; G.tm = { i: WK.i, s: WK.s, all: s.r, of: two(e) ? 2 : 1, side: 1, ph: 'ready' }; resting(true); v.classList.add('xc-timing'); $('h1', v).innerHTML = `${e.name}<small class="xc-pb">Set ${WK.s + 1}${e.hint ? `, ${e.hint}` : ''}</small>`; phase('ready'); place(false); roll().then(() => { if (G.tm) { const p = spot(); ring.at(p.x, p.y, p.s); } }); buzz(); };
const span = () => PH[G.tm.ph] || G.tm.all, word = () => { const t = G.tm; return t.hold != null ? 'Paused' : t.ph === 'ready' ? 'Get ready' : t.ph === 'change' ? 'Switch sides' : t.of > 1 ? `Side ${t.side} of ${t.of}` : 'Go'; };
function phase(ph, side = G.tm.side, had) { const t = G.tm; Object.assign(t, { ph, side, hold: null, end: Date.now() + (had ?? (PH[ph] || t.all)) * 1000 }); ring.part(had ? had / span() : 1); ui(); beat(); }
function ui() { const t = G.tm, lastOne = t.ph === 'go' && t.side >= t.of; own('time', `${t.of > 1 ? `<p class="xc-dots" role="img" aria-label="Side ${t.side} of ${t.of}">${[1, 2].map((n) => `<img src="img/mini-${n < t.side || (n === t.side && t.ph === 'go') ? 'lit' : 'dim'}.webp" alt="">`).join('')}</p>` : ''}<p class="xc-line">${t.ph === 'ready' ? `${secs(t.all)}${t.of > 1 ? ' on each side' : ''}` : t.ph === 'change' ? 'The other side starts by itself' : 'The set is ticked by itself at the end'}</p><div class="xc-pair">${btn('g xl', t.hold != null ? 'Resume' : 'Pause', 'data-act="xcpause"')}${btn('w xl', t.ph !== 'go' ? 'Start now' : lastOne ? 'Finish set' : 'Finish side', 'data-act="xcahead"')}</div>${btn('xl xc-bare2', 'Close without ticking', 'data-act="xcstop" aria-label="Close the timer without logging the set"')}`); }
function beat() { clearTimeout(G.tt); const t = G.tm; if (!t) return; const ms = t.hold ?? t.end - Date.now(), n = Math.max(0, Math.ceil(ms / 1000)); $('.left', ring.el).innerHTML = `<span class="xc-in"><small>${word()}</small><b>${digits(n)}</b></span>`; ring.part(clamp((ms - 1000) / 1000 / span(), 0, 1), t.hold == null ? 1000 : 0); if (t.hold != null) return; if (n !== t.was) { t.was = n; if (n && n <= 3) buzz(12); } if (n <= 0) { ACT.xcahead(); return; } G.tt = setTimeout(beat, Math.max(60, ms - (n - 1) * 1000)); }
Object.assign(ACT, {
  xcahead: () => { const t = G.tm; if (!t) return; buzz(30); if (t.ph !== 'go') { phase('go'); return; } if (t.side < t.of) { phase('change', t.side + 1); return; } const { i, s } = t; clearTimeout(G.tt); G.tm = null; WK.rest = null; WK.i = i; WK.s = s; v.classList.remove('xc-timing'); own(''); resting(false); WK.w = cur().w; WK.r = cur().r; done(); },
  xcpause: () => { const t = G.tm; if (!t) return; if (t.hold != null) { t.end = Date.now() + t.hold; t.hold = null; } else t.hold = Math.max(0, t.end - Date.now()); ui(); beat(); buzz(); },
  xcstop: () => { const t = G.tm; if (!t) return; clearTimeout(G.tt); G.tm = null; resume(); },
});

/* ---------- windows: the whole round plan, all exercises, last time ---------- */
const when = 'Dec 10', lastSets = (e) => Array.from({ length: e.sets || 3 }, (_, i) => { const r = bare(e) ? e.last[1] : Math.max(1, e.last[1] - (i > 1 ? i - 1 : 0)), w = e.last[0] ? heft(e.last[0], e.kind) : 0; return timed(e) ? `${r}s${w ? ` × ${w} ${u()}` : ''}` : w ? `${r} × ${w} ${u()}` : `${r} reps`; });
const lastLine = (e, tag) => (e.sub ? '' : `<p class="xc-lt"><small>${tag ? `${tag} last time` : 'Last time'}, ${when}</small>${lastSets(e).map((t) => t.replace(/ /g, '\u00a0')).join(', ')}</p>`);
ACT.xclast = () => OPEN.xclast(); OPEN.xclast = () => { const e = E(); if (e.sub) return; ask(`<h2>${e.name}</h2><p class="mut">Last time, ${when}</p><div class="xc-sets">${lastSets(e).map((t, i) => `<p><small>Set ${i + 1}</small><b>${t}</b></p>`).join('')}</div>${btn('g xl', 'Close', 'data-act="shut"')}`); };
OPEN.all = () => {
  const [a, b] = tally(), parts = LOWER.some((e) => /up|down/.test(e.part || '')); let was = '', gr = '';
  ask(`<h2>All exercises</h2><p class="mut">Lower Body Strength, ${a} of ${b} sets logged</p><div class="lines xc-all">${LOWER.map((e, i) => {
    const l = WK.log[i], n = l.sets.filter((s) => s.done).length, all = n === l.sets.length, m = e.grp && mates(e); let h = ''; if (parts && e.part !== was) { was = e.part; h += `<h3>${e.part}</h3>`; } if (e.grp && e.grp !== gr) { gr = e.grp; h += `<p class="xc-gh"><b>${e.gk} ${e.grp}</b><small>${rounds(i).length} rounds</small></p>`; }
    const after = e.grp ? (m.at(-1) === i ? e.after : 0) : e.after; return `${h}<button class="row${e.grp ? ' xc-in2' : ''}${l.skip ? ' xc-off' : ''}" data-act="toex" data-x="${i}">${tick(all && !l.skip, i === WK.i ? 'now' : 'dim')}<span class="tx"><b>${e.grp ? `${e.grp}${m.indexOf(i) + 1} ` : ''}${e.name}</b><small>${l.skip ? 'Skipped' : all ? `${n} ${n === 1 ? 'set' : 'sets'} logged${e.sub ? ', subbed' : ''}` : n ? `${n} of ${l.sets.length} sets done${e.sub ? ', subbed' : ''}` : `${planOf(e)}${e.sub ? ', subbed' : ''}`}</small></span></button>${after ? `<p class="xc-ra">${icon('clock')}Rest ${pause(after)}</p>` : ''}`; }).join('')}</div>`, { tall: LOWER.length > 5 });
};
const TOEX = ACT.toex; ACT.toex = (x) => { if (WK.rest?.tm) { clearTimeout(G.tt); G.tm = null; } G.type = null; TOEX(x); };
OPEN.xcround = (x) => { if (x != null && x !== '') WK.i = +x; G.open = new Set(); G.old = false; roundSheet(); };
function roundSheet(again) {
  const e = E(), rr = rounds(), now = rr.findIndex((r) => !over(r)), n = rr.filter(over).length, m = e.grp ? mates(e) : [WK.i], tags = m.map((_, k) => `${e.grp}${k + 1}`), act = nextCell(rr), R = restOf(e);
  const words = e.grp ? `Do ${tags.length === 2 ? tags.join(' then ') : tags.join(', ')} back to back with no rest.${R ? ` Rest ${R}s after each round.` : ''}` : `Each round: do your set (${e.reps}), then straight away lower the weight to about ${e.drop.pct}% and keep going for ${e.drop.r} more, no rest in between.${R ? ` Then rest ${R}s.` : ''}`;
  const sum = (r) => r.filter(on).map((c) => (bare(LOWER[c.x]) ? `${c.tag} ${say1(c.set, LOWER[c.x])}` : `${c.tag} ${c.set.r} @ ${c.set.w} ${u()}`)).join(', ');
  const cell = (r, c, k, cr) => { const x = LOWER[c.x], is = act === c || (act && act.x === c.x && act.s === c.s), nx = r.slice(k + 1).find(on); return `<div class="xc-cell${is ? ' on' : ''}${c.off ? ' xc-off' : ''}">${is ? '<mark>Do this now</mark>' : ''}<button class="row" data-act="xcgo" data-x="${c.x}|${c.s}"${c.off ? ' disabled' : ''}>${e.grp ? `<b class="xc-tag">${c.tag}</b>` : `<b class="xc-tag">${c.set?.d ? 'D1' : r.find((q) => q === c).set.n + 1}</b>`}<span class="tx"><b>${e.grp ? x.name : c.set.d ? `${c.set.w} ${u()} × ${c.set.r}` : `${c.set.w} ${u()} × ${c.set.r}`}${x.sub ? ', subbed' : ''}</b><small>${c.off ? 'Skipped' : !c.set ? 'No set this round' : e.grp ? long1(c.set, x) : c.set.d ? `${e.drop.pct}% of your weight` : 'Your set'}</small>${c.set?.note ? `<small class="xc-n">${safe(c.set.note)}</small>` : ''}${e.grp && cr && x.note && !c.off ? `<small class="xc-n">${x.note}</small>` : ''}</span>${c.off ? '' : tick(!!c.set?.done, is ? 'now' : 'dim')}</button></div>${c.off ? '' : nx ? `<p class="xc-con">${icon('down')}${e.grp ? `No rest, straight into ${nx.tag}` : 'No rest, lower the weight and go'}</p>` : ''}${k === r.length - 1 && R && (e.grp || r !== rr.at(-1)) ? `<p class="xc-con">${icon('clock')}Then rest ${R}s</p>` : ''}`; };
  const rnd = (r, i) => { const fin = over(r), cr = i === now, op = cr || G.open.has(i); if (fin && !G.old) return ''; const t = `${fin ? tick(true) : `<i class="xc-no${cr ? ' on' : ''}">${i + 1}</i>`}<b>Round ${i + 1} of ${rr.length}</b>${cr ? '' : icon(op ? 'up' : 'down')}`; return `<section class="xc-r">${cr ? `<p class="xc-rh">${t}</p>` : `<button class="xc-rh" data-act="xcfold" data-x="${i}" aria-expanded="${op}">${t}</button>`}${op ? r.map((c, k) => cell(r, c, k, cr)).join('') : `<p class="xc-sum">${fin ? sum(r) : e.grp ? r.filter(on).map((c) => `${c.tag} ${aim(LOWER[c.x])}`).join(', ') : `Set ${e.r}, D1 ${e.drop.r}`}</p>`}</section>`; };
  const feel = m.filter((i) => !WK.log[i].skip && !left(WK.log[i]) && asks(LOWER[i]));
  const html = `<div class="xc-h"><h2>${e.grp ? `${e.gk} ${e.grp}` : 'Drop set'}</h2><em>${rr.length} ${rr.length === 1 ? 'round' : 'rounds'}</em></div><p class="mut">${words}</p>${e.grp ? m.map((i, k) => lastLine(LOWER[i], tags[k])).join('') : `<p class="xc-what">A drop set means you don't stop when your set is done: you pick up a lighter weight and go again right away, so the muscle works a little longer.</p>`}
  ${n ? `<button class="xc-rh xc-dn" data-act="xcold" aria-expanded="${G.old}">${tick(true)}<b>${n} ${n === 1 ? 'round' : 'rounds'} done</b>${icon(G.old ? 'up' : 'down')}</button>` : ''}${rr.map(rnd).join('')}
  ${btn('g xl', `${icon('plus')}Add round`, 'data-act="xcadd"')}${e.grp ? `<div class="xc-acts">${m.map((i, k) => `<p><b>${tags[k]}</b><span>${LOWER[i].name}</span><button class="lk" ${WK.log[i].skip ? `data-act="xcback" data-x="${i}" aria-label="Resume ${LOWER[i].name}"` : `data-act="xcask" data-x="${i}" aria-label="Skip ${LOWER[i].name}"`}>${WK.log[i].skip ? 'Resume' : 'Skip'}</button><button class="lk" data-open="exswap" data-x="${i}" aria-label="Swap ${LOWER[i].name} for another exercise">Swap</button></p>`).join('')}</div>` : ''}
  ${feel.map((i) => `<section class="xc-feel"><h3>How was that?</h3>${e.grp ? `<p class="xc-fn"><b>${tags[m.indexOf(i)]}</b> ${LOWER[i].name}</p>` : ''}<div class="feel" role="group">${[['easy', 'Too easy'], ['right', 'Just right'], ['hard', 'Too hard']].map(([a, t]) => `<button data-act="xcfeel" data-x="${i}|${a}" aria-pressed="${WK.log[i].feel === a}">${t}</button>`).join('')}</div><div class="tips">${WK.log[i].feel ? tipsHtml(i) : ''}</div></section>`).join('')}${lastOf(e).after ? `<p class="xc-ra">${icon('clock')}Rest ${pause(lastOf(e).after)}</p>` : ''}`;
  if (again) { const y = sheet.scrollTop; sheet.innerHTML = html; sheet.scrollTop = y; } else ask(html, { tall: true });
}
Object.assign(ACT, { xcfold: (x) => { const i = +x; if (G.open.has(i)) G.open.delete(i); else G.open.add(i); roundSheet(true); }, xcold: () => { G.old = !G.old; roundSheet(true); }, xcask: (x) => { G.from = 'sheet'; OPEN.xcskip(x); }, xcfeel: (x) => { const [i, f] = x.split('|'); WK.log[+i].feel = f; WK.log[+i].pick = ''; roundSheet(true); buzz(); } });

/* ---------- the video, full screen ---------- */
const long2 = (t) => `<span>${t}</span>`;
OPEN.film = () => { const e = E(), k = { time: 'bar', body: 'bar' }[e.kind] || e.kind; ask(`<h2>${e.name}</h2><p class="mut">${planOf(e)}</p>${film(k, `data-act="xcplay" aria-label="Play the video for ${e.name}"`)}<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b>${long2(e.note)}</span></div>`); };
const vp = view('xcplay', 'Video', `<div class="top"><p class="tt l"></p><button class="ib" data-act="back" aria-label="Close">${icon('x')}</button></div><div class="slot"><button class="xc-vid" data-act="xcpp" aria-label="Pause"><span></span><i>${icon('play')}</i></button></div>`, `<div class="xc-bar"><button class="ib" data-act="xcpp" aria-label="Pause"></button><small>0:07</small><i><u></u></i><small>0:24</small></div>`, { cls: 'full xc-dark' });
ACT.xcplay = () => { const e = E(); shut(); $('.tt', vp).textContent = e.name; $('.xc-vid span', vp).innerHTML = film({ time: 'bar', body: 'bar' }[e.kind] || e.kind, 'tabindex="-1"'); vp.classList.remove('xc-stop'); pp(); go('xcplay'); };
const pp = () => { const s = vp.classList.contains('xc-stop'); $('.xc-bar .ib', vp).innerHTML = s ? icon('play') : '<b class="xc-ps"></b>'; $$('[data-act=xcpp]', vp).forEach((b) => b.setAttribute('aria-label', s ? 'Play' : 'Pause')); }; ACT.xcpp = () => { vp.classList.toggle('xc-stop'); pp(); };

/* ---------- another exercise instead ---------- */
const MUS = [['Upper body', ['Chest', 'Chest (upper)', 'Chest (lower)', 'Shoulders', 'Shoulder (front)', 'Shoulder (side)', 'Shoulder (rear)', 'Rotator cuff', 'Traps', 'Back', 'Back (upper)', 'Back (middle)', 'Lats', 'Back (lower)', 'Biceps', 'Triceps', 'Forearms', 'Neck']], ['Core', ['Abs', 'Abs (lower)', 'Obliques', 'Diaphragm']], ['Lower body', ['Glutes', 'Glutes (medius)', 'Hips', 'Outer hip', 'Hip flexors', 'Adductors', 'Abductors', 'Quads', 'Hamstrings', 'IT band', 'Knees', 'Calves', 'Tibialis', 'Ankles', 'Feet']], ['Other body parts', ['Thoracic spine', 'Spine', 'Wrists', 'Full body']]];
const EQ = ['Body weight', 'Dumbbell', 'Barbell', 'Kettlebell', 'Plate', 'Cable', 'Machine', 'Smith machine', 'Mini band', 'Long loop band', 'Resistance band', 'Bench', 'Box', 'Stability ball', 'Mat', 'TRX', 'Bike'], TY = ['Push', 'Pull', 'Hinge', 'Squat', 'Lunge', 'Carry', 'Compound', 'Isolation', 'Unilateral', 'Isometric', 'Plyometric', 'Mobility', 'Cardio', 'Warm-up'];
const LIB = `Split Squat|Quads, Glutes|Dumbbell|Lunge, Unilateral;Step-up|Quads, Glutes|Dumbbell, Box|Lunge, Unilateral;Reverse Lunge|Quads, Glutes|Dumbbell|Lunge, Unilateral;Goblet Squat|Quads, Glutes|Dumbbell|Squat, Compound;DB Hip Thrust|Glutes, Hamstrings|Dumbbell, Bench|Hinge, Compound;Barbell Lunge|Quads, Glutes|Barbell|Lunge, Unilateral;Front Squat|Quads|Barbell|Squat, Compound;Good Morning|Hamstrings|Barbell|Hinge;Glute Bridge|Glutes|Body weight, Mat|Hinge, Warm-up;Leg Press|Quads, Glutes|Machine|Squat, Compound;Leg Extension|Quads|Machine|Isolation;Seated Leg Curl|Hamstrings|Machine|Isolation;Cable Pull-through|Glutes, Hamstrings|Cable|Hinge;Cable Kickback|Glutes|Cable|Isolation, Unilateral;Banded Side Walk|Glutes (medius), Abductors|Mini band|Warm-up;LL Good Morning|Hamstrings, Glutes|Long loop band|Hinge;LL Row|Back (middle)|Long loop band|Pull;Kettlebell Swing|Glutes, Hamstrings|Kettlebell|Hinge, Cardio;KB Deadlift|Glutes, Hamstrings|Kettlebell|Hinge, Compound;Bench Press|Chest, Triceps|Barbell, Bench|Push, Compound;DB Bench Press|Chest, Triceps|Dumbbell, Bench|Push, Compound;Incline DB Press|Chest (upper)|Dumbbell, Bench|Push;DB Shoulder Press|Shoulders|Dumbbell|Push, Compound;Lateral Raise|Shoulder (side)|Dumbbell|Isolation;Reverse Fly|Shoulder (rear), Back (upper)|Dumbbell|Pull, Isolation;Face Pull|Shoulder (rear)|Cable|Pull;Cable Row|Back, Lats|Cable|Pull, Compound;Lat Pulldown|Lats|Machine, Cable|Pull;DB Row|Back, Lats|Dumbbell, Bench|Pull, Unilateral;Bicep Curl|Biceps|Dumbbell|Isolation, Pull;Tricep Pushdown|Triceps|Cable|Isolation, Push;Push-up|Chest, Triceps|Body weight|Push;Plank|Abs|Body weight, Mat|Isometric;Side Plank|Obliques|Body weight, Mat|Isometric;Dead Bug|Abs (lower)|Body weight, Mat|Warm-up;Calf Raise|Calves|Machine|Isolation;DB Calf Raise|Calves|Dumbbell|Isolation, Unilateral;Easy Bike Ride|Full body|Bike|Cardio, Warm-up;Swiss Ball Curl|Hamstrings|Stability ball|Isolation;Copenhagen Plank|Adductors|Body weight, Bench|Isometric`.split(';').map((x) => { const [n, m, q, t] = x.split('|').map((y, i) => (i ? y.split(', ') : y)); return { n, m, q, t, all: new Set([...m, ...q, ...t]) }; });
const SHORT = { db: 'Dumbbell', dbs: 'Dumbbell', dumbbells: 'Dumbbell', kb: 'Kettlebell', kbs: 'Kettlebell', bb: 'Barbell', ll: 'Long loop band', bw: 'Body weight', bodyweight: 'Body weight', 'rear delt': 'Shoulder (rear)', 'rear delts': 'Shoulder (rear)', 'side delt': 'Shoulder (side)', 'upper back': 'Back (upper)', band: 'Resistance band', 'swiss ball': 'Stability ball' };
const ABOUT = { squat: [['Quads', 'Glutes'], ['Barbell'], ['Squat']], thrust: [['Glutes', 'Hamstrings'], ['Barbell'], ['Hinge']], rdl: [['Hamstrings', 'Glutes'], ['Dumbbell'], ['Hinge']], lunge: [['Quads', 'Glutes'], ['Dumbbell'], ['Lunge', 'Unilateral']], curl: [['Hamstrings'], ['Machine'], ['Isolation']], swing: [['Glutes'], ['Kettlebell'], ['Hinge']], push: [['Chest', 'Triceps'], ['Body weight'], ['Push']], carry: [['Forearms', 'Traps'], ['Dumbbell'], ['Carry']], plank: [['Abs'], ['Body weight', 'Mat'], ['Isometric']], pigeon: [['Hips'], ['Mat'], ['Mobility']], lat: [['Hip flexors'], ['Mat'], ['Mobility']], squat0: [['Quads', 'Glutes'], ['Body weight'], ['Squat']] };
const about = (e) => { const s = e.sub && LIB.find((l) => l.n === e.name); return s ? [s.m, s.q, s.t] : ABOUT[e.id] || [[], [], []]; }, sameOf = (q) => G.W.same && q[1].length;
function pool(same = G.W.same) { const w = G.W, e = LOWER[w.i], a = about(e), t = w.q.trim().toLowerCase(), k = SHORT[t]; return LIB.filter((l) => l.n !== e.name && w.pick.every((p) => l.all.has(p)) && (!t || (k ? l.all.has(k) || l.n.toLowerCase().split(' ').includes(t) : l.n.toLowerCase().includes(t) || [...l.all].some((o) => o.toLowerCase().includes(t)))) && (!same || !a[1].length || l.q.some((q) => a[1].includes(q)))); }
const near = () => { const w = G.W, a = about(LOWER[w.i]), sc = (l) => (l.m.some((m) => a[0].includes(m)) ? 5 : 0) + l.t.filter((t) => a[2].includes(t)).length, free = w.q.trim() || w.pick.length; return pool().map((l) => [l, sc(l)]).filter(([, s]) => free || s > 0).sort((x, y) => y[1] - x[1] || (x[0].n < y[0].n ? -1 : 1)).slice(0, 3).map(([l]) => l); };
const swapRow = (n, sub) => `<button class="row" data-act="takeex" data-x="${n}" aria-label="Swap in ${n}"><span class="ic">${icon('swap')}</span><span class="tx"><b>${n}</b><small>${sub}</small></span></button>`;
function swapList() {
  const w = G.W, e = LOWER[w.i], a = about(e), own1 = e.swaps.length > 0 && !e.sub; if (w.load) return '<p class="xc-wheel"><i class="spn"></i></p>';
  if (own1) { const l = e.swaps.filter((n) => n.toLowerCase().includes(w.q.trim().toLowerCase())); return l.length ? `<h3>Your coach picked these swaps</h3><div class="lines">${l.map((n) => swapRow(n, planOf({ ...e, w: 0, drop: 0 }))).join('')}</div>` : '<p class="mut xc-none">No similar exercises found. Try searching the full library by name.</p>'; }
  if (w.open) { const now = pool(), any = pool(false), has = (l, o) => l.some((x) => x.all.has(o)), used = (o) => LIB.some((l) => l.all.has(o)), ok = (o) => has(sameOf(a) && EQ.includes(o) && !a[1].includes(o) ? any : now, o); return [...MUS, ['Equipment', EQ.filter(used)], ['Type', TY.filter(used)]].map(([h, l]) => `<h3>${h}</h3><div class="chips">${l.map((o) => { const p = w.pick.includes(o); return `<button data-act="xctag" data-x="${o}" role="checkbox" aria-checked="${p}" aria-pressed="${p}"${!p && !ok(o) ? ' disabled' : ''}>${o}</button>`; }).join('')}</div>`).join(''); }
  const l = near(), eq = sameOf(a); return l.length ? `<h3>${w.q.trim() || w.pick.length ? 'Best matches' : 'Most alike'}</h3><div class="lines">${l.map((x) => swapRow(x.n, `${x.m.join(', ')}, ${x.q.join(', ').toLowerCase()}`)).join('')}</div>` : `<p class="mut xc-none">${w.pick.length ? 'No exercises match those tags' : 'No similar exercises found'}${eq ? ' with the same equipment' : ''}${w.pick.length ? '. Try removing one.' : '. Try searching the full library by name.'}</p>${eq ? btn('g', 'Show all equipment', 'data-act="xcalleq"') : ''}`;
}
function swapDraw() {
  const w = G.W, e = LOWER[w.i], a = about(e), auto = !e.swaps.length || e.sub; sheet.classList.toggle('xc-pick', w.open);
  $('.xc-sw', sheet).innerHTML = `${auto && a[1].length ? `<button class="xc-eq" data-act="xcsame" role="checkbox" aria-checked="${w.same}"><span class="cb${w.same ? ' xc-on' : ''}">${icon('check')}</span><span>Same equipment only <small>(${a[1].join(', ')})</small></span></button>` : ''}${auto ? `<div class="xc-tb"><button data-act="xctags" aria-expanded="${w.open}">Body parts and tags${icon(w.open ? 'up' : 'down')}</button>${w.pick.length ? '<button class="lk" data-act="xcclear" aria-label="Clear picked tags">Clear</button>' : ''}</div>` : ''}${w.pick.length ? `<div class="chips xc-got">${w.pick.map((p) => `<button data-act="xctag" data-x="${p}" aria-label="Remove ${p}">${p}${icon('x')}</button>`).join('')}</div>` : ''}<div class="xc-list">${swapList()}</div>`;
  $('.xc-end', sheet).innerHTML = w.open ? btn('w xl', 'Show swaps', 'data-act="xctags"') : btn('g xl', 'Cancel', 'data-act="shut"');
}
OPEN.exswap = (x) => {
  const i = x != null && x !== '' ? +x : WK.i, e = LOWER[i], auto = !e.swaps.length || e.sub; G.W = { i, q: '', same: true, pick: [], open: false }; const why = ['Machine is taken', 'No equipment', 'It hurts', 'Too hard', ...(shows() ? ['Period symptoms'] : [])];
  ask(`<h2>Swap ${e.name}</h2><p class="mut">Only for this workout. Your coach sees the change, and a reason helps them.</p>${pills(why, [], 'why', 'Reason')}<label class="find">${icon('search')}<input type="search" placeholder="Filter by name or tag…" aria-label="Search exercises to swap in" autocomplete="off"></label><div class="xc-sw" data-swaps></div><div class="xc-end"></div>`, { tall: !!auto, done: () => sheet.classList.remove('xc-pick') }); swapDraw(); $('.find input', sheet).addEventListener('input', (ev) => { G.W.q = ev.target.value; G.W.open = false; swapDraw(); });
};
Object.assign(ACT, {
  xcsame: () => { G.W.same = !G.W.same; swapDraw(); }, xcalleq: () => { G.W.same = false; swapDraw(); }, xctags: () => { G.W.open = !G.W.open; swapDraw(); if (!G.W.open) sheet.scrollTop = 0; }, xcclear: () => { G.W.pick = []; swapDraw(); },
  xctag: (x) => { const w = G.W, a = about(LOWER[w.i]), y = sheet.scrollTop; if (w.pick.includes(x)) w.pick = w.pick.filter((p) => p !== x); else { if (EQ.includes(x) && !a[1].includes(x)) w.same = false; w.pick.push(x); } swapDraw(); sheet.scrollTop = y; buzz(); },
  takeex: (x) => { const i = G.W?.i ?? WK.i, e = LOWER[i]; shut(); e.sub = true; e.name = x; const g = LIB.find((l) => l.n === x)?.q[0], k = { Barbell: 'bar', Dumbbell: 'db', Machine: 'stack', Cable: 'stack', 'Body weight': 'body' }[g]; if (k && k !== e.kind) { e.kind = k; e.w = { bar: 95, db: 30, stack: 90, body: 0 }[k]; WK.log[i].sets.forEach((s) => { if (!s.done) s.w = k === 'body' ? 0 : heft(e.w, k); }); } if (WK.rest) { $('.nx', v).innerHTML = restsum(WK.rest.next); } else { const s = WK.s; exercise(i); if (i === WK.i && L().sets[s] && WK.s !== s) ACT.pickset(s); } toast('Swapped for today'); },
});

/* ---------- leaving, coming back, finishing ---------- */
OPEN.leave = () => { const [a] = tally(); ask(`<h2>Discard workout?</h2><p class="mut">You have ${a} ${a === 1 ? 'set' : 'sets'} logged. Leaving will lose them.</p>${btn('w xl', 'Keep going', 'data-act="shut"')}${btn('g xl', 'Discard', 'data-act="quit"')}`); };
ACT.finish = () => (tally()[0] ? OPEN.end() : note('Mark at least one set as done before finishing, or tap the cross to discard.'));
const LEAVE = ACT.leave, QUIT = ACT.quit, START = ACT.start; ACT.leave = () => { if (tally()[0]) { OPEN.leave(); return; } calmDown(); LEAVE(); }; ACT.quit = () => { calmDown(); QUIT(); };
const calmDown = () => { mini(null); clearTimeout(G.tt); G.tm = null; G.type = null; own(''); nextUp(''); v.classList.remove('xc-timing', 'xc-last', 'xc-noq', 'xc-pbon'); G.kept = null; };
// half done: the sets wait on this phone for twelve hours, and the workout goes on where it was
ACT.start = () => { const k = G.kept; if (!k) { START(); return; } G.kept = null; begin(); k.forEach((l, i) => Object.assign(WK.log[i], structuredClone(l))); exercise(Math.max(0, WK.log.findIndex(left)), true); };
const keep = () => { const k = structuredClone(WK.log); calmDown(); quit(); G.kept = k; };
const OUT = OPEN.signout; OPEN.signout = (...a) => (G.kept ? ask(`<h2>Workout in progress</h2><p class="mut">You have a workout in progress. It stays saved on this phone and picks up where you left off when you sign back in.</p>${btn('w xl', 'Sign out anyway', 'data-act="signoff"')}${btn('g xl', 'Stay signed in', 'data-act="shut"')}`) : OUT?.(...a));
ACT.end = (x, b) => {
  if (b?.disabled) return; const end = () => { if (G.net === 'fail') { G.net = ''; const go1 = app.classList.contains('ask'); if (go1) shut(); ask(`<h2>Could not save workout</h2><p class="mut">You appear to be offline. Check your connection and try again.</p><p class="xc-safe">Your sets are still here. Tap Complete session to try again.</p>${btn('w xl', 'Complete session', 'data-act="end"')}${btn('g xl', 'Close', 'data-act="shut"')}`); return; }
    const off = G.net === 'off'; shut(); WK.log.forEach((l, i) => { l.note = l.sets.filter((s) => s.note).map((s) => s.note).join(' '); }); finish(); calmDown(); finished(); if (off) { G.net = ''; go('today'); ask(`<h2>Saved offline</h2><p class="mut">No connection right now. Your workout is saved on this phone and will sync automatically once you're back online.</p>${btn('w xl', 'OK', 'data-act="shut"')}`); } };
  if (b) { b.disabled = true; b.classList.add('xc-busy'); b.innerHTML = '<i class="spn"></i>Saving…'; $$('[data-act=shut]', sheet).forEach((e) => { e.hidden = true; }); } if (G.slow) return; clearTimeout(G.et); if (calm.matches || !b) end(); else G.et = setTimeout(end, 650);
};
const fin = views.finish; EXT.did = (q, e) => (bare(e) ? say1(q, e) : '');
function finished(still) { const d = $$('.trip div', fin)[2], vol = WK.log.reduce((a, l) => a + l.sets.reduce((n, s) => n + (s.done ? s.w : 0), 0), 0); d.hidden = !vol; $('.xc-rain', fin)?.remove(); if (calm.matches && !still) return; const r = mk(`<div class="xc-rain${still ? ' xc-still' : ''}" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<img src="img/mini-${['lit', 'now', 'dim'][i % 3]}.webp" alt="" style="left:${(i * 37) % 97}%;--t:${6 + (i * 53) % 84}%;--w:${14 + (i * 7) % 16}px;--dl:${(i * 97) % 900}ms">`).join('')}</div>`); fin.append(r); if (!still) setTimeout(() => r.remove(), 4200); }

/* ---------- before there is a workout to show ---------- */
const ws = view('xcwait', 'Workout', `<div class="top"><button class="ib" data-act="back" aria-label="Back">${icon('left')}</button><p class="tt">Lower Body Strength</p><i class="gap"></i></div><div class="slot"><div class="xc-std"><img class="reflect" src="img/ring-dim.webp" alt=""><i></i></div></div>`, '<div class="xc-wt"></div>', { cls: 'full' });
SHOW.xcwait = () => { const k = G.wait, T = { load: ['', '', ''], err: ["Couldn't load this workout", 'You appear to be offline. Check your connection and try again.', btn('w xl', 'Retry', 'data-act="xcretry"') + btn('g xl', 'Back', 'data-act="back"')], none: ['Workout not found', '', btn('g xl', 'Back', 'data-act="back"')], empty: ['Nothing to do yet', "This workout doesn't have any exercises yet. Ask your coach to add some.", btn('w xl', 'Message Taylor', 'data-act="chatwith" data-x="Taylor"') + btn('g xl', 'Back', 'data-act="back"')] }[k]; $('.tt', ws).textContent = k === 'load' || k === 'empty' ? 'Lower Body Strength' : ''; $('.xc-std i', ws).innerHTML = k === 'load' ? '<b class="spn"></b>' : k === 'err' ? icon('x') : ''; ws.classList.toggle('xc-ld', k === 'load'); $('.xc-wt', ws).innerHTML = k === 'load' ? '<p class="mut" role="status">Loading your workout…</p>' : `<h2>${T[0]}</h2>${T[1] ? `<p class="mut">${T[1]}</p>` : ''}${T[2]}`; };
ACT.xcretry = () => { G.wait = 'load'; SHOW.xcwait(); clearTimeout(G.et); G.et = setTimeout(() => { if (S.view === 'xcwait') { begin(); S.trail = []; } }, calm.matches ? 60 : 900); };
RESET.push(() => { LOWER.length = 5; S.unit = 'lb'; calmDown(); zero(); WK.mins = 0; $('.xc-rain', fin)?.remove(); $$('.trip div', fin)[2].hidden = false; changed(); }); zero();

/* ---------- every state, numbered ---------- */
const go0 = (...k) => { if (k.length) day(...k); begin(); }, ex = (i) => exercise(i, true), did = (i, n, o = {}) => WK.log[i].sets.slice(0, n).forEach((s) => Object.assign(s, { done: true }, o)), all = (i) => did(i, 99), ssOn = (n = 0, k = 0, list = FULL) => { go0(...list); all(0); const m = LOWER.map((_, i) => i).filter((i) => LOWER[i].grp); m.forEach((i, j) => did(i, n + (j < k ? 1 : 0))); ex(m[k]); }, swapAt = (o = {}) => { go0(); ex(3); OPEN.exswap(); Object.assign(G.W, o); if (o.q) $('.find input', sheet).value = o.q; swapDraw(); };
export const MORE = [
  ['More', 'Doing a workout: one exercise', [
    ['c-set', 'The first exercise', 'One exercise at a time. The plates on the bar are the weight. On top: the name of the workout and how many sets are logged.', () => go0(), []],
    ['c-set2', 'With dumbbells', 'The bars on top fill as she ticks sets, one bar for each exercise.', () => { go0(); all(0); did(1, 4); did(2, 1); ex(2); }, []],
    ['c-set3', 'On a machine', '', () => { go0(); ex(4); }, []],
    ['c-type', 'Typing the weight', 'A tap on the number opens the number keys, with a point for half pounds. The boxes stay above the keys and Finish is out of the way.', () => { go0(); typing('w'); '102.5'.split('').forEach((c) => ACT.xckey(c)); }, []],
    ['c-type2', 'Typing the reps', 'Whole numbers only.', () => { go0(); typing('r'); ACT.xckey('7'); }, []],
    ['c-empty', 'An empty box', 'Your planned number shows lightly. If she ticks the set without typing, that number is saved.', () => { go0(); typing('w'); ACT.xckey('del'); }, []],
    ['c-fill', 'Ticked without typing', 'Set 1 took over the planned 105 lb and 8 reps by itself.', () => { go0(); cur().ew = cur().er = true; done(); ACT.resume(); }, []],
    ['c-kg', 'Switched to kilograms', 'A tap on lb or kg next to the number. The plates change along.', () => { go0(); swapUnit(); }, []],
    ['c-kg2', 'And back to pounds', 'Exactly the same weight as before, also after switching twice.', () => { go0(); typing('w'); '102.5'.split('').forEach((c) => ACT.xckey(c)); typeEnd(); swapUnit(); swapUnit(); }, []],
    ['c-three', 'You gave no number of sets', 'Then three sets are ready.', () => { go0('squat0', 'a1', 'a2', 'pigeon'); }, []],
    ['c-lasttime', 'What she did last time', 'A tap on "Last time" shows every set and the date.', () => { go0(); OPEN.xclast(); }, []],
    ['c-film', 'The video and your note', 'The picture is a stand-in, your own video shows here.', () => { go0(); OPEN.film(); }, []],
    ['c-play', 'The video is playing', 'Full screen, with your exercise name on top.', () => { go0(); ACT.xcplay(); }, []],
    ['c-play0', 'The video is paused', '', () => { go0(); ACT.xcplay(); ACT.xcpp(); }, []],
    ['c-note', 'A note for one set', '', () => { go0(); did(0, 1); ex(0); OPEN.memo(); }, []],
    ['c-noted', 'The note stands with the set', 'The pen marks every set that has a note.', () => { go0(); WK.log[0].sets[0].note = 'Felt strong, could do more'; did(0, 1); ex(0); ACT.pickset(0); }, []],
    ['c-del', 'Deleting a set', 'She holds a set with her finger.', () => { go0(); OPEN.xcdel(3); }, []],
    ['c-added', 'One more set', 'The plus behind the last set.', () => { go0(); ACT.addset(); }, []],
    ['c-skip', 'Skipping an exercise', 'It asks first.', () => { go0(); ACT.skip(); }, []],
    ['c-skipped', 'Skipped', 'It goes to the next exercise. Resume brings the skipped one back.', () => { go0(); ACT.xcskip2(0); }, []],
    ['c-resume', 'A skipped exercise', 'When she opens it again, she can resume.', () => { go0(); WK.log[0].skip = true; ex(0); }, []],
    ['c-list', 'All exercises', 'Warm up, main workout and cool down. Finished exercises are one line, and a tap opens them again. A rest you planned stands between.', () => { go0(...FULL); all(0); did(1, 1); ex(2); OPEN.all(); }, []],
    ['c-open', 'A finished exercise, opened again', 'She can change a set or take the tick off.', () => { go0(); all(0); ex(0); }, []],
  ]],
  ['More', 'Doing a workout: rest', [
    ['c-rest', 'Rest', 'Starts by itself after a set. She answers how it was while she rests.', () => { go0(); done(); }, []],
    ['c-easy', 'Too easy: tips for next time', 'She taps one to pick it, and you see it.', () => { go0(); done(); ACT.feel('easy'); }, []],
    ['c-hard', 'Too hard: a tip is picked', '', () => { go0(); done(); ACT.feel('hard'); ACT.xcrec('0|Lighten weight (−10%)'); }, []],
    ['c-pb', 'A new personal best', 'With the exercise, the weight and the reps.', () => { go0(); ACT.kg(1); done(); }, []],
    ['c-quiet', 'After a warm up or a timed set', 'No question about how it was.', () => { go0('squat0', 'a1', 'a2', 'pigeon'); done(); }, []],
    ['c-small', 'The rest made small', 'She swipes the rest down and can use the workout. The bar at the bottom keeps counting, a tap opens it again.', () => { go0(); done(); ACT.xcmini(); }, []],
    ['c-timer', 'Starting a rest herself', '', () => { go0(); OPEN.timer(); }, []],
    ['c-after', 'The rest you planned after an exercise', 'It stands above the button, and starts after the last set.', () => { go0(...FULL); [0, 1, 2].forEach(all); did(3, 5); ex(3); }, []],
  ]],
  ['More', 'Doing a workout: supersets and circuits', [
    ['c-ss', 'A superset', 'The same screen, now in rounds. "Do this now" is always on the exercise that is next.', () => ssOn(0), []],
    ['c-ssnext', 'Straight into the second one', 'No rest in between. The pink line goes away after a few seconds, or with the cross.', () => { ssOn(0); done(); }, []],
    ['c-ssrest', 'The rest comes after the round', '', () => { ssOn(0, 1); done(); }, []],
    ['c-ssall', 'The whole superset', 'A tap on "Round 1 of 3" opens it, with the explanation. Later rounds are folded.', () => { ssOn(0); OPEN.xcround(); }, []],
    ['c-ssall2', 'The round she is in', 'What to do now, what comes straight after, and when to rest.', () => { ssOn(0); OPEN.xcround(); sheetTo('.xc-r'); }, []],
    ['c-ssopen', 'A later round, opened', '', () => { ssOn(0); OPEN.xcround(); ACT.xcfold('1'); sheetTo('.xc-r:nth-of-type(2)'); }, []],
    ['c-ssdone', 'Finished rounds fold away', '', () => { ssOn(2); OPEN.xcround(); sheetTo('.xc-dn'); }, []],
    ['c-ssdone2', 'Finished rounds, opened', 'Each one says what she did.', () => { ssOn(2); OPEN.xcround(); ACT.xcold(); sheetTo('.xc-dn'); }, []],
    ['c-ssadd', 'One more round', 'For every exercise in the group. Under it: skip and swap for each one.', () => { ssOn(1); OPEN.xcround(); ACT.xcadd(); sheetTo(9999); }, []],
    ['c-ssskip', 'One of the two is skipped', 'The round goes on without it. Resume brings it back.', () => { ssOn(1); WK.log[2].skip = true; ex(1); OPEN.xcround(); sheetTo(9999); }, []],
    ['c-ssskip2', 'The round without the skipped one', '', () => { ssOn(1); WK.log[2].skip = true; ex(1); }, []],
    ['c-ssfeel', 'How was that, for each exercise', 'Asked once, when all rounds are done. She picks the exercise, then answers.', () => { ssOn(2, 1); done(); }, []],
    ['c-ssfeel2', 'The same in the list', '', () => { ssOn(3); WK.log[1].feel = 'right'; OPEN.xcround('1'); sheetTo('.xc-feel'); }, []],
    ['c-circ', 'A circuit of three', '', () => ssOn(0, 1, ['walk', 'b1', 'b2', 'b3', 'pigeon']), []],
    ['c-circ2', 'The whole circuit', '', () => { ssOn(0, 0, ['walk', 'b1', 'b2', 'b3', 'pigeon']); OPEN.xcround(); }, []],
  ]],
  ['More', 'Doing a workout: drop sets', [
    ['c-ds', 'A drop set', 'First her normal set.', () => { go0(...FULL); [0, 1, 2].forEach(all); ex(3); }, []],
    ['c-ds2', 'Lower the weight and go', 'The app works out the lower weight: half of what she just lifted.', () => { go0(...FULL); [0, 1, 2].forEach(all); ex(3); done(); }, []],
    ['c-ds3', 'What a drop set is', 'The explanation and all rounds.', () => { go0(...FULL); [0, 1, 2].forEach(all); ex(3); OPEN.xcround(); }, []],
    ['c-dsdel', 'Deleting a set that has a drop', '', () => { go0(...FULL); [0, 1, 2].forEach(all); ex(3); OPEN.xcdel(0); }, []],
  ]],
  ['More', 'Doing a workout: timed sets', [
    ['c-sec', 'A timed set', 'The plate has a play button. It starts the countdown.', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); }, []],
    ['c-min', 'Long times are in minutes', '', () => go0(...FULL), []],
    ['c-mintype', 'Typing the time', '', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); typing('a'); }, []],
    ['c-ready', 'Get ready', 'Three seconds, then it starts. "Start now" skips the wait.', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); ACT.xctimer(); }, []],
    ['c-go', 'Go', '', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); ACT.xctimer(); phase('go', 1, 31); }, []],
    ['c-pause', 'Paused', '', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); ACT.xctimer(); phase('go', 1, 24); ACT.xcpause(); }, []],
    ['c-side', 'Each side: the first', 'When you write "each side", it counts twice.', () => { go0(...FULL); [0, 1, 2, 3, 4].forEach(all); ex(5); ACT.xctimer(); phase('go', 1, 38); }, []],
    ['c-switch', 'Switch sides', 'Five seconds to turn around.', () => { go0(...FULL); [0, 1, 2, 3, 4].forEach(all); ex(5); ACT.xctimer(); phase('change', 2); }, []],
    ['c-side2', 'Each side: the second', '', () => { go0(...FULL); [0, 1, 2, 3, 4].forEach(all); ex(5); ACT.xctimer(); phase('go', 2, 38); }, []],
    ['c-left', 'Only the left side', '"Left side" counts once.', () => { go0('walk', 'a1', 'a2', 'lat'); [0, 1, 2].forEach(all); ex(3); ACT.xctimer(); phase('go', 1, 22); }, []],
    ['c-ticked', 'Ticked by itself', 'The time is over, so the set is done and the rest starts.', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); ex(4); ACT.xctimer(); phase('go'); ACT.xcahead(); }, []],
    ['c-ticked2', 'The ticked set', '', () => { go0(...FULL); [0, 1, 2, 3].forEach(all); did(4, 1); ex(4); }, []],
  ]],
  ['More', 'Doing a workout: another exercise', [
    ['c-swap', 'Swaps you picked', 'When you picked swaps, only those are shown.', () => { go0(); OPEN.exswap(); }, []],
    ['c-auto', 'You picked none: the three most alike', 'With the same equipment, unless she takes the tick off.', () => swapAt(), []],
    ['c-find', 'Searching', 'By name or tag. Short names work too: DB, KB, LL, rear delt.', () => swapAt({ q: 'LL', same: false }), []],
    ['c-tags', 'Body parts and tags', 'All tags in groups. Tags that would leave nothing are grey.', () => { swapAt({ open: true }); sheetTo('.xc-tb'); }, []],
    ['c-tags2', 'Body parts and tags, further down', 'Every body part has a button, also when no exercise has it.', () => { swapAt({ open: true }); sheetTo('.xc-list h3:nth-of-type(3)'); }, []],
    ['c-tags3', 'Equipment and type', '', () => { swapAt({ open: true }); sheetTo('.xc-list h3:nth-of-type(5)'); }, []],
    ['c-two', 'Two tags together', 'Every extra tag makes the list shorter. A tap on a picked tag takes it off, Clear takes all off.', () => { swapAt({ open: true }); ACT.xctag('Glutes'); ACT.xctag('Unilateral'); ACT.xctags(); sheetTo('.find'); }, []],
    ['c-eq', 'Other equipment picked', '"Same equipment only" goes off by itself.', () => { swapAt({ open: true }); ACT.xctag('Kettlebell'); ACT.xctags(); sheetTo('.find'); }, []],
    ['c-nolike', 'Nothing similar', '', () => { go0('walk', 'a1', 'a2', 'pigeon'); ex(3); OPEN.exswap(); G.W.q = 'rower'; $('.find input', sheet).value = 'rower'; swapDraw(); }, []],
    ['c-notag', 'No exercise has those tags', '', () => { swapAt({ pick: ['Glutes', 'Push'] }); sheetTo('.find'); }, []],
    ['c-swapload', 'The list is loading', '', () => swapAt({ load: true }), []],
    ['c-subbed', 'Swapped', 'Only for this workout. It says "subbed", and the old video and last time are gone.', () => { go0(); OPEN.exswap(); ACT.takeex('Leg Press'); }, []],
  ]],
  ['More', 'Doing a workout: leaving and coming back', [
    ['c-leave', 'Leaving with ticked sets', '', () => { go0(); did(0, 3); ex(0); ACT.leave(); }, []],
    ['c-leave0', 'Leaving with nothing ticked', 'It closes without asking, and she is back on Today.', () => { go0(); ACT.leave(); tab('today'); }, []],
    ['c-chat', 'A message to you in between', 'Back brings her to the same set.', () => { go0(); did(0, 2); ex(0); ACT.chatwith('Taylor'); }, []],
    ['c-back', 'Back within 12 hours', 'The app was closed after five sets. The workout goes on where she was.', () => { go0(); all(0); did(1, 1); keep(); ACT.start(); }, []],
    ['c-out', 'Signing out with a half-done workout', 'It waits for her, and only for her.', () => { go0(); all(0); keep(); tab('progress'); OPEN.signout(); }, []],
    ['c-changed', 'You changed the workout meanwhile', '', () => { go0(); did(0, 1); ex(0); note('Your coach changed this workout, some logged sets could not be matched.'); }, []],
    ['c-moved', 'You moved an exercise meanwhile', 'Hip Thrust went to the top, and her two sets went along.', () => { LOWER.unshift(LOWER.splice(1, 1)[0]); go0(); did(0, 2); ex(0); OPEN.all(); }, []],
    ['c-wait', 'Loading', '', () => { G.wait = 'load'; see('xcwait'); }, []],
    ['c-err', "It couldn't load", '', () => { G.wait = 'err'; see('xcwait'); }, []],
    ['c-none', 'The workout is gone', '', () => { G.wait = 'none'; see('xcwait'); }, []],
    ['c-nothing', 'No exercises yet', '', () => { G.wait = 'empty'; see('xcwait'); }, []],
  ]],
  ['More', 'Doing a workout: finishing', [
    ['c-last', 'All sets are done', 'The last question, then she completes the session.', () => { go0(); [0, 1, 2, 3].forEach(all); did(4, 2); ex(4); done(); }, []],
    ['c-zero', 'Finishing with nothing ticked', '', () => { go0(); ACT.finish(); }, []],
    ['c-finish', 'Finish workout?', '', () => { go0(); all(0); did(1, 2); ex(1); ACT.finish(); }, []],
    ['c-saving', 'Saving', '', () => { go0(); all(0); did(1, 2); ex(1); ACT.finish(); G.slow = true; $('[data-act=end]', sheet).click(); }, []],
    ['c-done', 'Session complete', 'The plate of today rolls to its place in the week. The numbers count up.', () => { go0(); WK.mins = 48; [0, 1, 2, 3, 4].forEach(all); ACT.end(); }, []],
    ['c-done2', 'With new personal bests', '', () => { go0(); WK.mins = 48; WK.pb = { squat: 'Back Squat, 110 lb', thrust: 'Hip Thrust, 160 lb' }; [0, 1, 2, 3, 4].forEach(all); ACT.end(); }, []],
    ['c-party', 'Confetti', 'Small plates rain down once. This is one moment of it.', () => { go0(); WK.mins = 48; WK.pb = { squat: 'Back Squat, 110 lb' }; [0, 1, 2, 3, 4].forEach(all); ACT.end(); finished(true); }, []],
    ['c-offline', 'No internet: saved on the phone', '', () => { go0(); WK.mins = 48; [0, 1, 2, 3, 4].forEach(all); G.net = 'off'; ACT.end(); }, []],
    ['c-fail', 'Saving failed', 'Her sets stay, and she can try again. It never saves the workout twice.', () => { go0(); [0, 1, 2, 3].forEach(all); ex(4); G.net = 'fail'; ACT.end(); }, []],
  ]],
];
