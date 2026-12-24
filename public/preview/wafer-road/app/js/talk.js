// Talking to the person on the road. They come closer, you write or tap a suggestion, and they create a goal for you, change its share of the automatic savings or tell you what is left.
// In this sample the answers follow fixed rules (read.js finds name, amount, date and picture in a sentence); in the app a language model would do this.
import { S, G, E, t, dock, post } from './app.js';
import { GOALS, DONE, free, date, saved } from './copy.js';
import { ZOOM } from './way.js';
import { $, $$, icon, money, EASE, anim, reduced, keyed } from './core.js';
import { wish, mean, sure, look, called, clip } from './read.js';
import { R, closer, stoop, grid, name, esc, left, wave, speak, hush, setShare, bring, dress, rest } from './goals.js';

let D = null, mode = '', about = null, run = 0, busy = false, bar, log, chips, field, was = null;
const T = () => t().talk, wait = (ms) => new Promise((ok) => setTimeout(ok, reduced() ? Math.min(ms, 120) : ms));

// ── where everything is: the writing bar stands on the phone's keyboard, the lines above the head of the person ──
const screen = () => { try { return (!S.embed && parent !== window ? parent : window).visualViewport; } catch { return window.visualViewport; } };
// how far Safari has slid the page up, how much of it the keyboard still covers, and whether the keyboard is open at all
const room = () => { const v = screen(), on = v && !S.embed && v.scale < 1.05, up = on ? Math.max(0, Math.round(v.offsetTop)) : 0, keys = on ? Math.max(0, Math.round(G.H - v.height - up)) : 0; return [up, keys, up + keys > 120]; };
// the lines hang on the person's head and glide with it, the bar and its field with both (goals.js draws them together)
let Y = 0, lift = 0, later = 0; const px = (v) => (Math.abs(v) < 0.2 ? '' : `translate3d(0,${v.toFixed(2)}px,0)`);
const follow = (p) => { if (!bar) return; if (R.talk) log.style.transform = px(R.py - Y); bar.style.transform = px(p.b); field.form.style.transform = px(p.f); };
// Safari slides the page up by itself. Only where a browser does not do that is the bar lifted, and only once all is at rest: both together would throw it out of view
// .3: as quick as Safari's own slide, or the lines shoot past their place and sink back
const moved = () => { layTalk('', 0, false, 0.3); clearTimeout(later); later = setTimeout(() => layTalk('', 0, true, 0.3), 360); };
const tip = () => 104 * R.k - 14;                                                 // where the tip of a line stands: above the person's head
// grew: the bar has just become so much higher
export function layTalk(now, grew = 0, still = false, dur) {
  if (!R.talk || !bar) return; const [up, keys] = room(), was = lift; lift = still ? keys : Math.min(lift, keys);
  const typing = up + lift > 120, tall = 150 * ZOOM * R.k, from = Math.max(R.head, up), all = G.H - lift - bar.offsetHeight - from, head = Math.min(230, all - 12 - tall * 0.52), alone = typing && head < 120;
  // while one types, the person shows down to the shoulders; where there is no room for that, the lines have it all
  const lines = Math.round(alone ? all : typing ? head : Math.max(all - tall - 46 * R.k - 12, Math.min(200, all * 0.6))), y = from + lines + 12 + tall; Y = y; R.el.talk.classList.toggle('alone', alone); bar.style.bottom = lift + 'px'; log.style.top = from + 'px'; log.style.bottom = G.H - from - lines + 'px'; R.el.talk.style.setProperty('--at', tip().toFixed(1) + 'px'); low();
  if (now === 'open') closer(true, y); else if (now) closer(true, y, true); else stoop(y, reduced(), grew + lift - was, -grew, dur);
}
const slip = () => { const a = log?.scrollTop; for (const b of log?.children || []) b.classList.toggle('past', b.offsetTop + b.offsetHeight - a < 34); }, low = () => { log.scrollTop = log.scrollHeight; slip(); };

// ── lines ──
// a line that comes or grows makes room for itself: the ones above slide up instead of jumping
const GLIDE = { duration: 340, easing: EASE.drawer, fill: 'none' };
function slide(change) {
  const L = [...log.children].slice(-6), foot = (x) => x.getBoundingClientRect().bottom, was = L.map(foot); L.forEach((x) => x.glide?.cancel()); change(); low(); if (reduced()) return;
  L.forEach((x, i) => { const v = was[i] - foot(x); if (v > 1) x.glide = anim(x, [{ transform: `translateY(${v}px)` }, { transform: 'none' }], GLIDE); });
}
function bubble(html, c = '') {
  const b = document.createElement('div'); b.className = 't-b' + c; b.innerHTML = html; slide(() => { $$('.last', log).forEach((x) => x.classList.remove('last')); if (!c.includes('own')) b.classList.add('last'); log.append(b); });
  anim(b, [{ opacity: 0, transform: `translateY(${reduced() ? 0 : 10}px) scale(.94)` }, { opacity: 1, transform: 'none' }], { duration: 260, delay: b.previousSibling && !reduced() ? 60 : 0, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' }); return b;
}
// the bubble opens from the size of the three dots: the round corners go along and the tip stays on it (a to b: its sides, y: its upper edge, h: its lower edge)
const shape = (a, b, y, h, at) => `path("M${[a + 20, y]}H${b - 20}A20 20 0 0 1 ${[b, y + 20]}V${h - 20}A20 20 0 0 1 ${[b - 20, h]}H${at + 12}V${h + 9}H${at - 12}V${h}H${a + 20}A20 20 0 0 1 ${[a, h - 20]}V${y + 20}A20 20 0 0 1 ${[a + 20, y]}Z")`;
function unfold(b, w0, h0) {
  const q = b.getBoundingClientRect(), w = Math.ceil(q.width), h = Math.ceil(q.height), more = Math.max(0, h - h0), side = Math.max(0, w - w0), ltr = R.sd > 0, at = ltr ? tip() : w - tip();
  if (more || side) anim(b, [{ clipPath: shape(ltr ? 0 : side, ltr ? w - side : w, more, h, at) }, { clipPath: shape(0, w, 0, h, at) }], GLIDE); return more > 10 && !reduced() ? 120 : 0;                      // so long the first word waits for the upper edge
}
const split = (html) => { const d = document.createElement('div'); d.innerHTML = html; const out = []; for (const n of [...d.childNodes]) { if (n.nodeType !== 3) { out.push(n.outerHTML); continue; } for (const w of n.data.split(/(\s+)/)) out.push(/\S/.test(w) ? `<span class="w">${esc(w)}</span>` : w); } return out.join(''); };          // word by word, so it reads as if spoken
async function say(html, { small = '', more = '', next = [], as = '' } = {}) {
  const id = ++run; busy = true; mode = as; offer([]); const b = bubble('<div class="t-w"><i></i><i></i><i></i></div>'); await wait(520); if (id !== run) return; const w0 = b.offsetWidth, h0 = b.offsetHeight; slide(() => { if (more) b.classList.add('wide'); b.innerHTML = split(html) + (small ? `<small>${small}</small>` : '') + more; });
  const late = unfold(b, w0, h0), w = $$(':scope>.w,:scope>.money,:scope>.tie', b); if (!reduced()) w.forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: late + i * 38, fill: 'backwards' })); $$('small,.g-gr,.t-card', b).forEach((x, i) => anim(x, [{ opacity: 0, transform: `translateY(${reduced() ? 0 : 8}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, delay: late + w.length * 38 + 60 + i * 70, fill: 'backwards' }));
  speak(260 + late + w.length * 62); await wait(Math.min(900, 140 + w.length * 38) + late); if (id !== run) return; busy = false; offer(next);
}
// what one could say next, as buttons. An entry is a text, or [text, what it means]
function offer(L) {
  const h = bar.offsetHeight; chips.innerHTML = L.map((x, i) => { const [s, to, main] = Array.isArray(x) ? x : [x]; return `<button class="btn ${main ? 'btn-p' : 'btn-q'}" data-say="${esc(s)}"${to ? ` data-to="${to}"` : ''} type="button">${main ? icon('plus') : ''}${esc(s)}</button>`; }).join(''); chips.scrollLeft = 0; if (bar.offsetHeight !== h) layTalk('', bar.offsetHeight - h);
  if (!reduced()) $$('.btn', chips).forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 40, fill: 'backwards' }));
}
const can = (g) => (g ? [[T().can[0], 'raise'], [T().can[1], 'new']] : [[T().can[1], 'new']]);

// ── putting a goal together: it only asks for what is still missing ──
const share = () => Math.min(D?.pc ?? 10, free()), plate = (pic, title, ...rows) => `<div class="t-card"><img src="img/land/isle-${pic}.webp" alt=""><div><b>${title}</b>${rows.map((x) => `<span>${x}</span>`).join('')}</div></div>`;
const card = () => plate(D.pic, esc(D.name), money(D.of, 0), D.by ? t().way.by(date(D.by, S.lang)) : T().nodate, ...(share() ? [T().auto(share())] : []));
const merge = (q) => { if (q.name && !D.name) D.name = q.name; if (q.of) D.of = q.of; if (q.by !== undefined) D.by = q.by; if (q.pic && !D.pic) D.pic = q.pic; if (q.pc !== undefined) D.pc = q.pc; };
function next() {
  const l = T(); if (!D.name) return say(l.what, { small: l.tip, next: l.eg, as: 'name' }); if (!D.of) return say(l.cost(esc(D.name)), { next: l.costs, as: 'cost' }); if (D.by === undefined) return say(l.when, { next: l.whens, as: 'when' });
  if (!D.pic) return say(l.look, { more: grid(''), as: 'look' }); return say(l.ok, { more: card(), next: oks(), as: 'ok' });
}
const oks = () => [[t().create, 'make', 1], [T().other[0], 'cost'], [T().other[1], 'when'], [T().other[2], 'look']];
// what comes after an answer: the open question of a new goal once more, or what one could do now
function onward(g) {
  if (!D) return { next: can(g) }; const l = T(), n = `${esc(D.name)}: `; if (mode === 'cost') return { small: n + l.cost2, next: l.costs, as: mode }; if (mode === 'when') return { small: n + l.when, next: l.whens, as: mode };
  if (mode === 'look') return { small: n + l.look, more: grid(D.pic || ''), as: mode }; return { more: card(), next: oks(), as: 'ok' };
}
const nearest = () => GOALS.filter(left).sort((a, b) => b.now / b.of - a.now / a.of)[0];
let coming = 0;                                                                  // a new goal is on its way to the road: until it is there, a touch on the person does not begin another talk
async function make() { const g = { en: D.name, ar: D.name, now: 0, of: D.of, pic: D.pic, auto: share(), ...(D.by ? { by: D.by } : {}) }; D = null; GOALS.push(g); coming = performance.now() + 900; await closeTalk(); bring(g); post({ type: 'made', v: g.en }); }

// ── answering ──
function give(g, pc) { const n = g === about ? '' : name(g); about = g; const most = g.auto + free(); if (pc > g.auto && !free()) return say(T().none, { next: can(g) }); const b = setShare(g, pc); return say(pc > most ? T().most(b, n) : t().way.raised(b, n), { next: [[T().can[1], 'new']] }); }
function raise(g, less) {                                                          // less: only smaller shares to choose from
  if (!g) return help(); const n = g === about ? '' : name(g); about = g; const top = g.auto + free(); if (less && g.auto) return say(T().raise(g.auto, n), { next: [...new Set([g.auto - 5, Math.floor(g.auto / 10) * 5, 0].filter((v) => v >= 0 && v < g.auto))].slice(0, 3).map((v) => v + '%'), as: 'raise' }); if (!free()) return say(T().none, { next: can(null) }); return say(T().raise(g.auto, n), { next: [...new Set([g.auto + 10, g.auto + 20, top].filter((v) => v <= top))].slice(0, 3).map((v) => v + '%'), as: 'raise' }); }
const help = () => say(T().help, onward(about)), change = () => say(T().fix, { next: [[T().other[0], 'cost'], [T().other[1], 'when'], [T().other[2], 'look']], as: 'fix' });
const PART = [['cost', /\b(?:amount|price|costs?)\b|مبلغ|السعر|سعره|التكلفة/i], ['when', /\b(?:date|deadline)\b|تاريخ|موعد/i], ['look', /\b(?:picture|image|photo)\b|صور[ةهت]/i], ['pc', /\b(?:share|percent(?:age)?)\b|حص[ةهت]|نسب[ةهت]/i]], full = () => D.name && D.of && D.by !== undefined && D.pic;
const worn = (p) => { if (about.pic === p) return say(T().goal(name(about), money(left(about), 0)), { next: can(about) }); dress(about, p); return say(T().worn(name(about)), { more: plate(p, name(about), `${money(about.now, 0)} ${t().of} ${money(about.of, 0)}`), next: can(about) }); };
const steps = {                                                                  // what a button means
  new: () => { D = {}; return next(); }, raise: () => raise(about), make, cost: () => say(T().cost2, { next: T().costs, as: 'cost' }), when: () => say(T().when, { next: T().whens, as: 'when' }), look: () => say(T().look, { more: grid(D?.pic), as: 'look' }), title: () => say(T().name2, { as: 'title' }),
  pc: () => { const s = share(), top = free(); return top ? say(T().raise(s), { next: [...new Set([s + 10, s + 20, top].filter((v) => v <= top))].slice(0, 3).map((v) => v + '%'), as: 'pc' }) : say(T().none, { next: [[t().create, 'make', 1]], as: 'ok' }); },
};
// in the middle of a new goal somebody may speak of something else. 'ask': it gets an answer and what was open stays open; 'do': another goal is to change, the new one is dropped
const into = (text) => look(/(?:\binto|\bto|إلى|الى)\s+(.+)$/i.exec(text)?.[1] || ''), PIC = /\b(?:picture|image|photo|icon)\b|صور[ةهت]|[أا]يقون[ةهت]/i, TIP = /recommend|advi[cs]e|نصيح|نصح/i, OF = /\b(?:of|for)\s+(?:the|my)\b|(?:صور[ةه]|مبلغ|تاريخ|موعد|اسم|حص[ةه]|نسب[ةه])\s+(?:ال|هدف)/i;
function aside(text, q, g, past) {
  const n = text.trim().split(/\s+/).length, it = sure(text, GOALS), part = PART.some(([, r]) => r.test(text)), mine = mode === 'ok' || mode === 'fix' || mode === 'pc';
  if (mode === 'title' || q.make || (q.no && n < 4) || (mine && (q.yes || [it, past].some((x) => x && x.pic === D.pic)))) return ''; if (past || q.out) return 'ask'; if (mode === 'name' && q.turn) return 'do';
  if (q.pay && q.num && it && q.pc === undefined) return 'ask'; if (q.of || q.by !== undefined) return ''; if ((q.thx || q.hi || q.salam) && !q.pic && !q.thing && !g && n < 6) return 'ask';
  if (!g && (q.wh || !q.pic) && (q.list || q.sum || q.how || (q.near && (q.wh || TIP.test(text))))) return 'ask'; if (it && q.drop) return 'ask'; if (it && (((q.raise || q.rest) && !q.wh) || (q.turn && (!mine || OF.test(text))))) return 'do';
  return (q.wh || (q.ask && it && mode !== 'look')) && !(mine && part) ? 'ask' : '';
}
function answer(text) {                                                            // past: something is asked of a goal that is already complete
  const q = wish(text); if (q.top && sure(text, GOALS)) q.raise = true;                // the car comes first: a higher share
  const l = T(), g = mean(text, GOALS, DONE), old = !q.make && (g ? !left(g) && g : sure(text, DONE)), past = old && ((!q.of && (q.wh || q.left || q.raise || q.turn || q.drop)) || (q.pay && q.num)) ? old : null, off = D ? aside(text, q, g, past) : ''; if (off && (off === 'do' || !D.name)) { D = null; mode = ''; }
  if (q.rel && !(D && off)) { const x = D ? share() : (g || about)?.auto; if (x !== undefined && (q.rel === 1 || q.pc <= x)) q.pc = Math.max(0, Math.min(100, x + (q.less ? -q.pc : q.pc))); }      // by so much, not to so much
  if (D && !off) {                                                                       // in the middle of a new goal
    const only = !q.of && q.by === undefined;                                    // without a new amount or date
    if (q.make && q.name && ['cost', 'when', 'look', 'pc'].includes(mode)) { D = {}; mode = 'name'; }
    if (mode === 'ok' || mode === 'fix') {                                       // it is put together: yes, no, or what should be different
      const n = q.make ? undefined : called(text), part = PART.find(([, r]) => r.test(text))?.[0]; if (n !== undefined) { if (!n) return steps.title(); D.name = n; return next(); }
      const p = into(text) || q.pic; if (part === 'look' && p && p !== D.pic) { D.pic = p; return next(); } if (part && only && q.pc === undefined) return steps[part](); if (q.drop && only) { D = null; return help(); }
      if (mode === 'ok' && only && q.yes && !(q.make && q.name)) return make(); if (q.name && (q.make || (q.fresh && q.pic && q.pic !== D.pic))) { D = {}; mode = 'name'; }
    }
    if (q.no && only && text.trim().split(/\s+/).length < 4) {                  // "no" means something else after every question
      if (!q.quit && mode === 'ok') return change(); if (!q.quit && mode === 'when' && !full()) { D.by = null; return next(); } if (full() && mode !== 'ok' && mode !== 'fix') return next(); D = null; return help();
    }
    if (mode === 'fix' && only && q.pc === undefined && !q.yes) return change();
    if (mode === 'title') { const n = called(text) || clip(text); if (!n) return steps.title(); D.name = n; return next(); }
    if (mode === 'pc') { const v = q.pc ?? (q.of <= 100 ? q.of : undefined); if (v === undefined) return steps.pc(); D.pc = v; return next(); }
    if (mode === 'cost' && !q.of) { if (q.by !== undefined) D.by = q.by; return steps.cost(); }
    if (mode === 'when') { const y = /^\D*(20[2-9]\d)\D*$/.exec(text); if (q.by === undefined) q.by = q.idk ? null : wish('in ' + text).by; if (q.by === undefined && y) { D.by = [+y[1], 12]; return next(); } if (q.by === undefined) return steps.when(); D.by = q.by; return next(); }
    if (mode === 'look') { const p = look(text) || (q.idk ? 'gift' : null); if (!p) return steps.look(); D.pic = p; return next(); }
    if (mode === 'name' && !q.of && (!q.name || ((q.ask || q.hint || (q.yes && text.trim().split(/\s+/).length < 3)) && !q.pic))) return steps.new(); merge(q); return next();
  }
  if (past) return say(l.done(name(past)), onward(null)); if (q.out && !q.make) return help();
  const other = q.wh || q.list || q.sum || q.how || q.near || q.hint || q.thx || q.hi || q.salam || q.drop || q.turn || q.less || (q.raise && sure(text, GOALS)) || (q.pay && q.num);      // a request, not the choice of a picture
  if (mode === 'pic' && about && !q.make && !q.of && !other) { const p = look(text); if (p) return worn(p); if (q.no) return help(); if (q.name && !q.raise && !q.edit && !q.want && text.trim().split(/\s+/).length < 4) return say(l.look, { more: grid(about.pic), as: 'pic' }); }
  if (!D && !q.make && (g || about) && PIC.test(text) && !q.of) {      // another picture for a goal that is already there
    about = g || about; const p = into(text); return p && p !== about.pic ? worn(p) : say(l.look, { more: grid(about.pic), as: 'pic' });
  }
  if (q.edit && !q.make && !q.raise && (!q.of || PART.some(([, r]) => r.test(text)))) return help();
  if (!q.make && !q.of && !q.pic && !q.thing && !g && text.trim().split(/\s+/).length < 6) {      // a kind word gets one back
    if (q.salam) return say(l.salam, onward(about)); if (q.thx) return say(l.thx, onward(about)); if (q.hi) return say(l.hi, onward(about));
  }
  if (q.sum && !g && !q.make && !q.of) return say(l.total(money(saved(), 0)), onward(about));
  if (q.where && !g && !q.make) { const x = nearest(); if (x) { about = x; return say(l.goal(name(x), money(left(x), 0)), onward(x)); } }
  if (q.how && !g && !q.make && !q.of && q.pc === undefined) return say(t().cards.howT, onward(about));
  if (!q.make && q.pc === undefined && ((q.pay && q.num && g) || q.put)) { about = g || about; return say(l.pay(t().add), onward(about)); }
  if (!D && q.hint && !g && !q.of && !q.pic && q.by === undefined) return steps.new();
  if (mode === 'raise' && about && (q.pc !== undefined || (q.of && q.of <= 100))) return give(g || about, q.pc ?? q.of);
  if (!q.make && !q.of) {                                                        // about a goal that is already there
    if (!D && q.rest && g) { if (free()) return give(g, g.auto + free()); about = g; return say(l.none, { next: can(g) }); } if (q.part && q.spare && !g) return say(t().way.rest(free()) + '.', onward(about));
    if (q.drop) return help(); if ((q.near || (q.wh && q.raise && !about)) && !g) { const x = nearest(); if (x) { about = x; return say(l.goal(name(x), money(left(x), 0)), onward(x)); } }
    if (q.list && !g) { const x = nearest(); if (x) { about = x; return say(l.count(GOALS.filter(left).length, name(x), money(left(x), 0)), onward(x)); } }
    if ((q.left || (q.ask && g)) && !(q.part && !D && (g || about))) { const x = g || (!D && about); if (x) { about = x; return say(l.left(name(x), money(x.now, 0), money(x.of, 0), money(left(x), 0)), onward(x)); } }
    if (!D && q.raise && (g || (about && !q.buy && !q.pic))) return q.pc === undefined ? raise(g || about, q.less) : give(g || about, q.pc); if (q.ask) return help();
  }
  if (!D && !(q.no && !q.make && !q.of && !q.pic && text.trim().split(/\s+/).length < 4) && (q.fresh || q.of || (q.pic && q.name))) { D = {}; merge(q); return next(); } return help();
}
const shut = () => { if (room()[2]) field.blur(); };                               // sent: the phone's keyboard makes way, the person and the whole answer are in view
async function tell(text, to) {                                                  // your own line, then the answer
  text = text.trim(); if (!text || busy || !R.talk) return; shut(); field.value = ''; offer([]); bubble(esc(text), ' own'); busy = true; const id = run; await wait(260); if (!R.talk || id !== run) return; busy = false; if (to) steps[to](); else answer(text);
}

// ── open and close ──
function head(on) {
  const h = R.el.head, [b, plus] = $$('.round', h); $('h1', h).textContent = on ? T().h : t().nav.goals; plus.style.visibility = on ? 'hidden' : ''; b.dataset.w = on ? 'end' : 'out'; if (!reduced()) anim($('h1', h), [{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'none' });
}
const away = () => `translateY(${G.H - R.top + 40}px)`, here = (x) => getComputedStyle(x).transform;                                  // here: where it is at this moment, also halfway
export function openTalk({ about: i = R.at } = {}) {
  if (R.talk || performance.now() < coming) return; hush(); const s = R.L[i], g = s?.g; R.talk = true; D = null; busy = false; about = g && !s.done && left(g) ? g : null; was = document.activeElement; post({ type: 'talk', v: true });
  const q = R.el.talk; q.hidden = false; q.setAttribute('aria-label', T().h); q.innerHTML = `<div class="t-log" role="log" aria-live="polite"></div><div class="t-bar"><div class="t-chips"></div><form class="t-form"><input type="text" enterkeyhint="send" autocomplete="off" maxlength="140" placeholder="${T().ph}" aria-label="${T().ph}"><button class="t-send" aria-label="${T().send}">${icon('send')}</button></form></div>`;
  log = $('.t-log', q); log.addEventListener('scroll', slip, { passive: true }); bar = $('.t-bar', q); chips = $('.t-chips', q); field = $('input', q); lift = 0; R.follow = follow; E.trail.classList.add('talking'); head(true); R.el.sheet.inert = true; dock.away(true); R.out = anim(R.el.sheet, [{ transform: here(R.el.sheet) }, { transform: away() }], { duration: 460, easing: EASE.drawer }); layTalk('open');
  anim(bar, [{ transform: `translateY(${bar.offsetHeight + 40}px)` }, { transform: 'none' }], { duration: 480, delay: 140, easing: EASE.drawer, fill: 'backwards' }); if (matchMedia('(hover:hover) and (pointer:fine)').matches && keyed(was)) field.focus({ preventScroll: true });
  const id = ++run; setTimeout(() => { if (id !== run) return; wave(); if (about) say(T().goal(name(about), money(left(about), 0)), { next: can(about) }); else if (g) say(T().done(name(g)), { next: can(null) }); else steps.new(); }, reduced() ? 60 : 560);
}
export function closeTalk() {
  if (!R.talk) return Promise.resolve(); run++; busy = false; mode = ''; R.talk = false; post({ type: 'talk', v: false }); const q = R.el.talk, b = bar, s = R.el.sheet, out = R.out, back = was; field.blur(); head(false); log.style.pointerEvents = b.style.pointerEvents = 'none';                      // on their way out they catch no touch any more
  anim(log, [{ opacity: 1 }, { opacity: 0 }], { duration: 180 }); anim(b, [{ transform: here(b) }, { transform: `translateY(${b.offsetHeight + 40}px)` }], { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)' }); const a = anim(s, [{ transform: here(s) }, { transform: 'none' }], { duration: 560, delay: 120, easing: EASE.drawer }); a.finished.then(() => { a.cancel(); out?.cancel(); }, () => {});
  s.inert = false; dock.away(false); if (about) about.quiet = true; return closer(false).then(() => { if (R.talk || S.screen !== 'goals') return; E.trail.classList.remove('talking'); q.hidden = true; q.innerHTML = ''; bar = log = chips = field = null; if (back?.isConnected && back.matches?.('.r-me,.round') && document.activeElement === document.body) back.focus({ preventScroll: true }); rest(); });
}
export function again(q) {                                                       // the page was laid out anew while talking: same lines, new places
  R.el.talk.replaceWith(q); R.el.talk = q; head(true); R.el.sheet.inert = true; R.out = anim(R.el.sheet, [{ transform: away() }, { transform: away() }], { duration: 1 }); layTalk(true);
}
export function touchTalk() {
  E.trail.addEventListener('click', (e) => {
    if (!R.talk) return; const c = e.target.closest('[data-say]'); if (c) { tell(c.dataset.say, c.dataset.to); return; } if (e.target.closest('[data-w=end]')) { e.stopPropagation(); closeTalk(); return; } if (e.target.closest('.r-me')) { wave(); return; }
    const p = e.target.closest('.t-b.last .g-gr [data-p]'); if (p && !busy && (D || (mode === 'pic' && about))) { shut(); $$('.g-gr button', p.parentNode).forEach((x) => x.setAttribute('aria-pressed', x === p)); if (D) { D.pic = p.dataset.p; next(); } else worn(p.dataset.p); }
  }, true);
  E.trail.addEventListener('submit', (e) => { e.preventDefault(); if (R.talk) tell(field.value); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && R.talk && !dock.k) closeTalk(); }); const v = screen(); ['resize', 'scroll'].forEach((k) => v?.addEventListener(k, moved));
}
