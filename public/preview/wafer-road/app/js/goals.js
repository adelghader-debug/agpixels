// The goals page: the same road seen from the side, and you walk along it. Every goal has its own stretch. The road is gold as far as this goal has been saved, and the person stands where the gold ends.
// The nearest goal comes first, completed ones lie before the start, and at the end there is a free place for the next one.
import { S, G, E, t, rtl, dock, visit, layer, unlayer, post } from './app.js';
import { GOALS, DONE, PICS, free, date } from './copy.js';
import { PER, FAR, STEP, ZOOM, CYCLE, ROAD, BOX } from './way.js';
import { $, $$, icon, money, fmt, clamp, Body, EASE, anim, arrive, reduced, soft, keyed } from './core.js';
import { openTalk, again } from './talk.js';

const AIM = 286, BACK = 232, RUN = 174, SPARE = 0.64, HEAD = 145;                    // on a 393 wide phone: where the goal stands, how far before it the person begins, how far the gold can grow, where one stands at the free place, height of the person
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const name = (g) => esc(g[S.lang]);
const part = (g) => Math.min(1, g.now / g.of), full = (g) => g.now >= g.of, pct = (g) => (full(g) ? 100 : Math.min(99, Math.round(part(g) * 100)));
export const left = (g) => Math.max(0, g.of - g.now);
export const R = { on: false, L: [], at: 0, first: 0, sd: 1, k: 1, K: 1, d: 0, talk: false };           // L: all stops along the road; k: size of this phone against 393, K: the size everything is laid out in right now (larger while you talk)
const P = { seen: 0, t: 0, walking: false, since: 0, last: 0, dist: 0, row: 'r', key: '', face: '', wave: 0, talk: 0, blink: 0, still: 0 };
let cam, me, near, tw = 0, mw = 0, going = null, el = {}, kept = null;

// ── the road ──
const mid = (i) => (i + 0.5) * STEP, share = (s) => (s.free ? SPARE : s.done ? 1 : part(s.g)), foot = (i) => mid(i) - BACK + RUN * share(R.L[i]);
const roadY = (x) => { const f = ((((x % PER) + PER) % PER) / PER) * (ROAD.length - 1), n = Math.floor(f); return ROAD[n] + ((ROAD[n + 1] ?? ROAD[n]) - ROAD[n]) * (f - n); };
const stops = () => { R.L = [...[...DONE].reverse().map((g) => ({ g, done: true })), ...[...GOALS].sort((a, b) => part(b) - part(a)).map((g) => ({ g })), { free: true }]; R.first = DONE.length; };
const spot = (c) => { const n = R.L.length, i = clamp(Math.floor(c), 0, n - 2), a = foot(i), b = foot(i + 1), f = c - i; return a + (b - a) * f; };                                        // between two goals the person walks from one standing place to the next, exactly as far as the land has moved

// ── the pictures ──
const PARTS = { trip: [['case'], ['plane', 16, -74]] }, parts = (p) => PARTS[p] || [[p]], TOP = { trip: [0, -92], camp: [-37, -103], umrah: [26, -138] };
export const box = (x, y, w, h) => `--x:${+x.toFixed(2)};--y:${+y.toFixed(2)};--w:${+w.toFixed(2)};--h:${+h.toFixed(2)}`, pic = (n) => `src="img/way/${n}.webp" alt="" draggable="false" decoding="sync"`;
const around = (p) => { const b = parts(p).map(([n, x = 0, y = 0]) => { const q = BOX[n]; return [q[0] + x, q[1] + y, q[0] + x + q[2], q[1] + y + q[3]]; }), l = Math.min(...b.map((q) => q[0])), o = Math.min(...b.map((q) => q[1])); return [l, o, Math.max(...b.map((q) => q[2])) - l, Math.max(...b.map((q) => q[3])) - o]; };
const things = (p) => { const [x, y] = around(p); return parts(p).map(([n, dx = 0, dy = 0]) => { const q = BOX[n]; return `<span class="r-b ${n}" style="${box(q[0] + dx - x, q[1] + dy - y, q[2], q[3])}"><img ${pic(n)}></span>`; }).join(''); };
const shade = (i, p) => { const n = parts(p)[0][0] + '-s', q = BOX[n]; return `<img class="r-s" data-i="${i}" ${pic(n)} style="${box(R.sd * mid(i) + q[0], q[1], q[2], q[3])}">`; };
const stand = (i, p) => { const [x, y, w, h] = around(p); return `<button class="r-th ${p}" data-i="${i}" tabindex="-1" aria-hidden="true" style="${box(R.sd * mid(i) + x, y, w, h)}">${things(p)}</button>`; };
const label = (s, i) => { if (i === R.wait) return ''; const [x, y] = s.free ? [0, -34] : TOP[s.g.pic] || [around(s.g.pic)[0] + around(s.g.pic)[2] / 2, around(s.g.pic)[1]]; return `<span class="r-tag${s.free ? ' add' : ''}" data-i="${i}" style="--x:${+(R.sd * mid(i) + x).toFixed(2)};--y:${y}">${s.free ? icon('plus') : s.done || full(s.g) ? `<i class="tick">${icon('check')}</i>` : pct(s.g) + '%'}</span>`; };
export const person = () => { const w = S.who, row = BOX[w + '-r'], q = (n) => box(...BOX[n].map((v) => v / ZOOM)); return `<span class="r-w r" style="${box(...row)}"><img ${pic(w + '-r')}></span><span class="r-w l" style="${box(...row)}"><img ${pic(w + '-l')}></span><img class="r-f" ${pic(w + '-0')} style="${q(w + '-0')}"><span class="r-v" style="${q(w + '-w')}"><img ${pic(w + '-w')}></span><span class="r-m" style="${q(w + '-m')}"><img ${pic(w + '-m')}></span>`; };
const vein = (s, i) => { if (s.free) return ''; const a = mid(i) - STEP + 30, z = s.done ? mid(i) + 36 : mid(i) - BACK + RUN + 12, x0 = R.sd > 0 ? a : -z, [, y, , h] = BOX.gold; return `<i class="r-g" data-i="${i}" style="${box(x0, y, z - a, h)};--o:${+(((x0 % PER) + PER) % PER).toFixed(2)}"></i>`; };
const times = (n, f = 1) => Math.ceil((1.6 * G.W) / (BOX[n][2] * f * R.k)) + 1, along = (n, f = 1) => { const [, y, w, h] = BOX[n].map((v) => v * f); return Array.from({ length: times(n, f) }, (_, i) => `<img ${pic(n)} style="${box(w * i, y, w, h)}">`).join(''); };          // the same piece again and again, as often as the screen is wide
const NAMES = () => ['land', 'gold', 'far', ...new Set(PICS.flatMap((p) => parts(p).map((q) => q[0]).flatMap((n) => (n === 'plane' ? [n] : [n, n + '-s'])))), ...['-r', '-l', '-0', '-w', '-m', '-s'].map((x) => S.who + x)];
let loading = {}; export const loadGoals = () => (loading[S.who] ||= Promise.all(NAMES().map((n) => { const i = new Image(); i.src = `img/way/${n}.webp`; (kept ||= []).push(i); return i.decode().catch(() => {}); })));

// ── what the sheet says ──
const w = () => t().way, sum = (g) => `${money(g.now, 0)} ${t().of} ${money(g.of, 0)}`;
const chip = (s, i) => (s.free ? `<button class="g-c new" data-i="${i}" aria-label="${w().next}">${icon('plus')}</button>` : `<button class="g-c ${s.g.pic}" data-i="${i}" aria-label="${name(s.g)}, ${s.done || full(s.g) ? 100 : pct(s.g)}%"><img src="img/land/isle-${s.g.pic}.webp" alt="" draggable="false">${s.done || full(s.g) ? `<i class="tick">${icon('check')}</i>` : ''}</button>`);
const top = (g, on = '') => `<div class="g-top"><div><h2>${name(g)}</h2><p><span class="g-now">${sum(g)}</span>${on || !g.by ? '' : `<span class="g-by">${w().by(date(g.by, S.lang))}</span>`}</p></div>${on ? `<span class="g-left done"><i class="tick">${icon('check')}</i>${on}</span>` : `<span class="g-left">${w().left.replace('{m}', money(left(g), 0))}</span>`}</div>`;
const split = (g) => `<div class="g-sh"><span class="ic">${icon('zap')}</span><div><b>${w().share}</b><span class="g-rest">${w().rest(free())}</span></div><div class="g-st" dir="ltr"><button data-w="less" aria-label="${w().less}" ${g.auto ? '' : 'disabled'}>${icon('minus')}</button><b aria-live="polite">${g.auto}%</b><button data-w="more" aria-label="${w().more}" ${free() ? '' : 'disabled'}>${icon('plus')}</button></div></div>`;
const doing = () => `<div class="g-do"><button class="btn btn-p" data-w="money">${icon('plus')}${t().add}</button><button class="btn btn-q" data-w="pics">${icon('image')}${w().pic}</button></div>`;
const amounts = (g) => { const l = left(g), s = l <= 100 ? [l / 2, l] : l <= 500 ? [50, 100, l] : [100, 500, 1000]; return [...new Set(s.map((v) => Math.round(v)))].filter((v) => v > 0 && v <= l); };
const paying = (g) => `<div class="g-do pay"><span>${w().which}</span>${amounts(g).map((v) => `<button class="btn btn-q" data-w="pay" data-v="${v}">${money(v, 0)}</button>`).join('')}<button class="g-x" data-w="back" aria-label="${t().nav.back}">${icon('x')}</button></div>`;
export const grid = (now) => `<div class="g-gr">${PICS.map((p) => `<button data-p="${p}" class="${p}" aria-pressed="${p === now}"><img src="img/land/isle-${p}.webp" alt="" draggable="false"></button>`).join('')}</div>`;
const picking = (g) => `<div class="g-pk"><div class="row"><b>${w().pick}</b><button class="link" data-w="back">${w().ok}</button></div>${grid(g.pic)}</div>`;
const onward = () => { const n = R.L.length, i = R.L.map((_, d) => (R.at + 1 + d) % n).find((j) => { const s = R.L[j]; return s.g && !s.done && !full(s.g); }) ?? n - 1, g = R.L[i].g; return `<button class="g-sh g-nx" data-w="next" data-v="${i}">${g ? `<img src="img/land/isle-${g.pic}.webp" alt="" draggable="false">` : `<span class="ic">${icon('plus')}</span>`}<span class="nm">${g ? `<small>${w().then}</small>` : ''}<b>${g ? name(g) : w().next}</b></span>${g ? `<span class="lf">${w().left.replace('{m}', money(left(g), 0))}</span>` : ''}${icon('chevron-right', 'flip')}</button>`; };          // from a completed goal on to the next one that is still open
const page = (s, mode = '') => (s.free ? `<div class="g-new"><h2>${w().next}</h2><p>${w().nextP}</p><button class="btn btn-p" data-w="new">${icon('message')}${w().nextB}</button></div>` : s.done ? top(s.g, t().reached(s.g.on[S.lang])) + onward() : full(s.g) ? top(s.g, w().today) + onward() : top(s.g) + (mode === 'pics' ? picking(s.g) : split(s.g) + (mode === 'money' ? paying(s.g) : doing())));
let mode = '';
const line = () => { const p = $('.g-top p', el.page), d = p && $('.g-by', p), g = stay().g; if (d && g?.by && p.offsetHeight > 26) d.textContent = w().by(date(g.by, S.lang, true)); };          // amounts and date stay on one line: only where they do not fit is the month written short, in Arabic as a number
function fill(m = '', dir = 0) {                                                 // the lower part of the page for the goal you are at
  mode = m; const s = R.L[R.at], b = el.page; if (!b) return; b.innerHTML = page(s, m); line(); if (dir && !reduced()) arrive([...b.children], { y: 10, gap: 35, dur: 320 });
}
function lit(now) {                                                              // the small pictures: the one you are at stands out and is in view
  $$('.g-c', el.minis).forEach((c) => { const on = +c.dataset.i === R.at; c.classList.toggle('on', on); c.setAttribute('aria-current', on ? 'true' : 'false'); if (!on) return; const a = el.minis.getBoundingClientRect(), r = c.getBoundingClientRect(), d = r.left + r.width / 2 - a.left - a.width / 2; el.minis.scrollBy({ left: d, behavior: now || reduced() ? 'auto' : 'smooth' }); });
}
export const stay = () => R.L[R.at], rest = () => { P.still = performance.now(); };

// ── where everything is ──
export function layGoals() {
  const k0 = G.W / 393, head = G.safe + 51, low = G.H - 340 < head + 148 + 200 * k0, top = low ? Math.max(G.H - 340, head + 176) : G.H - 340, k = low ? Math.min(k0, (top - head - 2) / 307) : k0;     // a low phone: the lower part keeps its height and the road is drawn smaller, so nothing stands behind the title; the person speaks beside itself, not over its head
  R.k = R.K = k; R.sd = rtl() ? -1 : 1; R.O = R.sd > 0 ? 0 : G.W; R.head = head; R.side = low; R.aim = AIM + (G.W / k - 393) / 2; R.top = Math.round(top); R.gl = R.top - (low ? 92 : 110) * k; G.hero = R.top; const air = (R.gl - G.safe - 48) / k, back = clamp(110 + (air - 221) * 0.207, 110, 128); R.fs = clamp((air - back) / 180, 0.5, 1); R.fo = low ? (R.sd > 0 ? 71 : 100) : 0;     // the trees far behind stay whole below the title: with less room above the road they are farther away
  for (const [n, v] of [['--k', k.toFixed(4)], ['--fy', (-back).toFixed(1)], ['--gt', R.top + 'px'], ['--gl', R.gl.toFixed(2) + 'px']]) E.trail.style.setProperty(n, v);
}
const T = (x, y = 0, s = 1) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${s === 1 ? '' : ` scale(${s.toFixed(5)})`}`;
// c: at which goal the land stands (between two while it moves), o: how far the person is from its place, n: 0 the whole page, 1 close to the person, x y: where on the screen its feet are then
function draw() {
  if (!el.view || !cam || !me || !near) return; const { k, K, sd } = R, c = cam.p.c, L = mid(0) + c * STEP - R.aim, d = spot(c) + me.p.o, tx = -sd * L * K, lo = -(sd > 0 ? 0.6 : 1.6) * G.W, wrap = (v, m) => ((((v - lo) % m) + m) % m) - m + lo;
  el.land.style.transform = T(wrap(tx, PER * K)); el.far.style.transform = T(wrap(tx * 0.4 + R.fo * K, FAR * R.fs * K)); el.low.style.transform = el.top.style.transform = el.tags.style.transform = T(tx);
  const X = sd * d, y = roadY(X), px = sd * (d - L) * k, py = y * k, n = near.p.n, s = 1 + (ZOOM - 1) * n, ax = px + (near.p.x - px) * n, ay = R.gl + py + (near.p.y - R.gl - py) * n; R.d = d; R.px = R.O + ax; R.py = ay; R.s = s;
  el.view.style.transform = T(R.O + ax - s * px, ay - s * py, (s * k) / K); el.me.style.transform = el.shade.style.transform = T((px * K) / k, y * K); gild(d); R.follow?.(near.p);
}
// the gold: up to the person, never further than what is saved; both ends are round. Completed goals are gold all the way.
function gild(d) {
  for (const g of el.gold) {
    const i = +g.dataset.i, s = R.L[i]; if (!s || s.free) continue; const a = mid(i) - STEP + 34, z = s.done ? mid(i) + 34 : Math.min(foot(i), d) + 9, was = g.z; if (was !== undefined && Math.abs(was - z) < 0.04) continue; g.z = z; const on = z - a > 26; g.style.opacity = on ? 1 : 0; if (!on) continue;
    const x0 = +g.style.getPropertyValue('--x'), W = +g.style.getPropertyValue('--w'), [, gy, , gh] = BOX.gold, q = (D, y) => `${(((R.sd * D - x0) / W) * 100).toFixed(3)}% ${(((y - gy) / gh) * 100).toFixed(2)}%`, flat = (D) => [q(D, gy - 6), q(D, gy + gh + 6)], cap = (D, h) => { const c = D - h * 15, y = roadY(R.sd * c), o = []; for (let n = -6; n <= 6; n++) { const v = (n / 6) * (Math.PI / 2); o.push(q(c + h * 15 * Math.cos(v), y + 26 * Math.sin(v))); } return [q(c, gy - 6), ...o, q(c, gy + gh + 6)]; };
    const joins = s.done ? i < R.first - 1 || !R.L[i + 1]?.g || part(R.L[i + 1].g) > 0.1 : false, after = i > 0 && R.L[i - 1].done; g.style.clipPath = `polygon(${[...(joins || s.done ? flat(z) : cap(z, 1)), ...(after || (s.done && i > 0) ? flat(a - 4) : cap(a, -1)).reverse()].join(',')})`;
  }
}

// ── the person: walks when the place changes, turns to you when it stands, blinks, waves, moves its mouth while it speaks ──
const WAVES = [0, 1, 2, 3, 2, 4, 2, 3, 2, 4, 2, 1, 0], LIPS = [1, 2, 3, 2, 0, 1, 3, 1, 2, 0, 2, 3, 1];
function show(pose, n) { const key = pose + n; if (key === P.key) return; P.key = key; el.me.dataset.pose = pose; if (pose) { const v = pose === 'v', i = $(v ? '.r-v img' : `.r-w.${pose} img`, el.me); i.style.transform = `translate3d(${((-n * 100) / (v ? 5 : 14)).toFixed(4)}%,0,0)`; } }
function face(n) { const key = n < 0 ? '' : String(n); if (key === P.face) return; P.face = key; const m = $('.r-m', el.me); m.style.opacity = n < 0 ? 0 : 1; if (n >= 0) m.firstElementChild.style.transform = `translate3d(${-n * 25}%,0,0)`; }
function life(n) {
  if (!R.on) return; requestAnimationFrame(life); if (!el.me) return; const dd = R.d - P.seen, dt = Math.min(60, n - P.t); P.t = n; P.seen = R.d;
  if (Math.abs(dd) > 0.012 && !reduced()) { if (!P.walking) { P.walking = true; P.since = n; if (R.bub) hush(); } P.last = n; P.dist += Math.min(Math.abs(dd), (dt * CYCLE) / 460); P.row = R.sd * dd > 0 ? 'r' : 'l'; }
  if (P.walking) {                                                               // a short turn at the beginning and at the end
    const rest = n - P.last, on = n - P.since; if (rest < 60) show(P.row, on < 40 ? 13 : on < 80 ? 12 : Math.floor((P.dist / CYCLE) * 12) % 12); else if (rest < 130) show(P.row, 12); else if (rest < 200) show(P.row, 13); else { P.walking = false; P.still = n; P.blink = n + 900; } if (P.walking) return face(-1);
  }
  if (going !== null && Math.abs(cam.p.c - going) < 0.004 && Math.abs(me.p.o) < 0.4) { going = null; P.still = n; } const v = P.wave ? Math.floor((n - P.wave) / 88) : 99; if (v < WAVES.length) show('v', WAVES[v]); else { P.wave = 0; show('', 0); }
  if (n > P.blink + 130) P.blink = n + 2400 + Math.random() * 2600; face(n < P.talk ? LIPS[Math.floor(n / 92) % LIPS.length] || -1 : n > P.blink ? 0 : -1);
  if (!R.talk && near.p.n < 0.01 && going === null && !R.bub && !R.drag && n - P.still > 260 && !P.wave) offer();
}
export const wave = () => { if (!reduced()) P.wave = performance.now(); }, speak = (ms) => { if (!reduced()) P.talk = performance.now() + ms; };

// ── what the person says on the road ──
const hint = (s) => { const g = s?.g; if (!g || s.done || full(g) || g.quiet || part(g) < 0.85 || !g.auto) return null; const n = free() >= g.auto * 2 ? 3 : free() >= g.auto ? 2 : 0; return n ? { a: g.auto, b: g.auto * n, n } : null; };
export function hush() { const b = R.bub; if (!b) return; R.bub = null; clearTimeout(R.later); $$('.r-tag.under', el.tags).forEach((q) => q.classList.remove('under')); b.style.pointerEvents = 'none'; anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).finished.then(() => b.remove(), () => b.remove()); }
const pills = () => { const L = mid(0) + cam.p.c * STEP - R.aim; return $$('.r-tag', el.tags).map((q) => { const v = (n) => +q.style.getPropertyValue(n), c = R.sd * R.k * (v('--x') - R.sd * L), b = R.gl + R.k * v('--y') - 8, u = q.offsetWidth / 2; return { q, i: +q.dataset.i, l: c - u, r: c + u, t: b - q.offsetHeight, b }; }); };          // where the percentages stand, from the side the road comes from
function bubble(html, small, keep) {                                             // a white bubble at the head of the person; small: only a few words
  hush(); const b = document.createElement('div'), k = R.k, y = R.py - HEAD * k, W = G.W, sd = R.sd, x = sd > 0 ? R.px : W - R.px, room = x - 36 * k - 25, set = (n, v) => b.style.setProperty(n, v.toFixed(1) + 'px'), few = () => { b.remove(); R.bub = null; bubble(chat(), true); };     // x from the side the road comes from
  const fit = (w) => { if (/<button/.test(html)) { set('width', w); return w; } b.classList.add('plain'); set('max-width', w); const g = document.createRange(), s = getComputedStyle(b); g.selectNodeContents(b.firstElementChild); const q = [...g.getClientRects()]; w = Math.min(w, Math.ceil(Math.max(...q.map((r) => r.right)) - Math.min(...q.map((r) => r.left)) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) + 1); set('width', w); return w; };          // without buttons it is only as wide as its words
  b.className = 'r-bub' + (small ? ' small' : R.side ? ' low' : ''); b.innerHTML = html; E.trail.append(b); R.bub = b; const P0 = pills(); let bw, l, tp, h;
  if (small) { bw = b.offsetWidth; h = b.offsetHeight; tp = y - h - 12; l = clamp(x - bw / 2, 12, W - bw - 12); const p = P0.find((q) => q.i === R.at && q.t < tp + h + 4 && q.b > tp - 4 && q.r > l && q.l < l + bw + 6); if (p) l = clamp(p.l - 6 - bw, Math.max(12, x - bw + 22), l); set('--at', x - l); }          // it makes room for the percentage of the goal
  else if (R.side && room >= 118) { b.classList.add('beside'); bw = fit(Math.min(room, 240)); l = 12 + room - bw; h = b.offsetHeight; tp = Math.max(R.head + 2, Math.min(y + 40 * k - h / 2, R.py - 24 * k - 4 - h)); if (tp + h > R.py - 10 * k) return few(); set('--at', clamp(y + 46 * k - tp, 20, h - 20)); }
  else { bw = fit(Math.min(R.side ? 190 : 246 * Math.max(1, k), W - 24)); h = b.offsetHeight; l = clamp(x - bw + 44, 14, W - bw - 12); tp = y - h - 13; if (R.side && tp < R.head + 1) return few(); tp = Math.max(R.head + 2, tp); set('--at', clamp(x - l, 26, bw - 26)); }
  P0.forEach((p) => p.q.classList.toggle('under', p.r > l - 3 && p.l < l + bw + 3 && p.b > tp - 3 && p.t < tp + h + 3));
  b.style.top = tp.toFixed(1) + 'px'; b.style[sd > 0 ? 'left' : 'right'] = l.toFixed(1) + 'px'; anim(b, [{ opacity: 0, transform: 'scale(.9) translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }); if (!small) speak(900); if (keep) R.later = setTimeout(hush, keep);
}
const chat = () => `<button class="r-ask" data-w="talk">${icon('message')}${w().talk}</button>`;
function offer() {                                                               // on a low phone it is shorter, with a cross instead of the second button
  const s = stay(), h = hint(s), m = h && money(left(s.g), 0); if (!h) return bubble(chat(), true); const yes = `<button class="btn btn-p" data-w="yes" data-v="${h.b}">${w().yes(h.b)}</button>`;
  bubble(R.side ? `<button class="r-x" data-w="no" aria-label="${w().no}">${icon('x')}</button><p>${w().hint2(m, h.b, h.n)}</p><div>${yes}</div>` : `<p>${w().hint(m, h.a, h.b, h.n)}</p><div>${yes}<button class="btn btn-q" data-w="no">${w().no}</button></div>`);
}

// ── moving ──
const tween = (ms, f, own) => { const id = own ? ++mw : ++tw, t0 = performance.now(), s = (n) => { if (id !== (own ? mw : tw)) return; const q = clamp((n - t0) / ms, 0, 1); f(q); if (q < 1) requestAnimationFrame(s); }; requestAnimationFrame(s); };
const ease = (q) => q * q * (3 - 2 * q);
function change(i) { if (i === R.at) return; const dir = Math.sign(i - R.at); R.at = i; lit(); fill('', dir); post({ type: 'goal', v: i }); }
export function walkTo(i, ms = 0) {                                               // the land moves, the person walks along
  i = clamp(i, 0, R.L.length - 1); hush(); going = i; const a = cam.p.c, far = Math.abs(i - a); ms ||= clamp(1000 + 420 * far, 700, 2600); change(i); if (reduced()) return soft(() => { cam.set({ c: i }); }).then(() => {}); if (far < 0.002) { cam.set({ c: i }); return Promise.resolve(); }
  return new Promise((ok) => { cam.hush(); cam.t.c = i; tween(ms, (q) => { cam.set({ c: a + (i - a) * ease(q) }); if (q === 1) ok(); }); });
}
export const step = (n) => walkTo(clamp(R.at + n, 0, R.L.length - 1));
function hop(i, hard) {                                                          // a little jump of the goal itself
  if (reduced()) return; const b = $(`.r-th[data-i="${i}"]`, el.top), up = hard ? 16 : 9; if (!b) return; $$('.r-b:not(.plane) img', b).forEach((x) => anim(x, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(-${up}%) scale(.985,1.02)`, offset: 0.36, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: 'scale(1.035,.965)', offset: 0.68, easing: 'ease-out' }, { transform: 'none' }], { duration: hard ? 620 : 460, easing: 'linear', fill: 'none' }));
  const p = $('.plane img', b); if (p) anim(p, [{ transform: 'none' }, { transform: 'translate(-5%,-12%) rotate(4deg)', offset: 0.4 }, { transform: 'none' }], { duration: 900, easing: EASE.io, fill: 'none' });
}
// another picture for a goal: the old thing goes, the new one lands. Without a picture the place is empty.
export function put(i, p) {
  const s = $(`.r-s[data-i="${i}"]`, el.low), b = $(`.r-th[data-i="${i}"]`, el.top), gone = (x) => x && anim(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).finished.then(() => x.remove(), () => x.remove()); gone(s); if (b) { b.removeAttribute('data-i'); b.style.pointerEvents = 'none'; gone(b); } retag(i); if (!p) return;
  el.low.insertAdjacentHTML('beforeend', shade(i, p)); el.top.insertAdjacentHTML('beforeend', stand(i, p)); const n = el.top.lastElementChild; anim(el.low.lastElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 150, fill: 'backwards' }); if (reduced()) return;
  $$('.r-b', n).forEach((x) => { const fly = x.classList.contains('plane'), from = fly ? [90 * R.sd, -30, 0.8] : [0, -64, 0.92], q = new Body({ x: from[0] * R.K, y: from[1] * R.K, s: from[2], o: 0 }, (v) => { x.style.transform = `translate3d(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px,0) scale(${v.s.toFixed(4)})`; x.style.opacity = clamp(v.o, 0, 1).toFixed(3); }); q.fine = { s: 0.0008, o: 0.004 }; q.to({ x: 0, y: 0, s: 1, o: 1 }, { dur: fly ? 0.9 : 0.46, bounce: fly ? 0 : 0.34, delay: 60 }); });
}
export function retag(i) { const q = $(`.r-tag[data-i="${i}"]`, el.tags), s = R.L[i]; q?.remove(); el.tags.insertAdjacentHTML('beforeend', label(s, i)); }

// ── what you can do here ──
function count(g, from) { const n = $('.g-now', el.page), l = $('.g-left', el.page); if (!n || reduced()) return fill(mode); const t0 = performance.now(), f = (x) => { if (!n.isConnected) return; const q = clamp((x - t0) / 700, 0, 1), v = Math.round(from + (g.now - from) * (1 - (1 - q) ** 3)); n.innerHTML = sum({ ...g, now: v }); l.innerHTML = w().left.replace('{m}', money(g.of - v, 0)); if (q < 1) requestAnimationFrame(f); else line(); }; requestAnimationFrame(f); }
function pay(v) {                                                                // money for this goal: the gold grows and the person comes closer
  const s = stay(), g = s.g, was = g.now, a = foot(R.at); g.now = Math.min(g.of, g.now + v); const d = foot(R.at) - a, done = full(g); hush(); if (done) g.auto = 0; fill(''); if (!done) count(g, was); retag(R.at); refresh();
  const after = () => { if (!done) { P.still = performance.now(); return; } hop(R.at, true); wave(); bubble(`<p>${w().reached}</p>`, false, 4200); }; if (reduced()) { draw(); return after(); } me.set({ o: -d }); const ms = clamp(500 + d * 9, 700, 1700); going = R.at; tween(ms, (q) => { me.set({ o: -d * (1 - ease(q)) }); if (q === 1) setTimeout(after, 260); }, true);
}
const refresh = () => { $$('.g-c', el.minis).forEach((c) => { c.outerHTML = chip(R.L[+c.dataset.i], +c.dataset.i); }); lit(true); };
export function setShare(g, v) { const most = g.auto + free(), b = clamp(Math.round(v), 0, most); g.auto = b; g.quiet = true; if (stay().g === g && !mode) { const o = $('.g-sh', el.page); if (o) { o.outerHTML = split(g); const n = $('.g-st b', el.page); anim(n, [{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 320, fill: 'none' }); } } return b; }
const act = {
  back: (b) => { if (!mode) return; const m = mode, k = keyed(b); fill('', 1); if (k) $(`.g-do [data-w=${m}]`, el.page)?.focus({ preventScroll: true }); }, out: () => visit('home', { back: true }), money: (b) => { const k = keyed(b); fill('money'); arrive($$('.pay>*', el.page), { y: 6, gap: 35, dur: 260 }); if (k) $('.pay .btn', el.page)?.focus({ preventScroll: true }); }, pics: (b) => { const k = keyed(b); fill('pics'); arrive($$('.g-pk .row,.g-gr button', el.page), { y: 8, gap: 16, dur: 260 }); if (k) $('.g-gr [aria-pressed=true]', el.page)?.focus({ preventScroll: true }); }, pay: (b) => pay(+b.dataset.v),
  less: () => share5(-5), more: () => share5(5), talk: () => openTalk({ about: R.at }), new: () => openTalk({ about: R.L.length - 1 }), next: (b) => walkTo(+b.dataset.v), yes: (b) => { const v = setShare(stay().g, +b.dataset.v); bubble(`<p>${w().raised(v)}</p>`, false, 3600); }, no: () => { stay().g.quiet = true; hush(); P.still = performance.now(); },
};
const share5 = (n) => { const g = stay().g, a = document.activeElement, was = keyed(a) && a.dataset.w; setShare(g, n > 0 ? (Math.floor(g.auto / 5) + 1) * 5 : (Math.ceil(g.auto / 5) - 1) * 5); if (was) $(`[data-w=${was}]`, el.page)?.focus({ preventScroll: true }); };

// ── the page ──
export function paintGoals() {                                                   // everything in its place, no motion
  hush(); tw++; mw++; layGoals(); const n = R.L.length, at = clamp(R.at, 0, n - 1); R.at = at; going = null;
  E.trail.innerHTML = `<div class="r-rise"><div class="r-view" dir="ltr"><div class="r-far">${along('far', R.fs)}</div><div class="r-land">${along('land')}<i style="--n:${times('land')}"></i></div><div class="r-low">${R.L.map(vein).join('')}${R.L.map((s, i) => (s.free || i === R.wait ? '' : shade(i, s.g.pic))).join('')}</div><img class="r-ps" ${pic(S.who + '-s')} style="${box(...BOX[S.who + '-s'])}"><div class="r-top">${R.L.map((s, i) => (s.free || i === R.wait ? '' : stand(i, s.g.pic))).join('')}</div><button class="r-me" data-w="talk" aria-label="${w().talk}" data-pose="">${person()}</button><div class="r-tags" aria-hidden="true">${R.L.map(label).join('')}</div></div></div>
    <header class="g-head"><button class="round" data-w="out" aria-label="${t().nav.back}">${icon('chevron-left', 'flip')}</button><h1>${t().nav.goals}</h1><button class="round" data-w="new" aria-label="${t().create}">${icon('plus')}</button></header>
    <section class="g-sheet"><div class="g-in"><div class="g-minis">${R.L.map(chip).join('')}</div><div class="g-page"></div></div></section><section class="talk" hidden></section>`;
  const q = (s) => $(s, E.trail); el = { rise: q('.r-rise'), view: q('.r-view'), far: q('.r-far'), land: q('.r-land'), low: q('.r-low'), shade: q('.r-ps'), top: q('.r-top'), me: q('.r-me'), tags: q('.r-tags'), gold: $$('.r-g', E.trail), head: q('.g-head'), sheet: q('.g-sheet'), minis: q('.g-minis'), page: q('.g-page'), talk: q('.talk') }; R.el = el;
  const nx = R.sd * 104 * R.k; cam = new Body({ c: at }, () => draw()); cam.fine = { c: 0.0002 }; me = new Body({ o: 0 }, () => draw()); near = new Body({ n: 0, x: nx, y: R.gl + 60, b: 0, f: 0 }, () => { draw(); }); near.fine = { n: 0.0004 }; draw(); P.key = P.face = '?'; P.seen = R.d; P.walking = false; P.still = performance.now(); show('', 0); face(-1); fill(''); lit(true);
}
// close to the person and back: while it moves the picture is only enlarged, once it stands everything is laid out larger, so it is sharp
export function closer(on, y, now) {
  const Z = on ? 1 : 0; clearTimeout(R.sharp); const size = (K) => { R.K = K; E.trail.style.setProperty('--k', K.toFixed(4)); draw(); }; if (!on) size(R.k); if (now || reduced()) { near.set({ n: Z, ...(on ? { y } : {}) }); if (on) size(R.k * ZOOM); return Promise.resolve(); }
  near.to({ n: Z, ...(on ? { y } : {}) }, { dur: 0.72 }); return new Promise((ok) => { R.sharp = setTimeout(() => { if (on && R.talk) size(R.k * ZOOM); ok(); }, 760); });
}
export function dress(g, p) { const i = R.L.findIndex((s) => s.g === g); if (i < 0 || g.pic === p) return; g.pic = p; put(i, p); refresh(); }                       // the assistant changes the picture of a goal
// the person makes room when the writing bar grows. b, f: how far the bar and the field in it still are from their new places, so all of it moves as one
export function stoop(y, now, b = 0, f = 0, dur = 0.42) { if (now) return near.set({ y, b: 0, f: 0 }); near.p.b += b; near.p.f += f; draw(); return near.to({ y, b: 0, f: 0 }, { dur }); }
// a new goal: the person goes to where its stretch begins, and there it lands
export function bring(g) {
  const at = R.at, stood = R.d; stops(); const i = R.L.findIndex((s) => s.g === g); R.wait = i; paintGoals(); const here = at === i, o = here ? stood - foot(i) : 0; if (o && !reduced()) me.set({ o });
  const down = () => { if (R.wait !== i || !R.on) return; R.wait = null; put(i, g.pic); $(`.g-c[data-i="${i}"]`, el.minis)?.animate?.([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: reduced() ? 0 : 380, easing: EASE.out }); setTimeout(() => { if (R.on && !R.talk && R.at === i) { wave(); bubble(`<p>${w().starts}</p>`, false, 5200); } }, 300); };
  if (!here) return walkTo(i).then(down); if (reduced()) return down(); going = i; tween(1100, (q) => { me.set({ o: o * (1 - ease(q)) }); if (q === 1) down(); }, true);
}

const live = () => { if (!R.on) { R.on = true; P.t = performance.now(); requestAnimationFrame(life); } };
let entry = 0;
export async function enterGoals({ at, talk, money: open } = {}) {
  const id = ++entry, ready = loadGoals(), o = { fill: 'backwards' }; stops(); R.wait = null; R.at = at === undefined ? R.first : typeof at === 'number' ? clamp(at, 0, R.L.length - 1) : Math.max(0, R.L.findIndex((s) => s.g === at)); R.talk = false; E.trail.classList.remove('talking'); layer('goals'); paintGoals(); el.rise.style.visibility = 'hidden'; dock.show(); dock.mark('sav'); post({ type: 'screen', v: 'goals' });
  if (!reduced()) { anim(el.sheet, [{ transform: `translateY(${G.H - R.top + 40}px)` }, { transform: 'none' }], { duration: 820, delay: 60, easing: EASE.drawer, ...o }); arrive([el.head], { delay: 160, y: 8 }); arrive($$('.g-c', el.minis).slice(0, 14), { delay: 260, gap: 26, y: 12 }); arrive([...el.page.children], { delay: 360, gap: 60 }); }
  await ready; if (id !== entry || S.screen !== 'goals') return; el.rise.style.visibility = ''; live(); const then = () => { if (id !== entry || S.screen !== 'goals') return; if (talk) openTalk({ about: talk === 'near' ? R.at : R.L.length - 1 }); else if (open && !stay().free) act.money(); }; if (reduced()) return then();
  anim(el.rise, [{ transform: `translateY(${(G.H - R.gl + 190 * R.k).toFixed(0)}px)` }, { transform: 'none' }], { duration: 820, easing: EASE.drawer, ...o }); $$('.r-tag', el.tags).forEach((x) => { const n = Math.abs(+x.dataset.i - R.at); if (n < 2) anim(x, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 340, delay: (talk ? 500 : 1500) + n * 120, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }); });
  if (talk) return setTimeout(then, 760); const from = foot(R.at) - (mid(R.at) - R.aim) + 60; me.set({ o: -from }); P.seen = R.d; going = R.at; const ms = clamp(500 + from * 4.6, 1100, 1900);          // the person walks in up to where the gold ends
  tween(ms, (q) => { const k = q < 0.75 ? q : q - (q - 0.75) ** 2 / 0.5; me.set({ o: -from * (1 - k / 0.875) }); if (q === 1) setTimeout(() => { if (!R.talk && R.on) { wave(); then(); } }, 230); }, true);
}
export function quitGoals() {                                                    // completed ones move behind the start for the next time
  R.on = R.talk = false; entry++; tw++; mw++; clearTimeout(R.sharp); hush(); GOALS.filter(full).forEach((g) => { GOALS.splice(GOALS.indexOf(g), 1); g.on = { en: 'today', ar: 'هذا اليوم' }; g.kept = true; DONE.unshift(g); }); dock.away(false); unlayer('goals', () => { el = {}; });
}

// ── hands ──
export function touchGoals() {
  let d = null, moved = false, hold = 0, sum = 0, pause = 0, held = false; const way = () => -R.sd / (STEP * R.k), road = (e) => e.target.closest?.('.r-rise,.r-bub') && !R.talk && !E.app.classList.contains('boxed');
  E.trail.addEventListener('pointerdown', (e) => { moved = false; if (e.button || !e.isPrimary || !road(e)) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
  addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; const now = e.timeStamp, n = R.L.length - 1; if (!d.on) { const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y); if (dx < 7 && dy < 7) return; if (dy > dx * 1.4) { d = null; return; } tw++; mw++; me.set({ o: 0 }); cam.set({ c: cam.p.c }); hush(); going = null; Object.assign(d, { on: true, x: d.x + 7 * Math.sign(e.clientX - d.x), from: cam.p.c, lc: cam.p.c, lt: now, v: 0 }); R.drag = true; try { E.trail.setPointerCapture(e.pointerId); } catch {} }
    const C = d.from + way() * (e.clientX - d.x), c = clamp(C, 0, n) + (C - clamp(C, 0, n)) * 0.24; cam.set({ c }); if (now > d.lt + 8) { d.v = d.v * 0.4 + (((c - d.lc) / (now - d.lt)) * 1000) * 0.6; d.lc = c; d.lt = now; } change(clamp(Math.round(c), 0, n));
  });
  // one swipe is one goal, only a hard throw goes further; and it is never faster than it can stop there
  const up = (e) => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; if (!q.on) return; R.drag = false; moved = true; clearTimeout(hold); hold = setTimeout(() => { moved = false; }, 60); const v = e.timeStamp - q.lt > 90 ? 0 : q.v, c = cam.p.c, from = Math.round(q.from), r = Math.round(c), far = Math.abs(v) > 8 ? Math.round(c + v * 0.2) : clamp(Math.round(c + v * 0.32), Math.min(r, from - 1), Math.max(r, from + 1)), by = c - from, on = far === from && Math.abs(by) > 0.2 && by * (c - q.from) > 0 && by * v >= 0 ? Math.sign(by) : 0, to = clamp(far + on, Math.max(0, from - 3), Math.min(R.L.length - 1, from + 3)); going = to; change(to); const go = to - c, v0 = v * go > 0 ? Math.sign(v) * Math.min(Math.abs(v), 7.3 * Math.abs(go)) : v; if (reduced()) cam.set({ c: to }); else cam.to({ c: to }, { dur: 0.85, v: { c: v0 } }); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  E.trail.addEventListener('click', (e) => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  E.trail.addEventListener('click', (e) => {
    if (R.talk) return; const b = e.target.closest('[data-w]'); if (b) { act[b.dataset.w]?.(b); return; } const p = e.target.closest('.g-gr [data-p]'); if (p) { const g = stay().g; if (g.pic !== p.dataset.p) { g.pic = p.dataset.p; $$('.g-gr button', el.page).forEach((x) => x.setAttribute('aria-pressed', x === p)); put(R.at, g.pic); refresh(); } return; }
    const c = e.target.closest('.g-c,.r-th'); if (c) { const i = +c.dataset.i; if (i !== R.at) walkTo(i); else if (R.L[i].free) openTalk({ about: i }); else hop(i); return; } if (e.target.closest('.r-tag.add')) act.new();
  });
  E.trail.addEventListener('wheel', (e) => { if (!road(e) || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); clearTimeout(pause); pause = setTimeout(() => { sum = 0; held = false; }, 160); if (held) return; sum += e.deltaX; if (Math.abs(sum) > 36) { held = true; step(R.sd * Math.sign(sum)); } }, { passive: false });
  addEventListener('keydown', (e) => { if (S.screen !== 'goals' || R.talk || dock.k || !/^Arrow(Left|Right)$/.test(e.key) || e.target.closest?.('input,.g-st')) return; e.preventDefault(); step(R.sd * (e.key === 'ArrowRight' ? 1 : -1)); });
}
export function resizeGoals() { const q = R.talk && el.talk; paintGoals(); if (q) again(q); }                       // turned or resized: everything in its new place, also in the middle of a talk
