// Saved cards as a real stack: pull one forward, swipe the front one to the back, add, remove, set the default.
import { S, G, E, t, toast, hush, dock, measure, pic } from './app.js';
import { $, $$, icon, Body, clamp, anim, reduced, soft } from './core.js';
const LOOKS = ['emerald', 'navy', 'pearl', 'gold'], NEW = ['2204', '7316', '5093', '6641'];
const wait = (ms) => new Promise((ok) => setTimeout(ok, reduced() ? 0 : ms));

export class Wallet {
  constructor() { this.seq = 3; this.add0 = 0; this.reset(); }
  get n() { return this.order.length; }
  reset() { this.items = [{ id: 1, l4: '1010', look: 'honey' }, { id: 2, l4: '4417', look: 'emerald' }, { id: 3, l4: '8826', look: 'pearl' }]; this.def = 1; this.order = [1, 2, 3]; this.add0 = 0; }
  get(id) { return this.items.find((c) => c.id === id); }
  get front() { return this.get(this.order[0]); }
  face(c) { const l = t().cards; return `<img class="art" src="${pic('card-' + c.look)}" alt="" decoding="sync" draggable="false"><span class="hd"><span class="pan"><i></i>${c.l4}</span><span class="dflt" ${c.id === this.def ? '' : 'hidden'}>${icon('star')}${l.def}</span><span class="mada"><img src="img/mada.svg" alt="mada" decoding="sync" draggable="false"></span></span><span class="who">${t().holder}</span><span class="glare"><i></i></span>`; }
  make(c) {
    const el = document.createElement('button'); el.className = `card ${c.look}`; el.innerHTML = this.face(c); c.el = el; el.setAttribute('aria-label', `mada •••• ${c.l4}`);
    c.b = new Body({ x: 0, y: 3000, s: 1, rx: 0, ry: 0, rz: 0, o: 1 }, (p) => { el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) rotateX(${p.rx.toFixed(3)}deg) rotateY(${p.ry.toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`; el.style.opacity = p.o < 0.99 ? p.o : ''; el.style.setProperty('--gx', clamp(p.ry * 5.4 + p.rx * 1.6, -78, 78) + '%'); el.style.setProperty('--go', clamp((Math.abs(p.ry) + Math.abs(p.rx)) / 9, 0, 0.9).toFixed(3)); });
    c.b.fine = { s: 0.0005, o: 0.004, rx: 0.01, ry: 0.01, rz: 0.01 }; this.wire(c); E.stack.append(el); return c;
  }
  build() { E.stack.innerHTML = ''; this.items.forEach((c) => this.make(c)); this.z(); }
  slot(k) { const n = this.n, top = G.desk ? G.dtop : G.safe + 100, x = G.desk ? G.dx : (G.hw - G.cw) / 2, s = 1 - k * 0.035; return { x: x + 0, y: top + (n - 1 - k) * G.peek - (1 - s) * G.ch * 0.5, s, rx: 0, ry: 0, rz: 0, o: 1 }; }
  z() { this.order.forEach((id, k) => { const c = this.get(id); c.el.style.zIndex = 20 - k; c.el.tabIndex = 0; }); }
  place(now) { this.order.forEach((id, k) => { const b = this.get(id).b; now ? b.set(this.slot(k)) : b.to(this.slot(k), { dur: 0.52, bounce: 0.14 }); }); }
  hide() { E.stack.innerHTML = ''; this.on = false; }
  enter() {
    this.on = true; this.build(); const n = this.n;
    this.order.forEach((id, k) => {                                                // they wait out of sight until the sheet is up, then rise from behind its edge
      const c = this.get(id), s = this.slot(k), delay = 130 + (n - 1 - k) * 60; c.b.set({ ...s, y: G.hero + 74 + (n - k) * 14, rx: -34, rz: k % 2 ? 3 : -3 }); c.el.style.visibility = 'hidden'; setTimeout(() => (c.el.style.visibility = ''), reduced() ? 0 : delay); c.b.to(s, { dur: 0.72, bounce: 0.2, delay });
    });
    setTimeout(() => this.on && this.shine(this.front), 900);
  }
  leave() { this.order.forEach((id, k) => { const c = this.get(id); c.b.to({ y: G.H + 60, rx: -20 }, { dur: 0.4, delay: k * 14 }); }); }
  paint() { this.items.forEach((c) => { if (c.el) c.el.innerHTML = this.face(c); }); }
  shine(c) { if (reduced() || !c?.el) return; anim($('.glare i', c.el), [{ transform: 'translateX(-78%)' }, { transform: 'translateX(78%)' }], { duration: 1100, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'none' }); anim($('.glare', c.el), [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1100, easing: 'linear', fill: 'none' }); }

  // ── the controls under the stack always act on the front card ──
  sheet() {
    const l = t().cards, f = this.front, isDef = f && f.id === this.def;
    const how = `<div class="how"><button data-act="how" aria-expanded="false">${l.how}${icon('chevron-down')}</button><div><p>${l.howT}</p></div></div>`;
    if (!f) return `<button class="btn btn-p wide" data-act="addcard">${icon('plus')}${l.add}</button>${how}`;
    return `<div class="two">${this.key()}<button class="btn btn-q bin" id="bin" data-act="rm" aria-label="${l.rmT} •••• ${f.l4}">${icon('trash-2')}</button></div><button class="btn btn-q wide" data-act="addcard">${icon('plus')}${l.add}</button>${how}`;
  }
  key() { const l = t().cards, d = this.front?.id === this.def; return d ? `<button class="btn isdef" id="mk" disabled>${icon('star')}${l.def}</button>` : `<button class="btn btn-p" id="mk" data-act="setdef">${l.set}</button>`; }
  sync() {
    const f = this.front; if (!f || !$('#mk')) { if (S.screen === 'cards') E.sc.innerHTML = this.sheet(); return; } const isDef = f.id === this.def;
    $('#bin').setAttribute('aria-label', `${t().cards.rmT} •••• ${f.l4}`); const mk = $('#mk'); if (mk.disabled !== isDef) { mk.outerHTML = this.key(); anim($('#mk'), [{ opacity: 0.2 }, { opacity: 1 }], { duration: 220, fill: 'none' }); }
    this.items.forEach((c) => { const d = $('.dflt', c.el), on = c.id === this.def; if (d.hidden === on) { if (on) { d.hidden = false; anim(d, [{ opacity: 0, transform: 'scale(.8)' }, { opacity: 1, transform: 'scale(1.06)', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: 420, fill: 'none' }); } else anim(d, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.9)' }], { duration: 160 }).finished.then((a) => { a.cancel(); d.hidden = true; }, () => {}); } });
  }
  swap(fn) { return soft(() => { fn(); this.z(); this.place(true); this.sync(); }); }   // less motion: the new arrangement fades in over the old one
  async bring(id) {                                                             // slide it up out of the stack, then down in front
    const k = this.order.indexOf(id); if (k <= 0 || this.busy) return; if (reduced()) { this.swap(() => { this.order.splice(k, 1); this.order.unshift(id); }); return; } this.busy = true; const c = this.get(id), s = this.slot(k);
    c.b.to({ y: s.y - (G.ch - G.peek) - 6, rx: 10, rz: k === 1 ? -2.2 : 2.2, s: 1 }, { dur: 0.36 }); await wait(250);
    this.order.splice(k, 1); this.order.unshift(id); this.z(); this.place(); c.b.to(this.slot(0), { dur: 0.56, bounce: 0.18 }); this.sync(); await wait(240); this.busy = false;
  }
  async cycle(dir = 1, v = 0) {                                                 // front card goes round to the back
    if (this.busy || this.n < 2) { this.place(); return; } if (reduced()) { this.swap(() => this.order.push(this.order.shift())); return; } this.busy = true; const c = this.front, s = this.slot(0);
    c.b.to({ x: s.x + dir * G.cw * 1.1, y: s.y - 46, rz: dir * 9, ry: dir * -14 }, { dur: 0.42, v: { x: v } }); await wait(270);
    this.order.push(this.order.shift()); this.z(); this.place(); this.sync(); await wait(200); this.busy = false;
  }
  setDef() { const f = this.front; if (!f || f.id === this.def) return; this.def = f.id; this.sync(); f.b.to({ s: 1.025 }, { dur: 0.16 }); setTimeout(() => { f.b.to({ s: 1 }, { dur: 0.4, bounce: 0.3 }); this.shine(f); }, 120); toast(t().cards.okDef); }
  async remove() {
    const f = this.front; if (!f || this.busy) return; const l = t().cards; if (!(await dock.ask({ h: l.rmT, p: l.rmQ, ok: l.rm, no: l.cancel, card: f }))) return;
    const out = () => { this.order.shift(); this.items = this.items.filter((c) => c !== f); if (this.def === f.id) this.def = this.order[0] ?? 0; this.resize(); };
    if (reduced()) { this.swap(() => { out(); f.el.remove(); toast(l.okRm); }); return; } this.busy = true;
    f.b.to({ x: G.hw + 60, rz: 13, ry: -22, y: f.b.p.y - 30 }, { dur: 0.6 }); setTimeout(() => f.b.to({ o: 0 }, { dur: 0.3 }), 190); await wait(200);
    out(); this.z(); this.place(); this.sync(); toast(l.okRm); await wait(340); f.el.remove(); this.busy = false;
  }
  async add() {
    if (this.busy) return; if (this.n >= 4) { toast(t().soon, 'smartphone'); return; } this.busy = true; const used = this.items.map((c) => c.look), look = LOOKS.find((k) => !used.includes(k) && k === 'gold') || LOOKS.find((k) => !used.includes(k));
    let c; const put = () => { c = this.make({ id: ++this.seq, l4: NEW[this.add0++ % NEW.length], look }); this.items.push(c); this.order.unshift(c.id); if (this.n === 1) this.def = c.id; this.resize(); };
    if (reduced()) { this.swap(() => { put(); toast(t().cards.okAdd); }); this.busy = false; return; } hush(); put(); c.el.style.zIndex = 30;
    const s = this.slot(0); c.b.set({ ...s, y: -G.ch - 60, ry: -22, rx: 20, rz: -5, s: 0.96 }); this.order.slice(1).forEach((id, k) => this.get(id).b.to(this.slot(k + 1), { dur: 0.5, bounce: 0.1 }));
    c.b.to(s, { dur: 0.74, bounce: 0.16 }); await wait(420); this.z(); this.sync(); toast(t().cards.okAdd); await wait(260); this.shine(c); this.busy = false;
  }
  resize() { const h0 = G.hero; measure(); if (!G.desk && h0 !== G.hero && !reduced()) { E.sheet.animate([{ transform: `translateY(${h0 - G.hero}px)` }, { transform: 'none' }], { duration: 460, easing: 'cubic-bezier(.32,.72,0,1)' }); } }

  // ── fingers and mouse ──
  wire(c) {
    const el = c.el; let d = null;
    el.addEventListener('pointerdown', (e) => { if (e.button || this.busy) return; d = { x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, lt: performance.now(), v: 0, moved: false }; if (this.front === c) el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', (e) => {
      if (this.front !== c || this.busy) return;
      if (!d) { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5; c.b.to({ ry: px * 13, rx: -py * 11 }, { dur: 0.42 }); return; }
      const dx = e.clientX - d.x, dy = e.clientY - d.y, n = performance.now(); if (Math.hypot(dx, dy) > 6) d.moved = true; if (n - d.lt > 12) { d.v = ((e.clientX - d.lx) / (n - d.lt)) * 1000; d.lx = e.clientX; d.lt = n; }
      if (d.moved) { const s = this.slot(0); c.b.to({ x: s.x + dx, y: s.y + dy * (dy < 0 ? 0.5 : 0.22), rz: dx * 0.035, ry: clamp(dx * 0.07, -16, 16), rx: clamp(-dy * 0.06, -10, 10) }, { dur: 0.12 }); }
    });
    const up = (e) => { if (!d) return; const dx = e.clientX - d.x, m = d.moved, v = performance.now() - d.lt < 90 ? d.v : 0; d = null; if (!m || this.front !== c) return; this.dragged = true; setTimeout(() => (this.dragged = false), 60); if (Math.abs(dx) > 96 || Math.abs(v) > 620) this.cycle(Math.sign(Math.abs(v) > 620 ? v : dx), v); else this.place(); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { if (d) { d = null; this.place(); } });
    el.addEventListener('pointerleave', () => { if (!d && this.front === c && !this.busy && this.on) c.b.to({ rx: 0, ry: 0 }, { dur: 0.6, bounce: 0.1 }); });
    el.addEventListener('click', (e) => { e.stopPropagation(); if (this.dragged) return; if (this.front !== c) this.bring(c.id); });
  }
}
