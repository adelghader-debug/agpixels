// One client: the header, the seven tabs, and the round chat button that floats over them.
import { $, $$, calm } from './stage.js';
import { S, app, RESET, icon, back, anim, face } from './core.js';
import { screen, paint, on, b_, i_, strip, sure, who, Z, wheel, none, oops, go, toast, bad, first, spin } from './kit.js';
import { by, ME, mine } from './roster.js';
import { openChat } from './inbox.js';
import { voiceBar, mayRecord } from './voice.js';
import { chip } from './cycle.js';
import { said } from './activity.js';
import { profile } from './profile.js';
import { daily, openDays } from './dayview.js';
import { training } from './training.js';
import { calendar, calFoot, calTo } from './ccal.js';
import { nutrition, nutSave, diary, unsaved, revert } from './cnutri.js';
import { progress } from './cprogress.js';
import { notes, dirty } from './notes.js';
export const T = { n: 'Maya Okafor', tab: 'profile' }, CL = () => by(T.n);
RESET.push(() => Object.assign(T, { n: 'Maya Okafor', tab: 'profile' }));
const TABS = [['profile', 'Profile'], ['daily', 'Daily view'], ['training', 'Training'], ['calendar', 'Calendar'], ['nutrition', 'Nutrition'], ['progress', 'Progress'], ['notes', 'Notes']], FLOOR = { profile, daily, training, calendar, nutrition, progress, notes };
export function openClient(n, tab = 'profile') { const c = by(n); if (T.n !== c.n) { openDays(c.n); calTo(); } T.n = c.n; T.tab = tab; if (S.view === 'client') { paint('client', true); $('#client').scrollTop = 0; float(); } else go('client'); }
export const openDay = (n, what) => { openClient(n, 'nutrition'); diary(what); paint('client', true); };
export const toTab = (v) => { const f = () => { T.tab = v; paint('client', true); $('#client').scrollTop = 0; float(); }; if (T.tab === 'nutrition' && v !== 'nutrition' && unsaved(CL())) sure('Leave without saving?', `The new targets are not saved yet. ${first(T.n)} still has the old ones.`, 'Discard', () => { revert(CL()); f(); }, { red: true, no: 'Keep editing' }); else if (T.tab === 'notes' && dirty()) sure('Discard changes?', 'The pinned note has unsaved changes.', 'Discard', () => { dirty(false); f(); }, { red: true }); else f(); };
const seenAgo = (c) => (c.draft || c.inv ? '' : `<span class="cychip2 still">${icon('clock')}${{ Maya: 'Seen 6 minutes ago', Priya: 'Seen 1 hour ago', Sofia: 'Seen 5 days ago', Leila: 'Seen 2 days ago' }[first(c.n)] || 'Seen today'}</span>`);
screen('client', 'Client', {
  wall: () => { const c = CL(); return `<div class="top ctop">${i_('left', T.tab === 'profile' ? 'Back to clients' : 'Back to the profile', () => { if (T.tab === 'profile') back(); else toTab('profile'); })}<p class="cwho">${who(c.n, 's')}<b>${c.n}</b></p>${T.tab === 'nutrition' && !Z.client ? nutSave() : '<i class="gap"></i>'}</div>${Z.client ? '' : `<p class="chipl">${seenAgo(c)}${chip(c)}</p>${strip(TABS, (v) => v === T.tab, toTab, 'Client pages', 'ctabs')}`}`; },
  floor: () => (Z.client === 'load' ? wheel() : Z.client === 'err' ? oops('client', "Couldn't load client", 'You appear to be offline. Check your connection and try again.', b_('g s', 'Back', () => back())) : `<div class="tab-${T.tab}">${FLOOR[T.tab](CL())}</div>`),
  foot: () => (T.tab === 'calendar' && !Z.client ? calFoot() : ''),
  after: () => float(),
});
/* message and voice note stand in a slim bar at the bottom, and the page ends above it. Dragged out of the bar it is a round button that stays where it is put; dropped at the bottom it goes back in */
const B = { x: 1, y: 0.8, rec: false, free: false }, el = $('.float', app); RESET.push(() => Object.assign(B, { x: 1, y: 0.8, rec: false, free: false }));
export function float() {
  const ok = !Z.client && ((S.view === 'client' && T.tab !== 'daily') || ['plan', 'mealcopy'].includes(S.view)); el.hidden = !ok; app.classList.toggle('docked', ok && !B.free); if (!ok) { B.rec = false; return; } const c = CL(), n = first(c.n);
  el.className = `float${B.free ? '' : ' dock'}${B.rec ? ' rec' : ''}${B.x ? '' : ' lft'}`; el.style.top = B.free ? `${Math.round(Math.min(B.y, T.tab === 'calendar' || S.view !== 'client' ? 0.7 : 1) * 100)}%` : '';
  el.innerHTML = B.rec ? voiceBar(() => { B.rec = false; float(); }, () => { B.rec = false; float(); if (Z.voice) bad('Recording failed. No recording captured.', () => { B.rec = true; float(); }); else { said(c.n); toast('Voice note sent'); } }, { small: true, at: 3 }) : `<button class="fb" ${on(() => { if (!moved) openChat(c.n); })} aria-label="Message ${n}. Drag to move the button.">${B.free ? `${who(c.n)}<i class="tb">${icon('talk')}</i>` : `${icon('talk')}<b>Message ${n}</b>`}</button>${mine(c) ? `<button class="fm" ${on(() => { if (mayRecord()) { B.rec = true; float(); } })} aria-label="Record a voice note for ${n}">${icon('mic')}${B.free ? '' : '<b>Voice note</b>'}</button>` : ''}`; if (!B.free) app.style.setProperty('--dock', `${el.offsetHeight}px`);
}
let moved = false; { let o = null; el.addEventListener('pointerdown', (e) => { if (B.rec) return; moved = false; o = { x: e.clientX, y: e.clientY }; }); addEventListener('pointermove', (e) => { if (!o) return; const dx = (e.clientX - o.x) / S.z, dy = (e.clientY - o.y) / S.z; if (Math.hypot(dx, dy) > 6) moved = true; if (moved && !B.free) { const r = app.getBoundingClientRect(); B.free = true; B.x = e.clientX - r.left > r.width / 2 ? 1 : 0; B.y = (e.clientY - r.top) / r.height - 0.04; float(); o = { x: e.clientX, y: e.clientY }; return; } if (moved) el.style.transform = `translate3d(${dx}px,${dy}px,0)`; }); addEventListener('pointerup', (e) => { if (!o) return; const d = o; o = null; el.style.transform = ''; if (!moved) return; const r = app.getBoundingClientRect(); B.x = e.clientX - r.left > r.width / 2 ? 1 : 0; if (e.clientY - r.top > r.height * 0.9) { B.free = false; B.y = 0.8; } else B.y = Math.min(0.8, Math.max(0.2, B.y + (e.clientY - d.y) / r.height)); float(); setTimeout(() => { moved = false; }, 30); }); }
new MutationObserver(() => float()).observe(app, { attributes: true, attributeFilter: ['data-view'] });
export const putFloat = (o) => { Object.assign(B, o); float(); };                // where the round button stands
export { back };
