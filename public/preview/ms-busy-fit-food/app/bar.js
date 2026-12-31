// The one barbell of the app. It moves along from screen to screen and always lies on the floor.
import { $, Bar } from './stage.js';
import { S, views, tell } from './core.js';
export const at = $('.at'), bar = new Bar(at), B = { x: 0, y: 0, s: 1, edge: 0 };
export function carry(id) {
  const to = $('.prop', views[id]); if (at.parentElement === to) return; const was = at.closest('.view'), dy = views[id].scrollTop - (was ? was.scrollTop : 0);
  at.style.transition = 'none'; B.y += dy; at.style.transform = `translate3d(${B.x}px,${B.y}px,0) scale(${B.s})`; to.append(at); at.getBoundingClientRect(); at.style.transition = '';
}
// edge: the line between wall and floor. big: the plate the bar rests on
export function stand({ edge, s, big, x = 0, still = !S.live, show = 'week' }) {
  Object.assign(B, { x, y: edge - big / 2 * s, s, edge }); if (still) at.style.transition = 'none'; at.style.opacity = 1; bar.ground(big); at.style.transform = `translate3d(${x}px,${B.y}px,0) scale(${s})`;
  if (still) { at.getBoundingClientRect(); at.style.transition = ''; } bar.tail((S.W + 46) / s, still ? 0 : 620); say({ show, y: B.y, s, edge });
}
// a page around the phone draws the rest of the bar: it hears where the bar is, and that it is gone while the screen is scrolled
let last = { show: '' }, off = false;
function say(m) { last = m; off = false; tell({ type: 'bar', ...m }); }
export const away = () => say({ show: '' });
export const scrolled = (top) => { const now = top > 24; if (now === off || !last.show) return; off = now; tell({ type: 'bar', ...(now ? { show: '' } : last) }); };
