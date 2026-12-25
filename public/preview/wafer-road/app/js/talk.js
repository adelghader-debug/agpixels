// Talking to the person on the road. They come closer, you write or tap a suggestion, and they create a goal for you, change its share of the automatic savings or tell you what is left.
// In this sample the answers follow fixed rules (read.js finds name, amount, date and picture in a sentence); in the app a language model would do this.
import { S, G, E, t, dock, post, visit, wallet } from './app.js';
import { GOALS, DONE, WALLET, COLLECT, free, date, late, saved, ever, mark } from './copy.js';
import { ZOOM } from './way.js';
import { $, $$, icon, money, fmt, EASE, anim, reduced, keyed } from './core.js';
import { wish, mean, sure, both, look, called, clip, plainly, past as gone, source, heard, moves, nobody, alone, leaves, quits, rather, barely, sole, ontop, toward, unnamed, anygoal, ofit, goesback, thatmoney, plain, JOINT } from './read.js';
import { R, closer, stoop, grid, name, esc, left, wave, speak, hush, setShare, bring, dress, rest, amounts, lead, renew, setHold, soon } from './goals.js';
import { addMoney, walletBox } from './money.js';

let D = null, mode = '', about = null, onYes = '', todo = null, dated = null, ended = null, stood = null, run = 0, busy = false, early = '', bar, log, chips, field, was = null;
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
async function say(html, { small = '', more = '', next = [], as = '', yes = '' } = {}) {        // yes: what a "yes" to this line means
  const id = ++run; busy = true; mode = as; onYes = yes; offer([]); const b = bubble('<div class="t-w"><i></i><i></i><i></i></div>'); await wait(520); if (id !== run) return; const w0 = b.offsetWidth, h0 = b.offsetHeight; slide(() => { if (more) b.classList.add('wide'); b.innerHTML = split(html) + (small ? `<small>${small}</small>` : '') + more; });
  const late = unfold(b, w0, h0), w = $$(':scope>.w,:scope>.money,:scope>.tie', b); if (!reduced()) w.forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 200, delay: late + i * 38, fill: 'backwards' })); $$('small,.g-gr,.t-card', b).forEach((x, i) => anim(x, [{ opacity: 0, transform: `translateY(${reduced() ? 0 : 8}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, delay: late + w.length * 38 + 60 + i * 70, fill: 'backwards' }));
  speak(260 + late + w.length * 62); await wait(Math.min(900, 140 + w.length * 38) + late); if (id !== run) return; busy = false; const e = early; early = ''; if (e && field.value.trim() === e) return tell(e, button(e, next.map((x) => (Array.isArray(x) ? x : [x])))); offer(next);
}
// what one could say next, as buttons. An entry is a text, or [text, what it means, how it looks: 1 the main one with a plus, 2 the main one, 3 red]
function offer(L) {
  const h = bar.offsetHeight; chips.innerHTML = L.map((x, i) => { const [s, to, main] = Array.isArray(x) ? x : [x]; return `<button class="btn ${main === 3 ? 'btn-r' : main ? 'btn-p' : 'btn-q'}" data-say="${esc(s)}"${to ? ` data-to="${to}"` : ''} type="button">${main === 1 ? icon('plus') : ''}${esc(s)}</button>`; }).join(''); chips.scrollLeft = 0; if (bar.offsetHeight !== h) layTalk('', bar.offsetHeight - h);
  if (!reduced()) $$('.btn', chips).forEach((x, i) => anim(x, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: i * 40, fill: 'backwards' }));
}
const can = (g) => (!g ? [[T().can[1], 'new']] : g.hold ? [[t().way.resume, 'go'], [T().can[1], 'new']] : [...(late(g) ? [[T().other[1], 'ewhen']] : WALLET.now >= 1 ? [[T().can[2], 'put']] : []), [T().can[0], 'raise'], [T().can[1], 'new']]);

// ── putting a goal together: it only asks for what is still missing ──
const share = () => Math.min(D?.pc ?? 10, free()), plate = (pic, title, ...rows) => `<div class="t-card"><img src="img/land/isle-${pic}.webp" alt=""><div><b>${title}</b>${rows.map((x) => `<span>${x}</span>`).join('')}</div></div>`;
const card = () => plate(D.pic, esc(D.name), money(D.of, 0), D.by ? t().way.by(date(D.by, S.lang)) : T().nodate, T().auto(share()));
const merge = (q) => { if (q.name && !D.name) D.name = q.name; if (q.of) D.of = q.of; if (q.by !== undefined) { D.by = q.by; D.gone = null; } else if (q.gone) D.gone = q.gone; if (q.pic && !D.pic) D.pic = q.pic; if (q.pc !== undefined) D.pc = q.pc; };
function next() {
  const l = T(); if (!D.name) return say(l.what, { small: l.tip, next: l.eg, as: 'name' }); if (D.gone) return passed(D.gone); if (!D.of) return say(l.cost(esc(D.name)), { next: l.costs, as: 'cost' }); if (D.by === undefined) return say(l.when, { next: l.whens, as: 'when' });
  if (!D.pic) return say(l.look, { more: grid(''), as: 'look' }); return say(l.ok, { more: card(), next: oks(), as: 'ok' });
}
const oks = () => [[t().create, 'make', 1], [T().other[0], 'cost'], [T().other[1], 'when'], [T().other[2], 'look']], start = (q) => { D = {}; merge(q); return q.big ? huge() : next(); }, huge = () => say(T().big, D ? { next: T().costs, as: 'cost' } : { next: sizes(about), as: 'ecost' });
// a date that has passed: the same one when it comes round again
const round = ([y, m, d]) => { const n = new Date(), k = n.getFullYear() + (m > n.getMonth() + 1 ? 0 : 1); return d ? [k, m, m === 2 ? Math.min(d, 28) : d] : [k, m]; };
function passed(d, to = round(d), n = '') { dated = to; const a = date(d, S.lang), b = date(dated, S.lang); return say(n ? T().over(n, a, b) : T().gone(a, b), { next: [[t().way.aimB(b), 'then', 2], [T().other[1], D ? 'when' : 'ewhen']], yes: 'then', as: 'gone' }); }
// what comes after an answer: the open question of a new goal once more, or what one could do now
function onward(g) {
  if (!D) return { next: can(g) }; const l = T(), n = `${esc(D.name)}: `, m = mode === 'cost' || !D.of ? 'cost' : mode === 'when' || mode === 'gone' || D.by === undefined ? 'when' : mode === 'look' || !D.pic ? 'look' : 'ok';
  if (m === 'cost') return { small: n + l.cost2, next: l.costs, as: m }; if (m === 'when') { D.gone = null; return { small: n + l.when, next: l.whens, as: m }; }
  return m === 'look' ? { small: n + l.look, more: grid(D.pic || ''), as: m } : { more: card(), next: oks(), as: m };
}
const nearest = () => GOALS.filter(left).sort((a, b) => b.now / b.of - a.now / a.of)[0], none = () => { if (D) return help(); D = {}; return say(DONE.length ? T().noOpen : T().noGoal, { next: T().eg, as: 'name' }); }, closest = () => { const x = nearest(); if (!x) return none(); about = x; return say(T().goal(name(x), money(left(x), 0)), onward(x)); };
let coming = 0;                                                                  // a new goal is on its way to the road: until it is there, a touch on the person does not begin another talk
async function make() { const g = { en: D.name, ar: D.name, now: 0, of: D.of, pic: D.pic, auto: share(), ...(D.by ? { by: D.by } : {}) }; D = null; GOALS.push(g); coming = performance.now() + 900; await closeTalk(); bring(g); post({ type: 'made', v: g.en }); }

// ── a goal that is already there ──
// Its pause, its share, its amount, its date and its name change at once. Where money moves or a goal ends it says what will happen, and the last tap is yours
let onto = null, rich = false, asked;                                                   // onto: [from, to], from one goal to another with one yes. rich: "my savings" were named, so it takes a word why the wallet holds less. asked: the amount that was named, also when less than that can move
const rests = (g) => say(T().rests(name(g)), { ...onward(g), yes: D ? '' : 'go' });
const lockNote = (g, v = 1) => (g?.lock && v < left(g) ? T().locksIn(name(g)) : '');           // a locked goal keeps what it gets: that belongs to the question, not behind it
const jobs = {
  take(g, v) {
    asked = v; if (mode !== 'take' || onto?.[0] !== g) onto = null; const l = T(), w = t().way, n = name(g), to = onto && name(onto[1]), top = to ? Math.min(g.now, left(onto[1])) : g.now, small = to && (v || 0) > top && top < g.now ? l.noMore(to) : ''; if (g.lock) return say(l.lock(n), onward(g)); if (!(g.now > 0)) return say(l.nothing(n), onward(g)); const x = Math.min(v || 0, top);
    if (x) return say(to ? (x === g.now ? l.moveAll : l.moveV)(money(x, 0), n, to) : x === g.now ? l.takeAll(money(x, 0), n) : l.takeV(money(x, 0), n), { small: small || lockNote(to && onto[1], x), next: [[to ? l.moveB(fmt(x, 0)) : w.takeB(fmt(x, 0)), 'get:' + x, 2], [l.other[0], 'take']], yes: 'get:' + x, as: 'take' });
    return say(to ? l.moveQ(money(g.now, 0), n, to) : l.take(money(g.now, 0), n), { small: lockNote(to && onto[1]), next: amounts(top, true).map((y) => [y === g.now ? w.all : fmt(y, 0), 'get:' + y]), as: 'take' });
  },
  put(g, v) {                                                                    // never more than the wallet holds, never more than the goal still needs
    asked = v; const l = T(), w = t().way, n = name(g), m = Math.floor(WALLET.now), most = Math.min(left(g), m), x = Math.min(v || 0, most), byCard = [w.card, 'card'], why = rich && (v || 1) > m && !WALLET.held && GOALS.some((y) => y.now > 0) ? l.inGoals(m < 1) : ''; if (g.hold) return rests(g); if (m < 1) return say(l.purse0, { small: why, next: [[...byCard, 2], [l.can[1], 'new']], yes: 'card', as: 'put' });
    const small = v > x && x === left(g) ? l.noMore(n) : ''; if (x) return say(v > x && !small ? l.putAll(money(x, 0), n) : l.putV(money(x, 0), n), { small: [small || why, lockNote(g, x)].filter(Boolean).join(' '), next: [[w.put(fmt(x, 0)), 'pay:' + x, 2], v > x && !small ? byCard : [l.other[0], 'put']], yes: 'pay:' + x, as: 'put' });
    return say(l.put(money(m, 0), n), { small: lockNote(g), next: amounts(most).map((y) => [fmt(y, 0), 'pay:' + y]), as: 'put' });
  },
  hold(g) { if (g.hold) return rests(g); setHold(g, true); return say(T().paused(name(g)), onward(g)); },
  go(g) { if (!g.hold) return steps.keep(); const less = setHold(g, false); return say(T().again(name(g)), { ...(less ? { small: T().auto(g.auto) } : {}), ...onward(g) }); },
  to(g, v) { const [a, how] = given; if (how === 'drop') return work('drop', a, { to: g, v }); onto = [a, g]; if (!left(a)) return over(a, { out: true, to: true }); mode = 'take'; return work('take', a, v); },
  drop(g, d) { onto = d && d.to !== g && g.now > 0 ? [g, d.to, d.v] : null; const l = T(), n = name(g), to = onto?.[1], part = to ? Math.min(onto[2] || g.now, g.now, left(to)) : 0; return g.lock ? say(l.lock(n), onward(g)) : say(to ? l.dropTo(n, money(g.now, 0), name(to), part < g.now ? money(part, 0) : '') : l.drop(n, g.now > 0 ? money(g.now, 0) : ''), { small: to && part < Math.min(onto[2] || g.now, g.now) ? l.noMore(name(to)) : lockNote(to, part), next: [[t().way.del, 'erase', 3], ...(!to && g.now > 0 && GOALS.some((x) => x !== g && left(x) && fits.to(x)) ? [[l.elsewhere, 'other']] : []), [l.keep, 'keep']], yes: 'erase', as: 'drop' }); },
  left: (g) => say(T().left(name(g), money(g.now, 0), money(g.of, 0), money(left(g), 0)), onward(g)),
  share: (g, x) => (typeof x === 'number' ? give(g, x) : raise(g, x)),              // x: how much, or true = less than now
  edit(g, v) { return v ? alter(g, v) : say(T().fix2(name(g)), { next: [[T().other[0], 'ecost'], [T().other[1], 'ewhen'], [T().other[2], 'elook']], as: 'edit' }); },
};
// which goal is meant? With only one that fits there is nothing to ask. of: only those were named. v: how much, 'half' is half of what can be moved
const fits = { take: (g) => g.now > 0 && !g.lock, put: (g) => !g.hold, hold: (g) => !g.hold, go: (g) => g.hold, drop: (g) => !g.lock, share: (g, x) => !g.hold && (x !== true || g.auto > 0), edit: () => true, left: () => true, to: (g) => !g.hold };
function work(what, g, v, of = GOALS) {
  const out = what === 'take', over1 = out && of === GOALS ? still() : []; if (!GOALS.length && !over1.length) return out ? cash() : none();
  if (!g) { const L = [...over1, ...of.filter((x) => left(x) && fits[what](x, v))]; if (!L.length && of === GOALS) return out ? cash() : help(); if (L.length > 1) { todo = [what, v, L]; return say(what === 'to' ? T().toWhich : T().which, { next: L.map((x) => x[S.lang]), as: 'which' }); } g = L[0] || of[0]; }
  if (out && !left(g)) return over(g, { out: true });
  if (v === 'half' && what !== 'to') v = Math.round((what === 'put' ? Math.min(left(g), WALLET.now) : g.now) / 2); about = g; return jobs[what](g, v);
}
// "to another goal", and not which one: it is asked. given: the goal the money comes from, and whether it is deleted
let given = null;
function whereto(how, from, v) {
  const L = GOALS.filter((x) => x !== from && left(x) && fits.to(x)); if (left(from) ? !fits[how](from) : !from.kept) return left(from) ? work(how, from) : over(from, { out: true }); given = [from, how]; return L.length ? work('to', null, v, L) : help();
}
const sizes = (g) => [0.9, 1.25, 1.5].map((k) => { const v = g.of * k, p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }).filter((v) => v > g.now && v !== g.of && !(g.lock && v < g.of)).map((v) => fmt(v, 0));
// said as what it shall be, or by how much more or less: "raise it by 1,000", and "raise it 1,000" when that is less than it is anyway
const aim = (g, q) => (q.step === 2 || (q.step === 1 && (q.less ? q.of <= g.now : q.of < g.of)) ? g.of + (q.less ? -q.of : q.of) : q.of);
function size(g, v, by, ask) {                                                          // another amount: more than what is saved already, and for a locked goal never less than it was. by: with another date, or null for none
  const l = T(), n = name(g), again = { next: sizes(g), as: 'ecost' }; if (v <= g.now) return say(l.enough(money(g.now, 0), n), again); if (g.lock && v < g.of) return say(l.up(n), again); if (ask) return say(l.aimQ(n, money(v, 0)), { small: l.aimS(money(v - g.now, 0)), next: [[t().way.aimB(fmt(v, 0)), 'size:' + v, 2], [l.other[0], 'ecost']], yes: 'size:' + v, as: 'ecost' }); renew(g, { of: v, ...(by === undefined ? {} : { by: by || undefined, let: false }) }); return say(by ? l.both(n, money(v, 0), date(by, S.lang)) : l.aims(n, money(v, 0)), onward(g));
}
// "should I change it to 9,000?", "what if I move it to June?": nothing changes, but one tap would do it
function weigh(g, q) {
  const v = q.of && left(g) ? aim(g, q) : 0; if (v && v !== g.of && q.by === undefined) return size(g, v, undefined, true); if (!q.by || q.of || !left(g) || (g.by && g.by[0] === q.by[0] && g.by[1] === q.by[1])) return work('left', g);
  dated = q.by; const d = date(q.by, S.lang); return say(T().dueQ(name(g), d), { next: [[t().way.aimB(d), 'then', 2], [T().other[1], 'ewhen']], yes: 'then', as: 'gone' });
}
const due = (g, by) => { renew(g, { by: by || undefined, let: false }); return say(T().till(name(g), by ? date(by, S.lang) : ''), onward(g)); }, call = (g, n) => { renew(g, { en: n, ar: n }); return say(T().named(name(g)), onward(g)); };
const year = (text) => { const y = /^\D*(20[2-9]\d)\D*$/.exec(text); return y ? [+y[1], 12] : undefined; };                                   // only a year: its end
function alter(g, { text, q }) {                                                 // what is to be different, as far as it was said
  const n = called(text), part = PART.find(([, r]) => r.test(text))?.[0]; if (n !== undefined) return n ? call(g, n) : steps.etitle(); if (part !== 'when' && q.big) return huge(); if (part !== 'when' && q.of) return size(g, aim(g, q), q.by);
  if (q.by !== undefined) return due(g, q.by); if (q.gone) return passed(q.gone); if (part === 'pc') return raise(g); return part ? steps['e' + part]() : jobs.edit(g);
}
// money on its way to the bank: how much it is, and which of the four steps it has reached. What has just been sent is under review
const sent = (L = [...DONE.filter((x) => x.out && x.out < 3).map((x) => [x.now, x.out]), ...(WALLET.held ? [[WALLET.held, Math.max(1, WALLET.step)]] : [])]) => (L.length ? { m: money(L.reduce((a, x) => a + x[0], 0), 0), n: Math.max(...L.map((x) => x[1])), at: L.every((x) => x[1] === L[0][1]) ? t().way.steps[L[0][1]] : '' } : null);
const track = (y, g) => { const o = onward(g); return say(T().onway(y.m), { ...o, small: o.small || y.at }); };
// a goal that is complete still has its money: to the wallet or to the bank
function over(g, q) {
  if (!q.to) onto = null;
  const w = t().way, l = T(), m = money(g.now, 0), ask = q.state || q.lost || q.next || (q.wh && (q.cash || q.bank)), off = q.quit || q.off || q.bye || (g.out === 1 && q.purse && !ask); if (g.out === 3 && (q.out || ask)) return say(t().pay.out(m), onward(null));
  if (g.out && g.out < 3 && (q.out || off || ask)) { if (!off || D) return track(sent([[g.now, g.out]]), null); ended = g; return g.out > 1 ? say(l.fixed, onward(null)) : say(l.onway(m), { next: [[w.stop, 'undo', 2]], yes: 'undo' }); }
  if (!(q.out || ask) || !g.kept || D) return say(l.done(name(g)), onward(null)); ended = g; const a = [w.purse, 'purse'], b = [w.bank, 'bank'];
  if (onto && !q.bank) { const to = name(onto[1]), x = Math.min(g.now, left(onto[1])); return say((x === g.now ? l.moveAll : l.moveV)(money(x, 0), name(g), to), { small: x < g.now ? l.noMore(to, true) : lockNote(onto[1], x), next: [[l.moveB(fmt(x, 0)), 'purse', 2], [w.purse, 'purse:0']], yes: 'purse' }); }
  return q.bank ? say(l.bankAll(m, name(g)), { next: [[...b, 2], a], yes: 'bank' }) : say(l.takeAll(m, name(g)), { next: [[...a, 2], b], yes: 'purse' });
}
let ours = 0;                                                                    // 1: the total was just told, 2: this is the sentence behind it. "Move 200 of it" means the savings then
const balance = () => (ours = 1, T().total(money(saved(), 0)) + (WALLET.now >= 1 ? ' ' + T().purse(money(Math.floor(WALLET.now), 0)) : ''));          // everything there is, and what of it can be moved
const still = () => DONE.filter((g) => g.kept && !g.out);                          // completed goals that still have their money
const purse = (fill) => { ours = 1; const v = WALLET.now, some = v >= 1, add = [t().add, 'top', some && !fill ? 0 : 2]; return say(some ? T().purse(money(v, v % 1 ? 2 : 0)) : T().purse0, D ? onward(null) : { next: some && !fill && GOALS.some((g) => !g.hold) ? [[t().pay.use, 'put'], add] : [add, [T().can[1], 'new']] }); };

// somebody needs money: what the wallet has, and the goals. v: how much was asked for, it is remembered for the goal
function cash(v) {
  const l = T(), w = t().way, m = Math.floor(WALLET.now), out = [w.take, v ? 'take:' + v : 'take']; about = null; todo = ['take', v]; if (!GOALS.some((g) => fits.take(g)) && !still().length) return m < 1 ? purse() : say(l.purse(money(m, 0)), D ? onward(null) : { next: [[w.bank, 'wallet', 2], ...can(null)] });
  return say(m < 1 ? l.need0 : l.need(money(m, 0)), D ? onward(null) : { next: m < 1 ? [[...out, 2]] : [[w.bank, 'wallet', 2], out], yes: m < 1 ? out[1] : '', as: 'cash' });
}
// how things work, in a sentence or two, with the button that fits
function fact(k, x, v) {
  const l = T(), w = t().way, any = GOALS.some((g) => fits.take(g)), out = [w.take, 'take']; if (k === 'need') return cash(v); if (x) about = x;
  if (k === 'ready') return DONE.length ? say(l.ready(DONE.length, DONE.slice(0, 2).map(name)), onward(about)) : closest(); if (k === 'mile') { const v = mark(); return say(v ? l.mile(money(v, 0), money(Math.ceil(v - ever()), 0)) : l.mile0, onward(about)); }
  if (k === 'long') { const y = sent(); return y?.n > 1 ? track(y, about) : say(y ? l.onway(y.m) + ' ' + l.long[2] : l.long[0] + ' ' + l.long[1], onward(about)); }
  if (k === 'undo') return say(w.undoP, onward(about)); if (k === 'undel') return say(l.facts.drop, onward(null)); if (k === 'short') return say(l.facts.short, D ? onward(null) : { next: [[t().add, 'top', 2], [l.can[1], 'new']] }); if (k === 'send') return say(l.long[1], D ? onward(null) : { next: [...(WALLET.now >= 1 || WALLET.held ? [[w.bank, 'wallet', 2]] : []), ...can(about).slice(-2)] }); if (k === 'out') about = null;
  if (k === 'tight') { const y = D ? null : about; if (y ? y.hold : !GOALS.some((g) => left(g) && !g.hold)) return y ? say(l.facts.hold, onward(y)) : purse(); return say(l.tight(y ? name(y) : ''), D ? onward(null) : { next: [[w.pause, 'hold', 2], ...((y ? fits.take(y) : any) ? [out] : []), [l.can[1], 'new']], yes: 'hold' }); }
  return say(l.facts[k], D || !/^(?:out|hold)$/.test(k) || (k === 'hold' && about?.hold) ? onward(about) : { next: [...(k === 'hold' ? [[w.pause, 'hold']] : any ? [out] : []), [l.can[1], 'new']] });
}

// is it in time? What was planned is its date. One that has passed gets a new one, as on the road
function plan(g) {
  if (!g) return none(); about = g; const l = T(), n = name(g); if (late(g) && !D) return passed(g.by, soon(), n);
  return g.by ? say(l.plan(n, date(g.by, S.lang), money(left(g), 0)), onward(g)) : say(l.nodue(n), D ? onward(g) : { next: [[l.dated, 'ewhen'], ...can(g).slice(-2)] });
}

// ── answering ──
function give(g, pc) { if (g.hold) { about = g; return rests(g); } const n = g === about ? '' : name(g); about = g; const most = g.auto + free(); if (pc > g.auto && !free()) return say(T().none, { next: can(g) }); const b = setShare(g, pc); return say(pc > most ? T().most(b, n) : t().way.raised(b, n), { next: [[T().can[1], 'new']] }); }
function raise(g, less) {                                                          // less: only smaller shares to choose from
  if (!g) return work('share', null, less); if (g.hold) { about = g; return rests(g); } const n = g === about ? '' : name(g); about = g; const top = g.auto + free(); if (less && g.auto) return say(T().raise(g.auto, n), { next: [...new Set([g.auto - 5, Math.floor(g.auto / 10) * 5, 0].filter((v) => v >= 0 && v < g.auto))].slice(0, 3).map((v) => v + '%'), as: 'raise' }); if (!free()) return say(T().none, { next: can(null) }); return say(T().raise(g.auto, n), { next: [...new Set([g.auto + 10, g.auto + 20, top].filter((v) => v <= top))].slice(0, 3).map((v) => v + '%'), as: 'raise' }); }
const help = () => say(T().help, onward(about)), change = () => say(T().fix, { next: [[T().other[0], 'cost'], [T().other[1], 'when'], [T().other[2], 'look']], as: 'fix' });
const PART = [['cost', /\b(?:amount|price|costs?|target)\b|مبلغ|سعر|تكلف|يكلف/i], ['when', /\b(?:date|deadline|extend|postpone|delay|prolong|push back|more time)\b|تاريخ|موعد|مدّ?د|تمديد|تأجيل|أجّ?ل/i], ['look', /\b(?:picture|image|photo)\b|صور[ةهت]/i], ['pc', /\b(?:share|percent(?:age)?)\b|حص[ةهت]|نسب[ةهت]/i]], full = () => D.name && D.of && D.by !== undefined && D.pic;
const worn = (p) => { if (about.pic === p) return say(T().goal(name(about), money(left(about), 0)), { next: can(about) }); dress(about, p); return say(T().worn(name(about)), { more: plate(p, name(about), `${money(about.now, 0)} ${t().of} ${money(about.of, 0)}`), next: can(about) }); };
const steps = {                                                                  // what a button means
  new: () => { D = {}; return next(); }, raise: () => raise(about), make, cost: () => say(T().cost2, { next: T().costs, as: 'cost' }), when: () => { D.gone = null; return say(T().when, { next: T().whens, as: 'when' }); }, look: () => say(T().look, { more: grid(D?.pic), as: 'look' }), title: () => say(T().name2, { as: 'title' }),
  pc: () => { const s = share(), top = free(); return top ? say(T().raise(s), { next: [...new Set([s + 10, s + 20, top].filter((v) => v <= top))].slice(0, 3).map((v) => v + '%'), as: 'pc' }) : say(T().none, { next: [[t().create, 'make', 1]], as: 'ok' }); },
  then: () => { if (!D) return due(about, dated); D.by = dated; D.gone = null; return next(); },
  // the goal one speaks of: ask for what is new, then do it
  size: (v) => size(about, v), ecost: () => say(T().cost2, { next: sizes(about), as: 'ecost' }), ewhen: () => say(T().when, { next: T().whens, as: 'ewhen' }), elook: () => say(T().look, { more: grid(about.pic), as: 'pic' }), etitle: () => say(T().name2, { as: 'etitle' }),
  take: (v) => work('take', about, v), put: () => work('put', about), hold: () => work('hold', about), go: () => work('go', about), edit: () => work('edit', about), other: () => whereto('drop', about), keep: () => say(T().goal(name(about), money(left(about), 0)), onward(about)),
  // your tap: the talk closes and it happens on the road, where one can see it
  pay: (v) => lead(about, 'pay', v), get: (v) => lead(about, 'get', v, onto?.[1]), erase: () => (onto?.[0] === about ? lead(about, 'drop', onto[2] || true, onto[1]) : lead(about, 'drop', true)), card: (v) => lead(about, 'card', v), purse: (v) => lead(ended, 'purse', undefined, v !== 0 && onto?.[0] === ended ? onto[1] : undefined), bank: () => lead(ended, 'bank'), undo: () => lead(ended, 'undo'),
  top: () => closeTalk().then(() => addMoney()), cards: () => closeTalk().then(() => visit('cards')), wallet: () => closeTalk().then(() => walletBox(!WALLET.step)),
};
const step = (to) => { const [k, v] = to.split(':'); return steps[k](v === undefined ? undefined : +v); };
// the words of a button, typed, mean what the button means. L: what is offered, [text, step]. An amount that would move at once is still asked about
const button = (text, L) => { const s = plainly(text); return (s && L.find(([x, to]) => to && plainly(x) === s && (to === onYes || !/^(?:get|pay):/.test(to)))?.[1]) || ''; };
// in the middle of a new goal somebody may speak of something else. 'ask': it gets an answer and what was open stays open; 'do': another goal is to change, the new one is dropped
const into = (text) => look(/(?:\binto|\bto|إلى|الى)\s+(.+)$/i.exec(text)?.[1] || ''), PIC = /\b(?:picture|image|photo|icon)\b|صور[ةهت]|[أا]يقون[ةهت]/i, TIP = /recommend|advi[cs]e|نصيح|نصح/i, OF = /\b(?:of|for)\s+(?:the|my)\b|(?:صور[ةه]|مبلغ|تاريخ|موعد|اسم|حص[ةه]|نسب[ةه])\s+(?:ال|هدف)/i;
function aside(text, q, g, past) {
  const n = text.trim().split(/\s+/).length, it = sure(text, GOALS), part = PART.some(([, r]) => r.test(text)), mine = mode === 'ok' || mode === 'fix' || mode === 'pc' || mode === 'gone';
  if (it && (q.halt || q.hold) && !q.make) return 'ask'; if (mode === 'title' || q.make || (q.no && n < 4) || (mine && (q.yes || [it, past].some((x) => x && x.pic === D.pic)))) return ''; if (q.bye === 2 && !it) return ''; if (q.fact || past || q.out || q.card || q.state || q.lost || q.charge || q.room || q.won || q.acct || (q.give && (!D.name || mode === 'when' || mode === 'look' || (mode === 'ok' && !q.want))) || (q.purse && !q.pic && !q.of)) return 'ask'; if (mode === 'name' && q.turn) return 'do';
  if (q.pc === undefined && ((q.pay && q.num) || (q.pays && (q.of || q.few))) && it) return 'ask'; if (it && q.set && q.of > 100 && it.pic !== D.pic) return 'ask'; if (q.of || q.by !== undefined || q.big || q.gone) return ''; if (q.go && it?.hold) return 'ask'; if ((q.thx || q.hi || q.salam) && !q.pic && !q.thing && !g && n < 6) return 'ask';
  if (!g && (q.wh || !q.pic) && (q.list || q.sum || q.how || (q.near && (q.wh || TIP.test(text))))) return 'ask'; if (it && q.drop) return 'ask'; if (it && (((q.raise || q.rest) && !q.wh) || (q.turn && (!mine || OF.test(text))))) return 'do';
  return (q.wh || (q.ask && it && mode !== 'look')) && !(mine && part) ? 'ask' : '';
}
// money on the move: where it comes from and where it goes decide, not the verb. "From my savings to the car" goes into the goal, from one goal to another it takes one yes, and from outside it comes by card
const AWAY = /(?:^|\s)(?:from|out of|من)\s/i, THERE = /(?:^|\s)(?:to|into|onto|on|for)\s|(?:^|\s)(?:[إا]ل[ىي]|عل[ىي])\s|(?:^|\s)ل(?=\p{L}{3})/iu;
function carry({ from, to, of }, q) {
  if (from === 'goals') { const a = GOALS.filter((x) => fits.take(x)).sort((x, y) => y.now - x.now)[0], b = GOALS.filter((x) => x !== a && left(x) && !x.hold).sort((x, y) => left(y) - left(x))[0]; return a && b ? say(T().across, D ? onward(null) : { next: [T().eg2(fmt(Math.min(200, Math.floor(a.now), left(b)), 0), name(a), name(b))] }) : help(); }
  if (from === 'this') { from = ours === 2 ? 'purse' : about; if (!from) return work('take', null, q.of || q.few); if (from === to) from = 'purse'; }
  if (D?.name) return say(T().then, onward(null)); if (to?.of && !left(to)) return over(to, {}); const g = to?.of ? to : to === 'purse' || to === 'some' ? null : about, v = q.pc ? Math.round(((from?.of ? from.now : WALLET.now) * q.pc) / 100) : q.of || q.few || (q.all || q.rest ? Infinity : undefined), as = from && mode === 'put' && g === about ? asked || +onYes.split(':')[1] || undefined : undefined; D = todo = null;
  if (from?.of && to === 'purse') { onto = null; about = from; if (!left(from)) return over(from, { ...q, out: true, bank: false }); mode = ''; return work('take', from, v ?? (q.half ? 'half' : undefined)); }
  if (to === 'purse' || (from === 'card' && !g)) return purse(true); if (from === 'card') { about = g; return g.hold ? rests(g) : steps.card(v === Infinity ? undefined : v); }
  if (from?.of && to === 'some') return whereto('take', from, v ?? (q.half ? 'half' : undefined));
  if (from?.of) { if (to.hold) { about = to; return rests(to); } onto = [from, to]; if (!left(from)) return over(from, { out: true, to: true }); mode = 'take'; return work('take', from, v ?? (q.half ? 'half' : undefined)); }
  return work('put', g, v ?? (q.half ? Math.round(WALLET.now / 2) : as), of);
}
const BACK = /\b(?:back|out|withdraw|cash)\b|(?:^|\s)و?(?:[أاإ]?رجّ?ع|[اأ]?سترج|[اأ]?سحب|طلّ?ع)/iu, TAKES = /\b(?:take|get|need)\b|(?:^|\s)[اأ]?خذ/iu;
function answer(said) {
  const but = D || /^e?title$/.test(mode) ? null : rather(said, GOALS); if (but) { said = but.text; about = but.on || about; if (!but.sum && mode === 'drop') { mode = onYes = ''; } }          // "don't delete the car, pause it"
  const so = !D && about && /^(?:put|take)$/.test(mode), base = so && (+onYes.split(':')[1] || (asked < Infinity ? asked : 0)) || 0, by = base ? ontop(said, GOALS) : 0, just = !so ? null : by ? String(Math.max(0, base + by)) : sole(said, GOALS); if (just === '0') return work(mode, about); if (just) said = just;          // "change it to 100" while 200 are asked about
  const bare = just || D || /^(?:e?title|ecost|ewhen|edit|take|raise)$/.test(mode) ? null : barely(said, GOALS); if (bare && (!bare.loose || bare.v <= Math.max(left(bare.on), WALLET.now))) said = bare.text;
  if (!D && /^(?:put|take|drop)$/.test(mode)) said = plain(said); if (!D && ours === 1) said = thatmoney(said);
                                                             // past: something is asked of a goal that is already complete. at: the completed goal one stands at, as long as one speaks of no other
  let text = /^e?title$/.test(mode) ? said : heard(D ? said : quits(said, GOALS), GOALS), q = wish(text); const two = D || /^e?title$/.test(mode) ? null : leaves(text, GOALS); if (two && !two.to) q = wish(text = two.first); const mv0 = /^e?title$/.test(mode) || q.fact ? null : moves(text, q, GOALS, DONE), mv = D?.name && !mv0?.to?.of && !mv0?.from?.of ? null : mv0; if (!mv && (q.make || q.a || q.buy) && !/^e?title$/.test(mode) && alone(text) !== text) q = wish(text = alone(text)); if (!D && (nobody(text) || (anygoal(text) && !q.make && !q.fact && (q.drop || q.hold || q.halt || q.out || q.raise || q.turn || q.edit || q.go)))) about = null;
  ours = ours === 1 ? 2 : 0; if (!D && q.out && ofit(text)) { if (mode === 'put') q.out = false; else if (ours) q.mine = true; }
  const many1 = text.trim().split(/\s+/).length, few = q.nah === 1 || q.aye || many1 < 4, src = source(text); if (q.top && sure(text, GOALS)) q.raise = true;                // the car comes first: a higher share
  if (!q.out && !q.pays && !q.make && !q.a && !q.buy && (q.of || q.few || goesback(text)) && src && /(?:^|\s)(?:from|out of|من)\s/i.test(text) && (sure(src, GOALS) || sure(src, DONE))) q.out = true;      // "500 from the car"
  if (!D && mode === 'which' && todo?.[0] === 'take' && q.purse && !q.pays && !q.wh) q.out = q.mine = true;                                    // not from a goal, "from my wallet"
  const l = T(), from = (q.out && src) || text, g = mean(from, GOALS, DONE) || (from !== text ? mean(text, GOALS, DONE) : null), old = !q.make && (g ? !left(g) && g : sure(from, DONE) || ((from !== text || !(D || q.a || q.buy)) && mean(from, DONE))), past = old && ((!q.of && (q.wh || q.left || q.raise || q.turn || q.drop || q.hold || q.halt || q.bye || q.nay || q.dear || q.done || q.lost || q.state)) || (!q.of && (q.ask || q.next || ((q.purse || q.bank) && !q.mine) || ((old.kept || old.out) && few && !q.a && !q.buy))) || (q.pay && q.num) || q.out || (q.quit && old.out) || (q.set && q.of && !q.wish)) ? old : null;
  if (onto && !mv && q.out && (BACK.test(text) || (g && TAKES.test(text)))) onto = null;                                                  // "get my money back": the goal it was to go on to is off
  if (!D && /^(?:undo|wallet)$/.test(onYes) && q.off && !q.nay && few && !g) return step(onYes);                                         // "cancel", as the button says
  // yes to what was asked, but not when another thing is named: "ok, delete it" is no yes to taking money out
  const odd = (q.drop && onYes !== 'erase') || (q.hold && onYes !== 'hold') || (q.out && !/^(?:get|take|purse|bank|undo|wallet)/.test(onYes)) || (q.pays && !/^(?:pay|put|card|top|purse|bank)/.test(onYes)) || (q.bank && onYes === 'purse') || (q.purse && !q.mine && onYes === 'bank');
  if (!D && onYes && few && !g && !q.of && q.by === undefined && !q.gone) { if (q.yes && !q.no && !odd) return step(onYes); if ((q.no || q.stop) && about) return mode === 'gone' ? steps.ewhen() : steps.keep(); }
  if (two?.to || (!D && onYes === 'erase' && about && many1 < 9 && !(q.drop || q.wh || q.hold || q.halt || q.raise || q.edit || q.turn || q.left || q.list || q.out || q.of || q.few || q.nay))) {      // a goal goes: where to with its money? Said at once, or when it is asked
    const to = two ? two.to : toward(text, GOALS) || (unnamed(text) ? 'some' : null), on = two ? two.on || about : about; if (to === 'some') return on ? whereto('drop', on, two?.v) : work('drop', null); if (to && on !== to) { if (to.hold && on && !on.lock) { about = to; return rests(to); } return work('drop', on, { to, v: two?.v }); }
    if (!two && q.purse && !q.mine && !g) return work('drop', about);
  }
  if (!D && JOINT.test(text)) return help();
  if (!D && mode === 'which' && todo?.[0] === 'to' && g && todo[2].includes(g) && !(q.wh || q.drop || q.hold || q.halt || q.raise || q.edit)) { const v = q.of || q.few || todo[1]; todo = null; return work('to', g, v); }
  rich = text !== said && /savings|balance|مدخر|ادخار|رصيد/i.test(said); if (mv?.get) q.out = q.mine = true; else if (mv && !(mv.bare && mode === 'take')) return mv.to === 'this' && !about && stood ? over(stood, {}) : carry(mv, q);
  if (!D && !g && nobody(text) && !(q.out || q.pays || q.drop || q.hold || q.halt || q.go || q.turn || q.edit || q.raise)) return work('left', null);
  const apart = q.hold || q.halt || q.drop || q.edit || q.turn || q.due || q.when || q.list || q.sum || q.go || q.card || q.lock || q.near || q.left || q.bye || q.nay || q.how || q.hint || q.wh || q.ask || q.fact || q.make || q.a || q.buy;      // a wish of its own, no answer to what was asked
  if (!D && !g && !q.fact && q.long && (mode === 'take' || mode === 'cash')) return fact('long', about);
  if (!D && about && (mode === 'take' || mode === 'put') && few && !g && !q.of && !q.few && q.edit && PART[0][1].test(text)) return work(mode, about);      // "another amount"
  if (!D && about && (mode === 'take' || mode === 'put') && !apart) {               // one part of what was asked is to be different: another goal, the card, more or less
    const n = q.all ? Infinity : q.of || q.few || asked || +onYes.split(':')[1] || undefined, away = AWAY.test(text), move = (a, b) => { if (b.hold) { about = b; return rests(b); } onto = [a, b]; mode = 'take'; return work('take', a, n); }; if (mode === 'put' && !g && q.bycard) return steps.card();
    if (g && g !== about && left(g) && !q.raise && many1 < 7) { if (mode === 'put' && away) return move(g, about); if (mode === 'take' && !away && THERE.test(text)) return move(about, g); if (mode === 'take' && onto && onto[1] !== g) return move(g, onto[1]); }      // "no, to the house", "no, from the trip"
    if (g && g !== about && left(g) && !q.raise && !(mode === 'take' ? q.pays : q.out) && (!(q.out || q.pays) || /\b(?:instead|rather|it|that)\b|بدل|احسن|أحسن/i.test(text)) && many1 < 7) return work(mode, g, n); if (!g && few && (q.raise || q.less) && q.pc === undefined && !q.of && !q.few) return work(mode, about);
  }
  if (!D && mode === 'cash' && todo && !apart && !q.raise && !q.pays && !q.thing && !(q.no && !g && !q.of && !q.few)) {   // somebody needs money: from which goal, and how much?
    const n = q.all ? Infinity : q.of || q.few || todo[1]; if (g && left(g) && many1 < 7) return work('take', g, n); if (!g && !q.bank && !q.purse && !q.own && (q.out || (n && few && n > WALLET.now))) return work('take', null, n); if (!g && n && few && !q.own && !q.bank && !q.purse) return cash(n);
  }
  if (!D && ended && /^(?:purse|bank)$/.test(onYes) && !g && !q.ask && !q.wh) {     // to the wallet or to the bank? "To my bank" is the same as the button. A completed goal gives all of it at once: "only 500" and "no, to my wallet" ask again
    if ((q.bank || (q.purse && !q.mine)) && !q.of) return q.no ? over(ended, { out: true, bank: q.bank, to: onto?.[0] === ended && !q.bank }) : steps[q.bank ? 'bank' : 'purse'](0);
    if ((q.of || q.few || q.half) && !q.a && !q.buy && !q.pic && few) return over(ended, { out: true, bank: onYes === 'bank', to: onto?.[0] === ended && onYes !== 'bank' });
  }
  if (!D && q.nah === 2 && !g && !stood) return !about ? help() : onYes && onYes !== 'erase' ? steps.keep() : work('drop', about);      // "I don't want it": the goal one speaks of, or what was just asked
  const off = D ? aside(text, q, g, past) : ''; if (off && (off === 'do' || !D.name)) { D = null; mode = ''; }
  if (q.rel && !(D && off)) { const x = D ? share() : (g || about)?.auto; if (x !== undefined && (q.rel === 1 || q.pc <= x)) q.pc = Math.max(0, Math.min(100, x + (q.less ? -q.pc : q.pc))); }      // by so much, not to so much
  if (D && !off) {                                                                       // in the middle of a new goal
    const only = !q.of && q.by === undefined;                                    // without a new amount or date
    if ((q.bye === 2 || q.end || q.nah === 2) && only) { D = null; return q.fact === 'tight' ? fact('tight') : help(); } if (q.nay && only && mode !== 'title') return next();
    if (q.make && q.name && ['cost', 'when', 'look', 'pc', 'gone'].includes(mode)) { D = {}; mode = 'name'; }
    if (q.big) { merge(q); return D.name ? huge() : next(); } if (mode === 'when' && q.by === undefined) { const y = year(text); if (y && gone(y) && !q.gone) q.gone = y; } if (q.gone && q.by === undefined && mode !== 'title') { if (mode === 'when') delete q.of; merge(q); return next(); }
    if (mode === 'gone' && only) { if (q.yes && !q.no) return steps.then(); if (q.no || PART[1][1].test(text)) return steps.when(); if (q.idk) { D.by = null; D.gone = null; return next(); } return passed(D.gone); }
    if (mode === 'ok' || mode === 'fix') {                                       // it is put together: yes, no, or what should be different
      const n = q.make ? undefined : called(text), part = PART.find(([, r]) => r.test(text))?.[0]; if (n !== undefined) { if (!n) return steps.title(); D.name = n; return next(); }
      const p = into(text) || q.pic; if (part === 'look' && p && p !== D.pic) { D.pic = p; return next(); } if (part && only && q.pc === undefined) return steps[part](); if (q.drop && only) { D = null; return help(); }
      if (mode === 'ok' && only && q.yes && !(q.make && q.name)) return make(); if (q.name && (q.make || (q.fresh && q.pic && q.pic !== D.pic))) { D = {}; mode = 'name'; }
    }
    if (q.no && only && few) {                                                   // "no" means something else after every question
      if (!q.quit && mode === 'ok') return change(); if (!q.quit && mode === 'when' && !full()) { D.by = null; return next(); } if (full() && mode !== 'ok' && mode !== 'fix') return next(); D = null; return help();
    }
    if (mode === 'fix' && only && q.pc === undefined && !q.yes) return change();
    if (mode === 'title') { const n = called(text) || clip(text); if (!n) return steps.title(); D.name = n; return next(); }
    if (mode === 'pc') { const v = q.pc ?? (q.of <= 100 ? q.of : undefined); if (v === undefined) return steps.pc(); D.pc = v; return next(); }
    if ((mode === 'cost' || mode === 'when' || mode === 'look') && (q.turn || q.edit) && only && q.pc === undefined) { const p = PART.find(([, r]) => r.test(text))?.[0]; if (p && p !== mode) return steps[p](); }      // "change the amount" while something else is asked
    if (mode === 'cost' && !q.of) { if (q.by !== undefined) D.by = q.by; return steps.cost(); }
    if (mode === 'when') { if (q.by === undefined) q.by = q.idk ? null : wish('in ' + text).by ?? year(text); if (q.by === undefined) return steps.when(); D.by = q.by; return next(); }
    if (mode === 'look') { const p = look(text) || (q.idk ? 'gift' : null); if (!p) return steps.look(); D.pic = p; return next(); }
    if (mode === 'name' && !q.of && (!q.name || ((q.ask || q.hint || (q.yes && text.trim().split(/\s+/).length < 3)) && !q.pic))) return steps.new(); merge(q); return next();
  }
  if (mode === 'which' && todo && !D) { const x = todo[2]?.find((y) => !left(y) && [y.en, y.ar].includes(text.trim())); if (x) { todo = null; return over(x, { out: true }); } }
  if (past) return over(past, !q.of && !q.wh && !q.fill && (q.bank || q.purse) ? { ...q, out: true } : q);
  const at = !D && !about && !g && !q.make && !q.mine ? stood : null; if (at) {
    const cash = (at.kept || at.out) && (!q.fact || q.fact === 'need') && (q.out || q.fact || q.give || q.lost || q.state || (q.bank && (q.pays || q.ask)) || q.won || (at.kept && (q.next || ((q.left || q.wh) && q.inside))) || (at.out && ((q.quit && (q.this || q.req)) || q.bye || (q.purse && !q.ask && !q.wh && !q.pays) || (q.stands && (q.ask || q.wh || few)))) || (at.kept && !at.out && q.purse && !q.ask && !q.pays && !q.fill && few));
    if (cash || (!q.fact && !q.of && !q.purse && !q.list && !q.sum && !q.long && (q.this || q.done ? q.hold || q.halt || q.drop || q.endit || q.raise || q.turn || q.edit || q.due || q.when || q.lock || q.pays || q.go || q.done || q.left : q.left && text.trim().split(/\s+/).length < 6))) return over(at, cash ? { ...q, out: true } : q);
    if (q.long && !q.fact && !q.of && !q.done) return fact('long');
  }
  if (q.acct && !g) return help(); if (q.won && !g) return !D && about ? jobs.left(about) : fact('full');
  const it = sure(text, GOALS), here = !D && about, idle = (!mode || mode === 'cash') && !onYes, v = q.all || (q.rest && q.purse) ? Infinity : q.of || q.few, asks = q.wh || q.list || q.sum || q.how || q.near || q.hint || q.thx || q.hi || q.salam || q.drop || q.turn || q.less || q.out || q.hold || q.purse || q.card || (q.halt && it) || (q.raise && it), other = asks || (q.pay && q.num);      // a request, not the choice of a picture or the answer to a question
  const to = it || g, many = !D && !q.out && !q.make ? both(text, GOALS) : []; if (q.fact && (!to || (!it && q.fact === 'need') || /^(?:fee|bank|undo|undel|fail|short|back|total|many|miss|full|tight)$/.test(q.fact)) && !(q.card && q.fact === 'tight')) return fact(q.fact, /^(?:fee|bank)$/.test(q.fact) && to && /\bfees?\b|رسوم/i.test(`${to.en} ${to.ar}`) ? null : to); if (q.room) return it ? work('put', it) : purse();
  if (q.charge) return say(l.off, D ? onward(null) : { next: [[t().nav.cards, 'cards', 2]], yes: 'cards' });
  if (here?.hold && (idle || onYes === 'go') && !g && !q.of && q.why && many1 < 7) return fact('hold', here);
  if (here && idle && !g && !q.of) { if (q.undo && here.hold) return work('go', here); if (q.endit) return work('drop', here); if (q.next && late(here)) return plan(here); if (q.been && !q.ask && !q.wh) return here.hold ? rests(here) : say(l.moving(name(here)), onward(here)); }
  if (!D && idle && !g && q.stop) return fact('tight', about); if (!D && !g && q.hold && q.which && (q.wh || q.ask)) { const L = GOALS.filter((x) => x.hold); if (L.length === 1) about = L[0]; return L.length > 1 ? work('go') : L.length ? rests(L[0]) : say(l.moving(''), onward(about)); }          // nothing is asked at the moment: "stop" is about saving, "undo" about the pause, "close it" about the goal
  if (q.split && (q.of || q.few) && !D && !q.make && (many.length > 1 || q.every || q.list)) return work('put', null, undefined, many.length > 1 ? many : undefined);
  if (!D && q.still && !q.fact && (q.still === 1 ? to || here : true) && (q.hold || q.halt || q.go || ((q.edit || q.turn || q.set || (q.still === 1 && (q.raise || q.less || q.give)) || (q.still === 2 && q.by && PART[1][1].test(text)) || (q.still === 3 && (q.of || q.by))) && (q.still === 1 || q.pc === undefined) && (q.pc !== undefined || q.by !== undefined || q.of || q.few || called(text))))) { const x = to || here; if (!x) return help(); about = x; return q.still === 1 ? say(l.stays(name(x)), onward(x)) : (q.hold || q.halt) && !x.hold ? say(l.facts.hold, { next: [[t().way.pause, 'hold', 2], ...can(x).slice(-2)] }) : x.hold && (q.go || q.halt || q.hold) ? rests(x) : q.still === 2 ? weigh(x, q) : work('left', x); }      // nobody told it to
  if (!D && q.nay) { const x = to || here; if (!x) return help(); about = x; return say(l.stays(name(x)), onward(x)); }
  if (!D && q.bye && !q.of && q.by === undefined && (to || (here && (q.bye === 2 || (q.this && idle))))) return work('drop', to || here);
  if (!D && q.dear && !q.of && !q.wh && !q.ask && (it || (here && !g))) { about = it || here; return steps.ecost(); }
  if (!D && q.go && !q.of && !(q.fin && it) && !GOALS.some((x) => x.hold)) return say(l.moving(to ? name(to) : ''), onward(to || about));
  if (mode === 'which' && todo && !D) { const x = GOALS.find((y) => [y.en, y.ar].includes(text.trim())) || (asks || q.pays ? null : g), [what, how, of] = todo; if (x) { todo = null; return work(what, x, how); } if (q.no && few) { todo = null; return help(); } if (q.all && few) return work(what, null, how, of); }
  if (mode === 'pic' && about && !q.make && !q.of && !other) { const p = look(text); if (p) return worn(p); if (q.no) return help(); if (q.name && !q.raise && !q.edit && !q.want && few) return say(l.look, { more: grid(about.pic), as: 'pic' }); }
  if (here && !g && !asks && !q.make) {                                         // the answer to what was asked about a goal that is already there
    if (mode === 'ecost') { if (q.big) return huge(); if (v) return size(about, q.of ? aim(about, q) : v); return q.no ? steps.keep() : steps.ecost(); }
    if (mode === 'ewhen') { const y = q.by === undefined && !q.gone ? year(text) : undefined, by = q.by !== undefined ? q.by : q.idk ? null : wish('in ' + text).by ?? (y && !gone(y) ? y : undefined); if (by !== undefined) return due(about, by); if (q.gone || y) return passed(q.gone || y); return q.no ? steps.keep() : steps.ewhen(); }
    if (mode === 'etitle') { const n = called(text) || clip(text); return n && !q.no ? call(about, n) : steps.keep(); }
    if (mode === 'edit') { if (q.no) return steps.keep(); if (!q.own || PART.some(([, r]) => r.test(text))) return alter(about, { text, q }); }
    if ((mode === 'take' || mode === 'put') && (v || q.half) && !q.pc && !(q.own && (q.a || q.buy)) && !(mode === 'take' && q.adds) && !(q.set && /\btarget\b|هدف/i.test(text))) return work(mode, about, q.half ? 'half' : v);
  }
  if (q.give && !to) return cash(v);
  if (mode === 'raise' && about && !asks && (q.pc !== undefined || (q.of && q.of <= 100))) return give(g || about, q.pc ?? q.of);
  const bad = COLLECT.bad || COLLECT.top; if (q.card || (q.retry && !g && (bad || q.wh || q.ask)) || (bad && !g && !q.of && (q.failed || q.charged || q.fear || (q.cards && (q.wh || q.ask))))) return say(COLLECT.bad ? (wallet.get(wallet.def)?.l4 === COLLECT.bad ? l.card : l.cardOn) : COLLECT.top ? l.cardTop : q.fact || q.retry || /insufficient|enough|كاف|كفي|رصيد|\bif\b|لو|اذا/i.test(text) ? l.facts.card : l.cardOk, D ? onward(null) : { next: ((b) => (b.length ? [...b, ...can(about).slice(-2)] : can(about)))(COLLECT.bad && wallet.get(wallet.def)?.l4 === COLLECT.bad ? [[t().change, 'cards', 2]] : COLLECT.top ? [[t().add, 'top', 2]] : []) });
  if (q.cards && !g && !q.of && !q.make && !q.out) return say(l.cards, D ? onward(null) : { next: [[t().nav.cards, 'cards', 2]], yes: 'cards' });
  if ((q.out || q.bank || q.req || (idle && !about && (q.off || q.undo) && sent())) && (q.quit || q.off || q.revert || (q.halt && sent())) && !D && !g) {      // a request to the bank can be cancelled until it is approved
    const x = DONE.find((y) => y.out === 1), own = WALLET.held && WALLET.step < 2; ended = x || null; if (x || own) return say(l.onway(money(x ? x.now : WALLET.held, 0)), { next: [[t().way.stop, x ? 'undo' : 'wallet', 2]], yes: x ? 'undo' : 'wallet' }); return say(WALLET.held || DONE.some((y) => y.out === 2) ? l.fixed : l.noway, onward(about));
  }
  if ((q.state || q.lost || (q.bank && (q.wh || q.ask)) || (q.stands && !D && !about && (q.wh || q.ask || few) && sent())) && !q.of && !g) {                    // where is it, how far is it, when will it be there? Without a request: where the money is
    const y = sent(), x = DONE.find((z) => z.out === 3); if (y) return track(y, about); if (q.lost) return say(balance(), onward(about)); if (q.state) return say(x ? t().pay.out(money(x.now, 0)) : l.noway, onward(about));
  }
  const key = it || (g || q.a || q.buy || text.trim().split(/\s+/).length > 5 ? null : here || GOALS.find((x) => x.lock)); if (q.lock && key && !D && !q.make && !q.of && !q.out && !q.drop) { about = key; return key.lock ? say(l.lock(name(key)), onward(key)) : q.ask || !it ? say(l.open(name(key)), onward(key)) : steps.keep(); }
  if (((q.out && (q.bank || q.mine)) || (q.bank && !q.mine && (q.pays || q.wh))) && !g) return (WALLET.now < 1 || v > WALLET.now) && !WALLET.held ? cash(v === Infinity ? 0 : v) : say(WALLET.now >= 1 ? l.purse(money(WALLET.now, 0)) : l.purse0, D ? onward(null) : { next: [[t().way.bank, 'wallet', 2], ...can(null)] });
  if (!D && !q.make && (g || about) && PIC.test(text) && !q.of && !q.out && !q.pays) {      // another picture for a goal that is already there
    about = g || about; const p = into(text); return p && p !== about.pic ? worn(p) : say(l.look, { more: grid(about.pic), as: 'pic' });
  }
  const fin = it && q.fin && !it.hold && !q.wh && !q.ask && !q.of && q.by === undefined && !q.raise, put = q.pc === undefined && (!q.rest || q.purse) && !q.where && !q.make && (fin || (q.purse && it && !q.wh && !q.ask) || q.put || (q.add && !g) || (q.pay && (q.num || q.few || q.cash) && (it || (g && !q.a && !q.buy) || (here && !q.own))) || (q.pays && it && v) || (q.into && here && !g && !q.own)), stop = q.hold || (q.halt && (it || q.all)), later = q.later && (it || here) && !q.of && !q.make;
  const sized = q.of > 100 && !q.make && !q.wh && (q.set ? it || (!q.pic && !q.own) : (it || (here && !q.own && /target|هدف|المبلغ/i.test(text))) && PART[0][1].test(text) && !q.wish);          // it shall cost something else: "change it to 5,000", "the car costs 9,000"
  const job = q.make ? '' : q.out ? 'take' : stop ? 'hold' : q.go && !q.of && GOALS.some((x) => x.hold) ? 'go' : (q.drop || (q.off && it)) && (!q.of || (it && q.drop && !/(?:^|\s)(?:from|of|من)\s/i.test(text))) ? 'drop' : put ? 'put' : sized || (later && q.by === undefined && !q.gone) ? 'edit' : q.edit && !q.raise && (!q.of || (here && !q.own) || PART.some(([, r]) => r.test(text))) ? 'edit' : '';
  if (job) {                                                                       // all: all goals, many: several of them. One after the other, so the question is which one
    const all = q.every > (job === 'hold' || job === 'go' || job === 'drop' ? 0 : 1), x = many.length > 1 && job !== 'edit' ? null : g || (all ? null : about); if (D && job !== 'hold' && job !== 'go') return say(l.then, onward(null)); if (job === 'hold' && q.been && !q.ask && x && !x.hold) return say(l.moving(name(x)), onward(x)); if (job === 'go' && q.doubt) { about = x?.hold ? x : GOALS.find((y) => y.hold); return rests(about); } if (job === 'hold' && (q.wh || q.doubt) && x && !x.hold) { about = x; return say(l.facts.hold, D ? onward(x) : { next: [[t().way.pause, 'hold', 2], ...can(x).slice(-2)] }); }
    return work(job, job === 'go' && !x?.hold ? null : x, job === 'edit' ? { text, q } : q.half && !q.of && job === 'take' ? 'half' : q.half && !q.of && job === 'put' ? (q.purse ? Math.round(WALLET.now / 2) : 'half') : fin && !v ? Infinity : v, many.length > 1 ? many : undefined);
  }
  if ((q.due || (q.when && (q.wh || q.ask))) && !q.make && !q.of && q.by === undefined && !q.gone && !q.bank && !q.how) {          // which one is late, and what that means: the one that is late, wherever one stands
    const x = q.due && (here && late(here) ? here : GOALS.find((y) => late(y))); if (q.due && !g && (q.which || q.why)) return x ? plan(x) : say(q.why ? l.facts.miss : l.nolate, onward(about)); return plan(it || g || here || x || nearest());
  }
  if (q.purse && !q.make && !q.buy) return purse(q.fill);
  if (!D && !g && !q.make && !q.of && !q.wh && !q.ask && ((q.saves && q.pc === undefined) || (q.raise && (q.every === 2 || (q.part && !about))))) return about && !q.every ? raise(about, q.less) : work('share', null, q.pc ?? q.less);
  if (!D && it && !q.make && !q.buy && !q.of && !q.wh && !q.ask && (q.by !== undefined || q.gone)) { about = it; return q.by !== undefined ? due(it, q.by) : passed(q.gone); }
  if (!q.make && !q.of && !q.pic && !q.thing && !g && text.trim().split(/\s+/).length < 6) {      // a kind word gets one back
    if (q.salam) return say(l.salam, onward(about)); if (q.thx) return say(l.thx, onward(about)); if (q.hi) return say(l.hi, onward(about));
  }
  if (q.sum && !g && !q.make && !q.of && !q.near && !(q.this && here && !q.purse && !q.which)) return say(balance(), onward(about));
  if (q.where && !g && !q.make) return closest();
  if (q.how && !g && !q.make && !q.of && q.pc === undefined) return say(t().cards.howT, onward(about));
  if (!D && q.hint && !g && !q.of && !q.pic && q.by === undefined) return steps.new();
  if (here && !g && !q.make && !q.own && !q.pic && !q.of && (q.by !== undefined || q.gone)) return q.by !== undefined ? due(about, q.by) : passed(q.gone);      // by June: the date of the goal one speaks of
  if (!q.make && !q.of) {                                                        // about a goal that is already there
    if (!D && q.told && (g || about)) { const x = g || about; if (q.pc === x.auto || q.pc !== Math.round((x.now / x.of) * 100)) return raise(x); about = x; return jobs.left(x); }          // a percentage that is only spoken of changes nothing
    if (!D && q.rest && g) { if (free()) return give(g, g.auto + free()); about = g; return say(l.none, { next: can(g) }); } if (q.part && q.spare && !g) return say(t().way.rest(free()) + '.', onward(about));
    if ((q.near || (q.wh && q.raise && !about)) && !g) return closest();
    if (q.done && !g && here) return jobs.left(here); if (many.length > 1 && (q.left || q.ask)) return work('left', null, undefined, many);
    if ((q.list || q.done) && !g) { const x = nearest(); if (!x) return none(); about = x; return say(l.count(GOALS.filter(left).length, name(x), money(left(x), 0)), onward(x)); }
    if ((q.left || (q.ask && g)) && !(q.part && !D && (g || about))) { const x = g || here; if (x) { about = x; return jobs.left(x); } if (!D && !q.fresh && !q.a && (q.wh || few)) return closest(); }
    if (!D && q.raise && (g || (about && !q.buy && !q.pic))) return q.pc === undefined ? raise(g || about, q.less) : give(g || about, q.pc); if (q.ask) return help();
  }
  if (!D && it && !q.make && q.up && (q.of || q.few) && q.by === undefined && !q.gone && !q.buy) return work('put', it, v);          // the goal is there already: "I want to save 200 for my car" is more for it, "I want to save for my car" a higher share
  if (!D && it && !q.make && !q.of && !q.big) { about = it; return q.up && q.want ? raise(it) : steps.keep(); }
  if (!D && !q.make && !q.pic && !q.of && !q.big && q.name && (!q.own || q.deed)) return help();                                      // what is left over is no name: "I want to talk to a person", "now"
  if (!D && !(q.no && !q.make && !q.of && !q.pic && few) && (q.fresh || q.of || q.big || (q.pic && q.name))) return start(q.own || q.make ? q : { ...q, name: undefined }); return help();
}
const shut = () => { if (room()[2]) field.blur(); };                               // sent: the phone's keyboard makes way, the person and the whole answer are in view
async function tell(text, to) {                                                  // your own line, then the answer. Sent while the person is still speaking it stays in the field and goes as soon as it is quiet
  text = text.trim(); if (!text || !R.talk) return; if (busy) { if (!to) early = text; return; } to = to || button(text, $$('.btn', chips).map((b) => [b.dataset.say, b.dataset.to])); shut(); field.value = ''; offer([]); bubble(esc(text), ' own'); busy = true; const id = run; await wait(260); if (!R.talk || id !== run) return; busy = false; if (to) step(to); else answer(text);
}

// ── open and close ──
function head(on) {
  const h = R.el.head, [b, plus] = $$('.round', h); $('h1', h).textContent = on ? T().h : t().nav.goals; plus.style.visibility = on ? 'hidden' : ''; b.dataset.w = on ? 'end' : 'out'; if (!reduced()) anim($('h1', h), [{ opacity: 0 }, { opacity: 1 }], { duration: 240, fill: 'none' });
}
const away = () => `translateY(${G.H - R.top + 40}px)`, here = (x) => getComputedStyle(x).transform;                                  // here: where it is at this moment, also halfway
export function openTalk({ about: i = R.at, edit } = {}) {
  if (R.talk || performance.now() < coming) return; hush(); const s = R.L[i], g = s?.g; R.talk = true; D = todo = null; onYes = early = ''; busy = true; about = g && !s.done && left(g) ? g : null; stood = g && !about ? g : null; was = document.activeElement; post({ type: 'talk', v: true });
  const q = R.el.talk; q.hidden = false; q.setAttribute('aria-label', T().h); q.innerHTML = `<div class="t-log" role="log" aria-live="polite"></div><div class="t-bar"><div class="t-chips"></div><form class="t-form"><input type="text" enterkeyhint="send" autocomplete="off" maxlength="140" placeholder="${T().ph}" aria-label="${T().ph}"><button class="t-send" aria-label="${T().send}">${icon('send')}</button></form></div>`;
  log = $('.t-log', q); log.addEventListener('scroll', slip, { passive: true }); bar = $('.t-bar', q); chips = $('.t-chips', q); field = $('input', q); lift = 0; R.follow = follow; E.trail.classList.add('talking'); head(true); R.el.sheet.inert = true; dock.away(true); R.out = anim(R.el.sheet, [{ transform: here(R.el.sheet) }, { transform: away() }], { duration: 460, easing: EASE.drawer }); layTalk('open');
  anim(bar, [{ transform: `translateY(${bar.offsetHeight + 40}px)` }, { transform: 'none' }], { duration: 480, delay: 140, easing: EASE.drawer, fill: 'backwards' }); if (matchMedia('(hover:hover) and (pointer:fine)').matches && keyed(was)) field.focus({ preventScroll: true });
  const id = ++run; setTimeout(() => { if (id !== run) return; wave(); if (about) edit ? steps.edit() : about.hold ? rests(about) : steps.keep(); else if (g) say(T().done(name(g)), { next: can(null) }); else steps.new(); }, reduced() ? 60 : 560);
}
export function closeTalk() {
  if (!R.talk) return Promise.resolve(); run++; busy = false; mode = onYes = ''; R.talk = false; post({ type: 'talk', v: false }); const q = R.el.talk, b = bar, s = R.el.sheet, out = R.out, back = was; field.blur(); head(false); log.style.pointerEvents = b.style.pointerEvents = 'none';                      // on their way out they catch no touch any more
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
