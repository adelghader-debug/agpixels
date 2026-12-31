// The food log: the one record every other screen reads. The plan only suggests.
import { GOAL, MEALS, PLAN, EITHER, SLOTNAMES } from './data.js';
import { food, worth, said } from './foods.js';
import { RESET } from './core.js';
export const TODAY = 17, FIBRE = 28, NOWDAY = 3;
export const L = { day: TODAY, mode: 'hybrid', plan: 'full', either: {}, log: {}, done: new Set(), mine: [], fav: new Set(), recent: [], fibre: true };
let id = 0;
export const wkOf = (n) => (n - 14 + 70) % 7;                              // December 14, 2026 is a Monday
export const planFor = (n) => PLANS[wkOf(n)];
export let PLANS = [];
// plan: 'full', 'targets' (no meals laid out yet) or 'none' (her coach has not started). Without meals nothing can be suggested
export const mode = () => (L.plan === 'full' ? L.mode : 'flex');
// the meals to choose from on a weekday; most days it is just one
export const optsOf = (w, s) => L.either[`${w}-${s}`] || [PLANS[w][s]], optsFor = (n, s) => optsOf(wkOf(n), s);
export const onPlan = (n, k) => mode() !== 'flex' && SLOTNAMES.some((_, s) => optsFor(n, s).includes(k));
export const setMeal = (n, s, o, k) => { const e = L.either[`${wkOf(n)}-${s}`]; if (e) e[o] = k; if (!o) PLANS[wkOf(n)][s] = k; };
// logs a planned meal. Where there is a choice, the other one comes off. Gives back how to undo it
export function put(slot, e, day, opts = optsFor(day, slot)) { const other = e.on && opts.includes(e.meal) && slotLog(slot, day).find((x) => x.on && x.meal !== e.meal && opts.includes(x.meal)), was = other && drop(other.id, day); add([e], day); return { other: !!was, back: () => { drop(e.id, day); if (was) dayLog(day).splice(was[1], 0, was[0]); } }; }
export const SLOTOF = (name) => SLOTNAMES.indexOf(name);
export const ofFood = (slot, f, s, n, oil = 'none', o = {}) => { const x = food(f); return { id: ++id, slot, food: f, s, n, oil, name: x.name, at: said(x, s, n, oil), ...worth(x, s, n, oil), ...o }; };
export const ofMeal = (slot, meal, n = 1, o = {}) => { const m = MEALS[meal]; return { id: ++id, slot, meal, n, name: m.name, at: n === 1 ? '1 serving' : `${n % 1 ? n.toFixed(1) : n} servings`, kcal: Math.round(m.kcal * n), p: Math.round(m.p * n), c: Math.round(m.c * n), f: Math.round(m.f * n), fib: +((m.fib ?? 5) * n).toFixed(1), on: true, ...o }; };
export const ofMine = (slot, i, n = 1, o = {}) => { const m = L.mine[i], t = perServing(m); return { id: ++id, slot, mine: i, n, name: m.name, at: n === 1 ? '1 serving' : `${n % 1 ? n.toFixed(1) : n} servings`, kcal: Math.round(t.kcal * n), p: Math.round(t.p * n), c: Math.round(t.c * n), f: Math.round(t.f * n), fib: +(t.fib * n).toFixed(1), ...o }; };
export const ofQuick = (slot, name, kcal, p = 0, c = 0, f = 0) => ({ id: ++id, slot, quick: true, name, at: 'Quick add', kcal, p, c, f, fib: 0 });
export const total = (l) => l.reduce((a, x) => { ['kcal', 'p', 'c', 'f', 'fib'].forEach((k) => { a[k] += x[k] || 0; }); return a; }, { kcal: 0, p: 0, c: 0, f: 0, fib: 0 });
export const perServing = (m) => { const t = total(m.items); ['kcal', 'p', 'c', 'f'].forEach((k) => { t[k] = Math.round(t[k] / m.makes); }); t.fib = +(t.fib / m.makes).toFixed(1); return t; };
export const dayLog = (n = L.day) => (L.log[n] ??= []), eaten = (n = TODAY) => total(dayLog(n)), slotLog = (s, n = L.day) => dayLog(n).filter((x) => x.slot === s);
export const logged = (n) => L.done.has(n) || new Set(dayLog(n).map((x) => x.slot)).size >= 3;
export const hits = (t) => ({ kcal: Math.abs(t.kcal - GOAL.kcal) <= 100, p: t.p >= GOAL.p - 10, c: Math.abs(t.c - GOAL.c) <= 10, f: Math.abs(t.f - GOAL.f) <= 5 });
export const dotOf = (n) => { if (!dayLog(n).length) return 'nn'; const h = hits(eaten(n)); return h.kcal && h.p ? 'nf' : 'nh'; };
export const nextMeal = () => { if (mode() === 'flex') return -1; return planFor(TODAY).findIndex((m, s) => !slotLog(s, TODAY).length); };
export const add = (list, n = L.day) => { dayLog(n).push(...list); list.forEach((x) => { const k = x.food || (x.meal ? `m:${x.meal}` : x.mine !== undefined ? `my:${x.mine}` : ''); if (k) L.recent = [k, ...L.recent.filter((r) => r !== k)]; }); };
export const drop = (i, n = L.day) => { const l = dayLog(n), at = l.findIndex((x) => x.id === i); return at < 0 ? null : [l.splice(at, 1)[0], at]; };
export const get = (i, n = L.day) => dayLog(n).find((x) => x.id === i);
export function seed() {
  id = 0; PLANS = structuredClone(PLAN); Object.assign(L, { day: TODAY, mode: 'hybrid', plan: 'full', either: structuredClone(EITHER), log: {}, done: new Set([10, 11, 12, 14, 15, 16]), fav: new Set(['chai', 'roti', 'yogurt', 'm:crepes']), recent: ['chai', 'roti', 'moong', 'yogurt', 'my:0', 'almonds', 'bhindi', 'm:smoothie', 'curry'] });
  const I = (f, s, n, oil) => ofFood(0, f, s, n, oil);
  L.mine = [{ name: "Mom's rajma", type: 'Dinner', makes: 4, times: 6, note: 'Soak the beans overnight.', items: [I('rajma', 0, 4), I('rice', 0, 4), I('raita', 0, 2)] }, { name: 'Usual weekday breakfast', type: 'Breakfast', makes: 1, times: 11, items: [I('egg', 0, 2), I('roti', 1, 1), I('chai', 0, 1)] }];
  const whole = (n, extra = [], skip = []) => { L.log[n] = [...planFor(n).map((m, s) => (skip.includes(s) ? null : ofMeal(s, m))).filter(Boolean), ...extra]; };
  whole(10, [ofFood(0, 'chai', 0, 1)]); whole(11, [ofFood(0, 'chai', 0, 1)]); whole(12, [ofFood(3, 'gulab', 0, 2), ofFood(2, 'samosa', 0, 1)]); L.log[13] = []; whole(14, [ofFood(0, 'chai', 0, 1)]);
  whole(15, [ofFood(2, 'chai', 0, 1)]); L.log[16] = [ofMeal(0, 'acai'), ofMeal(1, 'stirfry'), ofFood(2, 'yogurt', 0, 1), ofFood(2, 'chai', 0, 1), ofFood(3, 'roti', 1, 2), ofFood(3, 'curry', 0, 1.5, 'none', { talk: [['Maya', 'Family dinner at my mom\'s, not sure of the portion.', 'Yesterday, 8:10 PM'], ['Taylor', 'Great plate. Next time try 1 katori of curry.', '1 hour ago']] }), ofFood(3, 'moong', 0, 1), ofFood(3, 'raita', 0, 0.5)];
  L.log[TODAY] = [ofMeal(0, 'crepes'), ofFood(0, 'chai', 0, 1)];
}
seed(); RESET.push(seed);
