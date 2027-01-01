// Activity: who needs you today, and everything clients did.
import { icon, face, RESET } from './core.js';
import { screen, paint, on, b_, l_, i_, who, chips, strip, part, rep, win, sub, up, close, rewin, wtop, field, choice, sk, none, guard, Z, h_, spin, busy, toast, bad, go, ring, first, many, sure, count, picks, segm, meter, inp } from './kit.js';
import { active, by, clock } from './roster.js';
import { NOW, plus, gap, iso, dat } from './cal.js';
import { MEALS } from './data.js';
import { dayOf, span, sd, rel, num, seen, woK, SLOT } from './days.js';
import { openDay } from './client.js';
import { openCheck } from './checkin.js';
export const ACTIVITY = () => { const l = active(); return { all: l.length, done: l.filter((c) => seen(c.n)).length }; };
const RULES = { all: ['Active clients', () => 'Everyone, the ones who need you most first', null, ''], risk: ['At risk', (n) => `No app activity for ${many(n, 'day')}`, 3, 'days'], missed: ['Missed workouts', (n) => `Missed ${many(n, 'workout')} in a row`, 2, 'in a row'], food: ['Off on nutrition', (n) => `Off on macros ${many(n, 'day')} in a row`, 3, 'days in a row'], pain: ['Reported pain', (n) => `Pain in the last ${many(n, 'day')}`, 7, 'days'], end: ['Program ending', (n) => `Program ends within ${many(n, 'day')}`, 7, 'days'], quiet: ['No message from you', (n) => `No message from you for ${many(n, 'day')}`, 7, 'days'] };
const HITS = { risk: ['Sofia', 5], missed: ['Chloe', 2], food: ['Dana', 3], pain: ['Grace', 1], end: ['Wilhelmina', 4], quiet: ['Leila', 9] };
const A = {}; RESET.push(() => Object.assign(A, { at: 'all', lists: Object.keys(RULES).map((k) => ({ id: k, rule: k, n: RULES[k][2], t: RULES[k][0] })), kind: 'All', who: '', days: 3, from: '', to: '', more: 0 }));
export const longest = (n) => { A.days = n; };
export const said = (n) => { HITS.quietOff = by(n).n; };                          // a message from here takes the client off "No message from you"
RESET.push(() => { HITS.quietOff = ''; });
const inList = (l) => active().filter((c) => { if (l.rule === 'all') return true; const [n, v] = HITS[l.rule]; if (l.rule === 'quiet' && HITS.quietOff === c.n) return false; return c.n.startsWith(n) && (['pain', 'end'].includes(l.rule) ? v <= l.n : v >= l.n); });
export const ordered = (id = A.at) => { const l = A.lists.find((x) => x.id === id) || A.lists[0]; return inList(l).sort((a, b) => !!seen(a.n) - !!seen(b.n) || (a.why === 'On track') - (b.why === 'On track') || a.n.localeCompare(b.n)); };
function lists() {
  const l = A.lists.find((x) => x.id === A.at) || A.lists[0], r = RULES[l.rule], p = ordered(), step = (d) => { l.n = Math.min(365, Math.max(1, l.n + d)); paint(); };
  return `<section class="first">${h_('Client lists', l_('New list', () => builder()))}${strip(A.lists.map((x) => [x.id, `${x.t} <i>${inList(x).length}</i>`]), (v) => v === A.at, (v) => { A.at = v; paint(); }, 'Client lists', 'tightb')}
  <div class="panel rule">${r[2] ? `<div class="serve2"><span><small>Rule</small><b>${r[1](l.n)}</b></span><button class="rb" ${on(() => step(-1))} aria-label="Less">${icon('minus')}</button><output>${l.n}</output><button class="rb" ${on(() => step(1))} aria-label="More">${icon('plus')}</button></div>` : `<div class="serve2"><span><small>Rule</small><b>${r[1]()}</b></span></div>`}${l.own ? `<div class="gacts">${l_('Delete this list', () => sure(`Delete “${l.t}”?`, 'This only removes the list. No client data changes.', 'Delete list', () => { A.lists = A.lists.filter((x) => x !== l); A.at = 'all'; paint(); toast('List deleted'); }, { red: true }), 'data-red')}</div>` : ''}</div>
  ${p.length ? `<div class="people">${p.map((c) => { const d = seen(c.n); return `<button class="${d ? 'done' : ''}" ${on(() => openCheck(c.n, NOW, A.at))} aria-label="${c.n}, ${d ? 'checked in' : c.why}">${face(c.n)}${d ? `<i class="tk2">${icon('check')}</i>` : ''}<span><b>${first(c.n)}</b><small>${d ? 'Checked in' : c.why}</small></span></button>`; }).join('')}</div><p class="mut tiny">The feed below shows only this list.</p>` : '<p class="mut none">Nobody matches this list right now.</p>'}</section>`;
}
function builder() { const f = { t: '', rule: 'risk', n: 3 }; win(() => `${wtop('New list')}${field('Name', f.t, (v) => { f.t = v; }, { hint: 'e.g. Quiet this week', max: 60, under: 'Up to 60 letters. Leave it empty and a name is made for you.' })}<h3>Show clients with</h3>${picks(Object.keys(RULES).slice(1).map((k) => [k, RULES[k][0]]), (v) => v === f.rule, (v) => { f.rule = v; f.n = RULES[v][2]; rewin(); })}${count(RULES[f.rule][1](f.n), f.n, (d) => { f.n = Math.min(365, Math.max(1, f.n + d)); rewin(); })}<div class="stick">${b_('w xl', 'Save list', (b) => { if (Z.savelist) { bad("Couldn't save the list. Check your connection and try again."); return; } busy(b, () => { const id = `own${A.lists.length}`; A.lists.push({ id, rule: f.rule, n: f.n, t: f.t.trim() || RULES[f.rule][1](f.n), own: true }); A.at = id; close(); paint(); }); })}</div>`, { tall: true }); }

/* the feed */
const KINDS = ['All', 'Workouts', 'Nutrition', 'Steps', 'Notes & pain'], KI = { Workouts: 'barbell', Nutrition: 'bowl', Steps: 'shoe', 'Notes & pain': 'bandaid' };
function items(d) {
  const l = [], pool = A.who ? [by(A.who)] : ordered(); pool.forEach((c) => {
    const x = dayOf(c.n, d), nm = `<b>${first(c.n)}</b>`, w = x.wo, tz = c.tz, add = (k, tone, t, s, at, tab) => l.push({ c, k, tone, t: `${nm} ${t}`, s, at, tab, d });
    if (w.st === 'done') { const n = w.walk ? 1 : 5; add('Workouts', 'g', `completed ${w.name}`, `${w.min} min${w.walk ? '' : `, ${num(w.lbs)} lbs lifted, ${many(n, 'exercise')}`}`, clock(x.today ? '7:12' : '6:48', 'Toronto'), 'workout'); if (w.best) add('Workouts', 'g', `set a new best on ${w.best.ex}`, `+${w.best.up} lbs`, clock('6:51'), 'workout'); if (w.note) add('Notes & pain', 'n', `left a note on ${w.name}`, `“${w.note}”`, clock(`${x.today ? 7 : 6}:${49 + c.n.length % 9}`), 'workout'); }
    if (w.st === 'missed') add('Workouts', 'r', `missed ${w.name}`, 'Nothing was logged', 'End of day', 'workout');
    if (x.pain) add('Notes & pain', 'r', 'reported pain', `${x.pain.side} ${x.pain.part}, ${x.pain.n}/10. “${x.pain.note}”`, '8:30 PM', 'workout');
    x.meals.filter((m) => m.was && m.done).forEach((m) => add('Nutrition', 'n', `swapped ${m.slot.toLowerCase()}`, `${MEALS[m.was].name} → ${MEALS[m.id].name}`, m.at, 'food'));
    if (x.planned && (!x.today || x.eaten)) add('Nutrition', x.nut, x.today ? `has ticked ${x.eaten} of ${x.planned} meals so far` : { g: 'hit their macros', a: 'was close on macros', r: x.eaten ? `missed ${many(4 - x.eaten, 'meal')}` : 'was off on macros' }[x.nut], `${num(x.got.kcal)} of 1,820 cal, protein ${x.got.p} of 140 g`, x.today ? `9:${20 + c.n.length % 12} AM` : 'End of day', 'food');
    if (x.steps !== null && !x.today) add('Steps', x.stK, x.steps >= x.goal ? 'hit their step goal' : 'missed their step goal', `${num(x.steps)} of ${num(x.goal)} steps, ${Math.floor(x.steps / x.goal * 100)}%`, 'End of day', 'steps');
  });
  const mins = (t) => { const m = /(\d+):(\d+) (AM|PM)/.exec(t); return m ? (+m[1] % 12 + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2] : 1e6; };
  return l.filter((i) => A.kind === 'All' || i.k === A.kind).sort((a, b) => mins(b.at) - mins(a.at) || a.c.n.localeCompare(b.c.n));
}
const range = () => (A.from ? Array.from({ length: gap(A.from, A.to) + 1 }, (_, i) => plus(A.from, i)) : span(A.days)), total = () => range().length + A.more;
function frame() { const f = { a: A.from || plus(NOW, -A.days + 1), b: A.to || NOW }; const fix = () => { if (f.b > NOW) f.b = NOW; if (f.a > f.b) f.a = f.b; if (gap(f.a, f.b) > 89) f.a = plus(f.b, -89); }; const opts = Array.from({ length: 366 }, (_, i) => plus(NOW, -i)).map((s) => [s, sd(s), s.slice(0, 4)]); win(() => `${wtop('Time frame')}<p class="mut">Up to 90 days at a time, a year back.</p><div class="pair2">${choice('From', f.a, opts, (v) => { f.a = v; fix(); rewin(); })}${choice('To', f.b, opts, (v) => { f.b = v; fix(); rewin(); })}</div>${b_('w xl', `Show ${many(gap(f.a, f.b) + 1, 'day')}`, () => { A.from = f.a; A.to = f.b; A.more = 0; close(); paint(); })}`); }
function feed() {
  const r = range(), days = [...Array.from({ length: A.more }, (_, i) => plus(r[0], i - A.more)), ...r].reverse(), e = guard('feed', { err: "Couldn't load activity", load: sk(6) });
  return `<section>${h_('Activity', `<span class="mut">${days.length === 1 ? 'Today' : `${sd(days.at(-1))} to ${days[0] === NOW ? 'Today' : sd(days[0])} · ${days.length} days`}</span>`)}
  ${strip([['1', 'Today'], ...[3, 7, 14, 30].map((n) => [String(n), `${n} days`]), ['c', 'Custom']], (v) => (A.from ? v === 'c' : v === String(A.days)), (v) => { if (v === 'c') { frame(); return; } A.from = ''; A.days = +v; A.more = 0; paint(); }, 'Time frame', 'tightb')}${strip(KINDS.map((k) => [k, `${KI[k] ? icon(KI[k]) : ''}${k}`]), (v) => v === A.kind, (v) => { A.kind = v; paint(); }, 'Kind', 'tightb kinds')}
  <button class="pickf one" ${on(() => { let q = ''; win(() => `${wtop('Show one client')}<div class="find"><label>${icon('search')}${inp('', (v) => { q = v; rep('whoch'); }, { hint: 'Search clients', c: 'bare' })}</label></div>${part('whoch', () => [['', 'All clients'], ...active().map((c) => [c.n, c.n])].filter((x) => x[1].toLowerCase().includes(q.toLowerCase())).map(([v, t]) => `<button class="row" ${on(() => { A.who = v; close(); paint(); }, `aria-pressed="${v === A.who}"`)}>${v ? face(v, 's') : `<span class="face s">${icon('people')}</span>`}<span class="tx"><b>${t}</b></span><i class="cb rd">${icon('check')}</i></button>`).join('') || '<p class="mut none">No matches.</p>', 'div', 'lines')}`, { tall: true }); })}><span>Client</span><b>${A.who || 'All clients'}</b>${icon('down')}</button>
  ${e || days.map((d) => { const l = items(d); return `<h3 class="fdh">${rel(d) === 'Today' || rel(d) === 'Yesterday' ? `${rel(d)}, ${sd(d).slice(5)}` : sd(d)}</h3>${l.length ? `<div class="panel fd2">${l.map((i) => `<button class="row" ${on(() => openCheck(i.c.n, d, A.at, i.tab))}><span class="fw">${face(i.c.n)}<i class="kd ${i.tone}">${icon(KI[i.k])}</i></span><span class="tx"><span>${i.t}</span><small>${i.s}</small></span><time>${i.at}</time></button>`).join('')}</div>` : '<p class="mut none">Nothing logged.</p>'}`; }).join('')}
  ${e ? '' : days.length >= 90 ? '<p class="mut none">Showing the most at once (90 days). Change the dates above to see earlier days.</p>' : b_('g xl', 'Show 7 earlier days', (b) => { if (Z.earlier) { bad("Couldn't load those days. Check your connection and try again."); return; } busy(b, () => { A.more = Math.min(90 - range().length, A.more + 7); paint(); }, 'Loading…'); })}</section>`;
}
screen('activity', 'Activity', {
  wall: () => { const { all, done } = ACTIVITY(); return `<div class="top"><p class="tt l">Activity</p></div><div class="acw">${ring(all ? done / all * 100 : 0, `${done}<small>/${all}</small>`, 'big')}<p><b>${done} of ${all}</b><span>checked in today</span><em>${all - done ? `${all - done} to go` : 'Everyone is done'}</em></p></div>`; },
  floor: () => `${Z.feed === 'err' || A.who ? '' : lists()}${feed()}`,
});
export { A as ACT_ };
