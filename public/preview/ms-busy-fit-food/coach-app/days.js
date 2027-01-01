// What each client did on each day. Made from the date, so the same day always looks the same wherever it is shown.
import { CLIENTS, by } from './roster.js';
import { MEALS, LISTS } from './data.js';
import { NOW, plus, dat, gap, WD, MON } from './cal.js';
import { RESET } from './core.js';
const seed = (t) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
export const GOALS = { kcal: 1825, p: 140, c: 170, f: 65, steps: 8000, water: 3 };
const MENU = [['acai', 'steak', 'smoothie', 'stirfry'], ['crepes', 'poke', 'smoothie', 'salmon'], ['acai', 'stirfry', 'smoothie', 'chicken'], ['crepes', 'poke', 'smoothie', 'chicken'], ['acai', 'steak', 'smoothie', 'salmon'], ['crepes', 'salmon', 'smoothie', 'stirfry'], ['acai', 'poke', 'smoothie', 'steak']];
export const SLOT = ['Breakfast', 'Lunch', 'Snack', 'Dinner'], TIMES = ['8:10 AM', '12:41 PM', '3:55 PM', '7:20 PM'], menu = (d) => MENU[(dat(d).getDay() + 6) % 7];
const PLANW = [['upper', 'Upper Body Sculpt', 45], ['walk', 'Incline Walk', 30], null, ['lower', 'Lower Body Strength', 50], ['full', 'Full Body Power', 40], ['walk', 'Incline Walk', 30], null];
const cache = {}; RESET.push(() => { for (const k in cache) delete cache[k]; });
export function dayOf(name, d) {
  const c = by(name), key = `${c.n}${d}`; if (cache[key]) return cache[key]; const s = seed(key), today = d === NOW, low = c.d7k === 'r' || c.d7k === 'n', w = PLANW[(dat(d).getDay() + 6) % 7], noplan = c.st === 'Lead' || c.n.startsWith('Leila'), nophone = c.n.startsWith('Grace') || c.n.startsWith('Imani');
  const ate = noplan ? 0 : c.n.startsWith('Sofia') && gap(d, NOW) < 5 ? 0 : today ? [1, 0, 1, 1][seed(c.n) % 4] : low ? s % 3 : s % 9 === 0 ? 2 : s % 5 === 0 ? 3 : 4, ids = menu(d), swap = s % 6 === 1 && ate > 2, extra = s % 7 === 3 && ate > 2;
  const meals = noplan ? [] : ids.map((m, i) => ({ slot: SLOT[i], id: swap && i === 3 ? 'poke' : m, was: swap && i === 3 ? m : '', done: i < ate, at: i < ate ? TIMES[i] : '' })); if (extra) meals.push({ slot: 'Snack', id: 'smoothie', done: true, extra: true, day: 'Day 2 of 7', at: '9:05 PM' });
  const sum = (k) => meals.filter((m) => m.done).reduce((a, m) => a + MEALS[m.id][k], 0), got = { kcal: sum('kcal'), p: sum('p'), c: sum('c'), f: sum('f') }, r = got.kcal / GOALS.kcal, nut = noplan ? 'n' : today ? 'p' : r >= 0.9 && r <= 1.1 && got.p >= 126 ? 'g' : r >= 0.8 && r <= 1.2 ? 'a' : 'r';
  const st = c.st !== 'Active' && c.st !== 'Trial' ? 'rest' : !w ? 'rest' : today ? (['Priya Raman', 'Hana Suzuki', 'Grace Lindholm'].includes(c.n) ? 'done' : 'planned') : low ? (s % 3 ? 'missed' : 'done') : s % 11 === 0 ? 'missed' : s % 13 === 0 ? 'skipped' : 'done', best = st === 'done' && s % 4 === 1 && w[0] !== 'walk';
  const n = nophone ? null : today ? 1400 + s % 2600 : 5200 + (s * 7) % 5600, dn = gap(d, NOW);
  return (cache[key] = { d, c, today, nut, meals, got, eaten: meals.filter((m) => m.done && !m.extra).length, planned: noplan ? 0 : 4, extra: extra ? 1 : 0, sup: noplan ? null : [s % 3, 2], water: c.n.startsWith('Imani') ? null : today ? 1.25 : 2 + (s % 5) / 4,
    wo: { st, name: w?.[1] || '', list: w?.[0] === 'walk' ? '' : w?.[0], walk: w?.[0] === 'walk', plan: w?.[2] || 0, min: w ? w[2] + s % 9 - 3 : 0, at: today ? '7:12 AM' : '6:48 AM', lbs: 7400 + s % 4100, best: best ? { ex: LISTS[w[0]][0].name, up: 5 } : null, note: st === 'done' && s % 3 === 0 ? ['Felt strong. Last set was slow but clean.', 'Kids woke up early, so I rested less.', 'Went lighter on the last round.', 'Best one in weeks!'][(s >> 3) % 4] : '' },
    steps: n, goal: GOALS.steps, stK: n === null ? 'n' : today ? 'p' : n >= 8000 ? 'g' : n >= 6000 ? 'a' : 'r', kcalA: n ? 180 + Math.round(n / 40) : 0, sleep: n ? 380 + s % 110 : null,
    pain: (c.n.startsWith('Grace') && dn === 1) || (c.n.startsWith('Dana') && dn === 3) ? { side: 'Right', part: c.n.startsWith('Grace') ? 'shoulder' : 'knee', n: 6, note: 'Hurts when I reach overhead.' } : null, ach: s % 17 === 2 ? 'Committed (25 workouts)' : '' });
}
export const woK = (x) => ({ done: 'g', missed: 'r', skipped: 'r', planned: 'p', rest: 'n' }[x.wo.st]);
export const span = (n, end = NOW) => Array.from({ length: n }, (_, i) => plus(end, i - n + 1));
export const sd = (s) => { const d = dat(s); return `${WD[d.getDay()].slice(0, 3)}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}`; }, rel = (s) => { const n = gap(s, NOW); return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : `${n} days ago`; };
export const lbs = (n) => `${Math.round(n).toLocaleString('en-US')} lbs`, num = (n) => Math.round(n).toLocaleString('en-US'), hm = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;
// who was checked in on which day, by whom
export const SEEN = {}; RESET.push(() => { for (const k in SEEN) delete SEEN[k]; CLIENTS.forEach((c) => { if (c.done) SEEN[`${c.n}|${NOW}`] = `${c.done === 'Taylor' ? 'You' : c.done} · 8:20 AM`; [1, 2].forEach((n) => { if (seed(c.n) % 3) SEEN[`${c.n}|${plus(NOW, -n)}`] = 'You · 9:05 AM'; }); }); });
export const seen = (n, d = NOW) => SEEN[`${by(n).n}|${d}`], check = (n, d, on) => { const k = `${by(n).n}|${d}`; if (on) SEEN[k] = 'You · 9:41 AM'; else delete SEEN[k]; };
