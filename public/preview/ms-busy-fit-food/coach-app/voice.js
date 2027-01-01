// Voice notes: the bar while you record, and the player.
import { $, $$, calm } from './stage.js';
import { app, icon, RESET, ACT } from './core.js';
import { on, i_, bad, Z, F } from './kit.js';
const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, R = { s: 0, held: false, t: 0, send: null };
const stop = () => { clearInterval(R.t); R.t = 0; };
RESET.push(stop);
// at five minutes it sends itself; it is thrown away when the bar leaves the screen
const run = () => { stop(); R.t = setInterval(() => { const e = $('.recb', app); if (!e) { stop(); return; } if (R.held) return; R.s++; $('b', e).textContent = mm(R.s); if (R.s >= 300) { stop(); R.send?.(); } }, 1000); };
export function voiceBar(cancel, send, { small = false, at = 7, held = false } = {}) {
  if (!R.t) { R.s = at; R.held = held; run(); } R.send = send; const end = (fn) => () => { stop(); fn(); };
  return `<div class="recb${small ? ' sm' : ''}">${i_('trash', 'Delete the voice note', end(cancel))}<i class="rdot${R.held ? ' held' : ''}"></i><p><b>${mm(R.s)}</b><small>${R.held ? 'Paused' : 'of 5:00'}</small></p>${small ? '' : i_(R.held ? 'mic' : 'pause', R.held ? 'Keep recording' : 'Pause recording', (b) => { R.held = !R.held; const e = b.closest('.recb'); e.outerHTML = voiceBar(cancel, send, { small }); })}<button class="rb w" ${on(end(send))} aria-label="Send voice note">${icon('up')}</button></div>`;
}
export const mayRecord = () => { if (Z.mic) { bad('Allow microphone access to record voice notes.'); return false; } return true; };
/* the player keeps its place and its speed; only one plays at a time */
const V = {}; let now = null, T = 0; RESET.push(() => { clearInterval(T); now = null; for (const k in V) delete V[k]; });
const get = (id, len) => (V[id] ??= { at: 0, rate: 1, len });
const redo = () => $$('[data-vn]', app).forEach((e) => { e.outerHTML = voiceNote(e.dataset.vn, V[e.dataset.vn].len); });
const tick = () => { const v = V[now]; if (!v) { clearInterval(T); return; } v.at += 0.25 * v.rate; if (v.at >= v.len) { v.at = 0; now = null; clearInterval(T); } redo(); };
export function voiceNote(id, len = 24) {
  const v = get(id, len), is = now === id, set = (n) => { v.at = Math.max(0, Math.min(v.len - 0.1, n)); redo(); };
  return `<span class="vn2" data-vn="${id}"><button class="rb w" ${on(() => { if (is) { now = null; clearInterval(T); } else { now = id; clearInterval(T); if (!calm.matches) T = setInterval(tick, 250); } redo(); })} aria-label="${is ? 'Pause' : 'Play'} voice note">${icon(is ? 'pause' : 'play')}</button><span class="vnm"><button class="wave w2" data-act="vseek" data-x="${id}" aria-label="Position in the voice note, ${mm(v.at)} of ${mm(len)}">${Array.from({ length: 26 }, (_, n) => `<i class="${n / 26 < v.at / len ? 'on' : ''}" style="height:${6 + Math.round(15 * Math.abs(Math.sin(n * 1.7) * Math.cos(n * 0.6)))}px"></i>`).join('')}</button><span class="vnb"><button ${on(() => set(v.at - 10))} aria-label="Back 10 seconds">${icon('b10')}</button><small>${mm(v.at)} / ${mm(len)}</small><button ${on(() => set(v.at + 10))} aria-label="Forward 10 seconds">${icon('f10')}</button><button class="spd xj-spd" ${on(() => { v.rate = { 1: 1.5, 1.5: 2, 2: 1 }[v.rate]; redo(); })} aria-label="Playback speed ${v.rate} times. Tap to change.">${v.rate}×</button></span></span></span>`;
}
ACT.vseek = (id, b, e) => { const r = b.getBoundingClientRect(), v = V[id]; v.at = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * v.len; redo(); };
export { mm };
