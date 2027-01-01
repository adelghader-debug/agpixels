// The rest of the food screens: loading, failing, empty and special days. The screens themselves live in diary.js, food.js and add.js.
// L.x holds what is different right now: { load, quiet, open, byNo, fail, rec, swap, shop, lib }
import { MEALS, PLAN10 } from './data.js';
import { $, $$, calm } from './stage.js';
import { failed, S, ACT, OPEN, SHOW, RESET, changed, icon, btn, ask, shut, sheet, safe, toast, undo, buzz } from './core.js';
import { L, TODAY, DN, wkOf, at, info, plan, planIdx, slotNames, slotLog, dayLog, put, ofMeal, ofFood, drop, get, setPlan, setMeal, coachMeal } from './log.js';
import { shopFor, setLib } from './food.js';
import { at as spot, see, tab, sheetTo, tap } from './to.js';

const wheel = (t) => `<p class="wheel0" role="status" aria-label="${t}"><i class="spn"></i></p>`;
let job; const soon = (f, ms) => { clearTimeout(job); job = setTimeout(f, calm.matches ? 60 : ms); };
const bad = (t) => failed(t);

/* starting over */
let menu; RESET.push(() => {
  clearTimeout(job); if (L.x?.meals) { Object.keys(MEALS).forEach((k) => delete MEALS[k]); Object.assign(MEALS, structuredClone(menu)); } menu ??= structuredClone(MEALS); L.x = {}; L.wkday = null; once(); pulled(0);
});
const own = () => { L.x.meals = true; return MEALS; };
let ready = false; function once() {
  if (ready) return; ready = true; const v = $('#nutrition'), bar = (w, h = 13) => `<i style="width:${w};height:${h}px"></i>`, meal = `<div class="xf-sm"><i class="xf-o"></i><span>${bar('72%', 15)}${bar('44%')}</span></div>`;
  $('.fuel', v).insertAdjacentHTML('beforeend', `<div class="xf-sk xf-sk0" aria-hidden="true">${bar('150px', 54)}${bar('118px', 15)}${bar('92px')}</div>`);
  $('.floor', v).insertAdjacentHTML('afterbegin', `<div class="xf-sk xf-skel" role="status" aria-label="Loading your food"><div class="xf-s3">${`<span><i class="xf-o"></i>${bar('52px')}${bar('40px')}</span>`.repeat(3)}</div><div class="panel">${bar('46%', 15)}${bar('94%')}${bar('88%')}${bar('60%')}</div>${bar('38%', 20)}<div class="panel">${meal}</div>${bar('30%', 20)}<div class="panel">${meal}${meal}</div></div>`);
  $('.hero', v).insertAdjacentHTML('beforeend', '<i class="xf-pull" role="status" aria-label="Refreshing"><i class="spn"></i></i>'); pulling(v);
  // the grocery list and the library are opened from Nutrition, so Back leads there
  ['grocery', 'library'].forEach((id) => { const f = SHOW[id]; SHOW[id] = (o) => { if (o?.still && S.trail.at(-1) === 'today') S.trail = ['nutrition']; f(o); }; });
}

/* pull the page down to refresh */
const pulled = (y) => { const v = $('#nutrition'); v.style.setProperty('--xfp', `${y}px`); v.classList.toggle('xf-pl', y > 0); };
function pulling(v) {
  let r = null; const start = (y, x) => { r = v.scrollTop <= 0 && !L.x.load ? { y, x, d: 0 } : null; }, go = (y, x) => { if (!r) return; const d = (y - r.y) / S.z; if (!r.on && (d < 8 || Math.abs(x - r.x) > d)) { if (d < -8 || Math.abs(x - r.x) > 12) r = null; return; } r.on = true; r.d = Math.max(0, Math.min(70, (d - 8) * 0.55)); v.classList.add('xf-drag'); pulled(r.d); };
  const end = () => { if (!r) return; const q = r; r = null; v.classList.remove('xf-drag'); if (!q.on) return; const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; v.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => v.removeEventListener('click', stop, true), 60); if (q.d < 46) { pulled(0); return; } buzz(); pulled(58); soon(() => { changed(); pulled(0); }, 1100); };
  v.addEventListener('touchstart', (e) => start(e.touches[0].clientY, e.touches[0].clientX), { passive: true }); v.addEventListener('touchmove', (e) => go(e.touches[0].clientY, e.touches[0].clientX), { passive: true }); ['touchend', 'touchcancel'].forEach((n) => v.addEventListener(n, end));
  v.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') start(e.clientY, e.clientX); }); addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') go(e.clientY, e.clientX); }); addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(); });
}

/* when something could not be saved, it goes back to how it was and says so */
ACT.xfback = (what, back) => { L.x.fail = false; const f = () => { back(); bad(`Couldn't update ${what}: could not save that. Pull to refresh.`); }; if (S.live) soon(f, 700); else f(); };
// a swap is on its way
ACT.xfsend = (done) => {
  const l = $$('.btn', sheet), b = $('.btn.w', sheet), t = b?.textContent; if (b) { l.forEach((e) => { e.disabled = true; }); b.textContent = 'Swapping…'; } if (L.x.swap === 'hold') return;
  const f = () => { if (L.x.swap !== 'fail') { done(); return; } L.x.swap = ''; l.forEach((e) => { e.disabled = false; }); if (b) b.textContent = t; bad("Couldn't swap. Check your connection and try again."); }; if (S.live) soon(f, 450); else f();
};

/* loading and failing */
// a longer message keeps Undo beside it
const wide = (t, f) => { undo(t, f); $('.toast span').className = 'xf-w'; };
const again = (x, t = 'Try again') => btn('g s', t, `data-act="xfretry" data-x="${x}"`);
ACT.xfstate = (s, what) => (s === 'load' ? wheel(what === 'shop' ? 'Loading your grocery list' : 'Loading the meals') : what === 'shop' ? `<section class="panel soon"><h2>Couldn't load your plan</h2><p>Check your connection and try again.</p>${again('shop', 'Retry')}</section>` : `<p class="mut">Couldn't load the meals. Check your connection and try again.</p>${again('lib')}`);
ACT.xfrec = () => { $('.xf-rs', sheet)?.remove(); if (!L.x.rec) return; $('.hd', sheet).insertAdjacentHTML('beforebegin', `<div class="xf-rs">${L.x.rec === 'load' ? wheel('Loading the recipe') : `<p class="mut">Couldn't load the recipe. Check your connection and try again.</p>${again('rec')}`}</div>`); if (L.x.rec === 'load' && S.live) soon(() => { L.x.rec = ''; ACT.xfrec(); }, 900); };
ACT.xfretry = (x) => { L.x[x] = 'load'; if (x === 'rec') { ACT.xfrec(); return; } const show = () => SHOW[x === 'shop' ? 'grocery' : 'library'](); show(); soon(() => { L.x[x] = ''; show(); }, 900); };

/* meals of one day that count for another */
const named = (n) => (n === TODAY - 1 ? 'yesterday' : DN[wkOf(n)]), label = (n) => (plan().days.length === 7 ? DN[wkOf(n)] : `Day ${planIdx(n) + 1}`);
let hold; const forToday = (k, n, slot, day, msg) => {
  hold = (s) => { const e = ofMeal(s, k, n, { from: label(day) }), q = put(s, e, TODAY); shut(); buzz(18); changed(); wide(msg, () => { q.back(); changed(); }); }; const l = slotNames(TODAY); if (l.includes(slot)) { hold(slot); return; }
  ask(`<h2>Which meal was it?</h2><p class="mut">Today has no ${safe(slot.toLowerCase())}. Where does it go?</p><div class="picks top">${l.map((s) => `<button data-act="xfslot" data-x="${safe(s)}">${safe(s)}${icon('right')}</button>`).join('')}</div>`);
};
ACT.xfslot = (s) => hold(s);
const TODAYS = "Logged for today. It counts toward today's meals.", TOO = "Logged for today too. It counts toward today's meals.";
ACT.xfahead = (x) => { const [k, s] = x.split('|'); forToday(k, parseFloat($('.serve output', sheet).textContent) || 1, s, L.day, TODAYS); };
ACT.xfagain = (x) => { const e = get(+x); forToday(e.meal, e.n, e.slot, L.day, TOO); };
let Q = null; const three = (t, p, l) => ask(`<h2>${t}</h2>${p ? `<p class="mut">${p}</p>` : ''}${l.map(([n, a], i) => btn(`${i ? 'g' : 'w'} xl`, n, `data-act="${a}"`)).join('')}`);
// gives back true when there is something to ask first
ACT.xfasks = (x) => {
  const n = L.day; if (S.view !== 'nutrition' || n >= TODAY) return false; const r = at(x, n), had = slotLog(r.slot, n).find((e) => e.on && e.meal === r.c.k), too = dayLog(TODAY).find((e) => e.meal === r.c.k), d = named(n); Q = { x, r, n, had, too };
  if (had && too) three('Remove which log?', `It's logged for ${d} and for today.`, [['Untick for today', 'xfofft'], [`Untick for ${d}`, 'xfoffd'], ['Cancel', 'shut']]);
  else if (had) three(`Already logged for ${d}`, 'Eating it again today? Log it for today too.', [['Ate it again today', 'xftoo'], [`Untick for ${d}`, 'xfoffd'], ['Cancel', 'shut']]);
  else if (L.x.byNo) three('When did you eat this?', safe(info(r.c.k).name), [['Today', 'xftod'], [n === TODAY - 1 ? 'Yesterday' : `On ${d}`, 'xfthat'], ['Cancel', 'shut']]); else return false; return true;
};
const off = (e, n, t) => { shut(); const [x, i] = drop(e.id, n); changed(); undo(`${x.name} taken off for ${t}`, () => { dayLog(n).splice(i, 0, x); changed(); }); };
Object.assign(ACT, { xfofft: () => off(Q.too, TODAY, 'today'), xfoffd: () => off(Q.had, Q.n, named(Q.n)), xftoo: () => forToday(Q.r.c.k, Q.r.c.n, Q.r.slot, Q.n, TOO), xftod: () => forToday(Q.r.c.k, Q.r.c.n, Q.r.slot, Q.n, TODAYS), xfthat: () => { const { byNo } = L.x; L.x.byNo = false; ACT.eat(Q.x); L.x.byNo = byNo; } });

/* the screens */
const F = (s, f, k = 0, n = 1) => ofFood(s, f, k, n), day = (n, y) => { L.day = n; tab('nutrition', y); }, swap = (x = '1') => { tab('nutrition'); OPEN.swap(x); }, type = (t) => { const i = $('.modal .find input'); i.value = t; i.dispatchEvent(new Event('input')); }, bare = () => Object.assign(own().soup, { ing: [], how: [], type: '', fits: [] });
const rec = (s) => { tab('nutrition'); L.x.rec = s; OPEN.recipe('1'); sheetTo('.serve'); }, food = (id, s) => { L.x[id === 'grocery' ? 'shop' : 'lib'] = s; see(id); };
export const MORE = [
  ['More', 'Food: the day and the plan', [
    ['f-guide', "Your coach's guidelines", 'Four lines show at once, with your bold words. "Read more" opens the rest.', () => { tab('nutrition'); $('#nutrition .guide3 .lk').click(); spot('nutrition', '.guide3'); }, []],
    ['f-supfold', 'Supplements, folded', 'The button under the guidelines jumps to this list.', () => { $('#nutrition [data-sup]').open = false; tab('nutrition', '[data-sup]'); }, []],
    ['f-quiet', 'Nothing written yet', 'Without guidelines and supplements those parts are not there.', () => { L.x.quiet = true; tab('nutrition'); spot('nutrition', 0); }, []],
    ['f-adjust', 'Another target for today', 'Only the carbs are different here. The other numbers stay.', () => { L.over[TODAY] = [140, 200, 65]; tab('nutrition'); spot('nutrition', 0); }, []],
    ['f-sunday', 'A target for every Sunday', 'Besides training days and single dates.', () => { L.wkday = { 6: [140, 190, 70] }; day(20); }, []],
    ['f-days', 'Every day of the plan', 'The plan days by number. The dot is today, the chosen day stands in the middle.', () => { setPlan(PLAN10); L.day = 18; tab('nutrition'); OPEN.pickday(); }, []],
    ['f-open', 'A plan without an end date', 'After day 7 it starts over by itself.', () => { L.x.open = true; tab('nutrition', '[data-planhd]'); }, []],
    ['f-before', 'Before the plan started', 'She can log food there, but there are no planned meals.', () => { plan().start = 15; L.log[13] = [F('Breakfast', 'egg', 0, 2)]; day(13); spot('nutrition', '.soon'); }, []],
    ['f-ago', 'A few days ago', '', () => day(14, '[data-planhd]'), []],
    ['f-off', 'A meal you took off', 'For one date only. A meal group you removed does not show at all.', () => day(24, '.meal:last-child'), []],
    ['f-nocal', 'A meal without calories', 'It is logged, and adds nothing to the day.', () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), ofMeal('Lunch', 'soup')]; tab('nutrition'); ACT.unfold('Lunch'); spot('nutrition', '.meal:nth-child(2)'); }, []],
  ]],
  ['More', 'Food: meals of another day', [
    ['f-caught', 'Catching up', 'A meal ticked on a past day counts for that day.', () => { L.log[16] = [ofMeal('Breakfast', 'acai')]; day(16, '.meal:nth-child(2)'); ACT.eat('1'); }, []],
    ['f-when', 'When did you eat this?', 'Asked when she opened an earlier day by its plan number.', () => { L.log[15] = L.log[15].filter((x) => x.slot !== 'Lunch'); tab('nutrition'); ACT.xfday('15'); spot('nutrition', '.meal:nth-child(2)'); ACT.eat('1'); }, []],
    ['f-again', 'Eating it again today', 'A second tap on the tick of a past day asks first.', () => { L.mode = 'plan'; day(15, '.meal:nth-child(2)'); ACT.eat('1'); }, []],
    ['f-again2', 'The same from a logged meal', 'Under "Ate it again today".', () => { day(15); OPEN.item(slotLog('Lunch', 15)[0].id); sheetTo('.acts2'); }, []],
    ['f-which', 'Logged for two days', '', () => { L.mode = 'plan'; L.log[TODAY].push(ofMeal('Lunch', 'poke')); setMeal(15, '1', 'poke'); delete at('1', 15).c.was; L.log[15].find((x) => x.slot === 'Lunch').meal = 'poke'; day(15, '.meal:nth-child(2)'); ACT.eat('1'); }, []],
    ['f-ahead', "Tomorrow's meal eaten today", '"Ate it today" stands in the recipe of a coming day.', () => { day(18); OPEN.recipe('1'); tap('[data-act=xfahead]'); spot('nutrition', '[data-planhd]'); }, []],
  ]],
  ['More', 'Food: loading and not saved', [
    ['f-load', 'Nutrition is loading', 'Soft grey shapes until the numbers are there.', () => { L.x.load = true; tab('nutrition'); spot('nutrition', 0); }, []],
    ['f-pull', 'Pull down to refresh', '', () => { tab('nutrition'); spot('nutrition', 0); pulled(58); }, []],
    ['f-mealerr', 'A tick that was not saved', 'The tick goes away again, and it says so.', () => { L.x.fail = true; tab('nutrition', '[data-planhd]'); ACT.eat('1'); }, []],
    ['f-pillerr', 'A supplement that was not saved', '', () => { L.x.fail = true; tab('nutrition', '[data-sup]'); ACT.pill('1'); $('#nutrition').scrollTop -= 76; }, []],
  ]],
  ['More', 'Recipe', [
    ['f-rec', 'The top of a recipe', 'Photo, meal, calories and the portion you planned.', () => { L.day = 19; tab('nutrition'); OPEN.recipe('1'); }, []],
    ['f-min', 'The smallest portion', 'Half a serving. Minus stops here.', () => { tab('nutrition'); OPEN.recipe('1'); ACT.serve(-0.5); sheetTo('.serve'); }, []],
    ['f-max', 'The largest portion', 'Twelve servings. Plus stops here.', () => { tab('nutrition'); OPEN.recipe('1'); ACT.serve(11); sheetTo('.serve'); }, []],
    ['f-recnone', 'Nothing written for this meal', '', () => { bare(); see('library'); OPEN.recipe('soup'); sheetTo(9999); }, []],
    ['f-recload', 'A recipe is loading', 'The photo and the numbers are there already.', () => rec('load'), []],
    ['f-recfail', 'A recipe does not load', '', () => rec('fail'), []],
  ]],
  ['More', 'Swap a meal', [
    ['f-back', 'A meal she swapped before', 'Your meal and hers, and one tap to switch back.', () => { setMeal(TODAY, '1', 'tacos'); swap(); }, []],
    ['f-backto', "Back to your coach's meal", '', () => { setMeal(TODAY, '1', 'tacos'); swap(); tap('[data-act=unswap]'); spot('nutrition', '[data-planhd]'); }, []],
    ['f-multi', 'Several filters at once', 'The line under "Filters" says what is on.', () => { swap(); tap('[data-act=filters]'); ['fits|Dinner', 'meat|Chicken', 'meat|Turkey'].forEach((x) => tap(`[data-x="${x}"]`)); sheetTo(150); }, []],
    ['f-few', 'Only filters that lead to a meal', 'In a smaller library the other cuisines and proteins are not offered.', () => { own(); ['chole', 'goat', 'kofta', 'pork', 'soup'].forEach((k) => delete MEALS[k]); swap(); tap('[data-act=filters]'); sheetTo(90); }, []],
    ['f-outside', 'All meals', 'Meals outside her plan say so, with the kind of meal.', () => { swap(); ACT.nofilter(); sheet.scrollTop = $$('.sw1', sheet).find((e) => $('.red', e)).offsetTop - 90; }, []],
    ['f-noname', 'No meal with that name', '', () => { swap(); type('pizza'); }, []],
    ['f-nofit', 'No meal fits the filters', '', () => { swap(); tap('[data-act=filters]'); tap('[data-x="food|Italian"]'); tap('[data-x="meat|Beef"]'); tap('[data-act=filters]'); }, []],
    ['f-norank', 'Your meal has no calories', 'Then there is nothing to compare, and the list says so.', () => { coachMeal(TODAY, '1', 'soup'); swap(); }, []],
    ['f-swapload', 'The meals are loading', '', () => { L.x.swap = 'load'; swap(); }, []],
    ['f-swapping', 'Swapping', 'For a moment, until it is saved.', () => { L.x.swap = 'hold'; swap(); tap('.sw1 .hit'); tap('[data-act=swapnow]'); }, []],
    ['f-swapfail', 'The swap did not work', 'Her choice stays, so she can try again.', () => { L.x.swap = 'fail'; swap(); tap('.sw1 .hit'); tap('[data-act=swapnow]'); }, []],
  ]],
  ['More', 'Grocery list and meal library', [
    ['f-half', 'While she shops', 'What she has is ticked, and the bar fills.', () => { see('grocery'); $$('#grocery [data-act=buy]').slice(0, 12).forEach((b) => b.click()); }, []],
    ['f-day', 'One day', 'Ticks of the week do not count here. Every day keeps its own.', () => { see('grocery'); $$('#grocery [data-act=buy]').slice(0, 12).forEach((b) => b.click()); $('#grocery .seg [data-x=day]').click(); ACT.gwhen('18'); }, []],
    ['f-some', 'Some meals left out', 'Monday is off, and tonight she picks neither of the two.', () => { see('grocery'); shopFor({ days: [17] }); ACT.gon('14'); ACT.gmeal('17-3.0.0'); spot('grocery', '[data-gp]'); }, []],
    ['f-many', 'For twenty people', 'The most she can pick. Large amounts are in kg and L.', () => { see('grocery'); ACT.people('19'); }, []],
    ['f-noamount', 'An ingredient without an amount', 'It is still on the list.', () => { own().poke.ing.push(['Salt and pepper', '']); see('grocery'); spot('grocery', '[data-x="Salt and pepper"]'); }, []],
    ['f-shopload', 'The list is loading', '', () => food('grocery', 'load'), []],
    ['f-shopfail', 'The list does not load', '', () => food('grocery', 'fail'), []],
    ['f-libload', 'The library is loading', '', () => food('library', 'load'), []],
    ['f-libfail', 'The library does not load', '', () => food('library', 'fail'), []],
    ['f-libmore', 'More meals while she scrolls', 'The names are there first, the photos follow.', () => { see('library'); $$('#library .cards button').slice(-4).forEach((b) => { $('img,.nop', b).outerHTML = '<span class="nop xf-wait"></span>'; }); spot('library', 9999); }, []],
    ['f-untagged', 'A meal without a kind', 'It shows under every kind, so it is never lost.', () => { bare(); see('library'); setLib({ type: 'Breakfast' }); }, []],
    ['f-libopen', 'A recipe from the library', 'To look at or log. There is no swap button here.', () => { see('library'); OPEN.recipe('salmon'); }, []],
  ]],
];
