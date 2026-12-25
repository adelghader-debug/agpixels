// The road. One person shows how far you are, and every goal stands as far up the road as what it still needs: at 95 percent it is right beside the person.
// Three goals to a stretch. With more goals the road goes on: a swipe or an arrow moves the land and the person walks along. Goals that are completed lie behind, on the stretch before the first one.
import { S, G, E, t, rtl, say } from './app.js';
import { GOALS, DONE, saved, onDay } from './copy.js';
import { name } from './goals.js';
import { ROAD, BOX, VIEW, WAY, END } from './road.js';
import { BOX as SIDE } from './way.js';
import { $, $$, icon, money, fmt, clamp, Body, EASE, anim, reduced, soft } from './core.js';
const PER = 3, STEP = 4, FIRST = -60, [VX, VY, VW, VH] = VIEW, pc = (v, all) => ((v / all) * 100).toFixed(3) + '%';
const place = ([x, y, w, h], b = VIEW) => `left:${pc(x - b[0], b[2])};top:${pc(y - b[1], b[3])};width:${pc(w, b[2])};height:${pc(h, b[3])}`;
let ALL, LAST, BEFORE, ORDER;                                                      // the goals as they are now: they change on the goals page
function tally() { ALL = [...GOALS, ...DONE]; LAST = Math.max(0, Math.ceil(GOALS.length / PER) - 1); BEFORE = -Math.ceil(DONE.length / PER); ORDER = [...Array.from({ length: LAST + 1 }, (_, i) => i), ...Array.from({ length: -BEFORE }, (_, i) => -1 - i)]; } tally();
const src = (n, wait, dir = 'land') => `${wait && !E.all ? 'data-' : ''}src="img/${dir}/${n}.webp"`;                 // the pictures of the later stretches come after the first screen stands
const img = (n, c = '', wait = 0, from = VIEW) => `<img class="${c}" ${src(n, wait)} alt="" draggable="false" decoding="sync" style="${place(BOX[n], from)}">`;
const around = (...n) => { const b = n.map((k) => BOX[k]), x = Math.min(...b.map((q) => q[0])), y = Math.min(...b.map((q) => q[1])), r = Math.max(...b.map((q) => q[0] + q[2])), d = Math.max(...b.map((q) => q[1] + q[3])); return [x - 4, y - 4, r - x + 8, d - y + 8]; };
export const share = (g) => (g.now >= g.of ? 100 : clamp(Math.round((g.now / g.of) * 100), g.now > 0 ? 1 : 0, 99));          // the first riyal counts already
// the stretches: 0 is where you are, then come the next goals; what is completed counts backwards from -1. Neighbours show the same land, mirrored.
const flip = (i) => Math.abs(i) % 2;
const side = () => (rtl() ? -1 : 1), of = (i) => { const n = i < 0 ? GOALS.length + (-1 - i) * PER : i * PER; return ALL.slice(n, i < 0 ? n + PER : Math.min(n + PER, GOALS.length)).map((g, k) => [g, n + k]); };
// where the road of a stretch is after so many steps: x, y, half its width, and its direction
export function road(s, i = 0) { const f = clamp((s - FIRST) / STEP, 0, ROAD.length - 1.001), n = Math.floor(f), k = f - n, a = ROAD[n], b = ROAD[n + 1], m = (j) => a[j] + (b[j] - a[j]) * k, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, z = flip(i); return { x: z ? 2 * VX + VW - m(0) : m(0), y: m(1), w: m(2), dx: ((z ? -1 : 1) * (b[0] - a[0])) / l, dy: (b[1] - a[1]) / l }; }

// what stands for a goal, and where its label points; side: the label stands beside it, name: it always says what it is
const top = (n, x = BOX[n][0] + BOX[n][2] / 2) => [x, BOX[n][1]], THINGS = {
  trip: { parts: ['case', 'plane'], sh: 'sh-trip', tag: top('case') }, car: { parts: ['car'], sh: 'sh-car', tag: top('car') }, home: { parts: ['home'], sh: 'sh-home', tag: [BOX.home[0] + BOX.home[2] - 2, 323], side: 1 },
  gift: { parts: ['gift'], sh: 'sh-gift', tag: top('gift') }, cap: { parts: ['cap'], sh: 'sh-cap', tag: top('cap') }, umrah: { parts: ['umrah'], sh: 'sh-umrah', tag: [BOX.umrah[0] + BOX.umrah[2] - 1, 324], side: 1 },
  fund: { parts: ['fund'], sh: 'sh-fund', tag: top('fund') }, camp: { parts: ['camp'], sh: 'sh-camp', tag: top('camp', BOX.camp[0] + 40) },
  bike: { parts: ['bike'], sh: 'sh-bike', tag: top('bike'), name: 1 }, sofa: { parts: ['sofa'], sh: 'sh-sofa', tag: top('sofa'), name: 1 },
};
const PLUS = [197, 356];                                                           // the free place at the end of the last stretch
// Eight goals and the two completed ones were drawn for their own place. A goal that has changed since then, or is new, takes the picture of the goals page, as large as its distance asks for.
const OWN = { trip: [0, 0.95], car: [0, 0.4], home: [0, 0.08], gift: [1, 0.9], cap: [1, 0.41], umrah: [1, 0.1], fund: [0, 0.78], camp: [0, 0.42], bike: [1], sofa: [1] }, PAIR = { trip: [['case'], ['plane', 16, -74]] };
const grown = ([x, y, w, h], m = 4) => [x - m, y - m, w + 2 * m, h + 2 * m], over = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])); let ART = [];
const drawn = (p) => { const o = THINGS[p]; return { ...o, parts: o.parts.map((n) => [n, BOX[n]]), sh: [o.sh, BOX[o.sh]], box: around(...o.parts) }; };
const lift = (y, k) => { const u = G.W / VW, want = y + SIDE.case[1] * k - 57 / u - SIDE.plane[3] * k; return Math.min(-74, (Math.max(want, VY + G.clear / u + 2) - y) / k - SIDE.plane[1]); };          // the plane flies high enough for the label above the suitcase, but stays below the boxes
function stood(p, far, i, taken) {                                                   // far: 0 right beside the person, 1 at the end of the road. It stands on the side that is free.
  const s = WAY + clamp(far, 0.05, 1) * (END - WAY), r = road(s, i), end = s > 470, k = r.w * (0.0262 + 0.0085 * clamp((s - 135) / 365, 0, 1)), all = PAIR[p] || [[p]], f = SIDE[p in SIDE ? p : all[0][0]], out = Math.sign(r.x - VX - VW / 2) * (end ? -1 : 1);
  return [1, -1].map((h) => {
    const want = h > 0 ? r.x + r.w * 1.08 + 3 - f[0] * k : r.x - r.w * 1.08 - 3 - (f[0] + f[2]) * k, x = clamp(want, 7 - f[0] * k, VW - 7 - (f[0] + f[2]) * k), y = r.y + r.w * (end ? -0.5 : 0.3), at = ([a, b, w, z], dx = 0, dy = 0) => [x + (a + dx) * k, y + (b + dy) * k, w * k, z * k], parts = all.map(([n, dx, dy]) => [n, at(SIDE[n], dx, n === 'plane' && !end ? lift(y, k) : dy), 'way']), b = parts.map((q) => q[1]);
    const l = Math.min(...b.map((q) => q[0])), o = Math.min(...b.map((q) => q[1])), box = [l - 4, o - 4, Math.max(...b.map((q) => q[0] + q[2])) - l + 8, Math.max(...b.map((q) => q[1] + q[3])) - o + 8], sh = at(SIDE[all[0][0] + '-s']);
    return { parts, sh: [all[0][0] + '-s', sh, 'way', end ? clamp((y - 3 - sh[1]) / sh[3], 0, 1) : 0], box, tag: end ? [b[0][0] + b[0][2] - 1, b[0][1] + b[0][3] * 0.36] : [b[0][0] + b[0][2] / 2, b[0][1]], side: end ? 1 : 0, bad: b.reduce((a, c) => a + taken.reduce((s, q) => s + over(grown(c), q), 0), 0) + Math.abs(x - want) * 14 + (h === out ? 0 : 40) };
  }).sort((a, b) => a.bad - b.bad)[0];
}
// where two would cover each other the later one steps aside, no further than it has to
const ASIDE = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((d) => (d ? [-d, d] : [0])).map((d) => d * 0.06), spread = (p, far, i, taken) => ASIDE.map((d) => { const f = clamp(far + d, 0.05, 1), a = stood(p, f, i, taken); a.bad += Math.abs(f - far) * 600; return a; }).sort((a, b) => a.bad - b.bad)[0];
const LAID = [0.06, 0.59, 1], MADE = { bike: 0, sofa: 1 };                         // completed: the latest one is the nearest. The two that were drawn for a place there keep it only in that order
function places() {
  ART = []; for (const i of ORDER) {
    const z = flip(i), m = BOX[S.who], things = [], late = [], all = () => [[z ? 2 * VX + VW - m[0] - m[2] : m[0], m[1], m[2], m[3]], ...(i ? [] : [[112, 313, 73, 46]]), ...things], put = (k, a) => { ART[k] = a; things.push(...a.parts.map((q) => grown(q[1]))); };
    of(i).forEach(([g, k], n) => { const [on, p] = OWN[g.pic], a = on === z && (i < 0 ? MADE[g.pic] === n : p !== undefined && Math.abs(g.now / g.of - p) < 0.035) && drawn(g.pic); if (a && !things.some((b) => over(a.box, b) > 60)) put(k, a); else late.push([g, k, n]); });
    for (const [g, k, n] of late) put(k, { ...spread(g.pic, i < 0 ? LAID[n] : 1 - g.now / g.of, i, all()), name: i < 0 });
  }
}
// A label stands above its thing (A), to the right of it (R) or to the left (L), where it covers no picture and no other label. Its first place is the one it was drawn for.
const seat = (o, w, h, way, m = 0) => {
  const u = G.W / VW, X = (x) => (x - VX) * u, Y = (y) => (y - VY) * u, b = o.parts[0][1], own = !o.side === (way === 'A'), top = own && way === 'A' ? o.tag : [b[0] + b[2] / 2, Math.min(...o.parts.map((q) => q[1][1]))], ax = way === 'A' ? X(top[0]) : way === 'L' ? X(b[0]) : X(own ? o.tag[0] : b[0] + b[2]), ay = Y(way === 'A' ? top[1] : o.side ? o.tag[1] : b[1] + b[3] / 2);
  const x = way === 'A' ? clamp(ax - w / 2 + m * (w / 2 - 9), 12, G.W - 8 - w) : way === 'R' ? Math.min(ax + 7, G.W - 8 - w) : Math.max(8, ax - 7 - w); return { x, y: Math.max(G.clear, way === 'A' ? ay - 9 - h : ay - h / 2 + m * h * 0.8), w, h, at: ax - x, way };
};
const solid = (i) => { const u = G.W / VW, m = BOX[S.who], z = flip(i); return [...of(i).flatMap(([, k]) => ART[k].parts.map((q) => q[1])), [z ? 2 * VX + VW - m[0] - m[2] : m[0], m[1], m[2], m[3]]].map(([x, y, w, h]) => [(x + w * 0.08 - VX) * u, (y + h * 0.08 - VY) * u, w * 0.84 * u, h * 0.84 * u]); };          // what is drawn on a stretch, without its empty edges
const hides = (v, all) => all.reduce((a, q) => a + over([v.x, v.y, v.w, v.h], q), 0), hit = (a, b, m = 0) => a.x < b.x + b.w + m && b.x < a.x + a.w + m && a.y < b.y + b.h + m && b.y < a.y + a.h + m, FEW = 40;
// want: 2 name and amounts, 1 with the name, 0 the percentage alone. Before a label covers something it moves, then it gets shorter; only when two would lie on each other the later one goes
function settled(o, want, size, all, done, m) {
  let best = null; for (const on of want === 1 ? [1, 0] : [want]) { const [w, h] = size(on); for (const by of [0, 1, -1]) for (const way of o.side ? ['R', 'L', 'A'] : ['A', 'R', 'L']) { const v = seat(o, w, h, way, by), c = done.some((q) => hit(q, v, m)) ? 1e6 : hides(v, all); if (!best || c < best.c - FEW) best = { on, v, c }; if (c <= FEW) return best; } } return best;
}
// the goal the person stands beside on a stretch: the one with the highest share
const closest = (i) => of(i).slice().sort((a, b) => b[0].now / b[0].of - a[0].now / a[0].of)[0];
const piece = ([n, b, dir, cut], c, wait, from = VIEW) => `<img class="${c}" ${src(n, wait, dir)} alt="" draggable="false" decoding="sync" style="${place(b, from)}${cut ? `;clip-path:inset(${(cut * 100).toFixed(1)}% 0 0)` : ''}">`;
const pages = (f, more = 0) => ORDER.concat(more ? [BEFORE - 1, LAST + 1] : []).map((i) => `<div class="pg" data-p="${i}" style="left:${side() * i * 100}%">${f(i, flip(i))}</div>`).join('');
const thing = ([g, k], i) => { const a = ART[k]; return `<button class="thing ${g.pic}" data-g="${k}" style="${place(a.box)}">${a.parts.map((p) => (p[0] === 'plane' ? `<span class="fly">${piece(p, 'plane', i, a.box)}</span>` : piece(p, p[0], i, a.box))).join('')}</button>`; };
const figure = () => `${img('sh-' + S.who, 'mes')}<span class="fig" style="${place(BOX[S.who + '-walk'])}"><img class="go" ${src(S.who + '-go')} alt="" draggable="false" decoding="sync"><img class="wk" ${src(S.who + '-side', 1)} alt="" draggable="false" decoding="sync"></span>${img(S.who, 'mep')}<button class="tome" data-act="talk" aria-label="${t().way.talk}" style="${place(BOX[S.who])}"></button>`;
const landHtml = () => `<div class="ground" id="ground"><div class="strip" id="strip"><div>${pages((i, z) => img(z ? 'landb' : 'land', '', i) + (i >= BEFORE && i <= LAST ? img(z ? 'goldb' : 'gold', 'gold', i) : ''), 1)}</div><div>${pages((i) => of(i).map(([, k]) => piece(ART[k].sh, 'gs gs' + k, i)).join('') + `<svg class="dots" viewBox="${VIEW.join(' ')}" aria-hidden="true">${of(i).map(([, k]) => `<g data-d="${k}">${dots(k, i)}</g>`).join('')}</svg>${i ? '' : [1, 2, 3, 4, 5].map((n) => img('tree' + n, 'tree')).join('')}`)}</div><div class="things">${pages((i) => of(i).map((x) => thing(x, i)).join(''))}</div></div><div class="me" id="me">${figure()}</div></div><div class="tags" aria-hidden="true"><div class="strip" id="names">${pages((i) => of(i).map(([, k]) => `<div class="tag${ART[k].side ? ' sd' : ''}" data-g="${k}"><div class="clip"><div class="in"></div></div></div>`).join('') + (i === LAST && room() ? `<button class="tag add" id="plus" data-act="newgoal" tabindex="-1">${icon('plus')}</button>` : ''))}</div><div class="gauge"><div class="in"></div></div></div>`;
const room = () => (!GOALS.length || GOALS.length % PER > 0) && !of(LAST).some(([, k]) => over(ART[k].box, [PLUS[0] - 17, PLUS[1] - 40, 34, 40]) > 0);   // the free place is only there while nothing stands on it
// the place on the road beside the foot of a thing
const beside = (b, i) => { let z = WAY, far = 1e9; for (let s = WAY; s <= END; s += 2) { const p = road(s, i), d = Math.hypot(b[0] + b[2] / 2 - p.x, b[1] + b[3] - 3 - p.y); if (d < far) { far = d; z = s; } } return z; };
// what is left, as dots along the road; the last ones turn aside to the goal
function dots(k, i) { const g = ALL[k]; if (g.on) return ''; const b = ART[k].parts[0][1], z = beside(b, i), hand = Math.sign(b[0] + b[2] / 2 - road(z, i).x); let s = WAY + 15, o = ''; for (; s < z - 1; ) { const p = road(s, i), r = p.w * 0.15, a = clamp(1 - (z - s) / 40, 0, 1), x = p.x + hand * p.w * 0.6 * a * a * (3 - 2 * a); o += `<ellipse cx="${x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 0.56).toFixed(2)}"/>`; s += p.w * 0.60 + 1.6; } return o; }

// ── the person ──
export const goalOf = (k) => ALL[k];
export const nearby = () => (S.page < 0 ? undefined : closest(S.page)?.[0]);              // the goal it stands closest to, in the stretch that is in view
const HOME = road(WAY), CLIMB = 1900, TURN = 72; let pan, ride = 0, climbing = false, posed = '', last = 0, ahead = true;
function pose(kind, n = 0) { if (posed === kind + n) return; posed = kind + n; const m = $('#me'); m.dataset.pose = kind; if (kind) $(kind === 'go' ? '.go' : '.wk', m).style.transform = `translate3d(${((-n * 100) / (kind === 'go' ? 12 : 18)).toFixed(4)}%,0,0)`; }
function stand(x, y, w) { const u = G.W / VW; $('#me').style.transform = `translate3d(${((x - HOME.x) * u).toFixed(2)}px,${((y - HOME.y) * u).toFixed(2)}px,0) scale(${(w / HOME.w).toFixed(4)})`; }
// the road is gold as far as step s
function fill(i, s) {
  const el = $(`.pg[data-p="${i}"] .gold`, E.land); if (i < 0) { el.style.clipPath = 'none'; return; }                 // completed: gold to the end
  const B = BOX[flip(i) ? 'goldb' : 'gold'], l = [], r = []; for (let a = FIRST; ; a += 8) { const e = a >= s, c = road(e ? s : a, i), o = c.w * 1.7; l.push([c.x + c.dy * o, c.y - c.dx * o]); r.push([c.x - c.dy * o, c.y + c.dx * o]); if (e) { for (let q = 1; q < 12; q++) { const w = Math.PI * (q / 12), a = Math.cos(w) * c.w * 1.25, f = Math.sin(w) * c.w * 0.62; l.push([c.x + c.dy * a + c.dx * f, c.y - c.dx * a + c.dy * f]); } break; } }
  el.style.clipPath = `polygon(${[...l, ...r.reverse()].map(([x, y]) => `${pc(x - B[0], B[2])} ${pc(y - B[1], B[3])}`).join(',')})`;
}
// opening: up the road at a steady pace, smaller with every step, then a turn towards you
const FAR = ROAD.reduce((a, p, i) => { a.push(i ? a[i - 1] + (2 * STEP) / (p[2] + ROAD[i - 1][2]) : 0); return a; }, []), stepAt = (u) => { let i = 1; while (i < FAR.length - 1 && FAR[i] < u) i++; return FIRST + (i - 1 + (u - FAR[i - 1]) / (FAR[i] - FAR[i - 1])) * STEP; };
function climb(wait) {
  const id = ++ride, t0 = performance.now() + wait, way = WAY, f0 = (way - FIRST) / STEP, i = Math.floor(f0), end = FAR[i] + (FAR[i + 1] - FAR[i]) * (f0 - i); climbing = true; pose('go', 0);
  const go = (s) => { const p = road(s); stand(p.x, p.y, p.w); fill(0, s); };
  const f = (n) => { if (id !== ride) return; const k = (n - t0) / CLIMB; if (k < 1) { const e = (k < 0.8 ? Math.max(0, k) : k - (k - 0.8) ** 2 / 0.4) / 0.9; go(stepAt(end * e)); pose('go', Math.floor(e * 4 * 8) % 8); } else { const j = Math.floor((n - t0 - CLIMB) / TURN); go(way); if (j > 3) { climbing = false; pose(''); setTimeout(() => tour(id), 480); return; } pose('go', 8 + j); } requestAnimationFrame(f); };
  go(FIRST); requestAnimationFrame(f);
}
const settle = () => { ride++; if (walk) mark('done'); if (!climbing) return; climbing = false; fill(0, WAY); stand(HOME.x, HOME.y, HOME.w); pose(''); };
// once after the opening the person hurries along the whole road and back, so you see at once that there are more goals. Any touch ends it.
const OUT = 850, REST = 300, BACK = 1250; let walk = '', late = 0; const mark = (v) => { walk = v; E.land.dataset.walk = v; linger(); };
function tour(id) {
  if (walk !== 'wait' || id !== ride) return; if (!LAST || S.page || S.pick >= 0 || document.hidden) return mark('done'); if (!E.all) { late = late || performance.now() + 4000; if (performance.now() > late) mark('done'); else setTimeout(() => tour(id), 120); return; }
  mark('on'); const t0 = performance.now(), there = Math.min(OUT * LAST, 2600), all = there + REST + BACK, soft = (k) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);
  const R = 0.16, V = 1 / (1 - R), run = (k) => (k < R ? (V * k * k) / (2 * R) : k > 1 - R ? 1 - (V * (1 - k) ** 2) / (2 * R) : V * (k - R / 2));          // sets off and stops softly, one even pace in between
  const go = (k) => { const x = run(k) * LAST, n = Math.min(LAST - 1, Math.floor(x)), f = x - n; return n + 0.5 * f + 0.5 * f * f * (3 - 2 * f); };        // a little slower where a stretch stands in full view
  const f = (n) => { if (id !== ride) return; const m = n - t0; if (m >= all) { mark('done'); pan.set({ x: 0 }); return; } pan.set({ x: m < there ? go(Math.max(0, m / there)) : m < there + REST ? LAST : LAST * (1 - soft((m - there - REST) / BACK)) }); requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function halt() { if (walk === 'wait') mark('done'); if (walk !== 'on') return; const to = Math.round(pan.p.x); settle(); S.page = to; pager(); pan.to({ x: to }, { dur: 0.45 }); }       // the land comes to rest on the stretch that is in view
// then it goes round by itself: after a quiet while the person walks on to the next goals, and from the last ones back to the start. Every touch begins the wait again.
// It waits as long as a goal is open, a box is open, the page is scrolled down or the keyboard is on the road.
const QUIET = 15000; let idle = 0;
const free = (demo) => S.screen === 'home' && LAST > 0 && walk === 'done' && S.pick < 0 && (demo || !S.demo) && !reduced() && !document.hidden && E.scroll.scrollTop < 8 && !E.app.classList.contains('boxed') && !$('.land :focus-visible,.turn :focus-visible', E.app);
const rest = () => clearTimeout(idle); export const landStop = () => { settle(); rest(); };                    // another page opens
export function linger(ms = QUIET, demo = false) { rest(); if (free(demo)) idle = setTimeout(onward, ms); }
export function onward() { const to = S.page < LAST ? S.page + 1 : 0; turn(to, { tap: true, ms: 1000 + 600 * Math.abs(to - S.page) }); }
// between two stretches the person walks from one standing place to the next, exactly as far as the land has moved
const spotOf = (i) => { const p = road(WAY, i); return { ...p, x: p.x + side() * i * VW }; };
function stroll(x) {
  const n = clamp(Math.floor(x), BEFORE, Math.max(BEFORE, LAST - 1)), f = clamp(x - n, 0, 1), a = spotOf(n), b = spotOf(n + 1), m = (k) => a[k] + (b[k] - a[k]) * f; if (Math.abs(x - last) > 0.0012) { ahead = x > last; last = x; }
  stand(m('x') - side() * x * VW, m('y'), m('w')); const e = walk === 'on' ? Math.min(x, LAST - x) : Math.min(f, 1 - f), right = side() > 0 === ahead, steps = Math.abs(b.x - a.x) > 400 && (ahead || walk !== 'on') ? 4 : 3;
  if (e < 0.012) pose(''); else pose('wk', (right ? 0 : 9) + (e < 0.05 ? 8 : Math.floor((ahead ? f : 1 - f) * steps * 8) % 8));
}

// ── labels ──
let tags = [], spot = [];
const words = (g, on) => `<b>${g.on ? `<i class="tick">${icon('check')}</i>` : g.plus ? '+' + fmt(g.plus, g.plus % 1 ? 2 : 0) : (g.hold ? icon('pause') : '') + share(g) + '%'}</b>${on ? `<span class="nm">${name(g)}</span>` : ''}${on > 1 ? `<span class="am2">${g.on ? onDay(g, S.lang) : `${money(g.now, 0)} ${t().of} <bdi>${g.of.toLocaleString('en-US')}</bdi>`}</span><span class="to">${icon('chevron-right', 'flip')}</span>` : ''}`;
const label = (k) => $(`.tag[data-g="${k}"]`, E.land), HIGH = [26, 30, 48], gauge = (k, on) => { const w = words(ALL[k], on), T = (tags[k].wide ||= {}); if (!T[on + w]) { const q = $('.gauge', E.land), n = q.firstElementChild; q.classList.toggle('two', on > 1); n.innerHTML = w; T[on + w] = n.offsetWidth; } return [T[on + w], HIGH[on]]; };
// the picture under the finger is meant: the place of the plane and its suitcase also covers what stands between the two
export const meant = (b, x, y) => (b.classList.contains('tag') ? b : $$('.things .pg:not([inert]) img', E.land).filter((e) => { const r = e.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }).pop()?.closest('.thing') || b);
// one label: 0 the percentage alone, 1 with the name, 2 with the name and the amounts. v: its place
function write(k, on, v, now, anew) {
  const el = label(k), g = ALL[k], inn = $('.in', el), was = el.dataset.on, { w, h } = v, old = spot[k]; spot[k] = v; if (was === String(on) && !now && !anew) { if (old && Math.hypot(old.x - v.x, old.y - v.y) > 0.5) tags[k].to(v, { dur: 0.38, bounce: 0.14 }); return; } el.dataset.on = on; el.style.transformOrigin = v.way === 'L' ? '100% 50%' : v.way === 'R' ? '0 50%' : 'var(--at) 100%'; el.classList.toggle('two', on > 1); const b0 = now ? null : $('b', inn)?.getBoundingClientRect(); inn.innerHTML = words(g, on); inn.style.width = w + 'px'; inn.style.height = h + 'px';
  el.glide = null; if (now) tags[k].set(v); else { const b = $('b', inn), r = b.getBoundingClientRect(); if (b0) el.glide = { b, dx: b0.left - r.left, dy: b0.top - r.top, w0: tags[k].p.w, w1: w }; tags[k].to(v, { dur: 0.38, bounce: 0.14 }); $$('.nm,.am2,.to', inn).forEach((x) => anim(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 190, delay: 140, fill: 'backwards' })); }   // the percentage never disappears, it glides to its new place as the label grows
}
function tagAll(now, anew) {                                                            // all labels, on every stretch. An open one has the right of way
  const i = S.pick; ORDER.forEach((p) => {
    const all = of(p).map(([, k]) => [k, ART[k]]), open = all.some(([k]) => k === i), first = open ? i : closest(p)?.[1], done = [], pics = solid(p); all.sort((a, b) => (b[0] === first) - (a[0] === first));
    for (const [k, o] of all) { const { on, v, c } = settled(o, open ? (k === i ? 2 : 0) : o.name || (k === first && G.W >= 350) ? 1 : 0, (on) => gauge(k, on), pics, done, open ? 5 : 3); write(k, on, v, now, anew?.(k)); label(k).classList.toggle('off', c >= 1e6); if (c < 1e6) done.push(v); }
    if (p === LAST) $('#plus')?.classList.toggle('off', done.some((q) => hit(q, spot.plus, 3)));
  });
}
export function pick(i, now) {                                                       // a goal was tapped: its label opens, the way that is left shows as dots, the thing itself gives a little hop
  if (!now) halt(); if (i >= 0 && i === S.pick) i = -1; S.pick = i; tagAll(now);
  $$('.thing', E.land).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.g === i));
  $$('.dots g', E.land).forEach((g) => { const on = +g.dataset.d === i, el = [...g.children]; g.getAnimations({ subtree: true }).forEach((a) => a.cancel()); g.style.opacity = on ? 1 : 0; if (on && !now) { const gap = Math.min(34, 560 / el.length); el.forEach((e, n) => anim(e, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 60 + n * gap, fill: 'backwards' })); } });
  if (i >= 0 && !now) hop(i); linger();
}
function hop(i) { if (reduced()) return; const b = $(`.thing[data-g="${i}"]`, E.land); $$('img:not(.plane)', b).forEach((x) => anim(x, [{ transform: 'none' }, { transform: 'translateY(-9%) scale(.985,1.02)', offset: 0.32, easing: 'cubic-bezier(.5,0,.7,.4)' }, { transform: 'scale(1.035,.965)', offset: 0.62, easing: 'ease-out' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'none' })); const p = $('.plane', b); if (p) anim(p, [{ transform: 'none' }, { transform: 'translate(-5%,-12%) rotate(4deg)', offset: 0.4 }, { transform: 'none' }], { duration: 900, easing: EASE.io, fill: 'none' }); }

// ── from one stretch to the next ──
function pager() {
  say(S.page);
  $$('.things .pg', E.land).forEach((el) => { el.inert = +el.dataset.p !== S.page; }); const p = S.page, n = $('#next'), b = $('#prev'), more = p < LAST, back = p > BEFORE, had = document.activeElement, arrow = icon('chevron-right', 'flip');
  if (more) n.innerHTML = `<span>${p < 0 ? t().current : t().rest(GOALS.length - (p + 1) * PER)}</span>${arrow}`;
  if (back) { const w = !p; b.innerHTML = arrow + (w ? `<span>${t().done(DONE.length)}</span>` : ''); b.classList.toggle('w', w); w ? b.removeAttribute('aria-label') : b.setAttribute('aria-label', t().nav.back); }           // where you are, the way back says how many goals are completed
  const by = !flip(p) !== rtl(); n.classList.toggle('by', by); b.classList.toggle('by', !by);                    // the button on the side where the person stands: on a short phone it is the arrow alone
  [[n, more], [b, back]].forEach(([el, on]) => { el.classList.toggle('off', !on); el.disabled = !on; }); if (had === n && n.disabled) b.focus({ preventScroll: true }); if (had === b && b.disabled) n.focus({ preventScroll: true });
}
export function turn(to, { v = 0, tap = false, ms = 1250 } = {}) {
  to = clamp(to, BEFORE, LAST); settle(); rest(); const go = () => { if (to !== S.page) { if (S.pick >= 0) pick(-1); S.page = to; pager(); } if (reduced()) pan.set({ x: to }); else if (!tap) { pan.to({ x: to }, { dur: 0.7, v: { x: v } }); linger(); } else { const id = ride, a = pan.p.x, t0 = performance.now(); const f = (n) => { if (id !== ride) return; const k = clamp((n - t0) / ms, 0, 1); pan.set({ x: a + (to - a) * k * k * (3 - 2 * k) }); if (k < 1) requestAnimationFrame(f); else linger(); }; requestAnimationFrame(f); } };
  return reduced() ? soft(go) : go();
}
export function landTouch() {
  const soon = () => setTimeout(() => linger(), 40); ['pointerdown', 'keydown'].forEach((k) => addEventListener(k, () => { halt(); soon(); }, true)); ['pointerup', 'click', 'wheel'].forEach((k) => addEventListener(k, soon, { capture: true, passive: true })); document.addEventListener('visibilitychange', () => linger());
  let d = null, moved = false, hold = 0, sum = 0, pause = 0, held = false; const way = () => -side(), on = (type, f, o) => [E.land, E.turn].forEach((el) => el.addEventListener(type, f, o));   // a finger to the left moves on, in Arabic to the right; it may also start on a button
  on('pointerdown', (e) => { if (e.button || !e.isPrimary) return; moved = false; d = { id: e.pointerId, el: e.currentTarget, x: e.clientX, y: e.clientY, on: false }; });
  addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; const now = performance.now();
    if (!d.on) { const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y); if (dx < 7 && dy < 7) return; if (dy > dx) { d = null; return; } settle(); pan.set({ x: pan.p.x }); Object.assign(d, { on: true, x: e.clientX, from: pan.p.x, lx: pan.p.x, lt: now, v: 0 }); try { d.el.setPointerCapture(e.pointerId); } catch {} }
    const X = d.from + (way() * (e.clientX - d.x)) / G.W, x = clamp(X, BEFORE, LAST) + (X - clamp(X, BEFORE, LAST)) * 0.24; pan.set({ x }); if (now > d.lt + 8) { d.v = d.v * 0.4 + (((x - d.lx) / (now - d.lt)) * 1000) * 0.6; d.lx = x; d.lt = now; }
  });
  const up = (e) => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; if (!q.on) return; moved = true; clearTimeout(hold); hold = setTimeout(() => { moved = false; }, 60); const v = performance.now() - q.lt > 90 ? 0 : q.v, goal = Math.round(pan.p.x + v * 0.35); turn(clamp(goal, S.page - 1, S.page + 1), { v }); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  on('click', (e) => { if (moved) { moved = false; e.stopPropagation(); e.preventDefault(); } }, true);                 // the end of a swipe is not a tap
  on('wheel', (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); clearTimeout(pause); pause = setTimeout(() => { sum = 0; held = false; }, 160); if (held) return; sum += e.deltaX; if (Math.abs(sum) > 36) { held = true; turn(S.page + side() * Math.sign(sum), { tap: true }); } }, { passive: false });
}

export function landPaint() {                                                        // everything in its place, no motion
  { const a = $('.tot', E.hc); G.clear = a.offsetTop + a.offsetHeight + 5 - G.land; }       // no label reaches the boxes above
  settle(); tally(); places(); E.land.classList.toggle('bare', !saved());                       // nothing saved yet: no gold on the road
  S.page = clamp(S.page, BEFORE, LAST); if (pan) pan.render = () => {}; posed = null; last = S.page; E.land.innerHTML = landHtml(); ORDER.forEach((i) => fill(i, WAY)); $('#me').style.transformOrigin = `${pc(HOME.x - VX, VW)} ${pc(HOME.y - VY, VH)}`;
  tags = ALL.map((_, k) => { const el = label(k); return new Body({ x: 0, y: 0, w: 40, h: 26, at: 0 }, (p) => { el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`; el.style.width = p.w.toFixed(2) + 'px'; el.style.height = p.h.toFixed(2) + 'px'; el.style.setProperty('--at', p.at.toFixed(1) + 'px'); const g = el.glide; if (g) { const q = g.w1 === g.w0 ? 1 : (p.w - g.w0) / (g.w1 - g.w0); g.b.style.transform = q === 1 ? '' : `translate(${(g.dx * (1 - q)).toFixed(2)}px,${(g.dy * (1 - q)).toFixed(2)}px)`; } }); });
  const u = G.W / VW, x = (PLUS[0] - VX) * u - 17, y = (PLUS[1] - VY) * u - 9 - 34; spot.plus = { x, y, w: 34, h: 34 }; if ($('#plus')) $('#plus').style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
  $$('.thing', E.land).forEach((b) => { const g = ALL[+b.dataset.g]; b.setAttribute('aria-label', g.on ? `${g[S.lang]}, ${onDay(g, S.lang)}` : `${g[S.lang]}, ${g.hold ? t().way.hold + ', ' : ''}${share(g)}%, ${g.now.toLocaleString('en-US')} ${t().of} ${g.of.toLocaleString('en-US')}`); });
  pan = new Body({ x: S.page }, (p) => { $('#strip').style.transform = $('#names').style.transform = `translate3d(${(-side() * p.x * G.W).toFixed(2)}px,0,0)`; stroll(p.x); }); pan.fine = { x: 0.0001 }; S.pick = -1; pick(-1, true); pager();
}
// savings were collected: for a moment every goal says what it has got, then how far it is now
let thanks = 0;
export function gained() {
  clearTimeout(thanks); const G2 = ALL.filter((g) => g.plus); if (!G2.length) return; of(S.page).forEach(([g, k], n) => g.plus && anim(label(k), [{ scale: '.8' }, { scale: '1' }], { duration: 420, delay: 60 + n * 90, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }));
  thanks = setTimeout(() => { if (S.screen !== 'home' || !G2.some((g) => g.plus)) return; G2.forEach((g) => { delete g.plus; }); tagAll(false, (k) => G2.includes(ALL[k])); }, 2000);
}
// the day begins: the land rises, the trees of the logo grow, the goals arrive, and the person walks to where you are
export function landEnter(down, dur, ease, wait) {                                               // everything stands in its place already. It rises together with the sheet, so its lower edge never shows
  S.page = 0; late = 0; if (reduced()) return mark('done'); mark('wait'); const up = (el, frames, o) => anim(el, frames, { fill: 'backwards', ...o, delay: (o.delay || 0) + wait }), first = of(0), sh = (k) => $('.gs' + k, E.land);
  anim($('#ground'), [{ transform: `translateY(${down.toFixed(1)}px)` }, { transform: 'translateY(0)' }], { fill: 'backwards', duration: dur, easing: ease });
  $$('.tree', E.land).forEach((el, i) => { const b = new Body({ y: 0.02, x: 0.7 }, (p) => { el.style.transform = `scale(${p.x.toFixed(4)},${p.y.toFixed(4)})`; }); b.fine = { x: 0.001, y: 0.001 }; b.to({ y: 1, x: 1 }, { dur: 0.52, bounce: 0.34, delay: 330 + wait + i * 75 }); });
  const pop = (el, from, o) => { const b = new Body({ ...from }, (p) => { el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) scale(${p.s.toFixed(4)})`; el.style.opacity = clamp(p.o, 0, 1).toFixed(3); }); b.fine = { s: 0.0008, o: 0.004 }; b.to({ x: 0, y: 0, s: 1, o: 1 }, { ...o, delay: o.delay + wait }); }, w = G.W;
  first.forEach(([g, k], n) => {                                                    // a car drives in, a plane flies in, everything else lands in its place
    const el = $(`.thing[data-g="${k}"]`, E.land), x = [...el.children].filter((c) => !c.classList.contains('fly')), far = ART[k].side; if (g.pic === 'car') { [x[0], sh(k)].forEach((c) => up(c, [{ transform: `translateX(${-w * 0.24}px)` }, { transform: 'none' }], { duration: 1050, delay: 420, easing: 'cubic-bezier(.16,.84,.3,1)' })); return; }
    pop(x[0], far ? { x: 0, y: 6, s: 0.55, o: 0 } : { x: 0, y: -w * 0.07, s: 0.8, o: 0 }, far ? { dur: 0.5, bounce: 0.3, delay: 700 } : { dur: 0.46, bounce: 0.34, delay: 820 - n * 60 }); up(sh(k), [{ opacity: 0 }, { opacity: 1 }], far ? { duration: 600, delay: 620 } : { duration: 320, delay: 900 - n * 60 });
    const fly = $('.fly', el); if (fly) up(fly, [{ transform: `translate(${w * 0.42}px,${w * 0.15}px) rotate(-10deg) scale(.86)` }, { transform: 'none' }], { duration: 1500, delay: 620, easing: 'cubic-bezier(.16,.72,.24,1)' });
  });
  climb(wait); of(0).forEach(([, k]) => up(label(k), [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 380, delay: [1950, 1400, 1250][k] || 1250, easing: 'cubic-bezier(.3,1.5,.5,1)' })); if (!LAST && $('#plus:not(.off)')) up($('#plus'), [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 380, delay: 1500, easing: 'cubic-bezier(.3,1.5,.5,1)' }); up(E.turn, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 2350 });
}
export function landScroll(p) { if (p > 0.03) halt(); linger(); const g = $('#ground'), l = $('.tags', E.land); if (g) { g.style.translate = l.style.translate = `0 ${(-p * 22).toFixed(2)}px`; l.style.opacity = clamp(1 - (p - 0.12) * 3.2, 0, 1); } }
