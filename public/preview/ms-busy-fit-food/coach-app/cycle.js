// What a client's cycle looks like to her coach: only what her own setting allows, and read only.
import { NOW, plus, gap, short } from './cal.js';
import { icon } from './core.js';
import { fold, ico } from './kit.js';
import { by } from './roster.js';
const past = (last, lens) => { const l = [last]; lens.forEach((n) => l.push(plus(l.at(-1), -n))); return l; };
const HER = { Maya: { p: past('2026-12-16', [28, 28, 29, 28, 27]), kind: 'Regular cycle' }, Priya: { p: past('2026-11-22', [28, 28, 29, 28]), kind: 'Regular cycle' }, Dana: { p: past('2026-12-09', [27, 29, 28]), kind: 'Regular cycle' }, Hana: { p: past('2026-12-03', [30, 29, 30]), kind: 'Regular cycle' }, Sofia: { p: past('2026-11-14', [61, 44, 73]), kind: 'Irregular cycle', odd: true } };
export const PH = { per: 'Period', fol: 'Follicular', ovu: 'Ovulation window', lut: 'Luteal', late: 'Late luteal', none: '' };
export const lens = (h) => h.p.slice(0, -1).map((s, i) => gap(h.p[i + 1], s)), avg = (h) => Math.round(lens(h).reduce((a, b) => a + b, 0) / (h.p.length - 1));
const phase = (h, n) => { if (n <= 5) return 'per'; if (h.odd) return 'none'; const l = avg(h), o = l - 13; return n < o - 3 ? 'fol' : n <= o + 1 ? 'ovu' : n > l - 5 ? 'late' : 'lut'; };
// what she wrote down on a day: symptom and how strong (1 mild, 2 moderate, 3 severe)
const LOG = { per: [{ flow: 'Medium', s: [['Cramps', 2], ['Low energy', 1]], e: 2, z: 3 }, { flow: 'Heavy', s: [['Cramps', 2], ['Back pain', 1]], e: 2, z: 2 }, { flow: 'Medium', s: [['Fatigue', 1]], e: 3, z: 3 }, { flow: 'Light', s: [], e: 3, z: 4 }, { flow: 'Spotting', s: [], e: 4, z: 4 }], late: [{ flow: 'None', s: [['Bloating', 2], ['Sweet cravings', 1]], e: 3, z: 2, mood: 'Irritable', note: 'Slept badly again.' }], fol: [{ flow: 'None', s: [], e: 4, z: 4, mood: 'Happy' }], ovu: [{ flow: 'None', s: [], e: 5, z: 4 }], lut: [{ flow: 'None', s: [['Bloating', 1]], e: 3, z: 3 }], none: [{ flow: 'None', s: [], e: 3, z: 3 }] };
const HOW = ['', 'mild', 'moderate', 'severe'];
export function cycleOf(c, d = NOW) {
  const h = HER[c.n.split(' ')[0]]; if (!h || c.sex !== 'Female' || !c.cy || c.cy === 'off') return null; const s = h.p.find((x) => x <= d); if (!s) return null;
  const n = gap(s, d) + 1, ph = phase(h, n), l = LOG[ph][ph === 'per' ? n - 1 : 0], full = c.cy === 'full', sym = l.s.filter(([, k]) => full || k > 1).map(([t, k]) => `${t.toLowerCase()} ${HOW[k]}`), est = ph !== 'per' && ph !== 'none';
  const name = ph === 'none' ? `Day ${n} since last bleed` : `Day ${n} · ${PH[ph]}${est ? ' (est.)' : ''}`, w = d === NOW ? 'today' : d === plus(NOW, -1) ? 'yesterday' : `on ${short(d)}`;
  return { h, n, ph, est, name, full, flow: full && l.flow !== 'None' ? l.flow : '', sym, e: l.e, z: l.z, mood: full ? l.mood : '', note: full ? l.note : '', line: `${ph === 'none' ? `Day ${n} since last bleed` : `Day ${n}`} ${w}${ph === 'per' && n > 5 ? '' : ph === 'none' ? '' : `, ${PH[ph].toLowerCase()}`}${sym.length ? `, ${sym.join(', ')}` : ''}${ph === 'per' && c.n.startsWith('Maya') ? ', swapped 2 exercises (period symptoms)' : ''}.` };
}
export const chip = (c) => { const y = cycleOf(c); return y ? `<span class="cychip2">${icon('drop')}${y.name}</span>` : ''; };
export const cycRow = (c, days) => { const l = days.map((d) => [d, cycleOf(c, d)]).filter((x) => x[1]); return l.length ? `<section class="panel cycp"><p class="cych">${icon('drop')}Cycle<small>She shares ${c.cy === 'full' ? 'everything' : 'a summary'}</small></p>${l.map(([d, y]) => `<div class="cycd"><b>${d === NOW ? 'Today' : d === plus(NOW, -1) ? 'Yesterday' : short(d)}</b><p><span>${y.name}${y.flow ? `, ${y.flow.toLowerCase()} flow` : ''}</span><small>${[y.sym.length ? y.sym.join(', ') : 'No symptoms to show', `energy ${y.e} of 5`, `sleep ${y.z} of 5`, y.mood ? `mood ${y.mood.toLowerCase()}` : '', y.note ? `“${y.note}”` : ''].filter(Boolean).join(' · ')}</small></p></div>`).join('')}</section>` : ''; };
const TOP = { per: ['Cramps', 'Fatigue', 'Back pain'], fol: ['None noted'], ovu: ['None noted'], lut: ['Bloating'], late: ['Bloating', 'Sweet cravings', 'Poor sleep'] };
// the fold on the client's page: nothing at all when she shares nothing
export function cycleFold(c) {
  const y = cycleOf(c); if (!y) return ''; const h = y.h, l = lens(h).slice(0, 3), full = y.full;
  return fold('cycle', 'Cycle', () => `<dl class="micro one1"><div><dt>Now</dt><dd>${y.name}</dd></div><div><dt>Kind of cycle</dt><dd>${h.kind}</dd></div><div><dt>Average length</dt><dd>${avg(h)} days</dd></div><div><dt>She shares</dt><dd>${full ? 'Everything' : 'A summary'}</dd></div></dl><h3>Last 3 cycles</h3><div class="cyst">${l.map((n, i) => `<div><span class="cybar" style="--w:${Math.min(1, n / Math.max(...l))}"><i style="width:${Math.round(5 / n * 100)}%"></i></span><b>${n} days</b>${full ? `<small>${short(h.p[i + 1])} to ${short(plus(h.p[i], -1))}</small>` : ''}</div>`).join('')}</div>${h.odd ? '<p class="mut tiny">Her cycle varies a lot, so no phase is estimated.</p>' : `<h3>Top symptoms by phase</h3><dl class="micro one1">${Object.entries(TOP).map(([k, v]) => `<div><dt>${PH[k]}</dt><dd>${(full ? v : v.slice(0, 1)).join(', ')}</dd></div>`).join('')}</dl>`}<p class="mut tiny">Phases marked (est.) are estimates. You can only read this. ${full ? '' : 'Symptoms show from moderate and up.'}</p>`, { sum: y.name });
}
// a card she sends from her cycle page into the chat, cut to what she shares
export const cycleCard = (n) => { const y = cycleOf(by(n)); return y ? `<span class="cardy">${icon('drop')}<span><b>${y.name}</b>${y.flow ? `<small>${y.flow} flow</small>` : ''}${y.sym.map((s) => `<small>${s[0].toUpperCase()}${s.slice(1)}</small>`).join('')}<small>Energy ${y.e} of 5, sleep ${y.z} of 5</small></span></span>` : ''; };
export { ico };
