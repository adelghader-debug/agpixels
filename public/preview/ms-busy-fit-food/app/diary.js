// Nutrition is the food diary: what is left of the day, then the four meals. The plan stands in it as suggestions.
import { GOAL, MEALS, SLOTNAMES, PILLS, GUIDE, DAYS, PLAN } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, WATCH, changed, view, go, icon, btn, tick, press, head, link, row, pic, go_, face, ask, shut, sheet, fmt, count, clamp, buzz, move, toast, undo, safe, pills, only } from './core.js';
import { L, TODAY, FIBRE, mode, put, optsOf, optsFor, planFor, wkOf, dayLog, slotLog, eaten, total, hits, dotOf as dotOf_, nextMeal, ofMeal, add, drop, get, perServing } from './log.js';
import { thumb, eat } from './food.js';
import { month, WD } from './cal.js';
const P = PILLS.map((p) => ({ ...p })), date = (n) => `2026-12-${String(n).padStart(2, '0')}`, num = (s) => +s.slice(8);
export const nameOf = (n) => (n === TODAY ? 'Today' : n === TODAY - 1 ? 'Yesterday' : DAYS[wkOf(n)]), dec = (n) => `Dec ${n}`;
const half = (r = '') => `<i class="half${r ? ' mir' : ''}"><img src="img/ring-dim${r}.webp" alt=""><img class="on" src="img/ring-now${r}.webp" alt=""><span class="lens"></span></i>`;
export const ring = (c = '') => `<div class="rg ${c}" aria-hidden="true">${half('-r')}<i class="cs"></i>${half()}</div>`;
export const three = (k = 'macros') => `<div class="${k}">${[['Protein', 'p'], ['Carbs', 'c'], ['Fat', 'f']].map(([n, x]) => `<div data-g="${x}"><p>${n}</p><b><span></span><small> / ${GOAL[x]} g</small></b><i class="track"><u></u></i><em></em></div>`).join('')}</div>`;
export function fillThree(box, e, left = true) { $$('[data-g]', box).forEach((d) => { const x = d.dataset.g, r = Math.round(GOAL[x] - e[x]); count($('b span', d), e[x], 600); $('u', d).style.transform = `scaleX(${clamp(e[x] / GOAL[x], 0, 1)})`; if (left) $('em', d).textContent = r > 0 ? `${r} g left` : x === 'p' ? 'Goal hit' : r < -5 ? `${-r} g over` : 'Goal hit'; }); }

const v = view('nutrition', 'Nutrition', `<div class="top"><button class="ib" data-act="dday" data-x="-1" aria-label="The day before">${icon('left')}</button><button class="tt dd" data-open="pickday"><span></span>${icon('down')}</button><button class="ib" data-act="dday" data-x="1" aria-label="The day after">${icon('right')}</button></div>
  <div class="fuel"><div class="say"><p class="huge"><span data-left></span></p><p class="sub"></p><p class="why"></p></div>${ring()}</div>`,
`${three()}<div class="fibre"><span>Fibre</span><i class="track"><u></u></i><b></b></div>
  <details class="panel fold guide2"><summary>Your coach's guidelines${icon('down')}</summary><p>${GUIDE[0]}</p><p>${GUIDE[1]}</p></details>
  <div data-noplan></div><div data-slots></div><div data-end></div>
  <section data-sup>${head('Supplements', '<p class="mut" data-pn></p>')}<div class="panel" data-pills></div></section>
  <section class="panel lists">${row(pic('basket'), 'Grocery list', "Everything for this week's plan", go_, 'data-go="grocery"')}${row(pic('book'), 'Meal library', `${Object.keys(MEALS).length} meals to look through`, go_, 'data-go="library"')}</section>`);
const lens = $$('.lens', v), dots = (l) => `<i class="wk" aria-hidden="true">${l.map((d, i) => `<u class="${d ? 'on' : ''}${i === 6 ? ' to' : ''}"></u>`).join('')}</i>`;

/* one thing she logged */
const lead = (x) => (x.meal ? thumb(x.meal) : x.photo ? thumb(x.photo) : '');
export const line = (x, end) => `${lead(x)}<span class="tx"><b>${safe(x.name)}</b><small>${safe(x.at)}${x.changed ? ', changed' : ''}</small>${x.mine !== undefined ? `<small class="pcf">${L.mine[x.mine].items.map((i) => i.name).join(', ')}</small>` : ''}${x.talk ? `<small class="said">${icon('talk')}${x.talk.length > 1 ? 'Taylor replied' : 'Comment sent'}</small>` : ''}</span>${end ?? `<em>${fmt(x.kcal)}</em>`}`;
const item = (x) => `<div class="swipe" data-id="${x.id}"><button class="del" data-act="delitem" data-x="${x.id}" tabindex="-1">Delete</button><button class="row item" data-open="item" data-x="${x.id}">${line(x)}</button></div>`;
const plus = (s, first) => `<button class="row more" data-act="addto" data-x="${s}">${icon('plus')}<b>Add food</b></button>`;
const orr = '<p class="orr">or</p>', noplan = () => (L.plan === 'none' ? ['No plan yet', 'Your coach will set your targets soon. You can log food in the meantime.'] : ['No meals planned yet', 'Your coach has set your targets. Stick to them for now, your meals are on the way.']);
function slots() {
  $('[data-slots]', v).innerHTML = SLOTNAMES.map((n, s) => {
    const l = slotLog(s), t = total(l), o = optsFor(L.day, s), many = o.length > 1, w = mode(), on = w === 'flex' ? null : l.find((x) => x.on && o.includes(x.meal)); let top = '', rest = l;
    // the coach's plan: always there with a tick. Suggested: there until she logs something in this meal. Where the coach left a choice, one tick replaces the other
    const sug = (k, i) => `<div class="row sug"><button class="hit" data-open="recipe" data-x="${s}-${i}">${thumb(k)}<span class="tx">${many ? '' : '<i>Suggested by your coach</i>'}<b>${MEALS[k].name}</b><small>${MEALS[k].kcal} cal, ${MEALS[k].p} g protein</small></span></button><button class="tk" data-act="eat" data-x="${s}-${i}" aria-pressed="false" aria-label="I ate ${MEALS[k].name}">${tick(false)}</button></div>`;
    if (w === 'plan') {
      top = o.map((k, i) => { const m = MEALS[k], x = on?.meal === k && on; return `<div class="row${on && !x ? ' notit' : ''}"><button class="hit" data-open="${x ? 'item' : 'recipe'}" data-x="${x ? x.id : `${s}-${i}`}">${thumb(k)}<span class="tx"><b>${m.name}</b><small>${x && x.changed ? `${x.at}, changed` : x ? `${x.at}, ${fmt(x.kcal)} cal` : `${m.kcal} cal, ${m.p} g protein`}</small></span></button><button class="tk" data-act="eat" data-x="${s}-${i}" aria-pressed="${!!x}" aria-label="${m.name}, ${x ? 'eaten' : 'not eaten yet'}">${tick(x)}</button></div>`; }).join(orr) + (on || many ? '' : `<button class="row more" data-open="swap" data-x="${s}">${icon('swap')}<b>Swap this meal</b></button>`);
      rest = l.filter((x) => x !== on);
    } else if (w === 'hybrid' && !l.length) top = (many ? '<p class="sby">Suggested by your coach</p>' : '') + o.map(sug).join(orr);
    else if (w === 'hybrid' && many && on) { top = [item(on), ...o.map((k, i) => (k === on.meal ? '' : sug(k, i))).filter(Boolean)].join(orr); rest = l.filter((x) => x !== on); }
    return `<section class="meal">${head(n, `<p class="mut">${l.length ? `${fmt(t.kcal)} cal` : many && w !== 'flex' ? 'Choose one' : ''}</p>${l.length ? `<button class="ib flat" data-open="slotmore" data-x="${s}" aria-label="More for ${n.toLowerCase()}">${icon('dots')}</button>` : ''}`)}<div class="panel">${top}${rest.map(item).join('')}${plus(s)}</div></section>`;
  }).join('');
}
export function diary() {
  const e = eaten(L.day), left = GOAL.kcal - Math.round(e.kcal), past = L.day < TODAY, over = left < -100, fin = L.done.has(L.day), nx = L.day === TODAY ? nextMeal() : -1;
  $('.dd span', v).textContent = `${nameOf(L.day)}, ${dec(L.day)}`; const [a, b] = $$('.top .ib', v); a.disabled = L.day <= TODAY - 7; b.disabled = L.day >= TODAY;
  count($('[data-left]', v), past ? Math.round(e.kcal) : Math.abs(left)); $('.say .sub', v).textContent = past ? `of ${fmt(GOAL.kcal)} cal eaten` : left < 0 ? `cal over ${fmt(GOAL.kcal)}` : `cal left of ${fmt(GOAL.kcal)}`; const bare = L.plan === 'none'; if (bare) { count($('[data-left]', v), Math.round(e.kcal)); $('.say .sub', v).textContent = 'cal eaten'; } v.classList.toggle('bare', bare); $('.why', v).textContent = bare ? 'No target yet' : [2, 6].includes(wkOf(L.day)) ? 'Rest day target' : 'Training day target';
  $('.rg', v).style.setProperty('--p', bare ? 0 : clamp(e.kcal / GOAL.kcal, 0, 1)); const last = dayLog().filter((x) => x.meal || x.photo).at(-1), show = nx >= 0 ? planFor(L.day)[nx] : last?.photo || last?.meal;
  lens.forEach((n) => { n.innerHTML = show && mode() !== 'flex' ? `<img src="img/f-${show}.webp" alt="">` : bare ? icon('fork') : `<b>${Math.round(e.kcal / GOAL.kcal * 100)}<small>%</small></b>`; });
  fillThree($('.macros', v), e); $('.fibre', v).hidden = !L.fibre || bare; $('.guide2', v).hidden = $('[data-sup]', v).hidden = bare; $('.lists [data-go=grocery]', v).hidden = L.plan !== 'full';
  const [nt, nb] = noplan(); $('[data-noplan]', v).innerHTML = L.plan === 'full' ? '' : `<section class="panel soon"><h2>${nt}</h2><p>${nb}</p><button class="btn w" data-go="library">Browse meal library</button></section>`; $('.fibre b', v).textContent = `${Math.round(e.fib)} of ${FIBRE} g`; $('.fibre u', v).style.transform = `scaleX(${clamp(e.fib / FIBRE, 0, 1)})`;
  slots();
  $('[data-end]', v).innerHTML = `<section class="panel">${mode() === 'flex' ? '' : row(pic('calendar-i'), 'Eating from another day?', 'Tick any meal from this week\'s plan', go_, 'data-open="another"')}${dayLog(L.day - 1)?.length ? row(pic('copy'), 'Copy yesterday', `${dayLog(L.day - 1).length} foods, ${fmt(eaten(L.day - 1).kcal)} cal`, go_, 'data-act="copyday"') : ''}</section>
    ${fin ? `<div class="fin">${icon('check')}<p><b>${past ? 'Day finished' : 'Today is finished'}</b>${L.day >= TODAY - 4 ? 'You can still change it.' : 'Changes no longer count for points.'}</p><button class="lk" data-open="finish">Summary</button></div>` : bare ? '' : `<button class="btn w xl" data-open="finish" ${dayLog().length ? '' : 'disabled'}>Finish day</button>`}`;
  $('[data-pn]', v).textContent = `${P.filter((p) => p.on).length} of ${P.length} taken`; $('[data-pills]', v).innerHTML = P.map((p, i) => `<button class="row" data-act="pill" data-x="${i}" aria-pressed="${p.on}"><span class="tx"><b>${p.t}</b><small>${p.dose}</small>${p.note ? `<small class="nt">${p.note}</small>` : ''}${dots([...p.week, p.on])}</span>${tick(p.on)}</button>`).join('');
}
SHOW.nutrition = diary; WATCH.push(() => { if (S.view === 'nutrition') diary(); });
export const toDay = (n, way = 0) => { L.day = clamp(n, TODAY - 7, TODAY); diary(); if (way) [$('.fuel', v), $('.floor', v)].forEach((e) => move(e, [{ opacity: 0.2, transform: `translateX(${way * 18}px)` }, { opacity: 1, transform: 'none' }], 320)); };
Object.assign(ACT, {
  dday: (x) => { toDay(L.day + +x, +x); buzz(); }, today_: (x) => { shut(); toDay(num(x)); }, pill: (x) => { P[+x].on = !P[+x].on; diary(); buzz(); }, addto: (x) => OPEN.add(x),
  copyday: () => { const l = dayLog(L.day - 1).map((x) => ({ ...structuredClone(x), id: x.id + 9000 + Math.random(), talk: undefined })), d = L.day; add(l, d); changed(); undo(`${l.length} foods copied`, () => { l.forEach((x) => drop(x.id, d)); changed(); }); },
  delitem: (x) => { const d = L.day, i = dayLog(d).find((q) => q.id === +x); shut(); const [e, at] = drop(i.id, d); changed(); undo(`${e.name} deleted`, () => { dayLog(d).splice(at, 0, e); changed(); }); },
});
OPEN.pickday = () => ask(`<h2>Go to a day</h2><p class="mut">You can log up to 7 days back.</p>${month(date(L.day), 'today_', (s) => { const n = num(s); return { off: n < TODAY - 7 || n > TODAY, c: n === L.day ? 'sel' : '', more: n <= TODAY && n >= TODAY - 7 ? `<u class="nd ${dotOf_(n)}"></u>` : '' }; })}<p class="key"><u class="nd nf"></u>On target<u class="nd nh"></u>Logged<u class="nd nn"></u>Not logged</p>`);


/* swipe a food to the left to delete it */
{ let r = null; v.addEventListener('pointerdown', (e) => { const el = e.target.closest('.item'); $$('.item.out', v).forEach((o) => { if (o !== el) { o.classList.remove('out'); o.style.transform = ''; } }); if (el) r = { el, x: e.clientX, y: e.clientY, on: false, from: el.classList.contains('out') ? -92 : 0 }; });
  addEventListener('pointermove', (e) => { if (!r) return; const dx = (e.clientX - r.x) / S.z; if (!r.on) { if (Math.abs(e.clientY - r.y) > 9) { r = null; return; } if (Math.abs(dx) < 7) return; r.on = true; r.el.style.transition = 'none'; } r.to = clamp(r.from + dx, -112, 0); r.el.style.transform = `translate3d(${r.to}px,0,0)`; });
  const end = () => { if (!r) return; const q = r; r = null; if (!q.on) return; q.el.style.transition = ''; const out = q.to < -46; q.el.classList.toggle('out', out); q.el.style.transform = out ? 'translate3d(-92px,0,0)' : ''; const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; v.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => v.removeEventListener('click', stop, true), 60); }; addEventListener('pointerup', end); addEventListener('pointercancel', end); }
/* hold a food to move or copy it */
{ let t; const off = () => clearTimeout(t); v.addEventListener('pointerdown', (e) => { const el = e.target.closest('.item'); off(); if (el) t = setTimeout(() => { buzz(18); OPEN.shiftfood(el.dataset.x); const stop = (q) => { q.stopPropagation(); q.preventDefault(); }; v.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => v.removeEventListener('click', stop, true), 500); }, 480); }); ['pointerup', 'pointermove', 'pointercancel'].forEach((n) => addEventListener(n, (e) => { if (n !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 3) off(); })); }

/* move or copy: to another meal, or to other days */
const M = { id: 0, slot: null, days: new Set() };
const week = () => Array.from({ length: 8 }, (_, i) => TODAY - 7 + i).map((n) => `<button data-act="todayset" data-x="${n}" aria-pressed="${M.days.has(n)}" aria-label="${DAYS[wkOf(n)]}, December ${n}"><small>${DAYS[wkOf(n)].slice(0, 3)}</small><b>${n}</b></button>`).join('');
OPEN.shiftfood = (x) => { const e = get(+x); Object.assign(M, { id: e.id, slot: null, days: new Set() }); ask(`<h2>${safe(e.name)}</h2><p class="mut">${e.at}, ${fmt(e.kcal)} cal</p><h3>Move to another meal</h3>${pills(SLOTNAMES.map((n, i) => [`${i}`, n]), [`${e.slot}`], 'moveslot', 'Meal')}<h3>Copy to other days</h3><div class="fortnight">${week()}</div>${btn('w xl', 'Copy', 'data-act="copyto" disabled')}`); };
OPEN.slotmore = (s) => { const l = slotLog(+s), n = SLOTNAMES[+s]; ask(`<h2>${n}</h2><p class="mut">${l.length} ${l.length === 1 ? 'food' : 'foods'}, ${fmt(total(l).kcal)} cal</p><div class="lines">${row(pic('heart'), 'Save as meal', 'Log all of it with one tap next time', go_, `data-open="savemeal" data-x="${s}"`)}${row(pic('copy'), 'Copy to other days', 'Pick one day or more', go_, `data-open="copyslot" data-x="${s}"`)}</div>`); };
OPEN.copyslot = (s) => { Object.assign(M, { id: 0, slot: +s, days: new Set() }); ask(`<h2>Copy ${SLOTNAMES[+s].toLowerCase()} to</h2><p class="mut">Every food in it is copied.</p><div class="fortnight">${week()}</div>${btn('w xl', 'Copy', 'data-act="copyto" disabled')}`); };
Object.assign(ACT, {
  moveslot: (x) => { const e = get(M.id); shut(); e.slot = +x; if (e.on) e.on = optsFor(L.day, +x).includes(e.meal); changed(); toast(`Moved to ${SLOTNAMES[+x].toLowerCase()}`); }, todayset: (x, b) => { const n = +x; if (M.days.has(n)) M.days.delete(n); else M.days.add(n); press(b, M.days.has(n)); const w = $('.btn.xl', sheet); w.disabled = !M.days.size; w.textContent = M.days.size > 1 ? `Copy to ${M.days.size} days` : 'Copy'; buzz(); },
  copyto: () => { const src = M.id ? [get(M.id)] : slotLog(M.slot); M.days.forEach((n) => add(src.map((x) => ({ ...structuredClone(x), id: Math.random() * 1e9 | 0, talk: undefined })), n)); shut(); changed(); toast(M.days.size > 1 ? `Copied to ${M.days.size} days` : `Copied to ${nameOf([...M.days][0]).toLowerCase()}`); },
});

/* a plan meal from another day */
let from = 3; const other = () => { $('[data-plan]', sheet).innerHTML = SLOTNAMES.flatMap((_, s) => optsOf(from, s).map((k, o, l) => [k, s, l.length > 1])).map(([k, s, c]) => { const m = MEALS[k], on = slotLog(s).some((x) => x.meal === k); return `<div class="row"><button class="hit" data-open="recipe" data-x="${k}">${thumb(k)}<span class="tx"><b>${m.name}</b><small>${SLOTNAMES[s]}${c ? ', choose one' : ''}, ${m.kcal} cal</small></span></button><button class="tk" data-act="eatfrom" data-x="${s}|${k}" aria-pressed="${on}" aria-label="I ate ${m.name}">${tick(on)}</button></div>`; }).join(''); };
OPEN.another = () => { from = (wkOf(L.day) + 6) % 7; ask(`<h2>Eating from another day?</h2><p class="mut">Tick what you ate. It counts for ${nameOf(L.day).toLowerCase()} and stays on plan.</p><div class="days flat">${DAYS.map((d, i) => `<button data-act="fromday" data-x="${i}" aria-pressed="${i === from}" aria-label="${d}"><i>${d[0]}</i></button>`).join('')}</div><h3 data-dn>${DAYS[from]}</h3><div class="lines" data-plan></div>`, { tall: true }); other(); };
Object.assign(ACT, { fromday: (x, b) => { from = +x; only(b); $('[data-dn]', sheet).textContent = DAYS[from]; other(); buzz(); }, eatfrom: (x) => { const [s, k] = x.split('|'), was = slotLog(+s).find((q) => q.meal === k); if (was) drop(was.id); else put(+s, ofMeal(+s, k), L.day, optsOf(from, +s)); buzz(18); changed(); other(); toast(was ? `${MEALS[k].name} taken off` : `${SLOTNAMES[+s]} logged`); } });

/* a comment on one food: it stays here and never goes into the chat */
const talk = (e) => (e.talk || []).map(([who, t, w]) => `<div class="com">${face(who, 's')}<div><p><b>${who === 'Maya' ? 'You' : who}</b>${safe(t)}</p><small>${w}</small></div></div>`).join('');
OPEN.comment = (x) => { const e = get(+x) || Object.values(L.log).flat().find((q) => q.id === +x); ask(`<h2>Comment for Taylor</h2><p class="mut">It stays with this food. It is not a chat message.</p><div class="about">${line(e)}</div><div data-talk>${talk(e)}</div><form class="write" data-id="${x}"><input type="text" placeholder="${e.talk ? 'Reply' : 'e.g. Family dinner, not sure of the portion'}" aria-label="Comment" autocomplete="off"><button class="rb w" aria-label="Send">${icon('up')}</button></form>`, { tall: true });
  $('.write', sheet).addEventListener('submit', (q) => { q.preventDefault(); const i = $('input', q.target), t = i.value.trim(); if (!t) { i.focus(); return; } (e.talk ??= []).push(['Maya', t, 'Just now']); i.value = ''; $('[data-talk]', sheet).innerHTML = talk(e); changed(); toast('Taylor gets a notification'); }); };

/* finishing the day */
const confetti = () => { if (calm.matches) return; const b = document.createElement('div'); b.className = 'rain'; b.innerHTML = Array.from({ length: 26 }, (_, i) => `<img src="img/mini-${['now', 'lit', 'now', 'late'][i % 4]}.webp" alt="" style="left:${(i * 37) % 100}%;--w:${18 + (i * 7) % 22}px;--dl:${(i * 61) % 700}ms;--sp:${(i % 2 ? 1 : -1) * (120 + (i * 53) % 260)}deg">`).join(''); $('.app').append(b); setTimeout(() => b.remove(), 3400); };
OPEN.finish = () => {
  const n = L.day, first = !L.done.has(n), e = eaten(n), h = hits(e), all = h.kcal && h.p && h.c && h.f, d = Math.round(e.kcal - GOAL.kcal), near = Math.abs(d) < 3 ? 'right on your calories' : `${Math.abs(d)} cal ${d < 0 ? 'under' : 'over'}`; L.done.add(n); changed();
  const r = (k, t, u) => `<div class="row"><span class="ck${h[k] ? ' on' : ''}"><img src="img/mini-dim.webp" alt=""><img class="b" src="img/mini-lit.webp" alt="">${icon('check')}</span><span class="tx"><b>${t}</b><small>${h[k] ? 'On target' : k === 'p' ? 'Under target' : e[k] > GOAL[k] ? 'Over target' : 'Under target'}</small></span><em>${fmt(Math.round(e[k]))}<small> of ${fmt(GOAL[k])}${u}</small></em></div>`;
  ask(`<h2>${all ? 'Every target hit' : h.p ? `Protein hit, ${near}` : near[0].toUpperCase() + near.slice(1)}</h2><p class="mut">${nameOf(n)} is finished. You can still change it until December ${n + 4}.</p><div class="lines tight">${r('kcal', 'Calories', '')}${r('p', 'Protein', ' g')}${r('c', 'Carbs', ' g')}${r('f', 'Fat', ' g')}</div>${all ? `<div class="won">${icon('cup')}<p><b>+5 points</b>December Reps, for a day on target</p></div>` : ''}<div class="note still">${face('Taylor')}<span class="tx"><b>From your coach</b><span>${all ? 'That is exactly how a training day should look.' : 'One day never decides it. Have breakfast ready for tomorrow.'}</span></span></div>${btn('w xl', 'Done', 'data-act="shut"')}`, { tall: S.H < 760 }); if (all && first) { buzz([20, 60, 40]); confetti(); }
};
RESET.push(() => { P.forEach((p, i) => { p.on = !!PILLS[i].on; }); });
