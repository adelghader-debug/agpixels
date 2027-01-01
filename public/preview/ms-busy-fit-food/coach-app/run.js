// Size, start and starting over.
import { $, $$, calm } from './stage.js';
import { q, S, app, embed, want, views, SIZED, RESET, go, shut, hush, lid, changed, isTab } from './core.js';
import './home.js'; import './activity.js'; import './checkin.js'; import './inbox.js'; import './community.js'; import './library.js'; import './client.js'; import './settings.js'; import './states.js';
import { play } from './scenes.js';
const zoom = () => { S.z = !embed && innerWidth >= 600 ? Math.min(1, (innerHeight - 36) / 868) : 1; app.style.setProperty('--z', S.z); };
export function fit() { zoom(); app.classList.toggle('phone', embed || innerWidth >= 600); document.body.classList.toggle('embed', embed); S.W = app.clientWidth; S.H = app.clientHeight; S.k = S.W / 390; const live = S.live; S.live = false; SIZED.forEach((f) => f()); S.live = live; lid(); }
export function fresh(id = 'home') { shut(); hush(); S.live = false; S.trail = []; RESET.forEach((f) => f()); $$('.view').forEach((v) => { v.scrollTop = 0; }); changed(); go(id, { still: true }); S.live = true; }
export async function start() {
  await Promise.all([document.fonts.load('700 40px Mona'), ...['ring-now', 'ring-dim', 'disc-now'].map((n) => { const i = new Image(); i.src = `img/${n}.webp`; return i.decode().catch(() => {}); })]).catch(() => {}); fit(); fresh(); let raf;
  new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (app.clientWidth !== S.W || app.clientHeight !== S.H) fit(); }); }).observe(app); addEventListener('resize', zoom);
  const sc = q.get('scene'); if (sc) play(sc, true); else if (want && views[want] && want !== 'home') { if (!isTab(want)) S.trail = ['home']; go(want, { still: true }); }
  app.classList.add('ready');
}
export { $, calm };
