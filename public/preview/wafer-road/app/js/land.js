// The road. One marker shows how far you are. Every goal stands where the stretch that is left matches what it still needs.
import { S, G, E, t, rtl } from './app.js';
import { GOALS } from './copy.js';
import { ROAD, BOX, VIEW, WAY, STOPS } from './road.js';
import { $, $$, money, clamp, Body, EASE, anim, reduced } from './core.js';
const STEP = 4, FIRST = -60, [VX, VY, VW, VH] = VIEW, pc = (v, all) => ((v / all) * 100).toFixed(3) + '%';
const place = ([x, y, w, h]) => `left:${pc(x - VX, VW)};top:${pc(y - VY, VH)};width:${pc(w, VW)};height:${pc(h, VH)}`;
const img = (n, c = '', from = null) => { const [x, y, w, h] = BOX[n], b = from || VIEW; return `<img class="${c}" src="img/land/${n}.webp" alt="" draggable="false" decoding="sync" style="left:${pc(x - b[0], b[2])};top:${pc(y - b[1], b[3])};width:${pc(w, b[2])};height:${pc(h, b[3])}">`; };
const around = (...n) => { const b = n.map((k) => BOX[k]), x = Math.min(...b.map((q) => q[0])), y = Math.min(...b.map((q) => q[1])), r = Math.max(...b.map((q) => q[0] + q[2])), d = Math.max(...b.map((q) => q[1] + q[3])); return [x - 4, y - 4, r - x + 8, d - y + 8]; };
export const share = (g) => Math.round((g.now / g.of) * 100);
// where the road is after so many steps: x, y, half its width, and its direction
export function road(s) { const f = clamp((s - FIRST) / STEP, 0, ROAD.length - 1.001), i = Math.floor(f), k = f - i, a = ROAD[i], b = ROAD[i + 1], m = (j) => a[j] + (b[j] - a[j]) * k, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: m(0), y: m(1), w: m(2), dx: (b[0] - a[0]) / l, dy: (b[1] - a[1]) / l }; }

const THINGS = { trip: { parts: ['case', 'plane'], sh: 'sh-trip', tag: [326, 0], side: 0 }, car: { parts: ['car'], sh: 'sh-car', tag: [59, 0], side: 0 }, home: { parts: ['home'], sh: null, tag: [0, 323], side: 1 } };   // tag: where the label points, side 1: the label stands beside it
THINGS.trip.tag[1] = BOX.plane[1] + 1; THINGS.car.tag[1] = BOX.car[1]; THINGS.home.tag[0] = BOX.home[0] + BOX.home[2] - 2;
export const landHtml = () => `${img('far', 'far')}<div class="ground" id="ground">${img('land')}${img('gold', 'gold')}${img('sh-home', 'shh')}<svg class="dots" viewBox="${VIEW.join(' ')}" aria-hidden="true">${GOALS.map((g, i) => `<g data-d="${i}">${dots(i)}</g>`).join('')}</svg>${[1, 2, 3, 4, 5].map((n) => img('tree' + n, 'tree')).join('')}${GOALS.map((g, i) => { const o = THINGS[g.pic], b = around(...o.parts); return `${o.sh ? img(o.sh, 'gs gs' + i) : ''}<button class="thing ${g.pic}" data-g="${i}" style="${place(b)}">${o.parts.map((n) => (n === 'plane' ? `<span class="fly">${img(n, n, b)}</span>` : img(n, n, b))).join('')}</button>`; }).join('')}<div class="me" id="me">${img('sh-pin', 'mes')}${img('pin', 'mep')}</div></div><div class="tags" id="tags" aria-hidden="true">${GOALS.map((g, i) => `<div class="tag" data-g="${i}"><div class="clip"><div class="in"></div></div></div>`).join('')}</div>`;
function dots(i) { let s = WAY + 15, o = ''; for (; s < STOPS[i] - 1; ) { const p = road(s), r = p.w * 0.15; o += `<ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 0.56).toFixed(2)}"/>`; s += p.w * 0.60 + 1.6; } return o; }

let me, tags = [], spot = [], open = 0;
const FOOT = [BOX.pin[0] + BOX.pin[2] / 2, BOX.pin[1] + BOX.pin[3] - 3];
// the marker stands at step s; behind it the road is gold
function stand(s) {
  const p = road(s), q = road(WAY), k = p.w / q.w, u = G.W / VW; $('#me').style.transform = `translate3d(${((p.x - q.x) * u).toFixed(2)}px,${((p.y - q.y) * u).toFixed(2)}px,0) scale(${k.toFixed(4)})`;
  const B = BOX.gold, l = [], r = []; for (let a = FIRST; ; a += 8) { const e = a >= s, c = road(e ? s : a), o = c.w * 1.7; l.push([c.x + c.dy * o, c.y - c.dx * o]); r.push([c.x - c.dy * o, c.y + c.dx * o]); if (e) { for (let q = 1; q < 12; q++) { const w = Math.PI * (q / 12), a = Math.cos(w) * c.w * 1.25, f = Math.sin(w) * c.w * 0.62; l.push([c.x + c.dy * a + c.dx * f, c.y - c.dx * a + c.dy * f]); } break; } }
  $('.gold').style.clipPath = `polygon(${[...l, ...r.reverse()].map(([x, y]) => `${pc(x - B[0], B[2])} ${pc(y - B[1], B[3])}`).join(',')})`;
}
const words = (g, on) => `<b>${share(g)}%</b>${on ? `<span class="nm">${g[S.lang]}</span>` : ''}${on > 1 ? `<span class="am2">${money(g.now, 0)} ${t().of} <bdi>${g.of.toLocaleString('en-US')}</bdi></span>` : ''}`;
// one label: 0 the percentage alone, 1 with the name, 2 with the name and the amounts
function write(i, on, now) {
  const el = $$('.tag', E.land)[i], g = GOALS[i], o = THINGS[g.pic], inn = $('.in', el), was = el.dataset.on, u = G.W / VW; if (was === String(on) && !now) return; el.dataset.on = on; el.classList.toggle('two', on > 1); const b0 = now ? null : $('b', inn)?.getBoundingClientRect(); inn.innerHTML = words(g, on); inn.style.width = inn.style.height = ''; const w = inn.offsetWidth, h = on > 1 ? 48 : on ? 30 : 26; inn.style.width = w + 'px'; inn.style.height = h + 'px';
  const ax = (o.tag[0] - VX) * u, ay = (o.tag[1] - VY) * u, x = o.side ? Math.min(ax + 7, G.W - 8 - w) : clamp(ax - w / 2, 12, G.W - 12 - w), y = o.side ? ay - h / 2 : ay - 9 - h, v = { x, y, w, h, at: ax - x }; spot[i] = v;
  el.glide = null; if (now) tags[i].set(v); else { const b = $('b', inn), r = b.getBoundingClientRect(); if (b0) el.glide = { b, dx: b0.left - r.left, dy: b0.top - r.top, w0: tags[i].p.w, w1: w }; tags[i].to(v, { dur: 0.38, bounce: 0.14 }); $$('.nm,.am2', inn).forEach((x) => anim(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 190, delay: 140, fill: 'backwards' })); }   // the percentage never disappears, it glides to its new place as the label grows
}
export function pick(i, now) {                                                       // a goal was tapped: its label opens, the way that is left shows as dots, the thing itself gives a little hop
  const same = i >= 0 && i === S.pick; if (same) i = -1; S.pick = i; open = i < 0 ? 0 : i; GOALS.forEach((g, k) => write(k, k === open ? (i < 0 ? (G.W < 350 ? 0 : 1) : 2) : 0, now)); E.land.classList.toggle('picked', i >= 0);
  const a = spot[open], m = i < 0 ? 0 : 5; $$('.tag', E.land).forEach((el, k) => { const c = spot[k]; el.classList.toggle('off', k !== open && a.x < c.x + c.w + m && c.x < a.x + a.w + m && a.y < c.y + c.h + m && c.y < a.y + a.h + m); });   // the open label has the right of way: one that would touch it steps aside
  $$('.thing', E.land).forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $$('.dots g', E.land).forEach((g, k) => { const on = k === i, el = [...g.children]; g.getAnimations({ subtree: true }).forEach((a) => a.cancel()); g.style.opacity = on ? 1 : 0; if (on && !now) { const gap = Math.min(34, 560 / el.length); el.forEach((e, n) => anim(e, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 60 + n * gap, fill: 'backwards' })); } });
  if (i >= 0 && !now) hop(i);
}
function hop(i) { if (reduced()) return; const b = $$('.thing', E.land)[i]; $$('img:not(.plane)', b).forEach((x) => anim(x, [{ transform: 'none' }, { transform: 'translateY(-9%) scale(.985,1.02)', offset: 0.32, easing: 'cubic-bezier(.5,0,.7,.4)' }, { transform: 'scale(1.035,.965)', offset: 0.62, easing: 'ease-out' }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'none' })); const p = $('.plane', b); if (p) anim(p, [{ transform: 'none' }, { transform: 'translate(-5%,-12%) rotate(4deg)', offset: 0.4 }, { transform: 'none' }], { duration: 900, easing: EASE.io, fill: 'none' }); }

export function landPaint() {                                                        // everything in its place, no motion
  E.land.innerHTML = landHtml(); me = new Body({ s: WAY }, (p) => stand(p.s)); me.fine = { s: 0.1 };
  tags = $$('.tag', E.land).map((el) => new Body({ x: 0, y: 0, w: 40, h: 26, at: 0 }, (p) => { el.style.translate = `${p.x.toFixed(2)}px ${p.y.toFixed(2)}px`; el.style.width = p.w.toFixed(2) + 'px'; el.style.height = p.h.toFixed(2) + 'px'; el.style.setProperty('--at', p.at.toFixed(1) + 'px'); const g = el.glide; if (g) { const q = g.w1 === g.w0 ? 1 : (p.w - g.w0) / (g.w1 - g.w0); g.b.style.transform = q === 1 ? '' : `translate(${(g.dx * (1 - q)).toFixed(2)}px,${(g.dy * (1 - q)).toFixed(2)}px)`; } }));
  $$('.thing', E.land).forEach((b, i) => { const g = GOALS[i]; b.setAttribute('aria-label', `${g[S.lang]}, ${share(g)}%, ${g.now.toLocaleString('en-US')} ${t().of} ${g.of.toLocaleString('en-US')}`); }); S.pick = -1; pick(-1, true);
}
// the morning begins: hills rise, the trees of the logo grow, the goals arrive, and the marker walks to where you are
export function landEnter(down, dur) {                                               // it rises together with the sheet, so its lower edge never shows
  landPaint(); if (reduced()) return; const q = (s) => $(s, E.land), up = (el, frames, o) => anim(el, frames, { fill: 'backwards', ...o });
  [['.far', 0.975], ['.ground', 1]].forEach(([n, k]) => up(q(n), [{ transform: `translateY(${(down * k).toFixed(1)}px)` }, { transform: 'none' }], { duration: dur, easing: EASE.drawer })); up(q('.shh'), [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 620 });
  $$('.tree', E.land).forEach((el, i) => { const b = new Body({ y: 0.02, x: 0.7 }, (p) => { el.style.transform = `scale(${p.x.toFixed(4)},${p.y.toFixed(4)})`; }); b.fine = { x: 0.001, y: 0.001 }; b.to({ y: 1, x: 1 }, { dur: 0.52, bounce: 0.34, delay: 330 + i * 75 }); });
  const things = $$('.thing', E.land), pop = (el, i, from, o) => { const b = new Body({ ...from }, (p) => { el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) scale(${p.s.toFixed(4)})`; el.style.opacity = clamp(p.o, 0, 1).toFixed(3); }); b.fine = { s: 0.0008, o: 0.004 }; b.to({ x: 0, y: 0, s: 1, o: 1 }, o); };
  const of = (k) => GOALS.findIndex((g) => g.pic === k), home = things[of('home')], car = things[of('car')], trip = things[of('trip')];
  pop(home.firstElementChild, 0, { x: 0, y: 6, s: 0.55, o: 0 }, { dur: 0.5, bounce: 0.3, delay: 700 });
  const w = G.W, cs = $('.gs' + of('car'), E.land); [car.firstElementChild, cs].forEach((el) => up(el, [{ transform: `translateX(${-w * 0.24}px)` }, { transform: 'none' }], { duration: 1050, delay: 420, easing: 'cubic-bezier(.16,.84,.3,1)' })); 
  pop($('.case', trip), 0, { x: 0, y: -w * 0.07, s: 0.8, o: 0 }, { dur: 0.46, bounce: 0.34, delay: 820 }); up($('.gs' + of('trip'), E.land), [{ opacity: 0 }, { opacity: 1 }], { duration: 320, delay: 900 });
  up($('.fly', trip), [{ transform: `translate(${w * 0.42}px,${w * 0.15}px) rotate(-10deg) scale(.86)` }, { transform: 'none' }], { duration: 1500, delay: 620, easing: 'cubic-bezier(.16,.72,.24,1)' });
  me.set({ s: -34 }); me.to({ s: WAY }, { dur: 1.5, bounce: 0, delay: 360 });
  $$('.tag', E.land).forEach((el, i) => up(el, [{ opacity: 0, scale: '.7' }, { opacity: 1, scale: '1' }], { duration: 380, delay: [1500, 1150, 1050][i], easing: 'cubic-bezier(.3,1.5,.5,1)' }));
}
export function landScroll(p) { const f = $('.far', E.land), g = $('.ground', E.land), l = $('#tags'); if (f) { f.style.translate = `0 ${(-p * 9).toFixed(2)}px`; g.style.translate = l.style.translate = `0 ${(-p * 22).toFixed(2)}px`; l.style.opacity = clamp(1 - (p - 0.12) * 3.2, 0, 1); } }
