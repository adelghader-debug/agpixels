// Nutrition: the line is a ring around the meal, lit as far as the day is eaten. A swipe brings the next meal.
import { GOAL, MEALS, SLOTNAMES, PLAN, PILLS, GUIDE, AISLES, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, WATCH, changed, view, icon, btn, tick, press, only, pills, seg, slide, head, link, row, pic, go_, backBar, face, ask, shut, sheet, fmt, count, clamp, buzz, move, toast, snug, SHAPE, bend } from './core.js';
import { loop } from './curve.js';
export const SLOT = { week: [], list: [], i: 1, day: 3 };
const reset = () => { SLOT.week = PLAN.map((d, i) => d.map((meal, s) => ({ at: SLOTNAMES[s], meal, plan: meal, eaten: i < 3 || (i === 3 && s === 0) }))); Object.assign(SLOT, { list: SLOT.week[3], i: 1, day: 3 }); P.forEach((p, i) => { p.on = !!PILLS[i].on; }); LIST.got.clear(); Object.assign(LIST, { span: 'week', people: 1 }); LIB.type = 'All'; LIB.q = ''; };
const P = PILLS.map((p) => ({ ...p })), LIST = { span: 'week', people: 1, got: new Set() }, LIB = { type: 'All', q: '' };
const sum = (l) => l.reduce((a, s) => { const m = MEALS[s.meal]; ['kcal', 'p', 'c', 'f'].forEach((k) => { a[k] += m[k]; }); return a; }, { kcal: 0, p: 0, c: 0, f: 0 });
export const eaten = (l = SLOT.list) => sum(l.filter((s) => s.eaten)), thumb = (m, c = '') => `<img class="th ${c}" src="img/f-${m}.webp" alt="">`;
const today = () => SLOT.day === 3, dayName = (i = SLOT.day) => (i === 3 ? 'Today' : DAYS[i]), menu = () => SLOT.week[SLOT.day], macro = (m) => `${m.kcal} kcal, ${m.p} g protein`;
const v = view('nutrition', 'Nutrition', `<div class="top"><p class="tt l">Nutrition</p><button class="ib" data-go="library" aria-label="Meal library">${icon('book')}</button><button class="ib" data-go="grocery" aria-label="Grocery list">${icon('basket')}</button></div>
  <div class="say"><p class="huge"><span data-kcal></span></p><p class="sub"></p></div><div class="macros" data-late="280">${[['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']].map(([n, x]) => `<div data-g="${x}"><p>${n}</p><b><span></span><small> / ${GOAL[x]} g</small></b><i class="track"><u></u></i></div>`).join('')}</div>
  <div class="dish" data-late="250"><span class="lens"><span class="reel">${SLOTNAMES.map(() => '<img alt="">').join('')}</span></span></div>`,
`<div class="what"><p class="sub"></p><h2></h2><p class="mut"></p></div><div class="acts"></div>
  <section class="menu"><div class="days flat" role="group" aria-label="This week's menu"></div><div class="hd"><h2 data-dn></h2><p class="mut" data-lg></p></div><div class="panel" data-menu></div></section>
  <section>${head('Supplements', '<p class="mut" data-pn></p>')}<div class="panel" data-pills></div></section>
  <section class="guide">${head("Your coach's guidelines")}<p>${GUIDE[0]}</p><p hidden>${GUIDE[1]}</p><button class="lk" data-act="readmore" aria-expanded="false">Read more</button></section>
  <section class="panel">${row(pic('basket'), 'Grocery list', "Everything for this week's meals", go_, 'data-go="grocery"')}${row(pic('book'), 'Meal library', `${Object.keys(MEALS).length} meals to look through`, go_, 'data-go="library"')}</section>`);
const dish = $('.dish', v), lens = $('.lens', dish), reel = $('.reel', dish), what = $('.what', v), O = { r: 104, y: 0, part: 0, full: false };   // the ring: its size, where it stands, how much of it is lit
const dots = (l) => `<i class="wk" aria-hidden="true">${l.map((d, i) => `<u class="${d ? 'on' : ''}${i === 6 ? ' to' : ''}"></u>`).join('')}</i>`;

export function food() {
  const l = menu(), e = eaten(l), all = sum(l), s = l[SLOT.i], m = MEALS[s.meal], ahead = SLOT.day > 3, past = SLOT.day < 3;
  count($('[data-kcal]', v), ahead ? all.kcal : past ? e.kcal : Math.max(0, GOAL.kcal - e.kcal)); $('.say .sub', v).textContent = ahead ? `kcal planned for ${dayName()}` : past ? `kcal eaten on ${dayName()}` : `kcal left of ${fmt(GOAL.kcal)}`; const part = ahead ? 0 : clamp(e.kcal / GOAL.kcal, 0, 1), all4 = !ahead && l.every((x) => x.eaten); if (part !== O.part || all4 !== O.full) { Object.assign(O, { part, full: all4 }); if (S.view === 'nutrition') bend(900); }
  $$('.macros [data-g]', v).forEach((d) => { const x = d.dataset.g, n = ahead ? all[x] : e[x]; count($('b span', d), n, 700); $('u', d).style.transform = `scaleX(${ahead ? 0 : clamp(e[x] / GOAL[x], 0, 1)})`; });
  $$('img', reel).forEach((im, i) => { const src = `img/f-${l[i].meal}.webp`; if (im.getAttribute('src') !== src) im.src = src; im.className = l[i].eaten && !past ? 'ate' : ''; }); reel.style.transform = `translate3d(${-SLOT.i * 100}%,0,0)`;
  $('.sub', what).textContent = s.at; $('h2', what).textContent = m.name; snug($('h2', what)); $('.mut', what).textContent = macro(m);
  $('.acts', v).innerHTML = (ahead ? btn('w', 'See recipe', `data-open="recipe" data-x="${SLOT.i}"`) : `<button class="btn ${s.eaten ? 'g' : 'w'}" data-act="eat" data-x="${SLOT.i}" aria-pressed="${s.eaten}">${s.eaten ? `${icon('check')}Eaten` : 'I ate this'}</button>${btn('g', 'Recipe', `data-open="recipe" data-x="${SLOT.i}"`)}`) + (past || s.eaten ? '' : `<button class="btn g sq" data-open="swap" data-x="${SLOT.i}" aria-label="Swap this meal">${icon('swap')}</button>`);
  $('.menu .days', v).innerHTML = DAYS.map((d, i) => `<button data-act="menuday" data-x="${i}" aria-pressed="${i === SLOT.day}" aria-label="${d}"><i class="${i < 3 ? 'ok' : ''}${i === 3 ? ' to' : ''}">${d[0]}</i></button>`).join('');
  $('[data-dn]', v).textContent = today() ? "Today's meals" : dayName(); $('[data-lg]', v).textContent = ahead ? `${fmt(all.kcal)} kcal` : `${l.filter((x) => x.eaten).length} of 4 logged`;
  $('[data-menu]', v).innerHTML = l.map((x, i) => { const y = MEALS[x.meal]; return `<div class="row"><button class="hit" data-open="recipe" data-x="${i}">${thumb(x.meal)}<span class="tx"><b>${y.name}</b><small>${x.at}, ${y.kcal} kcal</small><small class="pcf">${y.p} p, ${y.c} c, ${y.f} f${x.meal !== x.plan ? ', swapped' : ''}</small></span></button>${ahead ? go_ : `<button class="tk" data-act="eat" data-x="${i}" aria-pressed="${x.eaten}" aria-label="${y.name}, ${x.eaten ? 'eaten' : 'not eaten yet'}">${tick(x.eaten)}</button>`}</div>`; }).join('');
  $('[data-pn]', v).textContent = `${P.filter((p) => p.on).length} of ${P.length} taken today`; $('[data-pills]', v).innerHTML = P.map((p, i) => `<button class="row" data-act="pill" data-x="${i}" aria-pressed="${p.on}"><span class="tx"><b>${p.t}</b><small>${p.dose}</small>${dots([...p.week, p.on])}</span>${tick(p.on)}</button>`).join('');
}
export function slot(i) { i = clamp(i, 0, 3); if (i === SLOT.i) return; SLOT.i = i; buzz(); move(what, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 320); food(); }
export function eat(i) {
  const s = (S.view === 'nutrition' ? menu() : SLOT.list)[i]; if (!s) return; s.eaten = !s.eaten; buzz(18); changed(); if (!s.eaten || S.view !== 'nutrition') { if (s.eaten) toast(`${MEALS[s.meal].name} logged`); return; }
  if (i === SLOT.i) move(lens, [{ transform: 'none' }, { transform: 'scale(.93)' }, { transform: 'none' }], 420); clearTimeout(SLOT.t); const n = menu().findIndex((x) => !x.eaten); if (n >= 0 && i === SLOT.i) SLOT.t = setTimeout(() => { if (S.view === 'nutrition' && SLOT.i === i) slot(n); }, 1500);
}
{ let x0 = null, dx = 0; dish.addEventListener('pointerdown', (e) => { x0 = e.clientX; dx = 0; reel.style.transition = 'none'; }); addEventListener('pointermove', (e) => { if (x0 === null) return; dx = (e.clientX - x0) / S.z; const n = SLOT.i; if ((n === 0 && dx > 0) || (n === 3 && dx < 0)) dx *= 0.3; reel.style.transform = `translate3d(calc(${-n * 100}% + ${dx}px),0,0)`; }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, () => { if (x0 === null) return; x0 = null; reel.getBoundingClientRect(); reel.style.transition = ''; if (Math.abs(dx) > 38) slot(SLOT.i - Math.sign(dx)); reel.style.transform = `translate3d(${-SLOT.i * 100}%,0,0)`; })); }
// the ring is as big as the screen allows while the meal and its buttons stay in sight
export function size() {
  const k = S.k, low = S.H < 740, m = $('.macros', v), to = low ? $('.menu', v) : dish; if (m.nextElementSibling !== to) to.before(m); const top = dish.offsetTop, edge = Math.max(S.H - 288, top + 130), h = Math.round(Math.min(edge - top, 252 * k)), r = (h - 36 * k) / 2, q = Math.round(r - 15.5 * k);
  Object.assign(O, { r, y: top + 8 * k + r }); dish.style.height = `${h}px`; Object.assign(lens.style, { width: `${2 * q}px`, height: `${2 * q}px`, left: `${S.W / 2 - q}px`, top: `${8 * k + r - q}px` });
}
SHAPE.nutrition = (edge) => loop(S.W / 2, O.y, O.r, edge, O.part, { c: O.full ? 1 : 0 });
SHOW.nutrition = () => { size(); food(); }; SIZED.push(() => { size(); if (S.view === 'nutrition') bend(0); }); WATCH.push(food);
Object.assign(ACT, {
  eat: (x) => { const open = $('.app').classList.contains('ask'); if (open) shut(); eat(+x); }, menuday: (x) => { if (+x === SLOT.day) return; const way = +x > SLOT.day ? 1 : -1; SLOT.day = +x; SLOT.i = today() ? Math.max(0, SLOT.list.findIndex((s) => !s.eaten)) : 1; food(); buzz(); [$('[data-menu]', v), what].forEach((e) => move(e, [{ opacity: 0.2, transform: `translateX(${way * 18}px)` }, { opacity: 1, transform: 'none' }], 320)); },
  pill: (x) => { P[+x].on = !P[+x].on; food(); buzz(); }, readmore: (x, b) => { const p = $('.guide p[hidden], .guide p + p', v), o = p.hidden; p.hidden = !o; b.textContent = o ? 'Show less' : 'Read more'; b.setAttribute('aria-expanded', o); },
});

/* recipe */
let R = {};
const amount = (t, by) => { const m = /^([\d.,]+)\s*(.*)$/.exec(t); return m ? `${fmtN(parseFloat(m[1].replace(',', '')) * by)}${m[2] ? ` ${m[2]}` : ''}` : t; }, fmtN = (n) => (n >= 1000 ? fmt(n) : `${+n.toFixed(1)}`);
const three = (m) => `<dl class="trip"><div><dt>Protein</dt><dd>${m.p}<small>g</small></dd></div><div><dt>Carbs</dt><dd>${m.c}<small>g</small></dd></div><div><dt>Fat</dt><dd>${m.f}<small>g</small></dd></div></dl>`;
function recipe() {
  const m = MEALS[R.meal], s = R.i === undefined ? null : menu()[R.i], planned = s && s.meal !== s.plan;
  ask(`<div class="photo"><img src="img/f-${R.meal}.webp" alt="${m.name}"></div><p class="mut">${s ? s.at : m.type}, ${m.kcal} kcal</p><h2>${m.name}</h2>${three(m)}${planned ? `<div class="was"><span>Your coach planned ${MEALS[s.plan].name}</span><button class="lk" data-act="unswap">Switch back</button></div>` : ''}${m.note && !planned ? `<div class="note still">${face('Taylor')}<span class="tx"><b>Note from your coach</b><span>${m.note}</span></span></div>` : ''}
    ${s && SLOT.day <= 3 ? `<div class="acts">${s.eaten ? btn('g', `${icon('check')}Eaten`, `data-act="eat" data-x="${R.i}"`) : btn('w', 'I ate this', `data-act="eat" data-x="${R.i}"`)}${s.eaten ? '' : btn('g', 'Swap this meal', `data-open="swap" data-x="${R.i}"`)}</div>` : s ? `<div class="acts">${btn('g', 'Swap this meal', `data-open="swap" data-x="${R.i}"`)}</div>` : ''}
    <div class="hd"><h2>Ingredients</h2><p class="mut">${m.min} min total</p></div><div class="serve"><span>Servings</span><button class="rb" data-act="serve" data-x="-1" aria-label="Fewer servings" aria-disabled="true">${icon('minus')}</button><output>1</output><button class="rb" data-act="serve" data-x="1" aria-label="More servings">${icon('plus')}</button></div><ul class="ing">${m.ing.map(([n, a]) => `<li>${n}<b data-a="${a}">${amount(a, 1)}</b></li>`).join('')}</ul><h2>Method</h2><ol class="steps">${m.how.map((t) => `<li>${t}</li>`).join('')}</ol>`, { tall: true });
}
OPEN.recipe = (x) => { R = MEALS[x] ? { meal: x, n: 1 } : { i: +x, n: 1 }; if (R.i !== undefined && S.view !== 'nutrition') SLOT.day = 3; if (R.i !== undefined) R.meal = menu()[R.i].meal; recipe(); };
// a counter shows when it cannot go further
const ends = (el, v, lo, hi) => { const [a, b] = $$('.rb', el); a.setAttribute('aria-disabled', v <= lo); b.setAttribute('aria-disabled', v >= hi); };
ACT.serve = (x) => { R.n = clamp(R.n + +x, 1, 12); $('.serve output', sheet).textContent = R.n; ends($('.serve', sheet), R.n, 1, 12); $$('[data-a]', sheet).forEach((b) => { b.textContent = amount(b.dataset.a, R.n); }); buzz(); };

/* swap a meal */
const W = { i: 0, near: true, q: '' };
function choices() {
  const s = menu()[W.i], p = MEALS[s.plan], l = Object.entries(MEALS).filter(([k, m]) => k !== s.meal && m.name.toLowerCase().includes(W.q.toLowerCase())).map(([k, m]) => ({ k, m, d: m.kcal - p.kcal, out: Math.abs(m.kcal - p.kcal) > 25 })).filter((o) => !W.near || !o.out).sort((a, b) => Math.abs(a.d) - Math.abs(b.d));
  $('.pick-list', sheet).innerHTML = l.length ? l.map(({ k, m, d, out }) => { const g = m.p - p.p, n = (x, t) => `${x === 0 ? '' : x > 0 ? '+' : '−'}${Math.abs(x)}${t}`; return `<button class="row" data-act="takemeal" data-x="${k}">${thumb(k)}<span class="tx"><b>${m.name}</b><small>${n(d, ' kcal')}, ${n(g, ' g protein')}</small>${out ? '<small class="red">Outside your plan</small>' : ''}</span>${go_}</button>`; }).join('') : `<p class="mut none">Nothing this close to ${p.kcal} kcal. Turn off "Similar calories" to see every meal.</p>`;
}
OPEN.swap = (x) => { Object.assign(W, { i: +x, near: true, q: '' }); const s = menu()[W.i], p = MEALS[s.plan]; ask(`<h2>Swap ${s.at.toLowerCase()}</h2><p class="mut">Planned: ${p.name}, ${p.kcal} kcal. Matches within 25 kcal come first.</p><label class="find">${icon('search')}<input type="text" placeholder="Search meals" aria-label="Search meals" autocomplete="off"></label><button class="row plain" data-act="near" role="switch" aria-checked="true"><span class="tx"><b>Similar calories</b></span><i class="sw"></i></button><div class="pick-list"></div>`, { tall: true }); $('.find input', sheet).addEventListener('input', (e) => { W.q = e.target.value; choices(); }); choices(); };
const place = (k) => { menu()[W.i].meal = k; SLOT.i = W.i; shut(); changed(); move($$('img', reel)[SLOT.i], [{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 560, delay: 180, fill: 'backwards' }); toast(k === menu()[W.i].plan ? `Back to ${MEALS[k].name}` : `Swapped to ${MEALS[k].name}`); };
Object.assign(ACT, {
  near: (x, b) => { W.near = !W.near; b.setAttribute('aria-checked', W.near); choices(); }, unswap: () => { W.i = R.i; place(menu()[R.i].plan); }, takemeal: (k) => { const p = MEALS[menu()[W.i].plan]; if (Math.abs(MEALS[k].kcal - p.kcal) <= 25) { place(k); return; } ask(`<h2>Outside your plan</h2><p class="mut">${MEALS[k].name} has ${MEALS[k].kcal} kcal, the planned meal has ${p.kcal}. Your coach can see the change.</p><button class="btn w xl" data-act="swapit" data-x="${k}">Swap anyway</button><button class="btn g xl" data-open="swap" data-x="${W.i}">Go back</button>`); }, swapit: place,
});

/* grocery list, worked out from the menu */
view('grocery', 'Grocery list', `${backBar('Grocery list')}<div class="say"><p class="huge"><span data-got></span><small data-of></small></p><p class="sub">gathered</p></div><i class="track"><u></u></i><div class="opts">${seg([['day', 'Today'], ['week', 'Week']], 'week', 'span', 'Days')}<div class="serve"><span>People</span><button class="rb" data-act="people" data-x="-1" aria-label="Fewer people" aria-disabled="true">${icon('minus')}</button><output>1</output><button class="rb" data-act="people" data-x="1" aria-label="More people">${icon('plus')}</button></div></div>`, '<div class="aisles"></div>');
const g = $('#grocery'), aisle = (n) => Object.keys(AISLES).find((a) => AISLES[a].split(', ').includes(n)) || 'Pantry';
function items() { const o = {}; (LIST.span === 'week' ? SLOT.week : [SLOT.list]).flat().forEach((s) => MEALS[s.meal].ing.forEach(([n, a]) => { const [, q, un] = /^([\d.]+)\s*(.*)$/.exec(a); (o[n] ??= { n, q: 0, un, a: aisle(n) }).q += q * LIST.people; })); return Object.values(o); }
function grocery() { const l = items(), n = l.filter((x) => LIST.got.has(x.n)).length, w = [...Object.keys(AISLES), 'Pantry']; count($('[data-got]', g), n, 300); $('[data-of]', g).textContent = `of ${l.length}`; $('.hero .track u', g).style.transform = `scaleX(${n / l.length})`; $('.opts output', g).textContent = LIST.people; ends($('.opts .serve', g), LIST.people, 1, 8); $('.aisles', g).innerHTML = w.map((a) => { const x = l.filter((i) => i.a === a); return x.length ? `<section>${head(a)}<div class="panel">${x.map((i) => `<button class="row buy" data-act="buy" data-x="${i.n}" aria-pressed="${LIST.got.has(i.n)}"><i class="cb">${icon('check')}</i><span class="tx"><b>${i.n}</b></span><em>${amount(`${i.q} ${i.un}`, 1)}</em></button>`).join('')}</div></section>` : ''; }).join(''); }
SHOW.grocery = grocery; Object.assign(ACT, { buy: (x, b) => { if (LIST.got.has(x)) LIST.got.delete(x); else LIST.got.add(x); press(b, LIST.got.has(x)); const l = items(), n = l.filter((i) => LIST.got.has(i.n)).length; count($('[data-got]', g), n, 300); $('.hero .track u', g).style.transform = `scaleX(${n / l.length})`; buzz(); }, span: (x, b) => { LIST.span = x; slide(b); grocery(); }, people: (x) => { LIST.people = clamp(LIST.people + +x, 1, 8); grocery(); buzz(); } });

/* meal library */
view('library', 'Meal library', `${backBar('Meal library')}<label class="find">${icon('search')}<input type="text" placeholder="Search meals" aria-label="Search meals" autocomplete="off"></label><div class="types"></div>`, '<p class="mut" data-ln></p><div class="cards"></div>');
const b = $('#library');
function library() { const l = Object.entries(MEALS).filter(([, m]) => (LIB.type === 'All' || m.type === LIB.type) && m.name.toLowerCase().includes(LIB.q.toLowerCase())); $('.types', b).innerHTML = pills(['All', ...SLOTNAMES], [LIB.type], 'type', 'Kind of meal'); $('[data-ln]', b).textContent = `${l.length} ${l.length === 1 ? 'meal' : 'meals'}`; $('.cards', b).innerHTML = l.map(([k, m]) => `<button data-open="recipe" data-x="${k}"><img src="img/f-${k}.webp" alt=""><b>${m.name}</b><small>${macro(m)}</small></button>`).join(''); }
$('.find input', b).addEventListener('input', (e) => { LIB.q = e.target.value; library(); });
SHOW.library = library; ACT.type = (x) => { LIB.type = x; library(); buzz(); };
reset(); RESET.push(() => { reset(); $('.find input', b).value = ''; slide($$('.opts .seg button', g)[1]); });
