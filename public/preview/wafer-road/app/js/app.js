import { T, TX, BARS, GOALS, DONE, WHO, COLLECT, saved, ever, mark, milestone, day, late } from './copy.js';
import { $, $$, icon, money, fmt, clamp, EASE, Body, anim, arrive, digits, roll, reroll, reduced } from './core.js';
import { Dock } from './dock.js';
import { play } from './demo.js';
import { landEnter, landPaint, landScroll, landStop, landTouch, pick, share, turn, nearby, goalOf, meant } from './land.js';
import { enterGoals, loadGoals, name, quitGoals, refill, resizeGoals, touchGoals } from './goals.js';
import { addMoney, collect, walletBox } from './money.js';
import { touchTalk } from './talk.js';
import { wallet, cardActs, enterCards, loadCards, quitCards, resizeCards } from './cards.js';
import { enterLogin, loadLogin, loginActs, quitLogin, resizeLogin, signIn, sinkLogin, touchLogin } from './login.js';

const q = new URLSearchParams(location.search), root = document.documentElement, app = $('#app');
export const S = {
  theme: 'light', lang: q.get('lang') === 'ar' ? 'ar' : 'en', embed: q.get('embed') === '1',
  screen: 'home', pick: -1, page: 0,                                             // page: the stretch of the road on Home, 0 where you are, -1 what is completed
};
S.who = q.get('who') in WHO ? q.get('who') : S.lang === 'ar' ? 'man' : 'woman';          // on the road walks a man for a man and a woman for a woman; one of each is shown
export const me = () => WHO[S.who];
export const G = {}; export const t = () => T[S.lang]; export const rtl = () => S.lang === 'ar';
export const post = (m) => { if (parent !== window) parent.postMessage({ from: 'wafer', ...m }, location.origin); };
let sheetNow = 0;

app.innerHTML = `<div class="stage" id="stage"><div class="scroll" id="scroll"><div class="hero" id="hero"><div class="hc" id="hc"></div><div class="land" id="land" dir="ltr"></div><div class="turn" id="turn"><button class="pill2" id="prev" data-turn="-1"></button><button class="pill2" id="next" data-turn="1"></button></div></div><section class="sheet" id="sheet"><div class="sc" id="sc"></div><div class="foot"></div></section></div><div class="lid" id="lid"></div><div class="trail" id="trail" hidden></div><div class="wal" id="wal" hidden></div><div class="door" id="door" hidden></div></div><div class="scrim" id="scrim"></div><nav class="dock" id="dock"></nav><div class="toast" id="toast" role="status"></div><div class="finger" id="finger"></div>`;
export const E = Object.fromEntries(['stage', 'scroll', 'hero', 'land', 'turn', 'hc', 'sheet', 'sc', 'lid', 'trail', 'wal', 'door', 'scrim', 'dock', 'toast', 'finger'].map((k) => [k, $('#' + k)]));

// ── sizes ──
// the total stays inside its box, however much there is: with more digits it gets smaller
const fitBig = () => { const b = $('.big', E.hc), most = b.closest('.pot').clientWidth - 24; b.style.fontSize = ''; const w = b.firstElementChild.offsetWidth; if (most > 0 && w > most) b.style.fontSize = (parseFloat(getComputedStyle(b).fontSize) * most / w).toFixed(2) + 'px'; };
export function measure() {
  fitBig();
  G.W = app.clientWidth; G.H = app.clientHeight; const p = document.createElement('i'); p.style.cssText = 'position:absolute;visibility:hidden;height:var(--safe)'; app.append(p); G.safe = p.offsetHeight; p.remove();
  const k = G.W / 393, low = G.H < 740, short = G.H < 600, feet = 262 * k;            // a short phone gives up some sky, a very short one some of the header too; below the person's feet there is always room for the way on
  const top = $('.tot').offsetTop + $('.tot').offsetHeight; G.land = top + (short ? -7 : low ? -8 : 8) - 6 * k; G.hero = Math.round(clamp(G.H - (low ? 140 : 232), G.land + feet + 51, G.land + 332 * k)); G.turn = Math.min(G.hero, G.H - 86) - 48;
  E.turn.classList.toggle('tight', G.turn < G.land + feet + 2);
  for (const [n, v] of [['--H', G.H], ['--hero', G.hero], ['--land', G.land], ['--turn', G.turn], ['--k', k]]) app.style.setProperty(n, n === '--k' ? v.toFixed(4) : v.toFixed(1) + 'px'); app.style.setProperty('--back', ((G.W - 32) / G.W).toFixed(4));   // behind an open box the page steps back until it is narrower than the box
}

// ── what each screen says ──
const words = (i) => (i < 0 ? 'behind' : !GOALS.length ? (DONE.length ? 'allDone' : 'none') : !i && !saved() ? 'ready' : i % t().says.length), says = (i) => { const k = words(i), [h, p] = t().says[k] || t()[k]; return `<h1>${h}</h1><p>${p}</p>`; };
let saying = 0;
export function say(i) {                                                         // every stretch of the road has its own encouraging line
  const el = $('#says'), id = ++saying, k = String(words(i)); if (!el || el.dataset.i === k) return; const first = !el.dataset.i; el.dataset.i = k; if (first || reduced()) { el.innerHTML = says(i); return; }
  const a = el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 150, easing: EASE.out, fill: 'both' });
  a.finished.then(() => { a.cancel(); if (id !== saying) return; el.innerHTML = says(i); el.animate([{ opacity: 0, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE.out }); }, () => {});
}
export const hcHome = () => `<div class="greet"><span>${t().hello.replace('{n}', me()[S.lang])}</span><button class="round" data-act="soon" aria-label="${t().nav.bell}: 2">${icon('bell')}<span class="badge">2</span></button></div><div class="tot"><div class="says" id="says">${says(S.page)}</div><div class="mny"><div class="pot"><div class="k">${t().total}</div><div class="big" aria-label="${fmt(saved())}"><span class="money" dir="ltr" aria-hidden="true"><svg class="sar"><use href="#sar"/></svg><span id="num" data-v="${fmt(saved())}">${digits(fmt(saved()))}</span></span></div></div><div class="acts"><button class="btn btn-w" data-act="add">${icon('plus')}${t().add}</button><button class="btn btn-g" data-act="purse">${t().wallet}</button></div></div></div>`;
const SEG = ['#badf9f', '#98d06f', '#75c03f', '#529a26', '#2f7410'];
const across = () => (rtl() ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]);
// what the purchases have added up to. No card, and nothing is collected by itself; a card that was declined, and it waits for a look: nothing is lost
export const coll = () => {
  const l = t(), v = COLLECT.now, off = !wallet.def, bad = !off && COLLECT.bad, [c, ic, head] = off ? ['no', 'zap', l.autoOff] : bad ? ['hm', 'credit-card', l.check] : ['', 'zap', l.auto], to = (words) => `<button class="link" data-act="cards">${words}</button>`;
  const [a, b] = off ? [wallet.any ? l.offP : l.offP0, to(wallet.any ? l.nav.cards : l.addCard)] : bad ? [l.declined(COLLECT.bad), `<div class="k2" style="margin-top:2px">${l.retry}</div>${wallet.get(wallet.def)?.l4 === COLLECT.bad ? to(l.change) : ''}`] : [l.remain.replace('{m}', money(100 - v)), `<div class="k2" style="margin-top:2px">${v ? l.eligible : l.begin}</div>`];
  return `<section class="coll"><div class="row"><h2>${l.coll}</h2><span class="auto ${c}">${icon(ic)}${head}</span></div><div class="sum"><div><div class="v">${money(v)}</div><div class="k2">${l.avail}</div></div><button class="btn btn-p" data-act="collect" ${v ? '' : 'disabled'}>${l.collect}</button></div><div class="q" id="q">${v ? across().map((i) => `<i data-k="${i}" style="width:${BARS[i].s}%;--c:${SEG[i]}"></i>`).join('') : ''}<b></b></div><div style="font-weight:650">${a}</div>${b}</section>`;
};
const how = (g) => (g.hold ? ['pause', t().way.hold] : late(g) ? ['calendar', t().way.late, ' past'] : g.lock ? ['lock', t().way.locked] : ['lock-open', t().open]);          // one word about it: paused, overdue, locked or free
export const goal = (g, k) => `<article class="goal"><div><h3>${name(g)}</h3><div class="k2">${t().pgoal}</div>${(([ic, words, c = '']) => `<div class="k2 free${c}">${icon(ic)}${words}</div>`)(how(g))}<div class="pc"><bdi dir="ltr">${share(g)}<small>%</small></bdi></div><div class="am"><b>${money(g.now, 0)}</b> ${t().of} ${money(g.of, 0)}</div></div><span class="isle ${g.pic}"><img src="img/land/isle-${g.pic}.webp" alt="" draggable="false" loading="lazy"></span><div class="way"><i style="--p:${g.now / g.of}"></i></div><button class="link" data-act="give" data-k="${k}">${g.hold ? icon('play') + t().way.resume : icon('plus') + t().addFrom}</button></article>`;
export const goals = () => `<div class="head"><h2>${t().goals}</h2><button class="link" data-act="goals">${t().allGoals}</button></div><div class="goals">${GOALS.map(goal).join('')}<button class="goal new tap" data-act="newgoal"><span class="plus">${icon('plus')}</span><h3>${t().create}</h3><span class="k2">${t().createSub}</span></button></div>`;
// how far the next milestone is; after the last one it stays reached
const stone = () => { const m = mark(), p = m ? Math.min(99, Math.round((ever() / m) * 100)) : 100; return `<button class="li" data-act="soon"><svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${p} 100"/></svg><span><span class="t">${m ? t().next : t().made}</span><br><span class="s">${money(m || 10000, 0)}</span></span><span class="e">${m ? p + '%' : `<i class="tick">${icon('check')}</i>`}</span></button>`; };
export const more = () => `<div class="list"><button class="li" data-act="soon"><span class="ic">${icon('sparkles')}</span><span><span class="t">${t().potential}</span><br><span class="s">${t().opp}</span></span><span class="e">${money(6)}${icon('chevron-right', 'flip')}</span></button><button class="li" data-act="soon"><span class="ic g">${icon('flame')}</span><span><span class="t">${t().streak}</span><br><span class="s">${t().streakSub}</span></span><span class="e sm">${t().best}</span></button>${stone()}<div class="li"><span class="ic">${icon('gift')}</span><span><span class="t">${t().refer.replace('{m}', money(50))}</span><br><span class="s">${t().earned.replace('{m}', money(25))}</span></span><button class="code tap" data-act="copy" aria-label="${t().copy} ${me().code}"><span>${me().code}</span>${icon('copy')}</button></div></div>`;
export const recent = () => `<div class="head"><h2>${t().recent}</h2><button class="link" data-act="soon">${t().viewAll}</button></div><div class="list tx">${TX.map((x) => `<button class="li" data-act="soon"><span class="ic">${icon(x.ic)}</span><span><span class="t">${x[S.lang]}</span><br><span class="s">${day(x.d, S.lang)}</span></span><span class="e"><div>${money(x.amt)}</div><div>${t().saving} ${fmt(x.s)}</div></span></button>`).join('')}</div>`;
function base() {
  root.lang = S.lang; root.dir = t().dir; root.dataset.theme = S.theme; root.dataset.embed = S.embed ? 1 : 0; app.dataset.screen = S.screen; app.classList.toggle('low', app.clientHeight < 740); app.classList.toggle('lean', app.clientHeight < 690); app.classList.toggle('short', app.clientHeight < 600);
}
const under = () => coll() + goals() + more() + recent();
let glad = 0; const cheer = () => { milestone(true); clearTimeout(glad); glad = setTimeout(() => { const m = S.screen === 'home' && !dock.k && milestone(); if (m) toast(t().madeT(money(m, 0)), 'star'); }, 700); };                // a milestone has been passed: it is said once, on Home, when the digits have turned
// Money has come or gone while Home is open: everything on it as it is now. The total waits until the box in front of it has closed, then its digits turn. all: the goals have changed as well
export function recount(all) {
  if (S.screen === 'goals') return refill(); if (S.screen !== 'home') return; E.sc.innerHTML = under(); if (all) { $('#says').dataset.i = ''; landPaint(); } else E.land.classList.toggle('bare', !saved());
  const f = () => { if (S.screen !== 'home') return; const n = $('#num'), v = fmt(saved()); say(S.page); cheer(); if (n.dataset.v === v) return; n.dataset.v = v; n.closest('.big').setAttribute('aria-label', v); reroll(n, v); fitBig(); }; if (dock.k) dock.after = f; else f();
}
const build = () => { E.hc.innerHTML = hcHome(); measure(); GOALS.concat(DONE).forEach((g) => { delete g.plus; }); E.sc.innerHTML = under(); landPaint(); };
function paint(top) {                                                           // fill Home, no motion. top: it is built already, and this is where its page begins
  base(); if (top) G.hero = top; else { unlay(); build(); } E.scroll.scrollTop = 0; ink(); post({ type: 'screen', v: S.screen }); cheer();
}
// After signing in Home is built and painted at a moment when nothing moves but the bar in the button: a phone needs a good tenth of a second for it. It lies in front of the opening then, not to be seen (class "set" in login.css), and when it opens it only has to move. If the phone is turned or the language changes in between, it is built anew
let laid = 0; const unlay = () => { laid = 0; app.classList.remove('set'); };
export function layHome() { if (S.screen !== 'login' || reduced()) return; const top = G.hero; S.page = 0; build(); laid = G.hero; G.hero = top; E.scroll.style.visibility = ''; app.classList.add('set'); }
const sheetDown = () => G.H - G.hero + 60;
const moved = (y) => `translateY(${y.toFixed(2)}px)`;          // never none, see land.css
export function sheetTo(y, dur = 560, ease = EASE.drawer) { const a0 = sheetNow; sheetNow = y; E.sheet.getAnimations().forEach((a) => a.cancel()); E.sheet.style.transform = moved(y); if (dur && !reduced()) E.sheet.animate([{ transform: moved(a0) }, { transform: moved(y) }], { duration: dur, easing: ease }); }

// ── from page to page ──
const leave = { goals: quitGoals, cards: quitCards, login: quitLogin, '': () => { E.door.hidden = true; } }, enter = { goals: enterGoals, cards: enterCards, login: enterLogin }, LAYER = { goals: 'trail', cards: 'wal', login: 'door' }; let homeY = 0;
// every page but Home is a layer of its own above it: the new one fades in on top of whatever was open, back to Home the old one fades out
export function layer(k) {
  sunk?.(); unlay(); const el = E[LAYER[k]], first = !app.dataset.screen; for (const n of Object.values(LAYER)) E[n].style.zIndex = n === LAYER[k] ? 6 : 5; el.getAnimations().forEach((a) => a.cancel()); el.hidden = false; app.dataset.screen = k; if (!first) anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'none' }); setTimeout(() => { if (S.screen === k) { E.scroll.style.visibility = 'hidden'; E.scroll.scrollTop = 0; ink(); } }, reduced() ? 170 : 200);
}
export function unlayer(k, after) {
  const el = E[LAYER[k]], gone = () => { if (S.screen === k) return; el.hidden = true; el.innerHTML = ''; after(); }; if (S.screen !== 'home') { setTimeout(gone, 240); return; } E.scroll.style.visibility = ''; const a = anim(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }); a.finished.then(() => { gone(); a.cancel(); }, () => {});       // cancelled by hand: a browser may forget a finished movement but not what it did, and then the page would come back see-through
}
// The opening does not fade away in front of Home: it goes behind it, and Home rises over it. Whatever is opened meanwhile ends that at once
let sunk = null;
export function behind(k, ms, after) {
  const el = E[LAYER[k]]; let id = 0; E.scroll.style.visibility = ''; el.style.zIndex = 0; app.classList.add('over'); unlay();
  sunk = () => { clearTimeout(id); sunk = null; app.classList.remove('over'); after(); if (S.screen !== k) { el.hidden = true; el.innerHTML = ''; } }; id = setTimeout(() => sunk?.(), ms);
}
export function visit(to, o = {}) {
  const was = S.screen; if (to === was) return; hush(); if (was === 'home') { homeY = E.scroll.scrollTop; S.screen = to; landStop(); } else { S.screen = to; leave[was]?.(); } if (to !== 'home') return enter[to](o);
  S.page = 0; paint(); landStop(); roll($('#num'), true); const y = o.back ? homeY : 0; E.scroll.scrollTop = y; ink(); dock.show(); dock.mark('dash');                       // back on Home: everything is up to date, and it is where you left it
}
export function enterHome(stands) {                                             // stands: layHome() has built it
  const was = S.screen, up = was === 'login' && !reduced(), ms = up ? 960 : 860, ease = up ? EASE.rise : EASE.drawer, wait = up ? 200 : 0; S.screen = 'home'; if (was !== 'home' && !up) leave[was]?.(); S.page = 0; paint(stands && laid); const down = up ? sinkLogin(ms, ease) : sheetDown();          // after the opening nobody has touched anything: the hill begins gently, and what arrives on it waits for it
  sheetTo(down, 0); sheetTo(0, ms, ease); landEnter(down, ms, ease, wait); arrive($$('.greet,.says,.pot,.acts', E.hc), { gap: 55, delay: up ? 190 : 60 }); arrive($$('.coll>*', E.sc), { delay: 240 + wait, gap: 45, y: 18 });
  $$('.q i', E.sc).forEach((x, i) => anim(x, [{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 420, delay: 460 + wait + i * 70, fill: 'backwards' })); roll($('#num')); dock.show(wait); dock.mark('dash'); post({ type: 'settled' });
}
export function atHome() {                                                      // Home from its beginning, already standing
  if (S.screen !== 'home') { visit('home'); return; } S.page = 0; paint(); landStop(); roll($('#num'), true); dock.show(); dock.mark('dash');
}
export const go = () => E.scroll.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' });

// ── small things ──
let toastId = 0;
export const hush = () => { clearTimeout(toastId); E.toast.classList.remove('on'); };
export function toast(msg, ic = 'check') { E.toast.innerHTML = icon(ic) + `<span>${msg}</span>`; E.toast.classList.add('on'); clearTimeout(toastId); toastId = setTimeout(() => E.toast.classList.remove('on'), 2300); }
// A box that only hides what is too wide can still be pushed aside by the browser when something in it is brought into view, and it stays like that. The pages say clip, which rules it out; where a browser does not know that yet they go back at once
addEventListener('scroll', ({ target: x }) => { if (!x.matches) return; if (x.scrollLeft && !x.matches('.goals,.g-minis,.t-chips,input')) x.scrollLeft = 0; if (x.scrollTop && x.matches('.app,.stage,.trail,.wal,.door')) x.scrollTop = 0; }, true);
export function ink() { const top = G.hero - E.scroll.scrollTop, under = top < G.safe * 0.6; E.lid.style.opacity = clamp((20 - top) / 16, 0, 1); const v = app.classList.contains('boxed') ? 'back' : under ? 'cream' : 'green'; if (v !== S.edge) { S.edge = v; post({ type: 'edge', v }); } }   // the colour at the very top, for the phone's own bar
E.app = app; E.scroll.addEventListener('scroll', () => { const p = clamp(E.scroll.scrollTop / Math.max(1, G.hero - G.safe), 0, 1); E.hc.style.opacity = 1 - p * 1.1; E.hc.style.transform = `translateY(${-p * 26}px)`; landScroll(p); ink(); }, { passive: true });
function repaint(fn) {                                                          // theme or language: cross-fade the whole screen
  const go2 = () => { const y = E.scroll.scrollTop; fn(); const open = dock.k; anew(); dock.paint(open); E.scroll.scrollTop = y; };
  if (document.startViewTransition && !reduced() && !document.hidden) { const v = document.startViewTransition(go2); v.finished.catch(() => {}); v.ready.catch(() => {}); } else go2();
}
const other = { goals: resizeGoals, cards: resizeCards, login: resizeLogin }, anew = () => { unlay(); if (S.screen === 'home') { paint(); roll($('#num'), true); } else { base(); E.hc.innerHTML = hcHome(); measure(); other[S.screen]?.(); } };        // the page you are on, laid out and written anew
export const setLang = (v) => v !== S.lang && repaint(() => { S.lang = v; post({ type: 'lang', v }); });
export const setWho = (v) => v !== S.who && repaint(() => { S.who = v; });

export const act = {
  soon: () => toast(t().soon, 'smartphone'), lang: () => setLang(S.lang === 'en' ? 'ar' : 'en'), home: go, copy: () => { navigator.clipboard?.writeText(me().code).catch(() => {}); toast(t().copied); },
  back: () => visit('home', { back: true }), signin: signIn, ...cardActs, ...loginActs, goals: () => visit('goals'), newgoal: () => visit('goals', { talk: true }), talk: () => visit('goals', { at: nearby(), talk: 'near' }), give: (b) => { const g = GOALS[+b.dataset.k]; visit('goals', { at: g, [g.hold ? 'go' : 'money']: true }); },
  add: () => addMoney(), purse: () => walletBox(true), collect: () => collect(), cards: () => visit('cards'),
};
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { e.preventDefault(); act[b.dataset.act]?.(b); return; }
  const n = e.target.closest('[data-turn]'); if (n) { turn(S.page + +n.dataset.turn, { tap: true }); return; }
  const g0 = e.target.closest('.land [data-g]'), g = g0 && e.detail ? meant(g0, e.clientX, e.clientY) : g0; if (g) { const k = +g.dataset.g; g.classList.contains('tag') && g.dataset.on === '2' ? visit('goals', { at: goalOf(k) }) : pick(k); return; } if (S.pick >= 0) pick(-1);
});
addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.pick >= 0 && !dock.k) pick(-1); });

export { wallet }; export const dock = new Dock(); landTouch(); touchGoals(); touchTalk(); touchLogin();
let rs = 0; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { if (app.clientWidth === G.W && app.clientHeight === G.H) return; anew(); dock.paint(dock.k, true); }, 120); });
addEventListener('message', (e) => { if (e.origin !== location.origin || !e.data) return; const m = e.data; if (m.type === 'set') { if (m.lang) setLang(m.lang); } if (m.type === 'play') play(m.scene); if (m.type === 'stop') play(null); if (m.type === 'tap') { play(null); document.elementFromPoint(m.x, m.y)?.closest('button,input,label,.tag,.has-eye')?.click(); } if (m.type === 'enter') enterHome(); });

// ── start ──
const kept = [], load = (...n) => Promise.all(n.map((x) => { const i = Object.assign(new Image(), { src: `img/land/${x}.webp` }); kept.push(i); return i.decode().catch(() => {}); }));
let first; export const homeReady = () => (first ||= load('land', 'gold', 'home', 'car', 'case', 'plane', 'sh-home', 'sh-car', 'sh-trip', S.who, S.who + '-go', 'sh-' + S.who, 'tree1', 'tree2', 'tree3', 'tree4', 'tree5'));
const door = q.get('screen') === 'login';                                         // the page around it can hold the opening back (wait=1) until both phones are ready
if (door) { S.screen = ''; E.door.hidden = false; loadLogin(); } await Promise.all([!door ? homeReady() : q.get('wait') === '1' ? loadLogin() : 0, document.fonts.load('700 20px Jakarta'), document.fonts.load('700 20px Cairo', 'وافر')]);
if (door) { base(); E.hc.innerHTML = hcHome(); measure(); if (q.get('wait') !== '1') visit('login'); } else enterHome(); app.classList.add('up'); post({ type: 'ready' }); if (q.get('play')) play(q.get('play')); if (door) await loadLogin(); await homeReady();
// the next stretches and the other person, once the first screen stands
const twin = S.who === 'man' ? 'woman' : 'man'; await load(S.who + '-side', 'landb', 'goldb', 'gift', 'cap', 'umrah', 'fund', 'camp', 'bike', 'sofa', 'sh-gift', 'sh-cap', 'sh-umrah', 'sh-fund', 'sh-camp', 'sh-bike', 'sh-sofa'); E.all = true; $$('[data-src]', E.land).forEach((x) => { x.src = x.dataset.src; x.removeAttribute('data-src'); }); post({ type: 'all' });
loadGoals(); loadCards(); load(twin, twin + '-go', twin + '-side', 'sh-' + twin);
