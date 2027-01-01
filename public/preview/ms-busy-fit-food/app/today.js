// Today: the week stands on the floor as a loaded barbell, everything else for the day lies below it.
import { WEEK, NOTE, ALSO, BADGES, RACE, PASTRACES, DAYS, WATER } from './data.js';
import { $, $$, calm } from './stage.js';
import { XA, S, ACT, OPEN, SHOW, RESET, SIZED, WATCH, changed, view, views, go, head, link, row, pic, icon, btn, fmt, count, clamp, buzz, move, toast, press, face, go_, scrub } from './core.js';
import { bar, B, carry, stand } from './bar.js';
import { H, waterRow, habitRows, everyHabit } from './habits.js';
import { thumb, xn, eat } from './food.js';
import { L, TODAY, eaten, goal, why, nextMeal, slotsOn, info, get, streak, allHit } from './log.js';
import { ring, three, fillThree } from './diary.js';
import { todayCard } from './period.js';
import { questions } from './cycle.js';
const v = view('today', 'Today', `<div class="top"><button class="av" data-go="settings" aria-label="Your profile and settings">M</button><svg class="logo" aria-hidden="true"><use href="#m"/></svg><button class="ib" data-open="news" aria-label="Notifications, 2 new">${icon('bell')}<i class="dot"></i></button></div>
  <p class="greet"><b>Good morning, Maya</b><span>Thu<i>rsday</i>, Dec<i>ember</i> 17</span></p><p class="motto">Small steps, every day.</p><div class="say"><h1></h1><p class="sub"></p><div class="acts"></div></div><div class="slot"></div>`,
`<div class="days" role="group" aria-label="This week"></div>
  <section class="daily"><div class="panel"><button class="eatn" data-act="foodtoday" aria-label="Nutrition, open today's diary">${ring()}<span><b><span data-ek></span><small class="ofg"></small></b><small class="why"></small></span>${go_}</button>${three()}<div data-up></div><div class="acts">${btn('w', `${icon('plus')}Log food`, 'data-open="add"')}${btn('g', `${icon('camera')}Snap a meal`, 'data-act="tosnap"')}</div></div></section>
  <section data-hb>${head('Habits', link('View all', 'data-go="habits"'))}<div class="panel" data-rows></div></section>
  <div data-cyc></div>
  <button class="note" data-act="reply">${face(NOTE.by)}<span class="tx"><b>From ${NOTE.by}, your coach</b><span>${NOTE.text}</span><small>${NOTE.when}<em>Reply</em></small></span></button>
  <section>${head('Also today')}<div class="panel also"></div></section>
  <section>${head('Strong &amp; Lean', link('Calendar', 'data-go="calendar"'))}<p class="mut" data-ph>Phase 2 of 3, week 4 of 4</p><div class="road" role="img" aria-label="Week 8 of 12, the last week of Build"></div><div class="legs"><span>Foundation</span><span class="now">Build</span><span>Peak</span></div></section>
  <section>${head('Challenge', link('Open', 'data-go="race"'))}<div class="panel"><button class="row" data-go="race"><span class="podium" aria-hidden="true"></span><span class="tx"><b>${RACE.title}<em class="tag">Active</em></b><small>${RACE.when}</small><small>${RACE.rule}</small><small data-rank></small></span>${go_}</button>${PASTRACES.map((r) => `<button class="row" data-act="xaended">${pic('cup')}<span class="tx"><b>${r.title}<em class="tag old">Ended</em></b><small>${r.when}</small><small>${r.rule}</small><small>${r.won} won</small></span>${go_}</button>`).join('')}</div></section>
  <section>${head('Streaks and badges', link('View all', 'data-go="badges"'))}<div class="two tri"><p>${icon('flame')}<b data-hs2>8</b>day habit streak</p><p>${icon('fork')}<b data-ls></b>day logging streak</p><p>${icon('barbell')}<b>7</b>week workout streak</p></div><button class="five5" data-go="badges" aria-label="Your badges"></button><p class="mut under" data-got></p><div class="shelf" tabindex="0" role="group" aria-label="Badges"></div></section>
  <section class="panel">${row(pic('bandaid'), 'Something hurting?', 'Report pain so your coach can adjust your training.', go_, 'data-open="pain"')}${row(pic('book'), 'Information and guides', '4 guides from your coach', go_, 'data-go="guides"')}</section>`);

/* the week on the bar */
export const T = { day: 3, hole: false };
export const weekOn = (gap = T.day) => WEEK.map((d, i) => ({ key: `d${i}`, img: d.img, x: (45 + 50 * i + (gap < 0 ? 0 : i > gap ? 5 : i < gap ? -5 : 0)) * S.k / B.s })).filter((d) => !(T.hole && d.key === 'd3'));
export const letters = (sel, tag = 'button') => WEEK.map((d, i) => { const ok = d.is === 'done', a = tag === 'button' ? ` data-day="${i}" aria-pressed="${i === sel}" aria-label="${d.day}, ${d.head.join(' ')}${ok ? ', done' : ''}"` : ` class="${i === sel ? 'sel' : ''}"`; return `<${tag}${a}><i class="${ok ? 'ok' : ''}${i === 3 ? ' to' : ''}">${d.day[0]}</i></${tag}>`; }).join('');
export function days() { $('.days', v).innerHTML = letters(T.day); }
export function about(d) { if (d.is === 'rest') return d.date === 17 ? 'Take a walk, hydrate, and show up tomorrow.' : `${d.day}, nothing planned`; if (d.is === 'done') return `${d.date === 17 ? 'Done today' : `${d.day}, done`}, ${d.sum.min} min${d.sum.sets ? `, ${d.sum.sets} sets` : ''}`; const m = d.n ? `${d.n} exercises, about ${d.min} min` : `${d.min} min`; return d.is === 'today' ? m : `${d.day}, ${m}`; }
function acts(d, i) { const plan = `data-act="plan" data-x="${i}"`; if (d.is === 'today') return btn('w', 'Start workout', `data-act="start"${d.list ? '' : ' disabled'}`) + btn('g', 'See exercises', d.list ? plan : 'disabled'); if (d.is === 'done') return btn('w', 'See summary', `data-open="record" data-x="${i}"`) + (d.list ? btn('g', 'See exercises', plan) : ''); if (d.is === 'next') return (d.list ? btn('w', 'See exercises', plan) : '') + btn(d.list ? 'g' : 'w', 'Reschedule', `data-open="shift" data-x="2026-12-${d.date}"`); return btn('g', 'Open calendar', 'data-go="calendar"'); }
export function day(i, quiet) {
  if (i === T.day && !quiet) return; const way = i > T.day ? 1 : -1, d = WEEK[i], h = $('h1', v), s = $('.say .sub', v), a = $('.acts', v); T.day = i;
  $$('.days button', v).forEach((b, n) => press(b, n === i)); h.textContent = d.head.join(' '); s.textContent = about(d); a.innerHTML = acts(d, i); if (quiet) return; buzz(); bar.show(weekOn());
  [h, s].forEach((e) => move(e, [{ opacity: 0.25, transform: `translate3d(${way * 16}px,0,0)` }, { opacity: 1, transform: 'none' }], 320)); move(a, [{ opacity: 0.25 }, { opacity: 1 }], 260);
}
{ const el = $('.days', v); scrub(el, (e) => { const r = el.getBoundingClientRect(); day(clamp(Math.floor((e.clientX - r.left) / r.width * 7), 0, 6)); }); el.addEventListener('click', (e) => { const b = e.target.closest('[data-day]'); if (b) day(+b.dataset.day); }); }
// the bar takes the room it needs, and less on a low phone so that the day stays in sight
export function place(still) {
  const slot = $('.slot', v), above = slot.offsetTop, s = clamp((S.H - above - 12 - 408) / 164, 0.46 * S.k, 0.68 * S.k) * (WEEK[T.day].is === 'done' && WEEK[T.day].date === 17 ? 0.8 : 1); slot.style.height = `${Math.round(164 * s + 12)}px`; $('.days', v).style.setProperty('--up', `${Math.round(164 * s + 6)}px`);
  stand({ edge: above + Math.round(164 * s + 12), s, big: 164, still }); bar.show(weekOn(), { still: still || !S.live });
}
SHOW.today = ({ still }) => { carry('today'); place(still); };
SIZED.push(() => { if (S.view === 'today') place(true); });

/* the day in numbers */
let ate = null;                                                              // what she just ticked here: a second tap takes it back
function meters() {
  const e = eaten(TODAY), G = goal(TODAY), box = $('.daily', v), n = nextMeal(), sl = n >= 0 && slotsOn(TODAY)[n], c = sl && sl.groups[0][0], m = c && info(c.k), many = sl && sl.groups[0].length > 1, bare = L.plan === 'none'; count($('[data-ek]', box), Math.round(e.kcal)); box.classList.toggle('bare', bare); $('.eatn .ofg', box).textContent = bare ? ' cal eaten' : `\u00a0of ${fmt(G.kcal)} cal`; const w = $('.why', box); w.textContent = bare ? 'No published plan covers today yet. Your coach will set your targets soon.' : why(TODAY); w.hidden = !w.textContent; $('.rg', box).style.setProperty('--p', bare ? 0 : clamp(e.kcal / G.kcal, 0, 1)); $$('.lens', box).forEach((l) => { l.innerHTML = bare ? icon('fork') : `<b>${Math.round(e.kcal / G.kcal * 100)}<small>%</small></b>`; }); fillThree($('.macros', box), e, false, TODAY);
  if (ate && !get(ate.id, TODAY)) ate = null; const low = (t) => t.toLowerCase();
  $('[data-up]', box).innerHTML = (ate ? `<div class="row up1 ate"><span class="hit">${thumb(ate.meal)}<span class="tx"><small>${ate.slot}</small><b>${ate.name}</b></span></span><button class="btn w s" data-act="unate" aria-pressed="true" aria-label="Eaten. Tap to undo">${icon('check')}Eaten</button></div>` : '') + (many ? `<div class="row up1"><button class="hit" data-open="choose" data-x="${n}"><span class="fan two">${sl.groups[0].map((q) => thumb(q.k)).join('')}</span><span class="tx"><small>Up next: ${low(sl.name)}</small><b>${sl.groups[0].length} meals to choose from</b></span></button><button class="btn g s" data-open="choose" data-x="${n}">Choose</button></div>` : m ? `<div class="row up1"><button class="hit" data-open="recipe" data-x="${n}">${thumb(c.k)}<span class="tx"><small>Up next: ${low(sl.name)}</small><b>${m.name}${xn(c.n)}</b></span></button><button class="btn g s" data-act="ateit" data-x="${n}">${icon('check')}Ate it</button></div>` : '');
}
Object.assign(ACT, { foodtoday: () => { L.day = TODAY; go('nutrition'); }, ateit: (x) => { L.day = TODAY; const s = slotsOn(TODAY)[+x].name; eat(x, TODAY); ate = L.log[TODAY].find((e) => e.on && e.slot === s) || null; meters(); }, unate: () => { const i = ate.id; ate = null; L.log[TODAY] = L.log[TODAY].filter((e) => e.id !== i); changed(); buzz(); toast('Taken off again'); } });
const cyc = () => { $('[data-cyc]', v).innerHTML = todayCard(); };
ACT.tosnap = () => { L.day = TODAY; go('snap'); };
const DONE = new Set();
function also() {
  if (XA.also) { $('.also', v).innerHTML = XA.also(); return; }
  $('.also', v).innerHTML = ALSO.map((a) => { const ok = DONE.has(a.id); return row(pic(a.icon), a.t, ok ? 'Sent to Taylor' : a.id === 'form' ? `${questions()}, ${a.s}` : a.s, ok ? icon('check') : a.join ? '<span class="btn g s">Join</span>' : go_, a.join ? 'data-act="xacall"' : ok ? 'data-act="say" data-x="Already sent. Taylor will read it."' : `data-go="${a.go}"`); }).join('');
}
export const formDone = () => { DONE.add('form'); also(); };
// ten points a workout, five for a day with every target hit, two for a shared meal
export const onTarget = (n) => RACE.food[n] + (n === 'Maya' && L.done.has(TODAY) && allHit(TODAY) ? 1 : 0), sharedBy = (n) => (n === 'Maya' ? L.shared : 0);
export const pts = ([n, k]) => k * 10 + onTarget(n) * 5 + sharedBy(n) * 2;
export function rank() { const l = [...RACE.board].sort((a, b) => pts(b) - pts(a)), i = l.findIndex(([n]) => n === 'Maya'); $('[data-rank]', v).textContent = `You are ${['1st', '2nd', '3rd'][i] || `${i + 1}th`}, ${pts(l[i])} points`; $('.podium', v).innerHTML = [1, 0, 2].map((n) => `<i style="--n:${l[n][1]}" class="${l[n][0] === 'Maya' ? 'me' : ''}"></i>`).join(''); }
export const far = (b) => (b.of > 999 ? `${Math.floor(b.at / 1000)}K of ${b.of / 1000}K kg` : `${b.at} of ${b.of}`);
export const plate = (b, img = b.img) => `<span class="bdg t-${b.tier}${b.at < b.of ? ' no' : ''}"><img src="img/${img}.webp" alt="" loading="lazy"><i class="kd">${icon(b.at < b.of ? 'lock' : b.kind)}</i>${b.times ? `<em class="xa-x3">x${b.times}</em>` : ''}</span>`;
const shelf = () => {
  const got = BADGES.filter((b) => b.at >= b.of), next = BADGES.filter((b) => b.at < b.of && b.at > 0).sort((a, b) => b.at / b.of - a.at / a.of).slice(0, 4), last = got.find((b) => b.t === 'Semi Strength'); $('[data-got]', v).textContent = `${got.length} of ${BADGES.length} badges earned`; $('.five5', v).innerHTML = `${BADGES.slice(0, 5).map((b) => plate(b)).join('')}<em>+${Math.max(0, got.length - BADGES.slice(0, 5).filter((b) => b.at >= b.of).length)}</em>`;
  $('.shelf', v).innerHTML = [last, ...next].map((b, i) => `<button data-go="badges" class="${b.at < b.of ? 'off' : ''}">${plate(b, i ? b.img : 'bd-40K-now')}${b.t}<small>${i === 0 ? 'Newest' : far(b)}</small></button>`).join('');
};
$('.road', v).innerHTML = Array.from({ length: 12 }, (_, i) => { const now = i === 7; return `<img src="img/${now ? 'w5' : i < 7 ? 'd48-lit' : 'd48-dim'}.webp" alt="" style="left:${(i + 0.5) / 12 * 100}%;width:${now ? 36 : 33}px;z-index:${i + 1}">`; }).join('');
const hrows = () => { $('[data-rows]', v).innerHTML = waterRow() + habitRows(); };
WATCH.push(meters, also, cyc, rank, () => { $('[data-hs2]', v).textContent = XA.streak ?? (everyHabit() ? 9 : 8); $('[data-ls]', v).textContent = streak(); });
export function fill() { hrows(); days(); day(3, true); rank(); shelf(); }
RESET.push(() => { ate = null; DONE.clear(); T.hole = false; T.day = 3; fill(); });
