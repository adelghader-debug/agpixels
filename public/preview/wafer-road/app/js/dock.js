// The tab bar. Tapping a tab grows the bar itself into a box with everything that belongs to that tab.
import { S, G, E, t, rtl, act, go, visit, wallet, toast, hush, setLang, setWho, me, ink } from './app.js';
import { walletBox } from './money.js';
import { GOALS, saved } from './copy.js';
import { $, $$, icon, money, Body, EASE, anim, arrive, reduced, soft, keyed } from './core.js';
const TABS = [['dash', 'layout-dashboard'], ['tx', 'arrow-left-right'], ['sav', 'wallet'], ['me', 'circle-user-round']];

export class Dock {
  constructor() {
    this.cur = 'dash'; this.k = null; E.dock.setAttribute('aria-label', t().nav.main); E.dock.innerHTML = '<div class="glass" id="glass"><div class="pill" id="pill"></div><div class="tabs" id="tabs"></div><div class="grab"></div></div>'; this.glass = $('#glass'); this.tabs = $('#tabs');
    this.h = new Body({ h: 70, y: 0 }, (p) => { this.glass.style.height = Math.max(60, p.h) + 'px'; E.dock.style.transform = `translate3d(0,${p.y}px,0)`; }); this.p = new Body({ x: 0 }, (p) => { $('#pill').style.transform = `translate3d(${p.x}px,0,0)`; });
    E.dock.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { this.tap(b.dataset.tab); return; } const g = e.target.closest('[data-go]'); if (g) this.leave(g.dataset.go); });
    E.scrim.addEventListener('click', () => this.close()); addEventListener('keydown', (e) => { if (e.key !== 'Escape' || !this.k) return; const k = this.k, inside = this.glass.contains(document.activeElement); this.close().then(() => inside && k !== 'own' && $(`[data-tab=${k}]`)?.focus({ preventScroll: true })); }); this.drag();
  }
  tap(k) { if (this.k === k) this.leave(k === 'dash' ? 'home' : 'soon'); else this.open(k); }
  leave(where) { if (where === 'wallet') return walletBox(true); const tab = { home: 'dash', goals: 'sav', cards: 'sav', login: 'dash' }[where]; if (tab) this.cur = tab; this.close(); if (!tab) { toast(t().soon, 'smartphone'); return; } if (where !== S.screen) visit(where); else if (where === 'home') go(); }

  // ── what is inside each box: only pages the app already has. A page with something to show puts it on its tile. ──
  body(k) {
    const n = t().nav, f = wallet.get(wallet.def) || wallet.front, go2 = icon('chevron-right', 'go2 flip');
    const main = (ic, name, to, x = '') => `<button class="tile main" data-go="${to}">${icon(ic)}<b>${name}</b>${x}${go2}</button>`;
    const obj = (name, to, thing, note = '') => `<button class="tile obj" data-go="${to}"><b>${name}</b>${note ? `<small>${note}</small>` : ''}<span class="ob" aria-hidden="true">${thing}</span></button>`;
    const row = (ic, name, to, x = '', c = '') => `<button class="rw ${c}" data-go="${to}">${icon(ic, c ? 'flip' : '')}<b>${name}</b>${x || (c ? '' : go2)}</button>`;
    const flat = (name, set) => `<div class="tile flat"><b>${name}</b><span class="sw">${set}</span></div>`, opt = (v, on, face, label = '') => `<button data-set="${v}" class="${on ? 'on' : ''}" aria-pressed="${on}" ${label}>${face}</button>`;
    const box = (top, two, ...rows) => `<div class="tiles">${top}${two}<div class="rows">${rows.join('')}</div></div>`;
    if (k === 'dash') return box(main('layout-dashboard', n.dash, 'home'),
      obj(n.ach, 'soon', `<span class="rg"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16.5"/><circle cx="20" cy="20" r="16.5" pathLength="100" stroke-dasharray="85.7 100"/></svg>${icon('flame')}</span>`, t().streak) + obj(n.ref, 'soon', `<span class="tk" dir="ltr">${me().code}</span>`),
      row('bell', n.bell, 'soon', '<span class="dot">2</span>'));
    if (k === 'tx') return box(main('arrow-left-right', n.tx, 'soon'), obj(n.st, 'soon', '<span class="pp"></span>') + obj(n.inv, 'soon', '<span class="pp rc"></span>'), row('shopping-bag', n.buy, 'soon'), row('building-2', n.bank, 'soon'));
    if (k === 'sav') return box(main('wallet', n.sav, 'soon', money(saved())),
      obj(n.goals, 'goals', GOALS.slice(0, 3).map((g) => `<span class="gp ${g.pic}"><img src="img/land/isle-${g.pic}.webp" alt=""></span>`).join('')) + obj(n.cards, 'cards', f ? `<span class="cd ${f.look}"><span class="pan" dir="ltr"><i></i>${f.l4}</span></span>` : ''),
      row('zap', n.set, 'soon'), row('circle-arrow-up', n.withdraw, 'wallet'));
    return box(main('circle-user-round', n.me, 'soon', `<span class="x">${me()[S.lang]}</span>`),
      flat(n.look, opt('dark', S.theme === 'dark', icon('moon'), `aria-label="${n.dark}"`) + opt('light', S.theme === 'light', icon('sun'), `aria-label="${n.light}"`)) + flat(n.lang, opt('ar', S.lang === 'ar', 'العربية', 'lang="ar"') + opt('en', S.lang === 'en', 'English', 'lang="en"')),
      `<div class="rw who">${icon('users-round')}<b>${t().gender}</b><span class="faces">${['woman', 'man'].map((w) => `<button data-who="${w}" class="${w}${S.who === w ? ' on' : ''}" aria-pressed="${S.who === w}" aria-label="${t()[w]}"></button>`).join('')}</span></div>`,
      row('headphones', n.contact, 'soon'), row('log-out', n.out, 'login', '', 'out'));
  }
  paint(open, stay) {                                                            // a box of its own is only written once: in another language it closes
    if (open === 'own') { if (stay) { this.boxH = $('.box:not(.gone)', this.glass).offsetHeight; this.h.set({ h: this.boxH, y: 0 }); this.tuck(this.boxH); } else this.close(); open = null; }
    const short = { dash: t().nav.dash, tx: t().nav.tx, sav: t().nav.sav, me: t().nav.me }; E.dock.setAttribute('aria-label', t().nav.main);
    this.tabs.innerHTML = TABS.map(([k, ic]) => `<button data-tab="${k}" aria-expanded="${this.k === k}" aria-current="${this.cur === k ? 'page' : 'false'}">${icon(ic)}<span>${short[k]}</span></button>`).join(''); this.lit(open || this.cur, true);
    if (open) { $$('.box', this.glass).forEach((b) => b.remove()); this.insert(open); this.h.set({ h: 70 + this.boxH, y: 0 }); this.tuck(70 + this.boxH); }
  }
  lit(k, now) { const w = (E.dock.clientWidth - 14) / 4, i = TABS.findIndex((x) => x[0] === k); $('#pill').style.width = w + 'px'; const x = 7 + (rtl() ? 3 - i : i) * w; now ? this.p.set({ x }) : this.p.to({ x }, { dur: 0.4, bounce: 0.16 }); $$('button', this.tabs).forEach((b) => { b.classList.toggle('on', b.dataset.tab === k); b.setAttribute('aria-expanded', this.k === b.dataset.tab); }); }
  mark(k) { this.cur = k; if (!this.k) this.lit(k); }
  show(wait = 0) { if (!this.tabs.children.length) this.paint(); if (this.shown) return; this.shown = true; E.dock.style.visibility = ''; this.h.set({ h: 70, y: 130 }); this.h.to({ y: 0 }, { dur: 0.62, bounce: 0.16, delay: 260 + wait }); }
  away(off) { if (!!this.off === off) return; this.off = off; E.dock.inert = off; this.h.to({ y: off ? 130 : 0 }, { dur: off ? 0.4 : 0.6, bounce: off ? 0 : 0.14, delay: off ? 0 : 160 }); }                       // while you talk to the person the bar is out of the way
  hide() { const f = this.gone; this.gone = null; f?.(); this.shown = false; this.k = null; E.dock.style.visibility = 'hidden'; document.getElementById('app').classList.remove('boxed'); this.back(false); this.paint(); $$('.box', this.glass).forEach((b) => b.remove()); this.h.set({ h: 70, y: 0 }); }
  insert(k, html) {
    const b = document.createElement('div'); b.className = html ? 'box own' : 'box'; b.dataset.k = k; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', t().nav[k] || ''); b.innerHTML = html ?? this.body(k); this.glass.append(b); this.boxH = b.offsetHeight;
    $$('[data-set]', b).forEach((x) => x.addEventListener('click', () => { const v = x.dataset.set; if (v === 'dark') this.leave('soon'); else if (v !== 'light') setLang(v); })); $$('[data-who]', b).forEach((x) => x.addEventListener('click', () => setWho(x.dataset.who))); return b;
  }
  back(off) { ink(); ['stage', 'side'].forEach((id) => { const e = document.getElementById(id); if (e) e.inert = off; }); }   // while a box is open the keyboard stays with it
  // the page behind the box: its top edge stays just under the clock, its foot stays behind the tab bar, and its sheet never shows as a thin strip above the box
  tuck(h) {
    const foot = E.dock.offsetTop + 70, wide = (G.W - 32) / G.W, o = G.H * 0.4, clock = G.safe > 40; let s, top, gap, x = -2;
    do { x += 2; s = clock ? Math.min(wide, (foot - 4 - G.safe - x) / G.H) : wide; top = Math.max(o * (1 - s), G.safe + 1) + x; gap = foot - h - top - (G.hero - E.scroll.scrollTop) * s; } while (gap > 0 && gap < 16 && x < 40);
    E.stage.style.setProperty('--back', s.toFixed(4)); E.stage.style.setProperty('--down', (top - o * (1 - s)).toFixed(1) + 'px');
  }
  open(k) { return soft(() => this.grow(k)); }
  grow(k) {
    hush(); const old = $('.box:not(.gone)', this.glass), was = this.k, A = document.getElementById('app'); this.k = k; const b = this.insert(k), i = TABS.findIndex((x) => x[0] === k), j = TABS.findIndex((x) => x[0] === was), dir = was ? Math.sign(i - j) * (rtl() ? -1 : 1) : 0; this.settle(); A.classList.add('boxed'); this.back(true); this.lit(k);
    if (old) { old.classList.add('gone'); anim(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-22 * dir}px)` }], { duration: 110, easing: 'cubic-bezier(.4,0,.6,1)' }).finished.then(() => old.remove(), () => old.remove()); anim(b, [{ opacity: 0, transform: `translateX(${34 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, delay: 90, fill: 'backwards' }); }
    else arrive($$('.tile,.rows', b), { y: 18, gap: 30, delay: 50, dur: 420 });
    $$('.ob>*', b).forEach((x, n) => anim(x, [{ transform: 'translateY(52%)' }, { transform: 'none' }], { duration: 560, delay: 110 + n * 45, easing: EASE.drawer, fill: 'backwards' }));   // the things on the tiles rise into place
    $$('.tb i', b).forEach((x, n) => anim(x, [{ transform: 'scaleY(.12)' }, { transform: 'none' }], { duration: 620, delay: 210 + n * 60, easing: EASE.drawer, fill: 'backwards' }));
    this.tuck(70 + this.boxH); this.h.to({ h: 70 + this.boxH, y: 0 }, { dur: 0.42, bounce: old ? 0.08 : 0.14 });
  }
  close() { return this.k || $('.box:not(.gone)', this.glass) ? soft(() => this.shrink()) : Promise.resolve(); }
  // after the question the tabs wait until its buttons are gone
  settle() { clearTimeout(this.tid); this.tabs.style.cssText = ''; $('#pill').style.opacity = $('#pill').style.transition = ''; }
  shrink() {
    const A = document.getElementById('app'), b = $('.box:not(.gone)', this.glass), asked = this.k === 'own', f = this.gone, inside = b?.contains(document.activeElement); if (!this.k && !b) return; this.gone = null; this.k = null; A.classList.remove('boxed'); this.back(false); this.tabs.inert = false; if (asked && !reduced()) { [this.tabs, $('#pill')].forEach((x) => { x.style.transition = 'opacity .18s .13s'; x.style.opacity = 1; }); clearTimeout(this.tid); this.tid = setTimeout(() => this.settle(), 340); } else this.settle();
    if (b) { b.classList.add('gone'); anim(b, [{ opacity: 1 }, { opacity: 0 }], { duration: 170 }).finished.then(() => b.remove(), () => b.remove()); } this.h.to({ h: 70, y: 0 }, { dur: 0.36 }); this.lit(this.cur); if (asked && inside && this.from?.isConnected) this.from.focus({ preventScroll: true }); f?.(); const c = this.after; this.after = null; c?.();
  }
  // a box with something of its own: a question, a choice, an answer. The tabs make room for it.
  // on: one of its buttons was tapped, gone: it has closed, in whatever way. When another one follows, the two cross over.
  pop(html, { on, gone } = {}) {
    return soft(() => {
      const a = document.activeElement, old = $('.box:not(.gone)', this.glass), own = this.k === 'own', f = this.gone; this.gone = null; if (own) f?.(); else { this.from = a; this.settle(); } hush(); document.getElementById('app').classList.add('boxed'); this.back(true);
      const b = this.insert('own', html), key = keyed(a); b.setAttribute('aria-label', $('h3', b)?.textContent || ''); this.k = 'own'; this.gone = gone; this.tabs.inert = true; this.tabs.style.cssText = 'opacity:0;pointer-events:none;transition:opacity .14s'; if (!own) $('#pill').style.cssText += ';opacity:0;transition:opacity .14s';
      if (old) { old.classList.add('gone'); anim(old, [{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).finished.then(() => old.remove(), () => old.remove()); anim(b, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 80, fill: 'backwards' }); } else arrive([...b.children], { y: 14, gap: 34, delay: 60 });
      this.tuck(this.boxH); this.h.to({ h: this.boxH, y: 0 }, { dur: 0.42, bounce: old ? 0.08 : 0.14 }); if (key) ($('[aria-pressed=true]', b) || $('button:not([disabled])', b))?.focus({ preventScroll: true });
      const t0 = performance.now(); b.addEventListener('click', (e) => { const x = e.target.closest('button'); if (x && !b.classList.contains('gone') && !(e.detail && performance.now() - t0 < 320)) on?.(x, b); });
    });
  }
  ask({ h, p, ok, no, ic = 'trash-2', c = 'btn-r' }) {                             // a question with two answers
    return new Promise((done) => { let v = false; this.pop(`<h3>${h}</h3><p class="txt">${p}</p><div class="ask"><button class="btn btn-q" data-a="0">${no}</button><button class="btn ${c}" data-a="1">${ic && icon(ic)}${ok}</button></div>`, { on: (x) => { v = x.dataset.a === '1'; this.close(); }, gone: () => done(v) }); });
  }
  drag() {
    let d = null; this.glass.addEventListener('pointerdown', (e) => { if (!e.target.closest('.grab')) return; d = { y: e.clientY, ly: e.clientY, t: performance.now(), v: 0, h: this.h.p.h }; this.glass.setPointerCapture(e.pointerId); });
    this.glass.addEventListener('pointermove', (e) => { if (!d) return; const n = performance.now(), dy = e.clientY - d.y; if (n > d.t + 10) { d.v = ((e.clientY - d.ly) / (n - d.t)) * 1000; d.ly = e.clientY; d.t = n; } this.h.to({ h: d.h - (dy > 0 ? dy : dy * 0.18) }, { dur: 0.1 }); });
    const up = (e) => { if (!d) return; const dy = e.clientY - d.y, v = d.v, h = d.h; d = null; if (dy > 80 || v > 520) this.close(); else this.h.to({ h }, { dur: 0.4, bounce: 0.14 }); }; this.glass.addEventListener('pointerup', up); this.glass.addEventListener('pointercancel', up);
  }
}
