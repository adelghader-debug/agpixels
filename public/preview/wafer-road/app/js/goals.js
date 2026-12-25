// The goals page: the same road seen from the side, and you walk along it. Every goal has its own stretch. The road is gold as far as this goal has been saved, and the person stands where the gold ends.
// The nearest goal comes first, completed ones lie before the start, and at the end there is a free place for the next one.
import { S, G, E, t, rtl, dock, visit, toast, layer, unlayer, post } from './app.js';
import { GOALS, DONE, PICS, WALLET, free, date, late, onDay } from './copy.js';
import { PER, FAR, STEP, ZOOM, CYCLE, ROAD, BOX } from './way.js';
import { $, $$, icon, money, fmt, clamp, Body, EASE, anim, arrive, reduced, soft, keyed } from './core.js';
import { openTalk, closeTalk, again } from './talk.js';
import { addMoney, toBank, track } from './money.js';

const AIM = 286, BACK = 232, RUN = 174, SPARE = 0.64, HEAD = 145;                    // on a 393 wide phone: where the goal stands, how far before it the person begins, how far the gold can grow, where one stands at the free place, height of the person
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const name = (g) => esc(g[S.lang]);
const seen = (g) => g.at ?? g.now, part = (g) => Math.min(1, seen(g) / g.of), full = (g) => g.now >= g.of, pct = (g) => (seen(g) >= g.of ? 100 : clamp(Math.round(part(g) * 100), seen(g) > 0 ? 1 : 0, 99));      // at: the amount on view while it goes from the old one to the new one
export const left = (g) => Math.max(0, g.of - g.now);
export const R = { on: false, L: [], at: 0, first: 0, sd: 1, k: 1, K: 1, d: 0, slip: 0, talk: false };           // L: all stops along the road; k: size of this phone against 393, K: the size everything is laid out in right now (larger while you talk); slip: by how many stops the land lies further on, so that it stays in place when the goals get a new order
const P = { seen: 0, t: 0, walking: false, since: 0, last: 0, dist: 0, row: 'r', key: '', face: '', wave: 0, talk: 0, blink: 0, still: 0, fresh: 0, small: false };
let cam, me, near, pan, tw = 0, mw = 0, going = null, el = {}, kept = null;

// ── the road ──
const mid = (i) => (i + 0.5) * STEP, share = (s) => (s.free ? SPARE : s.done ? 1 : part(s.g)), foot = (i) => mid(i) - BACK + RUN * share(R.L[i]);
export const roadY = (x) => { const f = ((((x % PER) + PER) % PER) / PER) * (ROAD.length - 1), n = Math.floor(f); return ROAD[n] + ((ROAD[n + 1] ?? ROAD[n]) - ROAD[n]) * (f - n); }, high = (d) => roadY(R.sd * (d + R.slip * STEP));      // high: the road at a distance from the start
const still = (s) => !!s?.g && !s.done && !full(s.g), ends = (s) => (s.free ? 0 : s.done || seen(s.g) >= s.g.of ? 2 : seen(s.g) > 0 ? 1 : 0);                                                     // still: one is still saving for it. ends, and e of a stop: how far the gold goes: 0 there is none, 1 up to the person, 2 through to the goal
const stops = () => { GOALS.forEach((g) => { delete g.at; delete g.v; }); R.L = [...[...DONE].reverse().map((g) => ({ g, done: true })), ...[...GOALS].sort((a, b) => part(b) - part(a)).map((g) => ({ g })), { free: true }]; R.L.forEach((s) => { s.e = ends(s); }); R.first = DONE.length; };
const spot = (c) => { const n = R.L.length; if (n < 2) return foot(0) + c * STEP; const i = clamp(Math.floor(c), 0, n - 2), a = foot(i), b = foot(i + 1), f = c - i; return a + (b - a) * f; };                                        // between two goals the person walks from one standing place to the next, exactly as far as the land has moved

// ── the pictures ──
const PARTS = { trip: [['case'], ['plane', 16, -74]] }, parts = (p) => PARTS[p] || [[p]], TOP = { trip: [0, -92], camp: [-37, -103], umrah: [26, -138] };
export const box = (x, y, w, h) => `--x:${+x.toFixed(2)};--y:${+y.toFixed(2)};--w:${+w.toFixed(2)};--h:${+h.toFixed(2)}`, pic = (n) => `src="img/way/${n}.webp" alt="" draggable="false" decoding="sync"`;
export const around = (p) => { const b = parts(p).map(([n, x = 0, y = 0]) => { const q = BOX[n]; return [q[0] + x, q[1] + y, q[0] + x + q[2], q[1] + y + q[3]]; }), l = Math.min(...b.map((q) => q[0])), o = Math.min(...b.map((q) => q[1])); return [l, o, Math.max(...b.map((q) => q[2])) - l, Math.max(...b.map((q) => q[3])) - o]; };
export const things = (p) => { const [x, y] = around(p); return parts(p).map(([n, dx = 0, dy = 0]) => { const q = BOX[n]; return `<span class="r-b ${n}" style="${box(q[0] + dx - x, q[1] + dy - y, q[2], q[3])}"><img ${pic(n)}></span>`; }).join(''); };
const shade = (i, p) => { const n = parts(p)[0][0] + '-s', q = BOX[n]; return `<img class="r-s" data-i="${i}" ${pic(n)} style="${box(R.sd * mid(i) + q[0], q[1], q[2], q[3])}">`; };
const stand = (i, p) => { const [x, y, w, h] = around(p); return `<button class="r-th ${p}" data-i="${i}" tabindex="-1" aria-hidden="true" style="${box(R.sd * mid(i) + x, y, w, h)}">${things(p)}</button>`; };
const sign = (s) => (s.free ? icon('plus') : s.done || seen(s.g) >= s.g.of ? `<i class="tick">${icon('check')}</i>` : `${s.g.hold ? icon('pause') : ''}<span>${pct(s.g)}%</span>`);
const label = (s, i) => { if (i === R.wait) return ''; const [x, y] = s.free ? [0, -34] : TOP[s.g.pic] || [around(s.g.pic)[0] + around(s.g.pic)[2] / 2, around(s.g.pic)[1]]; return `<span class="r-tag${s.free ? ' add' : !s.done && s.g.hold ? ' hold' : ''}" data-i="${i}" style="--x:${+(R.sd * mid(i) + x).toFixed(2)};--y:${y}">${sign(s)}</span>`; };
export const person = () => { const w = S.who, row = BOX[w + '-r'], q = (n) => box(...BOX[n].map((v) => v / ZOOM)); return `<span class="r-w r" style="${box(...row)}"><img ${pic(w + '-r')}></span><span class="r-w l" style="${box(...row)}"><img ${pic(w + '-l')}></span><img class="r-f" ${pic(w + '-0')} style="${q(w + '-0')}"><span class="r-v" style="${q(w + '-w')}"><img ${pic(w + '-w')}></span><span class="r-m" style="${q(w + '-m')}"><img ${pic(w + '-m')}></span>`; };
const vein = (s, i) => { if (s.free) return ''; const a = mid(i) - STEP + 30, z = mid(i) + 36, x0 = R.sd > 0 ? a : -z, o = x0 + R.sd * R.slip * STEP, [, y, , h] = BOX.gold; return `<i class="r-g" data-i="${i}" style="${box(x0, y, z - a, h)};--o:${+(((o % PER) + PER) % PER).toFixed(2)}"></i>`; };
const times = (n, f = 1) => Math.ceil((1.6 * G.W) / (BOX[n][2] * f * R.k)) + 1, along = (n, f = 1) => { const [, y, w, h] = BOX[n].map((v) => v * f); return Array.from({ length: times(n, f) }, (_, i) => `<img ${pic(n)} style="${box(w * i, y, w, h)}">`).join(''); };          // the same piece again and again, as often as the screen is wide
const NAMES = () => ['land', 'gold', 'far', ...new Set(PICS.flatMap((p) => parts(p).map((q) => q[0]).flatMap((n) => (n === 'plane' ? [n] : [n, n + '-s'])))), ...['-r', '-l', '-0', '-w', '-m', '-s'].map((x) => S.who + x)];
let loading = {}; export const loadGoals = () => (loading[S.who] ||= Promise.all(NAMES().map((n) => { const i = new Image(); i.src = `img/way/${n}.webp`; (kept ||= []).push(i); return i.decode().catch(() => {}); })));

// ── what the sheet says ──
const w = () => t().way, sum = (g) => `${money(Math.round(seen(g)), 0)} ${t().of} ${money(g.of, 0)}`;
const chip = (s, i) => (s.free ? `<button class="g-c new" data-i="${i}" aria-label="${w().next}">${icon('plus')}</button>` : `<button class="g-c ${s.g.pic}" data-i="${i}" aria-label="${name(s.g)}, ${s.done ? 100 : pct(s.g)}%"><img src="img/land/isle-${s.g.pic}.webp" alt="" draggable="false">${!s.done && seen(s.g) < s.g.of ? `<i class="pen">${icon('pencil')}</i>` : `<i class="tick">${icon('check')}</i>`}</button>`);
const beside = (g) => (late(g) ? `<span class="g-by past dt">${w().late}${S.lang === 'ar' ? '،' : ','} ${date(g.by, S.lang, true)}</span>` : g.by ? `<span class="g-by dt">${w().by(date(g.by, S.lang))}</span>` : '') + (g.lock ? `<span class="g-by">${w().locked}</span>` : '');
const top = (g, on = '', says = '') => `<div class="g-top"><div><h2>${name(g)}</h2><p>${says ? `<span>${says}</span>` : `<span class="g-now">${sum(g)}</span>${on ? '' : beside(g)}`}</p></div>${on ? `<span class="g-left done"><i class="tick">${icon('check')}</i>${on}</span>` : `<span class="g-left">${w().left.replace('{m}', money(g.of - Math.round(seen(g)), 0))}</span>`}</div>`;
const split = (g) => (g.hold ? `<div class="g-sh"><span class="ic">${icon('pause')}</span><div><b>${w().hold}</b><span class="g-rest">${w().holdP}</span></div></div>` : `<div class="g-sh"><span class="ic">${icon('zap')}</span><div><b>${w().share}</b><span class="g-rest">${w().rest(free())}</span></div><div class="g-st" dir="ltr"><button data-w="less" aria-label="${w().less}" ${g.auto ? '' : 'disabled'}>${icon('minus')}</button><b aria-live="polite">${g.auto}%</b><button data-w="more" aria-label="${w().more}" ${free() ? '' : 'disabled'}>${icon('plus')}</button></div></div>`);
const doing = (g) => `<div class="g-do ${g.now > 0 ? 'both' : 'one'}">${g.hold ? `<button class="btn btn-p" data-w="go">${icon('play')}${w().resume}</button>` : `<button class="btn btn-p" data-w="money">${icon('plus')}${t().add}</button>`}${g.now > 0 ? `<button class="btn btn-q" data-w="take">${icon(g.lock ? 'lock' : 'undo')}${w().take}</button>` : ''}<button class="btn btn-q sq" data-w="etc" aria-label="${w().etc}">${icon('ellipsis')}</button></div>`;
export const amounts = (most, all) => [...new Set((most <= 100 ? [most / 2, most] : most <= 300 ? [50, 100, most] : most <= 1000 ? [100, 200, most] : [100, 500, all ? most : 1000]).map(Math.round))].filter((v) => v > 0 && v <= most);
// how much goes in or comes out: never more than there is, so nothing has to be refused
let want = 0;                                                                     // an amount that was named in a talk is among the ones to choose from
const moving = (g, out) => { const most = out ? g.now : Math.min(left(g), WALLET.now), L = amounts(most, out), A = want > 0 && want < most && !L.includes(want) ? [want, ...L.slice(L.length > 2 ? 1 : 0)].sort((a, b) => a - b) : L; return `<div class="g-mv"><div class="row"><b>${w().which}</b><span>${out ? w().into : w().avail(money(Math.floor(WALLET.now), 0))}</span><button class="g-x" data-w="back" aria-label="${t().nav.back}">${icon('x')}</button></div><div class="g-do n${A.length || 1}">${A.length ? A.map((v) => `<button class="btn btn-q" data-w="${out ? 'get' : 'pay'}" data-v="${v}">${out && v === g.now ? w().all : money(v, 0)}</button>`).join('') : `<button class="btn btn-p" data-w="card">${icon('credit-card')}${w().card}</button>`}</div></div>`; };
export const grid = (now) => `<div class="g-gr">${PICS.map((p) => `<button data-p="${p}" class="${p}" aria-pressed="${p === now}"><img src="img/land/isle-${p}.webp" alt="" draggable="false"></button>`).join('')}</div>`;
const picking = (g) => `<div class="g-pk"><div class="row"><b>${w().pick}</b><button class="link" data-w="back">${w().ok}</button></div>${grid(g.pic)}</div>`;
const nextOpen = (ok = () => true) => { const n = R.L.length; return R.L.map((_, d) => (R.at + 1 + d) % n).find((j) => still(R.L[j]) && ok(R.L[j].g)) ?? n - 1; };
const onward = () => { const i = nextOpen(), g = R.L[i].g; return `<button class="g-sh g-nx" data-w="next" data-v="${i}">${g ? `<img src="img/land/isle-${g.pic}.webp" alt="" draggable="false">` : `<span class="ic">${icon('plus')}</span>`}<span class="nm">${g ? `<small>${w().then}</small>` : ''}<b>${g ? name(g) : w().next}</b></span>${g ? `<span class="lf">${w().left.replace('{m}', money(left(g), 0))}</span>` : ''}${icon('chevron-right', 'flip')}</button>`; };          // from a completed goal on to the next one that is still open
const page = (s, mode = '') => {
  const g = s.g; if (s.free) return `<div class="g-new"><h2>${R.L.length > 1 ? w().next : w().first}</h2><p>${w().nextP}</p><button class="btn btn-p" data-w="new">${icon('message')}${w().nextB}</button></div>`;
  if (s.done || seen(g) >= g.of) { const m = money(g.now, 0); return top(g, s.done ? onDay(g, S.lang) : w().today, g.out ? (g.out < 3 ? w().onway(m) : w().paid(m)) : g.back?.of ? w().went(name(g.back)) : g.back ? w().back : '') + (g.out && g.out < 3 ? track(g.out) : '') + onward() + (g.kept && !g.out ? `<div class="g-do n2"><button class="btn btn-p" data-w="bank">${icon('landmark')}${w().bank}</button><button class="btn btn-q" data-w="purse">${icon('wallet')}${w().purse}</button></div>` : ''); }
  return top(g) + (mode === 'pics' ? picking(g) : mode === 'money' || mode === 'take' ? moving(g, mode === 'take') : split(g) + doing(g));
};
let mode = '';
const line = () => { const h = $('.g-top h2', el.page); if (h?.offsetHeight > 30) { h.classList.add('long'); if (h.offsetHeight > 30) h.classList.remove('long'); } const p = $('.g-top p', el.page), d = p && $('.g-by.dt', p), g = stay().g; if (d && g?.by && p.offsetHeight > 26) d.textContent = d.classList.contains('past') ? w().late : w().by(date(g.by, S.lang, true)); };          // a long name is written a little smaller if that keeps it on one line. Amounts and date stay on one line: only where they do not fit is the month written short, in Arabic as a number
const into = () => ($('.g-do .btn', el.page) || $('.btn', el.page))?.focus({ preventScroll: true });
function fill(m = '', dir = 0) {                                                 // the lower part of the page for the goal you are at
  mode = m; P.fresh = performance.now(); const s = R.L[R.at], b = el.page, a = document.activeElement; if (!b) return; const k = b.contains(a) && keyed(a); b.innerHTML = page(s, m); line(); if (k) into(); if (dir && !reduced()) arrive([...b.children], { y: 10, gap: 35, dur: 320 });
}
// the wallet has changed in a box in front of this page: the amounts to choose from, and a question about them, are those of now
export const refill = () => { if (!R.on) return; if (mode === 'money') fill('money'); if (!R.talk) hush(); };
// brings a small picture to the middle of its strip as far as that goes, and moves nothing but the strip (scrollIntoView() would push the whole page as well)
export const amid = (c, now) => { const m = c.parentNode, a = m.getBoundingClientRect(), r = c.getBoundingClientRect(); m.scrollBy({ left: r.left + r.width / 2 - a.left - a.width / 2, behavior: now || reduced() ? 'auto' : 'smooth' }); };
function lit(now) {                                                              // the small pictures: the one you are at stands out and is in view, and a pencil on it changes the picture
  $$('.g-c', el.minis).forEach((c) => { const on = +c.dataset.i === R.at; c.classList.toggle('on', on); c.setAttribute('aria-current', on ? 'true' : 'false'); if (on && still(stay())) c.dataset.w = 'pics'; else delete c.dataset.w; if (on) amid(c, now); });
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
  if (!el.view || !cam || !me || !near || !pan) return; const { k, K, sd } = R, c = cam.p.c, L = mid(0) + c * STEP - R.aim - pan.p.x, d = spot(c) + me.p.o, tx = -sd * L * K, far = tx - sd * R.slip * STEP * K, lo = -(sd > 0 ? 0.6 : 1.6) * G.W, wrap = (v, m) => ((((v - lo) % m) + m) % m) - m + lo;
  el.land.style.transform = T(wrap(far, PER * K)); el.far.style.transform = T(wrap(far * 0.4 + R.fo * K, FAR * R.fs * K)); el.low.style.transform = el.top.style.transform = el.tags.style.transform = T(tx);
  const X = sd * d, y = high(d), px = sd * (d - L) * k, py = y * k, n = near.p.n, s = 1 + (ZOOM - 1) * n, ax = px + (near.p.x - px) * n, ay = R.gl + py + (near.p.y - R.gl - py) * n; R.d = d; R.px = R.O + ax; R.py = ay; R.s = s;
  el.view.style.transform = T(R.O + ax - s * px, ay - s * py, (s * k) / K); el.me.style.transform = el.shade.style.transform = T((px * K) / k, y * K); gild(d); R.follow?.(near.p);
}
// the gold: up to the person, never further than what is saved, and through to the goal once that is complete. Both ends are round; from a completed goal it runs on into the next stretch.
function gild(d) {
  const from = (i) => mid(i) - STEP + 34, Z = R.L.map((s, i) => { if (s.free) return from(i); const a = from(i), p = Math.min(foot(i), d) + 9; return s.e <= 1 ? a + (p - a) * s.e : p + (mid(i) + 34 - p) * (s.e - 1); }), there = (i) => !!R.L[i]?.g && Z[i] - from(i) > 26;
  for (const g of el.gold) {
    const i = +g.dataset.i, s = R.L[i]; if (!s || s.free) continue; const a = from(i), z = Z[i], on = there(i), joins = on && s.e > 1.99 && there(i + 1), after = on && i > 0 && R.L[i - 1].e > 1.99, kind = on ? (joins ? 2 : 0) + (after ? 1 : 0) : -1; if (g.kind === kind && (!on || Math.abs(g.z - z) < 0.04)) continue; g.kind = kind; g.z = z; g.style.opacity = on ? 1 : 0; if (!on) continue;
    const x0 = +g.style.getPropertyValue('--x'), W = +g.style.getPropertyValue('--w'), [, gy, , gh] = BOX.gold, q = (D, y) => `${(((R.sd * D - x0) / W) * 100).toFixed(3)}% ${(((y - gy) / gh) * 100).toFixed(2)}%`, flat = (D) => [q(D, gy - 6), q(D, gy + gh + 6)], cap = (D, h) => { const c = D - h * 15, y = high(c), o = []; for (let n = -6; n <= 6; n++) { const v = (n / 6) * (Math.PI / 2); o.push(q(c + h * 15 * Math.cos(v), y + 26 * Math.sin(v))); } return [q(c, gy - 6), ...o, q(c, gy + gh + 6)]; };
    g.style.clipPath = `polygon(${[...(joins ? flat(z) : cap(z, 1)), ...(after ? flat(a - 4) : cap(a, -1)).reverse()].join(',')})`;
  }
}

// ── the person: walks when the place changes, turns to you when it stands, blinks, waves, moves its mouth while it speaks ──
const WAVES = [0, 1, 2, 3, 2, 4, 2, 3, 2, 4, 2, 1, 0], LIPS = [1, 2, 3, 2, 0, 1, 3, 1, 2, 0, 2, 3, 1];
function show(pose, n) { const key = pose + n; if (key === P.key) return; P.key = key; el.me.dataset.pose = pose; if (pose) { const v = pose === 'v', i = $(v ? '.r-v img' : `.r-w.${pose} img`, el.me); i.style.transform = `translate3d(${((-n * 100) / (v ? 5 : 14)).toFixed(4)}%,0,0)`; } }
function face(n) { const key = n < 0 ? '' : String(n); if (key === P.face) return; P.face = key; const m = $('.r-m', el.me); m.style.opacity = n < 0 ? 0 : 1; if (n >= 0) m.firstElementChild.style.transform = `translate3d(${-n * 25}%,0,0)`; }
function life(n) {
  if (!R.on) return; requestAnimationFrame(life); if (!el.me) return; const dd = R.d - P.seen, dt = Math.min(60, n - P.t); P.t = n; P.seen = R.d;
  if (Math.abs(dd) > 0.012 && !reduced() && !P.small) { if (!P.walking) { P.walking = true; P.since = n; if (R.bub) hush(); } P.last = n; P.dist += Math.min(Math.abs(dd), (dt * CYCLE) / 460); P.row = R.sd * dd > 0 ? 'r' : 'l'; }
  if (P.walking) {                                                               // a short turn at the beginning and at the end
    const rest = n - P.last, on = n - P.since; if (rest < 60) show(P.row, on < 40 ? 13 : on < 80 ? 12 : Math.floor((P.dist / CYCLE) * 12) % 12); else if (rest < 130) show(P.row, 12); else if (rest < 200) show(P.row, 13); else { P.walking = false; P.still = n; P.blink = n + 900; } if (P.walking) return face(-1);
  }
  if (going !== null && Math.abs(cam.p.c - going) < 0.004 && Math.abs(me.p.o) < 0.4) { going = null; P.still = n; } const v = P.wave ? Math.floor((n - P.wave) / 88) : 99; if (v < WAVES.length) show('v', WAVES[v]); else { P.wave = 0; show('', 0); }
  if (n > P.blink + 130) P.blink = n + 2400 + Math.random() * 2600; face(n < P.talk ? LIPS[Math.floor(n / 92) % LIPS.length] || -1 : n > P.blink ? 0 : -1);
  if (!R.talk && near.p.n < 0.01 && going === null && !R.bub && !R.drag && !dock.k && n - P.still > 260 && !P.wave) offer();
}
export const wave = () => { if (!reduced()) P.wave = performance.now(); }, speak = (ms) => { if (!reduced()) P.talk = performance.now() + ms; };

// ── what the person says on the road ──
const hint = (s) => { const g = s?.g; if (!g || s.done || full(g) || g.hold || g.quiet || part(g) < 0.85 || !g.auto) return null; const n = free() >= g.auto * 2 ? 3 : free() >= g.auto ? 2 : 0; return n ? { a: g.auto, b: g.auto * n, n } : null; };
export function hush() { const b = R.bub; if (!b) return; R.bub = null; if (pan.t.x) pan.to({ x: 0 }, { dur: 0.45 }); clearTimeout(R.later); P.still = Math.max(P.still, performance.now() - 110); $$('.r-tag', el.tags).forEach((q) => { q.classList.remove('under'); q.style.translate = ''; }); b.style.pointerEvents = 'none'; anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).finished.then(() => b.remove(), () => b.remove()); }
const pills = () => { const L = mid(0) + cam.p.c * STEP - R.aim - pan.t.x; return $$('.r-tag', el.tags).map((q) => { const v = (n) => +q.style.getPropertyValue(n), i = +q.dataset.i, g = R.L[i]?.g, [x, , n] = g ? around(g.pic) : [0, 0, 0], c = R.sd * R.k * (v('--x') - R.sd * L), b = R.gl + R.k * v('--y') - 8, u = q.offsetWidth / 2; return { q, i, l: c - u, r: c + u, t: b - q.offsetHeight, b, a: R.k * (mid(i) - L + (R.sd > 0 ? x : -x - n)), z: R.k * (mid(i) - L + (R.sd > 0 ? x + n : -x)) }; }); };          // where the percentages stand, from the side the road comes from, and a, z: where the picture below begins and ends
// Percentages in the way of what the person says: that of the goal you are at moves aside, as long as it still stands over its picture. Where the land has moved on for a question it waits at the edge of the screen. The others step back
const aside = (L = pills()) => { const [l, r, t, b, m] = R.bub.box; L.forEach((p) => { const on = p.r > l - 3 && p.l < r + 3 && p.b > t - 3 && p.t < b + 3, mine = p.i === R.at, back = mine ? Math.min(0, G.W - 10 - p.r) : 0, d = back || (mine && on ? r + 6 - p.l : 0), ok = back ? p.l + d >= Math.max(p.a - 6, m + 26 * R.k) - 1 : d > 0 && p.r + d <= G.W - 8 && p.l + d <= p.z - 16; p.q.classList.toggle('under', (on || !!back) && !ok); p.q.style.translate = d && ok ? `${(R.sd * d).toFixed(1)}px` : ''; }); };
export function bubble(html, small, keep) {                                      // a white bubble at the head of the person; small: only a few words
  hush(); const b = document.createElement('div'), k = R.k, y = R.py - HEAD * k, W = G.W, sd = R.sd, x = (sd > 0 ? R.px : W - R.px) - pan.p.x * k, room = x - 36 * k - 25, set = (n, v) => b.style.setProperty(n, v.toFixed(1) + 'px'), few = () => { b.remove(); R.bub = null; bubble(chat(), true); };     // x from the side the road comes from, with the land back in its place
  const fit = (w) => { b.style.width = ''; if (/<button/.test(html)) { set('width', w); return w; } b.classList.add('plain'); set('max-width', w); const g = document.createRange(), s = getComputedStyle(b); g.selectNodeContents(b.firstElementChild); const q = [...g.getClientRects()]; w = Math.min(w, Math.ceil(Math.max(...q.map((r) => r.right)) - Math.min(...q.map((r) => r.left)) + parseFloat(s.paddingLeft) + parseFloat(s.paddingRight)) + 1); set('width', w); return w; };          // without buttons it is only as wide as its words
  b.className = 'r-bub' + (small ? ' small' : R.side ? ' low' : ''); b.innerHTML = html; E.trail.append(b); R.bub = b; let bw, l, tp, h, v = 0, P0 = pills(); const ask = R.side && /<button/.test(html), own = P0.find((q) => q.i === R.at), yields = (most) => { if (own && own.t < tp + h + 4 && own.b > tp - 4 && own.r > l && own.l < l + bw + 6) l = clamp(own.l - 6 - bw, Math.max(12, x - bw + most), l); };          // yields: it makes room for the percentage of the goal, as far as its tip allows
  if (small) { bw = b.offsetWidth; h = b.offsetHeight; tp = y - h - 12; l = clamp(x - bw / 2, 12, W - bw - 12); yields(22); set('--at', x - l); }
  else {
    const C = b.classList, tight = (on) => C.toggle('tight', on), over = (most) => { bw = fit(Math.min(most, W - 24)); const row = $('div', b), more = row ? row.scrollWidth - row.clientWidth : 0; if (more > 0) bw = fit(Math.min(bw + more, W - 24)); h = b.offsetHeight; l = clamp(x - bw + 44, 14, W - bw - 12); tp = y - h - 13; return !R.side || tp >= R.head + 1; };
    // beside the person. A question that finds no room there makes some: the land moves on by v, first only as far as the whole goal stays in view, then its percentage, then the percentage at the edge of the screen, at last only the person
    const beside = () => { if (room + v < 118) return false; bw = fit(Math.min(room + v, 240)); l = 12 + room + v - bw; h = b.offsetHeight; tp = Math.max(R.head + 2, Math.min(y + 40 * k - h / 2, R.py - 24 * k - 4 - h)); return tp + h <= R.py - 10 * k && $$('.btn', b).every((e) => e.offsetWidth <= e.parentNode.clientWidth && e.scrollWidth <= e.clientWidth); };
    const wide = (from, most) => { for (v = from; ; v = Math.min(v + 10, most)) { if (beside()) return true; if (v >= most) return false; } }, side = () => { C.add('beside'); let from = 0; for (const n of ask && own ? [W - 6 - own.z, W - 10 - own.r, W - 10 - own.r + own.l - Math.max(own.a - 6, x + 26 * k), W - 14 - x - 36 * k] : [0]) { const most = Math.max(from, n); for (const s of [false, true]) { tight(s); if (wide(from, most)) return true; } from = most; } v = 0; return false; };
    if (R.side && room >= 118 ? !side() : !over(R.side ? 190 : 246 * Math.max(1, k)) && (tight(true), !over(280)) && !(ask && side())) return few();
    if (C.contains('beside')) set('--at', clamp(y + 46 * k - tp, 20, h - 20));
    else {
      tp = Math.max(R.head + 2, tp); yields(26); const d = own ? l + bw + 6 - own.l : 0; if (R.side && d > 3 && own.r > l - 3 && own.t < tp + h + 3 && own.b > tp - 3 && own.l + d > own.z - 16 && own.r + d <= W - 10 && x + d <= l + bw - 26) v = d;          // over its head: a small step of the land, where that keeps the percentage in view
      set('--at', clamp(x + v - l, 26, bw - 26));
    }
    if (v) { b.v = v; pan.to({ x: v / k }, { dur: 0.5 }); P0 = pills(); }
  }
  b.box = [l, l + bw, tp, tp + h, x + v]; aside(P0);
  b.style.top = tp.toFixed(1) + 'px'; b.style[sd > 0 ? 'left' : 'right'] = l.toFixed(1) + 'px'; anim(b, [{ opacity: 0, transform: 'scale(.9) translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: v ? 220 : 0, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }); if (!small) speak(900); if (keep) R.later = setTimeout(hush, keep);
}
const chat = () => `<button class="r-ask" data-w="talk">${icon('message')}${w().talk}</button>`;
// a question with one button; on a low phone it has a cross instead of the second button
const asks = (p, ok, no = 'no') => bubble(R.side ? `<button class="r-x" data-w="${no}" aria-label="${w().no}">${icon('x')}</button><p>${p}</p><div>${ok}</div>` : `<p>${p}</p><div>${ok}<button class="btn btn-q" data-w="${no}">${w().no}</button></div>`), key = (k, words, v = '') => `<button class="btn btn-p" data-w="${k}" data-v="${v}">${words}</button>`;
export const soon = () => { const d = new Date(), e = new Date(d.getFullYear(), d.getMonth() + 6, 1); return [e.getFullYear(), e.getMonth() + 1]; };                                      // half a year from now
const asked = (s) => (still(s) && late(s.g) && !s.g.let) || hint(s);
function offer() {                                                               // what there is to say here: a share that is free again, a date that has passed, a goal that is close. Nothing while you choose an amount or a picture
  const s = stay(), g = s.g; if (s.done && g.joy) { delete g.joy; return cheer(s, true); } if (s.done && g.gave) { const v = Math.min(g.gave, free()), i = nextOpen((x) => !x.hold), n = v && R.L[i].g; if (n) return asks(w().pass(v, name(n)), key('pass', w().passB(v), i)); g.gave = 0; }
  if (mode) return bubble(chat(), true); if (still(s) && late(g) && !g.let) { const d = date(soon(), S.lang); return asks(w().aim(date(g.by, S.lang), d), key('aim', w().aimB(d))); }
  const h = hint(s); if (!h) return bubble(chat(), true); const m = money(left(g), 0); asks(R.side ? w().hint2(m, h.b, h.n) : w().hint(m, h.a, h.b, h.n), key('yes', w().yes(h.b), h.b));
}

// ── moving ──
const tween = (ms, f, own) => { const id = own ? ++mw : ++tw, t0 = performance.now(), s = (n) => { if (id !== (own ? mw : tw)) return; const q = clamp((n - t0) / ms, 0, 1); f(q); if (q < 1) requestAnimationFrame(s); }; requestAnimationFrame(s); };
const ease = (q) => q * q * (3 - 2 * q), pace = (far) => clamp(1000 + 420 * far, 700, 2600);          // pace: how long a walk past so many goals takes
const calm = (s) => { if (s?.g?.joy) { delete s.g.joy; s.e = 2; } };                 // whoever goes on finds it complete the next time
function change(i) { if (i === R.at) return; calm(stay()); P.small = false; const dir = Math.sign(i - R.at); R.at = i; lit(); fill('', dir); post({ type: 'goal', v: i }); }
export function walkTo(i, ms = 0) {                                               // the land moves, the person walks along
  if (R.down && (i !== R.wait || R.down.now)) { const n = R.L.length, w0 = R.wait; R.down(); if (R.L.length < n) { if (i > w0) i--; R.down?.(); } }           // whatever was still on its way to its place is there now
  i = clamp(i, 0, R.L.length - 1); hush(); going = i; const a = cam.p.c, far = Math.abs(i - a); ms ||= pace(far); change(i); if (reduced()) return soft(() => { cam.set({ c: i }); }).then(() => {}); if (far < 0.002) { cam.set({ c: i }); return Promise.resolve(); }
  return new Promise((ok) => { cam.hush(); cam.t.c = i; tween(ms, (q) => { cam.set({ c: a + (i - a) * ease(q) }); if (q === 1) ok(); }); });
}
export const step = (n) => walkTo(clamp(R.at + n, 0, R.L.length - 1));
function hop(i, hard) {                                                          // a little jump of the goal itself
  if (reduced()) return; const b = $(`.r-th[data-i="${i}"]`, el.top), up = hard ? 16 : 9; if (!b) return; $$('.r-b:not(.plane) img', b).forEach((x) => anim(x, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: `translateY(-${up}%) scale(.985,1.02)`, offset: 0.36, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: 'scale(1.035,.965)', offset: 0.68, easing: 'ease-out' }, { transform: 'none' }], { duration: hard ? 620 : 460, easing: 'linear', fill: 'none' }));
  const p = $('.plane img', b); if (p) anim(p, [{ transform: 'none' }, { transform: 'translate(-5%,-12%) rotate(4deg)', offset: 0.4 }, { transform: 'none' }], { duration: 900, easing: EASE.io, fill: 'none' });
}
// another picture for a goal: the old thing goes, the new one lands. Without a picture the place is empty.
export function put(i, p, gently) {                                              // gently: it only fades in, at the edge of the picture
  const s = $(`.r-s[data-i="${i}"]`, el.low), b = $(`.r-th[data-i="${i}"]`, el.top), gone = (x) => x && anim(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 130 }).finished.then(() => x.remove(), () => x.remove()); gone(s); if (b) { b.removeAttribute('data-i'); b.style.pointerEvents = 'none'; gone(b); } retag(i); if (!p) return;
  el.low.insertAdjacentHTML('beforeend', shade(i, p)); el.top.insertAdjacentHTML('beforeend', stand(i, p)); const n = el.top.lastElementChild; anim(el.low.lastElementChild, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 150, fill: 'backwards' }); if (reduced()) return; if (gently) return void anim(n, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, fill: 'backwards' });
  $$('.r-b', n).forEach((x) => { const fly = x.classList.contains('plane'), from = fly ? [90 * R.sd, -30, 0.8] : [0, -64, 0.92], q = new Body({ x: from[0] * R.K, y: from[1] * R.K, s: from[2], o: 0 }, (v) => { x.style.transform = `translate3d(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px,0) scale(${v.s.toFixed(4)})`; x.style.opacity = clamp(v.o, 0, 1).toFixed(3); }); q.fine = { s: 0.0008, o: 0.004 }; q.to({ x: 0, y: 0, s: 1, o: 1 }, { dur: fly ? 0.9 : 0.46, bounce: fly ? 0 : 0.34, delay: 60 }); });
}
export function retag(i) { const q = $(`.r-tag[data-i="${i}"]`, el.tags), s = R.L[i]; q?.remove(); el.tags.insertAdjacentHTML('beforeend', label(s, i)); if (R.bub?.box) aside(); }

// ── what you can do here ──
const round = (v) => Math.round(v * 100) / 100, here = (s) => R.on && !R.talk && !R.drag && stay() === s && Math.abs(cam.p.c - R.at) < 0.02, says = (p, ms = 5200) => bubble(`<p>${p}</p>`, false, ms);
const tell = (s) => {                                                            // the percentage on the road and the figures below, as they are at this moment
  const g = s.g, q = $(`.r-tag[data-i="${R.L.indexOf(s)}"] span`, el.tags), v = pct(g) + '%', a = Math.round(seen(g)); if (q && q.textContent !== v) q.textContent = v; if (stay() !== s) return; const n = $('.g-now', el.page), l = $('.g-left:not(.done)', el.page); if (!n || n.at === a) return; n.at = a; n.innerHTML = sum(g); if (l) l.innerHTML = w().left.replace('{m}', money(g.of - a, 0));
};
// Money comes or goes: the amount on view goes from a to the one that is there now, and with it the person, the gold, the percentage and the figures. A second one on top goes on from where it is, at the same pace.
function flow(s, a, then) {
  const g = s.g, b = g.now, e0 = s.e, e1 = b > 0 ? 1 : 0, id = (s.f = {}), way = (RUN * Math.abs(b - a)) / g.of, ms = clamp(500 + way * 9, 700, 1700), v0 = clamp(((g.v || 0) * ms) / (b - a || 1), 0, 2.4), t0 = performance.now();
  const end = () => { delete g.at; delete g.v; s.f = null; s.e = e1; P.small = false; P.still = performance.now(); draw(); tell(s); retag(R.L.indexOf(s)); refresh(); line(); then?.(); }; if (reduced()) return end(); g.at = a; P.small = way < 5;                      // a step that small is no walk
  const f = (n) => { if (s.f !== id || !R.on || !R.L.includes(s)) return; const q = clamp((n - t0) / ms, 0, 1), u = clamp(e1 > e0 ? q / 0.55 : (q - 0.4) / 0.6, 0, 1); g.at = a + (b - a) * (q * q * (3 - 2 * q) + v0 * q * (1 - q) ** 2); g.v = ((b - a) * (6 * q * (1 - q) + v0 * (1 - q) * (1 - 3 * q))) / ms; s.e = e0 + (e1 - e0) * ease(u); P.still = n; draw(); tell(s); if (q < 1) requestAnimationFrame(f); else end(); }; requestAnimationFrame(f);
}
const resplit = () => { const g = stay().g, o = $('.g-sh:not(.g-nx):not(.g-bk)', el.page); if (o && !mode && still(stay())) o.outerHTML = split(g); };          // what is left of the 100% has changed
function pay(v) {                                                                // from the wallet to this goal: the gold grows and the person comes closer
  const s = stay(), g = s.g; if (!still(s)) return; v = Math.min(v, left(g), WALLET.now); if (!(v > 0)) return; const was = (g.at = seen(g)); g.now = round(g.now + v); WALLET.now = round(WALLET.now - v); hush(); fill(''); flow(s, was, full(g) ? () => cheer(s) : () => here(s) && hop(R.at));
}
function get(v, to) {                                                              // and back again: the person turns and walks back with the gold. What was saved is not lost, so nobody looks sad
  const s = stay(), g = s.g; if (!still(s) || g.lock) return; v = Math.min(v, g.now); if (!(v > 0)) return; const was = (g.at = seen(g)); g.now = round(g.now - v); WALLET.now = round(WALLET.now + v); const on = to && pass(to, v, g); hush(); fill(''); flow(s, was, () => (on ? on(s) : here(s) && says((g.now > 0 ? w().gave : w().gaveAll)(money(v, 0)), 5600)));
}
// money that has just come into the wallet: shall it go to this goal? The last tap is yours
const ready = (s, v) => { const n = Math.min(v, left(s.g), WALLET.now); asks(w().ready(money(v, 0)), key('pay', w().put(money(n, 0)), n), 'later'); };
// another goal gets it, with the same tap: it is booked at once, then the person walks there and you see it arrive. Whoever goes elsewhere meanwhile finds it there. m: all there was; what the other goal does not take stays in the wallet
// until somebody turns round on the way there, 3.4 s at most
const turned = (i) => new Promise((ok) => { const end = performance.now() + 3400, f = () => (R.at !== i || performance.now() > end ? ok() : setTimeout(f, 90)); f(); });
const pass = (g, v, from, m = 0) => {
  const was = (g.at = seen(g)), n = Math.min(v, left(g), WALLET.now), by = name(from), more = m > n ? money(m - n, 0) : ''; g.now = round(g.now + n); WALLET.now = round(WALLET.now - n);
  return async (s0) => { const i = R.L.findIndex((x) => x.g === g), s = R.L[i]; if (!R.on || !s) return; if (here(s0)) await Promise.race([walkTo(i), turned(i)]); if (stay() === s) hush(); flow(s, was, full(g) ? () => cheer(s) : () => { if (!here(s)) return; hop(R.at); says(w().brought(money(n, 0), by, more), 5600); }); };
};
const ended = (s) => { const g = s.g, k = GOALS.indexOf(g); if (s.done) return; s.done = true; if (k < 0) return; Object.assign(g, { on: 'today', kept: true, gave: g.hold ? 0 : g.auto, auto: 0, hold: false }); GOALS.splice(k, 1); DONE.unshift(g); };           // its money is still there: kept
// complete: the gold runs through to the goal, the goal jumps, the person waves. All of it belongs to this goal: who has walked on already only finds the tick
// again: it was completed by the savings that were collected, and now you come to see it
function cheer(s, again) {
  const i = R.L.indexOf(s), t0 = performance.now() + 120; let told = false; P.still = t0; if (!again) { ended(s); if (stay() === s) fill('', 1); else resplit(); retag(i); refresh(); } const up = () => { if (told) return; told = true; P.still = performance.now(); if (!here(s)) return; hop(i, true); wave(); says(w().reached, 4200); };
  if (reduced()) { s.e = 2; draw(); return up(); } const f = (n) => { if (!R.on || !R.L.includes(s)) return; const q = clamp((n - t0) / 460, 0, 1); s.e = 2 - (1 - q) ** 3; P.still = n; draw(); if (s.e > 1.8) up(); if (q < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
// a goal is deleted: it fades, its gold runs back, its money goes to the wallet, and the next one comes to this place
async function erase(s, sure, to) {                                                // to: another goal gets the money, sure: how much of it (true: all)
  const g = s.g; if (!sure && !(await dock.ask({ h: w().dropQ, p: w().dropP(name(g), g.now > 0 ? money(g.now, 0) : ''), ok: w().del, no: t().cards.cancel }))) return; if (stay() !== s || !still(s)) return; if (R.down?.now) R.down(); const i = R.at, m = g.now, e0 = s.e, stood = R.d, k = keyed(document.activeElement); hush(); P.still = performance.now() + 400; s.f = null; GOALS.splice(GOALS.indexOf(g), 1); WALLET.now = round(WALLET.now + m); const on = to && pass(to, sure === true ? m : Math.min(sure, m), g, m); R.wait = i; put(i);
  const next = () => { R.L.splice(i, 1); const n = R.L[i], e1 = ends(n), off = !!on && n.g !== to; if (!reduced()) n.e = 0; paintGoals(); if (k) into(); const o = stood - foot(i), down = (R.down = () => { R.down = null; if (R.wait !== i || !R.on) return; R.wait = null; if (!off) n.e = e1; draw(); if (n.free) retag(i); else put(i, n.g.pic, off); if (!off) setTimeout(() => { if (on) return on(n); if (here(n)) says(w().dropped(m > 0 ? money(m, 0) : ''), 4600); }, 420); });
    if (off) {                                                                   // its money goes to another goal: straight there. The place behind you stays empty until you have left it, then the next one closes up
      if (reduced()) { on(n); if (R.down === down) down(); return; } me.set({ o }); P.seen = R.d; R.down = null; on(n);
      const fills = () => { if (R.wait === i && R.L[i] === n) down(); else draw(); }, end = (R.down = () => { if (R.down === end) R.down = null; n.e = e1; fills(); }); end.now = true;
      return tween(pace(Math.abs(R.at - i)), (q) => { n.e = e1 * ease(Math.min(1, q / 0.6)); me.set({ o: o * (1 - ease(q)) }); if (q > 0.9 && R.wait === i) fills(); if (q === 1 && R.down === end) end(); }, true);
    }
    if (reduced()) return down(); me.set({ o }); P.seen = R.d; going = i; tween(clamp(600 + Math.abs(o) * 7, 700, 1500), (q) => { n.e = e1 * ease(Math.min(1, q / 0.75)); me.set({ o: o * (1 - ease(q)) }); if (q === 1) R.down?.(); }, true); };
  R.down = next; if (reduced()) return next(); tween(340, (q) => { s.e = e0 * (1 - q) ** 2; draw(); if (q === 1 && R.down === next) next(); }, true);
}
const refresh = () => { $$('.g-c', el.minis).forEach((c) => { c.outerHTML = chip(R.L[+c.dataset.i], +c.dataset.i); }); lit(true); };
const grew = () => anim($('.g-st b', el.page), [{ transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 320, fill: 'none' });
export function setShare(g, v) { const most = g.auto + free(), b = clamp(Math.round(v), 0, most); g.auto = b; g.quiet = true; if (stay().g === g && !mode) { const o = $('.g-sh', el.page); if (o) { o.outerHTML = split(g); grew(); } } return b; }
const act = {
  back: (b) => { if (!mode) return; const m = mode, k = keyed(b); fill('', 1); if (R.bub?.classList.contains('small') && asked(stay())) hush(); if (k) $(`[data-w=${m}]`, el.sheet)?.focus({ preventScroll: true }); }, out: () => visit('home', { back: true }), money: (b, v) => row('money', b, v), take: (b, v) => { if (stay().g.lock) return says(w().shut); row('take', b, v); }, get: (b, v, to) => { const k = keyed(b); get(v ?? +b.dataset.v, to); if (k) $('.g-do .btn', el.page)?.focus({ preventScroll: true }); }, pics: (b) => { if (mode === 'pics') return act.back(b); const k = keyed(b); fill('pics'); arrive($$('.g-pk .row,.g-gr button', el.page), { y: 8, gap: 16, dur: 260 }); if (k) $('.g-gr [aria-pressed=true]', el.page)?.focus({ preventScroll: true }); }, pay: (b, v) => { const k = keyed(b); pay(v ?? +b.dataset.v); if (k) $('.g-do .btn', el.page)?.focus({ preventScroll: true }); },
  less: () => share5(-5), more: () => share5(5), talk: () => openTalk({ about: R.at }), new: () => openTalk({ about: R.L.length - 1 }), next: (b) => walkTo(+b.dataset.v), yes: (b) => { const v = setShare(stay().g, +b.dataset.v); says(w().raised(v), 3600); }, no: () => { const s = stay(), g = s.g; if (s.done) g.gave = 0; else if (late(g) && !g.let) g.let = true; else g.quiet = true; act.later(); }, later: () => { hush(); P.still = performance.now(); },
  // the free share of a completed goal goes to the next one, and so do you
  pass: async (b) => { const g = stay().g, s = R.L[+b.dataset.v], n = setShare(s.g, s.g.auto + Math.min(g.gave, free())); g.gave = 0; await walkTo(+b.dataset.v); if (stay() !== s) return; grew(); says(w().raised(n), 3600); },
  aim: () => { const g = stay().g; g.by = soon(); fill(mode); says(w().aimed(date(g.by, S.lang)), 3600); },
  hold: (b) => { const k = keyed(b); setHold(stay().g, true); if (k) $('.g-do .btn', el.page)?.focus({ preventScroll: true }); says(w().held, 4200); }, go: (b) => { const k = keyed(b), g = stay().g, less = setHold(g, false); if (k) $('.g-do .btn', el.page)?.focus({ preventScroll: true }); says(less ? w().goingB(g.auto) : w().going, less ? 5200 : 3600); },
  edit: () => openTalk({ about: R.at, edit: true }), drop: (b, sure, to) => (stay().g.lock ? says(w().shut) : erase(stay(), sure === true || sure > 0 ? sure : false, to)),
  // everything else one can do with a goal
  etc: () => { const s = stay(), g = s.g, line = (ic, words, k, c = '') => `<button class="rw ${c}" data-b="${k}">${icon(ic)}<b>${words}</b></button>`; hush(); dock.pop(`<h3>${name(g)}</h3><div class="tiles"><div class="rows">${line('image', w().pic, 'pics')}${line('pencil', w().edit, 'edit')}${g.hold ? line('play', w().resume, 'go') : line('pause', w().pause, 'hold')}${line(g.lock ? 'lock' : 'trash-2', w().drop, 'drop', g.lock ? '' : 'out')}</div></div>`, { on: (b) => { const k = b.dataset.b; if (stay() !== s) return dock.close(); if (k === 'drop' && !g.lock) return act.drop(); dock.close().then(() => act[k](document.activeElement)); } }); },
  // the wallet is empty: some comes from a card, and then to the goal if one likes
  card: (b, m) => { const s = stay(); hush(); addMoney((v) => { if (!R.on || R.talk || stay() !== s || !still(s)) return; if (mode === 'money') fill('money'); ready(s, v); }, m); },
  // a completed goal still has its money: to the bank, or to the wallet for the next goal
  bank: () => { const s = stay(), g = s.g; calm(s); hush(); toBank(g.now, name(g), () => { g.out = 1; if (stay() === s) fill('', 1); }); },
  undo: async () => { const s = stay(), g = s.g; hush(); if (!(await dock.ask({ h: w().undoH, p: w().undoP, ok: w().undoYes, no: w().undoNo, ic: '', c: 'btn-p' })) || g.out !== 1) return; g.out = 0; if (stay() === s) { fill('', 1); says(w().undone, 4200); } },
  purse: (b, v, to) => { const s = stay(), g = s.g; if (!g.kept || g.out) return; calm(s); g.kept = false; g.back = to && left(to) >= g.now ? to : true; WALLET.now = round(WALLET.now + g.now); const on = to && pass(to, g.now, g, g.now); hush(); fill('', 1); if (on) setTimeout(() => on(s), 900); else says(w().moved(money(g.now, 0)), 4600); },
};
// paused: no automatic savings go there and its share is free for others. Back on the road it takes its share again, as far as that is still free
// It answers whether that is less than before
export function setHold(g, on) { const was = g.auto; if (!on) g.auto = Math.min(g.auto, free()); g.hold = on; const i = R.L.findIndex((s) => s.g === g); if (i >= 0) { retag(i); if (i === R.at) fill(''); else resplit(); } return g.auto < was; }
// another amount, date or name: the road and the page show it, and the person goes to where the gold ends now
export function renew(g, q) {
  const i = R.L.findIndex((s) => s.g === g), was = i < 0 ? 0 : foot(i); Object.assign(g, q); if (i < 0) return; retag(i); refresh(); if (i !== R.at) return; fill(''); const o = was - foot(i); if (Math.abs(o) < 0.5 || reduced()) return draw();
  going = i; tween(clamp(500 + Math.abs(o) * 8, 700, 1400), (k) => { me.set({ o: o * (1 - ease(k)) }); }, true);
}
const row = (m, b, v = 0) => {                                                           // the amounts to choose from
  const s = stay(), k = keyed(b); if (!still(s) || seen(s.g) >= s.g.of || (m === 'money' && s.g.hold) || (m === 'take' && !(s.g.now > 0))) return; want = v; hush(); fill(m); arrive($$('.g-mv .row>*,.g-mv .btn', el.page), { y: 6, gap: 30, dur: 260 }); if (k) $('.g-mv .btn', el.page)?.focus({ preventScroll: true }); if (m === 'money' && WALLET.now < 1) says(w().broke, 6000);
};
export async function lead(g, what, v, to) {                                            // the assistant leads to a goal and opens what was asked for there. The last tap is yours
  await closeTalk(); const i = R.L.findIndex((s) => s.g === g); if (i < 0 || S.screen !== 'goals') return; if (i !== R.at) await walkTo(i); if (S.screen === 'goals' && !R.talk && stay().g === g) act[what]?.(undefined, v, to);
}
// the money that has just come in: to the goal you are at, or to the next one that takes some
export const spend = () => { const s = stay(), g = still(s) && !s.g.hold ? s.g : R.L[nextOpen((x) => !x.hold)].g; if (g) lead(g, 'money'); };
const share5 = (n) => { const g = stay().g, a = document.activeElement, was = keyed(a) && a.dataset.w; setShare(g, n > 0 ? (Math.floor(g.auto / 5) + 1) * 5 : (Math.ceil(g.auto / 5) - 1) * 5); if (was) $(`[data-w=${was}]`, el.page)?.focus({ preventScroll: true }); };

// ── the page ──
export function paintGoals() {                                                   // everything in its place, no motion
  hush(); tw++; mw++; layGoals(); const n = R.L.length, at = clamp(R.at, 0, n - 1); R.at = at; going = null;
  E.trail.innerHTML = `<div class="r-rise"><div class="r-view" dir="ltr"><div class="r-far">${along('far', R.fs)}</div><div class="r-land">${along('land')}<i style="--n:${times('land')}"></i></div><div class="r-low">${R.L.map(vein).join('')}${R.L.map((s, i) => (s.free || i === R.wait ? '' : shade(i, s.g.pic))).join('')}</div><img class="r-ps" ${pic(S.who + '-s')} style="${box(...BOX[S.who + '-s'])}"><div class="r-top">${R.L.map((s, i) => (s.free || i === R.wait ? '' : stand(i, s.g.pic))).join('')}</div><button class="r-me" data-w="talk" aria-label="${w().talk}" data-pose="">${person()}</button><div class="r-tags" aria-hidden="true">${R.L.map(label).join('')}</div></div></div>
    <header class="g-head"><button class="round" data-w="out" aria-label="${t().nav.back}">${icon('chevron-left', 'flip')}</button><h1>${t().nav.goals}</h1><button class="round" data-w="new" aria-label="${t().create}">${icon('plus')}</button></header>
    <section class="g-sheet"><div class="g-in"><div class="g-minis">${R.L.map(chip).join('')}</div><div class="g-page"></div></div></section><section class="talk" hidden></section>`;
  const q = (s) => $(s, E.trail); el = { rise: q('.r-rise'), view: q('.r-view'), far: q('.r-far'), land: q('.r-land'), low: q('.r-low'), shade: q('.r-ps'), top: q('.r-top'), me: q('.r-me'), tags: q('.r-tags'), gold: $$('.r-g', E.trail), head: q('.g-head'), sheet: q('.g-sheet'), minis: q('.g-minis'), page: q('.g-page'), talk: q('.talk') }; R.el = el;
  const nx = R.sd * 104 * R.k; pan = new Body({ x: 0 }, () => draw()); pan.fine = { x: 0.03 }; cam = new Body({ c: at }, () => draw()); cam.fine = { c: 0.0002 }; me = new Body({ o: 0 }, () => draw()); near = new Body({ n: 0, x: nx, y: R.gl + 60, b: 0, f: 0 }, () => { draw(); }); near.fine = { n: 0.0004 }; draw(); P.key = P.face = '?'; P.seen = R.d; P.walking = false; P.still = performance.now(); show('', 0); face(-1); fill(''); lit(true);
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
  const s0 = stay(), old = R.at, stood = R.d - mid(old); stops(); const i = R.L.findIndex((s) => s.g === g), at = s0.g ? R.L.findIndex((s) => s.g === s0.g) : i; R.slip += old - at; R.wait = i; R.at = at; paintGoals(); const here = at === i, o = here ? stood + mid(at) - foot(at) : 0; if (o && !reduced()) me.set({ o });
  const down = (R.down = () => { R.down = null; if (R.wait !== i || !R.on) return; R.wait = null; put(i, g.pic); $(`.g-c[data-i="${i}"]`, el.minis)?.animate?.([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: reduced() ? 0 : 380, easing: EASE.out }); setTimeout(() => { if (R.on && !R.talk && R.at === i) { wave(); bubble(`<p>${w().starts}</p>`, false, 5200); } }, 300); });
  if (!here) return walkTo(i).then(down); if (reduced()) return down(); going = i; tween(1100, (q) => { me.set({ o: o * (1 - ease(q)) }); if (q === 1) R.down?.(); }, true);
}

const live = () => { if (!R.on) { R.on = true; P.t = performance.now(); requestAnimationFrame(life); } };
let entry = 0;
export async function enterGoals({ at, talk, money: open, go: on } = {}) {
  const id = ++entry, ready = loadGoals(), o = { fill: 'backwards' }; const paid = DONE.filter((g) => g.out && g.out < 3 && ++g.out === 3); paid.forEach((g) => { g.kept = false; }); if (paid.length) toast(w().paidT, 'landmark'); const glad = DONE.filter((g) => g.joy); glad.forEach((g) => { delete g.joy; }); stops(); R.slip = 0; R.wait = R.down = null; R.at = at === undefined ? (open ? Math.max(R.first, R.L.findIndex((s) => still(s) && !s.g.hold)) : R.first) : typeof at === 'number' ? clamp(at, 0, R.L.length - 1) : Math.max(0, R.L.findIndex((s) => s.g === at)); if (glad.includes(stay().g)) { stay().g.joy = true; stay().e = 1; } R.talk = false; E.trail.classList.remove('talking'); layer('goals'); paintGoals(); el.rise.style.visibility = 'hidden'; dock.show(); dock.mark('sav'); post({ type: 'screen', v: 'goals' });
  if (!reduced()) { anim(el.sheet, [{ transform: `translateY(${G.H - R.top + 40}px)` }, { transform: 'none' }], { duration: 820, delay: 60, easing: EASE.drawer, ...o }); arrive([el.head], { delay: 160, y: 8 }); arrive($$('.g-c', el.minis).slice(0, 14), { delay: 260, gap: 26, y: 12 }); arrive([...el.page.children], { delay: 360, gap: 60 }); }
  await ready; if (id !== entry || S.screen !== 'goals') return; el.rise.style.visibility = ''; live(); const then = () => { if (id !== entry || S.screen !== 'goals') return; if (talk) openTalk({ about: talk === 'near' ? R.at : R.L.length - 1 }); else if (open && !stay().free) act.money(); else if (on && stay().g?.hold) act.go(); }; if (reduced()) return then();
  anim(el.rise, [{ transform: `translateY(${(G.H - R.gl + 190 * R.k).toFixed(0)}px)` }, { transform: 'none' }], { duration: 820, easing: EASE.drawer, ...o }); $$('.r-tag', el.tags).forEach((x) => { const n = Math.abs(+x.dataset.i - R.at); if (n < 2) anim(x, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 340, delay: (talk ? 500 : 1500) + n * 120, easing: 'cubic-bezier(.3,1.5,.5,1)', ...o }); });
  if (talk) return setTimeout(then, 760); const from = foot(R.at) - (mid(R.at) - R.aim) + 60; me.set({ o: -from }); P.seen = R.d; going = R.at; const ms = clamp(500 + from * 4.6, 1100, 1900);          // the person walks in up to where the gold ends
  tween(ms, (q) => { const k = q < 0.75 ? q : q - (q - 0.75) ** 2 / 0.5; me.set({ o: -from * (1 - k / 0.875) }); if (q === 1) setTimeout(() => { if (!R.talk && R.on) { wave(); then(); } }, 230); }, true);
}
export function quitGoals() {                                                    // completed ones move behind the start for the next time
  R.on = R.talk = false; entry++; tw++; mw++; clearTimeout(R.sharp); hush(); R.L.filter((s) => s.g && !s.done && full(s.g)).forEach(ended); GOALS.concat(DONE).forEach((g) => { delete g.at; delete g.v; delete g.joy; }); dock.away(false); unlayer('goals', () => { el = {}; });
}

// ── hands ──
export function touchGoals() {
  let d = null, moved = false, hold = 0, sum = 0, pause = 0, held = false; const way = () => -R.sd / (STEP * R.k), road = (e) => e.target.closest?.('.r-rise,.r-bub') && !R.talk && !E.app.classList.contains('boxed');
  E.trail.addEventListener('pointerdown', (e) => { moved = false; if (e.button || !e.isPrimary || !road(e)) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false }; });
  addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; const now = e.timeStamp; if (!d.on) { const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y); if (dx < 7 && dy < 7) return; if (dy > dx * 1.4) { d = null; return; } R.down?.(); R.down?.(); tw++; mw++; me.set({ o: 0 }); cam.set({ c: cam.p.c }); hush(); going = null; Object.assign(d, { on: true, x: d.x + 7 * Math.sign(e.clientX - d.x), from: cam.p.c, lc: cam.p.c, lt: now, v: 0 }); R.drag = true; try { E.trail.setPointerCapture(e.pointerId); } catch {} }
    const n = R.L.length - 1, C = d.from + way() * (e.clientX - d.x), c = clamp(C, 0, n) + (C - clamp(C, 0, n)) * 0.24; cam.set({ c }); if (now > d.lt + 8) { d.v = d.v * 0.4 + (((c - d.lc) / (now - d.lt)) * 1000) * 0.6; d.lc = c; d.lt = now; } change(clamp(Math.round(c), 0, n));
  });
  // one swipe is one goal, only a hard throw goes further; and it is never faster than it can stop there
  const up = (e) => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; if (!q.on) return; R.drag = false; moved = true; clearTimeout(hold); hold = setTimeout(() => { moved = false; }, 60); const v = e.timeStamp - q.lt > 90 ? 0 : q.v, c = cam.p.c, from = Math.round(q.from), r = Math.round(c), far = Math.abs(v) > 8 ? Math.round(c + v * 0.2) : clamp(Math.round(c + v * 0.32), Math.min(r, from - 1), Math.max(r, from + 1)), by = c - from, on = far === from && Math.abs(by) > 0.2 && by * (c - q.from) > 0 && by * v >= 0 ? Math.sign(by) : 0, to = clamp(far + on, Math.max(0, from - 3), Math.min(R.L.length - 1, from + 3)); going = to; change(to); const go = to - c, v0 = v * go > 0 ? Math.sign(v) * Math.min(Math.abs(v), 7.3 * Math.abs(go)) : v; if (reduced()) cam.set({ c: to }); else cam.to({ c: to }, { dur: 0.85, v: { c: v0 } }); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  E.trail.addEventListener('click', (e) => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);
  E.trail.addEventListener('click', (e) => {
    if (R.talk) return; const b = e.target.closest('[data-w]'), p = e.target.closest('.g-gr [data-p]'); if (e.detail && (b || p)?.closest('.g-page') && performance.now() - P.fresh < 320) return; if (b) { act[b.dataset.w]?.(b); return; } if (p) { const g = stay().g; if (g.pic !== p.dataset.p) { g.pic = p.dataset.p; $$('.g-gr button', el.page).forEach((x) => x.setAttribute('aria-pressed', x === p)); put(R.at, g.pic); refresh(); } return; }
    const c = e.target.closest('.g-c,.r-th'); if (c) { const i = +c.dataset.i; if (i !== R.at) walkTo(i); else if (R.L[i].free) openTalk({ about: i }); else hop(i); return; } if (e.target.closest('.r-tag.add')) act.new();
  });
  E.trail.addEventListener('wheel', (e) => { if (!road(e) || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); clearTimeout(pause); pause = setTimeout(() => { sum = 0; held = false; }, 160); if (held) return; sum += e.deltaX; if (Math.abs(sum) > 36) { held = true; step(R.sd * Math.sign(sum)); } }, { passive: false });
  addEventListener('keydown', (e) => { if (S.screen !== 'goals' || R.talk || dock.k || !/^Arrow(Left|Right)$/.test(e.key) || e.target.closest?.('input,.g-st')) return; e.preventDefault(); step(R.sd * (e.key === 'ArrowRight' ? 1 : -1)); });
}
export function resizeGoals() { const q = R.talk && el.talk; R.down?.(); R.down?.(); paintGoals(); if (q) again(q); }                       // turned or resized: everything in its new place, also in the middle of a talk
