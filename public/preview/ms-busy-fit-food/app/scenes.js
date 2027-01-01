// Every screen, numbered, how to get there, and which numbers of the master checklist it shows. The overview page and the checks use the same list.
import { $, $$ } from './stage.js';
import { S, ACT, OPEN, go, changed, shut, toast } from './core.js';
import { PLAN10 } from './data.js';
import { UNIT, makeFood } from './foods.js';
import { L, TODAY, ofFood, ofMeal, ofMine, ofQuick, dayLog, setPlan, setMeal, coachMeal } from './log.js';
import { A, setPlate, setMake } from './add.js';
import { scene, C } from './cycle.js';
import { setQuiz } from './period.js';
import { fresh } from './run.js';
import { shopFor, setLib } from './food.js';
import { setForm, NS } from './more.js';
import { noTape } from './progress.js';
import { tour, stops } from './tour.js';
import { setEnter } from './enter.js';
import { at, see, tab, sheetTo, tap } from './to.js';
import { MORE as XA } from './x-a.js';
import { MORE as XB } from './x-b.js';
import { MORE as XC } from './x-c.js';
import { MORE as XD } from './x-d.js';
import { MORE as XE } from './x-e.js';
import { MORE as XF } from './x-f.js';
import { MORE as XN } from './x-n.js';
import { MORE as XL } from './x-l.js';
import { MORE as XK } from './x-k.js';
const F = (s, f, k = 0, n = 1, o = 'none', x) => ofFood(s, f, k, n, o, x);
const lunchOn = () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), F('Lunch', 'roti', 1, 2), F('Lunch', 'moong'), F('Lunch', 'bhindi', 0, 1, 'tsp')]; };
const wholeDay = () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), ofMeal('Lunch', 'poke'), F('Pre-workout', 'almonds'), F('Pre-workout', 'banana'), ofMeal('Dinner', 'chicken')]; };
const plate = (o = {}) => { setPlate({ slot: 'Dinner', tray: [F('Dinner', 'roti', 1, 2), F('Dinner', 'moong')], ...o }); see('add'); };
const onDay = (n, y) => { L.day = n; tab('nutrition', y); }, find = (q, o = {}) => { setPlate({ slot: 'Dinner', q, ...o }); see('add'); };
const cyc = (s, y) => { scene(s); see('cycle', y); }, ctoday = (s) => { scene(s); tab('today', '[data-cyc]'); }, quizAt = (o) => { scene('setup'); setQuiz({ ok: true, profile: 'regular', ...o }); see('csetup'); };
const swapper = (ref = '1', day) => { if (day) L.day = day; tab('nutrition'); OPEN.swap(ref); };
const calOn = (d) => { tab('calendar'); $(`#calendar .grid [data-x="${d}"]`)?.click(); };
const door = (id, o = {}) => () => { setEnter(o); S.trail = []; go(id, { still: true }); S.trail = []; }, setup = (step, o = {}) => door('setup1', { step, ...o }), BODY = { sex: 'Female', dd: 14, mm: 5, yy: 1991, ft: '5', inch: '6', kg: '154' };
export const LIST = [
  ['Food', 'Everyday logging', [
    ['today', 'Today', 'The order you asked for: training, food, habits, then the rest. What she ate stands next to her target.', () => tab('today'), [110, 342, 351, 357]],
    ['today2', 'Food on Today', 'The next planned meal with "Ate it", and one button to log food or snap a meal. The card always opens today.', () => tab('today', '.daily'), [107, 113]],
    ['ateit', '"Ate it" can be undone', 'A second tap on "Eaten" takes the meal off again.', () => { tab('today', '.daily'); $('#today [data-act=ateit]')?.click(); }, [106]],
    ['diary', 'Food diary', 'The new Nutrition tab. Protein, carbs and fat are rings, and the planned meals stand below them.', () => { lunchOn(); tab('nutrition'); at('nutrition', 0); }, [20, 21, 105, 113, 116]],
    ['diary2', 'The meals of the day', 'The coach\'s own meal names and order, the planned total, and how many are logged. What she finished is one line, and a tap opens it again.', () => { lunchOn(); tab('nutrition', '[data-planhd]'); }, [4, 5, 12, 14, 17, 27, 108]],
    ['diary3', 'End of the day', 'Copy yesterday, save as meal and "Finish day". Below it the supplements, which can be folded.', () => { lunchOn(); tab('nutrition', '[data-end]'); }, [22, 23, 109, 133]],
    ['plan', 'Meal plan mode', 'For clients who follow the plan: every meal has a tick, a swap button and "Add food".', () => { L.mode = 'plan'; L.log[TODAY] = [ofMeal('Breakfast', 'crepes')]; tab('nutrition', '[data-planhd]'); }, []],
    ['flex', 'Flexible macros mode', 'Targets and an empty diary. No suggestions and no grocery list.', () => { L.mode = 'flex'; L.log[TODAY] = [F('Breakfast', 'egg', 0, 2), F('Breakfast', 'roti', 1), F('Breakfast', 'chai')]; tab('nutrition'); }, [100]],
    ['tomorrow', 'Tomorrow', 'The meals her coach planned. She can open every recipe and swap a meal ahead of time.', () => onDay(18), [1, 2, 3, 24]],
    ['nextweek', 'A day with a different target', 'December 24: another target for that date, one meal taken off and one added by the coach.', () => onDay(24), [6, 7, 19, 112]],
    ['several', 'Several meals in one slot', 'A shake and a meal that both count, and the portion her coach planned.', () => onDay(18, '[data-planhd]'), [8, 15, 16]],
    ['renamed', 'A meal that is no longer in the plan', 'What she logged under an old name stays where she put it.', () => onDay(11, '.meal:last-child'), [9]],
    ['five', 'Another number of meals', 'Every day has as many meals as her coach gave it: five on Sunday, three on Saturday.', () => onDay(20, '[data-planhd]'), [5]],
    ['past', 'A past day', 'It keeps the target it had at that time.', () => onDay(11), [115]],
    ['another', 'Eating from another day', 'She can tick any meal of the plan today, and it shows which day it came from.', () => { tab('nutrition'); OPEN.another(); }, [25]],
    ['fromday', 'Where it came from', 'After the tick, the food says which day of the plan it is from.', () => { tab('nutrition'); OPEN.another(); tap('[data-act=eatfrom]', 1); shut(); at('nutrition', '.meal:nth-child(2)'); }, [25]],
    ['changed', 'A portion outside the plan', 'More than 50 cal away from what her coach planned: it says "changed". Also when she logs it from the recipe.', () => { tab('nutrition'); OPEN.recipe('1'); ACT.serve(0.5); ACT.logmeal(); at('nutrition', '.meal:nth-child(2)'); }, [101]],
    ['flexcal', 'Flexible mode in the calendar', 'No planned meals, only her target.', () => { L.mode = 'flex'; calOn('2026-12-18'); at('calendar', '.floor'); }, [100]],
    ['swipe', 'Fix a mistake', 'Swipe a food to the left to delete it. Every change can be undone for 5 seconds.', () => { lunchOn(); tab('nutrition'); ['Breakfast', 'Lunch'].forEach((n) => ACT.unfold(n)); at('nutrition', '[data-slots]'); const i = $$('#nutrition .item')[3]; i.classList.add('out'); i.style.transform = 'translate3d(-92px,0,0)'; }, []],
    ['goalhit', 'Goal hit', 'Protein counts from 95%. Carbs and fat within the limit also say "Goal hit".', () => { wholeDay(); tab('nutrition'); }, [18, 104, 139]],
    ['finish', 'Finish day', 'The summary, her coach\'s message, the four limits and the points.', () => { wholeDay(); tab('nutrition'); OPEN.finish(); }, [134, 138]],
    ['pickday', 'Pick a day', 'The same small calendar as for moving a workout.', () => { tab('nutrition'); OPEN.pickday(); }, [144]],
  ]],
  ['Food', 'Adding food', [
    ['add', 'Add food', 'What she ate lately is on top. Every + lands in the tray at the bottom, and one tap saves it all.', () => plate(), [87, 109]],
    ['once', 'The other way: logged at once', 'For question 1: every + logs straight away, with Undo.', () => { L.once = true; setPlate({ slot: 'Dinner' }); see('add'); $('#add .fd [data-act=plus]')?.click(); $$('#add .fd [data-act=plus]')[1]?.click(); }, [87]],
    ['search', 'Search', 'Plain dal comes first, then other dals. The purple badge means a coach has checked it.', () => find('dal'), [76, 89, 75]],
    ['brands', 'Brands', 'Brand names appear from two letters.', () => find('fi', { tab: 'Search', kind: 'Brands' }), [79]],
    ['oil', 'Oil and ghee', 'Foods of their own, by the teaspoon.', () => { setPlate({ slot: 'Dinner' }); see('add'); OPEN.food('ghee'); }, [80, 82]],
    ['none', 'Nothing found', 'Never a dead end: create the food, or add just the calories.', () => find('undhiyu'), []],
    ['serving', 'How much', 'Roti, katori or grams, in halves. Extra oil or ghee is one tap for every curry and sabzi.', () => { setPlate({ slot: 'Dinner' }); see('add'); OPEN.food('bhindi'); tap('[data-act=oil][data-x=tsp]'); }, [90]],
    ['chai', 'Chai your way', 'Milk and sugar are choices. Lassi can be sweet or salted.', () => { setPlate({ slot: 'Breakfast' }); see('add'); OPEN.food('chai'); }, [83]],
    ['lassi', 'Lassi your way', 'Sweet, salted or mango.', () => { setPlate({ slot: 'Lunch' }); see('add'); OPEN.food('lassi'); }, [83]],
    ['ownfood', 'A food she made', 'It comes back under Recent, and in search.', () => { L.recent = [makeFood('Homemade paneer', '50 g', 148, 9, 2, 12), ...L.recent]; setPlate({ slot: 'Lunch' }); see('add'); }, [78]],
    ['ounces', 'In ounces', 'With the switch in Settings on, the amounts really change.', () => { UNIT.oz = true; setPlate({ slot: 'Dinner' }); see('add'); OPEN.food('curry'); }, [81]],
    ['recipes', 'Recipes', 'Breakfast, lunch, snack or dinner as a filter.', () => { setPlate({ slot: 'Dinner', tab: 'Recipes', type: 'Dinner' }); see('add'); }, [85]],
    ['recgrams', 'A recipe in grams', 'Servings or grams, for recipes and for her own meals.', () => { setPlate({ slot: 'Dinner', tab: 'Recipes' }); see('add'); OPEN.food('m:salmon'); tap('[data-act=serving]', 1); }, [84]],
    ['quick', 'Quick add', 'For a restaurant meal: a name and the calories are enough.', () => { setPlate({ slot: 'Dinner' }); see('add'); OPEN.quick(); }, []],
    ['sure', '"Is this right?"', 'A very large number is asked about once, also in Quick add.', () => { setPlate({ slot: 'Dinner' }); see('add'); OPEN.quick(); const i = $$('.modal input'); i[0].value = 'Wedding dinner'; i[1].value = '4200'; $$('.modal .btn').at(-1).click(); }, [88]],
    ['scan', 'Barcode', 'Hold a packaged food in front of the camera. If found, it opens the amount.', () => see('scan'), []],
    ['unknown', 'Barcode not found', 'She can add it from the label, or scan again.', () => { see('scan'); ACT.unknown(); }, [86]],
    ['own', 'Add it from the label', 'The food is hers alone until a coach has checked it. She finds it again under Recent and My foods.', () => { see('scan'); OPEN.own(); }, [77, 78]],
    ['snap', 'Snap a meal', 'One photo of the plate.', () => see('snap'), []],
    ['seen', 'Check the photo', 'The app guesses, she decides. Nothing is saved before she taps Save.', () => { setPlate({ slot: 'Lunch' }); S.trail = ['today', 'snap']; go('snap', { still: true }); ACT.shoot(); go('seen', { still: true }); }, []],
    ['replace', 'Change the food itself', 'When a guess or a tap was wrong, not only the amount.', () => { lunchOn(); tab('nutrition'); OPEN.item(dayLog().find((x) => x.food === 'moong').id); }, [92]],
    ['limit', 'A monthly limit', 'Only if you want one.', () => { L.limit = true; see('snap'); ACT.shoot(); }, [93]],
    ['nophoto', 'A photo that did not upload', 'The food is saved, the photo is tried again.', () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Lunch', 'curry', 0, 1, 'none', { nophoto: true }), F('Lunch', 'rice', 0, 1, 'none', { nophoto: true })]; tab('nutrition'); ACT.unfold('Lunch'); at('nutrition', '.meal:has([data-n="Lunch"])'); }, [94]],
    ['night', 'After midnight', 'Between 12 and 3 am the app offers yesterday.', () => { L.night = true; setPlate({ slot: 'Dinner' }); see('add'); }, [97]],
  ]],
  ['Food', 'Her own meals', [
    ['mine', 'My meals', 'One tap each, foods she made herself included. Her coach sees them too.', () => { makeFood('Homemade paneer', '50 g', 148, 9, 2, 12); setPlate({ slot: 'Dinner', tab: 'My meals' }); see('add'); }, [77]],
    ['minefull', 'One of her meals', 'How many servings, fibre, her notes, and Edit or Delete.', () => { setPlate({ slot: 'Dinner', tab: 'My meals' }); see('add'); OPEN.food('my:0'); }, [117, 118, 121, 122, 123]],
    ['make', 'Create a meal', 'A pot of rajma, split into servings, with the totals worked out. A photo taken here goes into this meal.', () => { setPlate({ slot: 'Dinner' }); setMake({ name: "Mom's rajma", type: 'Dinner', makes: 4, note: '', photo: 'stirfry', items: [F('Dinner', 'rajma', 0, 4), F('Dinner', 'rice', 0, 4), F('Dinner', 'raita', 0, 2)] }); see('make'); }, [95, 121]],
    ['savemeal', '"Save as meal"', 'Keeps quick-add items too, and asks the kind of meal, a photo and the servings.', () => { L.log[TODAY].push(F('Lunch', 'roti', 1, 2), F('Lunch', 'moong'), ofQuick('Lunch', 'Pickle', 40)); tab('nutrition'); OPEN.savemeal('Lunch'); }, [124, 125]],
    ['delmine', 'Delete one of her meals', 'What she logged with it stays.', () => { setPlate({ slot: 'Dinner', tab: 'My meals' }); see('add'); OPEN.delmine('0'); }, [118]],
    ['minplan', 'Her meal in the coach\'s plan', 'It carries the label "Your meal".', () => { coachMeal(18, '3.0.0', 'my:0'); onDay(18, '[data-planhd]'); at('nutrition', '.meal:nth-child(4)'); }, [120]],
  ]],
  ['Food', 'Around the diary', [
    ['item', 'One logged food', 'Change the amount, comment, move, copy, share or delete.', () => { lunchOn(); tab('nutrition'); OPEN.item(dayLog().find((x) => x.meal).id); sheetTo('.acts2'); }, []],
    ['slotmore', 'A whole meal', 'Copy or save all of it, from the three dots or by holding its name.', () => { lunchOn(); tab('nutrition'); OPEN.slotmore('Lunch'); }, [103]],
    ['copyslot', 'Copy to another day', 'If that day has other meal names, she picks the meal.', () => { lunchOn(); tab('nutrition'); OPEN.copyslot('Lunch'); }, [96]],
    ['copyname', 'The other day has no such meal', 'Then she says where it goes.', () => { wholeDay(); tab('nutrition'); OPEN.copyslot('Pre-workout'); ACT.todayset('2026-12-12'); ACT.copyto(); }, [96]],
    ['comment', 'Comment for the coach', 'It stays with the food and never goes into the chat.', () => { L.day = 16; tab('nutrition'); OPEN.comment(dayLog(16).find((x) => x.talk).id); }, []],
    ['share', 'Share a food', 'She picks the group and sees the post before it goes out. It counts as a post there.', () => { lunchOn(); tab('nutrition'); OPEN.sharefood(dayLog().find((x) => x.meal).id); ACT.shareto('December Reps'); }, [136, 137]],
    ['shared', 'The shared food in the group', 'Her circle sees the meal with its numbers.', () => { lunchOn(); tab('nutrition'); OPEN.sharefood(dayLog().find((x) => x.meal).id); ACT.shareto('December Reps'); ACT.sharepost(); ACT.chatwith('December Reps'); }, [136]],
    ['progress', 'Progress', 'Average calories and protein, the target of every single day, and her weight beside it.', () => tab('progress', '[data-nut]'), [141]],
    ['calendar', 'Calendar', 'Workouts are circles, food is the white dot, habits the pink one. "What the marks mean" explains each mark.', () => { calOn('2026-12-14'); at('calendar', 0); }, [142, 143, 355, 357]],
    ['calday', 'The food of a day', 'Every planned meal with its calories, and the totals.', () => { calOn('2026-12-19'); at('calendar', '.pick'); }, [68, 69]],
    ['oldfood', 'A day from last month', 'Days older than a week still open their numbers.', () => { tab('calendar'); OPEN.oldfood('2026-12-03'); }, [140]],
    ['race', 'Challenge', 'Today\'s points from food and shared meals, and the four limits. Her total changes at once.', () => { wholeDay(); L.done.add(TODAY); L.shared = 1; see('race', '[data-pt]'); }, [134, 135]],
    ['autohab', 'Habits that tick themselves', '"Log all meals" and "Hit protein" follow the diary.', () => { wholeDay(); see('habits'); }, [126, 127, 348]],
    ['nset', 'Nutrition settings', 'Ounces, reminders and meal times. Reminders stay off until her coach turns them on.', () => { see('settings'); OPEN.nset(); }, [145]],
    ['nsetoff', 'Reminders off', 'How it starts, until her coach turns them on.', () => { NS.on = false; see('settings'); OPEN.nset(); }, [145]],
    ['lock', 'Alerts on the phone', '"Have you logged lunch yet?", "Finish your day" at 8 pm and a new badge. A tap opens the right place.', () => see('lock'), [146, 147, 148]],
    ['export', 'Export her data', 'One file, with the food log. New: the app has no export today.', () => { see('settings'); OPEN.export(); }, [151]],
  ]],
  ['Food', 'Recipe and swap', [
    ['recipe', 'Recipe', 'Opens with the portion her coach planned. Fibre is there too, and an X to close.', () => { L.day = 18; tab('nutrition'); OPEN.recipe('2'); }, [28, 31, 111]],
    ['recipe2', 'Ingredients for 2', 'The amounts and the numbers change with the servings. She picks the meal it goes into.', () => { tab('nutrition'); OPEN.recipe('1'); ACT.serve(1); sheetTo(260); }, [29, 30, 102]],
    ['swap', 'Swap a meal', 'Every choice has its four numbers and the kind of meal. She picks first, then confirms.', () => swapper(), [34, 36, 39, 40, 41, 42, 46, 47]],
    ['swapq', 'Fewer than five that close', 'Then the list widens to 50 cal. A search has an X to clear it.', () => { swapper('3.0.0'); const i = $('.modal .find input'); i.value = 'c'; i.dispatchEvent(new Event('input')); }, [39, 48]],
    ['swapf', 'All the filters', 'All 7 cuisines, all 7 proteins, her own meals and similar calories.', () => { swapper(); ACT.filters(null, $('.modal [data-act=filters]')); }, [37, 38, 119]],
    ['swapmine', 'Her own meals in the swap list', 'With the same calorie rule.', () => { L.mine.push({ name: 'Palak paneer with roti', type: 'Dinner', makes: 1, times: 3, items: [F('Dinner', 'palak'), F('Dinner', 'roti', 1, 2)] }); swapper('3.0.0'); tap('[data-act=minesw]'); }, [119, 39]],
    ['peek', 'Look before swapping', 'The recipe opens from the swap list, with "Swap in this meal".', () => { swapper(); tap('[data-act=peek]'); sheetTo(9999); }, [32, 33]],
    ['warn', 'Outside your plan', 'The app says what is different before she takes it.', () => { swapper(); ACT.nofilter(); ACT.picksw('crepes'); tap('[data-act=swapnow]'); }, [43, 44]],
    ['warn2', 'A meal without calories', 'It says that the meal may not match her plan.', () => { swapper(); ACT.nofilter(); ACT.picksw('soup'); tap('[data-act=swapnow]'); }, [45]],
    ['swapped', 'Swapping a meal she already ticked', 'The logged meal changes along, and she can undo it.', () => { swapper('0'); tap('.sw1 .hit'); tap('[data-act=swapnow]'); tap('.btn.w'); at('nutrition', '[data-planhd]'); }, [35, 101]],
    ['either', "Your coach's choice", 'When you give two meals to choose from, she ticks one. Ticking the other replaces it, so only one counts.', () => { L.mode = 'plan'; L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), ofMeal('Lunch', 'poke'), ofMeal('Pre-workout', 'smoothie'), ofMeal('Dinner', 'salmon')]; tab('nutrition'); ACT.unfold('Dinner'); at('nutrition', '.meal:last-child'); }, []],
    ['choose', 'The choice on Today', 'The next meal shows both, and she picks from there.', () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), ofMeal('Lunch', 'poke'), ofMeal('Pre-workout', 'smoothie')]; tab('today', '.daily'); OPEN.choose('3'); }, []],
  ]],
  ['Food', 'Grocery list and meal library', [
    ['shop', 'Grocery list', 'The dates, what is left, and every aisle from A to Z.', () => see('grocery'), [51, 55, 60]],
    ['shop2', 'Choose what to shop for', 'Any day or week of the plan, whole days or single meals. She types for how many people.', () => { see('grocery'); at('grocery', '[data-gp]'); }, [49, 50, 52, 53]],
    ['shop3', 'Under each meal', 'For how many servings the list counts.', () => { see('grocery'); shopFor({ days: [17] }); at('grocery', '[data-gp]'); }, [54, 59]],
    ['shopdone', 'All items checked off', '', () => { see('grocery'); shopFor({ days: [17] }); $$('#grocery [data-act=buy]').forEach((b) => b.getAttribute('aria-pressed') !== 'true' && b.click()); at('grocery', 0); }, [56]],
    ['shopnone', 'Nothing to shop for', 'When no meal is chosen.', () => { see('grocery'); shopFor({ none: true }); }, [57]],
    ['shopoff', 'No active plan', 'Without a plan there is no list.', () => { L.plan = 'none'; see('grocery'); }, [58]],
    ['library', 'Meal library', 'The explanation, minutes, and all four numbers of each meal.', () => see('library'), [61, 63, 64]],
    ['libsome', 'Part of the library', 'How many of all the meals she is looking at.', () => { see('library'); setLib({ type: 'Dinner' }); }, [65]],
    ['libnone', 'No meals match', '', () => { see('library'); setLib({ q: 'lasagne' }); }, [62, 66]],
    ['libempty', 'An empty library', 'Before her coach has added meals.', () => { see('library'); setLib({ empty: true }); }, [67]],
  ]],
  ['Food', 'When something is different', [
    ['pills', 'Supplements', 'Your note stands under each one, with the last seven days.', () => { lunchOn(); tab('nutrition', '[data-sup]'); }, [22, 23]],
    ['ten', 'A plan of ten days', 'Plans do not have to follow the week. The start and end dates stand below the day.', () => { setPlan(PLAN10); tab('nutrition', '[data-planhd]'); }, [10, 11, 27]],
    ['nogoal', 'No target set', 'The planned meals of the day are the goal.', () => { L.nogoal = true; tab('nutrition'); }, [13]],
    ['nomeals', 'Targets, but no meals yet', 'She sees her targets and can log food. The meal library is open.', () => { L.plan = 'targets'; L.log[TODAY] = [F('Breakfast', 'egg', 0, 2), F('Breakfast', 'chai')]; tab('nutrition'); }, []],
    ['noplan', 'No plan yet', 'For a new client, before you set anything.', () => { L.plan = 'none'; L.log = { [TODAY]: [F('Breakfast', 'egg', 0, 2), F('Breakfast', 'chai')] }; L.done.clear(); tab('nutrition'); }, []],
    ['ended', 'The plan has ended', 'The diary stays open, with the date the next plan starts.', () => { L.plan = 'ended'; L.endon = 13; L.next = 21; L.log[TODAY] = [F('Breakfast', 'chai')]; tab('nutrition'); }, [99]],
    ['nosignal', 'No signal', 'What she logs is saved on the phone and waits.', () => { L.nosignal = true; lunchOn(); L.log[TODAY].slice(2).forEach((x) => { x.wait = true; }); tab('nutrition'); }, [98]],
    ['waiting', 'A food that waits', 'It carries a small sign until it is sent.', () => { L.nosignal = true; lunchOn(); L.log[TODAY].slice(2).forEach((x) => { x.wait = true; }); tab('nutrition', '.meal:nth-child(2)'); }, [98]],
    ['broken', 'The page cannot load', 'It says so, and offers to try again.', () => { L.broken = true; tab('nutrition'); }, [26]],
  ]],
  ['Cycle', 'Getting started', [
    ['offer', 'The question', 'Asked once, on Today, only to female clients.', () => ctoday('setup'), [186, 194]],
    ['consent', 'Before it starts', 'What is kept, who sees it, and that she can delete it.', () => { scene('setup'); setQuiz({ i: 0 }); see('csetup'); }, [184]],
    ['type', 'Her cycle type', 'Irregular cycles, birth control and perimenopause are choices of their own.', () => quizAt({ i: 1 }), []],
    ['when', 'Her last period', 'A tap on the calendar, or "I don\'t remember".', () => quizAt({ i: 2, last: '2026-12-09' }), []],
    ['length', 'How long it usually is', 'A guess is fine. Her own cycles replace it.', () => quizAt({ i: 3 }), []],
    ['sees', 'What her coach sees', 'Full, Summary or Off. Summary is chosen from the start and says what stays hidden.', () => quizAt({ i: 4 }), [185, 193]],
    ['health', 'Apple Health', 'Only period flow and symptoms, both ways. An Android phone does not get this step.', () => quizAt({ i: 5, last: '2026-12-09' }), [190]],
    ['hk', "Apple's own question", 'The iPhone shows this screen, the app cannot change it.', () => { quizAt({ i: 5, last: '2026-12-09' }); OPEN.hk(); }, [191]],
    ['android', 'The last step on Android', 'Five steps instead of six, without Apple Health.', () => { scene('setup'); C.android = true; setQuiz({ i: 4, ok: true, profile: 'regular' }); see('csetup'); }, [190]],
    ['reconsent', 'When the text changes', 'She is asked again, and tracking goes on or stops.', () => { scene('day9'); C.again = true; tab('today', '[data-cyc]'); OPEN.reconsent(); }, [183]],
    ['reasked', 'When she opens her cycle', 'The question comes there too, the next time she opens it.', () => { scene('day9'); C.again = true; see('cycle'); }, [183]],
    ['profile', 'Name and gender', 'Without "Female" nothing about cycles shows anywhere. When it is filled in later, the question comes once.', () => { scene('setup'); C.sex = 'Female'; see('settings'); OPEN.profile(); }, [182, 194]],
  ]],
  ['Cycle', 'Every day', [
    ['ctoday', 'On Today', 'The day of her cycle, and one tap when her period starts.', () => ctoday('day9'), [163]],
    ['started', 'Period started, in one tap', 'It is logged for today at once. Undo, "Yesterday" and "Add flow or symptoms" stand below.', () => { ctoday('premenstrual'); ACT.pstart(); }, [152, 158]],
    ['nothing', 'Nothing logged yet', 'No "Day 0", only the two things she can do.', () => ctoday('first'), [162]],
    ['feel', 'How do you feel?', 'One tap is mild, two moderate, three severe.', () => { ctoday('period'); OPEN.feel(); }, [159]],
    ['feel2', 'Energy and sleep', 'Two sliders that can be cleared again.', () => { ctoday('period'); OPEN.feel(); sheetTo('[data-r5=energy]'); }, [157, 161]],
    ['cycle', 'Her cycle', 'Every day is a small plate, coloured by phase. The big one is today.', () => cyc('day9'), [169, 170]],
    ['cycle2', 'During her period', 'Flow for today, symptoms, and the end of her period.', () => cyc('period', '.nextp'), [158, 165]],
    ['autoend', 'It ends by itself', 'After two days without flow. She can change the last day.', () => ctoday('autoend'), [153]],
    ['months', 'Month and past cycles', 'Filled days are logged, dotted days are only expected.', () => cyc('both', '.cgrid'), []],
    ['hist', 'Past cycles', 'Average cycle, average period, and more than five on one tap.', () => { cyc('day9', '.trip.avg'); ACT.allp(); at('cycle', '.trip.avg'); }, [166, 167]],
    ['oldp', 'Add an old period', 'Also while one is going on.', () => { cyc('period'); OPEN.fixperiod('new'); }, [155]],
    ['oldflow', 'Flow on an old day', 'One light day, away from another period: the app asks before it counts as a period.', () => { cyc('day9'); OPEN.feel('2026-10-28'); tap('[data-act=flow]', 2); ACT.savefeel(); }, [154]],
    ['oldflow2', 'It became a period', 'Every day after it is worked out again.', () => { cyc('day9'); OPEN.feel('2026-10-28'); tap('[data-act=flow]', 2); ACT.savefeel(); ACT.isperiod('2026-10-28'); at('cycle', '.trip.avg'); }, [154]],
    ['patterns', 'Patterns', 'Appears after three cycles.', () => cyc('day9', 'section:has(img.sm)'), []],
    ['cday', 'One day', 'Edit it, ask her coach about it, or delete it.', () => { cyc('day9'); OPEN.cycday('2026-12-09'); }, [156, 170]],
    ['fix', 'Change a period', 'First day, last day, save. Everything is worked out again.', () => { cyc('day9'); OPEN.fixperiod('2026-12-09'); }, []],
    ['late', 'When it is late', 'One quiet line, a week after it was expected. "How do you feel?" stays.', () => ctoday('late'), [164]],
    ['cnosignal', 'No signal', 'What she logs waits on the phone.', () => { scene('period'); L.nosignal = true; C.logs['2026-12-17'] = { flow: 'medium', sym: { Cramps: 2 }, wait: true }; see('cycle'); }, [160]],
  ]],
  ['Cycle', 'Other cycle types', [
    ['irregular', 'Irregular cycles', 'No guesses and no phases, only the days since the last bleed.', () => cyc('irregular'), []],
    ['hormonal', 'Hormonal birth control', 'Bleeding and symptoms, no phase.', () => cyc('hormonal'), [171]],
    ['peri', 'Perimenopause', 'Nothing is guessed. Hot flushes and night sweats come first.', () => cyc('peri'), [171]],
    ['medium', 'When the app is less sure', 'A few days instead of one date.', () => cyc('between'), [171]],
    ['few', 'Too early to say', 'With fewer than two full cycles nothing is predicted.', () => cyc('few'), [171]],
    ['turned', 'She changed her cycle type', 'A note on that date, between her past cycles.', () => { scene('day9'); C.typed = [{ d: '2026-11-20', to: 'Regular cycle' }]; see('cycle', '.trip.avg'); }, [168]],
    ['off', 'Turned off', 'Nothing shows, everything is kept, and one tap brings it back.', () => { scene('day9'); C.on = false; C.asked = true; see('cycle'); }, [171, 187]],
  ]],
  ['Cycle', 'In the rest of the app', [
    ['weight', 'Weight', 'Her period lies behind the line, so a jump explains itself.', () => { scene('premenstrual'); tab('progress'); }, [169, 200, 343, 344, 350]],
    ['weight2', 'When the app is not sure', 'With only one full cycle: her logged periods, no bands for the days before.', () => { scene('few'); tab('progress'); }, [173]],
    ['weighday', 'Before she enters her weight', 'The day of her cycle stands above the number.', () => { scene('premenstrual'); tab('progress'); OPEN.log(); }, [174]],
    ['weighin', 'After a weigh-in', 'Only when the weight is up on these days, in the words of your document.', () => { scene('premenstrual'); tab('progress'); OPEN.log(); for (let i = 0; i < 18; i++) ACT.st(1); ACT.savelog(); }, [177]],
    ['checkin', 'Check-in', 'All questions on one page. Her day stands on top.', () => { scene('premenstrual'); see('form'); }, [71]],
    ['cquestion', 'Your question about her cycle', 'Optional, and only when she shares it with you.', () => { scene('premenstrual'); see('form', '.allq section:last-child'); }, [175]],
    ['cnone', 'Check-in, no period logged yet', 'It says so, without a day.', () => { scene('first'); see('form'); }, [162]],
    ['ccal', 'Calendar', 'Period days are tinted, expected days dotted.', () => { scene('both'); calOn('2026-12-14'); at('calendar', 0); }, [169]],
    ['ccalday', 'A day in the calendar', 'The phase says "estimated" here too.', () => { scene('both'); calOn('2026-12-14'); at('calendar', '.floor'); }, [169]],
    ['why', 'Swapping an exercise', '"Period symptoms" joins the other reasons.', () => { scene('period'); changed(); ACT.start(); OPEN.exswap(); tap('[data-x="Period symptoms"]'); }, [181]],
    ['card', 'Ask the coach', 'The day waits above the text box. She can add words, take it off, and it goes when she sends it.', () => { cyc('period'); ACT.askcoach('2026-12-16'); }, [169, 176]],
    ['bell', 'The only alert', 'In her bell, exactly two days before, with its own picture. Never on the lock screen.', () => { scene('premenstrual'); tab('today'); OPEN.news(); }, [178, 180]],
    ['bell2', 'The alert when less sure', 'It names the days it could start around.', () => { scene('between'); tab('today'); OPEN.news(); }, [179]],
    ['cset', 'Cycle settings', 'What her coach sees, who looked, and delete everything.', () => { scene('day9'); see('cset'); }, [185, 192, 193]],
    ['looked', 'Who looked', 'Also from her cycle page.', () => { cyc('day9'); OPEN.looked(); }, [192]],
    ['wipe', 'Delete everything', 'She types DELETE. It is gone for good.', () => { scene('day9'); see('cset'); OPEN.wipe(); }, []],
    ['wiped', 'After deleting', 'Nothing is kept. She can start again from here or from Progress.', () => { scene('day9'); Object.assign(C, { on: false, asked: true, wiped: true, periods: [], logs: {} }); see('cset'); }, [189]],
    ['restart', 'Start tracking, in Progress', 'It stays there while tracking is off.', () => { scene('day9'); Object.assign(C, { on: false, asked: true }); tab('progress', '[data-cyc2]'); }, [187, 188, 195]],
    ['feelhab', '"Log how you feel" ticks itself', 'A habit from her coach that follows her cycle log.', () => { scene('period'); see('habits'); }, [196]],
  ]],
  ['All', 'Put back from the app of today', [
    ['streaks', 'Streaks and badges on Today', 'With their pictures, the first five badges in bronze to diamond, and how many more there are.', () => tab('today', '.two.tri'), [128, 205, 206, 210, 211]],
    ['oldrace', 'An ended challenge', '"Active" and "Ended", with the dates and the points rule.', () => { tab('today', '.podium'); }, [202, 203]],
    ['badges', 'Achievements', 'What each badge is for, its colour, and a lock on the ones to come.', () => see('badges'), [205, 206, 213, 347]],
    ['badges2', 'New badges for food', '7, 30, 60 and 100 days of logging, protein days and the first saved meal.', () => see('badges', '[data-wall] section:nth-child(4)'), [129, 130, 131, 132]],
    ['program', 'The program on Today', '"Phase 2 of 3" stays for the client, until you say otherwise.', () => tab('today', '.road'), [172]],
    ['planpage', 'The workout page', 'On top stands the photo of the first exercise. This picture is a stand-in. Long instructions have more and less.', () => { tab('today'); ACT.plan('3'); }, [204, 214]],
    ['water', 'Water', 'The round glass fills up, with moving waves.', () => see('water'), [208, 352]],
    ['week', 'Calendar, week', 'The word "Open" on every day.', () => { tab('calendar'); $('#calendar .seg [data-x=week]').click(); }, [356]],
    ['addons', 'Add-ons', 'Opened from the button at the top of the calendar.', () => { tab('calendar'); OPEN.addons(); }, [355]],
    ['move', 'Move a workout', 'A month with arrows. The food target moves along.', () => { tab('calendar'); OPEN.shift('2026-12-18'); ACT.mvday('2026-12-19'); }, [70, 114]],
    ['notape', 'No measurements yet', '', () => { noTape(); tab('progress', '[data-tape]'); }, [201]],
    ['nopics', 'No photos yet', 'A camera, and the three poses.', () => tab('progress', '.nophoto'), [215]],
    ['pose', 'Guided photo', 'The figure, all three tips and the self timer stand above the buttons.', () => { see('progress'); ACT.pose('0'); }, [354]],
    ['steps', 'Steps', 'Exact numbers.', () => tab('progress', '.bars'), [345]],
    ['pain', 'Report pain', 'A small picture next to every place.', () => { tab('today'); OPEN.pain(); }, [346]],
    ['signout', 'Sign out', 'At the top of Progress, and it asks first.', () => { tab('progress'); OPEN.signout(); }, [350]],
    ['settings', 'Settings', 'A picture in front of every line.', () => see('settings'), [207]],
    ['saved', 'Success in green', 'And the coach button with your photo or first letter, which she can drag.', () => { tab('community'); const c = $('.tabs .coach'); c.classList.add('free'); c.style.cssText = `left:14px;top:${S.H * 0.55}px`; $('.tabs').classList.add('solo'); $('#app').append(c); toast('Activity synced'); }, [209, 212, 349]],
    ['chats', 'Messages', 'A small picture before "Voice note", "Photo" and "Video".', () => { tab('community'); $('#community .seg button:last-child').click(); }, [216]],
    ['likes', 'Reactions', 'A tap likes, holding opens the seven. The word stands next to your choice.', () => { tab('community'); ACT.emos('0'); }, [73, 217]],
    ['thumb', 'A liked comment', 'With a thumb.', () => { tab('community'); OPEN.talk('0'); tap('[data-act=likec]'); }, [218]],
    ['report', 'Report a post', 'The four reasons and room for more words.', () => { tab('community'); OPEN.report(); }, [72]],
  ]],
  ['All', 'The welcome tour', [
    ['whatsnew', 'For clients you already have', 'After the update they are asked once to look around.', () => { tab('today'); OPEN.whatsnew(); }, [150]],
    ...[['tour1', 'What is left for today', 'The food card on Today.', [74]], ['tour2', 'Your cycle', 'Only for clients who turned it on.', [197, 199]], ['tour3', 'Your food diary', 'New words and places for food.', [74, 149]], ['tour4', 'The tick on a meal', '', [149]], ['tour5', 'Add food', '', [149]], ['tour6', 'Your cycle, day by day', 'Only for clients who turned it on.', [198, 199]]].map(([id, t, x, c]) => [id, `Tour: ${t}`, x, () => { scene('day9'); tour(stops().indexOf(t)); }, c]),
  ]],
  ['Start', 'Signing in', [
    ['signin', 'Sign in', 'The first screen of the app, for clients and coaches.', door('signin'), []],
    ['signin-err', 'Wrong password', 'The message stands right above the button.', door('signin', { m: 'maya@msbusyfit.com', p: 'wrong-one', err: 'Invalid login credentials' }), []],
    ['signin-out', 'Signed out for security', 'It says why she has to sign in again. It goes away when she types.', door('signin', { why: 'You were signed out for security. Please sign in again.' }), []],
    ['forgot', 'Forgot password', 'She types her email and gets a link.', door('forgot'), []],
    ['forgot-sent', 'The link is on its way', '', door('forgot', { m: 'maya@msbusyfit.com', sent: 'Check your email for a password reset link.' }), []],
    ['newpass', 'A new password', 'After the link in the reset email.', door('setpass', { reset: true }), []],
  ]],
  ['Start', 'The invite from her coach', [
    ['linkin', 'Coming from the email', 'For a moment, while the link signs her in.', door('linkin'), []],
    ['link-slow', 'The link takes too long', 'After 8 seconds she gets a way back.', door('linkin', { slow: true }), []],
    ['link-bad', 'The link was already used', 'One tap sends her a fresh one.', door('linkin', { bad: true }), []],
    ['link-old', 'The link is not valid anymore', '', door('badlink'), []],
    ['setpass', 'Set your password', 'The first time, with a tip.', door('setpass'), []],
    ['pass-err', 'The passwords are not the same', '', door('setpass', { p: 'plates-and-bar', p2: 'plates-and', err: "Passwords don't match." }), []],
  ]],
  ['Start', 'The first set-up', [
    ['ob-you', 'Step 1: her profile', 'One plate for every page. What her coach typed is already filled in.', setup(0), []],
    ['ob-zone', 'Time zone', 'Filled in by itself. She can search for another city.', () => { setup(0)(); OPEN.enpick('tz'); }, []],
    ['ob-body', 'Step 2: units and body', 'Cycle tracking is only offered to clients who pick Female.', setup(1, BODY), []],
    ['ob-miss', 'Something is missing', 'It names what is still needed.', () => { setup(1, { sex: 'Female', err: 'Pick your full birth date.' })(); at('setup1', '.say2'); }, []],
    ['ob-active', 'Step 3: how active she is', '', setup(2, { act: 'Lightly Active' }), []],
    ['ob-photo', 'A profile photo', 'She can skip it.', setup(3), []],
    ['ob-health', 'Apple Health', 'Only on an iPhone. She can do it later.', setup(4), []],
    ['ob-done', "You're all set", 'With small plates falling down.', door('allset'), []],
    ['welcome', 'Welcome', "What her coach has ready for her. From here she can take the tour.", door('welcome'), []],
    ['welcome2', 'Her plan is not ready yet', '', door('welcome', { plan: false }), []],
    ['rules', 'Community rules', 'Agreed to once, before the app opens.', door('rules'), []],
  ]],
  ['Start', 'When the app cannot open', [
    ['boot-off', 'No internet while starting', '', door('boot', { off: true }), []],
    ['boot-slow', 'It takes too long', '', door('boot', { off: false }), []],
    ['boot-none', 'The account is not ready', '', door('boot', { off: 'none' }), []],
  ]],
  ...XA, ...XB, ...XC, ...XD, ...XE, ...XF, ...XN, ...XL, ...XK,
];
export const FLAT = LIST.flatMap(([part, group, l]) => l.map(([id, name, text, run, covers = []]) => ({ part, group, id, name, text, run, covers }))).map((s, i) => ({ ...s, n: i + 1 }));
export function play(id) { const s = FLAT.find((x) => x.id === id || `${x.n}` === id); if (!s) return; fresh('today'); const live = S.live; S.live = false; s.run(); S.live = live; }
