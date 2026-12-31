// The meals of the plan: recipe, swap, grocery list and meal library. What she really ate is kept in log.js.
import { MEALS, SLOTNAMES, PLAN, EITHER, AISLES, DAYS } from './data.js';
import { $, $$ } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, changed, view, icon, btn, press, pills, seg, slide, head, link, go_, backBar, face, ask, shut, sheet, fmt, count, clamp, buzz, toast, undo, safe } from './core.js';
import { L, optsOf, optsFor, setMeal, put, wkOf, TODAY, ofMeal, add, drop, slotLog } from './log.js';
const LIST = { span: 'week', day: wkOf(TODAY), wk: 0, people: 1, got: new Set(), out: new Set(), open: false, days: new Set() }, LIB = { type: 'All', q: '' };
const reset = () => { [LIST.got, LIST.out, LIST.days].forEach((s) => s.clear()); [0, 1].forEach((w) => Object.entries(EITHER).forEach(([k, l]) => l.forEach((_, o) => { if (o) LIST.out.add(`${w}-${k}-${o}`); }))); Object.assign(LIST, { span: 'week', day: wkOf(TODAY), wk: 0, people: 1, open: false }); LIB.type = 'All'; LIB.q = ''; };
export const thumb = (m, c = '') => `<img class="th ${c}" src="img/f-${m}.webp" alt="">`, macro = (m) => `${m.kcal} cal, ${m.p} g protein`;
const today = () => (S.view === 'nutrition' ? L.day : TODAY), planned = (i, o = 0) => { const w = wkOf(today()); return { at: SLOTNAMES[i], meal: optsOf(w, i)[o], plan: EITHER[`${w}-${i}`]?.[o] || PLAN[w][i], of: optsOf(w, i).length, eaten: slotLog(i, today()).some((x) => x.meal && x.on) }; };
// a planned meal is named by its slot, and by which of the choices: "3" or "3-1"
const spot = (x) => { const [i, o = 0] = `${x}`.split('-').map(Number); return [i, o]; };

/* the tick on a planned meal: one tap logs it, a second tap takes it back */
export function eat(i, day = today(), o = 0) {
  const meal = optsFor(day, i)[o], was = slotLog(i, day).find((x) => x.meal === meal); buzz(18);
  if (was) { drop(was.id, day); changed(); toast(`${MEALS[meal].name} taken off`); return; }
  const r = put(i, ofMeal(i, meal), day); changed(); undo(r.other ? `Changed to ${MEALS[meal].name}` : `${SLOTNAMES[i]} logged`, () => { r.back(); changed(); });
}
ACT.eat = (x) => { const [i, o] = spot(x); shut(); eat(i, today(), o); };
/* her coach gave her a choice: from Today she picks here */
OPEN.choose = (s) => { const l = optsFor(today(), +s); ask(`<h2>Choose your ${SLOTNAMES[+s].toLowerCase()}</h2><p class="mut">Your coach gave you ${l.length} to choose from. One of them counts.</p><div class="lines">${l.map((k, o) => `<div class="row"><button class="hit" data-open="recipe" data-x="${s}-${o}">${thumb(k)}<span class="tx"><b>${MEALS[k].name}</b><small>${macro(MEALS[k])}</small></span></button><button class="btn g s" data-act="eat" data-x="${s}-${o}" aria-label="I ate ${MEALS[k].name}">${icon('check')}Ate it</button></div>`).join('<p class="orr">or</p>')}</div>`); };

/* recipe */
let R = {};
const amount = (t, by) => { const m = /^([\d.,]+)\s*(.*)$/.exec(t); return m ? `${fmtN(parseFloat(m[1].replace(',', '')) * by)}${m[2] ? ` ${m[2]}` : ''}` : t; }, fmtN = (n) => (n >= 1000 ? fmt(n) : `${+n.toFixed(1)}`);
const three = (m) => `<dl class="trip"><div><dt>Protein</dt><dd>${m.p}<small>g</small></dd></div><div><dt>Carbs</dt><dd>${m.c}<small>g</small></dd></div><div><dt>Fat</dt><dd>${m.f}<small>g</small></dd></div></dl>`;
function recipe() {
  const m = MEALS[R.meal], s = R.i === undefined ? null : planned(R.i, R.o), other = s && s.meal !== s.plan, can = today() <= TODAY;
  ask(`<div class="photo"><img src="img/f-${R.meal}.webp" alt="${m.name}"></div><p class="mut">${s ? s.at : m.type}, ${s?.of > 1 ? `one of ${s.of} to choose from, ` : ''}${m.kcal} cal</p><h2>${m.name}</h2>${three(m)}${other ? `<div class="was"><span>Your coach planned ${MEALS[s.plan].name}</span><button class="lk" data-act="unswap" data-x="${R.i}-${R.o}">Switch back</button></div>` : ''}${m.note && !other ? `<div class="note still">${face('Taylor')}<span class="tx"><b>Note from your coach</b><span>${m.note}</span></span></div>` : ''}
    <div class="serve lone"><span>Servings</span><button class="rb" data-act="serve" data-x="-0.5" aria-label="Fewer servings">${icon('minus')}</button><output>1</output><button class="rb" data-act="serve" data-x="0.5" aria-label="More servings">${icon('plus')}</button></div>
    <div class="acts">${can ? btn('w', 'Log this', `data-act="logmeal" data-x="${R.i ?? ''}"`) : ''}${s && !s.eaten ? btn('g', 'Swap this meal', `data-open="swap" data-x="${R.i}-${R.o}"`) : ''}</div>
    <div class="hd"><h2>Ingredients</h2><p class="mut">${m.min} min total</p></div><ul class="ing">${m.ing.map(([n, a]) => `<li>${n}<b data-a="${a}">${amount(a, 1)}</b></li>`).join('')}</ul><h2>Method</h2><ol class="steps">${m.how.map((t) => `<li>${t}</li>`).join('')}</ol>`, { tall: true });
}
ACT.logmeal = (x) => { const meal = R.meal, slot = x === '' ? Math.max(0, SLOTNAMES.indexOf(MEALS[meal].type)) : +x, day = today(), e = ofMeal(slot, meal, R.n, { on: x !== '' }); shut(); const r = put(slot, e, day); changed(); undo(r.other ? `Changed to ${MEALS[meal].name}` : `${SLOTNAMES[slot]} logged`, () => { r.back(); changed(); }); };
OPEN.recipe = (x) => { if (MEALS[x]) R = { meal: x, n: 1 }; else { const [i, o] = spot(x); R = { i, o, n: 1, meal: planned(i, o).meal }; } recipe(); };
// a counter shows when it cannot go further
const ends = (el, v, lo, hi) => { const [a, b] = $$('.rb', el); a.setAttribute('aria-disabled', v <= lo); b.setAttribute('aria-disabled', v >= hi); };
ACT.serve = (x) => { R.n = clamp(R.n + +x, 0.5, 12); $('.serve output', sheet).textContent = R.n; ends($('.serve', sheet), R.n, 0.5, 12); $$('[data-a]', sheet).forEach((b) => { b.textContent = amount(b.dataset.a, R.n); }); buzz(); };

/* swap a meal. The filters start on this meal's own kind, as in the app today */
const W = { i: 0, o: 0, near: true, q: '', open: false, fits: new Set(), food: new Set(), meat: new Set() };
const KINDS = { fits: ['Meal type', SLOTNAMES], food: ['Cuisine', ['American', 'Asian', 'Mediterranean']], meat: ['Protein', ['Chicken', 'Beef', 'No meat']] };
const coach = () => MEALS[planned(W.i, W.o).plan], gap = (m) => Math.abs(m.kcal - coach().kcal), outside = (m) => gap(m) > 50 || !m.fits.includes(SLOTNAMES[W.i]);
const chosen = () => [...Object.entries(KINDS).flatMap(([k, [, l]]) => l.filter((x) => W[k].has(x))), ...(W.near ? ['Similar calories'] : [])].join(', ') || 'All meals';
function choices() {
  const p = coach(), mine = optsFor(today(), W.i), all = Object.entries(MEALS).filter(([k, m]) => !mine.includes(k) && m.name.toLowerCase().includes(W.q.toLowerCase()) && Object.keys(KINDS).every((t) => !W[t].size || [m[t]].flat().some((x) => W[t].has(x)))).map(([k, m]) => ({ k, m, d: m.kcal - p.kcal })).sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
  const lim = all.some((o) => gap(o.m) <= 25) ? 25 : 50, l = all.filter((o) => !W.near || gap(o.m) <= lim), n = (x, t) => `${x === 0 ? '' : x > 0 ? '+' : '−'}${Math.abs(x)}${t}`;
  $('[data-fs]', sheet).textContent = chosen(); $('[data-near]', sheet).textContent = W.near ? 'Within 25 to 50 cal of your planned meal' : "Any calories. You'll be asked before you take one outside your plan.";
  $('.pick-list', sheet).innerHTML = l.length ? l.map(({ k, m, d }) => `<button class="row" data-act="takemeal" data-x="${k}">${thumb(k)}<span class="tx"><b>${m.name}</b><small>${n(d, ' cal')}, ${n(m.p - p.p, ' g protein')}</small>${outside(m) ? '<small class="red">Outside your plan</small>' : ''}</span>${go_}</button>`).join('') : `<p class="mut none">${W.q ? 'No meals with that name for these filters. Try another word, or open Filters.' : 'No meals match these filters. Open Filters and remove some to see more.'}</p>`;
}
const swapper = () => {
  const s = planned(W.i, W.o), p = coach();
  ask(`<h2>Swap ${s.at.toLowerCase()}</h2>${s.meal === s.plan ? `<p class="mut">Planned: ${p.name}, ${p.kcal} cal</p>` : `<div class="was"><span>Your coach planned ${p.name}</span><button class="lk" data-act="unswap" data-x="${W.i}-${W.o}">Switch back</button></div>`}
    <div class="filt"><button class="row" data-act="filters" aria-expanded="${W.open}"><span class="tx"><b>Filters</b><small data-fs></small></span>${icon('down')}</button><div data-fp ${W.open ? '' : 'hidden'}>${Object.entries(KINDS).map(([k, [t, l]]) => `<h3>${t}</h3>${pills(l.map((x) => [`${k}|${x}`, x]), [...W[k]].map((x) => `${k}|${x}`), 'filter', t)}`).join('')}<button class="row plain" data-act="near" role="switch" aria-checked="${W.near}"><span class="tx"><b>Similar calories</b><small data-near></small></span><i class="sw"></i></button><button class="lk" data-act="nofilter">Show all meals</button></div></div>
    <label class="find">${icon('search')}<input type="text" placeholder="Search meals" aria-label="Search meals" autocomplete="off" value="${safe(W.q)}"></label><div class="pick-list"></div>`, { tall: true });
  $('.find input', sheet).addEventListener('input', (e) => { W.q = e.target.value; choices(); }); choices();
};
OPEN.swap = (x) => { const [i, o] = spot(x); Object.assign(W, { i, o, near: true, q: '', open: false, fits: new Set([SLOTNAMES[i]]), food: new Set(), meat: new Set() }); swapper(); };
const place = (k) => { setMeal(today(), W.i, W.o, k); shut(); changed(); toast(k === planned(W.i, W.o).plan ? `Back to ${MEALS[k].name}` : `Swapped to ${MEALS[k].name}`); };
Object.assign(ACT, {
  filters: (x, b) => { W.open = !W.open; b.setAttribute('aria-expanded', W.open); $('[data-fp]', sheet).hidden = !W.open; }, filter: (x, b) => { const [k, v] = x.split('|'); if (W[k].has(v)) W[k].delete(v); else W[k].add(v); press(b, W[k].has(v)); choices(); buzz(); },
  nofilter: () => { Object.keys(KINDS).forEach((k) => W[k].clear()); W.near = false; $$('[data-fp] .chips button', sheet).forEach((b) => press(b, false)); $('[data-act=near]', sheet).setAttribute('aria-checked', false); choices(); },
  near: (x, b) => { W.near = !W.near; b.setAttribute('aria-checked', W.near); choices(); }, unswap: (x) => { [W.i, W.o] = spot(x); place(planned(W.i, W.o).plan); }, reswap: () => swapper(), swapit: place,
  takemeal: (k) => { const m = MEALS[k]; if (!outside(m)) { place(k); return; } ask(`<h2>Outside your plan</h2><p class="mut">${m.name} has ${m.kcal} cal, the planned meal has ${coach().kcal}. Your coach can see the change.</p><button class="btn w xl" data-act="swapit" data-x="${k}">Swap anyway</button><button class="btn g xl" data-act="reswap">Go back</button>`); },
});

/* grocery list, worked out from the menu: any day, any week, and only the meals she wants to shop for */
view('grocery', 'Grocery list', `${backBar('Grocery list')}<div class="say"><p class="huge"><span data-got></span><small data-of></small></p><p class="sub">gathered</p></div><i class="track"><u></u></i><div class="opts">${seg([['day', 'Day'], ['week', 'Week']], 'week', 'span', 'Days to shop for')}<div class="serve"><span>People</span><button class="rb" data-act="people" data-x="-1" aria-label="Fewer people" aria-disabled="true">${icon('minus')}</button><output>1</output><button class="rb" data-act="people" data-x="1" aria-label="More people">${icon('plus')}</button></div></div><div class="types" data-when></div>`, '<div class="panel gpick" data-gp></div><div class="aisles"></div>');
const g = $('#grocery'), aisle = (n) => Object.keys(AISLES).find((a) => AISLES[a].split(', ').includes(n)) || 'Pantry';
const range = () => (LIST.span === 'week' ? DAYS.map((_, d) => d) : [LIST.day]), inn = (x) => !LIST.out.has(x.id), mark = (n) => `${LIST.wk}|${n}`;
// the meals of one weekday, a group for every slot; a group of two or more is a choice
const groups = (d) => SLOTNAMES.map((_, s) => optsOf(d, s).map((k, o, l) => ({ id: `${LIST.wk}-${d}-${s}-${o}`, k, s, many: l.length > 1 }))), some = (l) => l.some(inn);
const include = (l, on) => l.forEach((x) => { if (!on) x.forEach((m) => LIST.out.add(m.id)); else if (!some(x)) LIST.out.delete(x[0].id); });
function items() { const o = {}; range().flatMap((d) => groups(d).flat()).filter(inn).forEach(({ k }) => MEALS[k].ing.forEach(([n, a]) => { const [, q, un] = /^([\d.]+)\s*(.*)$/.exec(a); (o[n] ??= { n, q: 0, un, a: aisle(n) }).q += q * LIST.people; })); return Object.values(o); }
function gathered() { const l = items(), n = l.filter((x) => LIST.got.has(mark(x.n))).length; count($('[data-got]', g), n, 300); $('[data-of]', g).textContent = `of ${l.length}`; $('.hero .track u', g).style.transform = `scaleX(${l.length ? n / l.length : 0})`; return l; }
function picker() {
  const l = range().map((d) => [d, groups(d)]), all = l.flatMap(([, x]) => x), n = all.filter(some).length;
  $('[data-gp]', g).innerHTML = `<button class="row" data-act="gopen" aria-expanded="${LIST.open}"><span class="tx"><b>Choose days or meals</b><small>${n === all.length ? `All ${n} meals included` : `${n} of ${all.length} meals included`}</small></span>${icon('down')}</button>${LIST.open ? `<div class="gacts">${link('Select all', 'data-act="gall" data-x="1"')}${link('Clear all', 'data-act="gall" data-x=""')}</div>${l.map(([d, x]) => { const k = x.filter(some).length, open = LIST.span === 'day' || LIST.days.has(d); return `<div class="row gd"><button class="hit" data-act="gday" data-x="${d}" aria-expanded="${open}">${icon('down')}<span class="tx"><b>${DAYS[d]}</b><small>${k} of ${x.length} meals</small></span></button><button class="swb" data-act="gon" data-x="${d}" role="switch" aria-checked="${k > 0}" aria-label="Include ${DAYS[d]}"><i class="sw"></i></button></div>${open ? x.map((q) => `${q[0].many ? `<p class="gone">${SLOTNAMES[q[0].s]}, choose one</p>` : ''}${q.map((m) => `<button class="row gm" data-act="gmeal" data-x="${m.id}" aria-pressed="${inn(m)}"><i class="cb${m.many ? ' rd' : ''}">${icon('check')}</i><span class="tx"><b>${MEALS[m.k].name}</b>${m.many ? '' : `<small>${SLOTNAMES[m.s]}</small>`}</span></button>`).join('')}`).join('') : ''}`; }).join('')}` : ''}`;
}
function grocery() {
  const l = gathered(), w = [...Object.keys(AISLES), 'Pantry'], day = LIST.span === 'day', box = $('[data-when]', g), x = box.scrollLeft; $('.opts output', g).textContent = LIST.people; ends($('.opts .serve', g), LIST.people, 1, 8); picker();
  box.innerHTML = day ? pills(DAYS.map((d, i) => [`${i}`, i === wkOf(TODAY) ? 'Today' : d.slice(0, 3)]), [`${LIST.day}`], 'gwhen', 'Day') : pills([['0', 'This week'], ['1', 'Next week']], [`${LIST.wk}`], 'gwhen', 'Week'); box.scrollLeft = x;
  $('.aisles', g).innerHTML = l.length ? w.map((a) => { const y = l.filter((i) => i.a === a); return y.length ? `<section>${head(a)}<div class="panel">${y.map((i) => `<button class="row buy" data-act="buy" data-x="${i.n}" aria-pressed="${LIST.got.has(mark(i.n))}"><i class="cb">${icon('check')}</i><span class="tx"><b>${i.n}</b></span><em>${amount(`${i.q} ${i.un}`, 1)}</em></button>`).join('')}</div></section>` : ''; }).join('') : '<p class="mut none">No meals chosen. Pick a day or a meal above and the list comes back.</p>';
}
const redo = () => { grocery(); buzz(); };
SHOW.grocery = grocery; Object.assign(ACT, {
  buy: (x, b) => { const k = mark(x); if (LIST.got.has(k)) LIST.got.delete(k); else LIST.got.add(k); press(b, LIST.got.has(k)); gathered(); buzz(); }, people: (x) => { LIST.people = clamp(LIST.people + +x, 1, 8); redo(); },
  span: (x, b) => { LIST.span = x; LIST.wk = 0; slide(b); $('[data-when]', g).scrollLeft = 0; grocery(); }, gwhen: (x) => { LIST[LIST.span === 'day' ? 'day' : 'wk'] = +x; redo(); }, gopen: () => { LIST.open = !LIST.open; picker(); }, gday: (x) => { if (LIST.days.has(+x)) LIST.days.delete(+x); else LIST.days.add(+x); picker(); },
  gall: (x) => { include(range().flatMap(groups), !!x); redo(); }, gon: (x) => { const l = groups(+x); include(l, !l.some(some)); redo(); }, gmeal: (x) => { const q = groups(+x.split('-')[1]).find((l) => l.some((m) => m.id === x)), on = LIST.out.has(x); if (on) { q.forEach((m) => LIST.out.add(m.id)); LIST.out.delete(x); } else LIST.out.add(x); redo(); },
});
export const shopFor = (o) => { Object.assign(LIST, { open: true }, o); LIST.days = new Set(o.days); grocery(); };

/* meal library */
view('library', 'Meal library', `${backBar('Meal library')}<label class="find">${icon('search')}<input type="text" placeholder="Search meals" aria-label="Search meals" autocomplete="off"></label><div class="types"></div>`, '<p class="mut" data-ln></p><div class="cards"></div>');
const b = $('#library');
function library() { const l = Object.entries(MEALS).filter(([, m]) => (LIB.type === 'All' || m.type === LIB.type) && m.name.toLowerCase().includes(LIB.q.toLowerCase())); $('.types', b).innerHTML = pills(['All', ...SLOTNAMES], [LIB.type], 'type', 'Kind of meal'); $('[data-ln]', b).textContent = `${l.length} ${l.length === 1 ? 'meal' : 'meals'}`; $('.cards', b).innerHTML = l.map(([k, m]) => `<button data-open="recipe" data-x="${k}"><img src="img/f-${k}.webp" alt=""><b>${m.name}</b><small>${macro(m)}</small></button>`).join(''); }
$('.find input', b).addEventListener('input', (e) => { LIB.q = e.target.value; library(); });
SHOW.library = library; ACT.type = (x) => { LIB.type = x; library(); buzz(); };
reset(); RESET.push(() => { reset(); $('.find input', b).value = ''; slide($$('.opts .seg button', g)[1]); });
