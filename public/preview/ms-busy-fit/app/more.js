// Notifications, pain report, badges, challenge, check-in form, guides and settings.
import { NEWS, BADGES, LIFTED, RACE, FORM, GUIDES, PAIN, LB } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, view, go, back, backBar, icon, btn, row, pic, go_, head, seg, slide, pills, press, only, face, ask, shut, sheet, safe, fmt, clamp, buzz, move, toast, horizon, line, bend, low, scrub, app, SHAPE, SIZED } from './core.js';
import { hill, flow, on, OUT } from './curve.js';
import { medal } from './medal.js';
import { formDone, far } from './today.js';
import { weight } from './progress.js';

/* notifications */
let seen = false; const dot = () => $$('#today .dot').forEach((d) => { d.hidden = seen; });
OPEN.news = () => { const line = (n) => row(pic(n.icon), n.t, `${n.s}<br>${n.w}`, '', n.go === 'chat' ? 'data-act="chatwith" data-x="Taylor"' : `data-go="${n.go}"`), a = NEWS.filter((n) => n.fresh && !seen), b = NEWS.filter((n) => !n.fresh || seen); ask(`<h2>Notifications</h2>${a.length ? `<h3>Unread</h3><div class="lines">${a.map(line).join('')}</div><h3>Earlier</h3>` : '<p class="mut">You\'re all caught up</p>'}<div class="lines">${b.map(line).join('')}</div>`, { tall: true }); seen = true; dot(); };

/* pain */
const AREAS = ['Neck', 'Shoulder', 'Elbow', 'Wrist', 'Upper back', 'Lower back', 'Hip', 'Knee', 'Ankle'], TWO = new Set(['Shoulder', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle']), HURT = { where: '', side: 'Left', n: 0 };
const sides = () => { const e = $('[data-sides]', sheet); e.innerHTML = TWO.has(HURT.where) ? pills(['Left', 'Right', 'Both'], [HURT.side], 'side_', 'Side') : ''; $('.btn.xl', sheet).disabled = !HURT.where || !HURT.n; };
OPEN.pain = () => { Object.assign(HURT, { where: '', side: 'Left', n: 0 }); ask(`<h2>Report pain</h2><p class="mut">Tell your coach where it hurts. They'll see it on your profile and can adjust your plan or suggest mobility work.</p>${pills(AREAS, [], 'where', 'Where')}<div data-sides></div><h3>How strong is it?</h3><div class="ten" role="group" aria-label="Pain from 1 to 10">${Array.from({ length: 10 }, (_, i) => `<button data-act="hurt" data-x="${i + 1}" aria-pressed="false">${i + 1}</button>`).join('')}</div><p class="mut ends"><span>Twinge</span><span>Can't train</span></p><textarea class="area" rows="2" placeholder="e.g. Sharp on overhead press, fine otherwise." aria-label="Note"></textarea>${btn('w xl', 'Send to coach', 'data-act="sendpain" disabled')}`, { tall: true }); };
Object.assign(ACT, { where: (x, b) => { HURT.where = x; only(b); sides(); buzz(); }, side_: (x, b) => { HURT.side = x; only(b); }, hurt: (x, b) => { HURT.n = +x; $$('.ten button', sheet).forEach((e) => { press(e, e === b); e.classList.toggle('upto', +e.dataset.x < +x); e.classList.toggle('hi', +x > 6); }); sides(); buzz(); },
  sendpain: () => { const w = TWO.has(HURT.where) ? `${HURT.side} ${HURT.where.toLowerCase()}` : HURT.where; PAIN.unshift([w, HURT.n, 'today']); PAIN.splice(3); shut(); weight(); toast('Pain report sent. Your coach can see it.'); } });

/* badges */
const got = BADGES.filter((b) => b.at >= b.of), newest = BADGES.find((b) => b.t === 'Semi Strength'), KIND = [['Workouts', 0, 7], ['Habits', 7, 12], ['Meals', 12, 15], ['Streaks', 15, 21], ['Community', 21, 24], ['Challenges', 24, 27], ['Weight lifted', 27, 33]];
view('badges', 'Achievements', `${backBar('Achievements')}<div class="say"><p class="huge"><span>${got.length}</span><small>of ${BADGES.length}</small></p><p class="sub">badges earned</p></div><div class="slot stand">${medal(newest, true)}<p><small>Newest</small><b>${newest.t}</b></p></div>`,
`<div class="two"><p><b data-hs2>8</b>day habit streak</p><p><b>7</b>week workout streak</p></div><div class="panel lifted"><p><b data-kg></b>That's about ${Math.floor(LIFTED / 40000)} semi trucks</p></div>${KIND.map(([t, a, b]) => { const l = BADGES.slice(a, b); return `<section>${head(t, `<p class="mut">${l.filter((x) => x.at >= x.of).length} of ${l.length}</p>`)}<div class="wall33">${l.map((x) => `<p class="${x.at < x.of ? 'off' : ''}">${medal(x, x === newest)}<b>${x.t}</b><small>${x.at >= x.of ? 'Earned' : far(x)}</small></p>`).join('')}</div></section>`; }).join('')}`);
SHOW.badges = () => { $('#badges [data-kg]').textContent = `${fmt(S.unit === 'lb' ? Math.round(LIFTED / LB / 100) * 100 : LIFTED)} ${S.unit} lifted`; };

/* the challenge: everyone stands on the line, as far along as their points. You are the white dot */
const race = view('race', 'Challenge', `${backBar('Challenge')}<div class="say"><h1>${RACE.title}</h1><p class="sub">${RACE.when}</p></div><div class="slot climb"></div>`, `<div class="names"></div><p class="lead">${RACE.text}</p><section class="panel">${row(pic('cup'), 'How to earn points', RACE.rule, '', '', 'div')}</section><section>${head('Leaderboard', '<p class="mut">6 members</p>')}<div class="panel board"></div></section><div class="acts">${btn('w', 'Circle chat', 'data-act="chatwith" data-x="December Reps"')}${btn('g', 'Leave', 'data-act="say" data-x="In the real app you can leave here and join again."')}</div>`);
const me = (w) => w === 'Maya', order = () => [...RACE.board].sort((x, y) => y[1] - x[1]), climb = $('.climb', race);
const slope = () => { const l = order(), k = S.k, lo = l[l.length - 1][1], hi = l[0][1], edge = low(race), h = climb.offsetHeight, a = 40 * k, b = S.W - 42 * k, x = (n) => a + (b - a) * (n - lo) / (hi - lo), f = flow([[-90, edge - 30 * k], [a, edge - 34 * k], [a + (b - a) * 0.45, edge - 34 * k - (h - 96 * k) * 0.34], [b, edge - h + 62 * k], [S.W + 90, edge - h + 48 * k]], 26 * k, true); return { l, x, f }; };
SHAPE.race = () => { const { l, x, f } = slope(), m = x(l.find(([w]) => me(w))[1]); line.write('M'); return hill(f, { b: on(m), u: on(m), r: 21, n: 1 }); };
const crowd = (late) => { const { l, x, f } = slope(), t = climb.offsetTop; climb.innerHTML = l.filter(([w]) => !me(w)).reverse().map(([w, k]) => `<span style="transform:translate(${x(k).toFixed(1)}px,${(f(x(k)) - t).toFixed(1)}px)">${face(w, 's')}</span>`).join(''); if (late) $$('.face', climb).forEach((e, i) => move(e, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: 0.7 }, { transform: 'none' }], { duration: 420, delay: 380 + i * 70, fill: 'backwards' })); };
SHOW.race = ({ back: b, still }) => {
  const l = order(); climb.style.height = `${Math.round(clamp(S.H * 0.27, 150, 232))}px`; crowd(S.live && !b && !still);
  $('.names', race).innerHTML = [2, 1, 0].map((n) => { const [who, k] = l[n]; return `<p class="${me(who) ? 'me' : ''}"><b>${k * 10}</b>${me(who) ? 'You' : who}<small>${['1st', '2nd', '3rd'][n]}</small></p>`; }).join('');
  $('.board', race).innerHTML = l.map(([w, k], i) => `<div class="row${me(w) ? ' me' : ''}"><em class="n">${i + 1}</em>${face(w, 's')}<span class="tx"><b>${me(w) ? 'Maya, you' : w}</b><small>${k} workouts</small></span><em>${k * 10}</em></div>`).join('');
};
SIZED.push(() => { if (S.view === 'race') { SHOW.race({ still: true }); bend(0); } if (S.view === 'form') bend(0); });

/* check-in form, one question at a time */
const f = view('form', 'Weekly check-in', `${backBar('Weekly check-in')}<div class="segs"></div><p class="mut"></p><h1></h1><div class="slot slider" hidden></div>`, '<div class="answer"></div>', { cls: 'roomy', foot: '<div class="acts"></div>' }), A = { i: 0, v: [], sent: false };
const okay = (i) => { const q = FORM[i], x = A.v[i]; return !q.need || (Array.isArray(x) ? x.length > 0 : x !== undefined && x !== ''); };
function ask1(way = 0) {
  const q = FORM[A.i], x = A.v[A.i], h = $('.hero', f), was = h.offsetHeight - f.scrollTop, z = $('.answer', f); $('.segs', f).innerHTML = FORM.map((_, i) => `<i><u style="transform:scaleX(${i < A.i ? 1 : i === A.i ? 0.5 : 0})"></u></i>`).join(''); $('.hero .mut', f).textContent = `Question ${A.i + 1} of ${FORM.length}${q.need ? '' : ', optional'}`; $('h1', f).textContent = q.q; slider.hidden = q.k !== 'rate';
  z.innerHTML = q.k === 'rate' ? `<div class="ten one">${Array.from({ length: 10 }, (_, i) => `<button data-act="rate" data-x="${i + 1}" aria-pressed="${x === i + 1}">${i + 1}</button>`).join('')}</div><p class="mut ends"><span>${q.ends[0]}</span><span>${q.ends[1]}</span></p>` : q.k === 'one' || q.k === 'many' ? `<div class="picks">${q.o.map((o) => { const on = q.k === 'many' ? (x || []).includes(o) : x === o; return `<button data-act="choose" data-x="${o}" aria-pressed="${on}">${o}<i class="cb${q.k === 'one' ? ' rd' : ''}">${icon('check')}</i></button>`; }).join('')}</div>` : q.k === 'num' ? `<div class="step"><button class="rb" data-act="num" data-x="-1" aria-label="Less">${icon('minus')}</button><output><span>${x ?? 0}</span><small>of 7</small></output><button class="rb" data-act="num" data-x="1" aria-label="More">${icon('plus')}</button></div>` : `<textarea class="area" rows="5" placeholder="Type your answer…" aria-label="${q.q}">${safe(x || '')}</textarea>`;
  $('textarea', z)?.addEventListener('input', (e) => { A.v[A.i] = e.target.value.trim(); nav(); }); if (q.k === 'num' && x === undefined) A.v[A.i] = 0; nav(); if (way) { horizon(f, was); bend(); [$('h1', f), z].forEach((e) => move(e, [{ opacity: 0, transform: `translateX(${way * 26}px)` }, { opacity: 1, transform: 'none' }], 340)); }
}
const nav = () => { const end = A.i === FORM.length - 1; $('.foot .acts', f).innerHTML = `${A.i ? btn('g', 'Back', 'data-act="quest" data-x="-1"') : ''}${btn('w', end ? 'Submit check-in' : 'Next', `data-act="quest" data-x="1"${okay(A.i) ? '' : ' disabled'}`)}`; };
// the answer from 1 to 10: the line climbs from low to high, and the dot slides along it
const slider = $('.slider', f), stop = (n) => 24 * S.k + (S.W - 48 * S.k) * (n - 0.5) / 10;
SHAPE.form = (edge) => { if (FORM[A.i].k !== 'rate') return null; const k = S.k, n = A.v[A.i], h = slider.offsetHeight, x = stop(n || 1); if (n) line.write(n); return hill(flow([[-90, edge - 34 * k], [stop(1), edge - 34 * k], [stop(5.5), edge - 34 * k - (h - 92 * k) * 0.42], [stop(10), edge - h + 58 * k], [S.W + 90, edge - h + 54 * k]], 24 * k, true), { b: n ? on(x) : 0, u: on(x), r: n ? 25 : 15, n: n ? 1 : 0 }); };
const rate = (n) => { if (n === A.v[A.i]) return; A.v[A.i] = n; $$('.ten button', f).forEach((b) => press(b, +b.dataset.x === n)); nav(); buzz(); };
scrub(slider, (e, slides) => { const x = clamp(((e.clientX - app.getBoundingClientRect().left) / S.z / S.k - 24) / (S.W / S.k - 48) * 10 + 0.5, 1, 10), first = !A.v[A.i], n = Math.round(x); rate(n); if (first || !slides) bend(420, OUT); else if (!line.busy) line.set({ u: on(stop(x)), b: on(stop(x)), r: 25, n: 1 }); if (slides) line.write(n); }, () => bend(380, OUT));
SHOW.form = ({ back: b }) => { if (!b && A.sent) Object.assign(A, { i: 0 }); ask1(); };
Object.assign(ACT, {
  rate: (x) => { rate(+x); bend(520, OUT); }, num: (x) => { A.v[A.i] = clamp((A.v[A.i] || 0) + +x, 0, 7); $('.step span', f).textContent = A.v[A.i]; nav(); buzz(); },
  choose: (x, b) => { if (FORM[A.i].k === 'one') { A.v[A.i] = x; only(b); } else { const l = A.v[A.i] || []; A.v[A.i] = l.includes(x) ? l.filter((o) => o !== x) : [...l, x]; press(b, A.v[A.i].includes(x)); } nav(); buzz(); },
  quest: (x) => { if (+x > 0 && A.i === FORM.length - 1) { A.sent = true; formDone(); back(); toast('Submitted. Thanks! Your coach reads every answer.'); return; } A.i = clamp(A.i + +x, 0, FORM.length - 1); ask1(+x); },
});

/* guides */
view('guides', 'Information and guides', `${backBar('Information and guides')}<div class="say"><h1>From your<br>coach</h1><p class="sub">Tap to open</p></div>`, `<div class="panel tall">${GUIDES.map(([t, s, m]) => row(`<span class="pdf">PDF</span>`, t, `${s}, ${m}`, go_, 'data-act="say" data-x="The guide opens in the real app."')).join('')}</div>`);

/* settings */
const PUSH = { act: true, msg: true }, sw = (k, t, s) => `<button class="row" data-act="push" data-x="${k}" role="switch" aria-checked="true"><span class="tx"><b>${t}</b><small>${s}</small></span><i class="sw"></i></button>`, later = 'data-act="say" data-x="This opens in the real app."';
view('settings', 'Settings', `${backBar('Settings')}<div class="prof"><span class="av xl">M<i>${icon('pencil')}</i></span><p><b>Maya</b>Member since October 2026</p><button class="btn g s" ${later}>Edit profile</button></div>`, `<div class="panel">${row(face('Taylor'), 'Taylor', 'Your coach', go_, 'data-act="chatwith" data-x="Taylor"')}<div class="row"><span class="tx"><b>Weight unit</b></span>${seg([['lb', 'lb'], ['kg', 'kg']], 'lb', 'units', 'Weight unit')}</div></div>
  <section>${head('Notifications')}<div class="panel">${sw('act', 'Daily activity reminder', 'At 7:00 each morning you have something scheduled')}${sw('msg', 'Coach messages', 'As they are sent')}</div></section>
  <section>${head('Apple Health')}<div class="panel"><div class="row"><span class="ic">${icon('heart')}</span><span class="tx"><b>Connected</b><small>Steps, active calories and sleep, in your Progress tab.</small></span><button class="btn g s" data-act="sync">Sync now</button></div></div></section>
  <section>${head('Account')}<div class="panel">${['Email', 'Password', 'Blocked members'].map((t) => row('', t, '', go_, later)).join('')}</div></section>
  <section>${head('Help')}<div class="panel">${['Contact support', 'Replay the welcome tour', 'Privacy policy', 'Terms of service'].map((t) => row('', t, '', go_, later)).join('')}</div></section>
  <section class="panel">${row('', 'Sign out', 'You can sign back in any time.', '', later)}${row('', '<span class="red">Delete account</span>', '', '', later)}</section>`);
SHOW.settings = () => slide($(`#settings [data-act=units][data-x=${S.unit}]`));
Object.assign(ACT, { units: (x, b) => { S.unit = x; slide(b); weight(); buzz(); }, push: (x, b) => { PUSH[x] = !PUSH[x]; b.setAttribute('aria-checked', PUSH[x]); buzz(); }, sync: () => toast('Synced a moment ago') });
RESET.push(() => { seen = false; dot(); Object.assign(A, { i: 0, v: [], sent: false }); Object.assign(PUSH, { act: true, msg: true }); $$('#settings [role=switch]').forEach((b) => b.setAttribute('aria-checked', true)); });
