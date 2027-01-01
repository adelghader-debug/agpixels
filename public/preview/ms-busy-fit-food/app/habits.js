// Habits and water. The bottle fills with the day, and a habit day is a plate that is lit as far as the habits are done.
import { HABITS, HABITWEEK, WATER, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { XA, S, ACT, OPEN, go, SHOW, RESET, WATCH, changed, view, backBar, head, tick, press, seg, slide, icon, fmt, clamp, buzz, move, count, toast } from './core.js';
import { L, TODAY, allMeals, reached, eaten, goal } from './log.js';
import { C, shows } from './cycle.js';
import { NOW } from './cal.js';
export const H = { on: [], ml: 0, unit: 'ml', past: false }, OZ = 29.5735;
const reset = () => Object.assign(H, { on: HABITS.map((h) => !!h.on), ml: WATER.ml, unit: 'ml', past: false }); reset();
// some habits tick themselves: from the food log, or when she logged how she feels. That last one is only there when she tracks her cycle
const felt = () => { const g = C.logs[NOW]; return !!g && !!(g.flow || g.energy || g.sleep || g.note || Object.keys(g.sym || {}).length); }, AUTO = { meals: () => allMeals(TODAY), protein: () => reached(TODAY), feel: felt };
export const mine = () => HABITS.map((h, i) => i).filter((i) => !HABITS[i].cycle || shows()), isOn = (i) => (HABITS[i].auto ? AUTO[HABITS[i].auto]() : H.on[i]);
export const full = () => H.ml >= WATER.goal, habitsDone = () => mine().filter(isOn).length + full(), howMany = () => mine().length + 1, everyHabit = () => habitsDone() === howMany();
export const inMl = (ml, u = H.unit) => (u === 'ml' ? fmt(ml) : fmt(ml / OZ));
const streak = (i) => { const h = HABITS[i], on = isOn(i), left = h.auto === 'protein' && !on && L.plan !== 'none' ? `${Math.max(0, Math.round(goal(TODAY).p - eaten(TODAY).p))} g to go, ` : ''; return `${left}${h.n + (on && !h.on ? 1 : 0)}-day streak${h.auto ? ', ticks itself' : ''}`; };
// the liquid stands this high in the picture of the bottle, in its own 220 x 400 points
const level = (ml) => (1111 / 3 - (8 + 262 * clamp(ml / WATER.goal, 0, 1.02)));
const filled = (ml) => `${(100 - clamp(ml / WATER.goal, 0, 1) * 92).toFixed(1)}%`;
export const jug = (ml, cls = '') => `<span class="cup ${cls}" style="--up:${filled(ml)}"><i></i></span>`;
export const waterRow = () => `<div class="row water"><button class="hit" data-go="water" aria-label="Water, open the tracker">${jug(H.ml, 'live')}<span class="tx"><b>Water</b><small data-mls></small></span></button><button class="rb" data-act="ml" data-x="-1" aria-label="Less water"${H.ml > 0 ? '' : ' disabled'}>${icon('minus')}</button><button class="rb w" data-act="ml" data-x="1" aria-label="More water">${icon('plus')}</button></div>`;
export const habitRows = () => mine().map((i) => { const h = HABITS[i], on = isOn(i); return `<button class="row" data-act="habit" data-x="${i}" aria-pressed="${on}"><span class="ic">${icon(h.i)}</span><span class="tx"><b>${h.t}</b><small data-streak="${i}">${streak(i)}</small></span>${tick(on)}</button>`; }).join('');

/* the habits screen */
const letters = DAYS.map((d) => d[0]);
view('habits', 'Habits', `${backBar('Habits', '', 'Daily devotion')}<div class="say"><p class="huge fl">${icon('flame')}<span data-hs>8</span><small>day streak</small></p><p class="sub">A day counts when every habit is done.</p></div><div class="shares"></div>`,
  `<div class="dl" aria-hidden="true">${letters.map((l, i) => `<span class="${i === 3 ? 'sel' : ''}">${l}</span>`).join('')}</div>${head('Today', '<p class="mut" data-hab></p>')}<div class="panel" data-rows></div>`);
const shares = () => letters.map((_, i) => { const k = howMany(), n = i < 3 ? Math.round(HABITWEEK[i] * k) : i === 3 ? habitsDone() : 0; return `<span role="img" aria-label="${DAYS[i]}, ${i > 3 ? 'still to come' : `${n} of ${k} habits done`}" class="${i > 3 ? 'off' : ''}" style="--p:${n / k}"><img class="r" src="img/mini-dim.webp" alt=""><img src="img/mini-dim.webp" alt=""><img class="lit" src="img/mini-${i === 3 ? 'now' : 'lit'}.webp" alt=""></span>`; }).join('');

/* the water screen */
view('water', 'Water', `${backBar('Water', `<button class="ib" data-act="past" aria-label="Last 7 days" aria-pressed="false">${icon('clock')}</button>`, 'Hydration')}<div class="say"><p class="huge"><span data-w></span><small data-wu></small></p><p class="sub" data-wg></p></div><div class="unitseg">${seg([['ml', 'ml'], ['oz', 'oz']], 'ml', 'wunit', 'Unit')}</div><div class="glass"><i class="cs"></i><div class="globe"><div class="lvl2"><svg class="wv b" viewBox="0 0 800 40" preserveAspectRatio="none"><path d="M0 20Q50 0 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20V40H0Z"/></svg><svg class="wv" viewBox="0 0 800 40" preserveAspectRatio="none"><path d="M0 20Q50 0 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20V40H0Z"/></svg></div></div></div>`,
  `<div class="pour"><button class="rb" data-act="ml" data-x="-1" aria-label="Less water">${icon('minus')}</button><button class="btn w" data-act="ml" data-x="1"></button><button class="btn g" data-act="ml" data-x="2"></button><button class="btn g" data-act="ml" data-x="3"></button></div><form class="own"><input type="text" inputmode="numeric" maxlength="4" placeholder="Custom amount" aria-label="Custom amount"><span data-wu></span><button class="btn g s">Add</button></form><div class="week7" hidden></div>`);
const w = $('#water');
export function water() {
  $('.huge', w).classList.toggle('xa-lg', H.unit === 'ml' && H.ml >= 10000); const u = H.unit, y = level(H.ml), s = $$('.cup.live'); s.forEach((j) => j.style.setProperty('--up', filled(H.ml))); $('.lvl2', w).style.transform = `translateY(${(100 - clamp(H.ml / WATER.goal, 0, 1) * 92).toFixed(1)}%)`; $('.globe', w).classList.toggle('dry', H.ml <= 0);
  $$('[data-mls]').forEach((e) => { e.textContent = full() ? `Goal reached, ${WATER.streak + 1}-day streak` : `${inMl(H.ml)} of ${inMl(WATER.goal)} ${u}`; });
  count($('[data-w]', w), u === 'ml' ? H.ml : Math.round(H.ml / OZ), 500); $$('[data-wu]', w).forEach((e) => { e.textContent = u; }); $('[data-wg]', w).textContent = full() ? `Goal reached. ${WATER.streak + 1}-day streak` : `of ${inMl(WATER.goal)} ${u}, ${Math.round(H.ml / WATER.goal * 100)}% of the daily goal`;
  $$('.pour .btn', w).forEach((e, i) => { e.textContent = `+${u === 'ml' ? 250 * (i + 1) : 8 * (i + 1)} ${u}`; e.disabled = H.ml >= MOST; }); $$('[data-act=ml][data-x="-1"]').forEach((e) => { e.disabled = H.ml <= 0; });
  if (H.past) $('.week7', w).innerHTML = `${head('Last 7 days', `<p class="mut">Goal ${inMl(WATER.goal)} ${u}</p>`)}<div class="jugs">${[...WATER.week, ['Today', H.ml]].map(([d, m]) => `<p>${jug(m)}<b>${inMl(m)}</b>${d}</p>`).join('')}</div><p class="mut xa-amt">Amounts in ${u}</p>`;
}
export function habits() {
  const n = habitsDone(), k = howMany(); $$('[data-hab]').forEach((e) => { e.textContent = `${n} of ${k} done`; }); $$('[data-rows],[data-hrows]').forEach((e) => { if (e.children.length && e.children.length !== k) e.innerHTML = waterRow() + habitRows(); }); $$('[data-act="habit"]').forEach((b) => { const i = +b.dataset.x; press(b, isOn(i)); $('.ck', b).classList.toggle('on', isOn(i)); const t = $('[data-streak]', b); if (t) t.textContent = streak(i); }); $('[data-hs]').textContent = XA.streak ?? (n === k ? 9 : 8); $('.shares').innerHTML = shares();
}
const MOST = 24750, pourBy = (ml) => { const was = full(); H.ml = clamp(H.ml + ml, 0, MOST); buzz(); changed(); if (!was && full()) { toast('Water goal reached'); if (S.view === 'water') XA.party?.(); buzz([20, 60, 40]); const j = $('.globe', w); move(j, [{ transform: 'none' }, { transform: 'translateY(-9px)' }, { transform: 'none' }, { transform: 'translateY(-3px)' }, { transform: 'none' }], 620); } };
ACT.ml = (x) => pourBy((H.unit === 'ml' ? 250 : 8 * OZ) * +x);
ACT.wunit = (x, b) => { H.unit = x; slide(b); $('.own input', w).value = ''; $('[data-w]', w).removeAttribute('data-v'); water(); };
ACT.past = (x, b) => { H.past = !H.past; press(b, H.past); $('.week7', w).hidden = !H.past; water(); if (H.past) $('.week7', w).scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' }); };
// a habit that ticks itself takes her to the place where it is done
ACT.habit = (x) => { const h = HABITS[+x]; if (h.auto === 'feel') { OPEN.feel(); return; } if (h.auto) { if (isOn(+x)) toast(h.auto === 'meals' ? 'Every meal of today is logged' : 'You reached your protein today'); else { L.day = TODAY; go('nutrition'); } return; } H.on[+x] = !H.on[+x]; buzz(); changed(); if (everyHabit()) toast('Every habit done. 9 days in a row'); };
$('.own', w).addEventListener('submit', (e) => { e.preventDefault(); const i = $('input', e.target), n = parseInt(i.value.replace(/\D/g, ''), 10); if (!n) { i.focus(); return; } i.value = ''; i.blur(); pourBy(H.unit === 'ml' ? n : n * OZ); });
WATCH.push(water, habits); RESET.push(() => { reset(); $('.week7', w).hidden = true; press($('[data-act=past]', w), false); slide($('.unitseg button', w)); });
SHOW.habits = () => { if (!$('#habits [data-rows]').children.length) $('#habits [data-rows]').innerHTML = waterRow() + habitRows(); water(); habits(); };
SHOW.water = ({ back: b } = {}) => { size(); water(); if (!b && S.trail.at(-1) === 'today') S.trail.push('habits'); };
export function size() { const h = $('.hero', w), top = $('.say', w).offsetTop + $('.say', w).offsetHeight, edge = clamp(S.H - 262, 330, 580), s = Math.min(1, (edge - top - 14) / 268); h.style.height = `${edge}px`; $('.glass', w).style.transform = `translate3d(-50%,0,0) scale(${s.toFixed(3)})`; }
