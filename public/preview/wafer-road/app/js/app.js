import { T, TX, BARS, GOALS, day } from './copy.js';
import { $, $$, icon, money, fmt, clamp, EASE, Body, anim, arrive, digits, roll, reduced } from './core.js';
import { Dock } from './dock.js';
import { play } from './demo.js';
import { landEnter, landPaint, landScroll, pick, share } from './land.js';

const q = new URLSearchParams(location.search), root = document.documentElement, app = $('#app');
export const S = {
  theme: 'light', look: 'matte', lang: q.get('lang') === 'ar' ? 'ar' : 'en', embed: q.get('embed') === '1',
  screen: 'home', pick: -1,                                                      // this sample is the Home screen only
};
root.dataset.look = S.look;
export const pic = (n) => `img/${S.look === 'matte' ? 'm/' : ''}${n}.webp`;             // the same picture with glass or without
export const G = {}; export const t = () => T[S.lang]; export const rtl = () => S.lang === 'ar';
export const post = (m) => { if (parent !== window) parent.postMessage({ from: 'wafer', ...m }, location.origin); };
let sheetNow = 0;

app.innerHTML = `<div class="stage" id="stage"><div class="scroll" id="scroll"><div class="hero" id="hero"><div class="field"><i class="sun"></i></div><div class="hc" id="hc"></div><div class="land" id="land" dir="ltr"></div></div><section class="sheet" id="sheet"><div class="sc" id="sc"></div><div class="foot"></div></section></div><div class="lid" id="lid"></div></div><div class="scrim" id="scrim"></div><nav class="dock" id="dock"></nav><div class="toast" id="toast" role="status"></div><div class="finger" id="finger"></div>`;
export const E = Object.fromEntries(['stage', 'scroll', 'hero', 'land', 'hc', 'sheet', 'sc', 'lid', 'scrim', 'dock', 'toast', 'finger'].map((k) => [k, $('#' + k)]));

// ── sizes ──
export function measure() {
  G.W = app.clientWidth; G.H = app.clientHeight; const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;height:var(--safe)'; app.append(p); G.safe = p.offsetHeight; p.remove();
  const k = G.W / 393, low = G.H < 740;                                               // a short phone gives up some sky and the nearest stretch of the road, so the sheet still shows
  G.land = G.safe + (low ? 224 : 240) - 13 * k; G.hero = Math.round(clamp(G.H - (low ? 140 : 232), G.land + 270 * k, G.land + 332 * k));
  for (const [n, v] of [['--H', G.H], ['--hero', G.hero], ['--land', G.land], ['--k', k]]) app.style.setProperty(n, n === '--k' ? v.toFixed(4) : v.toFixed(1) + 'px'); app.style.setProperty('--back', ((G.W - 32) / G.W).toFixed(4));   // behind an open box the page steps back until it is narrower than the box
}

// ── what each screen says ──
export const hcHome = () => `<div class="greet"><span>${t().hello}</span><button class="round" data-act="soon" aria-label="${t().nav.bell}: 2">${icon('bell')}<span class="badge">2</span></button></div><div class="tot"><div class="k">${t().total}</div><div class="big" aria-label="6,960.00"><span class="money" dir="ltr" aria-hidden="true"><svg class="sar"><use href="#sar"/></svg><span id="num">${digits('6,960.00')}</span></span></div><div class="acts"><button class="btn btn-w" data-act="soon">${icon('plus')}${t().add}</button><button class="btn btn-g" data-act="soon">${t().wallet}</button></div></div>`;
const SEG = ['#a9d94f', '#7fce50', '#56c14c', '#38ac4a', '#238c40'];
const across = () => (rtl() ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]);
export const coll = () => `<section class="coll"><div class="row"><h2>${t().coll}</h2><span class="auto">${icon('zap')}${t().auto}</span></div><div class="sum"><div><div class="v">${money(29.5)}</div><div class="k2">${t().avail}</div></div><button class="btn btn-p" data-act="soon">${t().collect}</button></div><div class="q" id="q">${across().map((i) => `<i data-k="${i}" style="width:${BARS[i].s}%;--c:${SEG[i]}"></i>`).join('')}<b></b></div><div style="font-weight:650">${t().remain.replace('{m}', money(70.5))}</div><div class="k2" style="margin-top:2px">${t().eligible}</div></section>`;
export const goal = (g) => `<article class="goal"><div><h3>${g[S.lang]}</h3><div class="k2">${t().pgoal}</div><div class="k2 free">${icon('lock-open')}${t().open}</div><div class="pc"><bdi dir="ltr">${share(g)}<small>%</small></bdi></div><div class="am"><b>${money(g.now, 0)}</b> ${t().of} ${money(g.of, 0)}</div></div><span class="isle ${g.pic}"><img src="img/land/isle-${g.pic}.webp" alt="" draggable="false"></span><div class="way"><i style="--p:${g.now / g.of}"></i></div><button class="link" data-act="soon">${icon('plus')}${t().addFrom}</button></article>`;
export const goals = () => `<div class="head"><h2>${t().goals}</h2><button class="link" data-act="soon">${t().allGoals}</button></div><div class="goals">${GOALS.map(goal).join('')}<button class="goal new tap" data-act="soon"><span class="plus">${icon('plus')}</span><h3>${t().create}</h3><span class="k2">${t().createSub}</span></button></div>`;
export const more = () => `<div class="list"><button class="li" data-act="soon"><span class="ic">${icon('sparkles')}</span><span><span class="t">${t().potential}</span><br><span class="s">${t().opp}</span></span><span class="e">${money(6)}${icon('chevron-right', 'flip')}</span></button><button class="li" data-act="soon"><span class="ic g">${icon('flame')}</span><span><span class="t">${t().streak}</span><br><span class="s">${t().streakSub}</span></span><span class="e sm">${t().best}</span></button><button class="li" data-act="soon"><svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="70 100"/></svg><span><span class="t">${t().next}</span><br><span class="s">${money(10000, 0)}</span></span><span class="e">70%</span></button><div class="li"><span class="ic">${icon('gift')}</span><span><span class="t">${t().refer.replace('{m}', money(50))}</span><br><span class="s">${t().earned.replace('{m}', money(25))}</span></span><button class="code tap" data-act="copy" aria-label="${t().copy} SARA-7Q4"><span>SARA-7Q4</span>${icon('copy')}</button></div></div>`;
export const recent = () => `<div class="head"><h2>${t().recent}</h2><button class="link" data-act="soon">${t().viewAll}</button></div><div class="list tx">${TX.map((x, i) => `<button class="li" data-act="soon"><span class="mini"><i class="b${5 - i}" style="--p:${x.s / 9}"></i></span><span><span class="t">${x[S.lang]}</span><br><span class="s">${day(x.d, S.lang)}</span></span><span class="e"><div>${money(x.amt)}</div><div>${t().saving} ${fmt(x.s)}</div></span></button>`).join('')}</div>`;
function paint() {                                                              // fill the screen, no motion
  root.lang = S.lang; root.dir = t().dir; root.dataset.theme = S.theme; root.dataset.embed = S.embed ? 1 : 0; app.dataset.screen = S.screen; measure();
  E.hc.innerHTML = hcHome(); E.sc.innerHTML = coll() + goals() + more() + recent(); landPaint(); E.scroll.scrollTop = 0; ink(); post({ type: 'screen', v: S.screen });
}
const sheetDown = () => G.H - G.hero + 60;
const moved = (y) => (Math.abs(y) < 0.05 ? 'none' : `translateY(${y.toFixed(2)}px)`);
export function sheetTo(y, dur = 560, ease = EASE.drawer) { const a0 = sheetNow; sheetNow = y; E.sheet.getAnimations().forEach((a) => a.cancel()); E.sheet.style.transform = moved(y); if (dur && !reduced()) E.sheet.animate([{ transform: moved(a0) }, { transform: moved(y) }], { duration: dur, easing: ease }); }

// the light comes up behind the hill, the road fills up to where you are
export function enterHome() {
  S.screen = 'home'; paint(); app.dataset.lit = 1; anim($('.sun', E.hero), [{ opacity: 0, transform: 'translateY(34%)' }, { opacity: 1, transform: 'none' }], { duration: 1400, easing: 'cubic-bezier(.33,.8,.4,1)', fill: 'backwards' });
  sheetTo(sheetDown(), 0); sheetTo(0, 860); landEnter(sheetDown(), 860); arrive($$('.greet,.tot>*', E.hc), { gap: 55, delay: 60 }); arrive($$('.coll>*', E.sc), { delay: 240, gap: 45, y: 18 });
  $$('.q i', E.sc).forEach((x, i) => anim(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, delay: 460 + i * 70, fill: 'backwards' })); roll($('#num')); dock.show(); dock.mark('dash'); post({ type: 'settled' });
}
export const go = () => E.scroll.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });

// ── small things ──
let toastId = 0;
export const hush = () => { clearTimeout(toastId); E.toast.classList.remove('on'); };
export function toast(msg, ic = 'check') { E.toast.innerHTML = icon(ic) + `<span>${msg}</span>`; E.toast.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(() => E.toast.classList.remove('on'), 2300); }
export function ink() { const top = G.hero - E.scroll.scrollTop, under = top < G.safe * 0.6; E.lid.style.opacity = clamp((20 - top) / 16, 0, 1); const v = under || app.classList.contains('boxed') ? 'dark' : 'light'; if (v !== S.ink) { S.ink = v; post({ type: 'ink', ink: v }); } }
E.app = app; E.scroll.addEventListener('scroll', () => { const p = clamp(E.scroll.scrollTop / Math.max(1, G.hero - G.safe), 0, 1); E.hc.style.opacity = 1 - p * 1.1; E.hc.style.transform = `translateY(${-p * 26}px)`; landScroll(p); ink(); }, { passive: true });
function repaint(fn) {                                                          // theme or language: cross-fade the whole screen
  const go2 = () => { const y = E.scroll.scrollTop; fn(); const open = dock.k; paint(); dock.paint(open); roll($('#num'), true); E.scroll.scrollTop = y; };
  if (document.startViewTransition && !reduced() && !document.hidden) { const v = document.startViewTransition(go2); v.finished.catch(() => {}); v.ready.catch(() => {}); } else go2();
}
export const setTheme = () => {};                                                // one look only
export const setLang = (v) => v !== S.lang && repaint(() => { S.lang = v; post({ type: 'lang', v }); });

export const act = {
  soon: () => toast(t().soon, 'smartphone'), lang: () => setLang(S.lang === 'en' ? 'ar' : 'en'), home: go, copy: () => { navigator.clipboard?.writeText('SARA-7Q4').catch(() => {}); toast(t().copied); },
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); act[b.dataset.act]?.(b); return; }
  const g = e.target.closest('.land [data-g]'); if (g) { pick(+g.dataset.g); return; } if (S.pick >= 0) pick(-1);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.pick >= 0 && !dock.k) pick(-1); });

export const wallet = { def: 1, front: { look: 'honey', l4: '1010' }, get() { return this.front; } }; export const dock = new Dock();
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { paint(); dock.paint(dock.k); roll($('#num'), true); }, 120); });
addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'set') { if (m.lang) setLang(m.lang); } if (m.type === 'play') play(m.scene); if (m.type === 'stop') play(null); if (m.type === 'tap') { play(null); document.elementFromPoint(m.x, m.y)?.closest('button,input,label,.tag')?.click(); } if (m.type === 'enter') enterHome(); });

// ── start ──
E.ready = ['far', 'land', 'gold', 'home', 'car', 'case', 'plane', 'pin', 'sh-home', 'sh-car', 'sh-trip', 'sh-pin', ...[1, 2, 3, 4, 5].map((n) => 'tree' + n)].map((n) => Object.assign(new Image(), { src: `img/land/${n}.webp` }));
await Promise.all([...E.ready.map((i) => i.decode().catch(() => {})), document.fonts.load('700 20px Jakarta'), document.fonts.load('700 20px Cairo', 'وافر')]);
enterHome(); app.classList.add('up'); post({ type: 'ready' }); if (q.get('play')) play(q.get('play'));
