// The whole of the coach's app, Home, clients, team, settings, inbox, activity, notifications, signing in: the states that had no screen of their own.
import { $, $$, calm } from './stage.js';
import { S, app, views, RESET, ACT, PICS, icon, go, lid, sheet } from './core.js';
import { Z, paint, spin, bad, OPENED } from './kit.js';
import { ME, CLIENTS, TEAM, by } from './roster.js';
import { CHATS, badge } from './inbox.js';
import { FEED, RACES } from './community.js';
import { NEWS, bell } from './home.js';
import { ACT_ } from './activity.js';
import { GATE, offline, push, push_ask } from './states.js';
import { SET } from './settings.js';
import { openClient } from './client.js';

/* something that comes a moment later, and never after the scene is left */
let turn = 0; const soon = (fn, ms = 800) => { const me = turn; setTimeout(() => { if (me === turn) fn(); }, calm.matches ? 130 : ms); };

/* pull down at the top of a list: the page moves down, a circle turns, then the newest is there */
const PULL = ['clients', 'team', 'inbox', 'activity'];
function pulled(id, is = true) { const v = views[id], h = $('.hero', v); let e = $('.xg-ptr', h); if (!e) { e = document.createElement('div'); e.className = 'xg-ptr'; e.setAttribute('role', 'status'); e.setAttribute('aria-label', 'Getting the newest'); e.innerHTML = spin('big'); h.append(e); } v.classList.toggle('xg-pulled', is); lid(); }
function refresh(id) { if (views[id].classList.contains('xg-pulled')) return; pulled(id); if (!Z.hold) soon(() => { pulled(id, false); paint(id); badge(); }, 1100); }
function pulling() {
  PULL.forEach((id) => { const v = views[id]; let y0 = null, x0 = 0; const at = (e) => e.touches?.[0] || e, down = (e) => { y0 = v.scrollTop < 1 && !e.target.closest('input') ? at(e).clientY : null; x0 = at(e).clientX; }, mv = (e) => { if (y0 === null || (e.type === 'mousemove' && !e.buttons)) return; const dy = (at(e).clientY - y0) / S.z, dx = Math.abs(at(e).clientX - x0); if (v.scrollTop > 0 || dx > 60) { y0 = null; return; } if (dy > 90) { y0 = null; refresh(id); } };
    v.addEventListener('touchstart', down, { passive: true }); v.addEventListener('touchmove', mv, { passive: true }); v.addEventListener('mousedown', down); v.addEventListener('mousemove', mv); });
}

/* back with a swipe that starts at the very left edge; the screen before shows underneath */
const before = () => views[S.trail.at(-1) || 'home'];
export function drag(x) { const v = views[S.view], u = before(); if (u === v) return; $$('.xg-under', app).forEach((e) => e !== u && e.classList.remove('xg-under')); u.classList.add('xg-under'); v.classList.add('xg-drag'); v.style.transform = `translate3d(${x}px,0,0)`; app.classList.add('xg-swipe'); }
function drop() { app.classList.remove('xg-swipe'); $$('.xg-under,.xg-drag', app).forEach((e) => { e.classList.remove('xg-under', 'xg-drag'); e.style.transform = ''; }); }
function swiping() {
  let x0 = null, y0 = 0, x = 0; const left = () => app.getBoundingClientRect().left;
  app.addEventListener('touchstart', (e) => { const t = e.touches[0]; x = 0; x0 = app.classList.contains('deep') && !app.classList.contains('ask') && !$('.full2', app) && S.trail.length && t.clientX - left() <= 24 ? t.clientX : null; y0 = t.clientY; }, { passive: true });
  app.addEventListener('touchmove', (e) => { if (x0 === null) return; const t = e.touches[0]; x = (t.clientX - x0) / S.z; if (x < 12 && Math.abs(t.clientY - y0) > 16) { x0 = null; drop(); return; } if (x > 8) drag(x); }, { passive: true });
  ['touchend', 'touchcancel'].forEach((n) => app.addEventListener(n, () => { if (x0 === null) return; x0 = null; drop(); if (n === 'touchend' && x > 110) ACT.back(); }));
}

/* the keyboard of the phone, to see that the boxes stand above it */
const kb = document.createElement('div'); kb.className = 'xg-kb'; kb.setAttribute('aria-hidden', 'true');
kb.innerHTML = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => `<p>${i === 2 ? '<b class="w">⇧</b>' : ''}${[...r].map((k) => `<b>${k}</b>`).join('')}${i === 2 ? '<b class="w">⌫</b>' : ''}</p>`).join('') + '<p><b class="w2">123</b><b class="sp">space</b><b class="w2">return</b></p>';
const keys = (label) => { app.append(kb); app.classList.add('xg-typing'); const e = $$('input', sheet).find((x) => (x.getAttribute('aria-label') || '').includes(label)); e.classList.add('xg-focus'); e.scrollIntoView({ block: 'center' }); };
app.addEventListener('click', () => app.classList.remove('xg-typing'));

/* clients and coaches who chose a photo */
const head = (bg, skin, hair, top, long) => `<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" fill="${bg[0]}"/><circle cx="50" cy="12" r="22" fill="${bg[1]}"/>${long ? `<path d="M15 30C15 15 23 8 32 8s17 7 17 22c0 10 3 15 2 22H13c-1-7 2-12 2-22Z" fill="${hair}"/>` : `<circle cx="32" cy="12" r="8" fill="${hair}"/><path d="M17 29C17 15 24 10 32 10s15 5 15 19Z" fill="${hair}"/>`}<path d="M26 38h12v10H26z" fill="${skin}"/><path d="M26 42c4 3 8 3 12 0v3c-4 3-8 3-12 0Z" fill="#000" opacity=".16"/><path d="M8 66c1-13 10-18 18-19 3 4 9 4 12 0 8 1 17 6 18 19Z" fill="${top}"/><ellipse cx="32" cy="29" rx="11" ry="13.500" fill="${skin}"/><path d="M20 27c0-9 5-13 12-13s12 4 12 13c-5-1-9-4-11-8-3 4-8 7-13 8Z" fill="${hair}"/><path d="M27.500 35c2.500 2.500 6.500 2.500 9 0" fill="none" stroke="#5d1a2c" stroke-width="1.500" stroke-linecap="round"/><circle cx="27.700" cy="28.500" r="1.250" fill="#22101a"/><circle cx="36.300" cy="28.500" r="1.250" fill="#22101a"/></svg>`;
const SHOTS = { Maya: () => head(['#d9b7a4', '#f0d9c9'], '#8a5638', '#1f1216', '#c93f8f'), Priya: () => head(['#a9c0b4', '#d4e2d8'], '#b9805c', '#23141a', '#ece4ea', true), Sofia: () => head(['#c9b7d8', '#e6dcef'], '#e3b391', '#4a2a1c', '#54305f', true), Grace: () => head(['#b9c6d8', '#dfe7f0'], '#f0c9ae', '#c08a4c', '#2f4a5a'), Dana: () => head(['#dcc09a', '#f2e2c8'], '#d9a07c', '#5a2d1e', '#7d2c67', true), Hana: () => head(['#e2b9c4', '#f6dfe5'], '#edc5a5', '#17101a', '#3a3350'), Jordan: () => head(['#9fb3c9', '#cfdbe8'], '#a46b47', '#1c1216', '#a53d83') };
export const shots = () => Object.entries(SHOTS).forEach(([n, f]) => { PICS[n] = f(); });

RESET.push(() => { turn++; delete ME.none; TEAM[1].shares = true; for (const k in PICS) delete PICS[k]; drop(); app.classList.remove('xg-typing', 'xg-android'); PULL.forEach((id) => views[id]?.classList.remove('xg-pulled')); });
let set = false; const ready = () => { if (set) return; set = true; app.classList.add('xg'); pulling(); swiping(); }; RESET.push(ready);

export const more = ({ spot, tap, type, hold, see }) => {
  const on = () => (app.classList.contains('ask') ? sheet : $('.view.on')), last = () => $$('.acts .btn', on()).at(-1).click(), main = () => $$('.view.on .btn.w').at(-1).click();
  const at = (sel, up = 90) => see((v) => (typeof sel === 'string' ? $(sel, v) : sel(v)), up), word = (w, up = 200, sel = '*') => see((v) => $$(sel, v).filter((e) => e.textContent.includes(w) && e.getClientRects().length).at(-1), up);
  // a sideways row, moved so that this chip is the first one
  const side = (label, w) => { const f = () => { const g = $(`[aria-label="${label}"]`, on()); if (!g) return; const b = $$('button', g).find((e) => e.textContent.trim().startsWith(w)); g.parentElement.scrollLeft = b.offsetLeft - 22; }; f(); requestAnimationFrame(f); soon(f, 60); };
  const clients = (...t) => { go('clients'); if (t.length) tap('Filters', ...t); }, inbox = (...t) => { go('inbox'); if (t.length) tap('Filters', ...t); }, team = () => go('team'), sets = () => go('settings'), act = () => go('activity');
  const mk = (o) => ({ id: o.n, ago: '1 hour', l: [], ...o }), c = (t, o) => ({ k: 'c', t, at: '9:20 AM', ...o }), today = { k: 'day', t: 'Today' };
  const coach = (n) => { SET.who = n; go('coach'); };
  // the feed: this kind, this many days, and the row with these words
  const feed = (kind, days, w) => { ACT_.kind = kind; ACT_.days = days; go('activity'); if (w) word(w, 300, '.fd2 .row'); else see('Activity', 70); };
  const first = () => { const [p] = FEED.splice(FEED.findIndex((x) => x.film), 1); FEED.unshift({ ...p, w: '1 hour ago' }); }, low = () => see((v) => $$('.red.er', v).at(-1), S.H * 0.6);   // the newest post is a video; the message and the button under it both in sight
  const list = (t) => () => { act(); tap(t); see('Client lists', 70); side('Client lists', t); };
  const kinds = () => { const k = (k, t, s, ago) => ({ k, t, s, ago, go: () => go('home') }); NEWS.splice(0, NEWS.length, k('meal', 'New meal plan', 'Lighter week, from Monday', '1 hour'), k('workout', 'New workout assigned', 'Lower Body Strength', '3 hours'), k('cardio', 'New cardio assigned', 'Incline walk, 30 minutes', '5 hours'), k('program', 'New program assigned', 'Strong & Lean', '1 day'), k('form', 'Check-in form assigned', 'Weekly check-in', '1 day'), k('habit', 'New habit', 'Protein at every meal', '2 days'), k('call', 'New appointment', 'Video call, Friday 9:00 AM', '2 days'), k('msg', 'December Reps', 'Chloe: Saturday walk for me too', '3 days'), k('badge', 'Badge unlocked', '10 workouts', '4 days'), k('other', 'News from the studio', 'Closed on December 25', '5 days')); };
  return [
    ['More', 'Home and the whole app', [
      ['g-home-race', 'The challenge on Home', 'Its end date and the first three', () => { go('home'); paint(); see('Current challenge'); }, []],
      ['g-home-soon', 'The next challenge', 'When none is running, the next one with its start date', () => { RACES.find((x) => x.state === 'Active').state = 'Ended'; go('home'); paint(); see('Current challenge'); }, []],
      ['g-go-race', 'After a tap on the challenge', 'Community opens on Challenges', () => { go('home'); $('.racec').click(); }, []],
      ['g-home-groups', 'Group chats on Home', 'A group without a name, one with only a photo, one with no messages yet', () => { CHATS.unshift(mk({ id: 'noname', n: '', group: true, mem: [ME.n, 'Grace Lindholm', 'Priya Raman'], ago: '20 minutes', l: [today, c('See you at the park gate', { by: 'Grace Lindholm' })] }), mk({ id: 'Saturday Walkers', n: 'Saturday Walkers', group: true, mem: [ME.n, 'Hana Suzuki'], ago: '1 hour', l: [today, c('', { by: 'Hana Suzuki', photo: 'acai' })] }), mk({ id: 'January Starters', n: 'January Starters', group: true, mem: [ME.n, 'Nora Bergström'], ago: '2 hours' })); go('home'); paint(); see('Group chats', 260); }, []],
      ['g-home-calm', 'No group chats yet', '', () => { Z.groups = 'empty'; go('home'); paint(); see('Group chats', 260); }, []],
      ['g-home-noname', 'A coach without a name', 'Overview instead of Hi', () => { ME.none = true; go('home'); paint(); }, []],
      ['g-swipe', 'Going back with a swipe', 'It starts at the left edge, and the screen before shows underneath', () => { clients(); openClient('Priya', 'profile'); drag(150); }, []],
      ['g-android', 'On an Android phone', 'The tab bar stands above the three buttons of the phone', () => { go('home'); app.classList.add('xg-android'); }, []],
      ['g-off-home', 'Opened without internet', 'Home shows what it knew last', () => { go('home'); offline(0); }, []],
      ['g-live', 'A message comes in', 'The chat moves to the top and the number goes up by itself', () => { inbox(); const g = CHATS.find((x) => x.id === 'Grace Lindholm'); CHATS.splice(CHATS.indexOf(g), 1); CHATS.unshift(g); g.l.push(c('Shoulder feels much better today!')); g.un = true; g.ago = 'A few seconds'; badge(); paint(); }, []],
    ]],
    ['More', 'Notifications', [
      ['g-bell-kinds', 'A picture for every kind', 'Most of these go to clients only. A coach gets the groups and the ended plans', () => { kinds(); go('clients'); bell(); }, []],
      ['g-bell-kinds2', 'The last kinds', 'A badge, and anything else', () => { kinds(); go('clients'); bell(); sheet.scrollTop = 1e5; }, []],
      ['g-bell-again', 'Opened a second time', 'Everything is read, only the chat waits until it is opened', () => { go('clients'); NEWS.forEach((x) => { if (!x.chat) x.un = false; }); bell(); paint(); }, []],
      ['g-chat-back', 'Back from a chat', 'Opened from the notifications, back goes to Clients', () => { go('clients'); bell(); tap('December Reps'); ACT.back(); }, []],
      ['g-go-chat', 'After a tap on a chat message', 'That chat opens', () => { go('home'); tap('December Reps'); }, []],
      ['g-go-group', 'After a tap on Added to a group', "That group's chat opens", () => { go('home'); tap('Added to a group'); }, []],
      ['g-go-inbox', 'A group that is gone', 'Then the Inbox opens', () => { go('clients'); bell(); tap('Added to a groupRowan'); }, []],
      ['g-go-plan', 'After a tap on a plan that ended', "The client's page opens", () => { go('home'); tap('Aisha Karim'); }, []],
      ['g-go-food', 'After a tap on a food comment', 'Her day opens, at the comment', () => { go('home'); tap('Priya commented'); }, []],
      ['g-push-added', 'You were added to a group', '', () => { go('home'); push('added', true); }, []],
      ['g-push-ended', 'A paid plan ended', '', () => { go('home'); push('ended', true); }, []],
      ['g-push-open', 'After a tap on a message', 'That chat opens', () => { go('home'); push('msg', true); $('.pushb', app).click(); }, []],
      ['g-push-ask', 'Right after signing in', 'Asked once', () => { go('home'); push_ask(); }, []],
    ]],
    ['More', 'The client list', [
      ['g-cl-photo', 'Clients with a photo', 'A photo where there is one, otherwise the first letter', () => { shots(); clients(); at('.cls', 120); }, []],
      ['g-cl-stages', 'The stages', 'Drafts, Lead, Trial and Active, each with its number', () => { clients('Drafts'); side('Stage', 'Drafts'); }, []],
      ['g-cl-stages2', 'The last stages', 'Paused, Churned and Ended', () => { clients('Ended'); side('Stage', 'Paused'); }, []],
      ['g-cl-tag', 'One tag at a time', 'Tap it again to take it off', () => { clients('Challenge'); side('Tags', 'Vacation'); }, []],
      ['g-cl-two', 'Filters put together', 'The row says which ones are on', () => { clients('Active', 'Vacation'); tap('Filters'); }, []],
      ['g-cl-three', 'Filters and search together', '', () => { clients('Active', 'Challenge'); tap('Filters'); type('Search', 'ma'); }, []],
      ['g-cl-keep', 'The filters stay open', 'Also when you were somewhere else in between', () => { clients('Challenge'); go('inbox'); go('clients'); }, []],
      ['g-cl-noshare', 'When nobody shares chats', 'Then there is no Chat access filter', () => { TEAM[1].shares = false; clients('My clients'); }, []],
      ['g-cl-nocall', 'No calls planned', 'The list starts right away', () => { Z.calls = 'empty'; clients(); }, []],
      ['g-cl-end', 'The bottom of the list', 'An invite on its way, a draft, and the last stages', () => { clients(); word('Beatriz Alves', 130, '.cl'); }, []],
      ['g-cl-nostage', 'A client without a stage', '', () => { by('Nora').st = ''; clients(); word('Nora Bergstr', 320, '.cl'); }, []],
      ['g-cl-staff', 'What a coach sees', 'Every client of the studio, with whose they are', () => { ME.n = 'Rowan Ellis'; ME.role = 'Coach'; clients(); at('.res', 90); }, []],
      ['g-cl-pull', 'Pull down for the newest', 'Works on Clients, Team, Inbox and Activity', () => { Z.hold = true; clients(); pulled('clients'); }, []],
      ['g-cl-call', 'A bad call link', '', () => { clients(); tap('Join the call with Grace'); }, []],
      ['g-cl-join', 'Joining a call', '', () => { clients(); tap('Join the call with Maya'); }, []],
    ]],
    ['More', 'Adding a client or a coach', [
      ['g-add-zone', 'Her time zone', 'Under each city its zone and the hours from UTC', () => { clients(); tap('Add client', 'Toronto'); }, []],
      ['g-add-zfind', 'Search a city or region', '', () => { clients(); tap('Add client', 'Toronto'); type('Search', 'pacific'); }, []],
      ['g-add-znone', 'A city that is not there', '', () => { clients(); tap('Add client', 'Toronto'); type('Search', 'atlantis'); }, []],
      ['g-add-coach', 'Her coach', 'Only coaches who have signed in', () => { clients(); tap('Add client', 'Taylor Reid'); }, []],
      ['g-add-alone', 'When you are the only coach', 'No question about the coach', () => { Z.alone = true; clients(); tap('Add client'); }, []],
      ['g-add-wait', 'While the client is added', '', () => { Z.hold = true; clients(); tap('Add client'); type('Email', 'lea@postbox.ca'); type('Full name', 'Lea Fontaine'); last(); sheet.scrollTop = 1e5; }, []],
      ['g-inv-bad', 'Inviting a coach without a good email', '', () => { team(); tap('Invite coach'); type('Email', 'noor'); last(); }, []],
      ['g-inv-wait', 'While the invite goes out', '', () => { Z.hold = true; team(); tap('Invite coach'); type('Email', 'noor@msbusyfit.com'); type('Full name', 'Noor Haddad'); last(); }, []],
      ['g-inv-fail', 'The invite does not go out', '', () => { Z.save = true; team(); tap('Invite coach'); type('Email', 'rowan@msbusyfit.com'); last(); }, []],
    ]],
    ['More', 'Team and settings', [
      ['g-team-photo', 'Coaches with a photo', '', () => { shots(); SET.photo = true; team(); }, []],
      ['g-team-low', 'Chats shared with me', 'The coaches who gave you access', () => { team(); see('Chats shared with me', 420); }, []],
      ['g-team-wait', 'While access is given', '', () => { Z.hold = true; team(); tap('Grant access to Jordan', 'Give access'); see('Chat access', 120); }, []],
      ['g-team-fail', 'Access is not taken back', '', () => { Z.grant = true; team(); tap('Revoke access for Rowan'); see('Chat access', 120); }, []],
      ['g-team-gfail', 'Access is not given', '', () => { Z.grant = true; team(); tap('Grant access to Jordan', 'Give access'); see('Chat access', 120); }, []],
      ['g-team-pull', 'Pull down on Team', '', () => { Z.hold = true; team(); pulled('team'); }, []],
      ['g-coach-photo', "A coach's page with photos", 'Hers, and those of her clients', () => { shots(); coach('Jordan Blake'); }, []],
      ['g-coach-wait', 'Her clients are loading', '', () => { Z.coach = 'list'; coach('Jordan Blake'); word('Assigned clients', 320, 'h2'); }, []],
      ['g-coach-me', 'Your own page without clients', 'No chat access here, it is your own', () => { CLIENTS.forEach((x) => { if (x.coach === ME.n) x.coach = 'Jordan Blake'; }); coach(ME.n); word('no assigned clients', S.H * 0.75, 'p'); }, []],
      ['g-coach-open', 'After a tap on a client', 'Her page opens', () => { coach('Jordan Blake'); tap('Sofia Marchetti'); }, []],
      ['g-set-photo', 'Your own photo', 'A pencil instead of a plus', () => { SET.photo = true; sets(); }, []],
      ['g-set-pfail', 'Your photo is not removed', '', () => { SET.photo = true; Z.photo = true; sets(); tap('Change your photo', 'Remove'); }, []],
      ['g-set-wait', 'Your name is being saved', '', () => { Z.hold = true; sets(); tap('Edit profile'); type('Full name', 'Taylor R. Reid'); last(); }, []],
      ['g-set-fail', 'Your name is not saved', '', () => { Z.save = true; sets(); tap('Edit profile'); last(); }, []],
      ['g-set-keys', 'While you type', 'The window stands above the keyboard', () => { sets(); tap('Edit profile'); keys('Full name'); }, []],
      ['g-set-match', 'Two passwords that are not the same', '', () => { sets(); tap('PasswordChange'); type('New password', 'longenough1'); type('Confirm', 'longenough2'); last(); }, []],
      ['g-set-end', 'The end of Settings', 'Help and signing out', () => { sets(); see('Help', 200); }, []],
    ]],
    ['More', 'Inbox', [
      ['g-in-photo', 'Chats with a photo', 'A group always shows its first letter', () => { shots(); inbox(); }, []],
      ['g-in-strip', 'The other filters', 'Groups, Unread, Mentions and Reschedule', () => { inbox('Groups'); side('Show', 'Groups'); }, []],
      ['g-in-res', 'Only requests for a new time', 'The other numbers stay the same', () => { inbox('Reschedule'); side('Show', 'Unread'); }, []],
      ['g-in-fold', 'The filters folded away', 'The row says which one is on, × clears it', () => { inbox('Unread'); tap('Filters'); }, []],
      ['g-in-keep', 'The filters stay open', 'Also when you were somewhere else in between', () => { inbox('Unread'); go('clients'); go('inbox'); }, []],
      ['g-in-find', 'Searching a group', 'Search finds clients and groups', () => { inbox(); type('Search', 'early'); }, []],
      ['g-in-shared', 'Chats of other coaches', 'They never show as unread for you, and cannot be marked', () => { inbox('Other coaches'); }, []],
      ['g-in-marked', 'Marked as unread', '', () => { inbox(); CHATS.find((x) => x.id === 'Maya Okafor').un = false; badge(); paint(); hold('Maya Okafor'); tap('Mark as unread'); }, []],
      ['g-in-wait', 'Marking a request handled', '', () => { Z.hold = true; inbox(); tap('Mark the reschedule request'); }, []],
      ['g-in-done', 'A request that is handled', 'The mark is gone', () => { inbox(); tap('Mark the reschedule request'); }, []],
      ['g-in-pull', 'Pull down on Inbox', '', () => { Z.hold = true; inbox(); pulled('inbox'); }, []],
      ['g-in-at', 'No mentions', '', () => { CHATS.forEach((x) => { x.at = false; }); inbox('@ Mentions'); side('Show', 'Unread'); }, []],
      ['g-in-nogroup', 'No groups', '', () => { CHATS.splice(0, CHATS.length, ...CHATS.filter((x) => !x.group)); inbox('Groups'); side('Show', 'Groups'); }, []],
      ['g-in-noshare', 'No chats of other coaches', '', () => { inbox('Other coaches'); CHATS.splice(0, CHATS.length, ...CHATS.filter((x) => !x.via && !x.other)); paint(); }, []],
      ['g-in-nomine', 'No chats of your own', '', () => { CHATS.splice(0, CHATS.length, ...CHATS.filter((x) => x.via || x.other)); badge(); inbox('My chats'); }, []],
      ['g-in-early', 'A chat without messages', '', () => { inbox(); word('Nora Bergstr', 420, '.crow'); }, []],
      ['g-grp-name', 'The group names itself', 'From the first names, until you type your own', () => { inbox(); tap('New group', 'MMaya Okafor', 'PPriya Raman', 'CChloe Martin'); }, []],
      ['g-grp-staff', 'The owner and coaches in a group', 'With their role', () => { ME.n = 'Jordan Blake'; ME.role = 'Admin'; inbox(); tap('New group'); type('Search', 'msbusyfit'); }, []],
      ['g-grp-admin', 'An admin in a group', '', () => { inbox(); tap('New group'); type('Search', 'msbusyfit'); }, []],
      ['g-grp-keys', 'While you type', 'The window stands above the keyboard', () => { inbox(); tap('New group'); keys('Group name'); }, []],
      ['g-grp-wait', 'The group is being made', '', () => { Z.hold = true; inbox(); tap('New group', 'MMaya Okafor', 'PPriya Raman'); last(); }, []],
      ['g-grp-open', 'The new group opens', '', () => { inbox(); tap('New group', 'MMaya Okafor', 'PPriya Raman'); last(); }, []],
      ['g-chat-shared', 'Messaging a client of another coach', 'With access, the chat of her own coach opens', () => { openClient('Sofia', 'profile'); spot('Message Sofia', 0, app).click(); }, []],
      ['g-chat-new', 'Without access', 'You get a new chat of your own with her', () => { openClient('Imani', 'profile'); spot('Message Imani', 0, app).click(); }, []],
    ]],
    ['More', 'Activity', [
      ['g-act-missed', 'Missed workouts', '', list('Missed workouts'), []],
      ['g-act-food', 'Off on nutrition', '', list('Off on nutrition'), []],
      ['g-act-pain', 'Reported pain', '', list('Reported pain'), []],
      ['g-act-end', 'Program ending', '', list('Program ending'), []],
      ['g-act-quiet', 'No message from you', '', list('No message from you'), []],
      ['g-act-nfail', 'The number is not saved', '', () => { Z.step = true; list('At risk')(); tap('More'); }, []],
      ['g-act-own', 'Your own list', 'Without a name it takes the rule as its name', () => { act(); tap('New list', 'Save list'); soon(() => { see('Client lists', 70); side('Client lists', 'No app activity'); }, 900); }, []],
      ['g-act-done', 'Who is checked in', 'With a green tick, last in the list', () => { shots(); act(); see('Client lists', 70); }, []],
      ['g-act-work', 'Workouts only', '', () => feed('Workouts', 3), []],
      ['g-act-eat', 'Nutrition only', '', () => feed('Nutrition', 3), []],
      ['g-act-walk', 'Steps only', '', () => feed('Steps', 3), []],
      ['g-act-best', 'A new best', '', () => feed('Workouts', 14, 'set a new best'), []],
      ['g-act-miss', 'A missed workout', '', () => feed('Workouts', 14, ' missed '), []],
      ['g-act-swap', 'A swapped meal', 'From what to what', () => feed('Nutrition', 14, 'swapped'), []],
      ['g-act-close', 'Close, off and missed meals', '', () => feed('Nutrition', 14, 'missed'), []],
      ['g-act-hurt', 'Pain in the feed', 'Where, how much, and her words', () => feed('Notes & pain', 7, 'reported pain'), []],
      ['g-act-hurt2', 'Notes and pain only', '', () => feed('Notes & pain', 3), []],
      ['g-act-fphoto', 'The feed with photos', 'With a small coloured picture of the kind', () => { shots(); feed('All', 3); }, []],
      ['g-act-open', 'After a tap on a row', 'That client and that day, on the right part', () => { feed('Notes & pain', 7); soon(() => { $$('.fd2 .row', views.activity).find((e) => e.textContent.includes('left a note on Upper')).click(); soon(() => at('.tabx', 110), 60); }, 200); }, []],
      ['g-act-one', 'One client chosen', 'The lists are away while she is chosen', () => { act(); ACT_.who = 'Priya Raman'; paint(); }, []],
      ['g-act-30', 'Thirty days', 'Still chosen when you come back to Activity', () => { act(); tap('30 days'); go('home'); act(); see('Activity', 70); side('Time frame', '14 days'); }, []],
      ['g-act-from', 'Choosing a date', 'A year back', () => { act(); tap('Custom', 'Tue, Dec 15'); }, []],
      ['g-act-fix', 'Dates that do not fit', 'From cannot be after To, so it moves with it', () => { act(); tap('Custom'); const p = $$('.pickf', sheet); p[1].click(); tap('Thu, Dec 10'); }, []],
      ['g-act-more', 'Earlier days', 'The button under the last day', () => { act(); word('Show 7 earlier days', 420, 'button'); }, []],
      ['g-act-mwait', 'Earlier days are loading', '', () => { Z.hold = true; act(); tap('Show 7 earlier days'); word('Loading', 420, 'button'); }, []],
      ['g-act-none', 'A day with nothing', '', () => { ACT_.at = 'risk'; ACT_.lists.find((l) => l.id === 'risk').n = 5; feed('Workouts', 3, ''); word('Nothing logged', 300, 'p'); }, []],
      ['g-act-pull', 'Pull down on Activity', '', () => { Z.hold = true; act(); pulled('activity'); }, []],
    ]],
    ['More', 'Signing in', [
      ['g-sign-empty', 'Nothing typed yet', '', () => { go('signin'); tap('Sign in'); low(); }, []],
      ['g-forgot-bad', 'Not an email', '', () => { go('forgot'); type('Email', 'taylor'); tap('Send reset link'); low(); }, []],
      ['g-forgot-sent', 'The reset link is sent', '', () => { go('forgot'); type('Email', 'taylor@msbusyfit.com'); tap('Send reset link'); }, []],
      ['g-link-sent', 'A new link is sent', '', () => { Z.link2 = 'bad'; go('linkin'); tap('Email me a new link'); }, []],
      ['g-setup-name', 'Setting up without a name', '', () => { go('setup'); main(); low(); }, []],
      ['g-setup-mail', 'Setting up without a good email', '', () => { GATE.n = 'Taylor Reid'; go('setup'); type('Email', 'taylor'); main(); low(); }, []],
      ['g-setup-pass', 'Setting up with a short password', '', () => { GATE.n = 'Taylor Reid'; GATE.m = 'taylor@msbusyfit.com'; go('setup'); type('Password', 'short'); main(); low(); }, []],
      ['g-pass-short', 'A password that is too short', '', () => { go('setpass'); type('Password', 'short'); main(); low(); }, []],
      ['g-pass-fail', 'A password that is not saved', '', () => { Z.save = true; go('setpass'); type('Password', 'longenough1'); type('Confirm', 'longenough1'); main(); soon(low); }, []],
      ['g-rules-fail', 'The rules are not saved', '', () => { Z.save = true; go('rules'); main(); soon(low); }, []],
      ['g-rules-in', 'After I agree', 'Straight to Home, no first steps', () => { go('rules'); main(); }, []],
    ]],
    ['More', 'Photos and videos', [
      ['g-photo', 'A photo over the whole screen', 'Swipe for the next one, × or a tap beside it closes', () => { go('community'); $('#community .shotr button:nth-child(2)').click(); }, []],
      ['g-film-still', 'A video before it plays', 'A still picture with a play button', () => { first(); go('community'); paint(); at('.filmc', 330); }, []],
      ['g-film', 'A video over the whole screen', '', () => { first(); go('community'); paint(); $('#community .filmc').click(); }, []],
    ]],
  ];
};
