import { T, TX, BARS, GOALS, WHO, SAVED, NEXT, day } from './copy.js';
import { $, $$, icon, money, fmt, clamp, EASE, Body, anim, arrive, digits, roll, reduced } from './core.js';
import { Dock } from './dock.js';
import { play } from './demo.js';
import { landEnter, landPaint, landScroll, landTouch, pick, share, turn } from './land.js';

const q = new URLSearchParams(location.search), root = document.documentElement, app = $('#app');
export const S = {
  theme: 'light', lang: q.get('lang') === 'ar' ? 'ar' : 'en', embed: q.get('embed') === '1',
  screen: 'home', pick: -1, page: 0,                                             // this sample is the Home screen only; page: the stretch of the road, 0 where you are, -1 what is completed
};
S.who = q.get('who') in WHO ? q.get('who') : S.lang === 'ar' ? 'man' : 'woman';          // on the road walks a man for a man and a woman for a woman; one of each is shown
export const me = () => WHO[S.who];
export const G = {}; export const t = () => T[S.lang]; export const rtl = () => S.lang === 'ar';
export const post = (m) => { if (parent !== window) parent.postMessage({ from: 'wafer', ...m }, location.origin); };
let sheetNow = 0;

app.innerHTML = `<div class="stage" id="stage"><div class="scroll" id="scroll"><div class="hero" id="hero"><div class="hc" id="hc"></div><div class="land" id="land" dir="ltr"></div><div class="turn" id="turn"><button class="pill2" id="prev" data-turn="-1"></button><button class="pill2" id="next" data-turn="1"></button></div></div><section class="sheet" id="sheet"><div class="sc" id="sc"></div><div class="foot"></div></section></div><div class="lid" id="lid"></div></div><div class="scrim" id="scrim"></div><nav class="dock" id="dock"></nav><div class="toast" id="toast" role="status"></div><div class="finger" id="finger"></div>`;
export const E = Object.fromEntries(['stage', 'scroll', 'hero', 'land', 'turn', 'hc', 'sheet', 'sc', 'lid', 'scrim', 'dock', 'toast', 'finger'].map((k) => [k, $('#' + k)]));

// ── sizes ──
export function measure() {
  G.W = app.clientWidth; G.H = app.clientHeight; const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;height:var(--safe)'; app.append(p); G.safe = p.offsetHeight; p.remove();
  const k = G.W / 393, low = G.H < 740, short = G.H < 600, feet = 262 * k;            // a short phone gives up some sky, a very short one some of the header too; below the person's feet there is always room for the way on
  const top = $('.tot').offsetTop + $('.tot').offsetHeight; G.land = top + (short ? -7 : low ? -8 : 8) - 6 * k; G.hero = Math.round(clamp(G.H - (low ? 140 : 232), G.land + feet + 51, G.land + 332 * k)); G.turn = Math.min(G.hero, G.H - 86) - 48;
  E.turn.classList.toggle('tight', G.turn < G.land + feet + 2);
  for (const [n, v] of [['--H', G.H], ['--hero', G.hero], ['--land', G.land], ['--turn', G.turn], ['--k', k]]) app.style.setProperty(n, n === '--k' ? v.toFixed(4) : v.toFixed(1) + 'px'); app.style.setProperty('--back', ((G.W - 32) / G.W).toFixed(4));   // behind an open box the page steps back until it is narrower than the box
}

// ── what each screen says ──
const says = (i) => { const [h, p] = i < 0 ? t().behind : t().says[i % t().says.length]; return `<h1>${h}</h1><p>${p}</p>`; };
let saying = 0;
export function say(i) {                                                         // every stretch of the road has its own encouraging line
  const el = $('#says'), id = ++saying; if (!el || el.dataset.i === String(i)) return; const first = !el.dataset.i; el.dataset.i = i; if (first || reduced()) { el.innerHTML = says(i); return; }
  const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 150, easing: EASE.out, fill: 'both' });
  a.finished.then(() => { a.cancel(); if (id !== saying) return; el.innerHTML = says(i); el.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE.out }); }, () => {});
}
export const hcHome = () => `<div class="greet"><span>${t().hello.replace('{n}', me()[S.lang])}</span><button class="round" data-act="soon" aria-label="${t().nav.bell}: 2">${icon('bell')}<span class="badge">2</span></button></div><div class="tot"><div class="says" id="says">${says(S.page)}</div><div class="mny"><div class="pot"><div class="k">${t().total}</div><div class="big" aria-label="${fmt(SAVED)}"><span class="money" dir="ltr" aria-hidden="true"><svg class="sar"><use href="#sar"/></svg><span id="num">${digits(fmt(SAVED))}</span></span></div></div><div class="acts"><button class="btn btn-w" data-act="soon">${icon('plus')}${t().add}</button><button class="btn btn-g" data-act="soon">${t().wallet}</button></div></div></div>`;
const SEG = ['#badf9f', '#98d06f', '#75c03f', '#529a26', '#2f7410'];
const across = () => (rtl() ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]);
export const coll = () => `<section class="coll"><div class="row"><h2>${t().coll}</h2><span class="auto">${icon('zap')}${t().auto}</span></div><div class="sum"><div><div class="v">${money(29.5)}</div><div class="k2">${t().avail}</div></div><button class="btn btn-p" data-act="soon">${t().collect}</button></div><div class="q" id="q">${across().map((i) => `<i data-k="${i}" style="width:${BARS[i].s}%;--c:${SEG[i]}"></i>`).join('')}<b></b></div><div style="font-weight:650">${t().remain.replace('{m}', money(70.5))}</div><div class="k2" style="margin-top:2px">${t().eligible}</div></section>`;
export const goal = (g) => `<article class="goal"><div><h3>${g[S.lang]}</h3><div class="k2">${t().pgoal}</div><div class="k2 free">${icon('lock-open')}${t().open}</div><div class="pc"><bdi dir="ltr">${share(g)}<small>%</small></bdi></div><div class="am"><b>${money(g.now, 0)}</b> ${t().of} ${money(g.of, 0)}</div></div><span class="isle ${g.pic}"><img src="img/land/isle-${g.pic}.webp" alt="" draggable="false" loading="lazy"></span><div class="way"><i style="--p:${g.now / g.of}"></i></div><button class="link" data-act="soon">${icon('plus')}${t().addFrom}</button></article>`;
export const goals = () => `<div class="head"><h2>${t().goals}</h2><button class="link" data-act="soon">${t().allGoals}</button></div><div class="goals">${GOALS.map(goal).join('')}<button class="goal new tap" data-act="soon"><span class="plus">${icon('plus')}</span><h3>${t().create}</h3><span class="k2">${t().createSub}</span></button></div>`;
export const more = () => `<div class="list"><button class="li" data-act="soon"><span class="ic">${icon('sparkles')}</span><span><span class="t">${t().potential}</span><br><span class="s">${t().opp}</span></span><span class="e">${money(6)}${icon('chevron-right', 'flip')}</span></button><button class="li" data-act="soon"><span class="ic g">${icon('flame')}</span><span><span class="t">${t().streak}</span><br><span class="s">${t().streakSub}</span></span><span class="e sm">${t().best}</span></button><button class="li" data-act="soon"><svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${Math.round((SAVED / NEXT) * 100)} 100"/></svg><span><span class="t">${t().next}</span><br><span class="s">${money(NEXT, 0)}</span></span><span class="e">${Math.round((SAVED / NEXT) * 100)}%</span></button><div class="li"><span class="ic">${icon('gift')}</span><span><span class="t">${t().refer.replace('{m}', money(50))}</span><br><span class="s">${t().earned.replace('{m}', money(25))}</span></span><button class="code tap" data-act="copy" aria-label="${t().copy} ${me().code}"><span>${me().code}</span>${icon('copy')}</button></div></div>`;
export const recent = () => `<div class="head"><h2>${t().recent}</h2><button class="link" data-act="soon">${t().viewAll}</button></div><div class="list tx">${TX.map((x) => `<button class="li" data-act="soon"><span class="ic">${icon(x.ic)}</span><span><span class="t">${x[S.lang]}</span><br><span class="s">${day(x.d, S.lang)}</span></span><span class="e"><div>${money(x.amt)}</div><div>${t().saving} ${fmt(x.s)}</div></span></button>`).join('')}</div>`;
function paint() {                                                              // fill the screen, no motion
  root.lang = S.lang; root.dir = t().dir; root.dataset.theme = S.theme; root.dataset.embed = S.embed ? 1 : 0; app.dataset.screen = S.screen; app.classList.toggle('low', app.clientHeight < 740); app.classList.toggle('lean', app.clientHeight < 690); app.classList.toggle('short', app.clientHeight < 600); E.hc.innerHTML = hcHome(); measure();
  E.sc.innerHTML = coll() + goals() + more() + recent(); landPaint(); E.scroll.scrollTop = 0; ink(); post({ type: 'screen', v: S.screen });
}
const sheetDown = () => G.H - G.hero + 60;
const moved = (y) => (Math.abs(y) < 0.05 ? 'none' : `translateY(${y.toFixed(2)}px)`);
export function sheetTo(y, dur = 560, ease = EASE.drawer) { const a0 = sheetNow; sheetNow = y; E.sheet.getAnimations().forEach((a) => a.cancel()); E.sheet.style.transform = moved(y); if (dur && !reduced()) E.sheet.animate([{ transform: moved(a0) }, { transform: moved(y) }], { duration: dur, easing: ease }); }

export function enterHome() {
  S.screen = 'home'; S.page = 0; paint();
  sheetTo(sheetDown(), 0); sheetTo(0, 860); landEnter(sheetDown(), 860); arrive($$('.greet,.says,.pot,.acts', E.hc), { gap: 55, delay: 60 }); arrive($$('.coll>*', E.sc), { delay: 240, gap: 45, y: 18 });
  $$('.q i', E.sc).forEach((x, i) => anim(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, delay: 460 + i * 70, fill: 'backwards' })); roll($('#num')); dock.show(); dock.mark('dash'); post({ type: 'settled' });
}
export const go = () => E.scroll.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });

// ── small things ──
let toastId = 0;
export const hush = () => { clearTimeout(toastId); E.toast.classList.remove('on'); };
export function toast(msg, ic = 'check') { E.toast.innerHTML = icon(ic) + `<span>${msg}</span>`; E.toast.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(() => E.toast.classList.remove('on'), 2300); }
export function ink() { const top = G.hero - E.scroll.scrollTop, under = top < G.safe * 0.6; E.lid.style.opacity = clamp((20 - top) / 16, 0, 1); const v = under || app.classList.contains('boxed') ? 'cream' : 'green'; if (v !== S.edge) { S.edge = v; post({ type: 'edge', v }); } }   // the colour at the very top, for the phone's own bar
E.app = app; E.scroll.addEventListener('scroll', () => { const p = clamp(E.scroll.scrollTop / Math.max(1, G.hero - G.safe), 0, 1); E.hc.style.opacity = 1 - p * 1.1; E.hc.style.transform = `translateY(${-p * 26}px)`; landScroll(p); ink(); }, { passive: true });
function repaint(fn) {                                                          // theme or language: cross-fade the whole screen
  const go2 = () => { const y = E.scroll.scrollTop; fn(); const open = dock.k; paint(); dock.paint(open); roll($('#num'), true); E.scroll.scrollTop = y; };
  if (document.startViewTransition && !reduced() && !document.hidden) { const v = document.startViewTransition(go2); v.finished.catch(() => {}); v.ready.catch(() => {}); } else go2();
}
export const setLang = (v) => v !== S.lang && repaint(() => { S.lang = v; post({ type: 'lang', v }); });
export const setWho = (v) => v !== S.who && repaint(() => { S.who = v; });

export const act = {
  soon: () => toast(t().soon, 'smartphone'), lang: () => setLang(S.lang === 'en' ? 'ar' : 'en'), home: go, copy: () => { navigator.clipboard?.writeText(me().code).catch(() => {}); toast(t().copied); },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); act[b.dataset.act]?.(b); return; }
  const n = e.target.closest('[data-turn]'); if (n) { turn(S.page + +n.dataset.turn, { tap: true }); return; }
  const g = e.target.closest('.land [data-g]'); if (g) { pick(+g.dataset.g); return; } if (S.pick >= 0) pick(-1);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.pick >= 0 && !dock.k) pick(-1); });

export const wallet = { def: 1, front: { look: 'honey', l4: '1010' }, get() { return this.front; } }; export const dock = new Dock(); landTouch();
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (app.clientWidth === G.W && app.clientHeight === G.H) return; paint(); dock.paint(dock.k); roll($('#num'), true); }, 120); });
addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'set') { if (m.lang) setLang(m.lang); } if (m.type === 'play') play(m.scene); if (m.type === 'stop') play(null); if (m.type === 'tap') { play(null); document.elementFromPoint(m.x, m.y)?.closest('button,input,label,.tag')?.click(); } if (m.type === 'enter') enterHome(); });

// ── start ──
const kept = [], load = (...n) => Promise.all(n.map((x) => { const i = Object.assign(new Image(), { src: `img/land/${x}.webp` }); kept.push(i); return i.decode().catch(() => {}); }));
await Promise.all([load('land', 'gold', 'home', 'car', 'case', 'plane', 'sh-home', 'sh-car', 'sh-trip', S.who, S.who + '-go', 'sh-' + S.who, 'tree1', 'tree2', 'tree3', 'tree4', 'tree5'), document.fonts.load('700 20px Jakarta'), document.fonts.load('700 20px Cairo', 'وافر')]);
enterHome(); app.classList.add('up'); post({ type: 'ready' }); if (q.get('play')) play(q.get('play'));
// the next stretches and the other person, once the first screen stands
const other = S.who === 'man' ? 'woman' : 'man'; await load(S.who + '-side', 'landb', 'goldb', 'gift', 'cap', 'umrah', 'fund', 'camp', 'bike', 'sofa', 'sh-gift', 'sh-cap', 'sh-umrah', 'sh-fund', 'sh-camp', 'sh-bike', 'sh-sofa'); E.all = true; $$('[data-src]', E.land).forEach((x) => { x.src = x.dataset.src; x.removeAttribute('data-src'); }); post({ type: 'all' });
load(other, other + '-go', other + '-side', 'sh-' + other);
