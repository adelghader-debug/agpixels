// The calendar, the workout page before she starts, add-ons, the session record and the exercise video: every state they can be in.
import { WEEK, LISTS, LOWER, CHAT, HABITS, DAYS } from './data.js';
import { $, $$, calm } from './stage.js';
import { failed, S, app, ACT, OPEN, SHOW, RESET, view, views, go, icon, btn, row, pic, go_, head, face, tick, ask, shut, sheet, fmt, buzz, toast, backBar, heft, safe } from './core.js';
import { at, tab } from './to.js';
import { away } from './bar.js';
import { month as small, turned, dat, MON, WD } from './cal.js';
import { mine } from './habits.js';
import { CAL, on, month, calTo, items, moveTo, count, adds } from './calendar.js';
import { FILM, clock } from './train.js';
const NOW = '2026-12-17', OFF = 'You appear to be offline. Check your connection and try again.';
export const X = {}, zero = () => Object.assign(X, { load: false, err: false, prog: '', pull: false, fail: false, food: false, nohab: false, habs: null, wait: new Set(), skip: new Set(), bare: new Set(), plus: {}, gone: new Set(), hab: {}, adds: '', time: '07:00' }); zero();
let job; const later = (f, ms) => { clearTimeout(job); job = setTimeout(f, calm.matches ? 60 : ms); };
RESET.push(() => { clearTimeout(job); zero(); closeVideo(); const i = CHAT.findIndex((m) => m[3]?.lines); if (i >= 0) CHAT.splice(i, 1); });
const svg = (d, w = 1.9) => `<svg class="xb-line" viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:${w}">${d}</svg>`;
export const BIKE = svg('<circle cx="5.5" cy="16.5" r="3.7"/><circle cx="18.5" cy="16.5" r="3.7"/><path d="M5.5 16.5 9 9.5h6.3l3.2 7M9 9.5l3.2 7h-6.7M12.2 16.5l3.1-7M7.4 7h3.2M15.3 9.5 14.4 6h2.8"/>'), CLOUD = svg('<path d="M7.2 18.5a4.2 4.2 0 0 1-.5-8.4 5.6 5.6 0 0 1 10.8 1.2 3.6 3.6 0 0 1-.5 7.2M12 20v-7.4M9.2 15.2l2.8-2.8 2.8 2.8"/>'), LOOP = svg('<path d="M4 11V9.5A2.5 2.5 0 0 1 6.5 7H20M17 4l3 3-3 3M20 13v1.5a2.5 2.5 0 0 1-2.5 2.5H4M7 20l-3-3 3-3"/>', 2.1);
export const sday = (s) => { const d = dat(s); return `${WD[d.getDay()].slice(0, 3)}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}`; }, t12 = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m || 0).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
$('.toast')?.classList.add('xb-t'); const plain = (t) => { toast(t); $('.toast').classList.add('plain'); };
const oops = (t, text, act, label) => `<div class="xb-oops" role="alert"><b>${t}</b><p class="mut">${text}</p>${btn('g s', 'Try again', `data-act="${act}" aria-label="${label}"`)}</div>`;
const bone = (n = 2) => `<div class="panel xb-sk" aria-hidden="true"><i style="width:45%"></i>${Array.from({ length: n }, (_, i) => `<i style="width:${92 - i * 24}%"></i>`).join('')}</div>`;

/* the calendar: its program line, while it loads, and when that fails */
export const banner = (p) => {
  if (X.prog === 'err') return `<span class="xb-perr">${oops("Couldn't load your program", OFF, 'bprog', "Try again: Couldn't load your program")}</span>`;
  if (X.load) return '<span class="xb-sk xb-flat" aria-hidden="true"><i style="width:46%"></i><i style="width:62%"></i></span>';
  if (X.prog === 'none') return 'No active program. Your coach can assign one anytime.';
  if (X.prog === 'flat' && p) return '<b>Strong &amp; Lean</b>Week 8 of 12';
  return p ? `<b>Strong &amp; Lean, ${p.name}</b>${p.text}${X.prog === 'extra' ? ', 3 extra days' : ''}` : '<b>No program</b>Nothing planned here';
};
export const instead = () => (X.err ? `<div class="panel">${oops("Couldn't load your schedule", OFF, 'bagain', 'Retry loading your schedule')}</div>` : X.load ? `<p class="sr" role="status">Loading your schedule</p>${bone()}${bone()}${bone()}` : '');
export const pulled = (v) => { let e = $('.xb-pull', v); if (!e) { e = document.createElement('p'); e.className = 'xb-pull'; e.innerHTML = '<i class="spn"></i><span class="sr">Refreshing</span>'; $('.hero', v).prepend(e); } e.classList.toggle('on', X.pull); };
ACT.bagain = () => { X.err = false; X.load = true; month(); later(() => { X.load = false; month(); }, 900); }; ACT.bprog = () => { X.prog = ''; X.load = true; month(); later(() => { X.load = false; month(); }, 900); };
{ let y0 = null; app.addEventListener('touchstart', (e) => { y0 = S.view === 'calendar' && !app.classList.contains('ask') && views.calendar.scrollTop < 1 ? e.touches[0].clientY : null; }, { passive: true }); app.addEventListener('touchmove', (e) => { if (y0 === null || e.touches[0].clientY - y0 < 80) return; y0 = null; X.pull = true; pulled(views.calendar); buzz(); later(() => { X.pull = false; pulled(views.calendar); month(); }, 1100); }, { passive: true }); }

/* the things of a day that are not a workout */
const it = (id, ic, t, s, o = {}) => ({ id, icon: ic, t, s, ...o });
const MANY = () => [it('appt', 'calendar-i', 'Movement assessment', '3:00 PM, Appointment', { ask: true, time: '15:00' }), it('tape', 'scales', 'Update your measurements', 'Measurements', { act: 'data-act="btape"', again: true }), it('pics', 'camera', 'Progress photos', 'Photo', { act: 'data-act="bpics"', again: true }), it('read', 'book', 'Stretching at Home', 'Reading', { act: 'data-act="bguide" data-x="Stretching at Home"', again: true }), it('cardio', 'shoe', 'Evening walk', 'Cardio', { again: true })];
export const itemRow = (q, s) => { const a = q.join ? 'data-act="xacall"' : q.act || (q.go && !q.done ? `data-go="${q.go}"` : ''); return `<div class="xb-it">${row(pic(q.icon), q.t, q.s, q.done ? icon('check') : q.join ? '<span class="btn g s">Join</span>' : a ? go_ : '', a, a ? 'button' : 'div')}${q.done || !(q.ask || q.again) ? '' : btn('g s', q.ask ? 'Request a new time' : 'Reschedule', `data-open="${q.ask ? 'bask' : 'bmove'}" data-x="${s}|${q.id}" aria-label="${q.ask ? 'Request a new time for' : 'Reschedule'} ${q.t}"`)}</div>`; };
Object.assign(ACT, { btape: () => ACT.xdremlog(), bpics: () => ACT.xdrempic(), bguide: (t) => { if (X.fail) { failed("Couldn't open that guide. Try again."); return; } ACT.xaguide(1); } });
view('xbguide', 'Guide', `${backBar('', '', 'From your coach')}`, '<article class="xb-pdf"></article><p class="mut mid xb-pn">Page 1 of 4</p>');
const guideOld = (t) => { $('#xbguide .xb-pdf').innerHTML = `<small>Ms Busy Fit</small><h1>${t}</h1><p class="xb-in">Ten minutes before bed</p><p>Breathe out slowly in every stretch. It should feel like a gentle pull, never like pain.</p><ol><li><b>Hips</b>One knee on the floor, the other foot in front. Hold for 45 seconds on each side.</li><li><b>Back of the legs</b>Sit with your legs long and lean forward. Hold for one minute.</li><li><b>Chest and shoulders</b>Hands behind your back, chest up. Hold for 45 seconds.</li><li><b>Lower back</b>Sit on your heels and reach your arms forward. Stay for one minute.</li></ol>`; go('xbguide'); }; SHOW.xbguide = away;

/* habits of any day */
const EVERY = () => (X.habs ? X.habs : [{ t: 'Water', goal: '3,000 ml', i: 'drop' }, ...mine().map((i) => HABITS[i])]);
const ticks = (s) => (X.hab[s] ??= EVERY().map((_, i) => i < count(s)));
export const habN = (s) => (X.nohab ? 0 : EVERY().length), habDone = (s) => (X.hab[s] ? X.hab[s].filter(Boolean).length : Math.min(count(s), habN(s)));
export const habitsOf = (s) => { if (!habN(s)) return ''; const on_ = ticks(s); return `<section data-habsec>${head('Habits', `<p class="mut" data-bhab>${habDone(s)} of ${habN(s)} done</p>`)}<div class="panel">${EVERY().map((h, i) => `<button class="row" role="checkbox" aria-checked="${on_[i]}" data-act="bhabit" data-x="${s}|${i}"><span class="ic">${icon(h.i)}</span><span class="tx"><b>${h.t}</b>${h.goal ? `<small>${h.goal}</small>` : ''}</span>${tick(on_[i])}</button>`).join('')}</div></section>`; };
ACT.bhabit = (x, b) => { const [s, i] = x.split('|'), l = ticks(s); l[+i] = !l[+i]; b.setAttribute('aria-checked', l[+i]); $('.ck', b).classList.toggle('on', l[+i]); $('[data-bhab]').textContent = `${habDone(s)} of ${habN(s)} done`; buzz(); dots(s); };
const dots = (s) => { const e = $(`#calendar .grid [data-x="${s}"] .mk.h`), n = habDone(s); if (e) e.className = `mk h ${n === habN(s) ? 'nf' : n ? 'nh' : 'nn'}`; };
// the week: up to three different pictures, how many, and how many are done
export const habLine = (s) => { const k = habN(s); if (!k || s < '2026-10-26') return ''; const n = habDone(s), ic = [...new Set(EVERY().map((h) => h.i))].slice(0, 3); return `<p class="xb-hl" role="img" aria-label="${k} habit${k === 1 ? '' : 's'} scheduled, ${n} complete">${ic.map(icon).join('')}<span>${s > NOW ? '' : `${n} of `}${k} habit${k === 1 ? '' : 's'}</span></p>`; };

/* the whole workout, or what she did */
ACT.bopen = (s) => { const w = on(s); if (!w) return; if (w.wait) { plain('Already saved on this phone. It syncs once you are back online.'); return; } if (w.bare) { plain('No details yet: ask your coach to attach a workout to this day.'); return; } if (w.done) recDay(s); else planDay(s); };
ACT.bsum = (s) => recDay(s); ACT.bplanof = (s) => planDay(s);

app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[role=button]')) { e.preventDefault(); e.target.click(); } });

/* moving something else, and asking for another time */
let Q = null; const box = () => $('[data-bm]', sheet);
export const timeRow = () => `<label class="xb-time"><span>New time</span><input type="time" value="${X.time}" data-btime aria-label="New time"></label>`;
export const two = (t, a) => `<div class="acts xb-two">${btn('g', 'Cancel', 'data-act="shut"')}${btn('w', t, a)}</div>`;
app.addEventListener('input', (e) => { if (e.target.matches('[data-btime]')) X.time = e.target.value || X.time; if (e.target.matches('[data-bwhy]') && Q) Q.why = e.target.value; });
const days = () => small(Q.at, 'bday', (s) => ({ off: s < NOW, c: s === Q.to ? 'sel mw' : s === Q.s ? 'src mw' : 'mw' }), { turn: 'bturn' });
const form = () => { const a = Q.q.ask, busy = Q.busy; ask(`<h2>${a ? 'Request reschedule' : 'Reschedule'}</h2><p class="mut">${Q.q.t}, <span class="xb-nb">now on ${sday(Q.s)}</span>${Q.q.time ? ` <span class="xb-nb">at ${t12(Q.q.time)}</span>` : ''}</p>${a ? '<p class="xb-help">Appointments are managed by your coach. Pick a new time you\'d prefer and send the request. They\'ll confirm or follow up.</p>' : ''}<h3>New date</h3><div data-bm>${days()}</div>${timeRow()}${a ? `<label class="efl"><span>Reason (optional)</span><textarea class="area xb-why" rows="3" data-bwhy placeholder="For example: work meeting moved, can we do later?">${safe(Q.why)}</textarea></label>` : ''}${Q.err ? `<p class="say2 bad xb-err" role="alert">${Q.err}</p>` : ''}${two(busy ? 'Saving…' : a ? 'Send request' : 'Reschedule', `data-act="bsend"${busy ? ' disabled' : ''}`)}`); if (busy) $('.xb-two .g', sheet).disabled = true; };
const openQ = (x, o = {}) => { const [s, id] = x.split('|'), q = items(s).find((i) => i.id === id); if (!q) return; X.time = q.time || '07:00'; Q = { s, q, at: s, to: s, why: '', err: '', busy: false, ...o }; form(); };
OPEN.bask = openQ; OPEN.bmove = openQ;
Object.assign(ACT, {
  bday: (s) => { Q.to = s; box().innerHTML = days(); buzz(); }, bturn: (x) => { Q.at = turned(Q.at, x); box().innerHTML = days(); },
  bsend: () => { const y = sheet.scrollTop; Object.assign(Q, { busy: true, err: '' }); form(); sheet.scrollTop = y; later(() => { Q.busy = false; if (X.fail) { Q.err = Q.q.ask ? "We couldn't find a chat thread with your coach yet. Try sending them a message first." : "The activity couldn't be updated. It may have been removed."; form(); $('.xb-err', sheet).scrollIntoView({ block: 'nearest' }); return; } sent(); }, 700); },
});
const sent = () => { const { q, s, to, why } = Q; shut(); if (q.ask) { CHAT.push(['m', `🔁 Reschedule request: ${q.t}\nFrom: ${sday(s)}, ${t12(q.time)}\nTo: ${sday(to)}, ${t12(X.time)}${why.trim() ? `\nReason: ${why.trim()}` : ''}`, '9:41 AM', { lines: true }]); toast('Reschedule request sent to your coach'); return; } X.gone.add(`${s}|${q.id}`); if (to !== s) (X.plus[to] ??= []).push({ ...q }); else X.gone.delete(`${s}|${q.id}`); calTo(to); month(); toast(`Moved to ${sday(to)}`); };
// a workout that could not be moved goes back to its old day
export const cantMove = (a, b) => later(() => { moveTo(b, a); calTo(a); month(); failed(`Couldn't reschedule. ${OFF}`); }, 900);

/* the small picture of an exercise. With a video it has a play button */
const LOOKS = { bar: '<img src="img/w45.webp" alt="">', db: '<img src="img/db.webp" alt="">', stack: '<img src="img/slablit.webp" alt=""><img src="img/slablit.webp" alt=""><img src="img/slabdim.webp" alt="">', body: '<img src="img/pose-n-side.webp" alt="">' }, FRONT = '<img src="img/pose-n-front.webp" alt="">';
export const still = (k) => `<span class="xb-th xb-k${k}" aria-hidden="true">${k === 'yoga' ? FRONT : LOOKS[k] || (k === 'bike' ? BIKE : icon(k === 'walk' ? 'shoe' : 'barbell'))}</span>`;
export const shot = (e) => (LOOKS[e.kind] ? `<button class="xb-th xb-k${e.kind}" data-act="bvideo" data-x="${e.name}|${e.kind}|${e.tube ? 'tube' : ''}" aria-label="Play the video for ${e.name}">${LOOKS[e.kind]}<i>${icon('play')}</i></button>` : still(e.kind));
const secs = (s) => (s < 60 ? `${s} seconds` : s % 60 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${s / 60} min`);
const aim = (e) => { const what = e.time ? secs(e.time) : e.reps, n = e.sets ? `${e.sets} ${e.sets === 1 ? 'set' : 'sets'}${what ? ` of ${what}` : ''}` : what; return [n, e.note2, e.w ? `${heft(e.w, e.kind)} ${S.unit}${e.kind === 'db' && !e.one ? ' each' : ''}` : '', e.rest ? `<span class="xb-nb">rest ${clock(e.rest)}</span>` : ''].filter(Boolean).join(', ') || 'No target set'; };
// the list: headings, exercises that belong together, planned rests and drop sets
export const rowsOf = (l) => { let n = 0; return l.map((e) => (e.part ? `<li class="xb-part" data-part="${e.part}"><h2>${e.part}</h2></li>` : e.group ? `<li class="xb-group" data-part="${e.group}">${LOOP}<b>${e.group}</b></li>` : e.pause ? `<li class="xb-rest" data-part="rest${e.pause}">${icon('clock')}<span>Rest ${e.pause % 60 ? `${e.pause}s` : secs(e.pause)}</span></li>` : `<li class="xb-ex${e.with ? ' xb-with' : ''}"><b class="n">${n += 1}</b>${shot(e)}<span class="tx"><b>${e.name}</b><small>${aim(e)}</small>${e.note ? `<span class="xb-note">${e.note}</span>` : ''}${e.drops ? `<small class="xb-drop">+ ${e.drops} drop set${e.drops === 1 ? '' : 's'}</small>` : ''}</span></li>`)).join(''); };
const GEAR = { bar: 'Barbell', db: 'Dumbbells', stack: 'Cable machine', body: 'No equipment', bike: 'Stationary bike', walk: 'Treadmill' };
const SYNC = `<p class="xb-sync" role="status">${CLOUD}Saved on this phone, syncing...</p>`, STAFF = '<p class="xb-sync mut">Viewing as staff. Only the client can start this session.</p>';
function planPage({ name, sub, list, memo = '', foot }) {
  const v = views.plan, real = list.filter((e) => e.name), first = real[0]?.kind; $('h1', v).textContent = name; $('.sub', v).textContent = sub; $('.cover', v).innerHTML = FILM[first] || `<span class="xb-big">${first ? (first === 'bike' ? BIKE : icon('shoe')) : icon('barbell')}</span>`;
  $('.gear', v).innerHTML = [...new Set(real.map((e) => e.gear || GEAR[e.kind]))].filter(Boolean).map((g) => `<span>${g}</span>`).join('');
  $('.memo', v).innerHTML = memo ? `<div class="note still">${face('Taylor')}<span class="tx"><b>From Taylor, your coach</b><span>${memo}</span></span></div>` : ''; $('.exs', v).innerHTML = real.length ? rowsOf(list) : '<li class="xb-none"><div class="panel"><p class="mut">No exercises yet. Your coach will fill these in.</p></div></li>'; $('.foot .acts', v).innerHTML = foot; go('plan');
}
const WALK = [{ name: 'Incline Walk', kind: 'walk', time: 1800, note: '10% incline, at a pace where you can still talk.' }];
const planDay = (s) => { const w = on(s), i = WEEK.findIndex((d) => `2026-12-${d.date}` === s); if (i >= 0 && WEEK[i].list) { ACT.plan(`${i}`); return; } const l = w.list ? LISTS[w.list] : WALK; planPage({ name: w.name, sub: `${s === NOW ? 'Today' : sday(s)}, ${l.length} exercise${l.length === 1 ? '' : 's'}, about ${w.min} min`, list: l, foot: w.done ? btn('w', 'See summary', `data-act="bsum" data-x="${s}"`) : btn('g', 'Reschedule', `data-open="shift" data-x="${s}"`) }); };
const MIX = [{ part: 'Warm up' }, { name: 'Stationary Bike', kind: 'bike', time: 300, note: 'Easy pace, just to get warm.' }, { name: 'Hip Opener', kind: 'body', sets: 2, time: 45, note2: 'each side' }, { part: 'Main workout' }, { name: 'Goblet Squat', kind: 'db', gear: 'Dumbbells', one: true, sets: 4, reps: '10', w: 35, note: 'Elbows inside the knees at the bottom.', drops: 2, tube: true }, { pause: 90 }, { group: 'Superset of 3 sets' }, { name: 'Lat Pulldown', kind: 'stack', sets: 3, reps: '12', w: 80, with: true }, { name: 'Push-up', kind: 'body', sets: 3, reps: '10', with: true, drops: 1 }, { pause: 120 }, { group: 'Circuit of 3 rounds' }, { name: 'Kettlebell Swing', kind: 'db', gear: 'Kettlebell', one: true, sets: 3, reps: '15', w: 35, with: true }, { name: 'Mountain Climber', kind: 'body', sets: 3, time: 30, with: true }, { name: 'Plank', kind: 'body', sets: 3, time: 40, with: true }, { part: 'Cool down' }, { name: "Child's Pose", kind: 'body', time: 60 }, { name: 'Seated Stretch', kind: 'body' }];
const mix = (foot = btn('w', 'Start workout', 'data-act="start"')) => planPage({ name: 'Full Body Mix', sub: 'Today, 10 exercises, about 45 min', list: MIX, memo: 'Warm up first, even when you are short on time.', foot });
// loading, failed and not found: the same room with only a way back
const shell = view('xbshell', 'Workout', backBar('', '', '<span data-over></span>'), '<div class="xb-shell"></div>'); SHOW.xbshell = away; SHOW.xbrec = away;
const room = (over, html) => { $('[data-over]', shell).textContent = over; $('.xb-shell', shell).innerHTML = html; go('xbshell'); }, wheel = (t) => `<p class="wheel0" role="status"><i class="spn"></i><span class="sr">${t}</span></p>`, lost = (t, s) => `<h1>${t}</h1>${s ? `<p class="mut">${s}</p>` : ''}${btn('g', 'Back', 'data-act="back"')}`;
ACT.bplan = () => { $('.xb-shell', shell).innerHTML = wheel('Loading the workout'); later(() => { S.trail.pop(); ACT.plan('3'); S.trail.pop(); S.trail.push('calendar'); }, 800); };

/* the session record */
const rec = view('xbrec', 'Session record', `${backBar('', '', 'Session record')}<div class="say"><h1></h1><p class="sub"></p></div>`, '<dl class="trip"></dl><div data-pb></div><div class="xb-list"></div><div data-notes></div>');
const HOW = { easy: 'Too easy', right: 'Just right', hard: 'Too hard' }, W = (r, w, o = {}) => ({ r, w, ...o }), T = (time, o = {}) => ({ time, ...o });
const DID = {
  '2026-12-14': { min: 47, l: [{ name: 'Dumbbell Bench Press', kind: 'db', how: 'right', sets: [W(10, 25), W(10, 30), W(9, 30), W(8, 35, { note: 'Felt strong today' })] }, { name: 'Lat Pulldown', kind: 'stack', how: 'right', sets: [W(12, 80), W(11, 80), W(10, 80)] }, { name: 'Seated Cable Row', kind: 'stack', how: 'easy', tip: 'Add weight (~5%)', sets: [W(12, 70), W(12, 70), W(12, 70)] }, { name: 'Shoulder Press', kind: 'db', how: 'hard', tip: 'Rest longer (+30–60s)', sets: [W(10, 20), W(9, 20), W(8, 20, { note: 'Left shoulder a bit tight' })] }, { name: 'Bicep Curl', kind: 'db', how: 'right', sets: [W(12, 15), W(12, 15), W(12, 15)] }, { name: 'Tricep Pushdown', kind: 'stack', how: 'right', sets: [W(12, 40), W(12, 40), W(12, 40)] }] },
  '2026-12-11': { min: 43, notes: 'Gym was full, so I took the leg press. Energy was good until the last exercise.', l: [{ name: 'Leg Press', was: 'Trap Bar Deadlift', kind: 'stack', how: 'right', sets: [W(8, 180), W(8, 200), W(6, 220), W(6, 220)] }, { name: 'Goblet Squat', kind: 'db1', how: 'hard', tip: 'Drop 1 set', sets: [W(12, 35), W(10, 35), W(10, 35), W(8, 25, { drop: 1 }), W(10, 15, { drop: 2 })] }, { name: 'Kettlebell Swing', skip: true, how: 'hard' }, { name: 'Push-up', kind: 'body', how: 'easy', tip: 'Add reps next time', sets: [{ r: 12 }, { r: 12 }, { r: 10 }] }, { name: 'Side Plank', was: 'Plank Row', kind: 'body', sets: [T(45), T(45), T(40, { note: 'Shorter on the left side' })] }] },
};
const swingW = { 'Trap Bar Deadlift': 135, 'Goblet Squat': 35, 'Kettlebell Swing': 35, 'Plank Row': 20 };
// a day without its own entry: the plan of that day, done as it was planned
const ONE = new Set(['Goblet Squat', 'Kettlebell Swing']), usual = (w) => ({ min: w.min + 2, l: !w.list ? [{ name: w.name, kind: 'walk', sets: [T((w.min + 1) * 60)] }] : LISTS[w.list].map((e) => ({ name: e.name, kind: ONE.has(e.name) ? 'db1' : e.kind, how: e.how || 'right', sets: Array.from({ length: e.sets }, (_, i) => W(Array.isArray(e.r) ? e.r[i] : e.r || parseInt(e.reps, 10), e.w ?? swingW[e.name])) })) });
const real = (s) => { const d = WEEK.find((x) => `2026-12-${x.date}` === s); if (!d?.sum?.log) return null; return { min: d.sum.min, vol: d.sum.vol, unit: d.sum.unit, pb: d.sum.pb, notes: d.sum.notes, l: LOWER.map((e, i) => { const g = d.sum.log[i], q = g.sets.filter((x) => x.done); return { name: e.name, was: g.from, kind: e.kind, how: g.feel, note: g.note, skip: !q.length, sets: q.map((x) => ({ ...(e.kind === 'time' || e.sec || e.time ? { time: x.r } : { r: x.r }), w: x.w, note: x.note, drop: x.drop })) }; }) }; };
const inUnit = (w, un) => +(un === S.unit ? w : S.unit === 'kg' ? w * 0.45359 : w / 0.45359).toFixed(1);
function record(name, when, m) {
  const un = m.unit || 'lb', sets = m.l.flatMap((e) => (e.sets || []).map((s) => ({ ...s, k: e.kind }))), vol = m.vol ?? sets.reduce((a, s) => a + (s.w && s.r ? s.w * s.r * (s.k === 'db' ? 2 : 1) : 0), 0), fig = (n, t) => `<div><dt>${t}</dt><dd>${n}</dd></div>`, val = (s) => `${s.time ? (s.time < 60 ? `${s.time} s` : secs(s.time)) : s.r ?? '–'}${s.w ? ` × ${inUnit(s.w, un)} ${S.unit}` : ''}`;
  $('h1', rec).textContent = name; $('.sub', rec).textContent = when; $('.trip', rec).innerHTML = `${fig(m.min || '–', m.min === 1 ? 'Minute' : 'Minutes')}${fig(sets.length, sets.length === 1 ? 'Set' : 'Sets')}${fig(vol ? fmt(inUnit(vol, un)) : '–', S.unit === 'kg' ? 'Kilos lifted' : 'Pounds lifted')}`;
  $('[data-pb]', rec).innerHTML = m.pb?.length ? `<p class="pb"><img src="img/bd-1.webp" alt=""><span><b>${m.pb.length} new personal best${m.pb.length > 1 ? 's' : ''}</b>${m.pb.slice(0, 2).join('<br>')}${m.pb.length > 2 ? `<br>and ${m.pb.length - 2} more` : ''}</span></p>` : '';
  $('.xb-list', rec).innerHTML = m.l.length ? m.l.map((e, i) => { let n = 0; return `<section class="panel xb-did${e.skip ? ' xb-skip' : ''}"><div class="xb-dh"><b class="n">${i + 1}</b><span class="tx"><b>${e.name}</b>${e.was ? `<small>Subbed for ${e.was}</small>` : ''}${e.skip ? `<small>Skipped</small>${e.how ? `<small>Marked ${HOW[e.how].toLowerCase()}</small>` : ''}` : `${e.how ? `<small class="xb-${e.how}">${HOW[e.how]}</small>` : ''}${e.tip ? `<small>Suggested: ${e.tip}</small>` : ''}`}</span></div>${(e.sets || []).map((s, j) => { const up = !s.drop && s.w && e.sets[j - 1]?.w && s.w > e.sets[j - 1].w; if (!s.drop) n += 1; return `<div class="xb-set"><p><span>${s.drop ? `Drop ${s.drop}` : `Set ${n}`}</span><b class="${up ? 'up' : ''}"${up ? ` aria-label="${val(s)}, heavier than the set before"` : ''}>${val(s)}${up ? ' ↑' : ''}</b></p>${s.note ? `<small>${safe(s.note)}</small>` : ''}</div>`; }).join('')}${e.note ? `<p class="xb-en">${safe(e.note)}</p>` : ''}</section>`; }).join('') : '<div class="panel xb-nil"><p class="mut">No exercises were logged for this workout.</p></div>';
  $('[data-notes]', rec).innerHTML = m.notes ? `<section class="xb-sn">${head('Session notes')}<div class="panel"><p>${safe(m.notes)}</p></div></section>` : ''; go('xbrec');
}
export const recDay = (s) => { const w = on(s), d = dat(s); record(w.name, `${WD[d.getDay()]}, ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}`, real(s) || (w.i === dayOf(s) && DID[s]) || usual(w)); }, dayOf = (s) => (dat(s).getDay() + 6) % 7;

/* the exercise video, over the whole screen */
const film2 = document.createElement('div'); film2.className = 'xb-video'; film2.hidden = true; film2.setAttribute('role', 'dialog'); film2.setAttribute('aria-modal', 'true'); app.append(film2);
let from = null; const kin = () => [...app.children].filter((e) => e !== film2 && !e.matches('.toast'));
function closeVideo() { if (film2.hidden) return; film2.hidden = true; film2.innerHTML = ''; kin().forEach((e) => { if (e.dataset.xbi) { e.inert = false; delete e.dataset.xbi; } }); if (from?.isConnected) from.focus({ preventScroll: true, focusVisible: false }); from = null; }
const play = (name, kind, how = '') => {
  const scene = `<span class="xb-film xb-k${kind}">${FILM[kind] || LOOKS[kind] || FILM.bar}</span>`, ctl = `<div class="xb-ctl"><button class="ib flat" data-act="bpause" aria-label="Pause">${PAUSE}</button><span>0:12</span><span class="xb-bar"><i></i></span><span>0:38</span></div>`;
  from = document.activeElement; film2.setAttribute('aria-label', `Video: ${name}`); film2.innerHTML = `<div class="xb-vh"><b>${name}</b><button class="ib" data-act="bvclose" aria-label="Close">${icon('x')}</button></div>${how === 'old' ? `<div class="xb-old">${`<span class="xb-post">${scene}</span>`}<h2>Video needs the latest app build</h2><p class="mut">In-app playback turns on after the app is rebuilt with the video module. Tap Close to keep going with your workout.</p>${btn('g', 'Close', 'data-act="bvclose"')}</div>` : how === 'tube' ? `<div class="xb-vb tube"><div class="xb-wide">${scene}${ctl}</div><p class="mut">Plays from YouTube, inside the app</p></div>` : `<div class="xb-vb own">${scene}${ctl}</div>`}`;
  film2.hidden = false; kin().forEach((e) => { if (!e.inert) { e.inert = true; e.dataset.xbi = 1; } }); $('[data-act=bvclose]', film2).focus({ preventScroll: true, focusVisible: false });
};
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
ACT.bvideo = (x, b) => { const [n, k, how] = x.split('|'); play(n || $('h2', sheet)?.textContent || 'Exercise', k, how || (LOWER.find((e) => e.name === n)?.id === 'thrust' ? 'tube' : '')); };
ACT.bvclose = closeVideo; ACT.bpause = (x, b) => { const p = film2.classList.toggle('off'); b.innerHTML = p ? icon('play') : PAUSE; b.setAttribute('aria-label', p ? 'Play' : 'Pause'); };
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(); });

/* every screen, for the list */
const cal = (f, y) => () => { f?.(); tab('calendar'); at('calendar', y || 0); }, dayAt = (s, y = '.pick', f) => () => { f?.(); calTo(s); tab('calendar'); at('calendar', y); }, mode = (m, s = NOW, y, f) => () => { f?.(); calTo(s); CAL.mode = m; tab('calendar'); $$('#calendar .seg button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.x === m)); $('#calendar .seg').style.setProperty('--at', ['day', 'week', 'month'].indexOf(m)); at('calendar', y || 0); };
const many = () => { X.plus[NOW] = MANY(); }, fromCal = (f) => () => { tab('calendar'); f(); }, foot = (y) => { sheet.scrollTop = y; };
const Long = [{ t: 'Daily steps', goal: '7,500 steps/day', i: 'shoe' }, { t: 'Stretch your hips and shoulders for ten minutes before you go to bed', i: 'stretch' }, { t: 'Protein', goal: '30 g at breakfast', i: 'bolt' }, { t: 'In bed before 11 on every day with a workout the next morning', i: 'moon' }];
const asked = (o = {}) => { many(); calTo(NOW); tab('calendar'); openQ(`${NOW}|appt`, { to: '2026-12-22', why: 'I have a work meeting until four.', ...o }); X.time = '16:30'; form(); };
export const MORE = [
  ['More', 'The calendar, day by day', [
    ['b-day', 'Day view', 'One day, with its workout below it.', mode('day'), []],
    ['b-marks', 'What every mark means', 'The normal month stays as it is. One dot inside a day means there is something else that day.', () => { tab('calendar'); OPEN.marks(); }, []],
    ['b-list', 'Everything on one day', 'Check-in, call, appointment, reminders and a guide. A time only stands there when you set one.', dayAt(NOW, '[data-its]', many), []],
    ['b-fold', 'The exercises of a day', 'She can look at them here, or open the whole workout.', () => { dayAt('2026-12-18')(); $('#calendar .fold').open = true; }, []],
    ['b-ready', 'A workout without minutes', 'An add-on she put on a day, next to the workout of that day.', dayAt('2026-12-19', '.pick', () => { CAL.extra['2026-12-19'] = [['Kettlebell Swing', 'Ready when you are']]; }), []],
    ['b-done', 'A workout she finished', '"See summary" opens what she did.', dayAt('2026-12-14'), []],
    ['b-missed', 'A missed workout', '', dayAt('2026-12-05'), []],
    ['b-rest', 'A rest day', '', dayAt('2026-12-23'), []],
    ['b-ate', 'What she ate on a past day', 'The number of meals, each meal with its calories, and the totals. A tap opens that day in Nutrition.', dayAt('2026-12-15', '.pick > .panel:not(.fold)'), []],
    ['b-nofood', 'Her meals could not load', '', dayAt('2026-12-15', '.pick > .panel:not(.fold)', () => { X.food = true; }), []],
    ['b-habit', 'Habits of a day that is over', 'She can still tick what she forgot.', dayAt('2026-12-12', '[data-habsec]'), []],
    ['b-hablong', 'Long habit names', 'The target stands under the name, and a long name goes on to the next line.', dayAt('2026-12-15', '[data-habsec]', () => { X.habs = Long; X.hab['2026-12-15'] = [true, true, false, true]; }), []],
    ['b-nohab', 'A client without habits', 'Then there is no habit part at all.', dayAt('2026-12-20', '.pick', () => { X.nohab = true; }), []],
  ]],
  ['More', 'The calendar, week', [
    ['b-week', 'The week with its habits', 'Under every day: how many habits, and how many are done.', mode('week', NOW, '.seven'), []],
    ['b-weekold', 'Done, skipped and missed', 'Only workouts that are still to come have a handle. The others stay where they are.', mode('week', '2026-12-02', '.seven', () => X.skip.add('2026-12-04')), []],
    ['b-drag', 'Dragging a workout', 'The day under her finger lights up.', () => { mode('week', NOW, '.seven')(); const c = $('#calendar .card[data-s="2026-12-18"]'); at('calendar', '[data-s="2026-12-17"]'); c.classList.add('up'); c.style.transform = 'translate3d(0,150px,0)'; $('#calendar .slotday[data-s="2026-12-20"]').classList.add('aim'); }, []],
    ['b-dragno', 'The move could not be saved', 'The workout goes back to its old day and she sees why.', () => { mode('week', NOW, '.seven')(); failed(`Couldn't reschedule. ${OFF}`); }, []],
    ['b-syncweek', 'A workout that waits to be sent, in the week', 'She finished it without internet.', mode('week', NOW, '[data-s="2026-12-15"]', () => X.wait.add(NOW)), []],
  ]],
  ['More', 'The calendar, when something is different', [
    ['b-sync', 'Finished without internet', 'It cannot be started a second time.', dayAt(NOW, '.pick', () => X.wait.add(NOW)), []],
    ['b-synctap', 'She taps it anyway', '', () => { dayAt(NOW, '.pick', () => X.wait.add(NOW))(); ACT.bopen(NOW); }, []],
    ['b-bare', 'A day without exercises', 'When you planned a day but did not attach a workout.', () => { dayAt('2026-12-22', '.pick', () => X.bare.add('2026-12-22'))(); ACT.bopen('2026-12-22'); }, []],
    ['b-load', 'While the calendar loads', '', cal(() => { X.load = true; }), []],
    ['b-pull', 'Pull down to refresh', '', cal(() => { X.pull = true; }), []],
    ['b-err', 'The calendar could not load', '', cal(() => { X.err = true; }), []],
    ['b-prog', 'The program could not load', 'The days below still work.', cal(() => { X.prog = 'err'; }), []],
    ['b-noprog', 'No active program', '', cal(() => { X.prog = 'none'; }), []],
    ['b-extra', 'Extra days from you', 'They stand behind the week.', cal(() => { X.prog = 'extra'; }), []],
    ['b-flat', 'A program without phases', 'Only the week.', cal(() => { X.prog = 'flat'; }), []],
  ]],
  ['More', 'Moving something, or asking for another time', [
    ['b-moved', 'A workout is moved', '', () => { tab('calendar'); OPEN.shift('2026-12-18'); ACT.mvday('2026-12-19'); ACT.mvgo(); at('calendar', 0); }, []],
    ['b-item', 'Move a reminder', 'Another day and another time.', () => { many(); tab('calendar'); openQ(`${NOW}|tape`, { to: '2026-12-21' }); }, []],
    ['b-saving', 'While it saves', '', () => { many(); tab('calendar'); openQ(`${NOW}|tape`, { to: '2026-12-21', busy: true }); foot(999); }, []],
    ['b-itemerr', 'It could not be moved', '', () => { many(); tab('calendar'); openQ(`${NOW}|tape`, { to: '2026-12-21', err: "The activity couldn't be updated. It may have been removed." }); foot(999); }, []],
    ['b-ask', 'Ask for another appointment', 'She cannot move an appointment herself. You confirm it.', () => asked(), []],
    ['b-why', 'With a reason', 'She can leave it empty.', () => { asked(); foot(999); }, []],
    ['b-nochat', 'No chat with you yet', 'The request goes through the chat, so she has to write to you first.', () => { asked({ err: "We couldn't find a chat thread with your coach yet. Try sending them a message first." }); foot(999); }, []],
    ['b-asked', 'The request is sent', '', () => { asked(); sent(); at('calendar', '[data-its]'); }, []],
    ['b-chat', 'The request in your chat', 'You see the old time, the new time and her reason.', () => { asked(); sent(); ACT.chatwith('Taylor'); }, []],
  ]],
  ['More', 'Reminders and guides', [
    ['b-tape', 'From the measurement reminder', 'A tap on the reminder goes to Progress and opens the form.', () => { tab('calendar'); ACT.btape(); }, []],
    ['b-pose', 'From the photo reminder', 'A tap on the reminder goes to Progress, straight down to the photos.', () => { tab('calendar'); ACT.bpics(); }, []],
    ['b-guide', 'A guide', 'Opened from the day it was planned on. The page itself is your own file.', () => { tab('calendar'); ACT.bguide('Stretching at Home'); }, []],
    ['b-guideno', 'The guide could not open', '', () => { dayAt(NOW, '[data-its]', many)(); X.fail = true; ACT.bguide('Stretching at Home'); }, []],
    ['b-join', 'The call link does not work', '', () => { dayAt(NOW, '[data-its]', many)(); failed("That meeting link isn't a valid web link"); }, []],
  ]],
  ['More', 'The workout page', [
    ['b-plan', 'The exercises', 'A small picture that plays the video, the sets, the weight and your note.', fromCal(() => { ACT.plan('3'); at('plan', '.exs'); }), []],
    ['b-less', 'Your whole instruction', 'After "more". With "less" it gets short again.', fromCal(() => { ACT.plan('3'); $('#plan [data-act=moreless]').click(); at('plan', '.memo'); }), []],
    ['b-cardio', 'A cardio workout', 'Without a photo there is a picture of what it is.', fromCal(() => planDay('2026-12-19')), []],
    ['b-warm', 'Warm up and main workout', 'The headings only appear when you planned a warm up or a cool down.', fromCal(() => { mix(); at('plan', '[data-part="Warm up"]'); }), []],
    ['b-super', 'Supersets, rests and drop sets', 'The pink line holds together what she does in turns.', fromCal(() => { mix(); at('plan', '[data-part="Main workout"]'); }), []],
    ['b-circuit', 'A circuit and the cool down', '', fromCal(() => { mix(); at('plan', '[data-part="rest120"]'); }), []],
    ['b-plansync', 'Already finished without internet', 'Instead of the start button.', fromCal(() => mix(SYNC)), []],
    ['b-staff', 'When a coach looks at it', 'Coaches can look, but not start.', fromCal(() => mix(STAFF)), []],
    ['b-noex', 'No exercises yet', '', fromCal(() => planPage({ name: 'Glutes and Core', sub: 'Tue, Dec 22, 0 exercises', list: [], foot: btn('g', 'Reschedule', 'data-open="shift" data-x="2026-12-22"') })), []],
    ['b-planload', 'While the workout loads', '', fromCal(() => room('Your session', wheel('Loading the workout'))), []],
    ['b-planerr', 'The workout could not load', '', fromCal(() => room('Your session', `<h1>Couldn't load this workout</h1><p class="mut">${OFF}</p>${btn('w', 'Try again', 'data-act="bplan" aria-label="Retry loading this workout"')}${btn('g', 'Back', 'data-act="back"')}`)), []],
    ['b-planno', 'The workout is gone', '', fromCal(() => room('Your session', lost('Workout not found', 'This workout may have been removed by your coach.'))), []],
  ]],
  ['More', 'Add-ons', [
    ['b-adds', 'Add-ons, whole sessions', '', fromCal(() => { OPEN.addons(); $('.modal [data-act=kind][data-x=full]').click(); }), []],
    ['b-addday', 'Pick a day', 'The next 14 days. Today is marked, and a dot means there is a workout already.', fromCal(() => { OPEN.addons(); ACT.when('Kettlebell Swing|3 × 15'); }), []],
    ['b-addbusy', 'While it is added', '', fromCal(() => { OPEN.addons(); ACT.when('Kettlebell Swing|3 × 15'); adding(); }), []],
    ['b-added', 'It is on her calendar', '', fromCal(() => { OPEN.addons(); ACT.when('Kettlebell Swing|3 × 15'); ACT.extra('2026-12-19'); at('calendar', '.pick'); }), []],
    ['b-addno', 'It could not be added', 'The days stay open, so she can try again.', fromCal(() => { X.fail = true; OPEN.addons(); ACT.when('Kettlebell Swing|3 × 15'); addFail(); }), []],
    ['b-addnone', 'No add-ons yet', '', fromCal(() => { X.adds = 'none'; OPEN.addons(); }), []],
    ['b-addload', 'While the add-ons load', '', fromCal(() => { X.adds = 'load'; OPEN.addons(); }), []],
  ]],
  ['More', 'What she did', [
    ['b-rec', 'Session record', 'Minutes, sets and weight, and every set. The arrow means heavier than the set before.', fromCal(() => recDay('2026-12-14')), []],
    ['b-rectip', 'How it felt', 'Her answer, the suggestion she picked, and a note with a set.', fromCal(() => { recDay('2026-12-14'); at('xbrec', '.xb-did:nth-child(3)'); }), []],
    ['b-recswap', 'Swapped, skipped and drop sets', '', fromCal(() => { recDay('2026-12-11'); at('xbrec', '.xb-did:nth-child(1)'); }), []],
    ['b-recnote', 'Timed sets and session notes', '', fromCal(() => { recDay('2026-12-11'); at('xbrec', '.xb-did:nth-child(4)'); }), []],
    ['b-rechalf', 'Not finished yet', '', fromCal(() => record('Lower Body Strength', 'In progress', { min: 0, l: [{ name: 'Back Squat', kind: 'bar', how: 'right', sets: [W(8, 100), W(8, 105)] }, { name: 'Hip Thrust', skip: true }, { name: 'DB Romanian Deadlift', skip: true }, { name: 'Walking Lunge', skip: true }, { name: 'Lying Leg Curl', skip: true }] })), []],
    ['b-recnone', 'Nothing was logged', '', fromCal(() => record('Full Body Power', 'Friday, Dec 4', { min: 2, l: [] })), []],
    ['b-recload', 'While the record loads', '', fromCal(() => room('Session record', wheel('Loading the record'))), []],
    ['b-recno', 'The record is gone', '', fromCal(() => room('Session record', lost('Workout not found'))), []],
  ]],
  ['More', 'The exercise video', [
    ['b-video', 'Your own video', 'Over the whole screen. The picture is a stand-in for your video.', fromCal(() => { ACT.plan('3'); play('Back Squat', 'bar'); }), []],
    ['b-tube', 'A video from YouTube', 'It plays inside the app too.', fromCal(() => { ACT.plan('3'); play('Hip Thrust', 'bar', 'tube'); }), []],
    ['b-videono', 'This version cannot play it', 'She has to update the app first.', fromCal(() => { ACT.plan('3'); play('Back Squat', 'bar', 'old'); }), []],
  ]],
];
/* add-ons: saving and failing */
export const adding = () => { const f = $('.fortnight', sheet); if (!f) return; f.outerHTML = wheel('Adding it to your calendar'); $('[data-act=bnoadd]', sheet).disabled = true; }, addFail = () => { const e = $('[data-aerr]', sheet); e.innerHTML = `<p class="say2 bad xb-err" role="alert">Couldn't schedule. ${OFF}</p>`; e.scrollIntoView({ block: 'nearest' }); };
ACT.bnoadd = () => OPEN.addons();
export const addList = () => (X.adds === 'load' ? wheel('Loading your add-ons') : '<p class="xb-help">No add-ons yet. Your coach can add optional exercises and workouts here that you can slot into your calendar whenever you want.</p>');
