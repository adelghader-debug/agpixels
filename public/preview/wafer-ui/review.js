// Before and after, side by side. Before is a recording of today's app; After is the working sample in a frame.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 719px)');
const look = { theme: root.dataset.theme, lang: root.dataset.lang };
const LEN = { login: 9.9, home: 16.5, cards: 16.3, tabs: 13 };                 // how long each sample plays, in seconds
const icon = (n) => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms)), within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), wait(ms)]);
const named = (x) => `${x}-${look.theme}-${look.lang}`, press = (list, v) => list.forEach((b) => b.setAttribute('aria-pressed', b.value === v));

// Clips are fetched whole and played from memory: Safari will not stream a file the server sends in one piece.
// A browser that refuses the copy in memory gets the file itself.
const clips = new Map(); let direct = false;
const clip = (n) => { if (direct) return Promise.resolve(null); if (!clips.has(n)) clips.set(n, fetch(`media/${n}.mp4`, { priority: 'low' }).then((r) => { if (!r.ok) throw new Error(n); return r.blob(); }).then((b) => URL.createObjectURL(new Blob([b], { type: 'video/mp4' }))).catch(() => { clips.delete(n); return null; })); return clips.get(n); };

// The page keeps scrolling when the pointer merely rests on a screen. Moving the pointer on it, or tapping it, hands it over.
function guard(cover, slot, tap) {
  let x = null, y = 0, wheel = -1e4;
  const give = () => { if (cover.hidden) return; cover.hidden = true; const back = (e) => { if (slot.contains(e.target)) return; document.removeEventListener('pointerover', back); cover.hidden = false; x = null; }; document.addEventListener('pointerover', back); };
  cover.addEventListener('wheel', () => { wheel = performance.now(); x = null; }, { passive: true });
  cover.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' || performance.now() - wheel < 260) return; if (x === null) { x = e.screenX; y = e.screenY; } else if (Math.hypot(e.screenX - x, e.screenY - y) > 3) give(); });
  cover.addEventListener('pointerleave', () => { x = null; }); cover.addEventListener('click', (e) => tap(e, give));
}

class Sample {
  constructor(el) {
    this.el = el; this.scene = el.dataset.scene; this.stage = $('.stage', el); this.video = $('video', el); this.slot = $('.after .in', el); this.btn = $('.play', el); this.stat = $('.after .stat', el); this.video.muted = true;
    this.state = 'idle'; this.turn = 0; this.seen = false; this.left = new Set();
    this.btn.addEventListener('click', () => { this.play(); const r = this.stage.getBoundingClientRect(); if (r.bottom > innerHeight + 40) this.stage.scrollIntoView({ block: r.height > innerHeight - 80 ? 'start' : 'center', behavior: calm.matches ? 'auto' : 'smooth' }); }); this.video.addEventListener('ended', () => this.half('before'));
    $$('.stage>.sw button', el).forEach((b, i, l) => b.addEventListener('click', () => { this.stage.dataset.side = b.value; press(l, b.value); if (this.state !== 'playing' && !calm.matches) this.play(); }));
    guard($('.cover', el), this.slot, (e, give) => { if (small.matches) { $('.full', el).click(); return; } const r = this.slot.getBoundingClientRect(), k = r.width / 390; give(); this.send({ type: 'tap', x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }); });
  }
  mount() {
    if (this.frame) return; const f = document.createElement('iframe'); f.title = `${$('h2', this.el).textContent}: working sample`; f.tabIndex = small.matches ? -1 : 0;
    this.up = new Promise((ok) => { this.isUp = ok; }); f.src = `app/?screen=${this.scene}&embed=1&wait=1&theme=${look.theme}&lang=${look.lang}`; this.slot.prepend(f); this.frame = f; this.rest(false);
  }
  unmount() { if (!this.frame) return; this.halt(); this.frame.remove(); this.frame = null; this.stat.dataset.ink = 'light'; this.rest(false); this.mark('idle'); }
  rest(end) { const n = named(this.scene); if (this.video.hasAttribute('src')) { this.video.removeAttribute('src'); this.video.load(); } this.video.poster = `media/${n}${end ? '-end' : ''}.webp`; if (this.frame) this.up.then(() => this.frame && clip(n)); }
  send(m) { this.frame?.contentWindow?.postMessage(m, location.origin); }

  // both sides start together, once both are ready
  async play() {
    this.mount(); const me = ++this.turn; this.seen = true; this.mark('playing'); const n = named(this.scene); await within(this.up, 9000); const src = await within(clip(n), 9000); if (me !== this.turn) return;
    this.left = new Set(['before', 'after']); this.video.poster = `media/${n}.webp`; const runs = await this.roll(src, `media/${n}.mp4`, me); if (me !== this.turn) return; if (!runs) this.left.delete('before');
    this.send({ type: 'play', scene: this.scene }); this.line?.cancel();
    this.line = $('.pg', this.btn).animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: Math.max(this.video.duration || 0, LEN[this.scene]) * 1000, easing: 'linear', fill: 'forwards' });
  }
  async roll(copy, file, me) {
    const v = this.video; for (const src of [copy, file]) {
      if (!src) continue; if (v.getAttribute('src') !== src) v.src = src; v.currentTime = 0; const yes = await within(v.play().then(() => true), 2500); if (me !== this.turn) return false;
      if (yes || (!v.error && !v.paused)) { if (src === file && copy) direct = true; return true; }
    }
    return false;
  }
  half(which) { if (this.state !== 'playing') return; this.left.delete(which); if (!this.left.size) this.mark('done'); }
  halt() { this.turn++; this.video.pause(); this.send({ type: 'stop' }); }
  mark(s) { this.state = s; if (s !== 'playing') this.line?.cancel(); const [ic, tx] = { idle: ['play', 'Play'], playing: ['rotate-ccw', 'Restart'], done: ['rotate-ccw', 'Play again'] }[s]; $('.lb', this.btn).innerHTML = icon(ic) + tx; }
  enter() { if (!this.seen && !calm.matches) this.play(); }
  away() { if (this.state === 'playing') { this.halt(); this.seen = false; this.mark('idle'); } }
  async restyle(k, v, from) {                                                    // dark or light, English or Arabic: same moment, other look
    if (!this.frame) { this.rest(false); return; } const was = this.state; if (was === 'playing') this.halt(); if (from !== this) this.send({ type: 'set', [k]: v }); this.rest(was === 'done');
    if (was === 'playing') { const me = this.turn; await wait(560); if (me === this.turn) this.play(); }
  }
  hear(m) {
    if (m.type === 'ready') { this.frame.classList.add('on'); this.send({ type: 'set', ...look }); this.isUp(); } if (m.type === 'ink') this.stat.dataset.ink = m.ink;
    if (m.type === 'playing') this.left.add('after'); if (m.type === 'done') this.half('after');   // 'done' also comes when somebody touches the phone: the recording then finishes alone
  }
}

class Computer {
  constructor(el) {
    this.el = el; this.mon = $('.mon', el); this.img = $('.scr2>img', el); this.aft = $('.aft', el); this.full = $('.full', el); this.page = 'home'; this.pages = $$('.pages button', el); this.sides = $$('.sides button', el);
    this.pages.forEach((b) => b.addEventListener('click', () => { if (b.value === this.page) return; this.show(b.value); this.open = false; this.mount(); })); this.sides.forEach((b) => b.addEventListener('click', () => this.side(b.value)));
    guard($('.cover', el), $('.scr2', el), (e, give) => { if (small.matches) { this.full.click(); return; } if (this.mon.dataset.side !== 'after') return; const r = this.aft.parentElement.getBoundingClientRect(), k = r.width / 1440; give(); this.send({ type: 'tap', x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }); });
  }
  get name() { return named({ home: 'dash', cards: 'cards', login: 'login' }[this.page]); }
  get picture() { return `media/desk-${this.mon.dataset.side === 'after' ? 'new-' : ''}${this.name}.webp`; }   // on a phone the whole screen is shown small, and opens as a picture
  send(m) { this.frame?.contentWindow?.postMessage(m, location.origin); }
  show(p) { this.page = p; press(this.pages, p); this.full.dataset.screen = p; links(); this.img.src = `media/desk-${this.name}.webp`; }
  side(v) { if (this.mon.dataset.side === v) return; this.mon.dataset.side = v; press(this.sides, v); links(); this.mon.classList.add('go'); clearTimeout(this.t); this.t = setTimeout(() => this.mon.classList.remove('go'), 1060); if (v === 'after' && this.page === 'login') this.send({ type: 'enter' }); }
  mount() {
    if (this.open) return; this.open = true; this.img.src = `media/desk-${this.name}.webp`; const still = small.matches, f = document.createElement(still ? 'img' : 'iframe'); f[still ? 'alt' : 'title'] = 'The new look on a computer';
    f.src = still ? `media/desk-new-${this.name}.webp` : `app/?screen=${this.page}&theme=${look.theme}&lang=${look.lang}`; this.aft.replaceChildren(f); this.frame = f;
  }
  unmount() { if (!this.open) return; this.open = false; this.aft.replaceChildren(); this.frame = null; }
  enter() { if (this.seen) return; this.seen = true; this.mount(); setTimeout(() => this.side('after'), calm.matches ? 0 : 1300); }
  away() {}
  restyle(k, v, from) { if (!this.open) return; if (small.matches) { this.open = false; this.mount(); return; } this.img.src = `media/desk-${this.name}.webp`; if (from !== this) this.send({ type: 'set', [k]: v }); }
  hear(m) { if (m.type === 'ready') this.send({ type: 'set', ...look }); if (m.type === 'screen' && m.v !== this.page) this.show(m.v); }
}

const links = () => $$('a[data-screen]').forEach((a) => { const c = small.matches && all.find((x) => x.picture && x.full === a); a.href = c ? c.picture : `app/?screen=${a.dataset.screen}&theme=${look.theme}&lang=${look.lang}`; });
const all = $$('.s').map((el) => (el.dataset.scene ? new Sample(el) : new Computer(el)));
function dress(k, v, from) { look[k] = v; root.dataset[k] = v; press($$(`[data-look=${k}] button`), v); links(); $('meta[name=theme-color]').content = look.theme === 'light' ? '#edf3f1' : '#070c14'; all.forEach((s) => s.restyle(k, v, from)); }
$$('[data-look] button').forEach((b) => b.addEventListener('click', () => { const k = b.parentElement.dataset.look; if (look[k] !== b.value) dress(k, b.value); })); links(); small.addEventListener('change', links);
addEventListener('message', (e) => {
  if (e.origin !== location.origin || e.data?.from !== 'wafer') return; const s = all.find((x) => x.frame?.contentWindow === e.source), m = e.data; if (!s) return;
  if ((m.type === 'theme' || m.type === 'lang') && look[m.type] !== m.v) dress(m.type, m.v, s); else s.hear(m);
});

// Frames load just before they are needed and go away again when they are far off.
const near = new IntersectionObserver((es) => es.forEach((e) => { const s = all.find((x) => x.el === e.target); if (e.isIntersecting) s.mount(); else s.unmount(); }), { rootMargin: '55% 0px' });
const view = new IntersectionObserver((es) => es.forEach((e) => {
  const s = all.find((x) => x.el === e.target.closest('.s')); s.part = e.intersectionRatio; if (s.part >= 0.6 && !document.hidden) s.enter(); if (s.part < 0.12) s.away();
  const top = all.reduce((a, b) => ((b.part || 0) > (a.part || 0) ? b : a)); $$('.nav a').forEach((a) => (a.hash === '#' + top.el.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
}), { threshold: [0, 0.12, 0.3, 0.6, 0.8] });
all.forEach((s) => { near.observe(s.el); view.observe($('.stage,.monw', s.el)); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) all.find((x) => (x.part || 0) >= 0.6)?.enter(); });
let id = 0; addEventListener('resize', () => { cancelAnimationFrame(id); id = requestAnimationFrame(window.fit); });
