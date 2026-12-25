// Habits and water. On Habits the line stands as high as the day is done; on Water it is the surface, and its dot can be pulled up and down.
import { HABITS, HABITWEEK, WATER, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, SHOW, RESET, SIZED, WATCH, SHAPE, changed, view, backBar, head, tick, press, seg, slide, icon, fmt, clamp, buzz, count, toast, line, bend, low, held } from './core.js';
import { hill, flow, on } from './curve.js';
import { bars } from './medal.js';
export const H = { on: [], ml: 0, unit: 'ml', past: false }, OZ = 29.5735;
const reset = () => Object.assign(H, { on: HABITS.map((h) => !!h.on), ml: WATER.ml, unit: 'ml', past: false }); reset();
export const full = () => H.ml >= WATER.goal, habitsDone = () => H.on.filter(Boolean).length + full();
export const inMl = (ml, u = H.unit) => (u === 'ml' ? fmt(ml) : fmt(ml / OZ));
const streak = (i) => `${HABITS[i].n + (H.on[i] && !HABITS[i].on ? 1 : 0)}-day streak`;
export const waterRow = () => `<div class="row water"><button class="hit" data-go="water" aria-label="Water, open the tracker"><span class="ic cup"><i></i>${icon('drop')}</span><span class="tx"><b>Water</b><small data-mls></small></span></button><button class="rb" data-act="ml" data-x="-1" aria-label="Less water">${icon('minus')}</button><button class="rb w" data-act="ml" data-x="1" aria-label="More water">${icon('plus')}</button></div>`;
export const habitRows = () => HABITS.map((h, i) => `<button class="row" data-act="habit" data-x="${i}" aria-pressed="${H.on[i]}"><span class="ic">${icon(h.i)}</span><span class="tx"><b>${h.t}</b><small data-streak="${i}">${streak(i)}</small></span>${tick(H.on[i])}</button>`).join('');

/* the habits screen */
const letters = DAYS.map((d) => d[0]);
view('habits', 'Habits', `${backBar('Habits')}<div class="say"><p class="huge"><span data-hs>8</span><small>day streak</small></p><p class="sub">A day counts when every habit is done.</p></div><div class="slot"></div>`,
  `<div class="dl" aria-hidden="true">${letters.map((l, i) => `<span class="${i === 3 ? 'sel' : ''}">${l}</span>`).join('')}</div>${head('Today', '<p class="mut" data-hab></p>')}<div class="panel" data-rows></div>`);
// today is a dip in the line. Every habit fills it a little, and on a complete day the line runs level
SHAPE.habits = (edge) => { const k = S.k, at = (i) => (45 + 50 * i) * k, h = $('#habits .slot').offsetHeight - 42 * k, done = (i) => (i === 3 ? habitsDone() : HABITWEEK[i] ?? 4); return hill(flow(Array.from({ length: 11 }, (_, n) => [at(n - 2), edge - 14 * k - h * done(n - 2) / 4]), 17 * k), { b: on(at(3)), u: on(at(3)), c: habitsDone() === 4 ? 1 : 0 }); };

/* the water screen */
view('water', 'Water', `${backBar('Water', `<button class="ib" data-act="past" aria-label="Last 7 days" aria-pressed="false">${icon('clock')}</button>`)}<div class="say"><p class="huge"><span data-w></span><small data-wu></small></p><p class="sub" data-wg></p></div><div class="unitseg">${seg([['ml', 'ml'], ['oz', 'oz']], 'ml', 'wunit', 'Unit')}</div><div class="slot tank" data-late="420"><p class="best"><span></span></p><i class="hold"></i></div>`,
  `<div class="pour"><button class="rb" data-act="ml" data-x="-1" aria-label="Less water">${icon('minus')}</button><button class="btn w" data-act="ml" data-x="1"></button><button class="btn g" data-act="ml" data-x="2"></button><button class="btn g" data-act="ml" data-x="3"></button></div><form class="own"><input type="text" inputmode="numeric" maxlength="4" placeholder="Custom amount" aria-label="Custom amount"><span data-wu></span><button class="btn g s">Add</button></form><div class="week7" hidden></div>`);
const w = $('#water'), tank = $('.tank', w);
export function water() {
  const u = H.unit, part = clamp(H.ml / WATER.goal, 0, 1); $$('.cup i').forEach((e) => { e.style.transform = `scaleY(${part})`; }); if (S.view === 'water') line.wake();
  $$('[data-mls]').forEach((e) => { e.innerHTML = full() ? `Goal reached, <span class="nb">${WATER.streak + 1}-day streak</span>` : `${inMl(H.ml)} of ${inMl(WATER.goal)} ${u}`; });
  count($('[data-w]', w), u === 'ml' ? H.ml : Math.round(H.ml / OZ), 500); $$('[data-wu]', w).forEach((e) => { e.textContent = u; }); $('.tank .best span', w).textContent = `Goal ${inMl(WATER.goal)} ${u}`; tank.classList.toggle('full', full()); $('[data-wg]', w).textContent = full() ? `Goal reached. ${WATER.streak + 1}-day streak` : `of ${inMl(WATER.goal)} ${u}, ${Math.round(H.ml / WATER.goal * 100)}% of the daily goal`;
  $$('.pour .btn', w).forEach((e, i) => { e.textContent = `+${u === 'ml' ? 250 * (i + 1) : 8 * (i + 1)} ${u}`; });
  if (H.past) $('.week7', w).innerHTML = `${head('Last 7 days', `<p class="mut">Goal ${inMl(WATER.goal)} ${u}</p>`)}${bars([...WATER.week, ['Today', H.ml]].map(([d, m]) => [d, m, inMl(m)]), `Water on the last seven days`)}`;
}
export function habits() {
  const n = habitsDone(); $$('[data-hab]').forEach((e) => { e.textContent = `${n} of 4 done`; }); $$('[data-act="habit"]').forEach((b) => { const i = +b.dataset.x; press(b, H.on[i]); const t = $('[data-streak]', b); if (t) t.textContent = streak(i); }); $('[data-hs]').textContent = n === 4 ? 9 : 8; if (S.view === 'habits') bend(620);
}
const setTo = (ml) => { const was = full(); H.ml = clamp(ml, 0, 6000); changed(); if (!was && full()) { toast('Water goal reached'); buzz([20, 60, 40]); } }, pourBy = (ml) => { buzz(); setTo(H.ml + ml); };
ACT.ml = (x) => pourBy((H.unit === 'ml' ? 250 : 8 * OZ) * +x);
ACT.wunit = (x, b) => { H.unit = x; slide(b); $('[data-w]', w).removeAttribute('data-v'); water(); };
ACT.past = (x, b) => { H.past = !H.past; press(b, H.past); $('.week7', w).hidden = !H.past; water(); if (H.past) $('.week7', w).scrollIntoView({ block: 'end', behavior: calm.matches ? 'auto' : 'smooth' }); };
ACT.habit = (x, b) => { H.on[+x] = !H.on[+x]; buzz(); changed(); if (habitsDone() === 4) toast('Every habit done. 9 days in a row'); };
$('.own', w).addEventListener('submit', (e) => { e.preventDefault(); const i = $('input', e.target), n = parseInt(i.value.replace(/\D/g, ''), 10); if (!n) { i.focus(); return; } i.value = ''; i.blur(); pourBy(H.unit === 'ml' ? n : n * OZ); });
WATCH.push(water, habits); RESET.push(() => { reset(); $('.week7', w).hidden = true; press($('[data-act=past]', w), false); slide($('.unitseg button', w)); });
SHOW.habits = () => { $('#habits .slot').style.height = `${Math.round(clamp(S.H * 0.17, 104, 148) * S.k)}px`; if (!$('#habits [data-rows]').children.length) $('#habits [data-rows]').innerHTML = waterRow() + habitRows(); water(); habits(); };
SIZED.push(() => { if (S.view === 'habits') SHOW.habits(); });

/* the surface: it rises with the amount, sways when something is poured in, and comes to rest */
const hold = $('.hold', tank), Q = { y: 0, v: 0, a: 4, t: 0, ph: 0.6, top: 0, low: 0, pull: null };
const level = (ml) => Q.low + (Q.top - Q.low) * clamp(ml / WATER.goal, 0, 1.06);
export function size() { const k = S.k, h = $('.hero', w), say = $('.say', w), top = say.offsetTop + say.offsetHeight, edge = clamp(S.H - 186, 330, 580); h.style.height = `${edge}px`; tank.style.top = `${top}px`; tank.style.height = `${edge - top}px`; Q.top = top + 58 * k; Q.low = edge - 30 * k; tank.classList.toggle('slim', edge - top < 200 * k); $('.best', tank).style.transform = `translateY(${Q.top - top}px)`; }
function surface(now) {
  const dt = Math.min(0.034, Math.max(0, (now - Q.t) / 1000)), k = S.k, edge = low(w), to = Q.pull ?? level(H.ml); Q.t = now; for (let i = 0; i < 4; i++) { Q.v += ((to - Q.y) * (Q.pull === null ? 60 : 420) - Q.v * (Q.pull === null ? 13 : 36)) * dt / 4; Q.y += Q.v * dt / 4; }
  const stir = 4 + Math.min(13, Math.abs(Q.v) * 0.075); Q.a += (stir - Q.a) * (stir > Q.a ? 0.16 : 1 - Math.exp(-dt * 1.5)); const run = clamp((Q.a - 4.05) / 1.6, 0, 1); Q.ph += dt * 2.6 * run;
  const y = (x) => Q.y + Q.a * k * (0.62 * Math.sin(x / (58 * k) + Q.ph) + 0.38 * Math.sin(x / (35 * k) - Q.ph * 1.35 + 1)), x = S.W / 2; hold.style.transform = `translate3d(${x}px,${y(x) - tank.offsetTop}px,0)`;
  return { ...hill(y, { edge, u: 0.5, sea: 1, c: full() ? 1 : 0 }), live: run > 0 || Math.abs(Q.v) > 0.4 || Math.abs(to - Q.y) > 0.3 };
}
SHAPE.water = () => surface; SHOW.water = () => { size(); if (S.live) Object.assign(Q, { a: 11, v: 0, y: level(H.ml) + 26 * S.k }); else Object.assign(Q, { a: 4, v: 0, y: level(H.ml) }); water(); }; SIZED.push(() => { if (S.view === 'water') { size(); Object.assign(Q, { a: 4, v: 0, y: level(H.ml) }); bend(0); } });
{ let y0 = null, ml0 = 0; const stop = () => { if (y0 === null) return; y0 = null; Q.pull = null; held(false); line.wake(); };
  hold.addEventListener('pointerdown', (e) => { y0 = e.clientY; ml0 = H.ml; held(true); tank.classList.add('pulled'); }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, stop));
  addEventListener('pointermove', (e) => { if (y0 === null) return; const one = H.unit === 'ml' ? 50 : 2 * OZ, ml = clamp(ml0 + (y0 - e.clientY) / S.z / (Q.low - Q.top) * WATER.goal, 0, WATER.goal * 1.06), near = Math.round(ml / one) * one; Q.pull = level(ml); if (near !== H.ml) { buzz(4); setTo(near); } line.wake(); }); }
