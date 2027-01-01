// The states around the usual screens: starting, no internet, loading, empty, failed, and the small messages.
// Everything here is put on top of a screen and taken off again by RESET, so that the screens themselves stay as they are.
import { $, $$, calm } from './stage.js';
import { XA, S, app, ACT, OPEN, SHOW, RESET, TABS, view, views, go, back, backBar, head, icon, btn, row, pic, go_, face, link, safe, ask, shut, sheet, toast, failed, hush, buzz, changed, press, isTab, clamp, move } from './core.js';
import { WEEK, LISTS, LOWER, COACH, BADGES, HABITS, HABITWEEK, GUIDES, RACE } from './data.js';
import { T, days, day, place, plate } from './today.js';
import { H } from './habits.js';
import { L, TODAY } from './log.js';
import { weight } from './progress.js';
import { scene } from './cycle.js';
import { tour, stops } from './tour.js';
import { setEnter, brand, title, inp, mid, note, err, busy, G } from './enter.js';
import { at, see, tab, sheetTo } from './to.js';
import * as P from './people.js';

/* putting something on a screen and taking it off again */
const OFF = [], off = (f) => OFF.push(f), clear = () => OFF.splice(0).reverse().forEach((f) => f());
const nodes = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return [...t.content.childNodes]; };
const put = (host, html, first = false) => { const l = nodes(html); host[first ? 'prepend' : 'append'](...l); off(() => l.forEach((n) => n.remove())); return l[0]; };
const after = (el, html) => { const l = nodes(html); el.after(...l); off(() => l.forEach((n) => n.remove())); return l[0]; };
const hide = (...l) => l.flat().forEach((e) => { if (!e || e.hidden) return; e.hidden = true; off(() => { e.hidden = false; }); });
const swap = (e, html) => { const was = [...e.childNodes]; e.replaceChildren(...nodes(html)); off(() => e.replaceChildren(...was)); };
const mark = (e, c) => { e.classList.add(c); off(() => e.classList.remove(c)); };
const set = (o, v) => { const was = Object.fromEntries(Object.keys(v).map((k) => [k, o[k]])); Object.assign(o, v); off(() => Object.assign(o, was)); };
const over = (cls, html, label = '') => { $(`#app > .${cls.split(' ')[0]}`)?.remove(); const e = document.createElement('div'); e.className = cls; if (label) { e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', label); } e.innerHTML = html; app.append(e); off(() => e.remove()); return e; };
RESET.unshift(() => { clearTimeout(job); clear(); delete XA.also; delete XA.news; delete XA.streak; delete XA.two; });
let job; const soon = (f, ms) => { clearTimeout(job); job = setTimeout(f, calm.matches ? 60 : ms); };
const wheel = '<i class="spn"></i>', round = (b) => { b.disabled = true; b.setAttribute('aria-label', 'One moment'); b.innerHTML = wheel; };
// the usual screen again, with everything loaded
const normal = () => { clear(); delete XA.also; delete XA.streak; changed(); SHOW[S.view]?.({ still: true }); if (S.view === 'today') { days(); day(3, true); place(true); } };
ACT.xaretry = (x, b) => { round(b); soon(normal, 900); };
const again = btn('g s', 'Try again', 'data-act="xaretry"');
const card = (text, cls = '') => `<div class="xa-fail ${cls}" role="alert"><span class="ic">${icon('nosignal')}</span><p>${text}</p>${again}</div>`;
// an empty page: one dark plate with a picture on it, what it is, and what comes next
const blank = (ic, t, x, end = '') => `<div class="xa-blank"><span class="xa-plate"><img src="img/mini-dim.webp" alt="">${icon(ic)}</span><h2>${t}</h2><p>${x}</p>${end}</div>`;
const only0 = (id, html) => { const v = views[id]; hide($$('.hero > *', v).filter((e) => !e.matches('.top,.wall,.prop')), [...$('.floor', v).children]); mark(v, 'xa-bare'); put($('.hero', v), html); };
const NET = 'You appear to be offline. Check your connection and try again.';

/* starting the app, and a page that went wrong */
const logo = (more = '') => over('xa-logo', `<img src="img/logo.png" alt="Ms Busy Fit">${more}`).addEventListener('click', clear);
const lost = (id, t, x, acts) => { view(id, t, '<div class="wb"></div>', '', { cls: 'entry' }); SHOW[id] = () => { $('.wb', views[id]).innerHTML = brand(); $('.floor', views[id]).innerHTML = `${title(t, x)}${acts}`; }; };
lost('xaoops', 'Something went wrong', 'The screen hit an unexpected error. You can try again or head back home.', btn('w xl', 'Retry', 'data-act="xaagain"') + btn('g xl', 'Go home', 'data-act="xahome"'));
lost('xalost', 'Page not found', "That link doesn't point anywhere in the app anymore.", btn('w xl', 'Go home', 'data-act="xahome"'));
const home = () => { S.trail = []; go('today', { back: true }); S.trail = []; };
Object.assign(ACT, { xahome: home, xaagain: (x, b) => { round(b); soon(home, 900); } });
const alone = (id) => { S.trail = []; go(id, { still: true }); S.trail = []; };
const door = (id, o = {}) => { setEnter(o); alone(id); };

/* the owner sets up her own account, once */
let first = ''; view('xafirst', 'Set up your account', '<div class="wb"></div>', '', { cls: 'entry' });
const own = () => {
  G.fn ??= ''; $('.wb', views.xafirst).innerHTML = `<button class="ib xa-bk" data-act="enback" aria-label="Back to sign in">${icon('left')}</button>${brand()}`;
  $('.floor', views.xafirst).innerHTML = first === 'closed' ? `${title('Setup is complete', "Your studio's already been set up. Sign in, or ask your owner for an invite to join the team.")}${btn('w xl', 'Go to sign in', 'data-act="enback"')}` : `${title('Set up your account', "You'll be the owner of the studio. Once you're in, you can invite coaches and clients to join.")}${inp('Your full name', 'fn', { hint: 'First and last name' })}${inp('Email', 'm', { type: 'email', hint: 'Your email' })}${inp('Password', 'p', { type: 'password', hint: 'At least 8 characters' })}${err()}${first === 'sent' ? note('Account created. Check your email to confirm, then sign in to set up your team.') : ''}${btn('w xl', 'Create account', 'data-act="xaowner"')}${mid('Already have an account? Sign in', 'enback')}`;
};
SHOW.xafirst = own; RESET.push(() => { first = ''; G.fn = ''; });
ACT.xaowner = (x, b) => { G.err = !G.fn.trim() ? 'Enter your full name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(G.m.trim()) ? 'Enter a valid email address.' : G.p.length < 8 ? 'Password must be at least 8 characters.' : ''; if (G.err) { first = ''; own(); $('#xafirst .say2')?.scrollIntoView({ block: 'nearest' }); return; } busy(b, () => { first = 'sent'; own(); }); };

/* no internet: a strip at the top of every screen */
const top_ = (n) => { app.style.setProperty('--xa-top', `${n}px`); if (S.view === 'today') place(true); };
const strip = (n) => { mark(app, 'xa-off'); const e = over('xa-strip', `${icon('nosignal')}<p><b>You're offline.</b> ${n ? `${n} ${n === 1 ? 'change is' : 'changes are'} waiting to send. Keep the app open until you reconnect.` : 'Changes will sync when you reconnect.'}</p>`); e.setAttribute('role', 'status'); top_(e.offsetHeight + 4); off(() => top_(0)); };

/* pull down to refresh: a plate turns at the top while the page is loaded again */
const pulled = (y = 62) => { if (!$('#app > .xa-pull')) { mark(app, 'xa-pulled'); over('xa-pull', '<img src="img/mini-now.webp" alt="">').setAttribute('aria-label', 'Loading again'); off(() => top_(0)); } top_(y); };
const settle = () => { clear(); changed(); };
{ let p = null; const y = (e) => e.touches?.[0].clientY ?? e.clientY, x = (e) => e.touches?.[0].clientX ?? e.clientX;
  const down = (e) => { const b = app.getBoundingClientRect(), v = views[S.view]; p = null; if (!e.target.closest?.('.view') || app.matches('.ask,.touring') || $('#app > [class^="xa-"]:not(.xa-strip,.xa-andbar)')) return; if (!isTab(S.view) && (x(e) - b.left) / S.z < 24 && S.trail.length) p = { k: 'side', x: x(e) }; else if (isTab(S.view) && v.scrollTop < 1 && !$('#app > .xa-strip')) p = { k: 'pull', y: y(e), x: x(e), n: 0 }; };
  const drag = (e) => { if (!p) return; if (p.k === 'pull') { const d = (y(e) - p.y) / S.z; if (!p.n && (d < 14 || Math.abs(x(e) - p.x) > d)) { if (Math.abs(x(e) - p.x) > 16 || d < -4) p = null; return; } p.n = clamp(d * 0.5, 0, 84); pulled(p.n); } else { p.n = Math.max(0, (x(e) - p.x) / S.z); aside(p.n); } };
  const up = () => { const q = p; p = null; if (!q?.n) return; const stop_ = (e) => { e.stopPropagation(); e.preventDefault(); }; app.addEventListener('click', stop_, { capture: true, once: true }); setTimeout(() => app.removeEventListener('click', stop_, true), 60); if (q.k === 'pull') { if (q.n < 46) { clear(); return; } pulled(); buzz(); soon(settle, 1000); } else { clear(); if (q.n > 90) ACT.back(); } };
  addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', drag, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up);
  addEventListener('mousedown', down); addEventListener('mousemove', drag); addEventListener('mouseup', up); }
// the page follows the finger from the left edge, and the page before it lies underneath
const aside = (n) => { const a = views[S.view], b = views[S.trail.at(-1) || 'today']; if (!a.classList.contains('xa-top')) { mark(a, 'xa-top'); mark(b, 'xa-under'); off(() => { a.style.translate = ''; }); } a.style.translate = `${n}px 0`; };

/* grey shapes while a page loads */
const g = (w, h, r = 10) => `<i class="xa-g" style="width:${w};height:${h}px;border-radius:${r}px"></i>`;
const grey = () => {
  const v = views.today; hide($('.say', v), $('.motto', v), $('.slot', v), [...$('.floor', v).children]); mark(app, 'xa-norig');
  put($('.hero', v), `<div class="xa-sk" role="status" aria-label="Loading your day">${g('82%', 42, 14)}${g('58%', 42, 14)}${g('46%', 16)}<div class="xa-gr">${g('56%', 54, 18)}${g('40%', 54, 18)}</div><div class="xa-gr xa-g7">${Array.from({ length: 7 }, () => '<i class="xa-g"></i>').join('')}</div></div>`);
  const line = `<div class="xa-gr">${g('44px', 44, 14)}<span>${g('62%', 16)}${g('38%', 13)}</span></div>`;
  put($('.floor', v), `<div class="xa-skf"><div class="panel"><div class="xa-gr">${g('80px', 80, 40)}<span>${g('70%', 24)}${g('44%', 14)}</span></div><div class="xa-gr">${g('50%', 54, 18)}${g('50%', 54, 18)}</div></div>${g('34%', 22)}<div class="panel">${line.repeat(3)}</div></div>`);
};

/* Today: two workouts on one day. The one she taps comes to the top */
const CORE = [{ id: 'crunch', name: 'Cable Crunch', kind: 'stack', gear: 'Cable machine', sets: 3, reps: '12 to 15', r: 12, w: 50, rest: 60, last: [50, 12], best: 50, note: 'Round down slowly, ribs to hips.', swaps: ['Dead Bug', 'Sit-up'] }, { id: 'pallof', name: 'Pallof Press', kind: 'stack', gear: 'Cable machine', sets: 3, reps: '10 each side', r: 10, w: 30, rest: 45, last: [30, 10], best: 30, note: 'Do not let it turn you.', swaps: ['Side Plank'] }, { id: 'carry', name: 'Suitcase Carry', kind: 'db', gear: 'Dumbbells', sets: 3, reps: '40 steps', r: 40, w: 40, rest: 60, last: [35, 40], best: 40, note: 'Stand tall, no leaning.', swaps: ['Farmer Carry'] }];
const two = () => {
  const A = { ...WEEK[3] }, low = structuredClone(LOWER), B = { ...A, head: ['Core and', 'Stability'], n: 3, min: 20, list: 'core' }; LISTS.core = CORE; COACH.core = 'Short and calm. Breathe out on every rep, and keep your ribs down.'; XA.two = 0;
  const other = () => (XA.two ? A : B), sec = after($('#today .days'), '<section class="xa-two"></section>'), draw = () => { sec.innerHTML = `${head('Also to train today')}<div class="panel">${row(`<img class="xa-disc" src="img/mini-${XA.two ? 'now' : 'dim'}.webp" alt="">`, other().head.join(' '), `${other().n} exercises, about ${other().min} min`, '<span class="btn g s">View</span>', 'data-act="xaswitch"')}</div>`; };
  ACT.xaswitch = () => { XA.two = XA.two ? 0 : 1; Object.assign(WEEK[3], XA.two ? B : A); LOWER.splice(0, LOWER.length, ...structuredClone(XA.two ? CORE : low)); day(3, true); place(true); draw(); $('#today').scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); buzz(); }; draw();
  off(() => { Object.assign(WEEK[3], A); LOWER.splice(0, LOWER.length, ...low); });
};
const today3 = (o) => { const was = { ...WEEK[3] }; Object.assign(WEEK[3], o); off(() => { Object.keys(WEEK[3]).forEach((k) => delete WEEK[3][k]); Object.assign(WEEK[3], was); }); tab('today'); days(); day(3, true); place(true); };
const notDay = (html) => { const s = $('#today .say'); hide([...s.children]); put(s, html); place(true); };
// everything of today that is not a workout, each with its own picture
const ITEMS = [['shoe', 'Easy walk', '7:30 AM', 'Cardio'], ['calendar-i', 'Body check at the studio', '2:00 PM', 'Appointment'], ['video', 'Video call with Taylor', '5:30 PM', 'Video call', 'data-act="xacall"', 'Join'], ['camera', 'Progress photos', '', 'Photo', 'data-act="xaphotos"'], ['scales', 'Your measurements', '', 'Measurements', 'data-open="log"'], ['clipboard', 'Weekly check-in', '', 'Check-in', 'data-go="form"'], ['book', GUIDES[1][0], '', 'Reading', 'data-act="xaguide" data-x="1"', 'Read']];
const list7 = (did = {}) => () => ITEMS.map(([ic, t, when, kind, a, pill], i) => { const d = did[i], sub = d ? `${d}, ${kind}` : [when, kind].filter(Boolean).join(', '); return row(pic(ic), t, sub, d === 'Done' ? icon('check') : d ? '' : pill ? `<span class="btn g s">${pill}</span>` : a ? go_ : '', d || !a ? `data-xa="${d || 'plain'}"` : a, d || !a ? 'div' : 'button'); }).join('');
ACT.xaphotos = () => ACT.xdrempic();

/* what opens outside the app: the call, a guide, a web page */
const web = (name, body, cls = '') => over(`xa-web ${cls}`, `<div class="xa-bar"><button data-act="xaweb0">Done</button><span>${icon('lock')}<b>${name}</b></span><i></i></div><div class="xa-page">${body}</div>`, name).focus?.();
const text = (n, seed = 0) => Array.from({ length: n }, (_, i) => `<i style="width:${[96, 88, 93, 78, 99, 84, 52][(i + seed) % 7]}%"></i>`).join('');
Object.assign(ACT, {
  xaweb0: () => $('#app > .xa-web')?.remove(),
  xacall: () => web('Video call', `<div class="xa-call">${face('Taylor')}<h2>Video call with Taylor</h2><p>5:30 PM</p><p>Taylor lets you in when the call starts.</p></div>`, 'xa-dark'),
  xaguide: (x) => { const [t, s] = GUIDES[+x]; web(`${t}.pdf`, `<article class="xa-sheet"><small>Ms Busy Fit</small><h2>${t}</h2><p>${s}</p>${text(6)}<img src="img/f-${['salmon', 'acai', 'poke', 'chicken'][+x]}.webp" alt="">${text(5, 3)}</article><article class="xa-sheet">${text(12, 2)}</article><em>1 of 6</em>`); },
  xalink: (x) => web(x.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0], `<article class="xa-site"><h2>${safe(x.split('/').pop().replace(/-/g, ' '))}</h2><img src="img/pose-n-side.webp" alt="">${text(9)}</article>`),
});

/* water */
const pieces = (n, from = 6, room = 84) => Array.from({ length: n }, (_, i) => `<img src="img/mini-${['lit', 'now', 'dim'][i % 3]}.webp" alt="" style="left:${Math.round((i * 75.49) % 97)}%;--w:${18 + (i * 7) % 18}px;--dl:${(i * 53) % 700}ms;--sp:${(i * 97) % 360}deg;--at:${Math.round(from + (i * 0.5698 % 1) * room)}%">`).join('');
// confetti made of small plates. With less movement set on the phone there is none; in the list of screens it stands still
const rain = (host = '') => { const quiet = !S.live; if (calm.matches && !quiet) return; const e = over(`rain xa-rain ${host}${quiet ? ' xa-still' : ''}`, quiet && !host ? pieces(24, 24, 36) : quiet ? pieces(26, 5, 41) : pieces(30)); e.setAttribute('aria-hidden', 'true'); if (!quiet) setTimeout(() => e.remove(), 3600); };
XA.party = () => rain();
const drink = (o, y) => { Object.assign(H, { past: false }, o); see('water', y); };
// the keyboard of the phone. The page stands above it, so that what she types stays in sight
const keys = (v, field) => { mark(app, 'xa-typing'); const e = over('xa-keys', ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'].map((k) => (k ? `<button data-act="xakey" data-x="${k}" aria-label="${k === 'x' ? 'Delete' : k}">${k === 'x' ? icon('left') : k}</button>` : '<i></i>')).join('')); XA.field = field; const r = field.closest('form').getBoundingClientRect(), a = app.getBoundingClientRect(); v.scrollTop += (r.bottom - a.top) / S.z - (S.H - e.offsetHeight - 18); mark(field.closest('form'), 'xa-on'); };
ACT.xakey = (x) => { const f = XA.field; f.value = x === 'x' ? f.value.slice(0, -1) : (f.value + x).slice(0, 4); buzz(); };
app.addEventListener('submit', (e) => { if (e.target.matches('.own') && $('#app > .xa-keys')) { const v = views.water; clear(); v.scrollTop = 0; } }, true);

/* badges */
let queue = [];
const won = () => { const b = queue[0]; $('#app > .xa-won')?.remove(); if (!b) { clear(); return; } over('xa-won', `<div><span class="xa-big"><i></i><img src="img/${b.img}.webp" alt=""></span><p class="eye">Badge unlocked</p><h1>${b.t}</h1><p class="lead0">${b.d}</p></div>${btn('w xl', 'Keep going', 'data-act="xanext"')}`, 'Badge unlocked'); rain('xa-over'); const r = $('#app > .xa-over'); if (r) $('#app > .xa-won').prepend(r); buzz([20, 60, 40]); move($('#app > .xa-won .xa-big'), [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'none' }], 620); };
ACT.xanext = () => { queue.shift(); won(); };
const badge = (t, img) => { const b = BADGES.find((x) => x.t === t); return { t: b.t, d: b.d, img: img || b.img }; };
const TWO = () => [badge('Semi Strength', 'bd-40K-now'), badge('Week in the Book')];
const noBadges = () => { const was = BADGES.map((b) => b.at); BADGES.forEach((b) => { b.at = 0; }); off(() => BADGES.forEach((b, i) => { b.at = was[i]; })); XA.streak = 0; app.classList.add('xa-nob'); off(() => app.classList.remove('xa-nob')); };
const champ = () => BADGES.forEach((b) => { if (b.t === 'Champion') set(b, { at: 1, img: 'bd-1', times: 3 }); if (b.t === 'Dominator') set(b, { at: 3, img: 'bd-3' }); });

/* challenges */
const cover = '<div class="xa-cover" aria-hidden="true"><img src="img/d164-lit.webp" alt=""><img src="img/d164-now.webp" alt=""><img src="img/d132-lit.webp" alt=""><img src="img/d112-lit.webp" alt=""></div>';
const RULES = [['barbell', 'Workout', 10], ['shoe', 'Cardio', 5], ['check', 'Habit', 2], ['fork', 'Nutrition', 5], ['talk', 'Chat post', 2], ['bolt', 'Macros hit', 5]];
const CH = {
  new: { t: 'Holiday Moves', when: 'December 14 to 31', text: 'Keep moving through the holidays. Small steps count, and every workout lifts the whole circle.', rules: RULES, board: [['Priya', 32], ['Chloe', 27], ['Dana', 19], ['Grace', 12]] },
  reps: { t: RACE.title, when: RACE.when, text: RACE.text, rules: RULES.filter(([, t]) => ['Workout', 'Macros hit', 'Chat post'].includes(t)), board: [['Priya', 165], ['Chloe', 125], ['Dana', 95], ['Grace', 90], ['Sofia', 50]] },
  steps: { t: 'November Steps', when: 'November 1 to 30', text: 'One month of walking, a little more every day.', rules: [['shoe', 'Every 1,000 steps', 1]], board: [['Chloe', 312], ['Maya', 288], ['Priya', 271], ['Dana', 204]], over: 'Chloe' },
  old: { t: 'Summer Strong', when: 'July 1 to 31', text: 'Who trains the most in July?', metric: 'Most workouts', board: [['Priya', 18], ['Maya', 15], ['Dana', 11]], over: 'Priya' },
  plank: { t: 'Plank Week', when: 'December 7 to 13', text: 'One plank a day, for seven days.', rules: [['check', 'Habit', 2]], board: [], over: 'nobody' },
  autumn: { t: 'Autumn Habits', when: 'October 1 to 31', text: 'Who ticks the most habits in October?', metric: 'Most habit check-ins', icon: 'check', board: [['Dana', 142], ['Grace', 131], ['Maya', 97]], over: 'Dana' },
};
let R = { k: 'new', in: false, none: false };
const chv = view('xarace', 'Challenge', `${backBar('Challenge')}<div data-cv></div>`, '<div data-cf></div>');
const challenge = () => {
  const c = CH[R.k], l = R.none ? [] : [...c.board, ...(R.in && !c.board.some(([n]) => n === 'Maya') ? [['Maya', 0]] : [])];
  $('[data-cv]', chv).innerHTML = `${cover}<h1>${c.t}</h1><p class="sub">${c.when}<em class="tag${c.over ? ' old' : ''}">${c.over ? 'Ended' : 'Active'}</em></p>`;
  $('[data-cf]', chv).innerHTML = `<p class="lead">${c.text}</p>${c.over === 'nobody' ? '<p class="xa-nowin">Nobody took part, so there is no winner.</p>' : c.over ? `<div class="won xa-win">${face(c.over)}<p>Winner<b>${c.over}</b></p>${icon('cup')}</div>` : R.in ? `<div class="acts">${btn('w', 'Circle chat', 'data-act="xacircle"')}${btn('g', 'Leave', 'data-act="xaout"')}</div>` : btn('w xl', 'Join challenge', 'data-act="xajoin"')}
    <section>${head('How to earn points')}<div class="panel">${c.metric ? row(pic(c.icon || 'barbell'), c.metric, 'Whoever has the most when it ends wins', '', '', 'div') : c.rules.map(([i, t, n]) => row(pic(i), t, '', `<em class="xa-pts">${n} ${n === 1 ? 'pt' : 'pts'}</em>`, '', 'div')).join('')}</div></section>
    <section>${head('Leaderboard', l.length ? `<p class="mut">${l.length} members</p>` : '')}<div class="panel">${l.map(([n, k], i) => `<div class="row${n === 'Maya' ? ' me' : ''}"><em class="xa-n">${i + 1}</em>${face(n, 's')}<span class="tx"><b>${n}${n === 'Maya' ? ', you' : ''}</b></span><em class="xa-pts">${k}</em></div>`).join('') || `<div class="xa-none">${icon('people')}<p>${c.over ? 'No participants' : 'No participants yet. Be the first to join!'}</p></div>`}</div></section>`;
};
// the circle that belongs to the challenge she joined
const NEWS2 = 'Holiday Moves'; ACT.xacircle = () => { if (R.k !== 'new') { ACT.chatwith('December Reps'); return; } P.TALK[NEWS2] ??= { l: [['day', 'Today'], ['note', 'You joined'], ['t', 'Welcome in! Ten minutes counts too.', '8:30 AM', { who: 'Priya' }]], sub: '5 members', new: 0, ago: '1 hour', mem: ['Priya', 'Chloe', 'Dana', 'Grace'] }; ACT.chatwith(NEWS2); };
RESET.push(() => { delete P.TALK[NEWS2]; });
SHOW.xarace = challenge; const openRace = (k, o = {}) => { R = { k, in: false, none: false, ...o }; };
Object.assign(ACT, {
  xaended: () => { openRace('steps'); go('xarace'); }, xaopen: (x) => { openRace(x, { in: x === 'new' && joined }); go('xarace'); },
  xaleave: () => { openRace('reps'); go('xarace', { back: true }); }, xajoin: (x, b) => { round(b); soon(() => { R.in = true; joined ||= R.k === 'new'; challenge(); buzz(); }, 700); }, xaout: (x, b) => { round(b); soon(() => { R.in = false; if (R.k === 'new') joined = false; challenge(); }, 700); },
  xajoin2: (x, b) => { round(b); soon(() => { joined = true; cards(); buzz(); }, 700); },
});
// how a challenge stands on Today: picture, title, dates, how points are earned, and Join, Joined, or who won
let joined = false, shown = []; RESET.push(() => { joined = false; shown = []; queue = []; openRace('new'); });
const mini = (k, end) => { const c = CH[k]; return `<div class="xa-ch"><button class="hit" data-act="xaopen" data-x="${k}"><span class="xa-thumb" aria-hidden="true"><img src="img/mini-lit.webp" alt=""><img src="img/mini-${c.over ? 'dim' : 'now'}.webp" alt=""></span><span class="tx"><b>${c.t}${end === 'ended' ? '<em class="tag old">Ended</em>' : ''}</b><small>${c.when}</small><small>${c.metric || c.rules.slice(0, 3).map(([, t, n]) => `${n} ${n === 1 ? 'pt' : 'pts'} ${t}`).join(', ')}</small>${end === 'ended' ? `<small class="xa-w">${icon('cup')}${c.over === 'nobody' ? 'No entries' : `${c.over} won`}</small>` : ''}</span></button>${end === 'join' ? btn('w s', 'Join', 'data-act="xajoin2"') : end === 'joined' ? `<span class="xa-in">${icon('check')}Joined</span>` : ''}</div>`; };
const DRAW = { join: () => mini('new', joined ? 'joined' : 'join'), ended: () => mini('steps', 'ended') + mini('plank', 'ended'), old: () => mini('old', 'ended') + mini('autumn', 'ended') };
const cards = () => { const p = $('#today [data-ch]'); if (p) p.innerHTML = shown.map((k) => DRAW[k]()).join(''); };
const races = (...l) => { shown = l; const s = $('#today .podium').closest('section'); hide($('.panel', s)); put(s, '<div class="panel" data-ch></div>'); cards(); at('today', '[data-ch]'); };

/* notifications */
XA.caught = () => blank('bell', "You're all caught up", 'New assignments and messages will show up here.');
const NEW = [
  { icon: 'talk', t: 'New message from Taylor', s: 'How did the last set of squats feel?', w: '5 min ago', go: 'chat', fresh: true },
  { icon: 'people', t: 'Morning Crew', s: 'Who is in at 6:30 tomorrow?', w: '20 min ago', act: 'data-act="chatwith" data-x="Morning Crew"', fresh: true },
  { icon: 'barbell', t: 'New workout assigned', s: 'Full Body Power', w: '1 hour ago', act: 'data-act="plan" data-x="4"', fresh: true },
  { icon: 'shoe', t: 'New cardio assigned', s: 'Incline Walk', w: '1 hour ago', go: 'calendar', fresh: true },
  { icon: 'clipboard', t: 'Check-in form assigned', s: 'Weekly check-in', w: '3 hours ago', go: 'form', fresh: true },
  { icon: 'calendar-i', t: 'New appointment', s: 'Body check at the studio', w: '3 hours ago', go: 'calendar', fresh: true },
  { icon: 'calendar-i', t: 'New program assigned', s: 'Strong & Lean has been assigned to you.', w: '7 weeks ago', go: 'calendar' },
  { icon: 'bowl', t: 'New meal plan', s: 'Winter Plan is now available.', w: '8 weeks ago', go: 'nutrition' },
  { icon: 'fork', t: 'Nutrition goal set', s: 'Your nutrition goal is now 1,845 cal, 140 g protein, 180 g carbs, 68 g fat.', w: '8 weeks ago', go: 'nutrition' },
  { icon: 'check', t: 'New habit', s: '10-min evening stretch was added.', w: '8 weeks ago', go: 'habits' },
  { icon: 'cup', t: 'Badge unlocked', s: 'First Rep', w: '8 weeks ago', go: 'badges' },
  { icon: 'people', t: 'Added to a group', s: 'You were added to Morning Crew.', w: '8 weeks ago', act: 'data-act="chatwith" data-x="Morning Crew"' },
];
const bell = (news, y) => { tab('today'); XA.news = news; OPEN.news(); if (y) sheetTo(y); };

/* the phone around the app */
const ap = '<span class="ap"><svg><use href="#m"/></svg></span>';
view('xalock', 'Locked phone', '<p class="lkd">Thursday, December 17</p><p class="lkt"></p>', '<div class="alerts"></div>', { cls: 'full lockv' });
const locked = (time, l) => { alone('xalock'); $('#xalock .lkt').textContent = time; $('#xalock .alerts').innerHTML = l.map(([t, x, w, a]) => `<button ${a}>${ap}<span class="tx"><b>${t}</b><small>${x}</small></span><time>${w}</time></button>`).join(''); };
view('xaicons', 'The phone', '', `<div class="xa-icons">${Array.from({ length: 24 }, (_, i) => (i === 9 ? `<button data-act="xahome" aria-label="Ms Busy Fit, 1 unread message"><span>${icon('m')}<i class="red">1</i></span>Ms Busy Fit</button>` : '<i></i>')).join('')}</div>`, { cls: 'full lockv' });
const SW = [['Messages', 'New messages from your coach'], ['Daily reminders', "The morning summary of today's activities"]];
view('xadroid', 'Phone settings', `<div class="xa-set"><button data-act="xahome" aria-label="Back">${icon('left')}</button><h1>Ms Busy Fit</h1><p>Notifications</p></div>`, `<div class="xa-sws">${SW.map(([t, x]) => `<button class="row" role="switch" aria-checked="true" data-act="xasw"><span class="tx"><b>${t}</b><small>${x}</small></span><i class="sw"></i></button>`).join('')}</div>`, { cls: 'full lockv' });
ACT.xasw = (x, b) => { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); buzz(); };
ACT.xabanner = () => { $('#app > .xa-banner')?.remove(); ACT.chatwith('Taylor'); };

/* the round button of the coach */
const coach = () => $('#app .coach'), reds = (n) => { const l = [$('.tabs [data-go=community] .red'), $('.red', coach())]; l.forEach((e) => { const t = e.textContent; e.textContent = n; mark(e, 'xa-wide'); off(() => { e.textContent = t; }); }); };
const drop = (x, y, held) => { const c = coach(); c.classList.add('free'); if (held) c.classList.add('held'); c.style.cssText = `left:${x}px;top:${y}px`; $('.tabs').classList.add('solo'); app.append(c); };
const portrait = '<svg class="xa-face" viewBox="0 0 52 52" aria-hidden="true"><rect width="52" height="52" fill="#e9a9cf"/><path d="M12 30c-3-16 4-24 14-24s17 8 14 24l2 14H10Z" fill="#43142f"/><path d="M6 54c1-11 9-15 20-15s19 4 20 15Z" fill="#8d2c70"/><path d="M21 32h10v8c-2 4-8 4-10 0Z" fill="#c98a68"/><ellipse cx="26" cy="25" rx="9" ry="11" fill="#dda07c"/><path d="M16 24c0-9 5-13 11-13s10 4 9 12c-3-4-7-7-10-7-4 0-7 3-10 8Z" fill="#43142f"/><path d="M22 29c2 2.500 6 2.500 8 0" fill="none" stroke="#8c4a3c" stroke-width="1.300" stroke-linecap="round"/></svg>';
// what a screen reader says: who the button goes to, and how many messages wait
{ const c = $('.tabs .coach'), t = $('.tabs [data-go=community]'), say = () => { const n = (e) => ($('.red', e)?.hidden ? '' : $('.red', e)?.textContent), a = `Message Taylor${n(c) ? `, ${n(c)} unread` : ''}`, b = `Community${n(t) ? `, ${n(t)} unread` : ''}`; if (c.getAttribute('aria-label') !== a) c.setAttribute('aria-label', a); if (t.getAttribute('aria-label') !== b) t.setAttribute('aria-label', b); }; const o = new MutationObserver(say); [c, t].forEach((e) => o.observe(e, { attributes: true, childList: true, subtree: true, characterData: true })); say(); }
// on the Messages list Taylor already stands on top, so the button rests there
{ const m = $('#community .msgs'), f = () => app.classList.toggle('xa-msgs', !m.hidden); if (m) new MutationObserver(f).observe(m, { attributes: true, attributeFilter: ['hidden'] }); }

/* web addresses in a message can be tapped. A full stop or bracket behind one is not part of it */
const URLS = /(?:https?:\/\/|www\.)[^\s<]+/gi;
const linkup = (root) => { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode); l.forEach((n) => { if (!n.data.match(URLS) || n.parentElement.closest('a,.xa-url')) return; n.replaceWith(...nodes(safe(n.data).replace(URLS, (u) => { const [end] = u.match(/[.,;:!?)\]]*$/); const a = u.slice(0, u.length - end.length); return `<span class="xa-url" role="link" tabindex="0" data-act="xalink" data-x="${a}">${a}</span>${end}`; })).map((e) => e)); }); };
{ const t = $('#chat .talk'); if (t) new MutationObserver(() => linkup(t)).observe(t, { childList: true }); }
const talk = (l) => { see('chat'); const t = $('#chat .talk'); put(t, l.map(([k, x, w]) => `<div class="msg ${k}"><button class="bub">${safe(x)}</button><time>${w}</time></div>`).join('')); t.scrollTop = 1e6; };

/* all emoji, in six groups, or found by a word */
const EMOJI = [
  ['Smileys & People', '😀', '😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 🤥 😶 😐 😑 😬 🙄 😯 😦 😧 😮 😲 🥱 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕 🤑 🤠 😈 👿 💀 👻 👽 🤖 💩 🤡'],
  ['Gestures', '👍', '👍 👎 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 🖐️ ✋ 🖖 👏 🙌 🤝 🙏 ✊ 👊 🤛 🤜 💪 🦾 🫶 🤲 🫰 👀 🫡'],
  ['Hearts & Symbols', '❤️', '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 ⭐ 🌟 ✨ ⚡ 🔥 🎉 🎊 🏆 ✅ ❌ ❓ ❗ ⁉️ 💤'],
  ['Animals & Nature', '🐶', '🐶 🐱 🦁 🐯 🐵 🦄 🐢 🐝 🦋 🐳 🌈 🌸 🌹 🌻 🌴 🍀 ☀️ 🌙'],
  ['Food & Drink', '🍎', '🍏 🍎 🍌 🍓 🫐 🍒 🥑 🥦 🥗 🍞 🧀 🍗 🥩 🍔 🍟 🍕 🌮 🍜 🍣 🍩 🍪 🎂 🍫 🍿 ☕ 🍵 🥤 🧃 💧 🍺'],
  ['Activity & Objects', '🏋️', '🏃 🏋️ 🚴 🧘 ⚽ 🏀 🏈 🎾 🥊 🎯 🏅 🥇 🎮 🎵 📈 📉 💰 💸 📚 ✏️ 📷 🎥 ⏰ 📅 🔔 💡 🔑 🎁'],
], WORDS = { strong: '💪', muscle: '💪', love: '❤️ 💕 😍', party: '🎉 🎊 🥳', gym: '🏋️', water: '💧', fire: '🔥', yes: '👍 ✅', thanks: '🙏', run: '🏃', sleep: '😴', win: '🏆 🥇' };
const grid = (l) => `<div class="xa-em">${l.split(' ').map((e) => `<button data-act="xaemo" aria-label="${e}">${e}</button>`).join('')}</div>`;
OPEN.xaemoji = (q = '') => {
  ask(`<h2>Reactions</h2><label class="find">${icon('search')}<input type="search" placeholder="Search emojis" aria-label="Search emojis" autocomplete="off"></label><div class="xa-tabs" role="group" aria-label="Groups">${EMOJI.map(([t, e], i) => `<button data-act="xagroup" data-x="${i}" aria-pressed="${!i}" aria-label="${t}">${e}</button>`).join('')}</div><div data-eg></div>`, { tall: true });
  const i = $('.find input', sheet), f = () => { const t = i.value.trim().toLowerCase(), hit = [...new Set(Object.entries(WORDS).filter(([w]) => t && w.includes(t)).flatMap(([, e]) => e.split(' ')))]; $('.xa-tabs', sheet).hidden = !!t; if (!t) { ACT.xagroup(0); return; } $('[data-eg]', sheet).innerHTML = hit.length ? grid(hit.join(' ')) : '<p class="mut xa-no">No emoji found</p>'; }; i.addEventListener('input', f); i.value = q; f();
};
ACT.xagroup = (x) => { $$('.xa-tabs button', sheet).forEach((b, n) => press(b, n === +x)); $('[data-eg]', sheet).innerHTML = `<h3>${EMOJI[+x][0]}</h3>${grid(EMOJI[+x][2])}`; };
ACT.xaemo = (x, b) => { const e = b.textContent; shut(); if (S.view === 'chat') { const i = $('#chat .write .wbox'); i.value += e; } buzz(); };

/* a tap anywhere beside the card goes to the next stop of the tour */
app.addEventListener('click', (e) => { if (e.target.closest?.('.tour') && !e.target.closest('.tcard')) ACT.tourgo(1); });
const stop = (t) => () => { scene('day9'); tour(stops().indexOf(t)); };
const Q = [['day', 'Your day, on one screen'], ['train', "Today's sessions"], ['habits', 'Habits'], ['note', 'Notes from your coach'], ['week', 'See the week ahead'], ['modes', 'Pick a day, week or month'], ['tasks', "The day's tasks"], ['macros', 'Calories and macros'], ['pills', 'Supplements'], ['shop', 'Grocery list'], ['finish', 'Finish your day'], ['sum', 'Watch it add up'], ['weight', 'Log your weight'], ['tape', 'Log measurements'], ['pain', 'Report pain'], ['photos', 'Progress photos'], ['people', 'You are not training alone'], ['feed', 'The feed'], ['msgs', 'Messages']];

// signing out from Nutrition, like on Progress
$('#nutrition .lists')?.insertAdjacentHTML('afterend', `<section class="panel">${row(pic('signout'), 'Sign out', 'You can sign back in any time.', '', 'data-open="signout"')}</section>`);

const offline = (n, f) => () => { f(); strip(n); };
const atHabits = () => { tab('today', '[data-hb]'); };
const lazy = () => { XA.streak = 0; H.on = HABITS.map(() => false); H.ml = 0; L.log[TODAY] = []; const was = [...HABITWEEK]; HABITWEEK.splice(0, 3, 0.5, 0.17, 0); off(() => HABITWEEK.splice(0, 3, ...was)); };
const more = (id, t, x, f) => [id, t, x, f, []];

export const MORE = [
  ['More', 'Starting the app', [
    more('a-logo', 'The logo', 'Stays until the app is ready, 4 seconds at most.', () => logo()),
    more('a-deciding', 'Looking up her account', 'A small wheel while the app decides where to send her.', () => logo(wheel)),
    more('a-error', 'Something went wrong', 'When a page breaks, the app stays open and shows this.', () => alone('xaoops')),
    more('a-notfound', 'Page not found', 'For an old link that leads nowhere.', () => alone('xalost')),
    more('a-signin-empty', 'Nothing typed yet', '', () => door('signin', { err: 'Enter your email and password.' })),
    more('a-signin-busy', 'Signing in', 'The button shows that it is working.', () => { door('signin', { m: 'maya@msbusyfit.com', p: 'plates-and-bar' }); round($('#signin .btn.w')); }),
    more('a-forgot-bad', 'The email is not right', 'And an arrow at the top to go back.', () => door('forgot', { m: 'maya@', err: 'Enter a valid email address.' })),
    more('a-signin-first', 'First-time setup', 'The last line is only there before your own account exists.', () => { door('signin', { owner: true }); at('signin', '.xa-own'); }),
    more('a-owner', 'You set up your own account', 'Once, as the owner of the studio.', () => alone('xafirst')),
    more('a-owner-err', 'Something is missing', '', () => { G.m = 'hello@msbusyfit.com'; G.err = 'Enter your full name.'; alone('xafirst'); at('xafirst', '.say2'); }),
    more('a-owner-sent', 'Your account is made', '', () => { G.fn = 'Taylor Reid'; G.m = 'hello@msbusyfit.com'; G.p = 'plates-and-bar'; first = 'sent'; alone('xafirst'); at('xafirst', '.say2'); }),
    more('a-owner-closed', 'Setup is complete', 'After that, nobody can use this page again.', () => { first = 'closed'; alone('xafirst'); }),
    more('a-welcome-goals', 'Welcome, with targets only', 'When there is a target but no meal plan yet.', () => door('welcome', { goals: true })),
  ]],
  ['More', 'No internet', [
    more('a-strip', 'Three changes wait', 'The strip stands on top of every screen, with what was saved on the phone below it.', offline(3, () => tab('today'))),
    more('a-strip1', 'One change waits', '', offline(1, () => see('habits'))),
    more('a-strip0', 'Offline, nothing waits', '', offline(0, () => tab('progress'))),
    more('a-back', 'Back online', 'The strip is gone, the page loads itself again, and the workout is sent.', () => { tab('today'); pulled(); toast('Offline workout synced'); }),
    more('a-unsent', 'A workout that will not send', 'It stays on the phone. The others are sent anyway.', () => { tab('today'); failed("An offline workout couldn't be saved. It's kept on this phone, contact your coach."); }),
    more('a-net', 'Any tap without internet', 'Red, and with room for two lines.', () => { tab('today'); failed(NET); }),
  ]],
  ['More', 'The frame around the pages', [
    more('a-pull', 'Pull down to refresh', 'A plate turns while Today loads again.', () => { tab('today'); pulled(); }),
    more('a-pull2', 'The same on Community', 'It works on all five tabs.', () => { tab('community'); pulled(); }),
    more('a-swipe', 'Swipe back from the edge', 'The page follows her finger, the one before it lies below.', () => { see('water'); aside(150); }),
    more('a-newpost', 'No tab bar while she writes a post', '', () => { tab('community'); if (OPEN.post) OPEN.post(); else ACT.enew(); }),
    more('a-signfood', 'Sign out on Nutrition', 'Under the last list. It asks first, like on Progress.', () => { tab('nutrition'); $('#nutrition').scrollTop = 1e5; }),
    more('a-press', 'A button while she presses it', 'It gets a little smaller.', () => { tab('today'); mark($('#today .acts .btn.w'), 'press'); }),
    more('a-99', 'More than 99 messages', 'The number stops at 99+.', () => { tab('community'); reds('99+'); }),
    more('a-icon', 'The number on the app icon', 'The same number as on Community.', () => alone('xaicons')),
    more('a-androidbar', 'Android with a bar at the bottom', 'Nothing hides behind it.', () => { mark(app, 'xa-and'); over('xa-andbar', '<i></i><i></i><i></i>'); tab('today'); }),
  ]],
  ['More', "The coach's button", [
    more('a-coach-photo', 'With your photo', 'Without a photo it shows your first letter.', () => { tab('today'); swap($('b', coach()), portrait); mark(coach(), 'xa-ph'); }),
    more('a-coach-drag', 'She drags it', 'It gets a little bigger while she holds it.', () => { tab('today'); drop(S.W * 0.55, S.H * 0.46, true); }),
    more('a-coach-stays', 'It stays where she left it', 'On every tab, until she drops it back into the bar.', () => { tab('progress'); drop(S.W - 66, S.H * 0.27); }),
    more('a-coach-wait', 'The chat is opening', '', () => { tab('today'); swap($('b', coach()), wheel); hide($('.red', coach())); }),
    more('a-coach-fail', 'The chat does not open', '', () => { tab('today'); failed("Couldn't open chat. You appear to be offline."); }),
    more('a-coach-none', 'No coach yet', 'Then there is no button.', () => { tab('today'); hide(coach()); $('.tabs').classList.add('solo'); }),
    more('a-coach-first', 'The first chat with her coach', 'It is started for her.', () => { see('chat'); const t = $('#chat .talk'); swap(t, `<div class="xa-blank xa-chat0">${face('Taylor')}<h2>Taylor</h2><p>No messages yet</p></div>`); }),
    more('a-msgs', 'No button on the Messages list', 'Your name already stands on top there.', () => { tab('community'); $('#community .seg button:last-child').click(); }),
  ]],
  ['More', 'Today: loading and errors', [
    more('a-grey', 'While Today loads', 'Grey shapes in the form of the page.', () => { tab('today'); grey(); }),
    more('a-failtoday', 'Today does not load', 'Each part says what is missing and has its own button.', () => { tab('today'); mark(app, 'xa-norig'); hide($('#today .days')); notDay(card("Couldn't load today's workout. Check your connection and try again.")); hide($('#today .slot')); [['.daily', 'your nutrition'], ['[data-hb]', 'your habits']].forEach(([s, t]) => { const e = $(s, views.today); hide($('.panel', e)); put(e, card(`Couldn't load ${t}. Check your connection and try again.`, 'xa-dk')); }); }),
    more('a-dayload', 'Another day of the week loads', '', () => { tab('today'); T.day = 4; days(); notDay(`<p class="xa-wait1">${wheel}Loading this day…</p>`); }),
    more('a-dayfail', 'That day does not load', '', () => { tab('today'); T.day = 4; days(); notDay(card("Couldn't load this day. Check your connection and try again.")); }),
    more('a-notargets', 'No plan for today', 'She can still log her food.', () => { L.plan = 'none'; tab('today', '.daily'); }),
  ]],
  ['More', 'Today: every kind of day', [
    more('a-done', 'The workout is done', '"See summary" opens what she did.', () => today3({ is: 'done', img: 'd164-lit', sum: { min: 48, sets: 17, vol: 15260, unit: 'lb', pb: [] } })),
    more('a-two', 'Two workouts on one day', 'The one she taps comes to the top.', () => { tab('today'); two(); at('today', '.days'); }),
    more('a-rest', 'A rest day', '', () => { set(L, { trains: () => false }); today3({ is: 'rest', head: ['Rest', 'day'], img: 'd48-lit', list: undefined, n: undefined }); }),
    more('a-nothing', 'A workout without exercises', 'Nothing can be tapped until you add them.', () => today3({ head: ['Open', 'Gym'], list: undefined, n: undefined, min: 45 })),
    more('a-also', 'Everything that can stand under "Also today"', 'A time is only there when you set one. Join opens the call, Read opens the guide.', () => { XA.also = list7(); tab('today', '.also'); }),
    more('a-alsodone', 'Done, skipped and missed', '', () => { XA.also = list7({ 0: 'Done', 1: 'Skipped', 3: 'Missed', 5: 'Done' }); tab('today', '.also'); }),
    more('a-badcall', 'The call cannot be opened', '', () => { XA.also = list7(); tab('today', '.also'); failed("That meeting link isn't a valid web link"); }),
    more('a-badguide', 'The guide cannot be opened', '', () => { XA.also = list7(); tab('today', '.also'); failed("Couldn't open that guide. Try again."); }),
    more('a-call', 'The video call', 'The link you typed opens in the browser of her phone. Done goes back.', () => { tab('today'); ACT.xacall(); }),
    more('a-extra', 'Three extra days', 'When you gave her more time in this phase.', () => { tab('today', '[data-ph]'); swap($('#today [data-ph]'), 'Phase 2 of 3, week 4 of 4, 3 extra days'); }),
    more('a-three', 'Only three habits on Today', 'How today\'s app shows them, with the rest behind "View all". The new Today shows them all.', () => { atHabits(); hide($$('#today [data-rows] .row').slice(3)); }),
    more('a-draft', 'She was already typing', 'A reply to your note is added above, her own words stay.', () => { tab('today'); $('#chat .write .wbox').value = 'My knee feels better today'; ACT.reply(); }),
    more('a-end', 'The end of Today', 'Pain report and guides.', () => { tab('today'); $('#today').scrollTop = 1e5; }),
  ]],
  ['More', 'Challenges', [
    more('a-join', 'A challenge to join', 'On Today, with picture, dates, points and a Join button.', () => { tab('today'); races('join'); }),
    more('a-joined', 'She joined', '', () => { tab('today'); joined = true; races('join'); }),
    more('a-ended', 'It is over', 'The winner stands there for a day. Or nobody took part.', () => { tab('today'); races('ended'); }),
    more('a-oldraces', 'Older challenges without points', 'They say what counts.', () => { tab('today'); races('old'); }),
    more('a-race-join', 'The page before she joins', '', () => { openRace('new'); see('xarace'); }),
    more('a-race-in', 'The page after she joined', 'Circle chat and Leave are only there for people who joined.', () => { openRace('new', { in: true }); see('xarace', '.acts'); }),
    more('a-race-rules', 'What gives points', 'All six kinds.', () => { openRace('new'); see('xarace', 'section'); }),
    more('a-race-nobody', 'Nobody joined yet', '', () => { openRace('new', { none: true }); see('xarace', 'section:last-child'); }),
    more('a-race-over', 'The page after it ended', '', () => { openRace('steps'); see('xarace'); }),
    more('a-race-old', 'The page of an older one', 'Who did the most workouts, without points.', () => { openRace('old'); see('xarace', 'section'); }),
    more('a-race-wait', 'The challenge loads', '', () => { openRace('new'); see('xarace'); only0('xarace', `<p class="xa-wheel">${wheel}</p>`); }),
    more('a-joinfail', 'Joining does not work', '', () => { openRace('new'); see('xarace'); failed("Couldn't join the challenge: You appear to be offline."); }),
    more('a-leavefail', 'Leaving does not work', '', () => { openRace('new', { in: true }); see('xarace'); failed("Couldn't leave the challenge: You appear to be offline."); }),
    more('a-circlefail', 'The circle chat does not open', '', () => { openRace('new', { in: true }); see('xarace'); failed("Couldn't open the circle chat: You appear to be offline."); }),
    more('a-circleno', 'Join first', 'When she opens a circle chat from an old alert.', () => { openRace('new'); see('xarace'); failed('Join the challenge to open its circle chat.'); }),
  ]],
  ['More', 'Badges', [
    more('a-won', 'A new badge', 'Full screen with confetti, once for every badge.', () => { tab('today'); queue = TWO(); won(); }),
    more('a-won2', 'The next one', 'Several new badges come one after another.', () => { tab('today'); queue = TWO().slice(1); won(); }),
    more('a-nobadge', 'No badges yet, on Today', '', () => { noBadges(); tab('today', '.two.tri'); const s = $('#today .two.tri').closest('section'); hide($('.five5', s), $('.shelf', s)); swap($('[data-got]', s), 'Log workouts and habits to start earning badges.'); $$('.two b', s).forEach((b) => swap(b, '0')); }),
    more('a-nobadges', 'No badges yet, the page', '', () => { noBadges(); see('badges'); const v = views.badges; hide($('.say', v), $('.wide5', v), $('.stand', v), $('.lifted', v), $('.under', v)); put($('.hero', v), blank('cup', 'Your first badge awaits', 'Complete a workout, log a habit, or hit a streak to unlock it.')); $$('.two b', v).forEach((b) => swap(b, '0')); }),
    more('a-badgewait', 'The badges load', '', () => { see('badges'); only0('badges', `<p class="xa-wheel">${wheel}</p>`); }),
    more('a-times3', 'Won three times, on Today', 'The number stands on the badge.', () => { champ(); tab('today', '.two.tri'); put($('#today .shelf'), `<button data-go="badges">${plate(BADGES.find((b) => b.t === 'Champion'))}Champion<small>Newest</small></button>`, true); }),
    more('a-times3b', 'Won three times, on the page', '', () => { champ(); see('badges', '[data-wall] section:nth-child(7)'); }),
  ]],
  ['More', 'Habits', [
    more('a-habits', 'The habits page', 'Every habit with its picture, target and streak.', () => see('habits')),
    more('a-nostreak', 'No streak yet', 'And a week with some habits done, and with none.', () => { lazy(); see('habits'); $('#habits .say .sub').textContent = 'Start a streak today. A day counts when every habit is done.'; off(() => { $('#habits .say .sub').textContent = 'A day counts when every habit is done.'; }); }),
    more('a-habitwait', 'One habit is being saved', 'Only that one waits, the others can be tapped.', () => { see('habits'); const r = $('#habits [data-act=habit]'); r.disabled = true; off(() => { r.disabled = false; }); mark(r, 'xa-busy'); hide($('.ck', r)); put(r, wheel); at('habits', '[data-rows]'); }),
    more('a-habitfail', 'A tick that is not saved', 'The old state comes back.', () => { see('habits'); failed("Couldn't update habit: You appear to be offline."); }),
    more('a-nohabits', 'No habits yet', '', () => { see('habits'); only0('habits', blank('check', 'No habits yet', 'Your coach will add habits here soon. Once they do, you can tick them off each day and build a streak.')); }),
    more('a-habitsfail', 'The habits do not load', '', () => { see('habits'); only0('habits', blank('nosignal', "Couldn't load your habits", 'Check your connection and try again.', btn('w', 'Try again', 'data-act="xaretry"'))); }),
    more('a-habitsload', 'The habits load', '', () => { see('habits'); only0('habits', `<p class="xa-wheel">${wheel}</p>`); }),
  ]],
  ['More', 'Water', [
    more('a-goal', 'She reaches her goal', 'Confetti and a soft buzz.', () => { drink({ ml: 3000 }); rain(); toast('Water goal reached'); }),
    more('a-goalrow', 'Goal reached, on Today', '', () => { H.ml = 3000; atHabits(); }),
    more('a-dry', 'Nothing yet', 'Minus is off at zero.', () => drink({ ml: 0 })),
    more('a-dryrow', 'Nothing yet, on Today', '', () => { H.ml = 0; atHabits(); }),
    more('a-most', 'The most for one day', 'Then the plus buttons are off.', () => drink({ ml: 24750 })),
    more('a-oz', 'In ounces', 'Her choice is kept on this phone. A half typed amount is cleared.', () => { see('water'); $('#water .own input').value = '12'; $('#water .unitseg button:last-child').click(); }),
    more('a-ozrow', 'In ounces, on Today', '', () => { H.unit = 'oz'; atHabits(); }),
    more('a-type', 'Her own amount', 'The keyboard never covers what she types.', () => { see('water'); const i = $('#water .own input'); i.value = '330'; off(() => { i.value = ''; }); keys(views.water, i); }),
    more('a-week', 'The last seven days', '', () => { see('water'); ACT.past('', $('#water [data-act=past]')); $('#water').scrollTop = 1e5; }),
    more('a-named', 'Your own name for the habit', '', () => { see('water'); put($('#water .say'), '<p class="xa-nm">Drink 3 litres a day</p>', true); SHOW.water({ still: true, back: true }); }),
    more('a-waterfail', 'Water does not load', 'She sees what was saved on her phone.', () => { see('water'); put($('#water .say'), `<p class="xa-err" role="alert">${NET}</p>`); SHOW.water({ still: true, back: true }); }),
    more('a-waterload', 'Water loads', '', () => { see('water'); hide($('#water .huge'), $('#water .sub')); put($('#water .say'), `<p class="xa-wheel xa-sm">${wheel}</p>`, true); }),
  ]],
  ['More', 'Information and guides', [
    more('a-guide', 'A guide', 'The PDF opens. Done goes back.', () => { see('guides'); ACT.xaguide(0); }),
    more('a-guides', 'The list of guides', '', () => see('guides')),
    more('a-noguides', 'No guides yet', '', () => { see('guides'); only0('guides', blank('book', 'Nothing here yet', 'No guides shared with you yet.')); }),
    more('a-guidesfail', 'The guides do not load', '', () => { see('guides'); only0('guides', blank('nosignal', "Couldn't load your guides", 'Check your connection and try again.', btn('w', 'Try again', 'data-act="xaretry"'))); }),
    more('a-guidesload', 'The guides load', '', () => { see('guides'); only0('guides', `<p class="xa-wheel">${wheel}</p>`); }),
  ]],
  ['More', 'Notifications', [
    more('a-news', 'Everything new', 'Every kind has its own picture. Unread messages stand there per chat.', () => bell(NEW)),
    more('a-news2', 'Earlier', 'Program, meal plan, target, habit, badge and group.', () => bell(NEW, 'h3:nth-of-type(2)')),
    more('a-read', 'After she closed the list', 'Everything counts as read: the red dot on the bell is gone.', () => { bell(NEW); shut(); }),
    more('a-nonews', 'Nothing there', '', () => bell([])),
    more('a-push', 'A message on the locked phone', 'A tap opens that chat, also when the app was closed.', () => locked('9:38', [['Taylor', 'How did the last set of squats feel?', 'now', 'data-act="chatwith" data-x="Taylor"']])),
    more('a-push7', 'Every morning at 7:00', 'What is on today. A tap opens Today.', () => locked('7:00', [['Today', 'Lower Body Strength, Video call with Taylor and Weekly check-in', 'now', 'data-act="xahome"']])),
    more('a-banner', 'A message while the app is open', '', () => { tab('calendar'); over('xa-banner', `<button data-act="xabanner">${ap}<span class="tx"><b>Taylor</b><small>How did the last set of squats feel?</small></span><time>now</time></button>`); }),
    more('a-android', 'Android: two switches', 'In the settings of the phone, for messages and for the morning reminder.', () => alone('xadroid')),
  ]],
  ['More', 'Small messages', [
    more('a-units', 'The unit cannot be changed', 'The old choice comes back.', () => { see('settings'); failed("Couldn't switch units. Check your connection and try again."); }),
    more('a-kg', 'Kilograms everywhere', 'One switch changes every weight in the app.', () => { set(S, { unit: 'kg' }); weight(); off(weight); tab('progress'); }),
    more('a-photo', 'A photo that is not hers', '', () => { tab('progress', '.nophoto'); failed('You can only delete photos you uploaded yourself.'); }),
    more('a-video90', 'The video is too long', '', () => { see('chat'); failed('Videos must be 90 seconds or shorter. Please trim it and try again.'); }),
    more('a-video60', 'The video is too big', '', () => { see('chat'); failed('Videos must be under 60 MB. Please pick a smaller file.'); }),
    more('a-voice5', 'A voice note of five minutes', 'It stops by itself and is sent.', () => { see('chat'); toast('Voice notes can be up to 5 minutes. Yours was sent.'); }),
    more('a-nomatch', 'Nothing found in a list', '', () => { door('setup1', { step: 0 }); OPEN.enpick('tz'); const i = $('.find input', sheet); i.value = 'Atlantis'; i.dispatchEvent(new Event('input')); }),
    more('a-links', 'Web addresses in a message', 'They can be tapped, also when they start with www. The full stop behind one is not part of it.', () => talk([['t', 'This is the stretch I meant: www.msbusyfit.com/hip-stretch. Do it after your walk.', '9:20 AM'], ['m', 'Thank you! And this one (https://msbusyfit.com/evening-stretch)?', '9:24 AM']])),
    more('a-page', 'The address opens', 'In the browser of her phone.', () => { see('chat'); ACT.xalink('www.msbusyfit.com/hip-stretch'); }),
    more('a-emoji', 'All emoji in six groups', '', () => { see('chat'); OPEN.xaemoji(); }),
    more('a-emoji2', 'Emoji found by a word', '"strong", "love" or "party".', () => { see('chat'); OPEN.xaemoji('party'); }),
    more('a-timed', 'Exercises with a time', 'They read "90 sec" or "2 min 30 sec".', () => { [[0, 'Plank', '90 sec'], [1, 'Wall Sit', '2 min 30 sec'], [2, 'Side Plank', '45 sec']].forEach(([i, name, reps]) => set(LOWER[i], { name, reps, w: 0, kind: 'body', gear: 'No equipment' })); tab('today'); ACT.plan(3); at('plan', '.exs'); }),
  ]],
  ['More', 'The other stops of the tour', Q.map(([id, t]) => more(`a-tour-${id}`, `Tour: ${t}`, '', stop(t)))],
];
