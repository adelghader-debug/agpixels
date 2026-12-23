// Size, start and starting over.
import { $, $$, calm, wait } from './stage.js';
import { S, app, embed, hold, want, views, SIZED, RESET, go, shut, hush, lid, changed, isTab, clamp } from './core.js';
import { WEEK, LOWER, RACE } from './data.js';
import { bar, scrolled, away } from './bar.js';
import { T, fill, weekOn, place } from './today.js';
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
export function fit() { zoom(); app.classList.toggle('phone', embed || innerWidth >= 600); document.body.classList.toggle('embed', embed); S.W = app.clientWidth; S.H = app.clientHeight; S.k = S.W / 390; const live = S.live; S.live = false; SIZED.forEach((f) => f()); S.live = live; lid(); }
export function fresh(id = 'today') { shut(); hush(); S.live = false; S.trail = []; RESET.forEach((f) => f()); bar.wipe(); $$('.view').forEach((v) => { v.scrollTop = 0; }); changed(); go(id, { still: true }); S.live = true; }
// the first look: the week slides onto the bar
export async function enter() { if (calm.matches) return; S.live = false; bar.wipe(); place(true); bar.wipe(); const ms = bar.show(weekOn(), { ms: 720, step: 85, late: 60 }); S.live = true; await wait(ms); }
export async function start() {
  await Promise.all([document.fonts.load('700 40px Mona'), ...WEEK.map((d) => { const i = new Image(); i.src = `img/${d.img}.webp`; return i.decode().catch(() => {}); })]).catch(() => {}); fit(); fresh(); let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (app.clientWidth !== S.W || app.clientHeight !== S.H) fit(); }); }).observe(app); addEventListener('resize', zoom);
  if (want === 'workout') begin(); else if (want && views[want] && want !== 'today') { if (!isTab(want)) S.trail = ['today']; go(want, { still: true }); } else if (!hold) enter(); else if (!calm.matches) bar.wipe();
  app.classList.add('ready'); if (embed) { $$('.view').forEach((v) => v.addEventListener('scroll', () => { if (views[S.view] === v) scrolled(v.scrollTop); }, { passive: true })); new MutationObserver(() => { if (!['today', 'workout', 'finish'].includes(S.view)) away(); }).observe(app, { attributes: true, attributeFilter: ['data-view'] }); import('./demo.js'); }
}
