// Community, challenges, chats, groups and the small shared things: the states no other numbered screen shows.
import { $, $$ } from './stage.js';
import { app, go, sheet, RESET } from './core.js';
import { Z, paint, close } from './kit.js';
import { openChat, threadOf, CH, draw, chat } from './inbox.js';
import { COM, FEED } from './community.js';
import { CLIENTS, EXES, by } from './roster.js';
import { openClient } from './client.js';
import { openLib } from './library.js';
import { openPlan, PLANS } from './plan.js';

// the pictures for cardio exercises
document.body.insertAdjacentHTML('beforeend', `<svg style="display:none"><symbol id="xj-bike" viewBox="0 0 256 256"><path d="M136,52a28,28,0,1,1,28,28A28,28,0,0,1,136,52ZM240,176a40,40,0,1,1-40-40A40,40,0,0,1,240,176Zm-16,0a24,24,0,1,0-24,24A24,24,0,0,0,224,176Zm-24-64a8,8,0,0,0-8-8H155.31L125.66,74.34a8,8,0,0,0-11.32,0l-32,32a8,8,0,0,0,0,11.32L120,155.31V200a8,8,0,0,0,16,0V152a8,8,0,0,0-2.34-5.66L99.31,112,120,91.31l26.34,26.35A8,8,0,0,0,152,120h40A8,8,0,0,0,200,112ZM96,176a40,40,0,1,1-40-40A40,40,0,0,1,96,176Zm-16,0a24,24,0,1,0-24,24A24,24,0,0,0,80,176Z"/></symbol><symbol id="xj-walk" viewBox="0 0 256 256"><path d="M120,48a32,32,0,1,1,32,32A32,32,0,0,1,120,48Zm88,88c-28.64,0-41.81-13.3-55.75-27.37-3.53-3.57-7.18-7.26-11-10.58-37-32.14-96.22,22.73-98.72,25.08a8,8,0,0,0,10.95,11.66A163.88,163.88,0,0,1,84,113c13.78-7.38,25.39-10.23,34.7-8.58L64.66,228.81a8,8,0,0,0,4.15,10.52A7.84,7.84,0,0,0,72,240a8,8,0,0,0,7.34-4.81l33.59-77.27L144,180.12V232a8,8,0,0,0,16,0V176a8,8,0,0,0-3.35-6.51l-37.2-26.57L132.88,112c2.64,2.44,5.26,5.07,8,7.84C155.05,134.19,172.69,152,208,152a8,8,0,0,0,0-16Z"/></symbol><symbol id="xj-swim" viewBox="0 0 256 256"><path d="M144,72a32,32,0,1,1,32,32A32,32,0,0,1,144,72Zm66.89,112.19c-31.83,26.39-53.72,14.51-79.07.74-26.61-14.44-56.76-30.81-96.93,2.49a8,8,0,1,0,10.22,12.31c31.83-26.39,53.72-14.5,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,0,0-10.22-12.32Zm-176-36.76a8,8,0,1,0,10.22,12.31c31.83-26.38,53.72-14.5,79.07-.74,15.11,8.2,31.35,17,49.93,17,14.14,0,29.64-5.11,47-19.5a8,8,0,1,0-10.22-12.31,75.79,75.79,0,0,1-19.28,12.06l-53.84-53.82A103.34,103.34,0,0,0,64.24,72H40a8,8,0,0,0,0,16H64.24a87.66,87.66,0,0,1,41.88,10.56L76.49,128.17C63.82,129.36,50.07,134.84,34.89,147.42Z"/></symbol><symbol id="xj-stairs" viewBox="0 0 256 256"><path d="M40 208V172H88V132H136V92H184V52H216V208Z" stroke="currentColor" stroke-width="16" stroke-linejoin="round"/></symbol><symbol id="xj-row" viewBox="0 0 256 256"><circle cx="92" cy="50" r="27"/><path d="M86 98 76 158 128 128 172 168M88 104 168 110M152 94V126M182 130 198 176M28 204H228" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></symbol><symbol id="xj-rope" viewBox="0 0 256 256"><circle cx="128" cy="72" r="23"/><path d="M128 112V158L106 204M128 158 150 204M128 116 84 140M128 116 172 140" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><path d="M84 140C10 120 32 20 128 20S246 120 172 140" fill="none" stroke="currentColor" stroke-width="12" stroke-linecap="round"/></symbol></svg>`);

// scrolls a chat or a page so that the thing a scene is about is in sight
let turn = 0; RESET.push(() => { turn += 1; });
const look = (box, f, up = 130) => { const me = turn; [30, 160, 420].forEach((ms) => setTimeout(() => { if (me !== turn) return; const b = $(box, app), e = b && f(b); if (e) b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - up; }, ms)); };
const last = () => $$('.btn', sheet).at(-1).click(), soon = (fn, ms = 150) => { const me = turn; setTimeout(() => { if (me === turn) fn(); }, ms); };

export const more = ({ tap, type, hold, see }) => {
  const talk = (f, up) => look('#chat .talk', f, up), M = (fn, z = {}) => () => { Object.assign(Z, z); openChat('Maya'); fn?.(); }, G = (fn, z = {}) => () => { Object.assign(Z, z); openChat('December Reps'); fn?.(); };
  const top = () => talk((b) => $('h3', b), 20), say = (t) => { type('Message', t); tap('Send message'); }, text = (t) => (b) => $$('.msg', b).find((m) => m.textContent.includes(t));
  const feed = (fn, z = {}) => () => { Object.assign(Z, z); go('community'); fn?.(); }, race = (fn, z = {}) => () => { Object.assign(Z, z); go('community'); tap('Challenges'); fn?.(); }, comm = (fn, z = {}) => feed(() => { tap('Comments, 7'); fn?.(); }, z), post = (fn, z = {}) => feed(() => { tap('New post'); fn(); }, z), make = (fn, z = {}) => race(() => { tap('New challenge'); fn(); }, z);
  const twin = () => CLIENTS.push({ ...by('Grace Lindholm'), n: 'Grace Bell', mail: 'grace.bell@postbox.ca', tags: [] }), typed = (from, v) => { tap(from); type('Type the date', v); tap('Set'); };
  const cardio = () => { [['Stationary Bike', ['Quads']], ['Rowing Machine', ['Back']], ['Stair Climber', ['Glutes']], ['Incline Walk', ['Glutes']], ['Easy Run', ['Calves']], ['Jump Rope', ['Calves']], ['Lap Swimming', ['Back']], ['Farmer Carry', ['Forearms'], { pic: 'db' }], ['Battle Ropes', ['Shoulders'], { video: true }]].forEach(([n, mus, o], i) => EXES.push({ id: `xj${i}`, n, type: 'Cardio', mus, eq: [], tags: ['Cardio'], at: 0, ...o })); openLib('exercises'); tap('Filter by tag', 'Cardio'); close(); };
  return [
    ['More', 'Chat with a client', [
      ['j-top', 'The start of a chat', 'Days, messages in a row, a reaction, a thread, a quote and a voice note', M(() => top()), []],
      ['j-mid', 'Further down the chat', 'An unsent message, a video, a link and an edited message', M(() => talk((b) => $('.goneb', b), 20)), []],
      ['j-day', 'A chat from last week', 'Older days show their date', () => openChat('Leila'), []],
      ['j-read', 'Inbox after opening two chats', 'Maya and December Reps are no longer marked as new', () => { openChat('Maya'); openChat('December Reps'); go('inbox'); }, []],
      ['j-sendas', 'Answering a shared chat as yourself', 'The line under the choice says whose name she sees', () => { openChat('Sofia'); tap('You'); }, []],
      ['j-sent', 'A message just sent', 'It is there at once', M(() => say('Friday at six works. I will move your session.')), []],
      ['j-draft', 'Text you did not send', 'Still in the box after you leave the chat and come back', M(() => { type('Message', 'Friday works. Shall we say'); go('inbox'); openChat('Maya'); }), []],
      ['j-sendph', 'A photo is going out', '', M(() => tap('Send a photo or video', 'Choose a photo'), { going: true }), []],
      ['j-sendvid', 'A video is going out', '', M(() => tap('Send a photo or video', 'Choose a video'), { going: true }), []],
      ['j-menu2', "The menu on a client's message", 'Reply, thread and copy. Edit and unsend are only for your own', M(() => hold('Should I bump')), []],
      ['j-menuold', 'Your own message after a day', 'Edit and Unsend are gone after 24 hours', M(() => { chat('Maya Okafor').l[1].old = true; hold('Great walk'); top(); }), []],
      ['j-react', 'You added the same reaction', 'Yours is plum. Another tap takes it away', M(() => { tap('❤️, 1 reaction'); top(); }), []],
      ['j-rxfail', 'A reaction in a chat is not saved', '', M(() => { hold('Can we talk'); tap('👍'); }, { rx: true }), []],
      ['j-emofind', 'Searching an emoji', 'The × empties the search', M(() => { hold('Can we talk'); tap('Choose another emoji'); type('Search', 'th'); }), []],
      ['j-emotab', 'Jumping to a group of emojis', '', M(() => { hold('Can we talk'); tap('Choose another emoji', 'Symbols'); soon(() => { sheet.scrollTop = 1e4; }); }), []],
      ['j-copied', 'A message is copied', '', M(() => { hold('Can we talk'); tap('Copy'); }), []],
      ['j-edempty', 'Editing a message to nothing', 'Save stays grey', M(() => { hold('Great walk'); top(); tap('Edit'); type('Message text', ''); }), []],
      ['j-edbusy', 'An edit is being saved', '', M(() => { hold('Great walk'); top(); tap('Edit'); type('Message text', 'Great walk this morning, Maya!'); last(); }, { hold: true }), []],
      ['j-edited', 'A message is edited', 'It says so under the message', () => { openChat('Priya'); hold('That is the one'); tap('Edit'); type('Message text', 'That is the one that counts. Eat well today, Priya.'); last(); }, []],
      ['j-edfail', 'An edit is not saved', 'The window stays open with your text', () => { Z.editm = true; openChat('Priya'); hold('That is the one'); tap('Edit'); type('Message text', 'That is the one that counts. Eat well today, Priya.'); last(); }, []],
      ['j-unask', 'Before a message is unsent', '', () => { openChat('Priya'); hold('That is the one'); tap('Unsend'); }, []],
      ['j-undone', 'A message is unsent', '', () => { openChat('Priya'); hold('That is the one'); tap('Unsend'); last(); }, []],
      ['j-unfail', 'A message is not unsent', '', () => { Z.unsend = true; openChat('Priya'); hold('That is the one'); tap('Unsend'); last(); }, []],
      ['j-link', 'Tapping a link', 'It opens outside the app', M(() => { $('.bub a', app).click(); talk((b) => $('a', b), 260); }), []],
    ]],
    ['More', 'Photos, videos and voice notes', [
      ['j-photo1', 'A photo from the Photos page', 'Full screen, with the date and the count', M(() => tap('Photos', 'Photo from Dec 17')), []],
      ['j-pic', 'A photo in the chat', 'Full screen', M(() => tap('Open the photo')), []],
      ['j-vid', 'A video in the chat', 'Full screen', M(() => tap('Play the video')), []],
      ['j-recpause', 'A recording on pause', 'The red dot rests, and you can go on', M(() => tap('Record a voice note', 'Pause recording')), []],
      ['j-play', 'A voice note is playing', 'Twenty seconds in, at one and a half speed', M(() => { tap('Play voice note', 'Forward 10 seconds', 'Forward 10 seconds', 'Playback speed'); talk((b) => $('.vn2', b), 300); }), []],
      ['j-stop', 'A voice note you stopped', 'It stays where you were, also after you leave the chat', M(() => { tap('Play voice note', 'Forward 10 seconds', 'Forward 10 seconds', 'Forward 10 seconds', 'Playback speed', 'Playback speed', 'Pause voice note'); go('inbox'); openChat('Maya'); talk((b) => $('.vn2', b), 300); }), []],
    ]],
    ['More', 'Threads', [
      ['j-thvoice', 'Thread about a voice note', 'The voice note stands on top', () => threadOf('Maya', 5), []],
      ['j-thphoto', 'Thread about a photo', 'The photo stands on top', () => threadOf('Maya', 12), []],
      ['j-thfilm', 'Thread about a video', 'The video stands on top', () => threadOf('Maya', 8), []],
      ['j-thdays', 'A thread over two days', 'Each day has its own heading', () => { openChat('Maya'); chat('Maya Okafor').l[3].thr.push(['Maya Okafor', 'Did 10% today. Legs are jelly.', '7:20 PM', false, 'Yesterday']); threadOf('Maya', 3); }, []],
      ['j-thalso', 'Also send to conversation', 'Ticked, the reply goes to the chat too', () => { threadOf('Maya', 3); tap('Also send to conversation'); type('Reply', 'Keep the 30 minutes this week.'); }, []],
      ['j-thgoing', 'A reply is going out', '', () => { Z.going = true; threadOf('Maya', 3); type('Reply', 'Keep the 30 minutes this week.'); tap('Send message'); }, []],
      ['j-thshared', 'Thread in a shared chat', 'You always answer under your own name here', () => threadOf('Sofia', 1), []],
    ]],
    ['More', 'Group chat', [
      ['j-early', 'Earlier messages are loading', '', G(() => { tap('Show earlier messages'); talk((b) => b.firstElementChild, 20); }, { going: true }), []],
      ['j-begin', 'The very first message', '', G(() => { CH.load = 2; draw(); talk((b) => b.firstElementChild, 20); }), []],
      ['j-earlyfail', 'Earlier messages do not load', '', G(() => { tap('Show earlier messages'); talk((b) => b.firstElementChild, 20); }, { early: true }), []],
      ['j-gnotes', 'The notes a group gets by itself', 'A workout, cardio, a habit streak and a check-in', G(() => { chat('December Reps').l.splice(3, 0, { k: 'note', t: 'Dana finished Incline Walk!' }, { k: 'note', t: 'Grace logged a new check-in.' }); draw(); talk((b) => b.firstElementChild, 20); }), []],
      ['j-gquote', 'Your reply in a group', 'With the quote, a name, everyone, and edited after', G(() => { hold('Saturday walk'); tap('Reply'); say('@Chloe yes, 8 AM at the park gate. @everyone'); hold('@Chloe yes'); tap('Edit'); type('Message text', '@Chloe yes, 8 AM at the north gate. @everyone'); last(); }), []],
      ['j-gsendfail', 'A group message is not sent', 'Your text is back in the box', G(() => say('See you at eight'), { send: true }), []],
      ['j-gmenu', 'Your own message in a group', 'Edit and unsend', G(() => { say('See you at eight'); hold('See you at eight'); }), []],
      ['j-gmenu2', "A member's message in a group", 'Nothing to report or block for a coach', G(() => hold('Saturday walk')), []],
      ['j-gunsent', 'You unsent a message in a group', '', G(() => { say('See you at eight'); hold('See you at eight'); tap('Unsend'); last(); }), []],
      ['j-gmedia', 'A photo or video for the group', '', G(() => tap('Send a photo or video')), []],
      ['j-gphoto', 'A photo is going to the group', '', G(() => tap('Send a photo or video', 'Choose a photo'), { going: true }), []],
      ['j-grec', 'A voice note for the group', '', G(() => tap('Record a voice note')), []],
      ['j-atn', 'The names get fewer as you type', '', G(() => { type('Message', 'Well done @da'); draw(1); }), []],
      ['j-twin', 'Two members called Grace', 'The first letter of the last name tells them apart', G(() => { chat('December Reps').mem.push('Grace Bell'); type('Message', 'Well done @gr'); draw(1); }), []],
    ]],
    ['More', 'Group settings', [
      ['j-gsetoff', 'The switches the other way', '', G(() => tap('Group settings', 'Completes a workout', 'Completes a cardio', 'Logs a check-in')), []],
      ['j-ghabload', 'Habits of the group are loading', '', G(() => { tap('Group settings'); see('Habit streaks', 200); }, { nohabits: 'load' }), []],
      ['j-gonly', 'Only coaches may post', '', G(() => { tap('Group settings', 'Coach and admin only'); see('Who can post', 260); }), []],
      ['j-gsaving', 'Group settings are being saved', '', G(() => tap('Group settings', 'Save'), { hold: true }), []],
      ['j-gsaved', 'Group settings are saved', 'Only coaches may post now, so your box is still there', G(() => tap('Group settings', 'Coach and admin only', 'Save')), []],
    ]],
    ['More', 'Community feed', [
      ['j-pull', 'Pulling the feed down', 'It looks for new posts', feed(null, { pull: true }), []],
      ['j-feedmore', 'More posts are loading', '', feed(() => { see((v) => $$('.pst', v).at(-1), -60); tap('Load more'); }, { hold: true }), []],
      ['j-posted', 'Your poll is posted', 'It is the first post now, and nobody has voted yet', post(() => { tap('Poll'); type('Post', 'Which morning works for the Saturday walk?'); type('Option 1', '8 AM'); type('Option 2', '9 AM'); tap('Post'); }), []],
      ['j-voted', 'After your vote', 'You can change it or take it back', feed(() => { tap('Hit a new PR', 'Protein goal every day'); see((v) => $('.pollb', v), 170); }), []],
      ['j-liked', 'You liked a post', '', feed(() => tap('Like this post')), []],
      ['j-wow', 'You chose another reaction', 'The three most used stand beside the total', feed(() => { hold('Like this post'); tap('Wow'); }), []],
      ['j-unreact', 'Changing or removing your reaction', 'Press and hold again', feed(() => hold('Remove your reaction')), []],
      ['j-comphoto', 'A photo of a post', 'Full screen, with arrows and the count', feed(() => tap('Open photo 2 full screen')), []],
      ['j-comfilm', 'A video post', '', feed(() => { COM.more = true; paint(); see((v) => $('.filmc', v), 300); }), []],
      ['j-comfilm2', 'The video of a post', 'Full screen', feed(() => { COM.more = true; paint(); tap('Play the video'); }), []],
      ['j-recipe', 'The recipe of a post', '', feed(() => tap('Open the recipe')), []],
    ]],
    ['More', 'Comments', [
      ['j-replies', 'Replies under a comment', 'Two at first', comm(() => tap('Load earlier comments')), []],
      ['j-repliesall', 'All replies of a comment', '', comm(() => tap('Load earlier comments', 'View 2 more replies')), []],
      ['j-commliked', 'You liked a comment', '', comm(() => tap("Like Maya Okafor's comment")), []],
      ['j-commreply', 'Answering a comment', 'The name is filled in', comm(() => tap('Reply to Maya')), []],
      ['j-commedit', 'Editing your comment', '', comm(() => tap('Load earlier comments', 'Edit')), []],
      ['j-commsaving', 'A comment is being saved', '', comm(() => tap('Load earlier comments', 'Edit', 'Save'), { hold: true }), []],
      ['j-commedited', 'Your comment is edited', '', comm(() => { tap('Load earlier comments', 'Edit'); type('Edit your comment', 'Four out of four. So proud of you!'); tap('Save'); }), []],
      ['j-commdel', 'Before a comment is deleted', '', comm(() => tap("Delete Maya Okafor's comment")), []],
      ['j-commat', 'Naming someone in a comment', '', comm(() => type('Add a comment', 'Well done @')), []],
      ['j-commtwin', 'Two clients called Grace in a comment', '', comm(() => { twin(); type('Add a comment', 'Well done @grace'); }), []],
      ['j-commlink', 'A link in a comment', 'It opens outside the app', feed(() => { FEED[0].talk.push({ id: 900, by: 'Dana Whitfield', t: 'I use this rice: https://kitchen.app/sushi-rice', w: '1 hour ago', likes: 0, r: [] }); paint(); tap('Comments, 3'); $('.cmb a', sheet).click(); }), []],
      ['j-commlikefail', 'A like on a comment is not saved', '', comm(() => tap("Like Maya Okafor's comment"), { talk: true }), []],
      ['j-commeditfail', 'An edited comment is not saved', '', comm(() => tap('Load earlier comments', 'Edit', 'Save'), { talk: true }), []],
      ['j-commdelfail', 'A comment is not deleted', '', comm(() => { tap("Delete Maya Okafor's comment"); last(); }, { talk: true }), []],
    ]],
    ['More', 'New post', [
      ['j-photos', 'Photos in a new post', 'Each says its place. Poll, video and recipe rest while there are photos', post(() => tap('Photos')), []],
      ['j-six', 'Six photos is the most', '', post(() => tap('Photos', 'Photos', 'Photos')), []],
      ['j-over', 'Too many photos at once', 'The first six are kept', post(() => tap('Camera', 'Photos', 'Photos')), []],
      ['j-filmatt', 'A video in a new post', 'The × takes it off', post(() => tap('Video')), []],
      ['j-recatt', 'A recipe in a new post', 'The × takes it off', post(() => tap('Recipe', 'Ahi Tuna Poke Bowl')), []],
      ['j-nomeals', 'No meals to share yet', '', post(() => tap('Recipe'), { nomeals: true }), []],
      ['j-poll4', 'A poll with four answers', 'From the third on, an answer can be taken out', post(() => { tap('Poll', 'Add option', 'Add option'); type('Post', 'Which morning works for the Saturday walk?'); type('Option 1', '7 AM'); type('Option 2', '8 AM'); type('Option 3', '9 AM'); }), []],
      ['j-poll1', 'A poll with one answer', '', post(() => { tap('Poll'); type('Post', 'Which morning works for the Saturday walk?'); type('Option 1', '8 AM'); tap('Post'); }), []],
      ['j-postnone', 'Tapping Post with nothing in it', '', post(() => tap('Post')), []],
      ['j-filmbig', 'A video is too big', '', post(() => tap('Video'), { film: 'big' }), []],
      ['j-nophoto', 'No access to the photos', '', post(() => tap('Photos'), { photo: true }), []],
      ['j-novid', 'No access to the videos', '', post(() => tap('Video'), { film: 'no' }), []],
    ]],
    ['More', 'Challenges', [
      ['j-pullrace', 'Pulling the challenges down', 'It looks for changes', race(null, { pull: true }), []],
      ['j-races2', 'Coming and ended challenges', '', race(() => see((v) => $$('.rcc', v)[1], 170)), []],
      ['j-end', 'Before a challenge is ended', '', race(() => tap('End challenge now')), []],
      ['j-ending', 'A challenge is being ended', '', race(() => { tap('End challenge now'); last(); see((v) => $('.rcc .red2', v), 520); }, { hold: true }), []],
      ['j-ended', 'A challenge you ended early', 'Today no longer counts', race(() => { tap('End challenge now'); last(); }), []],
      ['j-racepts', 'Points for macros and for the group chat', '', make(() => { tap('Posted in group chat'); see('Daily macros hit', 120); }), []],
      ['j-racehab', 'Points for habits', 'Tap a habit to change its points', make(() => { tap('Daily steps', 'Meditate'); type('Another habit', 'Protein shake'); tap('Add', 'Daily steps, 5 points'); see('Habit points', 120); }), []],
      ['j-racedates', 'Limit, start and end', 'Starts today and lasts 28 days unless you change it', make(() => soon(() => { sheet.scrollTop = 1e4; })), []],
      ['j-racetype', 'A date that does not exist', 'Pick the day, or type it', make(() => typed('Thu, Dec 17, 2026', '2026-13-40')), []],
      ['j-raceend', 'The end is before the start', '', make(() => { type('Title', 'January Steps'); typed('Thu, Jan 14, 2027', '2026-12-10'); tap('Create challenge'); soon(() => { sheet.scrollTop = 1e4; }); }), []],
      ['j-raceway', 'No way to earn points', '', make(() => { type('Title', 'January Steps'); tap('Workout completed', 'Cardio completed', 'Daily nutrition logged', 'Daily macros hit', 'Create challenge'); }), []],
      ['j-creating', 'A challenge is being made', '', make(() => { type('Title', 'January Steps'); tap('Create challenge'); }, { hold: true }), []],
      ['j-created', 'A challenge is made', 'Everyone with the tag is in it', make(() => { type('Title', 'January Steps'); type('Goal and rules', 'Eight thousand a day, all month.'); tap('Create challenge'); }), []],
      ['j-racechat', 'The group chat of a new challenge', 'Made by itself, with the same clients', make(() => { type('Title', 'January Steps'); tap('Create challenge'); soon(() => go('inbox'), 200); }), []],
    ]],
    ['More', 'Small things everywhere', [
      ['j-auto', 'A plan filled by itself', 'Breakfast, lunch, snack and dinner for every day. Three days that come back in turn', () => { openPlan(by('Maya'), PLANS(by('Maya'))[0].id); tap('Auto-generate plan', 'Generate'); see('Breakfast', 200); }, []],
      ['j-hips', 'Mobility for a sore lower back', 'It also looks at hips, hamstrings and glutes', () => { Z.hips = true; openClient('Maya', 'profile'); tap('Pain & mobility'); see('Lower back', 200); }, []],
      ['j-fold', 'One section open, the others closed', 'The phone remembers it', () => { openClient('Maya', 'profile'); tap('Stats'); see('Stats', 150); }, []],
      ['j-filton', 'Filters closed, one still on', 'The row says which, and the × clears it', () => { go('clients'); tap('Filters', 'Hitting protein', 'Filters'); }, []],
      ['j-nochart', 'A chart without numbers', '', () => { openClient('Ruth', 'progress'); see('Weight', 300); }, []],
      ['j-cardio', 'Pictures of cardio exercises', 'Each kind has its own. An own picture or a video comes first', () => cardio(), []],
      ['j-cardio2', 'More pictures of cardio exercises', 'Rope, swimming, rowing, stairs and bike', () => { cardio(); see('Jump Rope', 250); }, []],
      ['j-exfilm', 'The video of an exercise', 'Full screen, with its name', () => { openLib('exercises'); tap('Play the video of Back Squat'); }, []],
    ]],
  ];
};
