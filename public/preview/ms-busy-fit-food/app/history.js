// The last 7 or 30 days of food for Progress. The last week is the real log of the sample, the days before are made up.
import { L, eaten, wkOf, TODAY } from './log.js';
const OLD = [1790, 1860, 2140, 1745, 1810, 0, 1905, 1780, 1830, 1660, 1795, 2210, 1840, 1770, 1815, 0, 1880, 1750, 1960, 1800, 1825, 1690, 1850];
export const FOODDAYS = (n) => { const l = OLD.map((k, i) => ({ k, p: k ? 118 + (i * 17) % 34 : 0, d: '' })); for (let d = TODAY - 7; d < TODAY; d++) { const e = eaten(d); l.push({ k: Math.round(e.kcal), p: Math.round(e.p), d: 'MTWTFSS'[wkOf(d)] }); } return l.slice(-n); };
