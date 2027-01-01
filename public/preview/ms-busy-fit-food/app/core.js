// What every screen shares: moving between screens, pop-up sheets, small animations.
// A screen has a wall and a floor. The wall is as tall as its upper part, and the line between them moves from screen to screen.
import { LB } from './data.js';
import { $, $$, calm } from './stage.js';
export const q = new URLSearchParams(location.search || location.hash.slice(1));
export const app = $('#app'), embed = q.has('embed'), want = q.get('screen'), hold = q.has('wait');
export const views = {}, ACT = {}, OPEN = {}, SHOW = {}, SIZED = [], RESET = [], WATCH = [];   // taps, sheets, what a screen does when it comes up, on a new phone size, on starting over, on new numbers
export const changed = () => WATCH.forEach((f) => f());
export const TABS = ['today', 'calendar', 'nutrition', 'progress', 'community'];
export const S = { view: 'today', trail: [], unit: 'lb', live: false, W: 390, H: 844, k: 1, z: 1 };
export const icon = (n) => `<svg aria-hidden="true"><use href="#${n}"/></svg>`, fmt = (n) => Math.round(n).toLocaleString('en-US'), one = (n) => n.toFixed(1), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const safe = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tell = (m) => { if (embed && parent !== window) try { parent.postMessage({ from: 'mbf', ...m }, location.origin); } catch { /* shown inside another page */ } };
export const buzz = (n = 8) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(n); } catch { /* not on this phone */ } };
export const EASE = 'cubic-bezier(.22,.9,.3,1)';

/* pounds or kilograms. Weights are kept in pounds; plates come in the steps of the chosen unit */
export const STEP = { lb: { bar: 5, db: 5, stack: 10 }, kg: { bar: 2.5, db: 2.5, stack: 5 } };
export const heft = (lb, kind = 'bar') => { if (S.unit === 'lb') return lb; const s = STEP.kg[kind] || 2.5; return Math.max(s, Math.round(lb * LB / s) * s); };
export const mass = (lb) => (S.unit === 'lb' ? lb : lb * LB), body = (kg) => (S.unit === 'lb' ? kg / LB : kg);

/* small moves */
export function count(el, to, ms = 900) {
  const from = +(el.dataset.v ?? to); el.dataset.v = to; cancelAnimationFrame(el.raf); if (from === to || calm.matches || !S.live) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), f = (n) => { const t = clamp((n - t0) / ms, 0, 1); el.textContent = fmt(from + (to - from) * (1 - (1 - t) ** 4)); if (t < 1) el.raf = requestAnimationFrame(f); }; el.raf = requestAnimationFrame(f);
}
// A big number is built fresh on every change: some versions of Chrome lose the text when the old element is changed and moved
export function roll(el, text, up) { if (el.textContent === String(text)) return; const b = document.createElement('b'); b.textContent = text; el.replaceChildren(b); if (!calm.matches) anim(b, [{ transform: `translateY(${up ? 34 : -34}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.2,.9,.3,1)' }); }
// After an animation Chrome can hold on to an old inherited setting (hidden, or not touchable). A small change makes it look again
let turn = 0; export const fresh = (el) => el.style.setProperty('--turn', ++turn);
export const anim = (el, frames, o) => { const a = el.animate(frames, o); ['finish', 'cancel'].forEach((n) => a.addEventListener(n, () => fresh(el))); return a; };
export const move = (el, frames, o) => { if (el && !calm.matches) return anim(el, frames, typeof o === 'number' ? { duration: o, easing: EASE } : { easing: EASE, ...o }); };
let toastT; export function toast(t, more) { const e = $('.toast'); e.innerHTML = `<i>${icon('check')}</i><span></span>`; $('span', e).textContent = t; e.classList.remove('act', 'plain', 'xa-bad'); e.setAttribute('role', 'status'); if (more) { e.classList.add('act'); const m = document.createElement('button'); [m.textContent] = more; m.onclick = () => { hush(); more[1](); }; e.append(m); } e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); }
// the same message in red, for something that failed. It stays a little longer
export const failed = (t) => { toast(t); const e = $('.toast'); e.classList.add('xa-bad'); e.setAttribute('role', 'alert'); $('i', e).innerHTML = icon('x'); buzz([30, 50, 30]); clearTimeout(toastT); toastT = setTimeout(hush, 4000); };
// what x-a.js draws on top of the usual screens: what is empty, loading, failed or waiting
export const XA = {};
export const hush = () => $('.toast').classList.remove('on');
// a message that can be taken back for five seconds
export function undo(t, fn, more, under) { const e = $('.toast'); toast(t); e.classList.add('act'); const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { hush(); fn(); }; e.append(b); if (more) { const m = document.createElement('button'); [m.textContent] = more; m.onclick = () => { hush(); more[1](); }; e.append(m); } if (under) { const m = document.createElement('button'); m.className = 'under'; [m.textContent] = under; m.onclick = () => { hush(); under[1](); }; e.append(m); } clearTimeout(toastT); toastT = setTimeout(hush, 5000); }

/* screens */
export function view(id, label, wall, floor, { cls = '', foot = '' } = {}) {
  const v = document.createElement('section'); v.id = id; v.className = `view ${cls}`; v.inert = true; v.setAttribute('aria-label', label);
  v.innerHTML = `<div class="roll"><header class="hero"><div class="wall"></div><div class="prop" aria-hidden="true"></div>${wall}</header><div class="floor">${floor}</div></div>${foot ? `<div class="foot">${foot}</div>` : ''}`;
  $('.views').append(v); views[id] = v; v.addEventListener('scroll', lid, { passive: true }); return v;
}
export const backBar = (title = '', end = '', over = '') => `<div class="top"><button class="ib" data-act="back" aria-label="Back">${icon('left')}</button><p class="tt">${over ? `<small class="eye">${over}</small>` : ''}${title}</p>${end || '<i class="gap"></i>'}</div>`;
export const isTab = (v) => TABS.includes(v);
// behind the clock the phone shows the same wall and floor as the screen below it; Safari on the iPhone takes the colour above the page from the edge piece
export const lid = () => { const v = views[S.view]; if (!v) return; $('.lid').classList.toggle('off', v.scrollTop < 1); $('.edge').classList.toggle('low', $('.hero', v).offsetHeight - v.scrollTop < 4); $('.lid').style.setProperty('--up', `${-v.scrollTop}px`); $('.lid').style.setProperty('--wh', `${$('.wall', v).offsetHeight}px`); if (v) $('.lid svg').style.transform = S.view === 'progress' ? `translateY(${$('.curve', v).offsetTop - v.scrollTop}px)` : 'translateY(999px)'; };
const line = (v) => { const h = $('.hero', v); return clamp(h.offsetHeight - v.scrollTop, 0, S.H); };
// the line between wall and floor slides from where it was to where it belongs
export function horizon(v, from) { const w = $('.wall', v), h = w.offsetHeight; from += v.scrollTop + h - $('.hero', v).offsetHeight; if (!h || Math.abs(from - h) < 2 || !S.live) return; move(w, [{ transform: `scaleY(${from / h})` }, { transform: 'none' }], 560); }
export function go(id, { still = false, back = false } = {}) {
  const a = views[S.view], b = views[id]; if (id === S.view && !still) { b.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  const from = line(a), was = S.view; hush(); if (!still && !back) { if (isTab(id)) S.trail = []; else { S.trail.push(was); if (!embed) history.pushState({ d: S.trail.length }, ''); } }
  S.view = id; app.dataset.view = id; if (!isTab(id) && !back) b.scrollTop = 0; $$('.view').forEach((v) => { v.classList.toggle('on', v === b); v.inert = v !== b; });
  const n = TABS.indexOf(id), deep = n < 0; app.classList.toggle('deep', deep); $('.tabs').inert = deep; $$('.tabs [data-go]').forEach((t) => { if (t.dataset.go === id) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); }); if (!deep) $('.tabs').style.setProperty('--n', n);
  [a, b].forEach((w) => $$('.hero > *, .floor, .foot', w).forEach(fresh)); SHOW[id]?.({ still, back, was }); lid(); if (still || !S.live) return;
  if (a !== b && !calm.matches) { a.classList.add('bye'); setTimeout(() => a.classList.remove('bye'), 170); } horizon(b, from);
  [...$('.hero', b).children].filter((e) => !e.matches('.cap,.wall,.prop')).concat($('.floor', b), $('.foot', b) || []).forEach((e) => move(e, [{ opacity: 0, transform: `translate3d(${back ? -14 : isTab(id) ? 0 : 18}px,${isTab(id) && !back ? 10 : 0}px,0)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 50, fill: 'backwards' }));
}
export function back() { const to = S.trail.pop() || 'today'; go(to, { back: true }); }
if (!embed) addEventListener('popstate', () => { if (app.classList.contains('ask')) shut(); if (!isTab(S.view) && S.trail.length) back(); });
ACT.back = () => { if (!embed && history.state?.d) history.back(); else back(); };
ACT.shut = () => shut();
ACT.say = (x) => { toast(x || 'This opens in the real app.'); $('.toast').classList.add('plain'); };

/* pop-up sheets */
const modal = $('.modal'), inner = $('.body', modal); let opener, gone;
export const sheet = inner;
inner.addEventListener('scroll', () => modal.classList.toggle('down', inner.scrollTop > 2), { passive: true });
export function ask(html, { tall = false, done } = {}) { if (!app.classList.contains('ask')) opener = document.activeElement; gone?.(); gone = done; inner.innerHTML = html; inner.scrollTop = 0; modal.classList.remove('down'); modal.classList.toggle('tall', tall); app.classList.add('ask'); modal.inert = false; views[S.view].inert = true; $('.tabs').inert = true; modal.style.transform = ''; modal.focus({ preventScroll: true, focusVisible: false }); }
export function shut() { if (!app.classList.contains('ask')) return; app.classList.remove('ask'); modal.inert = true; modal.style.transform = ''; views[S.view].inert = false; $('.tabs').inert = !isTab(S.view); gone?.(); gone = null; if (opener?.isConnected) opener.focus({ preventScroll: true, focusVisible: false }); }
$('.veil').addEventListener('click', shut); addEventListener('keydown', (e) => { if (e.key === 'Escape') shut(); });
{ const g = $('.grab'); let y0 = null, dy = 0; g.addEventListener('pointerdown', (e) => { y0 = e.clientY; dy = 0; modal.style.transition = 'none'; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointermove', (e) => { if (y0 === null) return; dy = Math.max(0, (e.clientY - y0) / S.z); modal.style.transform = `translate3d(0,${dy}px,0)`; }); ['pointerup', 'pointercancel'].forEach((n) => g.addEventListener(n, () => { if (y0 === null) return; y0 = null; modal.style.transition = ''; if (dy > 80) shut(); else modal.style.transform = ''; })); }

/* pieces used on many screens */
// one line, as large as it fits
// a tap or a sideways move picks something; a finger that only wants to scroll the page does not
export function scrub(el, pick) { let x0 = null, on = false; el.addEventListener('pointerdown', (e) => { x0 = e.clientX; on = false; }); addEventListener('pointermove', (e) => { if (x0 === null) return; on ||= Math.abs(e.clientX - x0) > 5; if (on) pick(e); }); addEventListener('pointerup', (e) => { if (x0 === null) return; x0 = null; if (!on) pick(e); }); addEventListener('pointercancel', () => { x0 = null; }); }
export const snug = (e) => { e.style.fontSize = ''; const a = e.clientWidth, w = e.scrollWidth; if (a && w > a) e.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(e).fontSize) * a / w * 10) / 10}px`; };
export const btn = (c, t, a) => `<button class="btn ${c}" ${a}>${t}</button>`;
export const tick = (on, img = 'dim') => `<span class="ck${on ? ' on' : ''}"><img src="img/mini-${img}.webp" alt=""><img class="b" src="img/mini-lit.webp" alt="">${icon('check')}</span>`;
export const row = (lead, title, sub, end = '', attr = '', tag = 'button') => `<${tag} class="row" ${attr}>${lead}<span class="tx"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</span>${end}</${tag}>`;
export const pic = (n) => `<span class="ic">${icon(n)}</span>`, go_ = '<svg class="go" aria-hidden="true"><use href="#right"/></svg>';
export const head = (t, end = '') => `<div class="hd"><h2>${t}</h2>${end}</div>`, link = (t, a) => `<button class="lk" ${a}>${t}</button>`;
export const pills = (list, on, act, label) => `<div class="chips" role="group" aria-label="${label}">${list.map((t) => { const [v, n] = Array.isArray(t) ? t : [t, t]; return `<button data-act="${act}" data-x="${v}" aria-pressed="${on.includes(v)}">${n}</button>`; }).join('')}</div>`;
export const press = (b, v) => b.setAttribute('aria-pressed', v), only = (b) => $$('button', b.parentElement).forEach((x) => press(x, x === b));
export const seg = (list, on, act, label) => `<div class="seg" role="group" aria-label="${label}" style="--of:${list.length};--at:${list.findIndex(([v]) => v === on)}">${list.map(([v, t]) => `<button data-act="${act}" data-x="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</div>`;
export const slide = (b) => { only(b); b.parentElement.style.setProperty('--at', [...b.parentElement.children].indexOf(b)); };
export const FACES = { Taylor: '#ffb4dc;color:#4b0c3b', Jordan: '#a53d83;color:#fff', Maya: '#fff;color:#5d1149', Priya: '#d873b4;color:#2b0a26', Chloe: '#5e2050;color:#fff', Dana: '#7d2c67;color:#fff', Grace: '#e9c3d9;color:#3d0b30', Sofia: '#40193b;color:#fff' };
export const face = (n, c = '') => `<span class="face ${c}" aria-hidden="true" style="background:${FACES[n] || FACES.Priya}">${n[0]}</span>`;

/* every tap lands here */
app.addEventListener('click', (e) => { const b = e.target.closest('button,[data-act]'); if (!b || b.disabled || !app.contains(b)) return; const d = b.dataset; if (d.act) ACT[d.act]?.(d.x, b, e); else if (d.open) OPEN[d.open]?.(d.x, b, e); else if (d.go) { shut(); go(d.go); } });
