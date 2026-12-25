// The opening. It is the road of the goals page: the land rises, somebody is already walking there, and the gold follows them past a trip and a car to a house, while logo and name stand in the sky. Then the sign-in comes up and lifts the picture, and in front of the house they turn round and wave. After signing in they walk on, and Home opens.
import { S, G, E, t, rtl, dock, layer, unlayer, behind, post, enterHome, homeReady, layHome } from './app.js';
import { BOX, PER, FAR, CYCLE } from './way.js';
import { $, $$, icon, clamp, Body, Run, quiet, EASE, anim, arrive, reduced } from './core.js';
import { around, box, person, pic, roadY, things } from './goals.js';

const WAVES = [0, 1, 2, 3, 2, 4, 2, 3, 2, 4, 2, 1, 0], WAY = [['trip', 165], ['car', 495], ['home', 825]], FROM = 11, END = 651, SPEED = 250, BRAKE = 420, FOLLOW = 0.25, HILLS = 0.6, PIECE = 332, SMALL = 22 / 54;          // along the road, in points of a 393 wide phone: what they pass, where they come into view, where they stand at the end. How fast they walk and how soon they stop, how much of their way the picture goes with them when they leave, how small the hills far behind are, how long one piece of the gold is, how small the name gets in the corner
const BARS = [[6, 17, 8, 0.42], [12, 21, 12, 0.58], [18, 11, 16, 0.74], [24, 15, 20, 0.9], [30, 5, 24, 1]], U = 2.8, MW = 28 * U, MH = 30 * U, TINY = 0.41;          // the five bars of the logo: from the left, from the top, how long, how bright (the faint ones a little brighter than on white, or they would be lost on the green). How many points one of its own is, how wide and how high that makes it, how small it gets in the corner
let el = {}, L = {}, M = {}, cam, run = null, loop = 0; const loading = {}, kept = [], foot = (v) => post({ type: 'foot', v });          // foot: what the lower edge of the screen shows right now
const fresh = () => { run?.stop(); return (run = new Run()); }, dir = () => (rtl() ? -1 : 1), side = () => (rtl() ? 'l' : 'r'), mod = (v, m) => ((v % m) + m) % m;
export const loadLogin = () => (loading[S.who + side()] ||= Promise.all(['land', 'far', 'gold', 'case', 'case-s', 'plane', 'car', 'car-s', 'home', 'home-s', ...['-0', '-w', '-m', '-s', '-' + side()].map((x) => S.who + x)].map((n) => { const i = new Image(); i.src = `img/way/${n}.webp`; kept.push(i); return i.decode().catch(() => {}); })));

// ── where everything is ──
// 0: the land fills the screen up to its lower edge, logo and name have the sky. 1: the sign-in is there, a low phone gives it the room it needs and the picture above gets smaller, so that name and language still stand over the hills
function lay() {
  const W = G.W, H = G.H, k = W / 393, all = H - 466 >= 296 * k, top = Math.round(Math.min(384 * k, H - (all ? 466 : 385))), s1 = k * clamp((top - G.safe - 56) / (274 * k), 0.3, 1), s0 = Math.min((0.26 * H + 4) / 174, 1.5 * k), g0 = H + 4 - 174 * s0, sky = g0 - 205 * s0 - G.safe, half = W / 2 / Math.min(s0, s1), h1 = W / 2 / s1, view = h1 < 225 ? 583 + h1 : Math.min(749, 479 + h1), z = Math.min(1, k, (sky * 0.57) / 195), y = G.safe + sky * 0.47;          // view: what is in the middle of the screen at the end. The car they have passed is well in view then or gone, never a thin slice of it
  L = { W, top, s0, s1, K: s0, g0, g1: top - 84 * s1, half, view, z, mark: y - 97.5 * z, name: y + 1.5 * z, from: FROM + 30 - half, out: END + (((view - END) * s1 + W / 2) / s0 + 6 - 60 * FOLLOW) / (1 - FOLLOW) }; G.hero = top; E.door.style.setProperty('--gt', top + 'px'); E.door.classList.toggle('tight', !all);
}
const form = () => {
  const l = t().login, mail = (S.who === 'man' ? 'fahad' : 'sara') + '@example.com'; return `<form class="l-form" autocomplete="off" novalidate><h1>${l.h}</h1><p class="sub">${l.sub}</p><div class="seg"><button type="button" class="on" aria-pressed="true">${l.in}</button><button type="button" data-act="soon">${l.up}</button></div>
    <label class="fld">${icon('mail')}<span>${l.email}</span><input type="text" inputmode="email" value="${mail}" spellcheck="false" autocapitalize="off"></label><div class="fld">${icon('lock')}<span>${l.pass}</span><b class="has-eye secret" data-act="pass" tabindex="0" role="textbox" aria-label="${l.pass}">wafer-demo</b><button type="button" class="eye" data-act="eye" aria-label="${l.show}">${icon('eye')}</button></div>
    <div class="fgt"><button type="button" class="link" data-act="soon">${l.forgot}</button></div><button type="submit" class="btn btn-p go"><span class="pr"></span><span class="lb">${l.go}</span></button><div class="minis"><button type="button" class="link" data-act="soon">${l.verify}</button><button type="button" class="link" data-act="soon">${l.help}</button></div></form>`;
};
function paint(up) {                                                             // everything in its place, no motion. up: the sign-in is there
  lay(); const sd = dir(), many = (m) => Math.ceil((2 * L.half + 40) / m) + 1, along = (n, f) => { const [, y, w, h] = BOX[n].map((v) => v * f); return Array.from({ length: many(w) }, (_, i) => `<img ${pic(n)} style="${box(w * i, y, w, h)}">`).join(''); }, [, gy, , gh] = BOX.gold, starts = Array.from({ length: Math.ceil((L.out + 100 - L.from) / (PIECE - 2)) }, (_, i) => L.from + i * (PIECE - 2));
  const gold = (a) => { const x = sd > 0 ? a : -a - PIECE; return `<i class="r-g" data-a="${a}" style="${box(x, gy, PIECE, gh)};--o:${mod(x, PER).toFixed(2)}"></i>`; }, shade = ([p, x]) => { const n = (p === 'trip' ? 'case' : p) + '-s', b = BOX[n]; return `<img ${pic(n)} style="${box(sd * x + b[0], b[1], b[2], b[3])}">`; }, stand = ([p, x]) => { const [a, b, w, h] = around(p); return `<span class="l-th ${p}" style="${box(sd * x + a, b, w, h)}">${things(p)}</span>`; };
  E.door.classList.toggle('wait', !up); E.door.innerHTML = `<div class="l-scene" aria-hidden="true"><div class="r-view l-fig" dir="ltr" style="--fy:-118"><div class="r-far">${along('far', HILLS)}</div><div class="r-land">${along('land', 1)}<i style="--n:${many(PER)}"></i></div><div class="r-low">${starts.map(gold).join('')}${WAY.map(shade).join('')}</div><img class="r-ps" ${pic(S.who + '-s')} style="${box(...BOX[S.who + '-s'])}"><div class="r-top">${WAY.map(stand).join('')}</div><span class="r-me" data-pose="">${person()}</span></div></div><i class="l-veil"></i>
    <div class="l-mk" aria-hidden="true">${BARS.map(([x, y, h, o]) => `<i style="left:${((x - 6) * U).toFixed(1)}px;top:${((y - 5) * U).toFixed(1)}px;height:${(h * U).toFixed(1)}px"><b style="background:rgba(255,255,255,${o})"></b></i>`).join('')}</div><div class="word" role="img" aria-label="Wafer وافر"><b>${[...'WAFER'].map((c) => `<span>${c}</span>`).join('')}</b><em>وافر</em></div><div class="top"><button class="round lang" data-act="lang">${icon('languages')}${S.lang === 'en' ? 'العربية' : 'English'}</button></div><section class="g-sheet l-sheet"><div class="g-in">${form()}</div></section>`;
  const f = (s) => $(s, E.door); el = { scene: f('.l-scene'), view: f('.l-fig'), far: f('.r-far'), land: f('.r-land'), low: f('.r-low'), gold: $$('.r-g', E.door), shade: f('.r-ps'), goals: f('.r-top'), me: f('.r-me'), mark: f('.l-mk'), word: f('.word'), bar: f('.top'), lang: f('.lang'), sheet: f('.l-sheet'), form: f('.l-form') }; el.gold.forEach((g) => { g.a = +g.dataset.a; }); L.nw = el.word.offsetWidth;
  const logo = 32 + MW * TINY + L.nw * SMALL, words = 18 + el.lang.offsetWidth, l = sd > 0 ? logo : words, r = L.W - (sd > 0 ? words : logo); L.far = (Math.min((l + r) / 2, r - 13 - 59.4 * L.s1) - L.W / 2) / L.s1;          // the five trees far behind stand between logo and language at the end, the tall one on the right not too close to what is beside it
  if (!M.here) el.scene.style.visibility = 'hidden';
  M.key = M.eyes = null; look(M.d < M.to ? side() : '', 0); eyes(-1); if (!cam) { cam = new Body({ u: 0, n: 0 }, draw); cam.fine = { u: 0.0004, n: 0.0004 }; } size(up ? L.s1 : L.s0); cam.set({ u: up ? 1 : 0, n: up ? 1 : 0 });
}
// the size the land is laid out in: while the picture gets smaller or larger it is only scaled, once it stands it is painted in its real size and is sharp
function size(K) { L.K = K; el.view.style.setProperty('--k', K.toFixed(4)); draw(); }

// what is in the middle of the screen when they have come this far and the picture has this size: at first the land moves on with them, before the house it runs a little ahead and stops softly. When they walk on after signing in it follows them only a little, so they leave the picture
const where = (d, s) => { const o = d - END, last = (L.view - END) * L.s1; if (o > 0) return END + last / s + FOLLOW * (o < 120 ? (o * o) / 240 : o - 60); const q = clamp(1 + o / 220, 0, 1), h = q * q * (3 - 2 * q); return d + (50 * L.s0 * (1 - h) + last * h) / s + 220 * q * q * (1 - q); };
const T = (x, y = 0, s = 1) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)${s === 1 ? '' : ` scale(${s.toFixed(5)})`}`;
// u: 0 the land alone, 1 with the sign-in. n: logo and name, 0 one above the other in the sky, 1 side by side in the corner
function draw({ u, n } = cam.p) {
  if (!el.view) return; const { K, W } = L, sd = dir(), s = L.s0 + (L.s1 - L.s0) * u, c = where(M.d, s), lo = -(W / 2 / s + 20) * K, wrap = (v, m) => mod(v - lo, m) - m + lo, x = -sd * c * K, q = clamp(1 - n, 0, 1), to = (a, z, q) => z + (a - z) * q, m = MW * TINY;
  el.view.style.transform = T(W / 2, L.g0 + (L.g1 - L.g0) * u, s / K); el.land.style.transform = T(wrap(x, PER * K)); el.far.style.transform = T(wrap((-215 + L.far - sd * (c - L.view) * 0.3) * K, FAR * HILLS * K)); el.low.style.transform = el.goals.style.transform = T(x); el.me.style.transform = el.shade.style.transform = T(x + sd * M.d * K, roadY(sd * M.d) * K); gild();
  el.sheet.style.transform = u === 1 ? '' : T(0, (1 - u) * (G.H - L.top + 40)); el.word.style.transform = T(to((W - L.nw * L.z) / 2, rtl() ? W - 32 - m - L.nw * SMALL : 32 + m, q), to(L.name, G.safe + 5, 1 - (1 - q) ** 1.25), to(L.z, SMALL, q));
  const by = to(L.z, TINY, q), in1 = to((W + sd * MW * L.z) / 2, sd > 0 ? 22 + m : W - 22 - m, q ** 2.2); el.mark.style.transform = T(sd > 0 ? in1 - MW * by : in1, to(L.mark, G.safe + 10, q * q), by); el.word.style.willChange = el.mark.style.willChange = n === 1 ? 'auto' : '';          // the logo leads to the corner, the name follows and comes to stand beside it. in1: the side of the logo that faces the name
}
// the gold lies behind them as far as they have come, and its end is round. It is laid in pieces, so only the last one has to be painted anew
function gild() {
  const sd = dir(), [, y, , h] = BOX.gold, c = M.d - 6, m = roadY(sd * c);
  for (const g of el.gold) {
    const a = g.a, kind = c + 15 <= a ? 0 : c >= a + PIECE ? 2 : 1; if (g.kind === kind && kind !== 1) continue; if (g.kind !== kind) { g.kind = kind; g.style.opacity = kind ? 1 : 0; g.style.clipPath = ''; } if (kind !== 1) continue;
    const q = (d, v) => `${(((sd > 0 ? d - a : a + PIECE - d) / PIECE) * 100).toFixed(3)}% ${(((v - y) / h) * 100).toFixed(2)}%`, o = [q(a, y - 6), q(c, y - 6)]; for (let i = -6; i <= 6; i++) { const r = (i / 12) * Math.PI; o.push(q(c + 15 * Math.cos(r), m + 26 * Math.sin(r))); } g.style.clipPath = `polygon(${[...o, q(c, y + h + 6), q(a, y + h + 6)].join(',')})`;
  }
}

// ── the person ──
function look(p, n) { const key = p + n; if (M.key === key) return; M.key = key; el.me.dataset.pose = p; if (p) $(p === 'v' ? '.r-v img' : `.r-w.${p} img`, el.me).style.transform = `translate3d(${((-n * 100) / (p === 'v' ? 5 : 14)).toFixed(4)}%,0,0)`; }
function eyes(n) { if (M.eyes === n) return; M.eyes = n; const m = $('.r-m', el.me); m.style.opacity = n < 0 ? 0 : 1; if (n >= 0) m.firstElementChild.style.transform = `translate3d(${-n * 25}%,0,0)`; }
// They walk until they are where they are going (M.to), turn round, wave once and blink now and then. Another place to go to counts at any moment, and they walk on from where they are
function live() {
  const id = ++loop; M.t = performance.now(); const f = (n) => {
    if (id !== loop || !el.view) return; requestAnimationFrame(f); const s = clamp(n - M.t, 0, 50) / 1000; M.t = n;
    if (M.d < M.to) {
      M.wave = 0; eyes(-1); if (!M.on) { M.on = n; M.v = 0; } if (n - M.on < 90) { look(side(), n - M.on < 45 ? 13 : 12); return; }          // a short turn at the beginning and at the end
      const rest = M.to - M.d; M.v = Math.min(M.v + 900 * s, SPEED, Math.sqrt(2 * BRAKE * rest) + 9); const by = Math.min(rest, M.v * s); M.way += by; M.d = rest - by < 0.2 ? M.to : M.d + by; if (M.d === M.to) { M.on = 0; M.stood = n; } draw(); look(side(), Math.floor((M.way / CYCLE) * 12) % 12); return;
    }
    if (n - M.stood < 140) { look(side(), n - M.stood < 70 ? 12 : 13); return; }
    if (!M.met && M.to === END) { M.met = true; M.wave = n + 160; M.blink = n + 2300; if (M.up) size(L.s1); post({ type: 'settled' }); }
    const w = M.wave ? Math.floor((n - M.wave) / 88) : 99; look(...(w >= 0 && w < WAVES.length ? ['v', WAVES[w]] : ['', 0])); if (n > M.blink + 130) M.blink = n + 2400 + Math.random() * 2600; eyes(n > M.blink ? 0 : -1);
  }; requestAnimationFrame(f);
}

// ── the opening ──
export async function enterLogin() {
  const r = fresh(), calm = reduced(); loop++; layer('login'); M = calm ? { d: END, to: END, here: true, up: true } : { d: FROM, to: END, way: 0, v: SPEED, on: -1000, here: false, up: false }; paint(calm); foot(calm ? 'cream' : 'green'); dock.hide(); post({ type: 'screen', v: 'login' }); const there = loadLogin(); if (calm) { await there; if (!r.off) post({ type: 'settled' }); return; }
  let hurry; const now = new Promise((ok) => (hurry = ok)); E.door.onpointerdown = () => hurry();                    // a tap goes straight on to the sign-in
  $$('b', el.mark).forEach((x, i) => anim(x, [{ transform: 'translateY(101%)' }, { transform: 'none' }], { duration: 640, delay: 150 + i * 60, fill: 'backwards' }));          // the bars of the logo grow out of their own feet, one after the other, then come the letters
  [...$$('b span', el.word), $('em', el.word)].forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 420 + i * 45, fill: 'backwards' }));
  const me = M, land = there.then(() => { if (me !== M || S.screen !== 'login') return; M.here = true; el.scene.style.visibility = ''; if (!M.up) foot('meadow'); anim(el.scene, [{ transform: `translateY(${(G.H - L.g0 + 250 * L.s0).toFixed(0)}px)` }, { transform: 'none' }], { duration: 900, easing: EASE.drawer, fill: 'backwards' }); live(); });          // the name may already be there while the pictures are still on their way
  await quiet((async () => { await Promise.race([land.then(() => r.wait(1900)), now]); r.check(); rise(); })());
}
function rise() {                                                                // the sign-in comes up and lifts the picture, logo and name go to the corner
  E.door.onpointerdown = null; M.up = true; E.door.classList.remove('wait'); foot('cream'); cam.to({ u: 1, n: 1 }, { dur: 0.85 }); arrive([...el.form.children], { delay: 260, gap: 42, y: 20 }); anim(el.bar, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 420, fill: 'backwards' });
}

// ── signing in: three checks inside the button, then the sheet makes way, the land fills the screen again and the person walks on ──
export async function signIn() {
  if (S.busy || S.screen !== 'login') return; S.busy = true; const r = fresh(), b = $('.go', el.form), l = t().login; E.door.onpointerdown = null; [el.form, el.bar].forEach((x) => { x.style.pointerEvents = 'none'; }); document.activeElement?.blur?.(); if (!reduced()) size(L.s0);
  await quiet((async () => {
    anim($('.pr', b), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1380, easing: 'cubic-bezier(.35,0,.25,1)' });
    for (const [i, s] of l.steps.entries()) {
      const old = $$('.lb', b).pop(), n = document.createElement('span'); n.className = 'lb'; n.innerHTML = icon(i === 2 ? 'lock-open' : 'check') + s; b.append(n);
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], { duration: 260 }).finished.then(() => old.remove(), () => {}); anim(n, [{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 40 }); await r.wait([380, 440, 520][i]); if (!i) { layHome(); await r.wait(60); }          // the words stand still now, and the bar goes on by itself
    }
    if (reduced()) { await homeReady(); r.check(); enterHome(); return; }
    E.door.insertAdjacentHTML('beforeend', `<div class="hey"><h1>${l.back}</h1><p>${l.closer}</p></div>`); [el.mark, el.word, el.bar].forEach((x) => anim(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 })); arrive([...$('.hey', E.door).children], { delay: 300, gap: 90, y: 18, dur: 520 });
    M.up = false; cam.to({ u: 0 }, { dur: 0.95 }); await r.wait(180); foot('meadow'); M.to = L.out + 90; const late = performance.now() + 3000; while (M.d < L.out && performance.now() < late) await r.wait(50); await homeReady(); r.check(); enterHome(true);
  })()); S.busy = false;
}
const leaving = () => { run?.stop(); E.door.onpointerdown = null; };
export function quitLogin() { leaving(); foot('cream'); unlayer('login', () => { el = {}; }); }
// Home opens: its hill rises in front of this one, which sinks a little until nothing of it looks over the new one, and they walk on behind it. It is cleared away once the person on Home stands: that takes a phone a moment too. What comes back is how far down Home has to begin so that nothing of it is there yet
export function sinkLogin(ms, ease) {
  leaving(); const k = G.W / 393, by = clamp(G.land + 92 * k - (L.g0 - 227 * L.s0), 36, 140); anim($('.hey', E.door), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  anim(el.scene, [{ transform: 'translateY(0)' }, { transform: `translateY(${by.toFixed(0)}px)` }], { duration: ms, easing: ease }); anim($('.l-veil', E.door), [{ opacity: 0 }, { opacity: 0, offset: 0.86 }, { opacity: 1 }], { duration: ms, easing: 'linear' });
  setTimeout(() => { if (S.screen !== 'login') foot('cream'); }, 260); behind('login', 2440, () => { el = {}; }); return G.H - G.land - 60 * k;          // the sheet of Home comes into view only then
}
export function resizeLogin() { if (S.busy) return; paint(reduced() || M.up); loadLogin(); }                              // turned, resized or in the other language: all of it in its new place, and who is walking walks on
// The password is a word shown as dots and no field, as long as nobody touches it: Safari asks everybody who comes back to save what stands in a password field, even a made-up one. Whoever touches it gets the field
const field = (b) => { const i = document.createElement('input'); i.type = 'text'; i.className = b.className; i.value = b.textContent; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.setAttribute('aria-label', t().login.pass); b.replaceWith(i); i.focus(); i.setSelectionRange(i.value.length, i.value.length); };
export function touchLogin() { E.door.addEventListener('submit', (e) => { e.preventDefault(); signIn(); }); E.door.addEventListener('focusin', (e) => { if (e.target.matches('b.has-eye')) field(e.target); }); }
export const loginActs = { pass: (b) => b.focus(), eye: (b) => { const hid = $('.has-eye', b.parentNode).classList.toggle('secret'); b.innerHTML = icon(hid ? 'eye' : 'eye-off'); b.setAttribute('aria-pressed', !hid); } };
