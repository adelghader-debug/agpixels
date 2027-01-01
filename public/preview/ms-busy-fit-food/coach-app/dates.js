// Picking a date from a month instead of typing it.
import { ACT, icon } from './core.js';
import { on, sub, up, rep, part, wtop, buzz } from './kit.js';
import { month, turned, NOW, dat, plus, gap, MON, WD } from './cal.js';
let at = NOW, pick, no;
ACT.dbturn = (x) => { at = turned(at, x); rep('dbm'); }; ACT.dbpick = (x) => { buzz(); up(); pick(x); };
export const nice = (s) => { const d = dat(s); return `${WD[d.getDay()].slice(0, 3)}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`; };
export const monthOf = (v) => part('dbm', () => month(at, 'dbpick', (d) => ({ c: d === v ? 'sel' : '', off: no?.(d) }), { turn: 'dbturn' }));
export function dateBox(label, v, fn, { off, max = '', min = '' } = {}) { return `<div class="fl2"><span>${label}</span><button class="pickf" ${on(() => { at = v; pick = fn; no = off || ((d) => (max && d > max) || (min && d < min)); sub(() => `${wtop(label)}${monthOf(v)}`); })}><b>${nice(v)}</b>${icon('calendar-i')}</button></div>`; }
// the month itself inside a window, without another tap
export function dateIn(v, fn, off) { if (pick !== fn) at = v; pick = (d) => fn(d); no = off; ACT.dbin = (x) => { buzz(); fn(x); }; return part('dbm', () => month(at, 'dbin', (d) => ({ c: d === v ? 'sel' : '', off: off?.(d) }), { turn: 'dbturn' })); }
export const setAt = (v) => { at = v; };
export { gap };
