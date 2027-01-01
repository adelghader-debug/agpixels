// The food of the days before this week: made up for the sample, the last week is the real log. Every screen that looks back reads it here.
import { L, eaten, goal, dotOf, logged, wkOf, TODAY, BACK } from './log.js';
const OLD = [1790, 1860, 2140, 1745, 1810, 0, 1905, 1780, 1830, 1660, 1795, 2210, 1840, 1770, 1815, 0, 1880, 1750, 1960, 1800, 1825, 1690, 1850];
const at = (i, m) => ((i % m) + m) % m;
export function FOODDAY(n) {
  const G = goal(n); if (n >= TODAY - BACK) { const e = eaten(n), r = (k) => Math.round(e[k]); return { n, k: r('kcal'), kcal: r('kcal'), p: r('p'), c: r('c'), f: r('f'), goal: G, dot: dotOf(n), done: logged(n), out: L.excused[n] }; }
  const i = at(n + 13, OLD.length), k = OLD[i], p = k ? 122 + (i * 17) % 34 : 0, f = k ? Math.round(k * 0.31 / 9) : 0, c = k ? Math.round((k - 4 * p - 9 * f) / 4) : 0, on = k && Math.abs(k - G.kcal) <= 100 && p >= G.p - 10;
  return { n, k, kcal: k, p, c, f, goal: G, dot: !k ? 'nn' : on ? 'nf' : 'nh', done: k > 0 && i !== 9, meals: k ? 3 + (i % 2) : 0 };
}
export const FOODDAYS = (n) => Array.from({ length: n }, (_, i) => { const x = FOODDAY(TODAY - n + i); return { ...x, d: 'MTWTFSS'[wkOf(TODAY - n + i)] }; });
