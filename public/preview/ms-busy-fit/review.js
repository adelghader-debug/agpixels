// Before and after, side by side. Before is a recording of the app; After is the working sample in a frame.
import { $, $$, calm } from './app/stage.js';
import { range, lift, ride, span, SOFT } from './app/curve.js';

const small = matchMedia('(max-width: 719px)'), wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), wait(ms)]);
const LEN = { today: 19.2, workout: 21.7, nutrition: 17.5, progress: 15.5, calendar: 12.5, habits: 10.4, community: 13.2 };   // how long each sample plays, in seconds
const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;

// Clips are fetched whole and played from memory: Safari will not stream a file the server sends in one piece.
// A browser that refuses the copy in memory gets the file itself.
const clips = new Map(); let direct = false;
const clip = (n) => { if (direct) return Promise.resolve(null); if (!clips.has(n)) clips.set(n, fetch(`media/${n}.mp4`, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error(n); return r.blob(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => { clips.delete(n); return null; })); return clips.get(n); };

// One phone with the working sample in it. The page keeps scrolling when the pointer merely rests on the phone;
// moving the pointer on it, or tapping it, hands it over. On a small screen a tap opens the sample full screen.
class Phone {
  constructor(el, link, hear) {
    this.el = el; this.scene = el.dataset.scene; this.slot = $('.in', el); this.cover = $('.cover', el); this.link = link; this.hear = hear; let x = null, y = 0, wheel = -1e4; const c = this.cover;
    c.addEventListener('wheel', () => { wheel = performance.now(); x = null; }, { passive: true }); c.addEventListener('pointerleave', () => { x = null; });
    c.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || performance.now() - wheel < 260) return; if (x === null) { x = e.screenX; y = e.screenY; } else if (Math.hypot(e.screenX - x, e.screenY - y) > 3) this.give(); });
    c.addEventListener('click', (e) => { if (small.matches) { this.link.click(); return; } const r = this.slot.getBoundingClientRect(), k = r.width / 390; this.give(); this.send({ type: 'tap', x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }); });
  }
  give() { if (this.cover.hidden) return; this.cover.hidden = true; const back = (e) => { if (this.slot.contains(e.target)) return; document.removeEventListener('pointerover', back); this.cover.hidden = false; }; document.addEventListener('pointerover', back); }
  mount() { if (this.frame) return; const f = document.createElement('iframe'); f.title = `${$('figcaption', this.el).textContent}: working sample`; f.tabIndex = !small.matches && this.el.matches('.top') ? 0 : -1; this.up = new Promise((ok) => { this.isUp = ok; }); f.src = `app/?screen=${this.scene === 'workout' ? 'today' : this.scene}&embed=1&wait=1`; this.slot.prepend(f); this.frame = f; }
  unmount() { this.frame?.remove(); this.frame = null; }
  send(m) { this.frame?.contentWindow?.postMessage(m, location.origin); }
  on(m) { if (m.type === 'ready') { this.frame.classList.add('on'); this.isUp(); } this.hear?.(m, this); }
}

class Sample {
  constructor(el) {
    this.el = el; this.id = el.id; this.stage = $('.stage', el); this.video = $('video', el); this.btn = $('.play', el); this.phones = $$('.work', el).map((w) => new Phone(w, $('.full', el), (m, p) => { if (m.type === 'playing') this.left.add(p.scene); if (m.type === 'done') this.half(p.scene); }));
    this.state = 'idle'; this.turn = 0; this.seen = false; this.left = new Set(); if (this.video) { this.video.muted = true; this.video.addEventListener('ended', () => this.half('before')); }
    this.btn.addEventListener('click', () => { this.play(); const r = this.stage.getBoundingClientRect(); if (r.bottom > innerHeight + 40 || r.top < 0) this.stage.scrollIntoView({ block: r.height > innerHeight - 80 ? 'start' : 'center', behavior: calm.matches ? 'auto' : 'smooth' }); });
    $$('.sw button', el).forEach((b, i, l) => b.addEventListener('click', () => { this.stage.dataset.side = b.value; l.forEach((o) => o.setAttribute('aria-pressed', o === b)); if (this.state !== 'playing' && !calm.matches) this.play(); }));
  }
  mount() { this.phones.forEach((p) => p.mount()); if (this.video && this.phones[0].up) this.phones[0].up.then(() => this.phones[0].frame && clip(this.id)); }
  unmount() { if (!this.phones[0].frame) return; this.halt(); this.phones.forEach((p) => p.unmount()); this.rest(); this.mark('idle'); }
  rest() { const v = this.video; if (v?.hasAttribute('src')) { v.removeAttribute('src'); v.load(); } }
  // both sides start together, once both are ready
  async play() {
    this.mount(); const me = ++this.turn, v = this.video; this.seen = true; this.mark('playing'); await within(Promise.all(this.phones.map((p) => p.up)), 9000); const src = v && await within(clip(this.id), 9000); if (me !== this.turn) return;
    this.left = new Set(this.phones.map((p) => p.scene)); let long = LEN[this.id]; if (v) { this.left.add('before'); const runs = await this.roll(src, `media/${this.id}.mp4`, me); if (me !== this.turn) return; if (runs) long = Math.max(long, v.duration || 0); else this.left.delete('before'); }
    this.phones.forEach((p) => p.send({ type: 'play', scene: p.scene })); this.line?.cancel(); this.line = $('.pg', this.btn).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: long * 1000, easing: 'linear', fill: 'forwards' });
  }
  async roll(copy, file, me) {
    const v = this.video; for (const src of [copy, file]) {
      if (!src) continue; if (v.getAttribute('src') !== src) v.src = src; v.currentTime = 0; const yes = await within(v.play().then(() => true), 2500); if (me !== this.turn) return false;
      if (yes || (!v.error && !v.paused)) { if (src === file && copy) direct = true; return true; }
    }
    return false;
  }
  half(which) { if (this.state !== 'playing') return; this.left.delete(which); if (!this.left.size) this.mark('done'); }
  halt() { this.turn++; this.video?.pause(); this.phones.forEach((p) => p.send({ type: 'stop' })); }
  mark(s) { this.state = s; if (s !== 'playing') this.line?.cancel(); const [ic, tx] = { idle: ['play', 'Play'], playing: ['again', 'Restart'], done: ['again', 'Play again'] }[s]; $('.lb', this.btn).innerHTML = icon(ic) + tx; }
  enter() { if (!this.seen && !calm.matches) this.play(); }
  away() { if (this.state === 'playing') { this.halt(); this.seen = false; this.mark('idle'); } }
}

// The first screen. The page is the same room as the phone: the line inside the phone runs on to both sides,
// with the weeks before on the left and the weeks to come on the right.
const WEEKS = { '-4': [35, 25, 0, 45, 30, 30, 0], '-3': [40, 0, 30, 45, 40, 20, 0], '-2': [45, 30, 0, 50, 30, 35, 0], '-1': [40, 25, 0, 45, 45, 30, 0], 1: [45, 30, 0, 50, 40, 30, 0], 2: [50, 25, 0, 50, 45, 30, 0], 3: [45, 30, 0, 40, 50, 35, 0] }, NOW = [45, 30, 0, 50, 40, 30, 0];
const share = (i) => (WEEKS[Math.floor(i / 7)] || NOW)[((i % 7) + 7) % 7] / 50, TODAY = 195, WIDTH = 390, STEP = 5;
class Top {
  constructor(el) {
    this.el = el; this.stage = $('.work', el); this.ground = $('.ground', el); ['g', '.gr', '.dm', '.lt', '.to', 'circle'].forEach((c) => { this[c.replace('.', '')] = $(`.run ${c}`, el); });
    this.room = { base: 488, up: 130 }; this.l = this.r = [0, 0]; this.t0 = calm.matches ? -1e9 : null; this.phones = [new Phone(this.stage, $('.go .btn', el), (m) => this.hear(m))]; this.fit();
  }
  // where the phone stands on this page, and which days fit beside it
  fit() {
    const s = $('.scr', this.el).getBoundingClientRect(), h = this.el.getBoundingClientRect(), k = s.width / WIDTH, a = Math.floor((h.left - s.left) / k) - 20, b = Math.ceil((h.right - s.left) / k) + 20;
    this.g.setAttribute('transform', `translate(${s.left - h.left} ${s.top - h.top}) scale(${k})`); this.ground.style.setProperty('--edge', `${s.top - h.top + (this.room.base + 40) * k}px`);
    if (a !== this.a || b !== this.b) { this.a = a; this.b = b; const f = range(share, Math.floor((a - 45) / 50) - 2, Math.ceil((b - 45) / 50) + 2), row = (x0, x1) => { const l = []; for (let x = x0; x < x1; x += STEP) l.push([x, f(x)]); l.push([x1, f(x1)]); return l; }; this.L = row(a, 0); this.R = row(WIDTH, b); this.min = Math.min(...Array.from({ length: 40 }, (_, i) => f(100 + i * 2))); }
    this.draw();
  }
  draw() {
    const t = this.t0 === null ? -1 : Date.now() - this.t0, { base, up } = this.room, deep = base - this.min * up, own = ([x, h]) => deep - (h - this.min) * up * (t < 0 ? 0 : lift(x, t, this.a));
    // close to the phone the line runs over to where it stands inside the phone. The hills there grow flat, unless the two meet anyway
    const L = this.L.map((p) => [p[0], own(p)]), R = this.R.map((p) => [p[0], own(p)]), near = (d) => SOFT(Math.min(1, Math.max(0, 1 - d / 210))), meet = (q, [y, much], end, far) => { const by = (y - end) * much, calm = Math.min(1, Math.abs(by) / 45); q.forEach((p) => { p[1] += (by - calm * (p[1] - end)) * near(far(p[0])); }); };
    meet(L, this.l, L[L.length - 1][1], (x) => -x); meet(R, this.r, R[0][1], (x) => x - WIDTH);
    const path = (q) => q.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y.toFixed(1)}`).join('');
    const at = t < 0 ? this.a : ride(t, this.a, TODAY); let len = 0, lit = 0, y = L[0][1]; L.forEach((p, i) => { if (i) { len += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]); } if (p[0] <= at) { lit = len; y = p[1]; } });
    const left = path(L), right = path(R); this.dm.setAttribute('d', left); this.lt.setAttribute('d', left); this.lt.setAttribute('stroke-dasharray', `${at >= 0 ? 99999 : lit.toFixed(1)} 99999`); this.to.setAttribute('d', right); this.gr.setAttribute('d', `${left}${right.replace('M', 'L')}V4000H${this.a}Z`);
    this.circle.style.opacity = t > 0 && at < 20 ? 1 : 0; this.circle.setAttribute('cx', at); this.circle.setAttribute('cy', y);
  }
  run() { const all = Math.max(span(this.a, TODAY), 1500), f = () => { this.draw(); if (Date.now() - this.t0 < all) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  hear(m) { if (m.type === 'room') { this.room = m; this.fit(); } if (m.type === 'line') { this.l = m.l; this.r = m.r; this.draw(); } }
  mount() {
    const p = this.phones[0]; if (p.frame) return; p.mount(); p.up.then(async () => {
      if (!p.frame) return; await document.fonts?.ready; this.fit(); p.send({ type: 'follow' }); if (this.t0 !== null) { p.send({ type: 'enter' }); return; }
      this.t0 = Date.now() + 120; p.send({ type: 'enter', from: this.a, at: this.t0 }); this.run();
    });
  }
  unmount() { this.phones[0].unmount(); this.l = this.r = [0, 0]; this.draw(); }
  enter() {} away() {}
}

const top = new Top($('.hero')), all = [top, ...$$('.s').map((el) => new Sample(el))];
addEventListener('message', (e) => { if (e.origin !== location.origin || e.data?.from !== 'mbf') return; for (const s of all) for (const p of s.phones) if (p.frame?.contentWindow === e.source) { p.on(e.data); return; } });

// Frames load just before they are needed and go away again when they are far off.
const near = new IntersectionObserver((es) => es.forEach((e) => { const s = all.find((x) => x.el === e.target); if (e.isIntersecting) s.mount(); else s.unmount(); }), { rootMargin: '55% 0px' });
const view = new IntersectionObserver((es) => es.forEach((e) => {
  const s = all.find((x) => x.stage === e.target); s.part = e.intersectionRatio; if (s.part >= 0.6 && !document.hidden) s.enter(); if (s.part < 0.12) s.away();
  const most = all.reduce((a, b) => ((b.part || 0) > (a.part || 0) ? b : a)); $$('.nav a').forEach((a) => (a.hash === '#' + most.el.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}), { threshold: [0, 0.12, 0.3, 0.6, 0.8] });
all.forEach((s) => { near.observe(s.el); view.observe(s.stage); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) all.find((x) => (x.part || 0) >= 0.6)?.enter(); });
// Safari on the iPhone fills the space above and below the page with its background: the wall at the top, the floor further down
const line = $('.bar'), edge = () => { line.classList.toggle('on', scrollY > 24); document.documentElement.classList.toggle('low', scrollY > innerHeight / 2); }; addEventListener('scroll', edge, { passive: true }); edge();
let id = 0; addEventListener('resize', () => { cancelAnimationFrame(id); id = requestAnimationFrame(() => { window.fit(); top.fit(); }); });
