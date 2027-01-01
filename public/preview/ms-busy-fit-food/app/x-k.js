// The food document, line by line: every food on its list, and the moments between two screens that had no number yet.
import { $, $$ } from './stage.js';
import { XA, S, ACT, OPEN, RESET, toast, hush } from './core.js';
import { L, TODAY, ofFood, ofMeal, ofMine, dayLog, plan, SKIP } from './log.js';
import { makeFood } from './foods.js';
import { setPlate, setMake, A } from './add.js';
import { at as spot, see, tab, tap } from './to.js';

const F = (s, f, k = 0, n = 1, o = 'none', x) => ofFood(s, f, k, n, o, x), clock = (t) => { $$('.status b').forEach((e) => { e.textContent = t; }); };
let mine = null; RESET.push(() => { clock('9:41'); if (mine && XA.news === mine) delete XA.news; mine = null; });
const plate = (o = {}) => { setPlate({ slot: 'Dinner', ...o }); see('add'); }, foods = (...l) => () => { L.fav = new Set(l); plate({ tab: 'Favourites' }); }, hunt = (q, o = {}) => () => plate({ q, ...o });
const lunch = () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), F('Lunch', 'roti', 1, 2), F('Lunch', 'moong'), F('Lunch', 'bhindi', 0, 1, 'tsp')]; };
// Maya's food on a day that misses one number a little
const near = () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), ofMeal('Lunch', 'poke'), F('Pre-workout', 'yogurt'), F('Pre-workout', 'banana'), ofMeal('Dinner', 'chicken')]; };
const shot = () => { setPlate({ slot: 'Lunch' }); S.trail = ['today', 'snap']; see('snap'); ACT.shoot(); };
// opens a day with every meal unfolded, so each food can be seen
const open = (n, y = `.meal:has([data-n="${n}"])`) => { tab('nutrition'); ACT.unfold(n); spot('nutrition', y); };

export const MORE = [
  ['Food', 'The foods from your list', [
    ['k-breads', 'Breads', 'Here they all stand under Favourites, so you can see them in one list. She finds each one by typing two letters.', foods('roti', 'paratha0', 'paratha', 'paratha2', 'paratha3', 'naan', 'puri', 'bhatura', 'thepla', 'dosa', 'idli', 'appam'), []],
    ['k-dals', 'Dals and legumes', '', foods('moong', 'masoor', 'toor', 'chanad', 'rajma', 'chana', 'sambar', 'makhani', 'tadka'), []],
    ['k-sabzi', 'Sabzi', '', foods('gobi', 'bhindi', 'baingan', 'saag', 'veg', 'matar', 'cabbage', 'lauki'), []],
    ['k-protein', 'Protein dishes', '', foods('pbhurji', 'tikka', 'palak', 'mpaneer', 'curry', 'butter', 'tandoori', 'keema', 'fish', 'bhurji', 'eggcurry'), []],
    ['k-rice', 'Rice', '', foods('rice', 'jeera', 'biryani', 'vbiryani', 'pulao', 'khichdi', 'poha', 'upma'), []],
    ['k-sides', 'Sides and snacks', '', foods('raita', 'dahi', 'lassi', 'chai', 'samosa', 'pakora', 'dhokla', 'chaat', 'namkeen'), []],
    ['k-sweets', 'Sweets', '', foods('gulab', 'jalebi', 'kheer', 'barfi', 'ladoo', 'halwa'), []],
    ['k-phulka', 'Another name for the same food', 'Phulka, chapati and chapatti all find roti.', hunt('phulka'), []],
    ['k-daal', 'Another spelling', '"Daal" finds dal.', hunt('daal'), []],
    ['k-panir', 'Another spelling: panir', 'It finds every paneer dish.', hunt('panir'), []],
    ['k-chole', 'Chole', 'It finds chana masala.', hunt('chole'), []],
    ['k-order', 'The order of the results', 'Her favourite first, then what she ate lately, your checked foods, other foods, and brands last.', () => { L.fav = new Set(['rice']); L.recent = ['baingan', ...L.recent]; plate({ q: 'ba' }); }, []],
    ['k-own', 'Only her own foods', 'The chip "My foods" shows what she made herself.', () => { makeFood('Homemade paneer', '50 g', 148, 9, 2, 12); plate({ q: 'home', kind: 'My foods' }); }, []],
  ]],
  ['Food', 'How much, in more detail', [
    ['k-roti', 'Small, medium or large', '', () => { plate(); OPEN.food('roti'); }, []],
    ['k-ladle', 'Katori or ladle', '', () => { plate(); OPEN.food('moong'); }, []],
    ['k-rest', 'A restaurant portion', 'For dishes people often eat out.', () => { plate(); OPEN.food('butter'); tap('[data-act=serving]', 1); }, []],
    ['k-totray', 'One more for the tray', 'Once something is in the tray, the next food goes there too. What is left counts the whole tray.', () => { plate({ tray: [F('Dinner', 'roti', 1, 2), F('Dinner', 'moong')] }); OPEN.food('bhindi'); tap('[data-act=oil][data-x=tsp]'); }, []],
    ['k-three', 'A whole plate at once', 'Roti, dal and sabzi: three foods, one save.', () => plate({ tray: [F('Dinner', 'roti', 1, 2), F('Dinner', 'moong'), F('Dinner', 'bhindi', 0, 1, 'tsp')] }), []],
    ['k-intray', 'What is in the tray', 'She can change the numbers or take something out before she saves.', () => { plate({ tray: [F('Dinner', 'roti', 1, 2), F('Dinner', 'moong'), F('Dinner', 'bhindi', 0, 1, 'tsp')] }); OPEN.tray(); }, []],
    ['k-star', 'A new favourite', '', () => { plate(); OPEN.food('moong'); ACT.star(0, $('.modal .star')); }, []],
    ['k-found', 'The barcode is found', 'She picks the amount and saves.', () => { plate({ slot: 'Lunch' }); OPEN.food('bar'); }, []],
    ['k-wrong', 'The numbers look wrong', '"Report a problem" sends the food to you.', () => { plate({ slot: 'Lunch' }); OPEN.food('bar'); ACT.wrong(); }, []],
    ['k-plan', 'Meals from the plan', 'Every meal of every day in her plan, sorted by meal.', () => plate({ tab: 'Plan' }), []],
    ['k-flexplan', 'The plan for a client in Flexible mode', 'Her old plan meals stay here as quick picks.', () => { L.mode = 'flex'; plate({ tab: 'Plan' }); }, []],
    ['k-four', 'The right meal for the time of day', 'At 4:10 PM "Log food" opens the snack. Before 10:30 it is breakfast, until 3 PM lunch, after 5 PM dinner.', () => { L.clock = 970; clock('4:10'); L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), ofMeal('Lunch', 'poke')]; tab('today'); OPEN.add(); }, []],
  ]],
  ['Food', 'From a photo, in more detail', [
    ['k-guess', 'Changing a guess', 'The amount, the oil, or the food itself.', () => { shot(); OPEN.guess(1); }, []],
    ['k-lost', 'The app does not recognise it', 'Search opens, and her photo is kept.', () => { see('today'); S.trail = ['today', 'snap']; ACT.nomatch(); }, []],
    ['k-plated', 'After saving', 'Every food of the plate is its own line, and each keeps the photo.', () => { shot(); ACT.saveseen(); open('Lunch'); }, []],
  ]],
  ['Food', 'Her own meals, in more detail', [
    ['k-ing', 'Adding ingredients', 'With the same search, barcode and photo.', () => { setMake({ name: "Mom's rajma", type: 'Dinner', makes: 1, items: [] }); setPlate({ to: 'meal', tray: [F('Dinner', 'rajma', 0, 4), F('Dinner', 'rice', 0, 4)] }); see('add'); S.trail = ['today', 'add', 'make']; }, []],
    ['k-ingphoto', 'Ingredients from a photo', 'They go into the meal, together with the photo.', () => { setMake({ name: 'Chicken and rice', type: 'Lunch', makes: 1, items: [] }); setPlate({ slot: 'Lunch', to: 'meal' }); S.trail = ['today', 'add']; see('snap'); S.trail = ['today', 'add']; ACT.shoot(); A.to = 'meal'; ACT.saveseen(); }, []],
    ['k-made', 'Saved', 'The new meal stands on top of My meals.', () => { setMake({ name: 'Weeknight dal dinner', type: 'Dinner', makes: 1, items: [F('Dinner', 'roti', 1, 2), F('Dinner', 'moong'), F('Dinner', 'bhindi', 0, 1, 'tsp')] }); setPlate({ slot: 'Dinner' }); see('make'); ACT.savemake(); }, []],
    ['k-edit', 'Edit a meal', 'What she logged before keeps its numbers.', () => { plate({ tab: 'My meals' }); ACT.editmine('0'); }, []],
    ['k-logmine', 'Her meal in the diary', 'One line, with its ingredients below the name.', () => { L.log[TODAY].push(ofMine('Lunch', 0, 1.5)); open('Lunch'); }, []],
  ]],
  ['Food', 'In the diary, in more detail', [
    ['k-coffee', 'A meal with your own name', 'You named one "Coffee" in her plan, so it has its own place in the diary.', () => { SKIP[TODAY] = { more: [[2, 'Coffee']] }; L.log[TODAY].at(-1).slot = 'Coffee'; open('Coffee'); }, []],
    ['k-over', 'Another target, on Today', 'When you set a target for one date, the card shows that one and says so.', () => { L.over[TODAY] = [140, 200, 65]; tab('today', '.daily'); }, []],
    ['k-move', 'Move or copy a food', 'Opens when she holds a food.', () => { lunch(); tab('nutrition'); OPEN.shiftfood(dayLog().find((x) => x.food === 'moong').id); }, []],
    ['k-copied', 'Copied from yesterday', 'Everything is copied at once. Then she changes what was different.', () => { L.log[TODAY] = []; tab('nutrition'); ACT.copyday(); spot('nutrition', '[data-slots]'); }, []],
    ['k-whichmeal', 'A meal from a day with other meal names', 'She says which meal it was.', () => { tab('nutrition'); OPEN.another(); ACT.fromday('6', $$('.modal [data-act=fromday]')[6]); tap('[data-act=eatfrom]', 1); }, []],
    ['k-close', 'Finish day, not every target hit', 'The same short summary, with your message.', () => { near(); tab('nutrition'); OPEN.finish(); }, []],
    ['k-party', 'Every target hit', 'Confetti, the same as for the water goal.', () => { L.log[TODAY] = [ofMeal('Breakfast', 'crepes'), F('Breakfast', 'chai'), ofMeal('Lunch', 'poke'), F('Pre-workout', 'almonds'), F('Pre-workout', 'banana'), ofMeal('Dinner', 'chicken')]; tab('nutrition'); OPEN.finish(); XA.party(); $('#app > .rain')?.classList.add('xk-top'); }, []],
    ['k-done', 'The day is finished', 'She can still change it.', () => { near(); L.done.add(TODAY); tab('nutrition', '[data-end]'); }, []],
    ['k-empty', 'She deleted everything', 'The day counts as not logged. You still see what was removed.', () => { L.log[16] = []; L.done.delete(16); tab('nutrition'); OPEN.pickday(); }, []],
    ['k-oldplan', 'A day from a plan that ended', 'What she ticked back then stays in her diary.', () => { L.plan = 'ended'; L.endon = 13; L.next = 21; plan().end = 13; L.day = 12; tab('nutrition', '[data-planhd]'); }, []],
    ['k-bell', 'The food alerts in her bell', 'The same ones as on the phone. None of them is a chat message.', () => { mine = XA.news = [
      { icon: 'fork', t: 'Finish your day to lock in your points', s: 'Dinner is still empty.', w: 'Just now', act: 'data-act="toend"', food: true, fresh: true },
      { icon: 'fork', t: 'Your coach replied about your dinner', s: 'Great plate. Next time try 1 katori of curry.', w: '4 hours ago', act: 'data-act="reply2"', fresh: true },
      { icon: 'fork', t: 'Quick one: have you logged lunch yet?', s: 'Tap to add it.', w: '1:00 PM', act: 'data-act="toslot" data-x="Lunch"', food: true },
      { icon: 'cup', t: 'Badge unlocked', s: 'Week in the Book, for 7 days of logging in a row', w: '5 days ago', go: 'badges' }]; clock('8:00'); tab('today'); OPEN.news(); }, []],
    ['k-asked', 'She taps the lunch reminder', 'Add food opens, with lunch already picked.', () => { tab('today'); ACT.toslot('Lunch'); }, []],
    ['k-tonight', 'She taps the evening reminder', 'The diary opens at "Finish day".', () => { near(); L.log[TODAY].pop(); clock('8:00'); tab('today'); ACT.toend(); spot('nutrition', '[data-end]'); }, []],
  ]],
];
