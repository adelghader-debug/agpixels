// Before and after, side by side. Before is a recording of the app; After is the working sample in a frame.
import { $, $$, calm, Bar } from './app/stage.js';

const small = matchMedia('(max-width: 719px)'), wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), wait(ms)]);
const LEN = { today: 19.3, workout: 21, nutrition: 17.5, progress: 15.5, calendar: 12.6, community: 13.3 };   // how long each sample plays, in seconds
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

// The first screen. The page is the same room as the phone: the floor meets the wall at the same height,
// and the bar inside the phone runs on across the page,
// with the weeks before it on the left and the weeks after it on the right.
class Top {
  constructor(el) {
    this.el = el; this.stage = $('.work', el); this.at = $('.at', el); this.ground = $('.ground', el); this.m = { y: 430, s: 1, edge: 512 }; this.bar = new Bar(this.at); this.bar.rod.style.transform = 'none'; this.phones = [new Phone(this.stage, $('.go .btn', el), (m) => this.hear(m))]; this.seen = false;
    const size = [150, 112, 48, 164, 132, 112, 48], list = []; for (let i = -40; i < 32; i++) { if (i > -2 && i < 8) continue; const d = ((i % 7) + 7) % 7; list.push({ key: `p${i}`, img: `d${size[d]}-${i < 0 ? 'lit' : 'dim'}`, x: 45 + 50 * i, i }); }
    this.list = list; this.fit();
  }
  // which plates fit on this page, and where the bar goes
  fit() {
    const s = $('.scr', this.el).getBoundingClientRect(), h = this.el.getBoundingClientRect(), k = s.width / 390; this.ground.style.setProperty('--edge', `${s.top - h.top + this.m.edge * k}px`); this.at.style.transform = `translate3d(${s.left - h.left}px,${s.top - h.top + this.m.y * k}px,0) scale(${this.m.s * k})`;
    const a = -(s.left - h.left) / k - 60, b = (h.right - s.left) / k + 60; this.view = this.list.filter((p) => p.x > a && p.x < b);
    if (this.out) this.view.forEach((it) => { if (!this.bar.on.has(it.key)) this.put(it, 0); });
  }
  put(it, ms, late = 0) { const p = this.bar.make(it); this.bar.on.set(it.key, p); p.el.style.zIndex = 100 + it.i; if (ms) { this.bar.put(p, it.x + (it.i < 0 ? -760 : 760), 0); this.bar.put(p, it.x, ms, late); } else this.bar.put(p, it.x, 0); }
  slide(on) {
    if (on === this.out) return; this.out = on; if (on) { const first = !this.bar.on.size; this.view.forEach((it) => { const far = it.i < 0 ? -2 - it.i : it.i - 8, p = this.bar.on.get(it.key); if (p) this.bar.put(p, it.x, 640, far * 34); else this.put(it, first && calm.matches ? 0 : 860, 120 + far * 46); }); return; }
    this.bar.on.forEach((p) => { const far = p.i < 0 ? -2 - p.i : p.i - 8; this.bar.put(p, p.x + (p.i < 0 ? -1500 : 1500), 640, Math.max(0, 6 - far) * 16, 'cubic-bezier(.5,0,.8,.5)'); });
  }
  hear(m) { if (m.type === 'bar') { if (m.show) { this.m = m; this.fit(); } this.at.style.opacity = m.show ? 1 : 0; if (this.go) this.slide(m.show === 'week'); } }
  mount() { const p = this.phones[0]; if (p.frame) return; p.mount(); p.up.then(async () => { if (!p.frame) return; await document.fonts?.ready; this.fit(); this.at.style.opacity = 1; this.go = true; this.ground.classList.add('up'); this.slide(true); p.send({ type: 'enter' }); }); }
  unmount() { this.phones[0].unmount(); this.go = false; this.out = false; this.bar.on.forEach((p) => p.el.remove()); this.bar.on.clear(); this.at.style.opacity = 0; }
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
