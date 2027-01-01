// The food log: the one record every other screen reads. The plan only suggests.
import { MEALS, PLAN, PLAN10, ONEDAY, SLOTNAMES, TARGET } from './data.js';
import { food, worth, said, half, UNIT, OWN } from './foods.js';
import { RESET } from './core.js';
export const TODAY = 17, FIBRE = 28, BACK = 7, AHEAD = 14;
// plan: 'full', 'targets' (no meals laid out yet), 'none' (her coach has not started) or 'ended'
export const L = { day: TODAY, mode: 'hybrid', plan: 'full', log: {}, done: new Set(), mine: [], fav: new Set(), recent: [], fibre: true };
let id = 0;
/* dates: days count on from December 1, 2026. December 14 is a Monday */
export const DN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const wkOf = (n) => ((n - 14) % 7 + 7) % 7, date = (n) => new Date(2026, 11, n), iso = (n) => { const d = date(n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, num = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round((new Date(y, m - 1, d) - new Date(2026, 11, 1)) / 864e5) + 1; };
export const short = (n) => date(n).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), long = (n) => date(n).toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

/* the plan */
let P = null; export const SKIP = {};
const read = (raw) => ({ ...raw, days: raw.days.map((d) => d.map(meal)) }), meal = ([name, ...g]) => ({ name, groups: g.map((x) => x.split('|').map((c) => { const [k, n = 1] = c.split('*'); return { k, n: +n }; })) });
export const plan = () => P, setPlan = (raw) => { P = read(raw); };
export const planIdx = (n) => ((L.plan === 'full' || (L.plan === 'ended' && n <= L.endon)) && P && n >= P.start && n <= P.end ? (n - P.start) % P.days.length : -1);
// the meals of a date, with what the coach changed for that one date
export function slotsOn(n) {
  const i = planIdx(n); if (i < 0) return []; const o = SKIP[n]; if (!o) return P.days[i]; if (o.made) return o.made;
  const l = P.days[i].filter((s) => !o.drop?.includes(s.name)).map((s) => (o.off?.includes(s.name) ? { ...s, groups: [], off: true } : s)); (o.more || []).forEach(([at, ...m]) => l.splice(at - 1, 0, meal(m))); return (o.made = l);
}
// without meals nothing can be suggested
export const mode = (n = L.day) => (planIdx(n) < 0 ? 'flex' : L.mode);
// the names of the meals on a date. What was logged under a name that is no longer in the plan stays
export const slotNames = (n = L.day) => { const l = mode(n) === 'flex' && planIdx(n) < 0 ? [...SLOTNAMES] : slotsOn(n).map((s) => s.name); dayLog(n).forEach((x) => { if (!l.includes(x.slot)) l.push(x.slot); }); return l; };
// a planned meal is named by its place: meal, dish, choice ("3.0.1")
export const at = (ref, n = L.day) => { const [s, g = 0, o = 0] = `${ref}`.split('.').map(Number), sl = slotsOn(n)[s], gr = sl?.groups[g] || []; return { ref: `${s}.${g}.${o}`, s, g, o, slot: sl?.name, group: gr, many: gr.length > 1, c: gr[o] }; };
export const refs = (n = L.day) => slotsOn(n).flatMap((s, i) => s.groups.flatMap((g, j) => g.map((c, o) => at(`${i}.${j}.${o}`, n))));
export const onPlan = (n, k) => mode(n) !== 'flex' && refs(n).some((r) => r.c.k === k);
// a meal the coach put there: no label "Swapped by you"
export const coachMeal = (n, ref, k) => { setMeal(n, ref, k); delete at(ref, n).c.was; };
export const setMeal = (n, ref, k) => { if (!SKIP[n]?.made) SKIP[n] = { ...SKIP[n], made: structuredClone(slotsOn(n)) }; const { c } = at(ref, n); if (!c.was) c.was = { k: c.k, n: c.n }; if (k === c.was.k) { c.k = k; c.n = c.was.n; delete c.was; } else { c.k = k; c.n = 1; } };
export const planned = (n) => slotsOn(n).flatMap((s) => s.groups).reduce((a, [c]) => { const m = info(c.k); ['kcal', 'p', 'c', 'f'].forEach((k) => { a[k] += Math.round((m[k] || 0) * c.n); }); a.n += 1; return a; }, { kcal: 0, p: 0, c: 0, f: 0, n: 0 });
export const ticked = (n) => slotsOn(n).flatMap((s) => s.groups.map((g) => dayLog(n).some((x) => x.on && x.slot === s.name && g.some((c) => c.k === x.meal)))).filter(Boolean).length;
// a meal of the plan, of the library, or one of her own that her coach put into the plan ("my:0")
export const info = (k) => { if (!`${k}`.startsWith('my:')) return MEALS[k]; const m = L.mine[+k.slice(3)], t = perServing(m); return { name: m.name, type: m.type, fits: [m.type], food: '', meat: '', ...t, g: Math.round(grams(m) / m.makes), min: 0, pic: m.photo, nopic: !m.photo, own: true, ing: m.items.map((x) => [x.name, x.at]), how: m.note ? [m.note] : [] }; };

/* the target of a date: one for that date, else for a training day, else the usual one. A day that is over keeps the target it had */
const four = ([p, c, f]) => ({ p, c, f, kcal: 4 * p + 4 * c + 9 * f });
export const trains = (n) => (L.trains ? L.trains(n) : [0, 3, 4].includes(wkOf(n)));
export function goal(n = TODAY) { if (L.nogoal) { const t = planned(n); return { kcal: t.kcal, p: t.p, c: t.c, f: t.f }; } const o = L.over[n] || L.wkday?.[wkOf(n)]; return four(o || (n < TARGET.since ? TARGET.old : trains(n) ? TARGET.training : TARGET.base)); }
export const why = (n = TODAY) => (L.plan === 'none' ? 'No target yet' : L.nogoal ? "Your day's plan is the goal" : L.over[n] ? `Adjusted for ${n === TODAY ? 'today' : 'this day'}` : L.wkday?.[wkOf(n)] ? `Your ${DN[wkOf(n)]} target` : n < TARGET.since ? 'Your target at that time' : trains(n) ? 'Training day target' : '');

/* logging */
// logs a planned meal. Where there is a choice, the other one comes off. Gives back how to undo it
export function put(slot, e, day, group = []) { const other = e.on && group.length > 1 && slotLog(slot, day).find((x) => x.on && x.meal !== e.meal && group.some((c) => c.k === x.meal)), was = other && drop(other.id, day); add([e], day); return { other: !!was, back: () => { drop(e.id, day); if (was) dayLog(day).splice(was[1], 0, was[0]); } }; }
const say = (n) => (n === 1 ? '1 serving' : `${half(n)} servings`), times = (t, n) => ({ kcal: Math.round((t.kcal || 0) * n), p: Math.round((t.p || 0) * n), c: Math.round((t.c || 0) * n), f: Math.round((t.f || 0) * n), fib: +((t.fib || 0) * n).toFixed(1) });
export const ofFood = (slot, f, s, n, oil = 'none', o = {}) => { const x = food(f), mix = o.mix || x.mix?.map((m) => m.d || 0); return { id: ++id, slot, food: f, s, n, oil, name: x.name, ...o, mix, at: said(x, s, n, oil, mix), ...worth(x, s, n, oil, mix) }; };
export const ofMeal = (slot, k, n = 1, o = {}) => { const m = info(k); return { id: ++id, slot, meal: k, n, name: m.name, at: o.g ? UNIT.say(o.g) : say(n), ...times(m, n), on: true, ...o }; };
export const ofMine = (slot, i, n = 1, o = {}) => { const m = L.mine[i]; return { id: ++id, slot, mine: i, n, name: m.name, at: o.g ? UNIT.say(o.g) : say(n), ...times(perServing(m), n), ...o }; };
export const ofQuick = (slot, name, kcal, p = 0, c = 0, f = 0) => ({ id: ++id, slot, quick: true, name, at: 'Quick add', kcal, p, c, f, fib: 0 });
export const total = (l) => l.reduce((a, x) => { ['kcal', 'p', 'c', 'f', 'fib'].forEach((k) => { a[k] += x[k] || 0; }); return a; }, { kcal: 0, p: 0, c: 0, f: 0, fib: 0 });
export const perServing = (m) => { const t = total(m.items); ['kcal', 'p', 'c', 'f'].forEach((k) => { t[k] = Math.round(t[k] / m.makes); }); t.fib = +(t.fib / m.makes).toFixed(1); return t; }, grams = (m) => m.items.reduce((a, x) => a + (x.g || 200), 0);
export const dayLog = (n = L.day) => (L.log[n] ??= []), eaten = (n = TODAY) => total(dayLog(n)), slotLog = (s, n = L.day) => dayLog(n).filter((x) => x.slot === s);
export const logged = (n) => L.done.has(n) || new Set(dayLog(n).map((x) => x.slot)).size >= 3;
// every meal of the day has something in it, or the day is finished
export const allMeals = (n = TODAY) => { const s = slotsOn(n).filter((x) => !x.off).map((x) => x.name); return L.done.has(n) || (s.length ? s.every((x) => slotLog(x, n).length) : logged(n)); };
export const hits = (t, n = TODAY) => { const g = goal(n); return { kcal: Math.abs(t.kcal - g.kcal) <= 100, p: t.p >= g.p - 10, c: Math.abs(t.c - g.c) <= 10, f: Math.abs(t.f - g.f) <= 5 }; }, allHit = (n = TODAY) => Object.values(hits(eaten(n), n)).every(Boolean) && dayLog(n).length > 0;
export const reached = (n = TODAY) => L.plan !== 'none' && eaten(n).p >= goal(n).p * 0.95;                                      // protein counts as reached from 95%
export const dotOf = (n) => { if (!dayLog(n).length) return 'nn'; const h = hits(eaten(n), n); return h.kcal && h.p ? 'nf' : 'nh'; };
// days in a row with a logged day. A day her coach excused neither counts nor breaks it
export const streak = () => { let k = L.before; for (let d = TODAY - BACK; d <= TODAY; d++) { if (L.excused[d]) continue; if (logged(d)) k++; else if (d < TODAY) k = 0; } return k; };
export const nextMeal = () => (mode(TODAY) === 'flex' ? -1 : slotsOn(TODAY).findIndex((s) => s.groups.length && !slotLog(s.name, TODAY).length));
// the meal that fits the time of day: breakfast before 10:30, lunch before 3, a snack before 5, then dinner (L.clock is minutes after midnight, 9:41). When that one is already logged, the next one that is not
export const byTime = () => { const t = L.clock, k = t < 630 ? /break|brunch/i : t < 900 ? /lunch/i : t < 1020 ? /snack|workout/i : /dinner/i, l = slotNames(TODAY), i = Math.max(0, l.findIndex((n) => k.test(n))); if (L.night) return l.at(-1); return [...l.slice(i), ...l.slice(0, i)].find((n) => !slotLog(n, TODAY).length) || l.at(-1); };
export const add = (list, n = L.day) => { dayLog(n).push(...list); list.forEach((x) => { if (L.nosignal) x.wait = true; const k = x.food || (x.meal ? (x.meal.startsWith('my:') ? x.meal : `m:${x.meal}`) : x.mine !== undefined ? `my:${x.mine}` : ''); if (k) L.recent = [k, ...L.recent.filter((r) => r !== k)]; }); };
export const drop = (i, n = L.day) => { const l = dayLog(n), at = l.findIndex((x) => x.id === i); return at < 0 ? null : [l.splice(at, 1)[0], at]; };
export const get = (i, n = L.day) => dayLog(n).find((x) => x.id === i), copyOf = (x, o = {}) => ({ ...structuredClone(x), id: ++id + 5000, talk: undefined, wait: undefined, ...o });
export function seed() {
  id = 0; OWN.clear(); UNIT.oz = false; setPlan(PLAN); Object.keys(SKIP).forEach((k) => delete SKIP[k]); Object.assign(SKIP, structuredClone(ONEDAY));
  Object.assign(L, { day: TODAY, mode: 'hybrid', plan: 'full', nogoal: false, over: { ...TARGET.over }, log: {}, before: 6, excused: { 13: 'Travelling' }, fail: false, broken: false, nosignal: false, night: false, clock: 581, next: null, endon: null, shared: 0, done: new Set([10, 11, 12, 14, 15, 16]), fav: new Set(['chai', 'roti', 'yogurt', 'm:crepes']), recent: ['chai', 'roti', 'moong', 'yogurt', 'my:0', 'almonds', 'bhindi', 'm:smoothie', 'curry'] });
  const I = (f, s, n, oil) => ofFood('Dinner', f, s, n, oil), F = (slot, f, s, n, oil, o) => ofFood(slot, f, s, n, oil, o);
  L.mine = [{ name: "Mom's rajma", type: 'Dinner', makes: 4, times: 6, note: 'Soak the beans overnight. Cook them soft before the masala goes in.', items: [I('rajma', 0, 4), I('rice', 0, 4), I('raita', 0, 2)] }, { name: 'Usual weekday breakfast', type: 'Breakfast', makes: 1, times: 11, items: [I('egg', 0, 2), I('roti', 1, 1), I('chai', 0, 1)] }];
  const whole = (n, extra = []) => { L.log[n] = [...slotsOn(n).flatMap((s) => s.groups.map(([c]) => ofMeal(s.name, c.k, c.n))), ...extra]; };
  whole(10, [F('Breakfast', 'chai', 0, 1)]); whole(11, [F('Breakfast', 'chai', 0, 1)]); L.log[11].filter((x) => x.slot === 'Pre-workout').forEach((x) => { x.slot = 'Evening snack'; }); whole(12, [F('Dinner', 'gulab', 0, 2), F('Late lunch', 'samosa', 0, 1)]); L.log[13] = []; whole(14, [F('Breakfast', 'chai', 0, 1)]);
  whole(15, [F('Snack', 'chai', 0, 1)]); L.log[16] = [ofMeal('Breakfast', 'acai'), ofMeal('Lunch', 'stirfry'), F('Snack', 'yogurt', 0, 1), F('Snack', 'chai', 0, 1), F('Dinner', 'roti', 1, 2), F('Dinner', 'curry', 0, 1.5, 'none', { talk: [['Maya', 'Family dinner at my mom\'s, not sure of the portion.', 'Yesterday, 8:10 PM'], ['Taylor', 'Great plate. Next time try 1 katori of curry.', '1 hour ago']] }), F('Dinner', 'moong', 0, 1)];
  L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai', 0, 1)];
}
seed(); RESET.push(seed);
