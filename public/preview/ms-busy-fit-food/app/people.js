// Community, circles and the chat with the coach.
import { POSTS, CHAT, GROUP, GROUP2, NOTE, MEALS, BADGES } from './data.js';
import { L, get, TODAY } from './log.js';
import { asCard } from './period.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, app, changed, clamp, view, views, go, go_, embed, icon, btn, row, seg, slide, face, ask, shut, sheet, safe, buzz, move, toast, undo, backBar, press } from './core.js';
// How a post, a message and the list look, and everything behind them, stands in x-e.js. It fills PX.
export const PX = {};
export const EMO = ['👍', '❤️', '🥰', '😆', '😮', '😢', '😠'], WORD = { '👍': 'Like', '❤️': 'Love', '🥰': 'Care', '😆': 'Haha', '😮': 'Wow', '😢': 'Sad', '😠': 'Angry' };
export const v = view('community', 'Community', `<div class="top"><p class="tt l"><small class="eye">Ms Busy Fit</small>Community</p><button class="btn g s" data-act="enew">${icon('plus')}New</button></div>${seg([['feed', 'Feed'], ['msgs', 'Messages<i class="red xe-num" hidden></i>']], 'feed', 'side', 'Show')}`, '<div class="feed"></div><div class="msgs" hidden></div>');
export const feedEl = $('.feed', v), msgs = $('.msgs', v), total = (p) => p.likes.reduce((a, [, n]) => a + n, 0) + (p.mine ? 1 : 0), faces = (p) => [...new Set([...(p.mine ? [p.mine] : []), ...p.likes.map(([e]) => e)])].slice(0, 3).join('');
export function feed() { feedEl.innerHTML = PX.feed(); }
Object.assign(ACT, {
  side: (x, b) => { slide(b); feedEl.hidden = x !== 'feed'; msgs.hidden = x === 'feed'; v.scrollTo({ top: 0 }); },
});
export const writer = (hint, more = '') => `<form class="write">${more}<textarea class="wbox" rows="1" placeholder="${hint}" aria-label="${hint}" autocomplete="off"></textarea><button class="rb w" aria-label="Send">${icon('up')}</button></form>`;

/* messages */
export const TALK = { Taylor: { l: CHAT, sub: 'Your coach', new: 1, ago: '2 hours' }, 'December Reps': { l: GROUP, sub: '6 members', new: 0, ago: '2 hours', mem: ['Priya', 'Chloe', 'Dana', 'Grace', 'Taylor'] }, 'Morning Crew': { l: GROUP2, sub: '4 members', new: 0, ago: '1 day', mem: ['Chloe', 'Dana', 'Jordan'] } }, C = { who: 'Taylor', quote: '', card: null };
export const unread = () => Object.values(TALK).reduce((a, t) => a + t.new, 0);
export const many3 = (m, extra = 0) => `<span class="xe-faces" aria-hidden="true">${m.slice(0, 3).map((n) => face(n)).join('')}${m.length + extra > 3 ? `<i>+${m.length + extra - 3}</i>` : ''}</span>`, lead = (n) => (TALK[n]?.mem ? many3(TALK[n].mem, TALK[n].extra) : face(n));
export function list() { msgs.innerHTML = PX.list(); badge(); }
export function badge() { const n = TALK.Taylor.new, c = $('#app .coach'); $('i', c).hidden = !n; c.setAttribute('aria-label', n ? 'Chat with Taylor, 1 new message' : 'Chat with Taylor'); const all = unread(); [$('.tabs [data-go=community] i'), $('.seg i', v)].forEach((t) => { t.hidden = !all; t.textContent = all; }); $('.seg [data-x=msgs]', v).setAttribute('aria-label', all ? 'Messages, unread' : 'Messages'); }

export const ch = view('chat', 'Chat', `<div class="top"><button class="ib" data-act="back" aria-label="Back">${icon('left')}</button><span data-face></span><p class="who"><b></b><small></small></p></div>`, '<div class="talk" tabindex="0" aria-label="Messages"></div>', { cls: 'full chat', foot: `<div class="re cardin" hidden></div><div class="re quo" hidden><span></span><button class="ib flat" data-act="noquote" aria-label="Cancel reply">${icon('x')}</button></div>${writer('Message', `<button type="button" class="ib flat" data-act="epick" aria-label="Send a photo or video">${icon('image')}</button><button type="button" class="ib flat" data-act="erec" aria-label="Record voice note">${icon('mic')}</button>`)}` });
export const box = $('.talk', ch), draw = () => PX.draw(); const re = $('.quo', ch), cardin = $('.cardin', ch), input = $('.write .wbox', ch); export { input };
// the day she wants to ask about waits above the text box: she can add words or a voice note, take it off, and it goes when she sends it
export const cardOf = (c) => `<span class="cardy">${icon('drop')}<span>${c.map((x, j) => (j ? `<small>${safe(x[0].toUpperCase() + x.slice(1))}</small>` : `<b>${safe(x)}</b>`)).join('')}</span></span>`, attach = (c) => { C.card = c; cardin.hidden = !c; cardin.innerHTML = c ? `${cardOf(c)}<button class="ib flat" data-act="uncard" aria-label="Take the card off">${icon('x')}</button>` : ''; box.scrollTop = 1e6; }, extras = () => ({ ...(C.quote ? { quote: C.quote } : {}), ...(C.card ? { card: C.card } : {}) });
export const quote = (t, who = C.who) => { C.quote = t ? [who, t] : ''; re.hidden = !t; $('span', re).innerHTML = t ? `<b>Replying to ${who}</b>${safe(t)}` : ''; box.scrollTop = 1e6; };
ACT.askcoach = (d) => { shut(); C.who = 'Taylor'; go('chat'); attach(asCard(d)); input.focus({ preventScroll: true }); };
ACT.uncard = () => attach(null);
/* sharing a food: she picks the group, it stands in that chat, and it counts as a post */
const picOf = (e) => e.photo || (e.meal && !e.meal.startsWith('my:') && !MEALS[e.meal]?.nopic ? e.meal : '');
OPEN.sharefood = (x) => { const e = get(+x); C.share = e; C.to = ''; ask(`<h2>Share ${safe(e.name)}</h2><p class="mut">Pick a group. You see the post before it goes out.</p><div class="lines">${['December Reps', 'Morning Crew'].map((n) => `<button class="row" data-act="shareto" data-x="${n}" aria-pressed="false">${lead(n)}<span class="tx"><b>${n}</b><small>${TALK[n].sub}${n === 'December Reps' ? ', 2 points in the challenge' : ''}</small></span><i class="cb rd">${icon('check')}</i></button>`).join('')}</div><h3>Your post</h3><div class="postv">${picOf(e) ? `<img src="img/f-${picOf(e)}.webp" alt="">` : ''}<p><b>${safe(e.name)}</b><small>${e.kcal} cal, ${e.p} g protein</small><small data-sees>Nobody sees this yet</small></p></div><div class="stick">${btn('w xl', 'Pick a group first', 'data-act="sharepost" disabled')}</div>`); };
ACT.shareto = (n, b) => { C.to = n; $$('[data-act=shareto]', sheet).forEach((e) => press(e, e.dataset.x === n)); $('[data-sees]', sheet).textContent = `${TALK[n].sub.replace(/,.*/, '')} will see it`; const g = $('[data-act=sharepost]', sheet); g.disabled = false; g.textContent = `Post to ${n}`; if (b) buzz(); };
ACT.sharepost = () => { const n = C.to, e = C.share, p = picOf(e), m = ['m', `${e.name}, ${e.kcal} cal, ${e.p} g protein`, '9:41 AM', p ? { photo: p } : {}], won = BADGES.find((b) => b.t === 'Bronze Contributor'); shut(); TALK[n].l.push(m); const up = (k) => { if (n === 'December Reps') L.shared += k; won.at += k; list(); changed(); if (S.view === 'chat' && C.who === n) draw(); }; up(1); buzz(18); undo(`Posted in ${n}`, () => { const l = TALK[n].l; if (l.includes(m)) l.splice(l.indexOf(m), 1); up(-1); toast('Taken back. It is out of the group again'); }, ['See it', () => ACT.chatwith(n)]); };
Object.assign(ACT, {
  chatwith: (n) => { C.who = n; go('chat'); }, reply: () => { C.who = 'Taylor'; go('chat'); quote(NOTE.text); input.focus({ preventScroll: true }); }, noquote: () => quote(''),
});
SHOW.community = () => { feed(); list(); };
/* the coach is always one tap away. The button can be dragged anywhere, and dropped back into the bar */
{ const c = $('.tabs .coach'), home = $('.tabs'); let r = null; const at = (e) => { const b = app.getBoundingClientRect(); return [(e.clientX - b.left) / S.z, (e.clientY - b.top) / S.z]; }, dock = () => { c.classList.remove('free', 'held'); c.style.cssText = ''; home.classList.remove('solo'); home.append(c); };
  c.addEventListener('pointerdown', (e) => { r = { x: e.clientX, y: e.clientY, on: false }; });
  addEventListener('pointermove', (e) => { if (!r) return; if (!r.on) { if (Math.hypot(e.clientX - r.x, e.clientY - r.y) < 9) return; r.on = true; home.classList.add('solo'); app.append(c); c.classList.add('free', 'held'); } const [x, y] = at(e); c.style.left = `${x - 26}px`; c.style.top = `${y - 26}px`; });
  const drop = (e) => { if (!r) return; const q = r; r = null; if (!q.on) return; const [x, y] = at(e); c.classList.remove('held'); if (y > S.H - 96) dock(); else { c.style.left = `${x < S.W / 2 ? 14 : S.W - 66}px`; c.style.top = `${clamp(y - 26, 64, S.H - 160)}px`; } const stop = (q2) => { q2.stopPropagation(); q2.preventDefault(); }; app.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => app.removeEventListener('click', stop, true), 60); };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop); RESET.push(dock); }
/* holding the heart */
{ let t; const off = () => clearTimeout(t); feedEl.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-act=react]'); off(); if (b) t = setTimeout(() => { buzz(18); ACT.emos(b.dataset.x); const stop = (q) => { q.stopPropagation(); q.preventDefault(); }; feedEl.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => feedEl.removeEventListener('click', stop, true), 600); }, 420); }); ['pointerup', 'pointercancel'].forEach((n) => addEventListener(n, off)); addEventListener('pointermove', (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 3) off(); }); }
const KEEP = structuredClone({ POSTS, CHAT, GROUP, GROUP2 }); RESET.push(() => { Object.entries({ POSTS, CHAT, GROUP, GROUP2 }).forEach(([k, l]) => l.splice(0, l.length, ...structuredClone(KEEP[k]))); TALK.Taylor.new = 1; C.who = 'Taylor'; quote(''); input.value = ''; slide($('.seg button', v)); feedEl.hidden = false; msgs.hidden = true; feed(); list(); });

/* Return starts a new line on a phone and sends on a computer. Older browsers get the growing box from here */
app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.target.matches?.('.wbox') && matchMedia('(pointer:fine)').matches) { e.preventDefault(); e.target.closest('form')?.requestSubmit(); } });
if (!CSS.supports('field-sizing', 'content')) app.addEventListener('input', (e) => { if (e.target.matches?.('.wbox')) { e.target.style.height = '0'; e.target.style.height = `${Math.max(50, e.target.scrollHeight)}px`; } });
