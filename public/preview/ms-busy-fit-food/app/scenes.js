// Every new screen, numbered, and how to get there. The overview page and the checks use the same list.
import { $, $$ } from './stage.js';
import { S, ACT, OPEN, go, changed, shut, toast, undo } from './core.js';
import { L, TODAY, ofFood, ofMeal, ofQuick, add, dayLog, seed } from './log.js';
import { GOAL } from './data.js';
import { A, setPlate, setMake } from './add.js';
import { scene, C } from './cycle.js';
import { setQuiz } from './period.js';
import { fresh } from './run.js';
import { shopFor } from './food.js';
const at = (id, y) => { const e = typeof y === 'string' ? $(y, $(`#${id}`)) : null, v = $(`#${id}`); v.scrollTop = e ? e.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 96 : y || 0; };
const see = (id, y) => { S.trail = ['today']; go(id, { still: true }); changed(); if (y) at(id, y); }, tab = (id, y) => { go(id, { still: true }); changed(); if (y) at(id, y); };
const sheetTo = (y) => { const b = $('.modal .body'); b.scrollTop = typeof y === 'number' ? y : $(y, b).offsetTop - 60; };
const lunchOn = () => { L.log[TODAY] = [ofMeal(0, 'crepes'), ofFood(0, 'chai', 0, 1), ofFood(1, 'roti', 1, 2), ofFood(1, 'moong', 0, 1), ofFood(1, 'bhindi', 0, 1, 'tsp')]; };
const plate = (o = {}) => { setPlate({ slot: 3, tray: [ofFood(3, 'roti', 1, 2), ofFood(3, 'moong', 0, 1)], ...o }); see('add'); };
const wholeDay = () => { L.log[TODAY] = [ofMeal(0, 'crepes'), ofFood(0, 'chai', 0, 1), ofMeal(1, 'poke'), ofFood(2, 'almonds', 0, 1), ofFood(2, 'banana', 0, 1), ofMeal(3, 'chicken')]; };
export const LIST = [
  ['Food', 'Everyday logging', [
    ['today', 'Today', 'What she has eaten, the next planned meal with "Ate it", and one button to log food or snap a meal.', () => tab('today', '.daily')],
    ['diary', 'Food diary', 'The new Nutrition tab, for a client on Hybrid. Your planned meals stand there as suggestions until she logs something.', () => { lunchOn(); tab('nutrition'); }],
    ['diary2', 'The rest of the day', 'Fibre, your guidelines, the four meals, copy yesterday and "Finish day".', () => { lunchOn(); tab('nutrition', '[data-end]'); }],
    ['plan', 'Meal plan mode', 'For clients who follow the plan: every meal has a tick, a swap button and "Add food".', () => { L.mode = 'plan'; L.log[TODAY] = [ofMeal(0, 'crepes')]; tab('nutrition', '[data-slots]'); }],
    ['flex', 'Flexible macros mode', 'For clients who left the plan: targets and an empty diary, no suggestions.', () => { L.mode = 'flex'; L.log[TODAY] = [ofFood(0, 'egg', 0, 2), ofFood(0, 'roti', 1, 1), ofFood(0, 'chai', 0, 1)]; tab('nutrition'); }],
    ['another', 'Eating from another day', 'She can tick any meal of this week today, and it still counts as on plan.', () => { tab('nutrition'); OPEN.another(); }],
    ['swipe', 'Fix a mistake', 'Swipe a food to the left to delete it. Every change can be undone for 5 seconds.', () => { lunchOn(); tab('nutrition', '[data-slots]'); const i = $$('#nutrition .item')[3]; i.classList.add('out'); i.style.transform = 'translate3d(-92px,0,0)'; }],
    ['finish', 'Finish day', 'The summary, your message, and the points for the challenge.', () => { wholeDay(); L.done.delete(TODAY); tab('nutrition'); Object.assign(GOAL, {}); OPEN.finish(); }],
  ]],
  ['Food', 'Adding food', [
    ['add', 'Add food', 'Opens on what she ate lately. Every + lands in the tray at the bottom, and one tap saves it all.', () => plate()],
    ['search', 'Search', '"Chapati", "phulka" and "roti" all find roti. The purple badge means a coach has checked it.', () => plate({ q: 'dal' })],
    ['none', 'Nothing found', 'Never a dead end: create the food, or add just the calories.', () => { setPlate({ slot: 3, q: 'undhiyu' }); see('add'); }],
    ['serving', 'How much', 'Roti, katori or grams, in halves. Extra oil or ghee is one tap for every curry and sabzi.', () => { setPlate({ slot: 3 }); see('add'); OPEN.food('bhindi'); $('.modal [data-act=oil][data-x=tsp]').click(); }],
    ['quick', 'Quick add', 'For a restaurant meal: a name and the calories are enough.', () => { setPlate({ slot: 3 }); see('add'); OPEN.quick(); }],
    ['scan', 'Barcode', 'Hold a packaged food in front of the camera. If found, it opens the amount.', () => see('scan')],
    ['own', 'Barcode not found', 'She copies the label. The food is hers alone until a coach has checked it.', () => { see('scan'); OPEN.own(); }],
    ['snap', 'Snap a meal', 'One photo of the plate.', () => see('snap')],
    ['seen', 'Check the photo', 'The app guesses, she decides. Nothing is saved before she taps Save.', () => { setPlate({ slot: 1 }); S.trail = ['today', 'snap']; go('snap', { still: true }); ACT.shoot(); go('seen', { still: true }); }],
    ['mine', 'My meals', 'Her own meals, one tap each. Her coach sees them too.', () => { setPlate({ slot: 3, tab: 'My meals' }); see('add'); }],
    ['make', 'Create a meal', 'A big pot of rajma, split into servings, with the totals worked out.', () => { setPlate({ slot: 3 }); setMake({ name: "Mom's rajma", type: 'Dinner', makes: 4, note: '', items: [ofFood(3, 'rajma', 0, 4), ofFood(3, 'rice', 0, 4), ofFood(3, 'raita', 0, 2)] }); see('make'); }],
  ]],
  ['Food', 'Around the diary', [
    ['item', 'One logged food', 'Change the amount, comment, move, copy, share or delete.', () => { lunchOn(); tab('nutrition'); OPEN.item(dayLog().find((x) => x.meal).id); sheetTo('.acts2'); }],
    ['comment', 'Comment for the coach', 'It stays with the food and never goes into the chat.', () => { L.day = 16; tab('nutrition'); OPEN.comment(dayLog(16).find((x) => x.talk).id); }],
    ['recipe', 'Recipe with "Log this"', 'The recipe page can log any number of servings.', () => { tab('nutrition'); OPEN.recipe(1); }],
    ['progress', 'Progress', 'Average calories and protein against the target, with her weight beside it.', () => tab('progress', '[data-nut]')],
    ['calendar', 'Calendar', 'Full dot: on target. Half: logged. Empty: not logged. A tap opens that day.', () => { tab('calendar'); $('#calendar [data-x="2026-12-14"]').click(); }],
    ['race', 'Challenge', "Today's points from food, next to the workout points.", () => see('race', '[data-pt]')],
    ['nset', 'Nutrition settings', 'Ounces, reminders and meal times.', () => { see('settings'); OPEN.nset(); }],
  ]],
  ['Food', 'Kept from the app today', [
    ['swap', 'Swap a meal', 'All the filters are still here: meal type, cuisine, protein and similar calories.', () => { tab('nutrition'); OPEN.swap(1); ACT.filters(null, $('.modal [data-act=filters]')); }],
    ['either', "Your coach's choice", 'When you give two meals to choose from, she ticks one. Ticking the other replaces it, so only one counts.', () => { L.mode = 'plan'; L.log[TODAY] = [ofMeal(0, 'crepes'), ofMeal(1, 'poke'), ofMeal(2, 'smoothie'), ofMeal(3, 'salmon')]; tab('nutrition', '.meal:nth-child(3)'); }],
    ['choose', 'The choice on Today', 'The next meal shows both, and she picks from there.', () => { L.log[TODAY] = [ofMeal(0, 'crepes'), ofMeal(1, 'poke'), ofMeal(2, 'smoothie')]; tab('today', '.daily'); OPEN.choose(3); }],
    ['shop', 'Grocery list', 'Any day or week of the plan, for as many people as she cooks for.', () => see('grocery')],
    ['shop2', 'Choose what to shop for', 'Whole days on or off, or single meals. Where you gave a choice, she picks the one she will cook.', () => { see('grocery'); shopFor({ days: [3] }); $('#grocery [data-act=gon][data-x="1"]').click(); at('grocery', '[data-gp]'); }],
    ['pills', 'Supplements', 'Your note stands under each one, with the last seven days.', () => { lunchOn(); tab('nutrition', '[data-sup]'); }],
    ['nomeals', 'Targets, but no meals yet', 'She sees her targets and can log food. The meal library is open.', () => { L.plan = 'targets'; L.log[TODAY] = [ofFood(0, 'egg', 0, 2), ofFood(0, 'chai', 0, 1)]; tab('nutrition'); }],
    ['noplan', 'No plan yet', 'For a new client, before you set anything.', () => { L.plan = 'none'; L.log = { [TODAY]: [ofFood(0, 'egg', 0, 2), ofFood(0, 'chai', 0, 1)] }; L.done.clear(); tab('nutrition'); }],
  ]],
  ['Cycle', 'Getting started', [
    ['offer', 'The question', 'Asked once, on Today, only to female clients.', () => { scene('setup'); tab('today', '[data-cyc]'); }],
    ['consent', 'Before it starts', 'What is kept, who sees it, and that she can delete it.', () => { scene('setup'); setQuiz({ i: 0 }); see('csetup'); }],
    ['type', 'Her cycle type', 'Irregular cycles, birth control and perimenopause are choices of their own.', () => { scene('setup'); setQuiz({ i: 1, ok: true, profile: 'regular' }); see('csetup'); }],
    ['when', 'Her last period', 'A tap on the calendar, or "I don\'t remember".', () => { scene('setup'); setQuiz({ i: 2, ok: true, profile: 'regular', last: '2026-12-09' }); see('csetup'); }],
    ['length', 'How long it usually is', 'A guess is fine. Her own cycles replace it.', () => { scene('setup'); setQuiz({ i: 3, ok: true, profile: 'regular' }); see('csetup'); }],
    ['sees', 'What her coach sees', 'A summary is chosen from the start. She can change it any time.', () => { scene('setup'); setQuiz({ i: 4, ok: true, profile: 'regular' }); see('csetup'); }],
    ['health', 'Apple Health', 'Only period flow and symptoms, both ways.', () => { scene('setup'); setQuiz({ i: 5, ok: true, profile: 'regular', last: '2026-12-09' }); see('csetup'); }],
  ]],
  ['Cycle', 'Every day', [
    ['ctoday', 'On Today', 'The day of her cycle, and one tap when her period starts.', () => { scene('day9'); tab('today', '[data-cyc]'); }],
    ['feel', 'How do you feel?', 'One tap is mild, two moderate, three severe.', () => { scene('period'); tab('today', '[data-cyc]'); OPEN.feel(); }],
    ['cycle', 'Her cycle', 'Every day is a small plate, coloured by phase. The big one is today.', () => { scene('day9'); see('cycle'); }],
    ['cycle2', 'During her period', 'Flow for today, symptoms, and the end of her period.', () => { scene('period'); see('cycle', '.nextp'); }],
    ['months', 'Month and past cycles', 'Filled days are logged, dotted days are only expected.', () => { scene('both'); see('cycle', '.cgrid'); }],
    ['patterns', 'Patterns', 'Appears after three cycles.', () => { scene('day9'); see('cycle', '.hist'); }],
    ['cday', 'One day', 'Edit it, or ask her coach about it.', () => { scene('day9'); see('cycle'); OPEN.cycday('2026-12-09'); }],
    ['fix', 'Change a period', 'First day, last day, save. Everything is worked out again.', () => { scene('day9'); see('cycle'); OPEN.fixperiod('2026-12-09'); }],
    ['late', 'When it is late', 'One quiet line, a week after it was expected. No notification.', () => { scene('late'); tab('today', '[data-cyc]'); }],
    ['irregular', 'Irregular cycles', 'No guesses and no phases, only the days since the last bleed.', () => { scene('irregular'); see('cycle'); }],
  ]],
  ['Cycle', 'In the rest of the app', [
    ['weight', 'Weight', 'Her period lies behind the line, so a jump explains itself.', () => { scene('premenstrual'); tab('progress'); }],
    ['weighin', 'After a weigh-in', 'Only when the weight is up on these days.', () => { scene('premenstrual'); tab('progress'); OPEN.log(); for (let i = 0; i < 18; i++) ACT.st(1); ACT.savelog(); }],
    ['checkin', 'Check-in', 'Her day is shown before she answers.', () => { scene('premenstrual'); see('form'); }],
    ['ccal', 'Calendar', 'Period days are tinted, expected days dotted.', () => { scene('both'); tab('calendar'); $('#calendar [data-x="2026-12-02"]').click(); }],
    ['why', 'Swapping an exercise', 'The app asks why, which is new, and "Period symptoms" is one of the reasons.', () => { scene('period'); $('#today [data-act=start]')?.click(); setTimeout(() => { OPEN.exswap(); $('.modal [data-x="Period symptoms"]').click(); }, 700); }],
    ['card', 'Ask the coach', 'The day goes into the chat, with only what she chose to share.', () => { scene('period'); see('cycle'); ACT.askcoach('2026-12-16'); }],
    ['bell', 'The only alert', 'In her bell, two days before. Never on the lock screen.', () => { scene('premenstrual'); tab('today'); OPEN.news(); }],
    ['cset', 'Cycle settings', 'What her coach sees, who looked, and delete everything.', () => { scene('day9'); see('cset'); }],
    ['wipe', 'Delete everything', 'She types DELETE. It is gone for good.', () => { scene('day9'); see('cset'); OPEN.wipe(); }],
  ]],
];
export const FLAT = LIST.flatMap(([part, group, l]) => l.map(([id, name, text, run]) => ({ part, group, id, name, text, run }))).map((s, i) => ({ ...s, n: i + 1 }));
export function play(id) { const s = FLAT.find((x) => x.id === id || `${x.n}` === id); if (!s) return; fresh('today'); const live = S.live; S.live = false; s.run(); S.live = live; }
