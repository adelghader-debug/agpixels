// The welcome tour: every stop goes to its screen and lights up the thing it is about. The stops about food are new, the ones about the cycle are only for clients who track it.
import { $, $$, calm } from './stage.js';
import { S, app, ACT, OPEN, RESET, views, go, icon, btn, ask, shut, toast } from './core.js';
import { L, TODAY } from './log.js';
import { shows } from './period.js';
const T = [
  ['today', '', 'Your day, on one screen', 'Everything for today lives on this tab. We will go through each part.'],
  ['today', '.say', "Today's sessions", "Every workout scheduled for today. Tap See exercises to read your coach's notes, then Start workout. A finished one shows See summary instead."],
  ['today', '.daily', 'What is left for today', 'Calories and protein so far, next to your target. Tap them to open your diary, or tap Log food.', 1],
  ['today', '[data-hb]', 'Habits', 'Your daily habits from your coach. Tap the circle to tick one off. Food habits tick themselves, and water habits open a glass that fills as you drink.', 1],
  ['today', '.cyc', 'Your cycle', 'The day you are on, and one tap to log that your period started or how you feel.', 2],
  ['today', '.note', 'Notes from your coach', 'When your coach leaves you a note it shows here. Tap it to reply in your chat.'],
  ['calendar', '.banner', 'See the week ahead', 'Workouts, cardio, photo days and check-ins laid out by day.'],
  ['calendar', '.seg', 'Pick a day, week or month', 'Use the arrows to move through time and switch between Day, Week and Month views.'],
  ['calendar', '.pick', "The day's tasks", 'Everything planned for the selected day is listed here. Tap Reschedule on a workout to move it to another day.'],
  ['nutrition', '.dd', 'Your food diary', 'One page for every day. Use the arrows to look back a week, or ahead to the meals your coach planned.', 1],
  ['nutrition', '.rings3', 'Calories and macros', 'Your targets for the day, and how much of each you have logged. The rings fill as you log.', 1],
  ['nutrition', '[data-sup]', 'Supplements', 'Supplements your coach recommends. Tick each one daily so your coach can see you are taking them.'],
  ['nutrition', '.meal .tk', 'The tick on a meal', 'Eaten what your coach planned? One tap logs it. Tap the picture for the recipe, or swap it for another one that fits.', 1],
  ['nutrition', '.meal .more:last-child', 'Add food', 'Ate something else? Search it, scan the barcode, or take a photo. What you eat often is always on top.', 1],
  ['nutrition', '.lists [data-go=grocery]', 'Grocery list', 'Builds a shopping list from your meal plan. Pick the days or meals to include and how many people you are cooking for.'],
  ['nutrition', '[data-end] .btn.xl', 'Finish your day', 'Tap it after your last meal to lock in your points. If you forget, the day closes by itself.', 1],
  ['cycle', '.loop', 'Your cycle, day by day', 'Every plate is one day. Tap one to see what you logged, and below it your past cycles and patterns.', 2],
  ['progress', '', 'Watch it add up', 'Weight, measurements, photos and how you are feeling, all in one place for you and your coach.'],
  ['progress', '.curve', 'Log your weight', 'Your current weight, the change since you started, and the trend. Tap Log to add a new entry.'],
  ['progress', '[data-tape]', 'Log measurements', 'Body measurements with the change since last time. Tap Log to enter new ones.'],
  ['progress', '[data-pain]', 'Report pain', 'Sore knee, tight back? Tap Report so your coach can adapt your training before it becomes a problem.'],
  ['progress', '.nophoto', 'Progress photos', 'Upload or take front, side and back photos. The guided mode shows you how to stand and lines you up with a reference figure.'],
  ['community', '', 'You are not training alone', 'The community feed and your messages share this tab.'],
  ['community', '.post', 'The feed', 'Posts from your coach and the community, plus challenges. React, comment, and share your own wins.'],
  ['community', '.seg button:last-child', 'Messages', 'Your private chat with your coach and any group chats you are in. Check-in reminders and replies to notes land here.'],
];
const el = document.createElement('div'); el.className = 'tour'; el.hidden = true; el.innerHTML = '<i class="hole"></i><div class="tcard" role="dialog" aria-label="Welcome tour"><p class="mut"></p><h2></h2><p class="tb"></p><div class="acts"></div></div>'; app.append(el);
let l = [], i = 0; const card = $('.tcard', el), hole = $('.hole', el);
function show() {
  const [id, sel, t, b] = l[i]; if (S.view !== id) { S.trail = []; if (id === 'nutrition') L.day = TODAY; go(id, { still: true }); } const v = views[id], x = sel && $(sel, v); v.scrollTop = 0;
  if (x) { const r0 = x.getBoundingClientRect(), a = app.getBoundingClientRect(), y = (r0.top - a.top) / S.z, h = r0.height / S.z; if (y + Math.min(h, 200) > S.H * 0.52 || y < 60) v.scrollTop = Math.max(0, y - 100); }
  requestAnimationFrame(() => {
    const a = app.getBoundingClientRect(), r = x && x.getBoundingClientRect(), y = r ? (r.top - a.top) / S.z : 0, h = r ? Math.min(r.height / S.z, S.H * 0.46) : 0; const x0 = r ? Math.max(6, (r.left - a.left) / S.z - 6) : 0, x1 = r ? Math.min(S.W - 6, (r.right - a.left) / S.z + 6) : 0; hole.style.cssText = r ? `left:${x0}px;top:${y - 6}px;width:${x1 - x0}px;height:${h + 12}px` : 'left:50%;top:-20px;width:0;height:0';
    $('.mut', card).textContent = `${i + 1} of ${l.length}`; $('h2', card).textContent = t; $('.tb', card).textContent = b; $('.acts', card).innerHTML = `${btn('g', i ? 'Back' : 'Skip', `data-act="${i ? 'tourgo' : 'tourend'}" data-x="-1"`)}${btn('w', i === l.length - 1 ? 'Done' : 'Next', 'data-act="tourgo" data-x="1"')}${i ? `<button class="ib flat" data-act="tourend" aria-label="Skip the tour">${icon('x')}</button>` : ''}`;
    const low = r && y > S.H * 0.5; card.style.cssText = low ? `bottom:${S.H - y + 20}px` : r ? `top:${Math.min(y + h + 22, S.H - card.offsetHeight - 24)}px` : 'top:34%'; if (!calm.matches && S.live) card.animate([{ opacity: 0, translate: '0 10px' }, { opacity: 1, translate: '0 0' }], 260);
  });
}
export function tour(at = 0, fresh = false) { shut(); l = T.filter(([, , , , k]) => (k === 2 ? shows() : fresh ? k === 1 : true)); i = Math.min(at, l.length - 1); el.hidden = false; app.classList.add('touring'); show(); }
export const stops = () => T.filter(([, , , , k]) => k !== 2 || shows()).map((x) => x[2]);
const end = () => { el.hidden = true; app.classList.remove('touring'); };
Object.assign(ACT, { tour: () => tour(), tournew: () => tour(0, true), tourgo: (x) => { i += +x; if (i >= l.length) { end(); S.trail = []; go('today'); toast("You're all set"); return; } show(); }, tourend: () => { end(); S.trail = []; if (S.view !== 'today') go('today'); toast('You can replay it in Settings'); } });
/* clients who had the app before: once, after the update */
OPEN.whatsnew = () => ask(`<h2>Your app has new parts</h2><ul class="pts news3">${[['bowl', 'A food diary', 'Log anything you eat, not only your plan.'], ['barcode', 'Scan or snap', 'A barcode or a photo fills it in for you.'], ...(shows() ? [['drop', 'Your cycle', 'So your coach reads your weight the right way.']] : [])].map(([a, t, x]) => `<li><span class="ic">${icon(a)}</span><p><b>${t}</b>${x}</p></li>`).join('')}</ul>${btn('w xl', 'Show me around', 'data-act="tournew"')}${btn('g xl', 'Not now', 'data-act="shut"')}`);
RESET.push(end);
