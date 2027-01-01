// The daily check-in and one client's page: every state that had no screen of its own yet.
import { $, $$, calm } from './stage.js';
import { S, app, RESET, go } from './core.js';
import { Z, paint, OPENED, spin } from './kit.js';
import { by, CLIENTS } from './roster.js';
import { openCheck } from './checkin.js';
import { openClient, putFloat, toTab, T } from './client.js';
import { pro } from './profile.js';
import { NOW, plus } from './cal.js';
import { dayOf, span, check } from './days.js';
import { DV } from './dayview.js';
import { said } from './activity.js';

/* the phone's own keyboard: the buttons and boxes stay above it */
const ROWS = { abc: [[...'qwertyuiop'], [...'asdfghjkl'], ['⇧', ...'zxcvbnm', '⌫'], ['123', 'space', 'Done']], num: [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']], dec: [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], [',', '0', '⌫']] };
const keys = (kind, sel) => { const k = document.createElement('div'); k.className = `xh-kb xh-${kind}`; k.setAttribute('aria-hidden', 'true'); k.innerHTML = ROWS[kind].map((r) => `<p>${r.map((t) => `<b class="${t.length > 1 ? 'w' : ''}${t === 'space' ? ' sp' : ''}${t ? '' : ' no'}">${t}</b>`).join('')}</p>`).join(''); app.append(k); app.style.setProperty('--xh-kb', `${k.offsetHeight}px`); app.classList.add('xh-typing'); const e = sel && $(sel, app); if (e) { e.classList.add('xh-focus'); e.scrollIntoView({ block: 'center' }); } };
const noKeys = () => { $$('.xh-kb', app).forEach((e) => e.remove()); app.classList.remove('xh-typing'); app.style.removeProperty('--xh-kb'); $$('.xh-focus', app).forEach((e) => e.classList.remove('xh-focus')); };
app.addEventListener('click', noKeys); RESET.push(noKeys);

/* Daily view: pull the page down and it is read again */
const pulled = (h = 54) => { const w = $('#client .wb'); if (!w) return; let e = $('.xh-pull', w); if (!e) { e = document.createElement('p'); e.className = 'xh-pull'; e.innerHTML = spin('big'); $('i', e).setAttribute('aria-label', 'Refreshing'); w.prepend(e); } e.style.height = `${h}px`; }, unpull = () => $$('.xh-pull', app).forEach((e) => e.remove());
RESET.push(unpull);
{ let p = null; const at = (e) => e.touches?.[0].clientY ?? e.clientY;
  const down = (e) => { p = S.view === 'client' && T.tab === 'daily' && !Z.daily && !app.classList.contains('ask') && $('#client').scrollTop < 1 && e.target.closest?.('#client') && !e.target.closest('.types') ? { y: at(e), n: 0 } : null; };
  const drag = (e) => { if (!p) return; const d = (at(e) - p.y) / S.z; if (d < 14 && !p.n) { if (d < -4) p = null; return; } p.n = Math.max(0, Math.min(72, d * 0.5)); pulled(p.n); };
  const up = () => { const n = p?.n; p = null; if (!n) return; const no = (e) => { e.stopPropagation(); e.preventDefault(); }; app.addEventListener('click', no, { capture: true, once: true }); setTimeout(() => app.removeEventListener('click', no, true), 60); if (n < 40) { unpull(); return; } pulled(); setTimeout(() => { unpull(); if (S.view === 'client') paint(); }, calm.matches ? 60 : 900); };
  addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', drag, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up); addEventListener('mousedown', down); addEventListener('mousemove', drag); addEventListener('mouseup', up); }

export const more = ({ spot, tap, type, hold, see }) => {
  const root = () => (app.classList.contains('ask') ? $('.modal') : $('.view.on')), last = (sel = '.modal .btn') => $$(sel, app).at(-1).click();
  // the words a screen is about stand in the picture, not above or below it
  const bring = (w) => {
    if (!w || $('.toast.on', app)?.textContent.includes(w) || $('.full2', app)) return; const r0 = root(), e = typeof w === 'string' ? $$('*', r0).filter((x) => x.textContent.includes(w) && x.getClientRects().length).at(-1) : w(r0); if (!e) return;
    let s = e.parentElement; while (s && s !== app && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (!s || s === app) return;
    const r = e.getBoundingClientRect(), q = s.getBoundingClientRect(), y = r.top + Math.min(r.height, 200) / 2; if (y < q.top + 150 || y > q.top + q.height * 0.6) s.scrollTop += y - q.top - q.height * 0.42;
  };
  let turn = 0;
  const row = (id, name, text, state, run, words = '') => [id, name, text, () => { Object.assign(Z, state); run(); const me = ++turn; [160, 420].forEach((t) => setTimeout(() => { if (me === turn) bring(words); }, t)); }, []];
  const c = (n, tab, ...l) => () => { openClient(n, tab); tap(...l); }, k = (n, tab = 'food', d = NOW) => () => openCheck(n, d, 'all', tab);
  const WHO = ['Maya', 'Priya', 'Grace', 'Dana', 'Chloe', 'Hana', 'Nora'], day = (ok, who = WHO) => { for (let i = 1; i < 60; i++) for (const n of who) { const d = plus(NOW, -i), x = dayOf(by(n).n, d); if (ok(x)) return [n, d]; } throw new Error('No such day'); };
  const kd = (ok, tab = 'food', who) => () => { const [n, d] = day(ok, who); openCheck(n, d, 'all', tab); };
  const dv = (ok, part = 'today', who) => () => { const [n, d] = day(ok, who); openClient(n, 'daily'); Object.assign(DV, { d, a: d, b: d, part }); paint(); };
  const on = (n, d, part) => () => { openClient(n, 'daily'); Object.assign(DV, { d, a: d, b: d, part }); paint(); };
  const fresh = (n, days, seen) => { span(30).forEach((d, i) => check(n, d, seen(29 - i))); openClient(n, 'daily'); tap(days); };
  const habit = (...l) => () => { openClient('Maya'); tap('Habits', 'Assign habit', ...l); };
  const pal = (n, sex) => { CLIENTS.push({ ...by('Chloe'), n, sex, cy: undefined, tz: 'Toronto', mail: `${n.split(' ')[0].toLowerCase()}@postbox.ca` }); openClient(n, 'progress'); tap('Log a measurement'); };
  const tabb = (v) => $('.tabb', v), part = (v) => $('.dpart', v), head = (t) => (v) => $$('h2,h3', v).find((h) => h.textContent.trim().startsWith(t));
  const put = (v, off = 90) => setTimeout(() => { const e = v(root()), s = $('.view.on'); if (e) s.scrollTop += e.getBoundingClientRect().top - s.getBoundingClientRect().top - off * 1; }, 120);
  const at = (run, v, off) => () => { run(); put(v, off); };
  const badges = (t) => () => { openCheck('Hana', NOW, 'all', 'wins'); put((v) => $$('.tabb .row', v).find((r) => $('b', r).textContent === t), 90); };
  return [
    ['More', 'One client, one day', [
      row('h-ago', 'A few days back', 'The bar says how long ago, with a way back to today', {}, k('Maya', 'food', '2026-12-14')),
      row('h-mark', 'Checked in, and on to the next', 'The next client opens by itself', {}, () => { openCheck('Maya'); tap('Mark checked in'); }),
      row('h-said', 'After a message', 'Leila is gone from the list of clients you have not written to', {}, () => { said('Leila Farouk'); go('activity'); tap('No message from you'); }),
      row('h-tp-open', 'Meals that were not ticked', '', {}, kd((x) => x.eaten === 2 && !x.extra && x.wo.st === 'done')),
      row('h-tp-extra', 'A meal eaten again', 'It counts, and both places say so', {}, kd((x) => x.extra)),
      row('h-tp-swap', 'A swapped meal', '', {}, kd((x) => x.eaten === 4 && x.meals.some((m) => m.was))),
      row('h-tp-best', 'A new best and her note', '', {}, kd((x) => x.wo.best && x.wo.note, 'workout')),
      row('h-tp-miss', 'A workout that was missed', '', {}, kd((x) => x.wo.st === 'missed', 'workout')),
      row('h-tp-tone', 'Good, so-so and bad', 'The three colors of the dots', {}, kd((x) => { const s = [x.nut, x.stK, x.wo.st === 'done' ? 'g' : x.wo.st === 'missed' ? 'r' : '']; return ['g', 'a', 'r'].every((t) => s.includes(t)); })),
      row('h-tp-phone', 'No phone data', '', {}, k('Grace')),
      row('h-jump', 'A tap on a circle', 'Opens that day and that part: here Steps, two days back', {}, () => { openCheck('Maya'); $$('.weekc .wd', app).find((b) => b.getAttribute('aria-label') === 'Steps, Tue, Dec 15').click(); }),
      row('h-hit', 'Food on target', '', {}, at(kd((x) => x.nut === 'g'), tabb)),
      row('h-close', 'Food nearly on target', '', {}, at(kd((x) => x.nut === 'a'), tabb)),
      row('h-missed', 'Food off target', '', {}, at(kd((x) => x.nut === 'r' && x.eaten < 4 && x.eaten), tabb)),
      row('h-again', 'Food with a meal from another day', '', {}, at(kd((x) => x.extra), tabb)),
      row('h-nowater', 'No water habit', '', {}, at(k('Imani'), tabb), 'No water habit'),
      row('h-nosup', 'No supplements', '', {}, at(k('Leila'), tabb), 'None set'),
    ]],
    ['More', 'One client, one day: what she ate', [
      row('h-eat-again', 'Eaten again, from another plan day', '', {}, () => { kd((x) => x.extra)(); tap('Macros'); }, 'eaten again'),
      row('h-eat-photo', 'A meal photo, big', '', {}, () => { openCheck('Priya', '2026-12-16'); tap('Macros', 'Show a bigger photo'); }),
      row('h-eat-table', 'Goal, eaten, remaining', 'Too much says over', {}, () => { kd((x) => x.got.kcal > 2000)(); tap('Macros'); }, 'Calories and macros'),
      row('h-eat-more', 'The other nutrients', 'With the warning when a recipe has no amounts', {}, () => { openCheck('Priya', '2026-12-16'); tap('Macros'); setTimeout(() => { $('.modal .micro').closest('.body').scrollTop = 1e5; }, 200); }),
      row('h-eat-none', 'No meals ticked', '', {}, () => { openCheck('Sofia', '2026-12-16'); tap('Macros'); }),
      row('h-eat-err', 'The meals do not load', '', { mealwin: 'err' }, () => { openCheck('Priya', '2026-12-16'); tap('Macros'); }),
    ]],
    ['More', 'One client, one day: workout and steps', [
      row('h-wo-plan', 'Planned, not done yet', '', {}, at(k('Maya', 'workout'), tabb)),
      row('h-wo-not', 'Planned and not done', '', {}, at(kd((x) => x.wo.st === 'missed', 'workout'), tabb)),
      row('h-wo-done', 'Done, without a new best', '', {}, at(kd((x) => x.wo.st === 'done' && !x.wo.best && x.wo.list === 'full', 'workout'), tabb)),
      row('h-wo-note', 'Her note on the workout', '', {}, at(kd((x) => x.wo.note && x.wo.best, 'workout'), tabb)),
      row('h-wo-far', 'Sets in seconds and in meters', '', {}, kd((x) => x.wo.st === 'done' && x.wo.list === 'full', 'workout'), 'Farmer Carry'),
      row('h-7-list', 'Each workout next to the time before', 'Tap one to see that day', {}, at(k('Priya', 'workout', '2026-12-17'), head('Last 7 days'))),
      row('h-7-none', 'No workouts in 7 days', '', {}, at(kd((x) => x.planned && span(7, x.d).every((d) => dayOf(x.c.n, d).wo.st !== 'done'), 'workout', ['Chloe', 'Sofia', 'Imani']), tabb), 'No workouts logged'),
      row('h-7-err', 'The last 7 days do not load', '', { last7: 'err' }, at(k('Maya', 'workout'), tabb), "Couldn't load the last 7 days"),
      row('h-steps-off', 'No phone or watch connected', '', {}, at(k('Grace', 'steps'), tabb)),
    ]],
    ['More', 'One client, one day: progress and badges', [
      row('h-pg-weeks', 'Workouts and weight lifted, 8 weeks', '', {}, at(k('Maya', 'progress'), head('Workouts per week'))),
      row('h-pg-food', 'Food and steps, 8 weeks', '', {}, at(k('Maya', 'progress'), head('Days on target'))),
      row('h-pg-none', 'No steps, no steps card', 'The list ends with the food', {}, at(k('Grace', 'progress'), head('Days on target'))),
      row('h-win-none', 'No new badges this week', '', {}, at(k('Sofia', 'wins'), tabb)),
      row('h-win-old', 'Earned before', 'With the day of each', {}, at(k('Maya', 'wins'), head('Earned before'))),
      row('h-bd-all', 'A client who has all 33', 'The color is the level, the small picture the kind', { allwins: true }, badges('Relentless')),
      row('h-bd-habit', 'All badges for habits', '', { allwins: true }, badges('Habit Legend')),
      row('h-bd-food', 'All badges for meals and days in a row', '', { allwins: true }, badges('Nutrition Pro')),
      row('h-bd-week', 'All badges for weeks, posts and challenges', '', { allwins: true }, badges('Quarter Crusher')),
      row('h-bd-kg', 'All badges for weight lifted', 'From a monkey to a blue whale', { allwins: true }, badges('Whale Lifter')),
    ]],
    ['More', 'One client, one day: writing', [
      row('h-kb-check', 'Writing with the keyboard open', 'Cancel and Send stay above it', {}, () => { openCheck('Maya'); tap('Message'); type('', 'Great start today!'); keys('abc', '#checkin textarea'); }),
      row('h-voice-no', 'A voice note is not sent', '', { voice: true }, () => { openCheck('Maya'); tap('Record a voice note', 'Send voice note'); }),
    ]],
    ['More', "A client's page: top and chat button", [
      row('h-tabs', 'The last tab', 'The row moves by itself to the open one', {}, c('Maya', 'notes')),
      row('h-fl-left', 'The chat button, moved to the left', 'Drag it anywhere, it goes to the nearest side', {}, () => { openClient('Maya', 'training'); putFloat({ free: true, x: 0, y: 0.42 }); }),
      row('h-fl-stay', 'It stays there', 'Also with another client and on another tab', {}, () => { openClient('Maya', 'training'); putFloat({ free: true, x: 0, y: 0.42 }); openClient('Priya', 'progress'); }),
      row('h-fl-right', 'On the right', '', {}, () => { openClient('Maya', 'progress'); putFloat({ free: true, x: 1, y: 0.6 }); }),
      row('h-fl-other', "Another coach's client", 'You can open and manage her, but voice notes come from her own coach', {}, c('Sofia', 'profile')),
      row('h-fl-mic', 'No microphone access', '', { mic: true }, () => { openClient('Maya'); $('.fm').click(); }),
    ]],
    ['More', "A client's page: who and where", [
      row('h-co-none', 'Without a coach', '', {}, () => { by('Chloe').coach = ''; openClient('Chloe'); }),
      row('h-co-sure', 'Before the coach changes', '', {}, c('Maya', 'profile', 'Change coach', 'Jordan Blake')),
      row('h-co-moved', 'The coach is changed', 'An owner can move the client of any coach', {}, () => { openClient('Sofia'); tap('Change coach', 'Taylor Reid'); last(); }),
      row('h-st-churn', 'Status churned', 'It can be there, but not be picked', {}, c('Ellen', 'profile')),
      row('h-st-ended', 'Status ended', '', {}, c('Aisha', 'profile')),
    ]],
    ['More', "A client's page: numbers and activity", [
      row('h-cm-week', 'An earlier week', 'One tap goes back to this week', {}, c('Maya', 'profile', 'Previous weeks'), 'This week'),
      row('h-cm-month', 'An earlier month', '', {}, c('Maya', 'profile', 'Month', 'Previous weeks'), 'This month'),
      row('h-cm-low', 'Good and low percentages', 'In the time of the client', {}, c('Chloe', 'profile'), 'Nutrition'),
      row('h-cm-noplan', 'Without a meal plan', 'Nothing planned stays empty', {}, c('Leila', 'profile'), 'Nutrition'),
      row('h-ai-none', 'No summary yet', '', {}, c('Priya', 'profile', 'AI summary'), 'Generate'),
      row('h-ai-busy', 'A summary is being written', '', { hold: true }, c('Maya', 'profile', 'AI summary', 'Regenerate'), 'Generating'),
      row('h-re-none', 'No activity', '', {}, c('Sofia', 'profile', 'Recent activity'), 'No activity in the last 7 days'),
      row('h-re-all', 'All recent activity', '', {}, c('Maya', 'profile', 'Recent activity', 'Show all'), 'Sent Weekly check-in'),
      row('h-pn-both', 'Pain, two places', 'With an exercise that helps, or without', {}, c('Grace', 'profile', 'Pain & mobility'), 'No matching mobility'),
      row('h-we-fitbit', 'From Fitbit', '', {}, c('Priya', 'profile', 'Wearables'), 'Fitbit'),
      row('h-we-oura', 'From Oura', '', {}, c('Hana', 'profile', 'Wearables'), 'Oura'),
    ]],
    ['More', "A client's page: the program", [
      row('h-pr-end', 'The program is over', '', {}, () => { openClient('Maya'); pro(by('Maya')).prog.week = 13; pro(by('Maya')).prog.ph = 3; paint(); }, 'Completed'),
      row('h-pr-none', 'No program, still something to clear', '', {}, c('Leila', 'profile'), 'Clear all workouts'),
      row('h-ph-auto', 'Phases that move by date', 'Only Extend, no Advance', {}, c('Dana', 'profile'), 'Phases advance automatically'),
      row('h-ph-last', 'The last phase', 'Only Extend, no Advance', {}, () => { openClient('Maya'); pro(by('Maya')).prog.ph = 3; paint(); }, 'Client is on the final phase'),
      row('h-ph-busy', 'The phase is being changed', '', { hold: true }, () => { openClient('Maya'); tap('Advance phase'); last(); }, (v) => $('.phc', v)),
      row('h-ph-7', 'Seven days longer', '', {}, () => { openClient('Maya'); pro(by('Maya')).prog.extra = 7; paint(); }, '+7 extra days'),
      row('h-ph-14', 'Extended twice', 'The days are added up', {}, () => { openClient('Maya'); pro(by('Maya')).prog.extra = 14; paint(); }, '+14 extra days'),
      row('h-ph-ext', 'A phase is being extended', '', { hold: true }, () => { openClient('Maya'); tap('Extend phase'); last(); }),
      row('h-kb-ext', 'Extra days with the keyboard open', '', {}, () => { openClient('Maya'); tap('Extend phase'); keys('num', '.modal input'); }),
    ]],
    ['More', "A client's page: tags, avoid, friends", [
      row('h-tg-old', 'An old tag', 'It can only be taken off', {}, c('Sofia', 'profile', 'Tags'), 'Old tag'),
      row('h-av-none', 'Nothing to avoid', '', {}, c('Priya', 'profile', 'Avoid these'), 'No avoidances yet'),
      row('h-av-add', 'A word is added', 'With Done on the keyboard or with Add', {}, () => { openClient('Maya'); tap('Avoid these'); type('Add something', 'burpees'); setTimeout(() => keys('abc', '#client .addl input'), 480); }, 'Add'),
      row('h-av-more', 'Three things to avoid', 'Tap one to take it off', {}, () => { openClient('Maya'); tap('Avoid these'); type('Add something', 'burpees'); $('#client .addl .btn').click(); }, 'burpees'),
      row('h-av-warn', 'The warning in the calendar', 'This workout has something she avoids', {}, () => { openClient('Maya', 'calendar'); tap('Add activity', 'Workout', 'Lower Body Strength'); }, 'void'),
      row('h-fr-find', 'Nobody by that name', '', {}, () => { openClient('Maya'); tap('Friends', 'Add friend'); type('Search clients', 'zoe'); }),
      row('h-kb-fr', 'Searching with the keyboard open', '', {}, () => { openClient('Maya'); tap('Friends', 'Add friend'); type('Search clients', 'a'); keys('abc'); }),
      row('h-fr-off', 'Before a friend is taken off', '', {}, () => { openClient('Maya'); tap('Friends', 'Remove friend Priya Raman'); }),
    ]],
    ['More', "A client's page: habits", [
      row('h-ha-arch', 'Before a habit is archived', '', {}, c('Maya', 'profile', 'Habits', 'Archive Daily steps')),
      row('h-ha-hist', 'The history, open', '', {}, c('Maya', 'profile', 'Habits', 'Show history'), 'Read 10 pages'),
      row('h-ha-water', 'Water', '', {}, habit('Water')),
      row('h-ha-mind', 'Mindfulness', '', {}, habit('Mindfulness')),
      row('h-ha-sleep', 'Sleep', '', {}, habit('Sleep')),
      row('h-ha-supp', 'Supplements', '', {}, habit('Supplements')),
      row('h-ha-mine', 'Your own habit in a ready group', '', {}, () => { habit('Sleep')(); last('.modal .picks button'); }),
      row('h-ha-own', 'Your own habit and group', '', {}, () => { habit('Custom')(); type('Category name', 'Recovery'); type('Custom habit', 'Stretch for 5 minutes'); type('Target', '5 minutes/day'); }),
      row('h-ha-bare', 'Without a group name and a target', 'It is called Custom', {}, () => { habit('Custom')(); type('Custom habit', 'Stretch before bed'); tap('Add'); }, 'Stretch before bed'),
      row('h-ha-target', 'Your own target', 'With an example in the box', {}, () => { habit()(); last('.modal [aria-label="Target"] button'); }, (v) => $('[aria-label="Own target"]', v)),
      row('h-ha-date', 'The first day', 'Picked from the month, so it can never be written wrong', {}, () => { habit()(); $$('.modal .pickf', app)[0].click(); }),
      row('h-ha-days', 'Five days a week', '', {}, () => { habit()(); ['Saturday', 'Sunday'].forEach((d) => tap(d)); }, '5 days/wk'),
      row('h-kb-weeks', 'Weeks with the keyboard open', 'Only numbers', {}, () => { habit()(); type('Weeks', '12'); keys('num', '.modal [aria-label="Weeks"]'); }),
      row('h-ha-busy', 'A habit is being added', '', { hold: true }, () => { habit()(); last(); }),
      row('h-ha-who', 'No client chosen', '', { noclient: true }, () => { habit()(); last(); }),
    ]],
    ['More', "A client's page: bloodwork", [
      row('h-bl-load', 'Bloodwork is loading', '', { blood: 'load' }, c('Maya', 'profile', 'Bloodwork'), (v) => $('.folds > :last-child', v)),
      row('h-bl-busy', 'A result is being opened', '', { hold: true }, c('Maya', 'profile', 'Bloodwork', 'View PDF'), 'Lakeshore Medical Lab'),
      row('h-bl-open', 'A result opens outside the app', '', {}, c('Maya', 'profile', 'Bloodwork', 'View PDF'), 'Lakeshore Medical Lab'),
      row('h-bl-edit', 'Change your note on a result', '', {}, c('Maya', 'profile', 'Bloodwork', 'Edit note')),
      row('h-bl-add', 'The first note on a result', '', {}, c('Maya', 'profile', 'Bloodwork', 'Add note')),
      row('h-bl-save', 'Your note is being saved', '', { hold: true }, c('Maya', 'profile', 'Bloodwork', 'Edit note', 'Save')),
    ]],
    ['More', 'Daily view: days and checking in', [
      row('h-dv-pull', 'Pull down to refresh', '', {}, () => { openClient('Maya', 'daily'); pulled(); }),
      row('h-dv-custom', 'Your own time frame', 'Up to 90 days', {}, c('Maya', 'daily', 'Custom')),
      row('h-dv-all', 'Mark a whole week', '', {}, () => fresh('Maya', '7 days', () => false), 'days checked in'),
      row('h-dv-left', 'Mark the days that are left', '', {}, () => fresh('Maya', '7 days', (i) => i > 1), 'left checked in'),
      row('h-dv-done', 'Every day is checked in', '', {}, () => fresh('Maya', '7 days', () => true), 'All days checked in'),
      row('h-dv-by', 'Checked in by another coach', '', {}, c('Hana', 'daily')),
      row('h-dv-toast', 'One day is marked', '', {}, c('Maya', 'daily', 'Mark this day checked in')),
      row('h-dv-same', 'The same in Activity', 'What you mark here is marked there too', {}, () => { openClient('Maya', 'daily'); tap('Mark this day checked in'); $('.toast').classList.remove('on'); go('activity'); }, 'Maya Okafor'),
      row('h-dv-7', 'Seven days at a glance', 'Steps, sleep, habits and water too', {}, c('Priya', 'daily', '7 days')),
      row('h-dv-14', 'Two weeks at a glance', 'Weight and how it changed', {}, c('Maya', 'daily', '14 days')),
      row('h-dv-dots', 'What the dots mean', '', {}, c('Maya', 'daily', '7 days', 'What the dots mean'), 'Show colours'),
      row('h-dv-cols', 'What the colors mean', '', {}, c('Maya', 'daily', '7 days', 'What the dots mean', 'Show colours'), 'Amber'),
    ]],
    ['More', 'Daily view: what she saw', [
      row('h-dt-miss', 'A missed workout', '', {}, at(dv((x) => x.wo.st === 'missed'), part)),
      row('h-dt-skip', 'A skipped workout', '', {}, at(dv((x) => x.wo.st === 'skipped'), part)),
      row('h-dt-also', 'Everything else on a day', 'Done or missed', {}, at(on('Maya', '2026-12-11', 'today'), head('Also today'))),
      row('h-dt-rest', 'A rest day with cardio', '', {}, at(on('Maya', '2026-12-13', 'today'), part)),
      row('h-dt-pain', 'Pain on a day', '', {}, at(on('Grace', '2026-12-16', 'today'), head('Something hurting'), 170)),
      row('h-dt-habit', 'Habits, water, steps and sleep', '', {}, at(c('Priya', 'daily'), head('Habits'))),
      row('h-dt-photo', 'A photo of that day, big', '', {}, () => { on('Maya', '2026-12-16', 'today')(); tap('Front photo'); }),
      row('h-dt-log', 'Measurements and forms of a day', '', {}, at(on('Maya', '2026-12-16', 'today'), head('Logged today'))),
    ]],
    ['More', 'Daily view: the workout', [
      row('h-dw-rest', 'Rest day', '', {}, at(on('Maya', '2026-12-13', 'workout'), part, 160)),
      row('h-dw-plan', 'Not started yet', '', {}, at(on('Maya', NOW, 'workout'), part)),
      row('h-dw-miss', 'Not done', '', {}, at(dv((x) => x.wo.st === 'missed' && x.wo.list === 'lower', 'workout', ['Chloe', 'Maya', 'Dana', 'Grace']), part)),
      row('h-dw-skip', 'Skipped', '', {}, at(dv((x) => x.wo.st === 'skipped', 'workout'), part)),
      row('h-dw-list', 'The whole list of exercises', 'Parts, rests, notes, drop sets and a superset', {}, at(on('Maya', NOW, 'workout'), head('Main workout'))),
      row('h-dw-circ', 'A circuit', '', {}, dv((x) => x.wo.st === 'missed' && x.wo.list === 'full', 'workout', ['Chloe', 'Imani', 'Leila', 'Maya', 'Dana', 'Grace', 'Priya']), 'Circuit of 3 rounds'),
      row('h-dw-film', 'The video of an exercise', '', {}, () => { on('Maya', NOW, 'workout')(); tap('Play the video of Back Squat'); }),
      row('h-dw-sets', 'The sets she did', 'Weight, reps, notes, drop sets', {}, at(on('Priya', NOW, 'workout'), (v) => $$('.dx', v)[1])),
      row('h-dw-feel', 'How it felt, and her words', '', {}, at(on('Priya', NOW, 'workout'), (v) => $$('.dx', v)[2])),
      row('h-dw-marks', 'Changed, added, skipped', 'With a set that was not logged', {}, at(on('Priya', NOW, 'workout'), (v) => $$('.dx', v)[3])),
      row('h-dw-notes', 'Notes on the workout', 'Hers and yours', {}, at(on('Priya', NOW, 'workout'), head('Session notes'), 260)),
    ]],
    ['More', 'Daily view: the food', [
      row('h-df-all', 'All meals logged', '', {}, at(dv((x) => x.eaten === 4, 'food'), part)),
      row('h-df-sup', 'Guidelines and supplements', '', {}, at(dv((x) => x.sup && x.sup[0] === 1 && x.eaten, 'food'), head('Guidelines'))),
      row('h-df-or', 'Meals to choose from', 'The one she did not choose is paler', {}, dv((x) => x.eaten === 4 && !x.meals.some((m) => m.was) && x.meals[3].id !== 'salmon', 'food'), 'choose one'),
      row('h-df-open', 'A meal opens its recipe', '', {}, () => { on('Priya', '2026-12-16', 'food')(); $('#client .slot2 .row').click(); }),
    ]],
    ['More', 'Progress: weight and measurements', [
      row('h-pg-kg', 'In kilograms', '', {}, c('Maya', 'progress', 'kg')),
      row('h-pg-waist', 'The line of one measurement', '', {}, () => { openClient('Maya', 'progress'); tap('Waist'); }, (v) => $('.mopen', v)),
      row('h-pg-neck', 'Measured only once', '', {}, () => { openClient('Maya', 'progress'); tap('Neck'); }, 'Log this measurement one more time'),
      row('h-pg-hist', 'The last ten entries', '', {}, at(c('Maya', 'progress'), head('History'))),
      row('h-lo-kg', 'Writing down kilograms', '', {}, c('Maya', 'progress', 'Log a measurement', 'kg')),
      row('h-lo-pick', 'A circle on the body is tapped', 'The box next to it is ready', {}, () => { openClient('Maya', 'progress'); tap('Log a measurement'); $$('.modal .spot3', app).find((g) => g.getAttribute('aria-label') === 'Waist').dispatchEvent(new MouseEvent('click', { bubbles: true })); }),
      row('h-lo-note', 'All boxes, a note, and Save below', '', {}, () => { c('Maya', 'progress', 'Log a measurement')(); setTimeout(() => { $('.modal .body').scrollTop = 1e5; }, 200); }),
      row('h-lo-none', 'Nothing filled in', '', {}, () => { c('Maya', 'progress', 'Log a measurement')(); last(); }, 'Fill in at least one'),
      row('h-lo-word', 'Not a number', '', {}, () => { c('Maya', 'progress', 'Log a measurement')(); type('Weight', '135 lbs'); last(); }, 'Weight must be a number'),
      row('h-lo-comma', 'A comma is fine too', '', {}, () => { c('Maya', 'progress', 'Log a measurement')(); type('Weight', '134,6'); keys('dec', '.modal [data-mz="Weight"]'); }),
      row('h-lo-male', 'The body of a man', '', {}, () => pal('Ben Adler', 'Male')),
      row('h-lo-any', 'The body when it is not filled in', '', {}, () => pal('Sam Rivers', '')),
    ]],
    ['More', 'Progress: photos, answers and files', [
      row('h-ph-full', 'A progress photo, big', '', {}, c('Maya', 'progress', 'Front photo')),
      row('h-ph-miss', 'A date without a back photo', '', {}, at(c('Maya', 'progress', 'Nov 16'), head('Progress photos'))),
      row('h-an-none', 'A form without questions', '', { answers: 'empty' }, c('Maya', 'progress', 'Weekly check-in')),
      row('h-fi-sent', 'A file is shared', 'It is sent at once, and stands first', {}, c('Maya', 'progress', 'Upload'), 'warm-up-routine.pdf'),
      row('h-fi-ask', 'Before a file is deleted', '', {}, c('Maya', 'progress', 'Delete')),
      row('h-fi-busy', 'A file is being opened', '', { hold: true }, c('Maya', 'progress', 'Open'), 'Travel workouts'),
      row('h-fi-open', 'A file opens outside the app', '', {}, c('Maya', 'progress', 'Open'), 'Travel workouts'),
      row('h-fi-load', 'The files are loading', '', { files: 'load' }, c('Maya', 'progress'), 'Files you share with'),
      row('h-fi-no', 'A file is not deleted', '', { file: true }, () => { openClient('Maya', 'progress'); tap('Delete'); last(); }, 'Travel workouts'),
      row('h-fi-pick', 'A file cannot be picked', '', { file: 'pick' }, c('Maya', 'progress', 'Upload'), 'Travel workouts'),
      row('h-fi-none', 'No files yet', '', {}, c('Beatriz', 'progress'), 'No attachments yet'),
    ]],
    ['More', 'Notes', [
      row('h-no-dirty', 'Not saved yet', 'Save lights up', {}, () => { openClient('Maya', 'notes'); type('Nutrition', 'Lactose is fine in small amounts. Likes soup.'); }),
      row('h-no-share', 'A note she can read', '', {}, () => { openClient('Maya', 'notes'); tap('Visible to Maya'); type('New note', 'Two easy days now, you earned them.'); }, 'Share with Maya'),
      row('h-no-del', 'Before a note is deleted', '', {}, c('Maya', 'notes', 'Delete the note by Taylor Reid')),
      row('h-no-del2', "Deleting another coach's note", '', {}, c('Maya', 'notes', 'Delete the note by Jordan Blake')),
      row('h-no-all', 'No notes yet', '', {}, c('Ruth', 'notes'), 'No notes yet'),
      row('h-no-pub', 'No shared notes', '', {}, c('Ruth', 'notes', 'Shared'), 'No notes visible to'),
    ]],
  ];
};
