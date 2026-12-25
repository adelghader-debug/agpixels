// The opening. On plain green the five trees of the logo grow, the name follows. Then the meadow and the sign-in rise, and the person walks in and waves. After signing in they walk on, and Home opens.
import { S, G, E, t, rtl, dock, layer, unlayer, post, enterHome, homeReady } from './app.js';
import { BOX, TREES, CYCLE } from './way.js';
import { $, $$, icon, clamp, Body, Run, STOP, quiet, EASE, anim, arrive, reduced } from './core.js';
import { box, person, pic } from './goals.js';

const WAVES = [0, 1, 2, 3, 2, 4, 2, 3, 2, 4, 2, 1, 0], STAND = 88, GROVE = 262;        // on a 393 wide phone: where the person stands and where the middle of the trees is. In Arabic the two change sides.
let el = {}, L = {}, M = {}, run = null, grove, cam, loading = {}; const foot = (v) => post({ type: 'foot', v });          // what the lower edge of the screen shows right now
const fresh = () => { run?.stop(); return (run = new Run()); }, X = (x) => (rtl() ? 393 - x : x), P = (x, y, s) => `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${s.toFixed(5)})`;
export const loadLogin = () => (loading[S.who] ||= Promise.all(['open', ...[1, 2, 3, 4, 5].flatMap((i) => [`t${i}`, `t${i}-s`]), ...['-0', '-w', '-s', rtl() ? '-l' : '-r'].map((x) => S.who + x)].map((n) => { const i = new Image(); i.src = `img/way/${n}.webp`; (loading.kept ||= []).push(i); return i.decode().catch(() => {}); })));

// ── where everything is ──
function lay() {
  const W = G.W, H = G.H, k = W / 393, want = 384 * k, head = G.safe + 58, all = H - 466 >= want * 0.77, top = Math.round(Math.min(want, H - (all ? 466 : 385))), s = k * clamp((top - head) / (want - head), 0.3, 1), sl = Math.max(s, W / 516);          // a low phone gives the form the room it needs, the picture above gets smaller; the meadow is always as wide as the screen
  const q = Math.min(1.3 * k, (H * 0.42) / 177), foot = (H - 177 * q - 106) / 2 + 173 * q - 8; L = { k, s, sl, top, x: W / 2 - 196.5 * sl, y: top - 90 * sl + 45 * (sl - s), q: q / s, foot, name: foot + 4 * q + 28 }; L.gx = L.x + X(GROVE) * sl; L.gy = L.y - 2 * sl; G.hero = top; E.door.style.setProperty('--gt', top + 'px'); E.door.classList.toggle('tight', !all);
}
const form = () => {
  const l = t().login, mail = (S.who === 'man' ? 'fahad' : 'sara') + '@example.com'; return `<form class="l-form" autocomplete="off" novalidate><h1>${l.h}</h1><p class="sub">${l.sub}</p><div class="seg"><button type="button" class="on" aria-pressed="true">${l.in}</button><button type="button" data-act="soon">${l.up}</button></div>
    <label class="fld">${icon('mail')}<span>${l.email}</span><input type="text" inputmode="email" value="${mail}" spellcheck="false" autocapitalize="off"></label><label class="fld">${icon('lock')}<span>${l.pass}</span><input class="has-eye secret" type="text" value="wafer-demo" spellcheck="false" autocapitalize="off"><button type="button" class="eye" data-act="eye" aria-label="${l.show}">${icon('eye')}</button></label>
    <div class="fgt"><button type="button" class="link" data-act="soon">${l.forgot}</button></div><button type="submit" class="btn btn-p go"><span class="pr"></span><span class="lb">${l.go}</span></button><div class="minis"><button type="button" class="link" data-act="soon">${l.verify}</button><button type="button" class="link" data-act="soon">${l.help}</button></div></form>`;
};
function paint(logo) {                                                           // everything in its place, no motion. logo: only the trees and the name in the middle of the screen
  lay(); const K = (v) => `--k:${v.toFixed(4)}`, at = (x, y) => `left:${x.toFixed(2)}px;top:${y.toFixed(2)}px`, order = [0, 1, 2, 3, 4].sort((a, b) => TREES[a][1] - TREES[b][1]), tree = (i, sh = '') => { const b = BOX[`t${i + 1}${sh}`]; return `<img class="l-t" data-i="${i}" ${pic(`t${i + 1}${sh}`)} style="${box(TREES[i][0] + b[0], TREES[i][1] + b[1], b[2], b[3])}">`; };
  E.door.classList.toggle('logo', !!logo); E.door.innerHTML = `<div class="l-scene" dir="ltr"><div class="r-view l-land" style="${K(L.sl)};${at(L.x, L.y)}"><img ${pic('open')} style="${box(...BOX.open)}"><i></i></div><div class="r-view l-shade" style="${K(L.s)};${at(L.gx, L.gy)}">${order.map((i) => tree(i, '-s')).join('')}</div><div class="r-view l-trees" style="${K(L.s)};${at(L.gx, L.gy)}">${order.map((i) => tree(i)).join('')}</div>
    <div class="r-view l-fig" style="${K(L.s)};${at(0, L.y + 54 * L.sl)}"><img class="r-ps" ${pic(S.who + '-s')} style="${box(...BOX[S.who + '-s'])}"><span class="r-me" data-pose="">${person()}</span></div></div><div class="word" role="img" aria-label="Wafer وافر"><b>${[...'WAFER'].map((c) => `<span>${c}</span>`).join('')}</b><em>وافر</em></div><div class="top"><button class="round lang" data-act="lang">${icon('languages')}${S.lang === 'en' ? 'العربية' : 'English'}</button></div><section class="g-sheet l-sheet"><div class="g-in">${form()}</div></section>`;
  const f = (s) => $(s, E.door); el = { scene: f('.l-scene'), land: f('.l-land'), shade: f('.l-shade'), trees: f('.l-trees'), fig: f('.l-fig'), me: f('.r-me'), word: f('.word'), top: f('.top'), sheet: f('.l-sheet'), form: f('.l-form') };
  grove = new Body(logo ? { x: G.W / 2 - L.gx, y: L.foot - L.gy, s: L.q } : { x: 0, y: 0, s: 1 }, (p) => { if (el.trees) el.trees.style.transform = P(p.x, p.y, p.s); }); grove.fine = { s: 0.0006 }; cam = new Body({ y: 0, s: 1, d: 0 }, (p) => { if (!el.scene) return; el.scene.style.transform = P((G.W / 2) * (1 - p.s), p.y + L.y * (1 - p.s), p.s); el.sheet.style.transform = p.d ? `translate3d(0,${p.d.toFixed(2)}px,0)` : ''; }); cam.fine = { s: 0.0006 };          // y s: the picture comes down and closer, d: the sheet goes down
  M = { x: STAND, key: '', face: '' }; put(); word(!logo);
}
function word(corner) {                                                          // the name: large under the trees, small in the corner
  const w = el.word, W = w.offsetWidth, s = corner ? 0.5 : 1; w.style.transform = corner ? `translate3d(${rtl() ? G.W - 22 - W * s : 22}px,${G.safe + 5}px,0) scale(${s})` : `translate3d(${(G.W - W) / 2}px,${L.name}px,0)`;
}

// ── the person ──
const put = () => { el.fig.style.transform = `translate3d(${(L.x + X(M.x) * L.sl).toFixed(2)}px,0,0)`; }, side = () => (rtl() ? 'l' : 'r');
function pose(p, n) { const key = p + n; if (M.key === key) return; M.key = key; el.me.dataset.pose = p; if (p) $(p === 'v' ? '.r-v img' : `.r-w.${p} img`, el.me).style.transform = `translate3d(${((-n * 100) / (p === 'v' ? 5 : 14)).toFixed(4)}%,0,0)`; }
const face = (n) => { const m = $('.r-m', el.me); m.style.opacity = n < 0 ? 0 : 1; if (n >= 0) m.firstElementChild.style.transform = `translate3d(${-n * 25}%,0,0)`; };
const walk = (r, to, ms, ease) => new Promise((ok, no) => { const a = M.x, t0 = performance.now(), f = (n) => { if (r.off) { no(STOP); return; } const q = clamp((n - t0) / ms, 0, 1); M.x = a + (to - a) * ease(q); put(); pose(side(), Math.floor((Math.abs(M.x - a) / CYCLE) * 12) % 12); if (q < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
async function stop(r) { for (const n of [12, 13]) { pose(side(), n); await r.wait(70); } pose('', 0); }
async function wave(r) { await r.wait(160); for (const n of WAVES) { pose('v', n); await r.wait(88); } pose('', 0); }
async function blink(r) { for (;;) { await r.wait(2400 + Math.random() * 2600); face(0); await r.wait(130); face(-1); } }

// ── the opening ──
export async function enterLogin() {
  const r = fresh(); layer('login'); paint(!reduced()); foot(reduced() ? 'cream' : 'green'); dock.hide(); post({ type: 'screen', v: 'login' }); await loadLogin(); if (r.off) return; if (reduced()) { post({ type: 'settled' }); return; }
  await quiet((async () => {
    const trees = $$('.l-t', el.trees).sort((a, b) => a.dataset.i - b.dataset.i), letters = [...$$('b span', el.word), $('em', el.word)]; let hurry; const now = new Promise((ok) => (hurry = ok)), wait = (ms) => Promise.race([r.wait(ms), now]); E.door.onpointerdown = () => hurry();          // a tap goes straight on to the sign-in
    trees.forEach((x, i) => anim(x, [{ transform: 'scale(.62,.1)', opacity: 0, easing: 'cubic-bezier(.2,.75,.35,1)' }, { opacity: 1, offset: 0.16 }, { transform: 'scale(.94,1.075)', offset: 0.5, easing: 'ease-in-out' }, { transform: 'scale(1.03,.975)', offset: 0.76, easing: 'ease-in-out' }, { transform: 'none', opacity: 1 }], { duration: 760, delay: 180 + i * 105, easing: 'linear', fill: 'backwards' }));
    letters.forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 860 + i * 45, fill: 'backwards' })); await wait(2380); E.door.onpointerdown = null; r.check(); [...trees, ...letters].forEach((x) => x.getAnimations().forEach((a) => a.finish())); await rise(r);
  })());
}
async function rise(r) {                                                          // the logo becomes part of the picture
  const o = { fill: 'backwards' }; foot('cream'); E.door.classList.remove('logo'); anim(el.word, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).finished.then((a) => { if (r.off) return; a.cancel(); word(true); anim(el.word, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 200, ...o }); }, () => {});
  grove.to({ x: 0, y: 0, s: 1 }, { dur: 0.9, bounce: 0.12 }); anim(el.land, [{ transform: `translateY(${(G.H - L.y + 116 * L.sl).toFixed(0)}px)` }, { transform: 'none' }], { duration: 900, easing: EASE.drawer, ...o }); anim(el.shade, [{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 520, ...o });
  anim(el.sheet, [{ transform: `translateY(${G.H - L.top + 40}px)` }, { transform: 'none' }], { duration: 760, delay: 90, easing: EASE.drawer, ...o }); arrive([...el.form.children], { delay: 260, gap: 42, y: 20 }); anim(el.top, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 420, ...o });
  M.x = -64; put(); await r.wait(430); await walk(r, STAND, 980, (q) => (q < 0.6 ? q * 1.25 : 0.75 + 0.25 * (1 - (1 - (q - 0.6) / 0.4) ** 2))); await stop(r); post({ type: 'settled' }); await wave(r); await blink(r);
}

// ── signing in: three checks inside the button, then the sheet makes way and the person walks on ──
export async function signIn() {
  if (S.busy || S.screen !== 'login') return; S.busy = true; const r = fresh(), b = $('.go', el.form), l = t().login; E.door.onpointerdown = null; [el.form, el.top].forEach((x) => { x.style.pointerEvents = 'none'; }); document.activeElement?.blur?.(); M.x = STAND; put(); pose('', 0); face(-1);
  await quiet((async () => {
    anim($('.pr', b), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1380, easing: 'cubic-bezier(.35,0,.25,1)' });
    for (const [i, s] of l.steps.entries()) {
      const old = $$('.lb', b).pop(), n = document.createElement('span'); n.className = 'lb'; n.innerHTML = icon(i === 2 ? 'lock-open' : 'check') + s; b.append(n);
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], { duration: 260 }).finished.then(() => old.remove(), () => {}); anim(n, [{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 40 }); await r.wait(i === 2 ? 520 : 440);
    }
    if (reduced()) { await homeReady(); r.check(); enterHome(); return; }
    E.door.insertAdjacentHTML('beforeend', `<div class="hey"><h1>${l.back}</h1><p>${l.closer}</p></div>`); [el.word, el.top].forEach((x) => anim(x, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 }));
    const c = Math.max(1.1 * L.k, L.s) / L.sl; cam.to({ y: G.H * 0.56 - L.y, s: c, d: G.H - L.top + 60 }, { dur: 0.95 }); arrive([...$('.hey', E.door).children], { delay: 300, gap: 90, y: 18, dur: 520 }); await r.wait(210); for (const n of [13, 12]) { pose(side(), n); await r.wait(50); } foot('meadow');
    await walk(r, 480, 1750, (q) => (q < 0.2 ? q * q * 2.5 : q - 0.1) / 0.9); await homeReady(); r.check(); enterHome();
  })()); S.busy = false;
}
export function quitLogin() { run?.stop(); foot('cream'); E.door.onpointerdown = null; unlayer('login', () => { el = {}; }); }
export function resizeLogin() { if (S.busy) return; const r = fresh(); paint(); foot('cream'); loadLogin(); if (!reduced()) quiet(blink(r)); }
export function touchLogin() { E.door.addEventListener('submit', (e) => { e.preventDefault(); signIn(); }); }
export const loginActs = { eye: (b) => { const hid = $('input', b.parentNode).classList.toggle('secret'); b.innerHTML = icon(hid ? 'eye' : 'eye-off'); b.setAttribute('aria-pressed', !hid); } };
