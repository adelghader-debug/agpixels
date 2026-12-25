// Today: the week is the line, one hill for every workout. Everything else for the day lies below it.
import { WEEK, NOTE, ALSO, GOAL, MEALS, BADGES, RACE, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, WATCH, SHAPE, view, views, go, head, link, row, pic, icon, btn, fmt, count, clamp, buzz, move, toast, press, face, go_, scrub, line, bend, app } from './core.js';
import { hill, range, lift, ride, span, on, xs, PAD, OUT } from './curve.js';
import { medal, strip } from './medal.js';
import { H, waterRow, habitRows } from './habits.js';
import { eaten, SLOT, thumb } from './food.js';
import { WATER } from './data.js';
const v = view('today', 'Today', `<div class="top"><button class="av" data-go="settings" aria-label="Your profile and settings">M</button><svg class="logo" aria-hidden="true"><use href="#m"/></svg><button class="ib" data-open="news" aria-label="Notifications, 2 new">${icon('bell')}<i class="dot"></i></button></div>
  <p class="greet"><b>Good morning, Maya</b><span>Thu<i>rsday</i>, Dec<i>ember</i> 17</span></p><div class="say"><h1></h1><p class="sub"></p><div class="acts"></div></div><div class="slot"></div>`,
`<div class="days" role="group" aria-label="This week"></div>
  <div class="meters">${[['kcal', 'kcal left', 'nutrition'], ['p', 'protein left', 'nutrition'], ['ml', 'water left', 'water']].map(([m, t, to]) => `<button data-go="${to}"><b data-m="${m}"><span></span><em></em></b><small>${t}</small><i class="track"><u></u></i></button>`).join('')}</div>
  <button class="note" data-act="reply">${face(NOTE.by)}<span class="tx"><b>From ${NOTE.by}, your coach</b><span>${NOTE.text}</span><small>${NOTE.when}<em>Reply</em></small></span></button>
  <section>${head('Also today')}<div class="panel also"></div></section>
  <section>${head('Habits', link('View all', 'data-go="habits"'))}<div class="panel" data-rows></div></section>
  <section>${head('Strong &amp; Lean', link('Calendar', 'data-go="calendar"'))}<p class="mut">Phase 2 of 3, week 4 of 4</p><div class="road" role="img" aria-label="Week 8 of 12, the last week of Build"></div><div class="legs"><span>Foundation</span><span class="now">Build</span><span>Peak</span></div></section>
  <section>${head('Challenge', link('Open', 'data-go="race"'))}<div class="panel"><button class="row" data-go="race"><span class="podium" aria-hidden="true"></span><span class="tx"><b>${RACE.title}</b><small>${RACE.rule}</small><small data-rank></small></span>${go_}</button></div></section>
  <section>${head('Streaks and badges', link('View all', 'data-go="badges"'))}<div class="two"><p><b data-hs2>8</b>day habit streak</p><p><b>7</b>week workout streak</p></div><div class="shelf" tabindex="0" role="group" aria-label="Badges"></div></section>
  <section class="panel">${row(pic('bandaid'), 'Something hurting?', 'Report pain so your coach can adjust your training.', go_, 'data-open="pain"')}${row(pic('book'), 'Information and guides', '4 guides from your coach', go_, 'data-go="guides"')}</section>
  <p class="word">Small steps, every day.</p>`);

/* the week as a line: the longer the workout, the higher its hill. It runs on into the weeks before and after */
export const T = { day: 3 };
const MIN = [45, 30, 0, 50, 40, 30, 0]; export const spot = (i) => (45 + 50 * i) * S.k; const mins = (i) => (WEEK[i] ? (WEEK[i].is === 'rest' ? 0 : WEEK[i].min) : MIN[((i % 7) + 7) % 7]);
export const climb = (tall) => Math.min(tall, 172 * S.k) - 42 * S.k;
export function week(edge, tall, { dot = T.day, to = 3 } = {}) {
  const k = S.k, h = range((i) => Math.min(1, mins(i) / 50), -2, 8, k), up = climb(tall);
  return hill((x) => edge - 14 * k - up * h(x), { b: on(spot(to)), u: on(spot(dot)), c: WEEK[dot].is === 'done' ? 1 : 0 });
}
// the first look: the line comes in flat, a wave lifts the hills from left to right, and the dot rides along to today
const risen = (goal, t, from) => { const deep = Math.max(...goal.y.slice(20, 100)), y = goal.y.map((v, i) => deep + (v - deep) * lift(xs(i), t, from)), u = clamp(on(ride(t, from, spot(3))), 0, goal.b); return { ...goal, y, g: y, b: u, u }; };
export const asleep = (goal) => line.to(risen(goal, 0, -PAD), 0);
export const rise = (goal, from = -PAD, at = Date.now()) => { const all = Math.max(span(from, spot(3)), 1300); line.to(() => { const t = Date.now() - at; return t < all ? { ...risen(goal, t, from), live: true } : goal; }, 0); return all; };
export const letters = (sel, tag = 'button') => WEEK.map((d, i) => { const ok = d.is === 'done', a = tag === 'button' ? ` data-day="${i}" aria-pressed="${i === sel}" aria-label="${d.day}, ${d.head.join(' ')}${ok ? ', done' : ''}"` : ` class="${i === sel ? 'sel' : ''}"`; return `<${tag}${a}><i class="${ok ? 'ok' : ''}${i === 3 ? ' to' : ''}">${d.day[0]}</i></${tag}>`; }).join('');
export function days() { $('.days', v).innerHTML = letters(T.day); }
export function about(d) { if (d.is === 'rest') return `${d.day}, nothing planned`; if (d.is === 'done') return `${d.date === 17 ? 'Done today' : `${d.day}, done`}, ${d.sum.min} min${d.sum.sets ? `, ${d.sum.sets} sets` : ''}`; const m = d.n ? `${d.n} exercises, about ${d.min} min` : `${d.min} min`; return d.is === 'today' ? m : `${d.day}, ${m}`; }
function acts(d, i) { const plan = `data-act="plan" data-x="${i}"`; if (d.is === 'today') return btn('w', 'Start workout', 'data-act="start"') + btn('g', 'See exercises', plan); if (d.is === 'done') return btn('w', 'See summary', `data-open="record" data-x="${i}"`) + (d.list ? btn('g', 'See exercises', plan) : ''); if (d.is === 'next') return (d.list ? btn('w', 'See exercises', plan) : '') + btn(d.list ? 'g' : 'w', 'Reschedule', `data-open="shift" data-x="2026-12-${d.date}"`); return btn('g', 'Open calendar', 'data-go="calendar"'); }
let sliding = false;
export function day(i, quiet) {
  if (i === T.day && !quiet) return; const way = i > T.day ? 1 : -1, d = WEEK[i], h = $('h1', v), s = $('.say .sub', v), a = $('.acts', v); T.day = i;
  $$('.days button', v).forEach((b, n) => press(b, n === i)); h.innerHTML = d.head.join('<br>'); s.textContent = about(d); a.innerHTML = acts(d, i); if (quiet) return; buzz(); if (!sliding) bend(460, OUT);
  [h, s].forEach((e) => move(e, [{ opacity: 0.25, transform: `translate3d(${way * 16}px,0,0)` }, { opacity: 1, transform: 'none' }], 320)); move(a, [{ opacity: 0.25 }, { opacity: 1 }], 260);
}
// the dot stays under the finger, and glides to the nearest day when the finger lets go
{ const el = $('.days', v), at = (e) => (e.clientX - app.getBoundingClientRect().left) / S.z, near = (x) => clamp(Math.round((x / S.k - 45) / 50), 0, 6);
  scrub(el, (e, slides) => { const x = clamp(at(e), spot(0), spot(6)), i = near(x); sliding = slides; if (slides) line.set({ u: on(x), c: WEEK[i].is === 'done' ? 1 : 0 }); day(i); sliding = false; }, () => bend(380, OUT));
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) day(+b.dataset.day); }); }
// the hills take the room there is, and less on a low phone so that the day stays in sight
const size = () => { const slot = $('.slot', v), h = Math.round(clamp(S.H - slot.offsetTop - 214, 118 * S.k, 172 * S.k)); slot.style.height = `${h}px`; $('.days', v).style.setProperty('--up', `${h - 6}px`); return h; };
SHAPE.today = (edge) => week(edge, $('.slot', v).offsetHeight);
SHOW.today = () => { size(); }; SIZED.push(() => { if (S.view === 'today') { size(); bend(0); } });

/* the day in numbers */
function meters() {
  const e = eaten(), set = (m, left, unit, part) => { const b = $(`[data-m=${m}]`, v); count($('span', b), Math.max(0, left)); $('em', b).textContent = unit; $('u', b.parentElement).style.transform = `scaleX(${clamp(part, 0, 1)})`; };
  set('kcal', GOAL.kcal - e.kcal, '', e.kcal / GOAL.kcal); set('p', GOAL.p - e.p, 'g', e.p / GOAL.p); const ml = H.unit === 'ml'; set('ml', ml ? WATER.goal - H.ml : (WATER.goal - H.ml) / 29.5735, ml ? 'ml' : 'oz', H.ml / WATER.goal);
}
const DONE = new Set();
function also() {
  const n = SLOT.list.findIndex((s) => !s.eaten), f = SLOT.list[n], m = f && MEALS[f.meal];
  const food = f ? `<div class="row"><button class="hit" data-open="recipe" data-x="${n}">${thumb(f.meal)}<span class="tx"><b>${m.name}</b><small>${f.at}, ${m.kcal} kcal</small></span></button><button class="btn w s" data-act="eat" data-x="${n}">I ate this</button></div>` : row(pic('bowl'), 'All four meals logged', 'See you at breakfast', go_, 'data-go="nutrition"');
  $('.also', v).innerHTML = food + ALSO.map((a) => { const ok = DONE.has(a.id); return row(pic(a.icon), a.t, ok ? 'Sent to Taylor' : a.s, ok ? icon('check') : a.join ? '<span class="btn g s">Join</span>' : go_, a.join ? 'data-act="say" data-x="The call opens in the real app."' : ok ? 'data-act="say" data-x="Already sent. Taylor will read it."' : `data-go="${a.go}"`); }).join('');
}
export const formDone = () => { DONE.add('form'); also(); };
export function rank() { const l = [...RACE.board].sort((a, b) => b[1] - a[1]), i = l.findIndex(([n]) => n === 'Maya'); $('[data-rank]', v).textContent = `You are ${['1st', '2nd', '3rd'][i] || `${i + 1}th`}, ${l[i][1] * 10} points`; $('.podium', v).innerHTML = [1, 0, 2].map((n) => `<i style="--n:${l[n][1]}" class="${l[n][0] === 'Maya' ? 'me' : ''}"></i>`).join(''); }
export const far = (b) => (b.of > 999 ? `${Math.floor(b.at / 1000)}K of ${b.of / 1000}K kg` : `${b.at} of ${b.of}`);
const shelf = () => { const got = BADGES.filter((b) => b.at >= b.of), next = BADGES.filter((b) => b.at < b.of && b.at > 0).sort((a, b) => b.at / b.of - a.at / a.of).slice(0, 2), last = got.pop(); $('.shelf', v).innerHTML = [last, ...next, ...got.reverse().slice(0, 5)].map((b, i) => `<button data-go="badges" class="${b.at < b.of ? 'off' : ''}">${medal(b, i === 0)}${b.t}<small>${i === 0 ? 'Newest' : b.at < b.of ? far(b) : 'Earned'}</small></button>`).join(''); };
{ const w = 342, x = (i) => (i + 0.5) / 12 * w; $('.road', v).innerHTML = strip(Array.from({ length: 12 }, (_, i) => [x(i), 58 - 22 * Math.floor(i / 4) - 2.5 * (i % 4)]), w, 70, x(7), { soft: 17 }); }
WATCH.push(meters, also, () => { $('[data-hs2]', v).textContent = H.on.every(Boolean) && H.ml >= WATER.goal ? 9 : 8; });
export function fill() { $('[data-rows]', v).innerHTML = waterRow() + habitRows(); days(); day(3, true); rank(); shelf(); }
RESET.push(() => { DONE.clear(); T.day = 3; fill(); });
