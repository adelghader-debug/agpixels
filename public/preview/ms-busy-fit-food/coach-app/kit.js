// Pieces the coach's screens share. A screen is drawn again from its own numbers after every tap, so what you see is always what was set.
import { $, $$, calm } from './stage.js';
import { S, ACT, SHOW, RESET, HOOK, app, views, view, icon, ask, shut, sheet, safe, clamp, toast, buzz, go, face, go_, lid, move } from './core.js';
export const F = [], on = (fn, more = '') => `data-act="f" data-x="${F.push(fn) - 1}" ${more}`;
// what was asked for last, so that "Try again" can do exactly that once more
let act = null; export const doing = (fn) => { act = fn; return fn(); };
ACT.f = (x, b, e) => { const fn = F[x]; if (fn) doing(() => fn(b, e)); };
export const Z = {}, OPENED = {};                                              // loading, failed or empty; which sections are open
RESET.push(() => { for (const k in Z) delete Z[k]; for (const k in OPENED) delete OPENED[k]; });
// When something fails, the message gets a strip of its own at the very bottom and the page ends above it: nothing is covered. What a second try can solve keeps "Try again" and stays until it is done or closed
const AGAIN = /check your connection|couldn't|failed|could not be/i, NOT = /permission|^allow|your access|too big|over \d|longer than|shorter|web link|already|^client added|^challenge created|^saved, but|go to |camera|up to \d/i, KEEP = ['hold', 'preview'];
let since = 0, offT; export const unbad = () => { const e = $('.toast', app); clearTimeout(offT); if (!e.classList.contains('bad')) return; e.classList.remove('on', 'bad'); app.classList.remove('err'); app.style.removeProperty('--err'); };
export const bad = (t, redo) => {
  const fn = redo || act, can = !!fn && AGAIN.test(t) && !NOT.test(t), e = $('.toast', app); toast(can ? t.replace(/ and try again\./, '.').replace(/, try again\.$/, '.') : t, true); since = Date.now(); const s = document.createElement('span'); s.textContent = e.textContent; e.replaceChildren(s);
  const add = (c, html, label, f) => { const b = document.createElement('button'); b.className = c; b.innerHTML = html; if (label) b.setAttribute('aria-label', label); b.onclick = f; e.append(b); return b; };
  if (can) { const b = add('btn s', 'Try again', '', () => { if (b.disabled) return; b.disabled = true; b.innerHTML = spin(); setTimeout(() => { for (const k in Z) if (!KEEP.includes(k) && !['load', 'empty'].includes(Z[k])) delete Z[k]; unbad(); doing(fn); }, calm.matches ? 60 : 650); }); }
  add('ib', icon('x'), 'Close this message', () => unbad()); app.classList.add('err'); app.style.setProperty('--err', `${app.clientHeight - e.offsetTop}px`); clearTimeout(offT); if (!can) offT = setTimeout(unbad, 6000);
};
// a short message goes above the buttons at the bottom of the page or window, never on top of them
const lift = () => { const e = $('.toast', app), r = app.getBoundingClientRect(), l = app.classList.contains('ask') ? $('.modal', app) : $('.view.on', app), f = l && [...l.querySelectorAll('.foot')].find((x) => x.offsetHeight > 20), b = f && !e.classList.contains('bad') ? f.getBoundingClientRect() : null; e.style.bottom = b && b.top < r.bottom ? `${Math.round((r.bottom - b.top) * app.offsetHeight / r.height + 10)}px` : ''; };
HOOK.toast = (isBad) => { if (!isBad) unbad(); $('.toast', app).style.bottom = ''; if (!isBad) requestAnimationFrame(lift); }; RESET.push(() => { act = null; unbad(); });
new MutationObserver(() => { if (Date.now() - since > 700) unbad(); }).observe(app, { attributes: true, attributeFilter: ['data-view'] });
export const cap = (t) => t[0].toUpperCase() + t.slice(1), first = (n) => n.split(' ')[0], many = (n, w, p = `${w}s`) => `${n} ${n === 1 ? w : p}`;

/* screens */
const DEF = {};
export function screen(id, label, d) { const v = view(id, label, '<div class="wb"></div>', '', { cls: d.cls || '', foot: d.foot ? ' ' : '' }); DEF[id] = d; SHOW[id] = (o) => { d.show?.(o); paint(id, true); d.after?.(o); }; return v; }
const strips = (r, set) => $$('.types', r).forEach((e, i) => { if (set) { if (set[i] !== undefined) e.scrollLeft = set[i]; } }), read = (r) => $$('.types', r).map((e) => e.scrollLeft);
// the chosen tab of a sideways row is always in sight
export const inSight = (r) => $$('.types', r).forEach((e) => { if (e.classList.contains('last')) { e.scrollLeft = 1e5; return; } const b = $('[aria-pressed=true]', e); if (b) e.scrollLeft = Math.max(0, b.offsetLeft - e.clientWidth / 2 + b.offsetWidth / 2); });
export function paint(id = S.view, anew) { const d = DEF[id], v = views[id]; if (!d) return; const y = v.scrollTop, x = read(v); $('.wb', v).innerHTML = d.wall(); $('.floor', v).innerHTML = d.floor(); const f = $('.foot', v); if (f) { const h = d.foot(); f.innerHTML = h; f.hidden = !h; } if (!anew) { v.scrollTop = y; strips(v, x); } else inSight(v); if (id === S.view) lid(); }
export const part = (name, fn, tag = 'div', c = '') => { PARTS[name] = fn; return `<${tag} data-part="${name}" class="${c}">${fn()}</${tag}>`; }; const PARTS = {};
export const rep = (...names) => names.forEach((n) => $$(`[data-part="${n}"]`, app).forEach((e) => { const x = read(e); e.innerHTML = PARTS[n](); strips(e, x); }));

/* windows from the bottom; one can lie on top of another */
let cur = null; const UNDER = [];
const put = () => { ask(cur.fn(), { tall: cur.tall }); inSight(sheet); cur.after?.(); };
export const win = (fn, o = {}) => { UNDER.length = 0; cur = { fn, ...o }; put(); }, sub = (fn, o = {}) => { if (!app.classList.contains('ask')) return win(fn, o); UNDER.push(cur); cur = { fn, ...o }; put(); };
export const rewin = () => { const y = sheet.scrollTop, x = read(sheet); sheet.innerHTML = cur.fn(); sheet.scrollTop = y; strips(sheet, x); };
export const close = () => { cur = null; UNDER.length = 0; shut(); }, up = () => { if (UNDER.length) { cur = UNDER.pop(); put(); } else close(); };
export const leave = () => { if (cur?.guard?.()) { sure('Discard changes?', cur.lose || 'What you changed here is not saved.', 'Discard', () => close(), { red: true }); return; } up(); };
HOOK.down = leave; ACT.shut = leave; RESET.push(() => { cur = null; UNDER.length = 0; });
export const x_ = (label = 'Close') => `<button class="ib" ${on(() => leave())} aria-label="${label}">${icon('x')}</button>`;
export const wtop = (t, end = x_()) => `<div class="wtop"><h2>${t}</h2>${end}</div>`;
export const sure = (title, text, yes, fn, { red, no = 'Cancel' } = {}) => sub(() => `<h2>${title}</h2><p class="mut">${text}</p><div class="acts pair">${b_('g', no, () => up())}${b_(red ? 'r' : 'w', yes, () => { up(); doing(fn); })}</div>`);

/* buttons, fields, rows */
export const b_ = (c, t, fn, more = '') => `<button class="btn ${c}" ${on(fn, more)}>${t}</button>`, l_ = (t, fn, more = '') => `<button class="lk" ${on(fn, more)}>${t}</button>`, i_ = (n, label, fn, c = '', more = '') => `<button class="ib ${c}" ${on(fn, more)} aria-label="${label}">${icon(n)}</button>`;
export const spin = (c = '') => `<i class="spin ${c}" role="img" aria-label="Loading"></i>`;
// a button that takes a moment: a turning circle, then the result
export const busy = (b, fn, word) => { if (b.classList.contains('busy')) return; const h = b.innerHTML; b.classList.add('busy'); b.innerHTML = word ? `${spin()}${word}` : spin(); if (Z.hold) return; setTimeout(() => { b.classList.remove('busy'); if (b.isConnected) b.innerHTML = h; doing(fn); }, calm.matches ? 60 : 650); };
export const r_ = (lead, t, s, fn, end = go_, more = '') => (fn ? `<button class="row" ${on(fn, more)}>` : '<div class="row">') + `${lead}<span class="tx"><b>${t}</b>${s ? `<small>${String(s).replace(/(\w)@(\w)/g, '$1@<wbr>$2')}</small>` : ''}</span>${end}${fn ? '</button>' : '</div>'}`;
export const who = (n, c = '') => face(n, c), ico = (n, c = '') => `<span class="ic ${c}">${icon(n)}</span>`;
export const chips = (list, is, fn, label = '') => `<div class="chips" role="group" aria-label="${label}">${list.map((t) => { const [v, n] = Array.isArray(t) ? t : [t, t]; return `<button ${on((b) => fn(v, b), `aria-pressed="${!!is(v)}"`)}>${n}</button>`; }).join('')}</div>`;
export const strip = (list, is, fn, label = '', c = '') => `<div class="types ${c}">${chips(list, is, fn, label)}</div>`;
export const segm = (list, at, fn, label = '') => `<div class="seg" role="group" aria-label="${label}" style="--of:${list.length};--at:${list.findIndex(([v]) => v === at)}">${list.map(([v, t]) => `<button ${on((b) => fn(v, b), `aria-pressed="${v === at}"`)}>${t}</button>`).join('')}</div>`;
app.addEventListener('input', (e) => { const k = e.target.dataset?.i; if (k) F[k]?.(e.target.value, e.target); });
export const inp = (v, fn, o = {}) => { const a = `data-i="${F.push(fn) - 1}" placeholder="${o.hint || ''}" aria-label="${o.label || o.hint || ''}" ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="off" ${o.num ? 'inputmode="decimal"' : ''}`; return o.rows ? `<textarea class="area ${o.c || ''}" rows="${Math.max(o.rows, Math.min(9, Math.ceil(String(v ?? '').length / 26)))}" ${a}>${safe(String(v ?? ''))}</textarea>` : `<input class="area one ${o.c || ''}" type="${o.type || 'text'}" value="${safe(String(v ?? ''))}" ${a}>`; };
export const field = (label, v, fn, o = {}) => `<label class="fl2"><span>${label}</span>${inp(v, fn, { label, ...o })}${o.under ? `<small>${o.under}</small>` : ''}</label>`;
export const find = (v, hint, fn) => `<div class="find"><label>${icon('search')}<input type="text" value="${safe(v)}" data-i="${F.push((t, e) => { const c = e.closest('.find').querySelector('button'); c.hidden = !t; fn(t); }) - 1}" placeholder="${hint}" aria-label="${hint}" autocomplete="off"></label><button ${on((b) => { const i = b.closest('.find').querySelector('input'); i.value = ''; b.hidden = true; i.blur(); fn(''); })} aria-label="Clear search" ${v ? '' : 'hidden'}>${icon('x')}</button></div>`;
// minus, a number, plus
export const count = (label, n, fn, { sub = '', unit = '' } = {}) => `<div class="serve2"><span><b>${label}</b>${sub ? `<small>${sub}</small>` : ''}</span><button class="rb" ${on((b) => fn(-1, b))} aria-label="Less ${label.toLowerCase()}">${icon('minus')}</button><output>${n}${unit ? `<small>${unit}</small>` : ''}</output><button class="rb" ${on((b) => fn(1, b))} aria-label="More ${label.toLowerCase()}">${icon('plus')}</button></div>`;
export const sw = (t, s, is, fn, more = '') => `<button class="row" role="switch" ${on(fn, `aria-checked="${!!is}" ${more}`)}><span class="tx"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><i class="sw"></i></button>`;
export const box = (is, t, s, fn, lead = '', c = '', more = '') => `<button class="row" ${on(fn, `aria-pressed="${!!is}" ${more}`)}>${lead}<span class="tx"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><i class="cb ${c}">${icon('check')}</i></button>`;
export const picks = (list, is, fn) => `<div class="picks two3">${list.map(([v, t, s]) => `<button ${on((b) => fn(v, b), `aria-pressed="${!!is(v)}"`)}><span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span><i class="cb rd">${icon('check')}</i></button>`).join('')}</div>`;
// a choice: shows what is chosen and opens a list window with a tick on it
export const choice = (label, v, list, fn, { find: f = false, title = label, text = '', dis } = {}) => { const rows = list.filter((x) => !x.head), at = rows.find((x) => x[0] === v); return `<div class="fl2"><span>${label}</span><button class="pickf" ${on(() => { let q = ''; sub(() => { const ls = () => { let h = '', was = ''; const l = list.flatMap((x) => { if (x.head) { h = x.head; return []; } if (!`${h} ${x[1]} ${x[2] || ''}`.toLowerCase().includes(q.trim().toLowerCase())) return []; const top = h !== was ? [{ head: h }] : []; was = h; return [...top, x]; }); return l.map((x) => (x.head ? `<h3>${x.head}</h3>` : box(x[0] === v, x[1], x[2], () => { buzz(); up(); fn(x[0]); }, x[3] || '', 'rd'))).join('') || '<p class="mut none">No matches.</p>'; }; return `${wtop(title)}${f ? find('', f === true ? 'Search' : f, (t) => { q = t; rep('choice'); }) : ''}${part('choice', ls, 'div', 'lines')}`; }, { tall: f }); }, dis ? 'disabled' : '')}><b>${at ? at[1] : 'Choose'}</b>${icon('down')}</button>${text ? `<small>${text}</small>` : ''}</div>`; };
export const h_ = (t, end = '') => `<div class="hd"><h2>${t}</h2>${end}</div>`;
export const sec = (t, inner, end = '', c = '') => `<section class="${c}">${h_(t, end)}${inner}</section>`;
export const panel = (inner, c = '') => `<div class="panel ${c}">${inner}</div>`;
// a section that opens and closes, and remembers it
export function fold(key, t, fn, { open = false, sum = '', c = '' } = {}) { const is = OPENED[key] ?? open; const me = () => fold(key, t, fn, { open, sum, c }); return `<section class="acc ${c}${is ? ' open' : ''}"><button class="acch" ${on((b) => { OPENED[key] = !is; const s = b.closest('.acc'); s.outerHTML = me(); lid(); }, `aria-expanded="${is}"`)}><h2>${t}</h2>${sum && !is ? `<small>${sum}</small>` : ''}${icon('down')}</button>${is ? `<div class="accb">${fn()}</div>` : ''}</section>`; }
// the filters fold away; the row says what is on
export const filters = (key, onNow, clear, inner) => { const is = OPENED[key] ?? false; return `<div class="filt2${is ? ' open' : ''}"><div class="frow"><button ${on(() => { OPENED[key] = !is; paint(); }, `aria-expanded="${is}"`)}>${icon('funnel')}<b>Filters</b><span>${onNow || ''}</span>${icon('down')}</button>${onNow ? i_('x', 'Clear all filters', clear, 'flat') : ''}</div>${is ? inner() : ''}</div>`; };

/* loading, failed, empty */
export const sk = (n = 5, c = '') => `<div class="sks ${c}" role="status" aria-label="Loading">${Array.from({ length: n }, () => '<div class="sk"><i></i><p><u></u><u></u></p></div>').join('')}</div>`;
export const wheel = () => `<div class="load">${spin('big')}</div>`;
export const none = (t, s, btn = '') => `<div class="empty"><h2>${t}</h2><p class="mut">${s}</p>${btn}</div>`;
export const again = (key, then) => b_('w s', 'Try again', () => { Z[key] = 'load'; (then || paint)(); setTimeout(() => { Z[key] = ''; (then || paint)(); }, calm.matches ? 60 : 800); });
export const oops = (key, t, why = 'You appear to be offline. Check your connection and try again.', more = '', then) => `<div class="empty oops">${ico('warn')}<h2>${t}</h2><p class="mut">${why}</p><div class="acts mid">${again(key, then)}${more}</div></div>`;
export const guard = (key, { err, why, empty, load, more } = {}) => (Z[key] === 'load' ? load || sk() : Z[key] === 'err' ? oops(key, err, why, more) : Z[key] === 'empty' && empty ? empty : '');

/* charts: a number over every point and a date under every point */
export function line(pts, { unit = '', h = 178, label = '' } = {}) {
  const n = pts.length, step = Math.max(46, 330 / Math.max(1, n - 1) * 0.94), w = Math.max(342, step * (n - 1) + 56), y = pts.map((p) => p[1]), hi = Math.max(...y), lo = Math.min(...y), P = y.map((v, i) => [28 + (w - 56) * (n > 1 ? i / (n - 1) : 0.5), 34 + (h - 88) * (hi - v) / (hi - lo || 1)]);
  return `<div class="types last chart"><svg class="lc" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}: ${pts.map((p) => `${p[0]} ${p[1]}${unit}`).join(', ')}"><path class="ln2" pathLength="1" d="M${P.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === n - 1 ? 6 : 4.5}"/><text x="${p[0]}" y="${p[1] - 13}">${pts[i][2] ?? y[i]}</text><text class="d" x="${p[0]}" y="${h - 16}">${pts[i][0].split(' ')[1] || pts[i][0]}</text><text class="d m" x="${p[0]}" y="${h - 2}">${pts[i][0].split(' ')[1] ? pts[i][0].split(' ')[0] : ''}</text>`).join('')}</svg></div>`;
}
// bars, with what was planned standing lighter behind them
export const bars = (l, { goal, fn, fmt = (v) => v, label = '' } = {}) => { const top = Math.max(goal || 0, ...l.map((x) => Math.max(x.v, x.g || 0)), 1) * 1.06; return `<div class="cbars" style="--n:${l.length}" role="img" aria-label="${label}">${goal ? `<i class="goal2" style="bottom:calc(36px + 92px*${(goal / top).toFixed(3)})"><small>${fmt(goal)}</small></i>` : ''}${l.map((x, i) => `<${fn ? 'button' : 'p'} ${fn ? on(() => fn(x, i), `aria-label="${x.d} ${x.m || ''}, ${fmt(x.v)}"`) : ''} class="${x.on ? 'on' : ''}"><b>${x.v ? fmt(x.v) : ''}</b><span>${x.g ? `<u style="height:${(x.g / top * 92).toFixed(1)}px"></u>` : ''}<i style="height:${Math.max(x.v ? 3 : 1, x.v / top * 92).toFixed(1)}px"></i></span><em>${x.d}${x.m ? `<small>${x.m}</small>` : ''}</em></${fn ? 'button' : 'p'}>`).join('')}</div>`; };
// how a day went: on target, close, off
export const dot = (k) => `<i class="dt ${k || ''}"></i>`, coin = (n, k = 'lit', c = '') => `<span class="coin ${c}"><img src="img/mini-${k}.webp" alt=""><b>${n}</b></span>`;
export const ring = (pct, inner, c = '') => `<span class="ringp ${c}" style="--p:${clamp(pct / 100, 0, 1)}"><span class="half"><img src="img/ring-dim.webp" alt=""><img class="on" src="img/ring-now.webp" alt=""></span><b>${inner}</b></span>`;
export const meter = (pct, c = '') => `<span class="track ${c}"><u style="transform:scaleX(${clamp(pct / 100, 0, 1)})"></u></span>`;
// the picture of an exercise: its own one, else the still of its video, else a barbell or the kind of cardio
export const cardio = (n, is) => { const t = n.toLowerCase(); return /\b(bike|cycl|spin)/.test(t) ? 'xj-bike' : /\brow(er|ing)?\b/.test(t) ? (is ? 'xj-row' : 'barbell') : /\b(stair|step ?mill|stepper)/.test(t) ? 'xj-stairs' : /\b(treadmill|walk)/.test(t) ? (is ? 'xj-walk' : 'barbell') : /\b(run|jog|sprint|elliptical)/.test(t) ? 'run' : /\bjump ?rope|skipping\b/.test(t) ? 'xj-rope' : /\bswim/.test(t) ? 'xj-swim' : is ? 'run' : 'barbell'; };
export const thumb = (x) => (x.video ? play(x.n) : x.pic ? `<span class="thv"><img src="img/${x.pic}.webp" alt=""></span>` : ico(cardio(x.n, x.type === 'Cardio'), 'xj-k'));
// @names: when two people share a first name, the first letter of the last name is added, and more letters if that is the same too
export const tagIn = (n, all) => { const a = first(n), z = (x) => x.split(' ').slice(1).at(-1) || '', t = all.filter((x) => x !== n && first(x) === a); if (!t.length || !z(n)) return a; let k = 1; while (k < z(n).length && t.some((x) => z(x).slice(0, k) === z(n).slice(0, k))) k++; return `${a} ${z(n).slice(0, k)}${k === z(n).length ? '' : '.'}`; };
export const play = (n) => `<button class="thv" ${on(() => film(n))} aria-label="Play the video of ${n}"><img src="img/w25.webp" alt="">${icon('play')}</button>`;
// video and photos fill the screen; × or a tap beside them closes
export const film = (t) => { const e = document.createElement('div'); e.className = 'full2'; e.innerHTML = `<div class="top"><p class="tt l">${t}</p><button class="ib" aria-label="Close">${icon('x')}</button></div><div class="filmb"><img src="img/w45.webp" alt=""><button class="rb w" aria-label="Pause">${icon('pause')}</button></div><p class="mut mid">0:04 of 0:38</p>`; const c = e.querySelectorAll('button'); c[0].onclick = () => e.remove(); c[1].onclick = () => { const p = c[1].dataset.p !== '1'; c[1].dataset.p = p ? '1' : ''; c[1].innerHTML = icon(p ? 'play' : 'pause'); c[1].setAttribute('aria-label', p ? 'Play' : 'Pause'); }; app.append(e); };
export const photos = (list, at = 0) => { const e = document.createElement('div'); e.className = 'full2'; const d = () => { const p = list[at]; e.innerHTML = `<div class="top"><p class="tt l">${p.t || ''}<small>${list.length > 1 ? `${at + 1} of ${list.length}` : ''}</small></p><button class="ib" aria-label="Close">${icon('x')}</button></div><div class="shotb">${p.html || `<img src="${p.src}" alt="${p.t || ''}">`}</div>${list.length > 1 ? `<div class="acts mid"><button class="rb" aria-label="Photo before" ${at ? '' : 'disabled'}>${icon('left')}</button><button class="rb" aria-label="Next photo" ${at < list.length - 1 ? '' : 'disabled'}>${icon('right')}</button></div>` : '<i class="gap"></i>'}`; const c = e.querySelectorAll('button'); c[0].onclick = () => e.remove(); if (c[1]) { c[1].onclick = () => { at--; d(); }; c[2].onclick = () => { at++; d(); }; } }; let x0 = null, slid = false; e.style.touchAction = 'none'; e.ondragstart = () => false; e.addEventListener('click', (q) => { if (!slid && (q.target === e || q.target.classList.contains('shotb'))) e.remove(); }); e.addEventListener('pointerdown', (q) => { x0 = q.clientX; slid = false; }); e.addEventListener('pointerup', (q) => { const by = x0 === null ? 0 : q.clientX - x0, to = at + (by < -40) - (by > 40); x0 = null; slid = Math.abs(by) > 40; if (to !== at && list[to]) { at = to; d(); } }); d(); app.append(e); };
RESET.push(() => $$('.full2', app).forEach((e) => e.remove()));
export const glide = (e) => move(e, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 260);
export { S, go, toast, buzz, icon, safe, go_, paint as redraw };
/* press and hold: opens a menu, and the tap that ends it does nothing. A right click does the same on a computer */
export const hold = (fn) => `data-h="${F.push(fn) - 1}"`;
{ let t = 0, x = 0, y = 0, ate = false; const run = (e) => { ate = true; buzz(14); F[e.dataset.h]?.(e); };
  app.addEventListener('pointerdown', (e) => { const h = e.target.closest('[data-h]'); ate = false; if (!h) return; [x, y] = [e.clientX, e.clientY]; clearTimeout(t); t = setTimeout(() => run(h), 480); });
  app.addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 9) clearTimeout(t); }); ['pointerup', 'pointercancel'].forEach((n) => app.addEventListener(n, () => clearTimeout(t)));
  app.addEventListener('contextmenu', (e) => { const h = e.target.closest('[data-h]'); if (!h) return; e.preventDefault(); clearTimeout(t); if (!ate) run(h); }); app.addEventListener('click', (e) => { if (ate) { ate = false; e.stopPropagation(); e.preventDefault(); } }, true); }
