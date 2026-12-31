// Today: the week stands on the floor as a loaded barbell, everything else for the day lies below it.
import { WEEK, NOTE, ALSO, GOAL, MEALS, BADGES, RACE, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, WATCH, view, views, go, head, link, row, pic, icon, btn, fmt, count, clamp, buzz, move, toast, press, face, go_, scrub } from './core.js';
import { bar, B, carry, stand } from './bar.js';
import { H, waterRow, habitRows } from './habits.js';
import { thumb } from './food.js';
import { L, TODAY, eaten, nextMeal, planFor, optsFor, dayLog } from './log.js';
import { ring, three, fillThree } from './diary.js';
import { todayCard } from './period.js';
import { SLOTNAMES } from './data.js';
import { WATER } from './data.js';
const v = view('today', 'Today', `<div class="top"><button class="av" data-go="settings" aria-label="Your profile and settings">M</button><svg class="logo" aria-hidden="true"><use href="#m"/></svg><button class="ib" data-open="news" aria-label="Notifications, 2 new">${icon('bell')}<i class="dot"></i></button></div>
  <p class="greet"><b>Good morning, Maya</b><span>Thu<i>rsday</i>, Dec<i>ember</i> 17</span></p><div class="say"><h1></h1><p class="sub"></p><div class="acts"></div></div><div class="slot"></div>`,
`<div class="days" role="group" aria-label="This week"></div>
  <section class="daily"><div class="panel"><button class="eatn" data-go="nutrition" aria-label="Nutrition, open today's diary">${ring()}<span><b><span data-ek></span><small class="ofg"> of ${fmt(GOAL.kcal)} cal</small></b><small class="why">Training day target</small></span>${go_}</button>${three()}<div data-up></div><div class="acts">${btn('w', `${icon('plus')}Log food`, 'data-open="add"')}${btn('g', `${icon('camera')}Snap a meal`, 'data-act="tosnap"')}</div></div></section>
  <button class="note" data-act="reply">${face(NOTE.by)}<span class="tx"><b>From ${NOTE.by}, your coach</b><span>${NOTE.text}</span><small>${NOTE.when}<em>Reply</em></small></span></button>
  <section>${head('Also today')}<div class="panel also"></div></section>
  <section>${head('Habits', link('View all', 'data-go="habits"'))}<div class="panel" data-rows></div></section>
  <div data-cyc></div>
  <section>${head('Strong &amp; Lean', link('Calendar', 'data-go="calendar"'))}<p class="mut">Phase 2 of 3, week 4 of 4</p><div class="road" role="img" aria-label="Week 8 of 12, the last week of Build"></div><div class="legs"><span>Foundation</span><span class="now">Build</span><span>Peak</span></div></section>
  <section>${head('Challenge', link('Open', 'data-go="race"'))}<div class="panel"><button class="row" data-go="race"><span class="podium" aria-hidden="true"></span><span class="tx"><b>${RACE.title}</b><small>${RACE.rule}</small><small data-rank></small></span>${go_}</button></div></section>
  <section>${head('Streaks and badges', link('View all', 'data-go="badges"'))}<div class="two"><p><b data-hs2>8</b>day habit streak</p><p><b>7</b>week workout streak</p></div><div class="shelf" tabindex="0" role="group" aria-label="Badges"></div></section>
  <section class="panel">${row(pic('bandaid'), 'Something hurting?', 'Report pain so your coach can adjust your training.', go_, 'data-open="pain"')}${row(pic('book'), 'Information and guides', '4 guides from your coach', go_, 'data-go="guides"')}</section>
  <p class="word">Small steps, every day.</p>`);

/* the week on the bar */
export const T = { day: 3, hole: false };
export const weekOn = (gap = T.day) => WEEK.map((d, i) => ({ key: `d${i}`, img: d.img, x: (45 + 50 * i + (gap < 0 ? 0 : i > gap ? 5 : i < gap ? -5 : 0)) * S.k / B.s })).filter((d) => !(T.hole && d.key === 'd3'));
export const letters = (sel, tag = 'button') => WEEK.map((d, i) => { const ok = d.is === 'done', a = tag === 'button' ? ` data-day="${i}" aria-pressed="${i === sel}" aria-label="${d.day}, ${d.head.join(' ')}${ok ? ', done' : ''}"` : ` class="${i === sel ? 'sel' : ''}"`; return `<${tag}${a}><i class="${ok ? 'ok' : ''}${i === 3 ? ' to' : ''}">${d.day[0]}</i></${tag}>`; }).join('');
export function days() { $('.days', v).innerHTML = letters(T.day); }
export function about(d) { if (d.is === 'rest') return `${d.day}, nothing planned`; if (d.is === 'done') return `${d.date === 17 ? 'Done today' : `${d.day}, done`}, ${d.sum.min} min${d.sum.sets ? `, ${d.sum.sets} sets` : ''}`; const m = d.n ? `${d.n} exercises, about ${d.min} min` : `${d.min} min`; return d.is === 'today' ? m : `${d.day}, ${m}`; }
function acts(d, i) { const plan = `data-act="plan" data-x="${i}"`; if (d.is === 'today') return btn('w', 'Start workout', 'data-act="start"') + btn('g', 'See exercises', plan); if (d.is === 'done') return btn('w', 'See summary', `data-open="record" data-x="${i}"`) + (d.list ? btn('g', 'See exercises', plan) : ''); if (d.is === 'next') return (d.list ? btn('w', 'See exercises', plan) : '') + btn(d.list ? 'g' : 'w', 'Reschedule', `data-open="shift" data-x="2026-12-${d.date}"`); return btn('g', 'Open calendar', 'data-go="calendar"'); }
export function day(i, quiet) {
  if (i === T.day && !quiet) return; const way = i > T.day ? 1 : -1, d = WEEK[i], h = $('h1', v), s = $('.say .sub', v), a = $('.acts', v); T.day = i;
  $$('.days button', v).forEach((b, n) => press(b, n === i)); h.innerHTML = d.head.join('<br>'); s.textContent = about(d); a.innerHTML = acts(d, i); if (quiet) return; buzz(); bar.show(weekOn());
  [h, s].forEach((e) => move(e, [{ opacity: 0.25, transform: `translate3d(${way * 16}px,0,0)` }, { opacity: 1, transform: 'none' }], 320)); move(a, [{ opacity: 0.25 }, { opacity: 1 }], 260);
}
{ const el = $('.days', v); scrub(el, (e) => { const r = el.getBoundingClientRect(); day(clamp(Math.floor((e.clientX - r.left) / r.width * 7), 0, 6)); }); el.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) day(+b.dataset.day); }); }
// the bar takes the room it needs, and less on a low phone so that the day stays in sight
export function place(still) {
  const slot = $('.slot', v), above = slot.offsetTop, s = Math.min(S.k, Math.max(0.6 * S.k, (S.H - above - 12 - 238) / 164)); slot.style.height = `${Math.round(164 * s + 12)}px`; $('.days', v).style.setProperty('--up', `${Math.round(164 * s + 6)}px`);
  stand({ edge: above + Math.round(164 * s + 12), s, big: 164, still }); bar.show(weekOn(), { still: still || !S.live });
}
SHOW.today = ({ still }) => { carry('today'); place(still); };
SIZED.push(() => { if (S.view === 'today') place(true); });

/* the day in numbers */
function meters() {
  const e = eaten(TODAY), box = $('.daily', v), n = nextMeal(), k = n >= 0 && planFor(TODAY)[n], m = MEALS[k], o = m ? optsFor(TODAY, n) : [], bare = L.plan === 'none'; count($('[data-ek]', box), Math.round(e.kcal)); box.classList.toggle('bare', bare); $('.eatn .ofg', box).textContent = bare ? ' cal eaten' : ` of ${fmt(GOAL.kcal)} cal`; $('.why', box).textContent = bare ? 'Your plan is on the way' : 'Training day target'; $('.rg', box).style.setProperty('--p', bare ? 0 : clamp(e.kcal / GOAL.kcal, 0, 1)); $$('.lens', box).forEach((l) => { l.innerHTML = bare ? icon('fork') : `<b>${Math.round(e.kcal / GOAL.kcal * 100)}<small>%</small></b>`; }); fillThree($('.macros', box), e, false);
  $('[data-up]', box).innerHTML = o.length > 1 ? `<div class="row up1"><button class="hit" data-open="choose" data-x="${n}"><span class="fan two">${o.map((q) => thumb(q)).join('')}</span><span class="tx"><small>Up next: ${SLOTNAMES[n].toLowerCase()}</small><b>${o.length} meals to choose from</b></span></button><button class="btn g s" data-open="choose" data-x="${n}">Choose</button></div>` : m ? `<div class="row up1"><button class="hit" data-open="recipe" data-x="${n}">${thumb(k)}<span class="tx"><small>Up next: ${SLOTNAMES[n].toLowerCase()}</small><b>${m.name}</b></span></button><button class="btn g s" data-act="eat" data-x="${n}">${icon('check')}Ate it</button></div>` : '';
}
const cyc = () => { $('[data-cyc]', v).innerHTML = todayCard(); };
ACT.tosnap = () => { L.day = TODAY; go('snap'); };
const DONE = new Set();
function also() {
  $('.also', v).innerHTML = ALSO.map((a) => { const ok = DONE.has(a.id); return row(pic(a.icon), a.t, ok ? 'Sent to Taylor' : a.s, ok ? icon('check') : a.join ? '<span class="btn g s">Join</span>' : go_, a.join ? 'data-act="say" data-x="The call opens in the real app."' : ok ? 'data-act="say" data-x="Already sent. Taylor will read it."' : `data-go="${a.go}"`); }).join('');
}
export const formDone = () => { DONE.add('form'); also(); };
// ten points a workout, five for every day on target
export const pts = ([n, k]) => k * 10 + RACE.food[n] * 5;
export function rank() { const l = [...RACE.board].sort((a, b) => pts(b) - pts(a)), i = l.findIndex(([n]) => n === 'Maya'); $('[data-rank]', v).textContent = `You are ${['1st', '2nd', '3rd'][i] || `${i + 1}th`}, ${pts(l[i])} points`; $('.podium', v).innerHTML = [1, 0, 2].map((n) => `<i style="--n:${l[n][1]}" class="${l[n][0] === 'Maya' ? 'me' : ''}"></i>`).join(''); }
export const far = (b) => (b.of > 999 ? `${Math.floor(b.at / 1000)}K of ${b.of / 1000}K kg` : `${b.at} of ${b.of}`);
const shelf = () => { const got = BADGES.filter((b) => b.at >= b.of), next = BADGES.filter((b) => b.at < b.of && b.at > 0).sort((a, b) => b.at / b.of - a.at / a.of).slice(0, 2), last = got.pop(); $('.shelf', v).innerHTML = [last, ...next, ...got.reverse().slice(0, 5)].map((b, i) => `<button data-go="badges" class="${b.at < b.of ? 'off' : ''}"><img src="img/${i ? b.img : 'bd-40K-now'}.webp" alt="" loading="lazy">${b.t}<small>${i === 0 ? 'Newest' : b.at < b.of ? far(b) : 'Earned'}</small></button>`).join(''); };
$('.road', v).innerHTML = Array.from({ length: 12 }, (_, i) => { const now = i === 7; return `<img src="img/${now ? 'w5' : i < 7 ? 'd48-lit' : 'd48-dim'}.webp" alt="" style="left:${(i + 0.5) / 12 * 100}%;width:${now ? 36 : 33}px;z-index:${i + 1}">`; }).join('');
WATCH.push(meters, also, cyc, () => { $('[data-hs2]', v).textContent = H.on.every(Boolean) && H.ml >= WATER.goal ? 9 : 8; });
export function fill() { $('[data-rows]', v).innerHTML = waterRow() + habitRows(); days(); day(3, true); rank(); shelf(); }
RESET.push(() => { DONE.clear(); T.hole = false; T.day = 3; fill(); });
