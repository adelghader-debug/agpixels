// Saved cards as a real stack: pull one forward, swipe the front one to the back, add, remove, set the default. Whichever card comes to the front, the five trees of the logo grow on it.
import { S, G, E, t, me, toast, hush, dock, layer, unlayer, post } from './app.js';
import { COLLECT } from './copy.js';
import { $, $$, icon, Body, clamp, EASE, anim, arrive, reduced, soft } from './core.js';
import { tiles } from './money.js';
const LOOKS = ['gold', 'green', 'cream', 'coral', 'plum'], NEW = ['2204', '7316', '5093', '6641'], TREES = [40.1, 50.96, 61.83, 72.69, 83.56], UP = 'cubic-bezier(.3,1.32,.5,1)';                              // where the trees stand, in percent of the card (land/cards.py)
const wait = (ms) => new Promise((ok) => setTimeout(ok, reduced() ? 0 : ms));
let el = {}, times = [];                                                          // times: small delays that must not outlive the page
const later = (f, ms) => { const id = setTimeout(f, reduced() ? 0 : ms); times.push(id); return id; };

export class Wallet {
  constructor() { this.reset(); }
  get n() { return this.order.length; }
  get any() { return this.items.some((c) => !c.old); }                            // is there one that can be charged?
  reset() { this.seq = 3; this.items = [{ id: 1, l4: '1010', look: 'gold' }, { id: 2, l4: '4417', look: 'green', dry: true }, { id: 3, l4: '8826', look: 'cream', old: true }]; this.def = 1; this.order = [1, 2, 3]; this.new = 0; this.busy = false; }
  get(id) { return this.items.find((c) => c.id === id); }
  get front() { return this.get(this.order[0]); }
  face(c) { return `<span class="c-tr">${TREES.map((x, i) => `<img src="img/cards/t${i + 1}.webp" style="left:${x}%" alt="" decoding="sync" draggable="false">`).join('')}</span><span class="hd"><span class="pan"><i></i>${c.l4}</span><span class="dflt" ${c.id === this.def ? '' : 'hidden'}>${icon('star')}${t().cards.def}</span><span class="past" ${c.old ? '' : 'hidden'}>${t().cards.old}</span><span class="mada"><img src="img/mada.svg" alt="mada" decoding="sync" draggable="false"></span></span><span class="who">${me()[S.lang]}</span>`; }
  make(c) {
    const b = document.createElement('button'); b.className = `card ${c.look}`; b.innerHTML = this.face(c); c.el = b;
    c.b = new Body({ x: 0, y: 3000, s: 1, rx: 0, ry: 0, rz: 0, o: 1 }, (p) => { b.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotateX(${p.rx.toFixed(3)}deg) rotateY(${p.ry.toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`; b.style.opacity = p.o < 0.99 ? p.o : ''; });
    c.b.fine = { s: 0.0005, o: 0.004, rx: 0.01, ry: 0.01, rz: 0.01 }; this.wire(c); el.stack.append(b); return c;
  }
  // depth 0 is the front card: it lies lowest, the others look out above it
  slot(k) { const s = 1 - k * 0.035; return { x: (G.W - G.cw) / 2, y: G.ctop + (this.n - 1 - k) * G.peek - (1 - s) * G.ch * 0.5, s, rx: 0, ry: 0, rz: 0, o: 1 }; }
  z() { this.order.forEach((id, k) => { const c = this.get(id); c.el.style.zIndex = 20 - k; c.el.setAttribute('aria-label', `mada •••• ${c.l4}${id === this.def ? ', ' + t().cards.def : c.old ? ', ' + t().cards.old : ''}`); c.el.setAttribute('aria-current', k ? 'false' : 'true'); }); }
  place(now) { this.order.forEach((id, k) => { const b = this.get(id).b; now ? b.set(this.slot(k)) : b.to(this.slot(k), { dur: 0.52, bounce: 0.14 }); }); }
  build() { el.stack.innerHTML = ''; this.items.forEach((c) => this.make(c)); this.z(); }
  // the trees come up from behind the lower edge of the card, one after the other
  grow(c, delay = 0) { if (reduced() || !c?.el) return; $$('.c-tr img', c.el).forEach((x, i) => { x.getAnimations().forEach((a) => a.cancel()); anim(x, [{ transform: 'translateY(104%)' }, { transform: 'none' }], { duration: 620, delay: delay + i * 62, easing: UP, fill: 'backwards' }); }); }
  hop(c) { if (reduced() || !c?.el) return; $$('.c-tr img', c.el).forEach((x, i) => anim(x, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-7.5%)', offset: 0.42, easing: 'cubic-bezier(.5,0,.75,.6)' }, { transform: 'none' }], { duration: 440, delay: i * 55, easing: 'linear', fill: 'none' })); }

  // ── the controls under the stack always act on the front card ──
  sheet() {
    const l = t().cards, f = this.front, how = `<div class="how"><button data-act="how" aria-expanded="false">${l.how}${icon('chevron-down')}</button><div><p>${l.howT}</p></div></div>`;
    if (!f) return `<button class="btn btn-p wide" data-act="addcard">${icon('plus')}${l.add}</button>${how}`;
    return `<div class="two">${this.key()}<button class="btn btn-q bin" id="bin" data-act="rm" aria-label="${l.rmT} •••• ${f.l4}">${icon('trash-2')}</button></div><button class="btn btn-q wide" data-act="addcard">${icon('plus')}${l.add}</button>${how}`;
  }
  // what the front card offers: 'fresh' an expired one can be renewed, '' it is the default already
  get can() { const f = this.front; return f?.old ? 'fresh' : f?.id === this.def ? '' : 'setdef'; }
  key() { const l = t().cards, c = this.can; return c === 'fresh' ? `<button class="btn btn-p" id="mk" data-act="fresh">${l.fresh}</button>` : !c ? `<button class="btn isdef" id="mk" disabled>${icon('star')}${l.def}</button>` : `<button class="btn btn-p" id="mk" data-act="setdef">${l.set}</button>`; }
  sync() {
    const f = this.front, mk = $('#mk', el.page); this.z(); if (!f || !mk) { el.page.innerHTML = this.sheet(); el.slot.hidden = !!f; return; }
    $('#bin', el.page).setAttribute('aria-label', `${t().cards.rmT} •••• ${f.l4}`); if ((mk.dataset.act || '') !== this.can) { mk.outerHTML = this.key(); anim($('#mk', el.page), [{ opacity: 0.2 }, { opacity: 1 }], { duration: 220, fill: 'none' }); }
    this.items.forEach((c) => { const d = $('.dflt', c.el), on = c.id === this.def, p = $('.past', c.el); if (!c.old && !p.hidden) { if (on || reduced()) p.hidden = true; else anim(p, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished.then((a) => { a.cancel(); p.hidden = true; }, () => {}); } if (d.hidden !== on) return; if (on) { d.hidden = false; anim(d, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'none' }); } else anim(d, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 160 }).finished.then((a) => { a.cancel(); d.hidden = true; }, () => {}); });
  }
  swap(fn) { return soft(() => { fn(); this.place(true); this.sync(); }); }       // less motion: the new arrangement fades in over the old one
  async bring(id) {                                                             // slide it up out of the stack, then down in front
    const k = this.order.indexOf(id); if (k <= 0 || this.busy) return; if (reduced()) { this.swap(() => { this.order.splice(k, 1); this.order.unshift(id); }); return; } this.busy = true; const c = this.get(id), s = this.slot(k);
    this.grow(c, 330); c.b.to({ y: s.y - (G.ch - G.peek) - 6, rx: 10, rz: k === 1 ? -2.2 : 2.2, s: 1 }, { dur: 0.36 }); await wait(250);
    this.order.splice(k, 1); this.order.unshift(id); this.sync(); this.place(); c.b.to(this.slot(0), { dur: 0.56, bounce: 0.18 }); await wait(240); this.busy = false;
  }
  async cycle(dir = 1, v = 0) {                                                 // the front card goes round to the back
    if (this.busy || this.n < 2) { this.place(); return; } if (reduced()) { this.swap(() => this.order.push(this.order.shift())); return; } this.busy = true; const c = this.front, s = this.slot(0);
    this.grow(this.get(this.order[1]), 120); c.b.to({ x: s.x + dir * G.cw * 1.12, y: s.y - 46, rz: dir * 9, ry: dir * -14 }, { dur: 0.42, v: { x: v } }); await wait(270);
    this.order.push(this.order.shift()); this.sync(); this.place(); await wait(200); this.busy = false;
  }
  take(c) { this.def = c.id; if (c.l4 !== COLLECT.bad) COLLECT.bad = ''; }          // from now on this card pays: what was declined before is settled, unless this is the very card
  nod(f, words) { this.sync(); f.b.to({ s: 1.025 }, { dur: 0.16 }); later(() => { f.b.to({ s: 1 }, { dur: 0.4, bounce: 0.3 }); this.hop(f); }, 120); toast(words); }
  setDef() { const f = this.front; if (!f || f.old || f.id === this.def) return; this.take(f); this.nod(f, t().cards.okDef); }
  fresh() { const f = this.front, first = !this.def && !this.any; if (!f?.old || this.busy) return; f.old = false; if (first) this.take(f); this.nod(f, t().cards.okFresh); }
  // auto-saving lives on the default card. Before that one goes, another one takes over or auto-saving is switched off. undefined: the card stays
  heir(U) {
    const l = t().cards; if (!U.length) return dock.ask({ h: l.rmT, p: l.last, ok: l.rm, no: l.cancel }).then((y) => (y ? 0 : undefined));
    return new Promise((done) => { let v = U[0].id, ok = false; dock.pop(`<h3>${l.rmT}</h3><p class="lb">${l.heir}</p>${tiles(U, v)}<button class="m-off" data-c="0" aria-pressed="false">${l.off}</button><div class="ask"><button class="btn btn-q" data-a="0">${l.cancel}</button><button class="btn btn-r" data-a="1">${icon('trash-2')}${l.rm}</button></div>`, { on: (b, box) => { if (b.dataset.c) { v = +b.dataset.c; $$('[data-c]', box).forEach((x) => x.setAttribute('aria-pressed', x === b)); return; } ok = b.dataset.a === '1'; dock.close(); }, gone: () => done(ok ? v : undefined) }); });
  }
  async remove() {
    const f = this.front; if (!f || this.busy) return; const l = t().cards, main = f.id === this.def, to = main ? await this.heir(this.order.map((i) => this.get(i)).filter((c) => c !== f && !c.old)) : (await dock.ask({ h: l.rmT, p: l.rmQ, ok: l.rm, no: l.cancel })) ? this.def : undefined; if (to === undefined || this.front !== f || S.screen !== 'cards') return;
    const out = () => { this.order.shift(); this.items = this.items.filter((c) => c !== f); if (main) { this.def = to; if (to) this.take(this.get(to)); } if (f.l4 === COLLECT.bad) COLLECT.bad = ''; resize(); };
    if (reduced()) { this.swap(() => { out(); f.el.remove(); toast(l.okRm); }); return; } this.busy = true;
    f.b.to({ x: G.W + 60, rz: 13, ry: -22, y: f.b.p.y - 30 }, { dur: 0.6 }); later(() => f.b.to({ o: 0 }, { dur: 0.3 }), 190); this.grow(this.get(this.order[1]), 190); await wait(200);
    out(); this.sync(); this.place(); toast(l.okRm); await wait(340); f.el.remove(); this.busy = false;
  }
  async add() {
    if (this.busy) return; if (this.n >= LOOKS.length - 1) { toast(t().soon, 'smartphone'); return; } this.busy = true; const used = this.items.map((c) => c.look), look = LOOKS.slice(3).concat(LOOKS).find((k) => !used.includes(k)), none = !this.n, first = !this.def && !this.any;
    let c; const put = () => { c = this.make({ id: ++this.seq, l4: NEW[this.new++ % NEW.length], look }); this.items.push(c); this.order.unshift(c.id); if (first) this.take(c); resize(); el.slot.hidden = true; if (none) el.page.innerHTML = this.sheet(); };
    if (reduced()) { this.swap(() => { put(); $('.dflt', c.el).hidden = c.id !== this.def; toast(t().cards.okAdd); }); this.busy = false; return; } hush(); put(); $('.dflt', c.el).hidden = c.id !== this.def; c.el.style.zIndex = 30;
    const s = this.slot(0); c.b.set({ ...s, y: -G.ch - 60, ry: -22, rx: 20, rz: -5, s: 0.96 }); this.grow(c, 430); this.order.slice(1).forEach((id, k) => this.get(id).b.to(this.slot(k + 1), { dur: 0.5, bounce: 0.1 }));
    c.b.to(s, { dur: 0.74, bounce: 0.16 }); await wait(420); this.sync(); toast(t().cards.okAdd); await wait(260); this.busy = false;
  }

  // ── fingers and mouse ──
  wire(c) {
    const b = c.el; let d = null;
    b.addEventListener('pointerdown', (e) => { if (e.button || this.busy) return; d = { x: e.clientX, y: e.clientY, lx: e.clientX, lt: performance.now(), v: 0, moved: false }; if (this.front === c) try { b.setPointerCapture(e.pointerId); } catch {} });
    b.addEventListener('pointermove', (e) => {
      if (this.front !== c || this.busy) return;
      if (!d) { if (e.pointerType !== 'mouse' || reduced()) return; const r = b.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; c.b.to({ ry: px * 11, rx: -py * 9 }, { dur: 0.42 }); return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y, n = performance.now(); if (Math.hypot(dx, dy) > 6) d.moved = true; if (n - d.lt > 12) { d.v = ((e.clientX - d.lx) / (n - d.lt)) * 1000; d.lx = e.clientX; d.lt = n; }
      if (d.moved) { const s = this.slot(0); c.b.to({ x: s.x + dx, y: s.y + dy * (dy < 0 ? 0.5 : 0.22), rz: dx * 0.035, ry: clamp(dx * 0.07, -16, 16), rx: clamp(-dy * 0.06, -10, 10) }, { dur: 0.12 }); }
    });
    const up = (e) => { if (!d) return; const dx = e.clientX - d.x, m = d.moved, v = performance.now() - d.lt < 90 ? d.v : 0; d = null; if (!m || this.front !== c) return; this.dragged = true; setTimeout(() => (this.dragged = false), 60); if (Math.abs(dx) > 96 || Math.abs(v) > 620) this.cycle(Math.sign(Math.abs(v) > 620 ? v : dx), v); else this.place(); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', () => { if (d) { d = null; this.place(); } });
    b.addEventListener('pointerleave', () => { if (!d && this.front === c && !this.busy) c.b.to({ rx: 0, ry: 0 }, { dur: 0.6, bounce: 0.1 }); });
    b.addEventListener('click', () => { if (!this.dragged && this.front !== c) this.bring(c.id); });
  }
}
export const wallet = new Wallet();

// ── the page ──
function lay() {                                                                 // the stack takes what the buttons below leave free: on a low phone the cards behind look out less
  const n = Math.max(1, wallet.n), low = G.H < 720; G.ctop = G.safe + (low ? 56 : 64); G.cw = Math.floor(Math.min(G.W - 44, 384, Math.max(240, (G.H - 312 - G.ctop) / 0.6316))); G.ch = Math.round(G.cw * 0.6316); G.peek = clamp((G.H - 322 - G.ctop - G.ch) / Math.max(1, n - 1), 40, 56); G.hero = Math.round(G.ctop + (n - 1) * G.peek + G.ch + (low ? 18 : 28));
  for (const [k, v] of [['--cw', G.cw], ['--ctop', G.ctop], ['--peek', G.peek], ['--gt', G.hero]]) E.wal.style.setProperty(k, v + 'px');
}
function resize() { const was = G.hero; lay(); if (was !== G.hero && !reduced()) el.sheet.animate([{ transform: `translateY(${was - G.hero}px)` }, { transform: 'none' }], { duration: 460, easing: EASE.drawer }); }          // one card more or less: the sheet makes room
function paint() {
  lay(); E.wal.innerHTML = `<header class="g-head"><button class="round" data-act="back" aria-label="${t().nav.back}">${icon('chevron-left', 'flip')}</button><h1>${t().cards.h}</h1><span class="round" style="visibility:hidden"></span></header><button class="c-slot" data-act="addcard" aria-label="${t().cards.add}" ${wallet.n ? 'hidden' : ''}>${icon('plus')}</button><div class="stack"></div><section class="g-sheet"><div class="g-in"><div class="c-page">${wallet.sheet()}</div></div></section>`;
  el = { stack: $('.stack', E.wal), sheet: $('.g-sheet', E.wal), page: $('.c-page', E.wal), head: $('.g-head', E.wal), slot: $('.c-slot', E.wal) }; wallet.busy = false; wallet.build(); wallet.place(true);
}
export function enterCards() {
  layer('cards'); paint(); dock.show(); dock.mark('sav'); post({ type: 'screen', v: 'cards' }); if (reduced()) return; const n = wallet.n;
  anim(el.sheet, [{ transform: `translateY(${G.H - G.hero + 40}px)` }, { transform: 'none' }], { duration: 620, easing: EASE.drawer, fill: 'backwards' }); arrive([el.head], { delay: 80, y: 8 }); arrive([...el.page.children], { delay: 260, gap: 50, y: 16 });
  wallet.order.forEach((id, k) => { const c = wallet.get(id), s = wallet.slot(k), delay = 170 + (n - 1 - k) * 70; c.b.set({ ...s, y: G.hero + 74 + (n - k) * 14, rx: -34, rz: k % 2 ? 3 : -3 }); c.el.style.visibility = 'hidden'; later(() => (c.el.style.visibility = ''), delay); c.b.to(s, { dur: 0.72, bounce: 0.2, delay }); });          // they rise from behind the edge of the sheet
  wallet.grow(wallet.front, 170 + n * 70 + 250);
}
export function quitCards() { times.forEach(clearTimeout); times = []; wallet.busy = false; unlayer('cards', () => { el = {}; }); }
export function resizeCards() { paint(); }
// the answer opens and the page moves up with it, as far as needed: nothing opens behind the tab bar
function unfold(h) {
  const box = h.closest('.g-in'), low = parseFloat(getComputedStyle(box).paddingBottom), t0 = performance.now();
  const f = (n) => { if (!h.isConnected || !h.classList.contains('on')) return; const a = h.getBoundingClientRect(), b = box.getBoundingClientRect(), d = Math.min(a.bottom + low - b.bottom, a.top - b.top - 4); if (d > 0.5) box.scrollTop += d; if (n - t0 < 360) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
export const cardActs = {
  setdef: () => wallet.setDef(), fresh: () => wallet.fresh(), rm: () => wallet.remove(), addcard: () => wallet.add(), how: (b) => { const h = b.parentNode, on = h.classList.toggle('on'); b.setAttribute('aria-expanded', on); if (on) unfold(h); },
};
export const loadCards = () => TREES.map((_, i) => Object.assign(new Image(), { src: `img/cards/t${i + 1}.webp` }));
