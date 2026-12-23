import { T, TX, BARS, GOALS, day } from './copy.js';
import { $, $$, icon, money, fmt, clamp, EASE, Body, Run, quiet, anim, arrive, digits, roll, reduced, soft } from './core.js';
import { Wallet } from './cards.js';
import { Dock } from './dock.js';
import { play } from './demo.js';
import { deskHome, deskSide, deskMenu } from './desk.js';

const q = new URLSearchParams(location.search), root = document.documentElement, app = $('#app');
export const S = {
  theme: 'light', look: q.get('look') === 'matte' ? 'matte' : 'glass', lang: q.get('lang') === 'ar' ? 'ar' : 'en', embed: q.get('embed') === '1',
  screen: 'home', pick: -1,                                                      // this sample is the Home screen only
};
root.dataset.look = S.look;
export const pic = (n) => `img/${S.look === 'matte' ? 'm/' : ''}${n}.webp`;             // the same picture with glass or without
export const G = {}; export const t = () => T[S.lang]; export const rtl = () => S.lang === 'ar';
export const post = (m) => { if (parent !== window) parent.postMessage({ from: 'wafer', ...m }, location.origin); };
let run = new Run(), sheetNow = 0;
export const fresh = () => { run.stop(); return (run = new Run()); };

app.innerHTML = `<div class="side" id="side"></div><div class="stage" id="stage"><div class="scroll" id="scroll"><div class="hero" id="hero"><div class="field"><i class="sun"></i></div><div class="bars" id="bars" dir="ltr">${[1, 2, 3, 4, 5].map((n) => `<button class="bar" tabindex="-1"><span class="sh"></span><img class="lg" src="${pic('bar' + n)}" alt="" decoding="sync" draggable="false"><span class="gl"><i></i></span><span class="amt"></span></button>`).join('')}</div><div class="hc" id="hc"></div><div class="stack" id="stack" dir="ltr"></div><div class="night" id="night"></div></div><section class="sheet" id="sheet"><div class="sc" id="sc"></div><div class="foot"></div></section><div class="tipl" id="tipl" aria-hidden="true"><div class="tip" id="tip"><div class="tin"></div></div></div></div><div class="lid" id="lid"></div></div><div class="scrim" id="scrim"></div><nav class="dock" id="dock"></nav><div class="toast" id="toast" role="status"></div><div class="finger" id="finger"></div>`;
export const E = Object.fromEntries(['side', 'stage', 'scroll', 'hero', 'bars', 'hc', 'stack', 'night', 'sheet', 'sc', 'tipl', 'tip', 'lid', 'scrim', 'dock', 'toast', 'finger'].map((k) => [k, $('#' + k)]));
const barEls = $$('.bar', E.bars);

// ── sizes ──
export function measure() {
  G.W = app.clientWidth; G.H = app.clientHeight; G.desk = innerWidth >= 1024; root.dataset.desk = G.desk ? 1 : 0;
  const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;height:var(--safe)'; app.append(p); G.safe = p.offsetHeight; p.remove();
  G.box = E.hero.getBoundingClientRect(); const w = E.hero.clientWidth || G.W; G.hw = w;
  G.u = G.desk ? (S.screen === 'login' ? 17 : clamp((w - 430) / 28, 9, 12.6)) : (G.W - 48) / 28; G.bw = 4 * G.u;
  G.mid = G.desk ? (rtl() ? 508 + (w - 508) / 2 : (w - 508) / 2) : w / 2;        // centre of the part the sheet leaves free
  const slim = w < 930, side = slim ? 346 : 450, free = w - side;                             // on a computer the panel beside the cards takes this much
  G.n = wallet ? wallet.n : 3; G.cw = G.desk ? clamp(free - (slim ? 56 : 96), 280, 500) : Math.min(G.W - 48, 380); G.ch = Math.round(G.cw * 0.6316); G.peek = G.desk ? (G.n > 3 ? 54 : 66) : G.n > 3 ? 44 : 56;
  G.hero = G.desk ? { login: G.H, home: 312, cards: G.H }[S.screen]
    : { login: Math.max(G.safe + 172, G.H - 552), home: G.safe + 398, cards: G.safe + 100 + (G.n - 1) * G.peek + G.ch + 24 }[S.screen];
  if (G.desk) { G.dx = (rtl() ? side : 0) + (free - G.cw) / 2; G.dtop = (E.hero.clientHeight - (G.n - 1) * G.peek - G.ch) / 2 + 24; }
  app.style.setProperty('--H', G.H + 'px'); app.style.setProperty('--hero', G.hero + 'px'); app.style.setProperty('--bw', G.bw * 1.0802 + 'px'); app.style.setProperty('--cw', G.cw + 'px'); app.style.setProperty('--back', ((G.W - 32) / G.W).toFixed(4));   // behind an open box the page steps back until it is narrower than the box
}

// ── the five bars ──
const MARK = [[17, 8], [21, 12], [11, 16], [15, 20], [5, 24]];               // top and height of each bar in the logo
const lockScale = () => (G.desk ? 13 : clamp(G.W * 0.0222, 7.4, 9.4)) / G.u;
export const bars = barEls.map((el, i) => {
  const b = new Body({ x: 0, y: 2000, s: 1, o: 1 }, (p) => { const w = G.bw || 40; el.style.transform = `translate3d(${(p.x - 0.0401 * w * p.s).toFixed(2)}px,${(p.y - 0.0401 * w * p.s).toFixed(2)}px,0) scale(${p.s.toFixed(4)})`; el.style.opacity = p.o < 0.995 ? p.o.toFixed(3) : ''; });
  b.fine = { s: 0.0005, o: 0.004 }; b.el = el; return b;
});
export function lay(name) {
  const u = G.u, w = G.hw || G.W, floor = G.desk && S.screen === 'home' ? G.hero : S.screen === 'login' && G.desk ? G.H : G.hero;
  const x0 = G.desk ? (name === 'tall' ? w / 2 - 14 * u : S.screen === 'login' ? G.mid - 14 * u : rtl() ? 44 : w - 44 - 28 * u) : 24;
  if (name === 'home') return BARS.map((x, i) => ({ x: x0 + i * 6 * u, y: floor - (G.desk ? 52 + (x.s / 9) * 122 : 38 + (x.s / 9) * 88), s: 1, o: 1 }));
  if (name === 'login') { const m = G.desk ? 330 : Math.min(146, G.hero - G.safe - 88); return [0.34, 0.56, 0.80, 0.47, 1].map((k, i) => ({ x: x0 + i * 6 * u, y: floor - k * m, s: 1, o: 1 })); }
  if (name === 'tall') return [0.44, 0.62, 0.80, 0.54, 1].map((k, i) => ({ x: x0 + i * 6 * u, y: G.H - k * G.bw * (G.desk ? 6.2 : 6.7), s: 1, o: 1 }));
  if (name === 'lock') { const s = lockScale(), k = u * s, cx = G.mid, cy = G.H * 0.5 - (G.desk ? 60 : 52); return MARK.map(([y], i) => ({ x: cx + (6 * i - 14) * k, y: cy + (y - 20) * k, s, o: 1 })); }
  return bars.map((b, i) => ({ x: x0 + i * 6 * u, y: G.H + 40 + i * 14, s: 1, o: 1 }));                                            // 'down': below the screen
}
export const barsTo = (name, o = {}) => lay(name).forEach((v, i) => bars[i].to(v, { dur: 0.62, bounce: 0.2, ...o, delay: (o.delay || 0) + i * (o.gap ?? 55) }));
export const barsSet = (name) => lay(name).forEach((v, i) => bars[i].set(v));
function sheen(gap = 90) { if (reduced()) return; barEls.forEach((el, i) => { const g = $('.gl', el); anim(g, [{ opacity: 1 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 760, delay: i * gap, easing: 'linear', fill: 'none' }); anim($('i', g), [{ transform: `translateY(${el.offsetHeight + 40}px) rotate(-24deg)` }, { transform: 'translateY(-170px) rotate(-24deg)' }], { duration: 760, delay: i * gap, easing: EASE.io, fill: 'none' }); }); }
const amounts = (on, gap = 50) => $$('.amt', E.bars).forEach((a, i) => { a.getAnimations().forEach((x) => x.cancel()); const own = gap && i === 4; a.style.opacity = on && !own ? 1 : 0; if (on && gap && !own && !reduced()) anim(a, [{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'translateY(-23px)' }], { duration: 420, delay: 160 + i * gap, fill: 'backwards' }); });

// ── what each screen says ──
const hcLogin = () => `<div class="word" id="word" aria-label="WAFER"><b>${[...'WAFER'].map((c) => `<span>${c}</span>`).join('')}</b><em>وافر</em></div><div class="top"><button class="round lang" data-act="lang">${icon('languages')}${S.lang === 'en' ? 'العربية' : 'English'}</button><button class="round" data-act="theme" aria-label="${t().nav.look}">${icon(S.theme === 'dark' ? 'moon' : 'sun')}</button></div>`;
const scLogin = () => { const l = t().login; return `<form class="form" autocomplete="off" novalidate><h1>${l.h}</h1><p class="sub">${l.sub}</p><div class="seg"><button type="button" class="on" aria-pressed="true">${l.in}</button><button type="button" data-act="soon">${l.up}</button></div><label class="fld"><span>${l.email}</span>${icon('mail')}<input type="text" inputmode="email" value="sara@example.com" spellcheck="false"></label><label class="fld"><span>${l.pass}</span>${icon('lock')}<input class="has-eye secret" type="text" value="wafer-demo" spellcheck="false"><button type="button" class="eye" data-act="eye" aria-label="${l.show}">${icon('eye')}</button></label><div style="text-align:end"><button type="button" class="link" data-act="soon">${l.forgot}</button></div><button type="submit" class="btn btn-p go" data-act="signin"><span class="pr"></span><span class="lb">${l.go}</span></button><div class="minis"><button type="button" class="link" data-act="soon">${l.verify}</button><button type="button" class="link" data-act="soon">${l.help}</button></div></form>`; };
export const hcHome = () => `<div class="greet"><span>${t().hello}</span><button class="round" data-act="soon" aria-label="${t().nav.bell}: 2">${icon('bell')}<span class="badge">2</span></button></div><div class="tot"><div class="k">${t().total}</div><div class="big" aria-label="6,960.00"><span class="money" dir="ltr" aria-hidden="true"><svg class="sar"><use href="#sar"/></svg><span id="num">${digits('6,960.00')}</span></span></div><div class="acts"><button class="btn btn-w" data-act="soon">${icon('plus')}${t().add}</button><button class="btn btn-g" data-act="soon">${t().wallet}</button></div></div>`;
const SEG = ['#a9d94f', '#7fce50', '#56c14c', '#38ac4a', '#238c40'];
const across = () => (rtl() ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]);                // the pieces of the meter lie in the same order as the bars above them
export const coll = () => `<section class="coll"><div class="row"><h2>${t().coll}</h2><span class="auto">${icon('zap')}${t().auto}</span></div><div class="sum"><div><div class="v">${money(29.5)}</div><div class="k2">${t().avail}</div></div><button class="btn btn-p" data-act="soon">${t().collect}</button></div><div class="q" id="q">${across().map((i) => `<i data-k="${i}" style="width:${BARS[i].s}%;--c:${SEG[i]}"></i>`).join('')}<b></b></div><div style="font-weight:650">${t().remain.replace('{m}', money(70.5))}</div><div class="k2" style="margin-top:2px">${t().eligible}</div></section>`;
export const goal = (g) => `<article class="goal"><div><h3>${g[S.lang]}</h3><div class="k2">${t().pgoal}</div><div class="k2 free">${icon('lock-open')}${t().open}</div><div class="pc"><bdi dir="ltr">${Math.round((g.now / g.of) * 100)}<small>%</small></bdi></div><div class="am"><b>${money(g.now, 0)}</b> ${t().of} ${money(g.of, 0)}</div></div><div class="tube"><i class="b${g.b}" style="--p:${g.now / g.of}"></i></div><button class="link" data-act="soon">${icon('plus')}${t().addFrom}</button></article>`;
export const goals = () => `<div class="head"><h2>${t().goals}</h2><button class="link" data-act="soon">${t().allGoals}</button></div><div class="goals">${GOALS.map(goal).join('')}<button class="goal new tap" data-act="soon"><span class="plus">${icon('plus')}</span><h3>${t().create}</h3><span class="k2">${t().createSub}</span></button></div>`;
export const more = () => `<div class="list"><button class="li" data-act="soon"><span class="ic">${icon('sparkles')}</span><span><span class="t">${t().potential}</span><br><span class="s">${t().opp}</span></span><span class="e">${money(6)}${icon('chevron-right', 'flip')}</span></button><button class="li" data-act="soon"><span class="ic g">${icon('flame')}</span><span><span class="t">${t().streak}</span><br><span class="s">${t().streakSub}</span></span><span class="e sm">${t().best}</span></button><button class="li" data-act="soon"><svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="70 100"/></svg><span><span class="t">${t().next}</span><br><span class="s">${money(10000, 0)}</span></span><span class="e">70%</span></button><div class="li"><span class="ic">${icon('gift')}</span><span><span class="t">${t().refer.replace('{m}', money(50))}</span><br><span class="s">${t().earned.replace('{m}', money(25))}</span></span><button class="code tap" data-act="copy" aria-label="${t().copy} SARA-7Q4"><span>SARA-7Q4</span>${icon('copy')}</button></div></div>`;
export const recent = () => `<div class="head"><h2>${t().recent}</h2><button class="link" data-act="soon">${t().viewAll}</button></div><div class="list tx">${TX.map((x, i) => `<button class="li" data-act="soon"><span class="mini"><i class="b${5 - i}" style="--p:${x.s / 9}"></i></span><span><span class="t">${x[S.lang]}</span><br><span class="s">${day(x.d, S.lang)}</span></span><span class="e"><div>${money(x.amt)}</div><div>${t().saving} ${fmt(x.s)}</div></span></button>`).join('')}</div>`;
const hcCards = () => `<div class="ttl"><button class="round" data-act="home" aria-label="${t().nav.back}">${icon('chevron-left', 'flip')}</button><h1>${t().cards.h}</h1></div><p>${t().cards.sub}</p>`;

function paint() {                                                              // fill the current screen, no motion
  root.lang = S.lang; root.dir = t().dir; root.dataset.theme = S.theme; root.dataset.embed = S.embed ? 1 : 0; app.dataset.screen = S.screen; S.pick = -1; E.tip.style.cssText += ';transition:none;opacity:0';
  if (G.desk || innerWidth >= 1024) E.side.innerHTML = S.screen === 'login' ? '' : deskSide();
  measure(); E.bars.classList.remove('asmark');
  E.hc.innerHTML = { login: hcLogin, home: hcHome, cards: hcCards }[S.screen]();
  if (S.screen === 'home') E.sc.innerHTML = G.desk ? deskHome() : coll() + goals() + more() + recent();
  if (S.screen === 'login') E.sc.innerHTML = scLogin();
  if (S.screen === 'cards') E.sc.innerHTML = wallet.sheet();
  $$('.amt', E.bars).forEach((a, i) => { a.textContent = fmt(BARS[i].s); a.style.opacity = 0; a.style.transform = 'translateY(-23px)'; });
  barEls.forEach((el, i) => { const on = S.screen === 'home'; el.tabIndex = on ? 0 : -1; el.style.pointerEvents = on ? 'auto' : 'none'; el.setAttribute('aria-label', on ? `${BARS[i][S.lang]}, ${day(BARS[i].d, S.lang)}, ${fmt(BARS[i].s)}` : ''); el.style.setProperty('--mh', G.bw * (MARK[i][1] / 4) + 'px'); });
  E.scroll.scrollTop = 0; ink(); post({ type: 'screen', v: S.screen });
}
function word(corner) {
  const w = $('#word'); if (!w) return null; const s = corner ? 0.5 : 1, W = w.offsetWidth, k = lockScale() * G.u, cy = G.H * 0.5 - (G.desk ? 60 : 52);
  const m = G.desk ? 44 : 24; if (corner) return { x: rtl() ? G.hw - m - W * s : m, y: G.desk ? 38 : G.safe + 9, s };
  return { x: G.mid - W / 2, y: cy + 15 * k + 30, s: 1 };
}
let wordBody = null;
const mkWord = (v) => { const w = $('#word'); wordBody = new Body(v, (p) => { w.style.transform = `translate3d(${p.x}px,${p.y}px,0) scale(${p.s})`; }); wordBody.fine = { s: 0.0005 }; };
const sheetDown = () => (G.desk ? 560 : G.H - G.hero + 60);
const moved = (y) => { const ax = G.desk && S.screen !== 'home' ? 'X' : 'Y', sg = ax === 'X' && rtl() ? -1 : 1; return Math.abs(y) < 0.05 ? 'none' : `translate${ax}(${(y * sg).toFixed(2)}px)`; };
const sheetB = new Body({ y: 0 }, (p) => { E.sheet.style.transform = moved(p.y); }); sheetB.fine = { y: 0.2 };
export function sheetTo(y, dur = 560, ease = EASE.drawer) { const a0 = sheetNow; sheetNow = y; E.sheet.getAnimations().forEach((a) => a.cancel()); sheetB.set({ y }); if (dur && !reduced()) E.sheet.animate([{ transform: moved(a0) }, { transform: moved(y) }], { duration: dur, easing: ease }); }
export function sheetWith(y, o) { E.sheet.getAnimations().forEach((a) => a.cancel()); sheetB.set({ y: sheetNow }); sheetNow = y; sheetB.to({ y }, o); }   // on a spring, in step with the bars

// ── opening: the bars build the Wafer mark, then make room for the sign-in sheet ──
export async function intro() {
  const r = fresh(); S.screen = 'login'; wallet.hide(); paint(); dock.hide(true); app.classList.add('locked');
  if (reduced()) { barsSet('login'); mkWord(word(true)); sheetTo(0, 0); app.classList.remove('locked'); post({ type: 'settled' }); return; }
  E.bars.classList.add('asmark'); sheetTo(sheetDown(), 0); mkWord(word(false)); const w = $('#word'), top = $('.top', E.hc); top.style.opacity = 0; w.style.visibility = 'hidden';
  const L = lay('lock'); L.forEach((v, i) => bars[i].set({ ...v, y: G.H + 60 + i * 12 }));
  anim(E.night, [{ opacity: 1 }, { opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.then((a) => a.cancel(), () => {});
  const skip = () => { app.removeEventListener('pointerdown', skip); if (S.skip) S.skip(); }; let done = false; S.skip = () => { if (!done) { done = true; finish(); } }; app.addEventListener('pointerdown', skip);
  const finish = async () => {
    app.removeEventListener('pointerdown', skip); const seen = !w.style.visibility; $$('span,em', w).forEach((x) => x.getAnimations().forEach((a) => a.finish()));
    const corner = () => { w.style.visibility = ''; wordBody.set(word(true)); anim(w, [{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: 130, fill: 'backwards' }); };
    if (seen) anim(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 120 }).finished.then((a) => { a.cancel(); corner(); }, () => {}); else corner(); barsTo('login', { dur: 0.66, bounce: 0.14, gap: 34 }); sheetTo(0, 640);
    setTimeout(() => E.bars.classList.remove('asmark'), 190); arrive($$('.form>*', E.sc), { delay: 170, gap: 38, y: 22 });
    top.style.opacity = ''; anim(top, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, delay: 260, fill: 'backwards' }); app.classList.remove('locked'); setTimeout(() => post({ type: 'settled' }), 760);
  };
  await quiet((async () => {
    await r.wait(140);
    L.forEach((v, i) => bars[i].to(v, { dur: i === 4 ? 0.74 : 0.7, bounce: 0.2, delay: i * 92 }));
    await r.wait(930); if (done) return; sheen(70); w.style.visibility = '';
    $$('b span', w).forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(26px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 560, delay: i * 42 }));
    anim($('em', w), [{ opacity: 0, transform: 'translateY(16px)', filter: 'blur(5px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 560, delay: 250 });
    await r.wait(1180); if (!done) { done = true; await finish(); await r.wait(900); }
  })());
}
// ── sign in: three checks inside the button, then the bars grow and become the balance ──
export async function signIn() {
  if (S.busy) return; S.busy = true; const r = fresh(), b = $('.go', E.sc), l = t().login; b.style.pointerEvents = 'none'; document.activeElement?.blur?.();
  await quiet((async () => {
    anim($('.pr', b), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1380, easing: 'cubic-bezier(.35,0,.25,1)' });
    for (const [i, s] of l.steps.entries()) {
      const old = $$('.lb', b).pop(), n = document.createElement('span'); n.className = 'lb'; n.innerHTML = icon(i === 2 ? 'lock-open' : 'check') + s; b.append(n);
      anim(old, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-70%)', opacity: 0 }], { duration: 260 }).finished.then(() => old.remove(), () => {}); anim(n, [{ transform: 'translateY(70%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: 40 });
      await r.wait(i === 2 ? 520 : 440);
    }
    await soft(() => {                                                          // the form drops away and the bars go down with it, so their feet never show
      E.hc.insertAdjacentHTML('beforeend', `<div class="hey"><h1>${l.back}</h1><p>${l.closer}</p></div>`);
      anim($('.word', E.hc), [{ opacity: 1 }, { opacity: 0 }], { duration: 180 }); anim($('.top', E.hc), [{ opacity: 1 }, { opacity: 0 }], { duration: 180 });
      sheetWith(sheetDown(), { dur: 0.72 }); barsTo('tall', { dur: 0.6, bounce: 0.12, gap: 14 }); arrive([...$('.hey', E.hc).children], { delay: 380, gap: 90, y: 20, dur: 560 }); setTimeout(() => sheen(60), 560);
    });
    r.check(); await r.wait(1560); if (!reduced()) anim($('.hey', E.hc), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 220 }); await r.wait(170);
    await soft(() => enterHome({ fromBelow: false }));
  })()); S.busy = false;
}
// the light comes up behind the sheet, and only then do the bars throw their colour on the wall
function sunrise() {
  app.dataset.lit = 1; anim($('.sun', E.hero), [{ opacity: 0, transform: 'translateY(44%)' }, { opacity: 1, transform: 'none' }], { duration: 1250, delay: 60, easing: 'cubic-bezier(.33,.8,.4,1)', fill: 'backwards' });
  barEls.forEach((el, i) => anim($('.sh', el), [{ opacity: 0, transform: 'translate(-9%,-2.4%)' }, { opacity: 1, transform: 'none' }], { duration: 820, delay: 420 + i * 60, easing: 'cubic-bezier(.33,.8,.4,1)', fill: 'backwards' }));
}
export function enterHome({ fromBelow = true } = {}) {
  S.screen = 'home'; wallet.hide(); const keep = bars.map((b) => ({ ...b.p })); paint(); if (fromBelow) barsSet('down'); else keep.forEach((p, i) => bars[i].set(p));
  if (G.desk) anim(E.app, [{ opacity: 0 }, { opacity: 1 }], { duration: 360 });
  sunrise(); sheetTo(sheetDown(), 0);
  if (fromBelow) { sheetTo(0, 620); barsTo('home', { dur: 0.66, bounce: 0.22, gap: 60, delay: 120 }); }
  else { sheetWith(0, { dur: 0.6 }); barsTo('home', { dur: 0.6, bounce: 0.16, gap: 14, delay: 40 }); }                              // from sign-in the sheet rises with the bars and stays below their tops
  amounts(true, 60); arrive($$('.greet,.tot>*', E.hc), { gap: 55, delay: 60 }); arrive($$('.coll>*', E.sc), { delay: 200, gap: 45, y: 18 });
  $$('.q i', E.sc).forEach((x, i) => anim(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, delay: 420 + i * 70, fill: 'backwards' }));
  roll($('#num')); dock.show(); dock.mark('dash'); clearTimeout(hint); if (reduced()) tip(-1); else { const due = () => { if (S.pick !== -1) return; if (Math.abs(bars[4].p.y - lay('home')[4].y) > 16) { hint = setTimeout(due, 120); return; } tip(-1); }; hint = setTimeout(due, fromBelow ? 1150 : 900); }   /* the label waits for its bar */ post({ type: 'settled' });
}
export function enterCards() {
  S.screen = 'cards'; paint(); barsSet('down'); sheetTo(sheetDown(), 0); sheetTo(0, 480); wallet.enter(); arrive($$('.ttl,.ttl+p', E.hc), { gap: 40, y: 10 }); arrive($$('.sc>*', E.sheet), { delay: 110, gap: 40, y: 16 }); dock.show(); dock.mark('sav');
}
export async function go(to) {
  if (S.busy || to === S.screen) { E.scroll.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  const r = fresh(); if (reduced()) { await soft(() => { tip(-2); E.scroll.scrollTop = 0; to === 'cards' ? enterCards() : enterHome(); }); return; } tip(-2);
  S.busy = true; sheetTo(sheetDown(), 340); anim(E.hc, [{ opacity: 1 }, { opacity: 0 }], { duration: 140 }); amounts(false);
  if (S.screen === 'home') barsTo('down', { dur: 0.38, gap: 6 }); if (S.screen === 'cards') wallet.leave();
  await quiet(r.wait(190)); E.hc.getAnimations().forEach((a) => a.cancel()); E.scroll.scrollTop = 0; S.busy = false; to === 'cards' ? enterCards() : enterHome();
}

// ── small things ──
let toastId = 0;
export const hush = () => { clearTimeout(toastId); E.toast.classList.remove('on'); };
export function toast(msg, ic = 'check') { E.toast.innerHTML = icon(ic) + `<span>${msg}</span>`; E.toast.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(() => E.toast.classList.remove('on'), 2300); }
const tipBody = new Body({ x: 0, y: 0, w: 0, at: 0, st: 0 }, (p) => { const s = E.tip.style; s.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0)`; s.width = p.w.toFixed(2) + 'px'; s.setProperty('--at', p.at.toFixed(2) + 'px'); s.setProperty('--stem', Math.max(0, p.st).toFixed(1) + 'px'); }); let hint = 0;
export function tip(i, now) {                                                        // i: the bar that was tapped. -1: none, the newest purchase keeps its label. -2: all away
  const el = E.tip; if (S.screen !== 'home') return; clearTimeout(hint); if (i >= 0 && i === S.pick) i = -1; S.pick = i; const on = i >= 0, k0 = on ? i : 4, L = lay('home'), qs = $('#q');
  bars.forEach((b, k) => b.to({ y: L[k].y - (k === i ? 7 : 0), o: !on || k === i ? 1 : 0.46 }, { dur: 0.36, bounce: k === i ? 0.25 : 0 })); $$('.amt', E.bars).forEach((a, k) => { a.style.transition = 'opacity .16s'; a.style.opacity = i > -2 && k !== k0 ? 1 : 0; });
  qs?.classList.toggle('pick', on); if (qs) $$('i', qs).forEach((x) => x.classList.toggle('on', +x.dataset.k === i));
  el.style.transition = i === -2 ? 'opacity .08s linear' : 'opacity .16s'; if (i === -2) { el.style.opacity = 0; return; }
  const x = BARS[k0], fresh1 = now || !(+el.style.opacity > 0), old = [...el.firstElementChild.children], c = document.createElement('div'); c.className = 'tic'; c.innerHTML = `<span>${x[S.lang]}</span>${on ? `<em>${day(x.d, S.lang)}</em>` : ''}${money(x.s)}`; el.firstElementChild.append(c);
  c.style.cssText = 'right:auto;width:max-content'; const w = c.offsetWidth, at = L[k0].x + G.bw / 2, tx = clamp(at - w / 2, 12, G.hw - 12 - w), ty = Math.min(L[k0].y - (on ? 49 : 43), ...L.filter((b) => b.x < tx + w + 3 && b.x + G.bw > tx - 3).map((b) => b.y - 43)), far = L[k0].y - (on ? 7 : 0) - ty - 34, end = { x: tx, y: ty, w, at: at - tx, st: far > 16 ? far - 3 : 0 };   // the label stays above every bar it reaches over, a fine line leads down to its own
  c.style.cssText = '';
  if (now) el.style.transition = 'none'; if (fresh1) { old.forEach((o) => o.remove()); tipBody.set({ ...end, y: now ? ty : ty + 10 }); }
  else { old.forEach((o) => { if (o.off) return; o.off = true; anim(o, [{ opacity: 0 }], { duration: 90, easing: 'linear' }).finished.then(() => o.remove(), () => o.remove()); }); anim(c, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 60, fill: 'backwards' }); }   // the label glides to the next bar and changes width on the way, its words cross-fade inside
  $$('.amt', E.bars).forEach((a, k) => { const c = L[k].x + G.bw / 2, r = a.textContent.length * 3.6 + 2; if (k !== k0 && c + r > tx && c - r < tx + w && L[k].y - 24 < ty + 38 && L[k].y > ty) a.style.opacity = 0; });   // an amount the label would sit on
  if (!now) tipBody.to(end, { dur: 0.36, bounce: 0.1 }); el.style.opacity = 1;
}
export function ink() { const top = G.hero - E.scroll.scrollTop, under = S.screen !== 'login' && !G.desk && top < G.safe * 0.6; E.lid.style.opacity = G.desk ? 0 : clamp((20 - top) / 16, 0, 1); const v = under || app.classList.contains('boxed') ? 'dark' : 'light'; if (v !== S.ink) { S.ink = v; post({ type: 'ink', ink: v }); } }
E.app = app; E.scroll.addEventListener('scroll', () => { E.tipl.style.opacity = G.desk ? '' : clamp(1 - E.scroll.scrollTop / 26, 0, 1); const p = clamp(E.scroll.scrollTop / Math.max(1, G.hero - G.safe), 0, 1); if (!G.desk) { E.hc.style.opacity = 1 - p * 1.1; E.hc.style.transform = `translateY(${-p * 26}px)`; E.bars.style.transform = `translateY(${-p * 34}px)`; if (wallet && S.screen === 'cards') E.stack.style.transform = E.bars.style.transform; } ink(); }, { passive: true });
function repaint(fn) {                                                          // theme or language: cross-fade the whole screen
  const go2 = () => { const y = E.scroll.scrollTop, um = !!$('.um'); fn(); const open = dock.k; paint(); if (um) { userMenu(true); $('.um').getAnimations().forEach((a) => a.finish()); } wallet.paint(); dock.paint(open); if (S.screen === 'home') { barsSet('home'); amounts(true, 0); roll($('#num'), true); tip(-1, true); } else if (S.screen === 'login') { barsSet('login'); mkWord(word(true)); } else { barsSet('down'); wallet.place(true); } E.scroll.scrollTop = y; };
  if (document.startViewTransition && !reduced() && !document.hidden) { const v = document.startViewTransition(go2); v.finished.catch(() => {}); v.ready.catch(() => {}); } else go2();
}
let want = S.look; const dress = () => { root.dataset.look = S.look; barEls.forEach((el, i) => { $('.lg', el).src = pic('bar' + (i + 1)); }); };
export async function setLook(v) {                                              // with or without glass: same moment, other surfaces. The last wish counts.
  if (v === want || (v !== 'matte' && v !== 'glass')) return; want = v; const at = v === 'matte' ? 'img/m/' : 'img/';
  await Promise.all([1, 2, 3, 4, 5].flatMap((n) => ['bar' + n, 'shade' + n, 'tube' + n]).concat('card-honey').map((n) => Object.assign(new Image(), { src: `${at}${n}.webp` }).decode().catch(() => {}))); if (want !== v) return;
  S.look = v; repaint(dress); post({ type: 'look', v });
}
export const setTheme = () => {};                                                // one look only
export const setLang = (v) => v !== S.lang && repaint(() => { S.lang = v; post({ type: 'lang', v }); });

function userMenu(on) {                                                         // computer only: language, appearance and sign out behind the name
  const m = $('.um'), b = $('.usr'); if (b) b.setAttribute('aria-expanded', on);
  if (!on) { if (m) anim(m, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px) scale(.98)' }], { duration: 140 }).finished.then(() => m.remove()); return; }
  E.side.insertAdjacentHTML('beforeend', deskMenu()); const n = $('.um'); anim(n, [{ opacity: 0, transform: 'translateY(12px) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 240 });
  $$('[data-set]', n).forEach((x) => x.addEventListener('click', () => { const v = x.dataset.set; if (v === 'dark' || v === 'light') setTheme(v); else setLang(v); }));
}
export const act = {
  soon: () => toast(t().soon, 'smartphone'), lang: () => setLang(S.lang === 'en' ? 'ar' : 'en'), theme: () => setTheme(S.theme === 'dark' ? 'light' : 'dark'), signin: signIn, home: () => go('home'), cards: () => go('cards'),
  eye: (b) => { const i = b.parentElement.querySelector('input'); i.classList.toggle('secret'); b.innerHTML = icon(i.classList.contains('secret') ? 'eye' : 'eye-off'); },
  copy: () => { navigator.clipboard?.writeText('SARA-7Q4').catch(() => {}); toast(t().copied); }, out: () => { dock.close(); userMenu(false); setTimeout(intro, 260); }, usr: () => userMenu(!$('.um')),
  setdef: () => wallet.setDef(), rm: () => wallet.remove(), addcard: () => wallet.add(),
  how: (b) => { const h = b.parentElement, on = h.classList.toggle('on'); b.setAttribute('aria-expanded', on); },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); act[b.dataset.act]?.(b); return; }
  if ($('.um') && !e.target.closest('.um')) userMenu(false);
  const bar = e.target.closest('.bar'); if (bar) { tip(barEls.indexOf(bar)); return; } if (S.pick >= 0) tip(-1);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('.um')) { userMenu(false); $('[data-act=usr]')?.focus(); } });
app.addEventListener('submit', (e) => { e.preventDefault(); signIn(); });

export const wallet = new Wallet(); export const dock = new Dock();
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { paint(); wallet.paint(); dock.paint(dock.k); if (S.screen === 'home') { barsSet('home'); amounts(true, 0); roll($('#num'), true); tip(-1, true); } else if (S.screen === 'login') { barsSet('login'); mkWord(word(true)); sheetTo(0, 0); } else { barsSet('down'); wallet.place(true); } }, 120); });
addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'set') { if (m.theme) setTheme(m.theme); if (m.lang) setLang(m.lang); if (m.look) setLook(m.look); } if (m.type === 'play') play(m.scene); if (m.type === 'stop') play(null); if (m.type === 'tap') { play(null); const x = document.elementFromPoint(m.x, m.y); if (S.skip && app.classList.contains('locked')) S.skip(); else x?.closest('button,input,label,.bar')?.click(); } if (m.type === 'enter' && !S.busy) ({ home: enterHome, cards: enterCards, login: intro })[S.screen](); });

// ── start ──
E.ready = ['card-honey', ...[1, 2, 3, 4, 5].map((n) => 'shade' + n)].map((n) => Object.assign(new Image(), { src: pic(n) }));
await Promise.all([...E.ready.map((i) => i.decode().catch(() => {})), document.fonts.load('700 20px Jakarta'), document.fonts.load('700 20px Cairo', 'وافر'), ...$$('img', E.bars).map((i) => i.decode().catch(() => {}))]);
const sc0 = q.get('screen');
if (S.screen === 'login') { if (q.get('wait') === '1') { paint(); barsSet('login'); mkWord(word(true)); dock.hide(true); } else intro(); }
else if (S.screen === 'cards') enterCards(); else enterHome();
app.classList.add('up'); post({ type: 'ready' }); if (q.get('play')) play(q.get('play')); void sc0;
