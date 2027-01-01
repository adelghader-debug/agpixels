// Picking a date from a month instead of typing it.
import { ACT, icon } from './core.js';
import { on, sub, up, rep, part, wtop, buzz, inp, b_ } from './kit.js';
import { month, turned, NOW, dat, plus, gap, MON, WD } from './cal.js';
let at = NOW, pick, no;
ACT.dbturn = (x) => { at = turned(at, x); rep('dbm'); }; ACT.dbpick = (x) => { buzz(); up(); pick(x); };
export const nice = (s) => { const d = dat(s); return `${WD[d.getDay()].slice(0, 3)}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`; };
export const monthOf = (v) => part('dbm', () => month(at, 'dbpick', (d) => ({ c: d === v ? 'sel' : '', off: no?.(d) }), { turn: 'dbturn' }));
// the same date, typed. Only a real day is taken
const typeIt = (v, fn) => { let t = v, er = ''; return `<p class="mut xj-or">Or type the date</p><div class="addl">${inp(v, (x) => { t = x; }, { label: 'Type the date', hint: '2026-10-31', max: 10 })}${b_('g', 'Set', () => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(t.trim()), d = m && new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); if (!d || d.getUTCMonth() !== m[2] - 1 || d.getUTCDate() !== +m[3]) { er = 'Enter dates as YYYY-MM-DD, for example 2026-10-31.'; rep('dber'); return; } up(); fn(d.toISOString().slice(0, 10)); })}</div>${part('dber', () => (er ? `<p class="red er">${er}</p>` : ''))}`; };
export function dateBox(label, v, fn, { off, max = '', min = '', typed } = {}) { return `<div class="fl2"><span>${label}</span><button class="pickf" ${on(() => { at = v; pick = fn; no = off || ((d) => (max && d > max) || (min && d < min)); sub(() => `${wtop(label)}${monthOf(v)}${typed ? typeIt(v, fn) : ''}`); })}><b>${nice(v)}</b>${icon('calendar-i')}</button></div>`; }
// the month itself inside a window, without another tap
export function dateIn(v, fn, off) { if (pick !== fn) at = v; pick = (d) => fn(d); no = off; ACT.dbin = (x) => { buzz(); fn(x); }; return part('dbm', () => month(at, 'dbin', (d) => ({ c: d === v ? 'sel' : '', off: off?.(d) }), { turn: 'dbturn' })); }
export const setAt = (v) => { at = v; };
export { gap };
