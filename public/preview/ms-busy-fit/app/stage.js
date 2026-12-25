// The barbell and the ring. Both are pictures of one plate, rendered once and moved around.
// They stand on a polished floor, so each brings its mirror image and its shadow along.
import { SIZE } from './data.js';
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm.matches ? Math.min(ms, 40) : ms));
const A = 21 * Math.PI / 180, COS = Math.cos(A), SIN = Math.sin(A), OFF = 520;
const IMG = document.documentElement.dataset.img || 'img/', PART = { collar: { w: 48, h: 60, face: 7, r: 14 }, clip: { w: 46, h: 66, face: 10, r: 15.5 } };
export const across = (a) => a * COS;                                          // a distance along the bar, as seen from here
export const FOOT = 6;                                                         // the plates stand this far in front of the wall

export class Bar {
  constructor(el) { this.rig = $('.rig', el); this.box = $('.plates', el); this.rod = $('.rod', el); this.on = new Map(); this.ground(164); this.tail(OFF, 0); }
  // the biggest plate carries the bar: it sets how high the bar lies above the floor
  ground(big) { this.big = big; this.rig.style.setProperty('--f', `${big / 2 + FOOT}px`); this.on.forEach((p) => this.near(p)); }
  near(p) { const c = $('.cs', p.el); if (c) c.style.opacity = Math.max(0, 1 - (this.big - p.d) / 2 / 16); }
  // one thing on the bar: soft shadow on the wall, picture, its mirror image, and the piece of bar that comes out in front of it
  make(it) {
    const el = document.createElement('div'), p = PART[it.img], s = SIZE[it.img]; el.className = 'pl';
    const [w, h, d, t] = s || [p.w, p.h, p.r * 2, 0], face = (s ? t / 2 + (d < 68 ? 0.9 : 0.4) : p.face) * COS, long = d / 2 * SIN + 4, box = (x) => `width:${w + x * 2}px;height:${h + x * 2}px;left:${-w / 2 - x}px;top:${-h / 2 - x}px`;
    el.innerHTML = `${s ? `<img class="rf" src="${IMG}r-${it.img}.webp" alt="" style="width:${w}px;left:${-w / 2}px;margin-top:${-h / 2}px"><i class="cs" style="width:${d * 0.46}px;left:${-d * 0.21}px"></i><img class="sh" src="${IMG}s${d}.webp" alt="" style="${box(22)}">` : ''}<img class="im" src="${IMG}${it.img}.webp" alt="" style="${box(0)}"><i class="stub" style="left:${(face - 2.33).toFixed(2)}px;width:${(long + 2.33).toFixed(2)}px"></i>`;
    this.box.append(el); const o = { ...it, el, d, x: OFF }; this.near(o); return o;
  }
  put(p, x, ms, late = 0, ease = 'cubic-bezier(.2,.72,.36,1)') { p.x = x; const t = calm.matches ? 'none' : `transform ${ms}ms ${ease} ${late}ms`; if (ms === 0) { p.el.style.transition = 'none'; p.el.style.transform = `translate3d(${x}px,0,0)`; p.el.getBoundingClientRect(); return; } p.el.style.transition = t; p.el.style.transform = `translate3d(${x}px,0,0)`; }
  tail(x, ms = 620) { this.rod.style.transition = ms && !calm.matches ? `transform ${ms}ms cubic-bezier(.3,.8,.3,1)` : 'none'; this.rod.style.transform = `translate3d(${x}px,0,0)`; }
  // what should be on the bar, left to right; whatever is missing slides on, whatever is left over slides off
  show(list, { ms = 640, step = 80, late = 0, still = false } = {}) {
    const keep = new Set(list.map((i) => i.key)); let gone = 0;
    [...this.on.values()].sort((a, b) => b.x - a.x).forEach((p) => { if (keep.has(p.key)) return; this.on.delete(p.key); if (still || calm.matches) { p.el.remove(); return; } const d = gone++ * 26; this.put(p, OFF + 60, 380, d, 'cubic-bezier(.5,0,.8,.5)'); setTimeout(() => p.el.remove(), 440 + d); });
    let n = 0; list.forEach((it, i) => {
      let p = this.on.get(it.key); const fresh = !p; if (fresh) { p = this.make(it); this.on.set(it.key, p); this.put(p, OFF, 0); } p.el.style.zIndex = i + 1; Object.assign(p, { i });
      if (still) { this.put(p, it.x, 0); return; } if (fresh) { const d = late + n++ * step; this.put(p, it.x, ms, d); setTimeout(() => this.knock(p), d + ms * 0.62); } else if (Math.abs(p.x - it.x) > 0.1) this.put(p, it.x, 420, 0);
    });
    return late + n * step + ms;
  }
  knock(p) { if (calm.matches || !this.on.has(p.key)) return; this.rig.animate([{ transform: 'none' }, { transform: 'translate3d(-2.4px,0,0)' }, { transform: 'translate3d(.9px,0,0)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }).addEventListener('finish', () => this.rig.style.setProperty('--turn', performance.now() | 0)); }
  // the same plate in another colour
  paint(key, img) { const p = this.on.get(key); if (!p) return; [['.im', ''], ['.rf', 'r-']].forEach(([c, r]) => { const a = $(c, p.el), b = a.cloneNode(); b.src = `${IMG}${r}${img}.webp`; b.style.opacity = 0; b.style.transition = 'opacity .7s'; a.after(b); b.getBoundingClientRect(); b.style.opacity = 1; }); p.img = img; }
  wipe() { this.on.forEach((p) => p.el.remove()); this.on.clear(); }
}

// The plate that turns to face you and opens into a ring. Its lit part is the time that is left.
export class Ring {
  constructor(el) { this.el = el; this.cv = $('canvas', el); this.cx = this.cv.getContext('2d'); this.sheet = new Image(); this.sheet.decoding = 'async'; this.sheet.src = 'img/turn.webp'; this.run = 0; }
  draw(i) { const n = 592; this.cx.clearRect(0, 0, n, n); this.cx.drawImage(this.sheet, (i % 6) * n, Math.floor(i / 6) * n, n, n, 0, 0, n, n); }
  at(x, y, s) { this.x = x; this.y = y; this.s = s; this.el.style.transform = `translate3d(${x}px,${y}px,0) scale(${s})`; }
  part(v, ms = 0) { this.el.style.setProperty('--ms', `${calm.matches ? 0 : ms}ms`); this.el.style.setProperty('--p', v); }
  async roll(from, to, ms, back = false) {
    const me = ++this.run; await this.sheet.decode().catch(() => {}); if (me !== this.run) return false; const el = this.el; el.classList.add('rolled'); el.classList.remove('facing');
    if (calm.matches) { this.at(to.x, to.y, to.s); el.classList.toggle('facing', !back); if (back) this.draw(0); return true; }
    const t0 = performance.now(), e = (t) => 1 - (1 - t) ** 3; this.draw(back ? 23 : 0); this.at(from.x, from.y, from.s);
    await new Promise((ok) => { const f = (now) => { if (me !== this.run) { ok(); return; } const t = Math.min(1, (now - t0) / ms), k = e(t), q = back ? 1 - Math.min(1, t * 1.25) : Math.max(0, (t - 0.12) / 0.88); this.at(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, from.s + (to.s - from.s) * k); this.draw(Math.round((q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2) * 23)); if (t < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
    if (me !== this.run) return false; if (!back) el.classList.add('facing'); return true;
  }
  hide() { this.run++; this.el.classList.remove('rolled', 'facing'); }
}
