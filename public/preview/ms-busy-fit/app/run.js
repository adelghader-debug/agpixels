// Size, start and starting over.
import { $, $$, calm, wait } from './stage.js';
import { S, ACT, app, embed, hold, want, views, SIZED, RESET, SHAPE, go, shut, hush, lid, low, changed, isTab, line, bend, tell, clamp } from './core.js';
import { wide, on, place, PAD, N } from './curve.js';
import { WEEK, LOWER, RACE } from './data.js';
import { rise, asleep, climb } from './today.js';
import './habits.js';
import './food.js';
import { begin } from './train.js';
import './progress.js';
import './calendar.js';
import './people.js';
import './more.js';
const KEEP = structuredClone({ WEEK, LOWER, BOARD: RACE.board });
RESET.unshift(() => { WEEK.splice(0, 7, ...structuredClone(KEEP.WEEK)); LOWER.splice(0, 5, ...structuredClone(KEEP.LOWER)); RACE.board.splice(0, 6, ...structuredClone(KEEP.BOARD)); });
// on a computer the phone keeps its proportions and shrinks to fit a low window
const zoom = () => { S.z = !embed && innerWidth >= 600 ? Math.min(1, (innerHeight - 36) / 868) : 1; app.style.setProperty('--z', S.z); };
export function fit() { zoom(); app.classList.toggle('phone', embed || innerWidth >= 600); document.body.classList.toggle('embed', embed); S.W = app.clientWidth; S.H = app.clientHeight; S.k = S.W / 390; wide(S.W); const live = S.live; S.live = false; SIZED.forEach((f) => f()); bend(0); S.live = live; lid(); }
export function fresh(id = 'today') { shut(); hush(); S.live = false; S.trail = []; RESET.forEach((f) => f()); $$('.view').forEach((v) => { v.scrollTop = 0; }); changed(); go(id, { still: true }); S.live = true; }
// the first look. The review page draws the same line on to both sides of the phone: there the wave starts further away
const week = () => SHAPE.today(low(views.today));
export async function enter(from, at) { if (calm.matches) return; await wait(rise(week(), from, at)); }
// tells the page where the line meets the edges of the phone, and how much it counts there: a ring or a flat line does not
export function follow() {
  const end = (x, far) => { const s = line.s, y = place(s, on(x))[1] - views[S.view].scrollTop; return [y, s.o * clamp(1 - far(s) / 60, 0, 1) * clamp((y - 40) / 120, 0, 1)]; };
  line.told = () => tell({ type: 'line', l: end(0, (s) => s.x[0] + PAD), r: end(S.W, (s) => S.W + PAD - s.x[N - 1]) }); Object.values(views).forEach((v) => v.addEventListener('scroll', () => line.told(), { passive: true }));
  tell({ type: 'room', base: low(views.today) - 14 * S.k, up: climb($('#today .slot').offsetHeight) }); line.told();
}
export async function start() {
  await document.fonts.load('700 40px Mona').catch(() => {}); fit(); fresh(); let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (app.clientWidth !== S.W || app.clientHeight !== S.H) fit(); }); }).observe(app); addEventListener('resize', zoom);
  if (want === 'workout') begin(); else if (want === 'plan') { S.trail = ['today']; ACT.plan(3); } else if (want && views[want] && want !== 'today') { if (!isTab(want)) S.trail = ['today']; go(want, { still: true }); } else if (!hold) enter(); else if (!calm.matches) asleep(week());
  app.classList.add('ready'); if (embed) import('./demo.js');
}
