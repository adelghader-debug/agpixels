// The maths of the cycle, exactly as in the spec: day 1 is the first day of the last period, and a phase is only named when the data backs it up.
import { NOW, plus, gap, short } from './cal.js';
import { RESET } from './core.js';
import { FORM } from './data.js';
// how many questions the check-in has: one more when she shares her cycle
export const questions = () => `${FORM.length + (shows() && C.vis !== 'off' ? 1 : 0)} questions`;
export const C = {};
export const PHASE = { menstrual: ['Period', 'per'], follicular: ['Follicular', 'lit'], ovulation: ['Ovulation window', 'now'], luteal: ['Luteal', 'lut'], late: ['Late luteal', 'late'], unknown: ['', 'dim'] };
export const PROFILES = [['regular', 'Regular cycle', 'Usually 21 to 35 days'], ['irregular', 'Irregular cycle', 'Varies a lot, PCOS, or just off birth control'], ['hormonal', 'Hormonal birth control', 'Pill, hormonal IUD, implant, injection or ring'], ['peri', 'Perimenopause', 'Changing cycles, hot flushes, broken sleep'], ['none', "I don't get periods right now", 'Nothing about cycles will show']];
export const SEEN = [['full', 'Full', 'Everything you log, with your notes', 'Cycle day and cycle phase, dates, flow, every symptom, cravings, mood, energy, sleep and your notes'], ['summary', 'Summary', 'Your cycle day and strong symptoms, not your notes', "Cycle day and cycle phase, if you're on your period, symptoms you mark moderate or severe, energy and sleep. Your flow, mild symptoms and your notes stay hidden"], ['off', 'Off', 'Your coach sees nothing about your cycle', 'Your coach sees nothing about your cycle']];
export const seeAll = () => `<button class="lk seeall" data-act="seeall" aria-expanded="false">See exactly what</button><div class="seelist" hidden>${SEEN.map(([, t, , x]) => `<p><b>${t}</b><span>${x}</span></p>`).join('')}</div>`;
// a light day far from other periods: would it start a new one? The screen asks before it counts
export const starts = (d, flow) => { if (!['light', 'medium', 'heavy'].includes(flow) || bleeding(d) || d > NOW) return false; const keep = JSON.stringify([C.periods, C.closed]), did = flowOn(d, flow); [C.periods, C.closed] = JSON.parse(keep); return did === 'new'; };
export const SYM = { Physical: ['Cramps', 'Bloating', 'Headache', 'Back pain', 'Breast tenderness', 'Acne', 'Nausea', 'Joint aches', 'Fatigue', 'Hot flushes', 'Night sweats'], Mood: ['Calm', 'Happy', 'Irritable', 'Anxious', 'Low', 'Mood swings'], Cravings: ['Sweet', 'Salty', 'Carbs', 'Chocolate', 'Bigger appetite'], Digestion: ['Constipation', 'Loose stools'], Training: ['Low energy', 'Poor sleep', 'Dizziness', 'Worried about leaks while training'] };
export const FLOW = [['none', 'None'], ['spotting', 'Spotting'], ['light', 'Light'], ['medium', 'Medium'], ['heavy', 'Heavy']], LEVEL = ['', 'mild', 'moderate', 'severe'];
// builds a history backwards from the last period
function past(last, lens, long = 5) { const l = [{ s: last, e: null }]; lens.forEach((n) => l.unshift({ s: plus(l[0].s, -n) })); l.forEach((p, i) => { p.e = plus(p.s, long - 1 - (i % 3 === 1 ? 1 : 0)); }); return l; }
export function scene(name = 'day9') {
  Object.assign(C, { on: true, asked: false, profile: 'regular', vis: 'summary', alert: true, health: true, typical: 28, long: 5, late: false, logs: {}, wiped: false, sex: 'Female', typed: [], again: false, android: false, closed: '', unseen: false });
  const H = [28, 29, 27, 28, 28, 28, 29, 28, 27];
  if (name === 'setup') Object.assign(C, { on: false, periods: [] });
  if (name === 'day9') C.periods = past('2026-12-09', H);
  if (name === 'period') { C.periods = past('2026-12-16', H); C.periods.at(-1).e = null; }
  if (name === 'late') C.periods = past('2026-11-12', H);
  if (name === 'premenstrual') C.periods = past('2026-11-21', H);
  if (name === 'between') C.periods = past('2026-11-24', [31, 26, 30, 25, 28]);
  if (name === 'both') C.periods = past('2026-11-30', H);
  if (name === 'hormonal') { C.periods = past('2026-11-28', [28, 28, 28, 28], 3); C.profile = 'hormonal'; }
  if (name === 'peri') { C.periods = past('2026-10-30', [33, 52, 24, 41]); C.profile = 'peri'; }
  if (name === 'first') C.periods = [];
  if (name === 'few') C.periods = past('2026-12-02', [29]);
  if (name === 'autoend') { C.periods = past('2026-12-11', H); C.periods.at(-1).e = null; }
  if (name === 'irregular') { C.periods = past('2026-11-14', [61, 44, 73]); C.profile = 'irregular'; }
  if (C.periods.length) { const p = C.periods.at(-1).s, q = C.periods.at(-2).s, L = (d, o) => { if (d <= NOW) C.logs[d] = o; }; L(p, { flow: 'medium', sym: { Cramps: 2, 'Low energy': 1 }, energy: 2, sleep: 3 }); L(plus(p, 1), { flow: 'heavy', sym: { Cramps: 2, Fatigue: 1 }, energy: 2, sleep: 2 }); L(plus(p, 2), { flow: 'medium', sym: {} }); L(plus(p, 3), { flow: 'light', sym: {} }); L(plus(p, 7), { flow: 'none', sym: { Happy: 1 }, energy: 4, sleep: 4 }); L(plus(p, -2), { flow: 'none', sym: { Bloating: 2, Sweet: 1 }, energy: 3, sleep: 3 }); L(plus(p, -4), { flow: 'none', sym: { Bloating: 1, Irritable: 1 } }); if (name === 'peri') L(plus(NOW, -1), { flow: 'none', sym: { 'Hot flushes': 2, 'Night sweats': 1 }, energy: 2, sleep: 2 }); L(q, { flow: 'heavy', sym: { Cramps: 3 } }); L(plus(q, 1), { flow: 'medium', sym: { Cramps: 2 } }); }
  settle();
}
// a period without a last day ends by itself: two days without flow, and the last day with flow was the last one
export function settle() { const p = C.periods.at(-1); if (!p || p.e) return; const l = Object.keys(C.logs).filter((d) => d >= p.s && d <= NOW && ['spotting', 'light', 'medium', 'heavy'].includes(C.logs[d].flow)).sort().at(-1) || p.s; if (gap(l, NOW) > 2) { p.e = l; C.closed = l; } }
export const lens = () => C.periods.slice(1).map((p, i) => gap(C.periods[i].s, p.s)), good = () => lens().filter((n) => n >= 15 && n <= 90).slice(-6);
export const meanLong = () => { const l = C.periods.filter((p) => p.e).map((p) => gap(p.s, p.e) + 1); return l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : C.long; };
export const mean = () => { const l = good(); return l.length < 2 ? C.typical : Math.round(l.reduce((a, b) => a + b, 0) / l.length); };
export const sure = () => { if (C.profile !== 'regular') return 'none'; const l = good(); if (l.length < 2) return 'low'; const v = Math.max(...l) - Math.min(...l); return v <= 4 ? 'high' : v <= 8 ? 'medium' : 'low'; };
export const backed = () => ['high', 'medium'].includes(sure()), last = () => C.periods.at(-1), next = () => (last() ? plus(last().s, mean()) : null);
export const dayNo = (d = NOW) => { const p = [...C.periods].reverse().find((x) => x.s <= d); return p ? gap(p.s, d) + 1 : 0; };
export const bleeding = (d) => C.periods.some((p) => p.s <= d && d <= (p.e || (p === last() ? NOW : p.s)));
// predicted days are never kept as periods
// when the app is less sure, the days it expects are the same days it names: three before to three after
export const guessed = (d) => backed() && d > NOW && (sure() === 'medium' ? d >= plus(next(), -3) && d <= plus(next(), 3) : d >= next() && d < plus(next(), C.long));
export function phase(d = NOW) {
  if (bleeding(d)) return 'menstrual'; if (!backed()) return 'unknown'; const i = C.periods.findLastIndex((p) => p.s <= d); if (i < 0) return 'unknown';
  const end = C.periods[i + 1]?.s || next(), o = plus(end, -14); if (d >= end) return guessed(d) ? 'menstrual' : 'unknown'; return d < plus(o, -3) ? 'follicular' : d <= plus(o, 1) ? 'ovulation' : d >= plus(end, -5) ? 'late' : 'luteal';
}
export const overdue = () => shows() && C.profile === 'regular' && backed() && NOW >= plus(next(), 7) && !C.late;
export const coming = () => { const s = sure(), n = next(); if (!last()) return 'Log your period to get started'; if (C.profile === 'none' || s === 'none') return ''; if (s === 'low') return 'Not enough data yet to predict'; const k = gap(NOW, n); if (k < -6) return 'Later than usual'; if (s === 'medium') return `Period could start between ${short(plus(n, -3))} and ${short(plus(n, 3))}`; return k <= 0 ? 'Period could start any day' : k === 1 ? 'Period likely tomorrow' : `Period likely in ${k} days`; };
export const title = (d = NOW) => { const n = dayNo(d), p = phase(d); return !n ? 'No period logged yet' : p === 'unknown' ? `Day ${n} since last bleed` : `Day ${n}, ${PHASE[p][0].toLowerCase()}`; };
export const guess = (d = NOW) => (['menstrual', 'unknown'].includes(phase(d)) ? '' : ', estimated'), titled = (d = NOW) => title(d) + guess(d);
// what the bell says: it comes two days before, once a cycle, and stays until she logs her period or the days it named are over. When the app is less sure it names the days
export const alertAge = () => (sure() === 'medium' ? 2 - gap(NOW, plus(next(), -3)) : 2 - gap(NOW, next())), alertText = () => { const s = sure(), n = next(); if (!C.alert || !n || !backed() || alertAge() < 0 || NOW > plus(n, s === 'high' ? C.long - 1 : 3)) return ''; return s === 'high' ? 'Your period may start in about 2 days' : `Your period could start around ${short(plus(n, -3))} to ${short(plus(n, 3))}`; };
// what she logged stays when tracking is off, also without a period
export const kept = () => C.periods.length > 0 || Object.keys(C.logs).length > 0;
// flow on a day outside a period starts one there, also on an old day; right after a period it makes that one longer; close to another one it is only kept as flow
export function flowOn(d, flow) {
  if (!['light', 'medium', 'heavy'].includes(flow) || bleeding(d) || d > NOW) return '';
  // a period that ended by itself counts one day longer: it closes after two days without flow
  const by = C.periods.find((p) => p.e && gap(p.e, d) > 0 && gap(p.e, d) <= (p.e === C.closed ? 3 : 2)), then = C.periods.find((p) => gap(d, p.s) > 0 && gap(d, p.s) <= 2), near = C.periods.find((p) => Math.abs(gap(p.s, d)) <= 10);
  if (by) { by.e = d; if (C.closed) C.closed = ''; return 'longer'; } if (then) { then.s = d; return 'longer'; } if (near) return near.s;
  const l = last(); if (l && !l.e && d > l.s) l.e = plus(l.s, C.long - 1); C.periods.push({ s: d, e: d === NOW ? null : d }); C.periods.sort((a, b) => (a.s < b.s ? -1 : 1)); return 'new';
}
export const symptoms = (d, min = 1) => Object.entries(C.logs[d]?.sym || {}).filter(([, n]) => n >= min).sort((a, b) => b[1] - a[1]).map(([t, n]) => `${t.toLowerCase()} (${LEVEL[n]})`);
// a client whose sex is Male or not filled in sees nothing about cycles anywhere
export const woman = () => C.sex === 'Female', shows = () => woman() && C.on && C.profile !== 'none';
scene(); settle(); RESET.push(() => { scene(); settle(); });
