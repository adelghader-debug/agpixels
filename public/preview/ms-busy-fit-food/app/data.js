// Everything the sample shows. The people and the numbers are made up.
export const LB = 0.45359237;

// plate pictures: width, height, plate size and thickness, in points
export const SIZE = {
  'd150-lit': [94, 160, 150, 26], 'd112-lit': [82, 122, 112, 26], 'd112-dim': [82, 122, 112, 26], 'd48-lit': [52, 58, 48, 20], 'd48-dim': [52, 58, 48, 20],
  'd164-now': [100, 174, 164, 26], 'd164-lit': [100, 174, 164, 26], 'd132-dim': [88, 142, 132, 26], 'd132-lit': [88, 142, 132, 26], 'd150-dim': [94, 160, 150, 26], 'd164-dim': [100, 174, 164, 26],
  w45: [114, 196, 186, 32], w35: [102, 176, 166, 28], w25: [92, 154, 144, 25], w10: [74, 120, 110, 19], w5: [60, 94, 84, 15], w2: [50, 72, 62, 12],
};

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// the week on the bar: plate size follows the minutes
export const WEEK = [
  { date: 14, day: 'Monday', head: ['Upper Body', 'Sculpt'], n: 6, min: 45, img: 'd150-lit', is: 'done', list: 'upper', sum: { min: 47, sets: 19, vol: 10960 } },
  { date: 15, day: 'Tuesday', head: ['Incline', 'Walk'], min: 30, img: 'd112-lit', is: 'done', sum: { min: 31 } },
  { date: 16, day: 'Wednesday', head: ['Rest', 'day'], img: 'd48-lit', is: 'rest', past: true },
  { date: 17, day: 'Thursday', head: ['Lower Body', 'Strength'], n: 5, min: 50, img: 'd164-now', is: 'today', list: 'lower' },
  { date: 18, day: 'Friday', head: ['Full Body', 'Power'], n: 5, min: 40, img: 'd132-dim', is: 'next', list: 'full' },
  { date: 19, day: 'Saturday', head: ['Incline', 'Walk'], min: 30, img: 'd112-dim', is: 'next' },
  { date: 20, day: 'Sunday', head: ['Rest', 'day'], img: 'd48-dim', is: 'rest' },
];

// weights are in pounds; the app shows kilograms as soon as the client switches
export const LOWER = [
  { id: 'squat', name: 'Back Squat', kind: 'bar', gear: 'Barbell', sets: 4, reps: '6 to 8', r: 8, w: 105, rest: 150, last: [100, 8], best: 105, note: 'Three seconds down, then drive up.', swaps: ['Goblet Squat', 'Leg Press'] },
  { id: 'thrust', name: 'Hip Thrust', kind: 'bar', gear: 'Barbell', sets: 4, reps: '8 to 10', r: 10, w: 155, rest: 120, last: [150, 10], best: 155, note: 'Hold the top for a full second.', swaps: ['Glute Bridge', 'Cable Pull-through'] },
  { id: 'rdl', name: 'DB Romanian Deadlift', kind: 'db', gear: 'Dumbbells', sets: 3, reps: '8 to 10', r: 10, w: 45, rest: 90, last: [40, 10], best: 45, note: 'Hips back, stop when the hamstrings pull.', swaps: ['Barbell Romanian Deadlift', 'Good Morning'] },
  { id: 'lunge', name: 'Walking Lunge', kind: 'db', gear: 'Dumbbells', sets: 3, reps: '10 each leg', r: 10, legs: 2, w: 20, rest: 90, last: [20, 10], best: 20, note: 'Light on purpose, for your knee.', swaps: [] },
  { id: 'curl', name: 'Lying Leg Curl', kind: 'stack', gear: 'Leg curl machine', sets: 3, reps: '12 to 15', r: 15, w: 60, rest: 60, last: [60, 12], best: 60, note: 'Slow on the way back.', swaps: ['Seated Leg Curl', 'Swiss Ball Curl'] },
];
const row = (name, kind, sets, reps, w, r, how) => ({ name, kind, sets, reps, w, r, how });
export const LISTS = {
  lower: LOWER,
  upper: [row('Dumbbell Bench Press', 'db', 4, '8 to 10', 30, [10, 10, 9, 8], 'right'), row('Lat Pulldown', 'stack', 3, '10 to 12', 80, [12, 11, 10], 'right'), row('Seated Cable Row', 'stack', 3, '10 to 12', 70, [12, 12, 12], 'easy'), row('Shoulder Press', 'db', 3, '8 to 10', 20, [10, 9, 8], 'hard'), row('Bicep Curl', 'db', 3, '12', 15, [12, 12, 12], 'right'), row('Tricep Pushdown', 'stack', 3, '12', 40, [12, 12, 12], 'right')],
  full: [row('Trap Bar Deadlift', 'bar', 4, '5 to 6'), row('Goblet Squat', 'db', 3, '10 to 12'), row('Kettlebell Swing', 'db', 3, '15'), row('Push-up', 'body', 3, '10'), row('Plank Row', 'db', 3, '10')],
};
export const COACH = { lower: 'Glute-focused strength day. Take the lowering part of every rep slowly, and rest the full time on squats and hip thrusts.', full: 'Fast up, slow down. Leave one good rep in the tank on every set.', upper: 'Shoulders down and back on every pull.' };

export const NOTE = { by: 'Taylor', when: '2 hours ago', text: "Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set. Last week of Build, let's finish it strong!" };
export const ALSO = [
  { id: 'form', icon: 'clipboard', t: 'Weekly check-in', s: 'due today', go: 'form' },
  { id: 'call', icon: 'video', t: 'Video call with Taylor', s: '5:30 PM', join: true },
];
// auto: ticks itself from the food log or the cycle log. cycle: only for clients who track their cycle
export const HABITS = [
  { t: 'Hit 8,000 steps', n: 3, i: 'shoe' }, { t: 'Log all meals', n: 12, i: 'fork', auto: 'meals' }, { t: 'Hit protein', n: 2, i: 'bolt', auto: 'protein' }, { t: '10-min evening stretch', n: 10, i: 'stretch' }, { t: 'Log how you feel', n: 4, i: 'drop', auto: 'feel', cycle: true },
];
export const HABITWEEK = [1, 1, 1];                     // Monday, Tuesday, Wednesday: every habit done
export const WATER = { ml: 1750, goal: 3000, streak: 5, week: [['Fri', 2750], ['Sat', 3000], ['Sun', 3250], ['Mon', 3000], ['Tue', 3000], ['Wed', 3000]] };

// what the coach set. Calories always follow the three numbers: 4 for a gram of protein or carbs, 9 for fat
export const TARGET = { base: [140, 150, 65], training: [140, 170, 65], old: [140, 180, 68], since: 14, over: { 24: [140, 220, 78] } };
const I = (s) => s.split('; ').map((x) => x.split(' | '));
export const MEALS = {
  crepes: { name: 'Protein Crepes', type: 'Breakfast', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 534, p: 52, c: 40, f: 18, fib: 4, g: 330, min: 10, ing: I('Eggs | 2; Egg whites | 120 ml; Vanilla protein powder | 30 g; Greek yogurt | 150 g; Strawberries | 120 g; Almond butter | 15 g'), how: ['Blend the eggs, egg whites and protein powder until smooth.', 'Cook thin crepes in a non-stick pan, about one minute on each side.', 'Fill with yogurt and berries, then top with almond butter.'] },
  poke: { name: 'Ahi Tuna Poke Bowl', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Asian', meat: 'No meat', kcal: 474, p: 48, c: 39, f: 14, fib: 5, g: 440, min: 15, note: 'Add lime on top. Double it, tomorrow is covered.', ing: I('Ahi tuna | 170 g; Cooked rice | 130 g; Avocado | 40 g; Cucumber | 80 g; Soy sauce | 15 ml; Nori | 2 g; Sesame seeds | 5 g'), how: ['Cut the tuna into cubes and toss with the soy sauce.', 'Slice the cucumber and avocado.', 'Build the bowl on the rice and finish with nori and sesame.'] },
  smoothie: { name: 'Apple Pie Protein Smoothie', type: 'Snack', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 230, p: 16, c: 29, f: 7, fib: 4, g: 350, min: 5, ing: I('Apple | 1 medium; Milk | 200 ml; Vanilla protein powder | 12 g; Cinnamon | 1 g; Walnuts | 8 g'), how: ['Core and chop the apple.', 'Blend everything with a handful of ice.', 'Top with cinnamon.'] },
  chicken: { name: 'Apple Rosemary Braised Chicken', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'American', meat: 'Chicken', kcal: 498, p: 49, c: 38, f: 17, fib: 6, g: 520, min: 25, ing: I('Chicken thighs | 220 g; Apple | 0.5 large; Onion | 80 g; Fresh rosemary | 3 g; Chicken broth | 150 ml; Butter | 5 g; Potatoes | 120 g'), how: ['Brown the chicken on both sides.', 'Add onion, apple, rosemary and broth.', 'Cover and simmer for 15 minutes. Serve with the potatoes.'] },
  salmon: { name: 'Salmon with Lemon Couscous', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Mediterranean', meat: 'No meat', kcal: 522, p: 37, c: 47, f: 20, fib: 6, g: 330, min: 20, ing: I('Salmon | 150 g; Couscous | 60 g; Lemon | 1; Zucchini | 100 g; Olive oil | 5 ml; Parsley | 5 g'), how: ['Roast the salmon for 12 minutes.', 'Pour hot water over the couscous and leave it for five minutes.', 'Stir in lemon, zucchini and parsley.'] },
  steak: { name: 'Arugula Bowl with Steak', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Mediterranean', meat: 'Beef', kcal: 548, p: 44, c: 54, f: 19, fib: 9, g: 470, min: 15, ing: I('Lean steak | 160 g; Arugula | 60 g; Cooked quinoa | 180 g; Cherry tomatoes | 100 g; Feta | 20 g; Balsamic vinegar | 10 ml'), how: ['Sear the steak for three minutes on each side and let it rest.', 'Toss arugula, quinoa and tomatoes with the vinegar.', 'Slice the steak on top and add the feta.'] },
  stirfry: { name: 'Chicken Veggie Stir Fry', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Asian', meat: 'Chicken', kcal: 492, p: 37, c: 45, f: 20, fib: 6, g: 470, min: 15, ing: I('Chicken breast | 150 g; Broccoli | 100 g; Bell pepper | 80 g; Cooked rice | 130 g; Soy sauce | 15 ml; Sesame oil | 10 ml'), how: ['Slice the chicken and fry it hot for five minutes.', 'Add the vegetables for three more minutes.', 'Finish with soy sauce and serve on rice.'] },
  shake: { name: 'Vanilla Protein Shake', type: 'Snack', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 134, p: 25, c: 4, f: 2, fib: 1, g: 300, min: 2, nopic: true, ing: I('Vanilla protein powder | 30 g; Milk | 100 ml'), how: ['Shake it with ice.'] },
  berries: { name: 'Cottage Cheese and Berries', type: 'Snack', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 180, p: 22, c: 14, f: 4, fib: 3, g: 230, min: 3, nopic: true, ing: I('Cottage cheese | 170 g; Strawberries | 80 g; Honey | 5 g'), how: ['Slice the berries over the cheese and add the honey.'] },
  tacos: { name: 'Turkey Taco Bowl', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Mexican', meat: 'Turkey', kcal: 482, p: 45, c: 44, f: 14, fib: 9, g: 450, min: 20, nopic: true, ing: I('Ground turkey | 170 g; Black beans | 80 g; Cooked rice | 90 g; Bell pepper | 80 g; Avocado | 30 g; Lime | 0.5'), how: ['Brown the turkey with cumin and paprika.', 'Warm the beans and rice.', 'Build the bowl and squeeze the lime on top.'] },
  chole: { name: 'Chole with Jeera Rice', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Indian', meat: 'No meat', kcal: 494, p: 21, c: 80, f: 10, fib: 14, g: 460, min: 25, nopic: true, ing: I('Chickpeas | 200 g; Tomatoes | 120 g; Onion | 80 g; Basmati rice | 55 g; Ghee | 5 g'), how: ['Fry the onion with cumin, ginger and garlic.', 'Add tomatoes and chickpeas and simmer for 15 minutes.', 'Serve on jeera rice.'] },
  goat: { name: 'Goat Curry with Roti', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Indian', meat: 'Goat', kcal: 510, p: 46, c: 41, f: 18, fib: 6, g: 430, min: 60, nopic: true, ing: I('Goat | 180 g; Onion | 100 g; Tomatoes | 100 g; Yogurt | 40 g; Roti | 2 medium'), how: ['Brown the goat with the onion.', 'Add tomatoes, yogurt and spices, and cook until tender.', 'Serve with two roti.'] },
  kofta: { name: 'Lamb Kofta with Tabbouleh', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Middle Eastern', meat: 'Lamb', kcal: 529, p: 41, c: 35, f: 25, fib: 7, g: 410, min: 25, nopic: true, ing: I('Ground lamb | 170 g; Bulgur | 40 g; Parsley | 30 g; Tomatoes | 80 g; Lemon | 0.5'), how: ['Shape the lamb into kofta and grill for ten minutes.', 'Soak the bulgur and mix with parsley, tomato and lemon.'] },
  pork: { name: 'Tuscan Pork Tenderloin', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Italian', meat: 'Pork', kcal: 468, p: 46, c: 35, f: 16, fib: 7, g: 440, min: 30, nopic: true, ing: I('Pork tenderloin | 180 g; White beans | 120 g; Cherry tomatoes | 100 g; Spinach | 60 g; Olive oil | 8 ml'), how: ['Sear the pork and roast it for 15 minutes.', 'Warm beans, tomatoes and spinach in the pan juices.'] },
  soup: { name: 'Sunday Minestrone', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Italian', meat: 'No meat', kcal: null, p: null, c: null, f: null, fib: null, g: 400, min: 40, nopic: true, ing: I('White beans | 100 g; Zucchini | 100 g; Tomatoes | 150 g; Small pasta | 30 g'), how: ['Simmer everything together for 30 minutes.'] },
  acai: { name: 'Acai Bowl', type: 'Breakfast', fits: ['Breakfast'], food: 'American', meat: 'No meat', kcal: 486, p: 40, c: 37, f: 22, fib: 8, g: 230, min: 5, ing: I('Frozen acai | 100 g; Vanilla protein powder | 40 g; Banana | 60 g; Almonds | 20 g; Coconut flakes | 8 g'), how: ['Blend the acai, protein powder and banana.', 'Pour into a bowl.', 'Top with almonds and coconut.'] },
};
export const SLOTNAMES = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];                 // the kinds a recipe can be, and the diary of someone without a plan
// The coach's plan. Every day has its own meals with the coach's own names, in the coach's order. 'a|b' is a choice, a second word is a second meal that counts too, '*1.5' is the portion.
// Days count on from December 1: 0 is November 30, 32 is January 1
export const PLAN = { name: 'Build menu', start: 0, end: 41, days: [
  [['Breakfast', 'acai'], ['Lunch', 'steak'], ['Pre-workout', 'smoothie'], ['Dinner', 'stirfry']],
  [['Breakfast', 'crepes'], ['Lunch', 'poke'], ['Snack', 'berries'], ['Dinner', 'salmon']],
  [['Breakfast', 'acai'], ['Lunch', 'stirfry'], ['Snack', 'smoothie'], ['Dinner', 'chicken']],
  [['Breakfast', 'crepes'], ['Lunch', 'poke'], ['Pre-workout', 'smoothie'], ['Dinner', 'chicken|salmon']],
  [['Breakfast', 'acai', 'shake'], ['Lunch', 'tacos'], ['Pre-workout', 'berries*1.5'], ['Dinner', 'salmon']],
  [['Brunch', 'crepes'], ['Late lunch', 'salmon*1.5'], ['Dinner', 'stirfry']],
  [['Breakfast', 'acai'], ['Snack', 'berries'], ['Lunch', 'poke'], ['Snack 2', 'shake'], ['Dinner', 'steak|stirfry']],
] };
// a plan of ten days, for a client whose menu does not follow the week
export const PLAN10 = { name: 'Ten-day menu', start: 10, end: 39, days: [...PLAN.days, PLAN.days[0], PLAN.days[3], PLAN.days[1]] };
// one date that differs: the coach took a meal off, and added one
export const ONEDAY = { 24: { off: ['Dinner'], more: [[1, 'Holiday brunch', 'crepes']], drop: ['Breakfast'] } };
export const PILLS = [{ t: 'Creatine', dose: '5 g, every day', note: 'Any time of day, with water.', week: [1, 1, 1, 1, 0, 1], on: true }, { t: 'Vitamin D', dose: '1,000 IU, with breakfast', note: '', week: [1, 1, 0, 1, 1, 1] }];
export const GUIDE = ['Anchor every meal with **30 g or more of protein** and put most of your carbs around training. **3 L of water** a day.', '**One flexible meal per week.** Enjoy it, no guilt. On rest days swap the rice for extra vegetables, and keep the protein where it is. If you are hungry at night, move the snack to after dinner.'];
export const AISLES = { Produce: 'Strawberries, Avocado, Cucumber, Apple, Onion, Fresh rosemary, Potatoes, Lemon, Lime, Zucchini, Parsley, Arugula, Cherry tomatoes, Tomatoes, Broccoli, Bell pepper, Banana, Spinach', 'Meat and seafood': 'Ahi tuna, Chicken thighs, Salmon, Lean steak, Chicken breast, Ground turkey, Ground lamb, Pork tenderloin, Goat', 'Dairy and eggs': 'Eggs, Egg whites, Greek yogurt, Yogurt, Cottage cheese, Milk, Butter, Ghee, Feta', Frozen: 'Frozen acai' };

// weekly weigh-ins, in kilograms
export const WEIGHTS = [['Oct 28', 63.5], ['Nov 4', 63.2], ['Nov 11', 62.8], ['Nov 18', 62.6], ['Nov 25', 62.2], ['Dec 2', 61.9], ['Dec 9', 61.6], ['Dec 16', 61.3]];
// tape measurements, in centimetres, one a fortnight
export const TAPE = [['Chest', [88.6, 88.4, 88.2, 88.0]], ['Waist', [74.2, 73.1, 72.3, 71.4]], ['Hips', [99.6, 98.9, 98.4, 97.8]], ['Left bicep', [28.2, 28.4, 28.7, 29.0]], ['Right bicep', [28.6, 28.8, 29.0, 29.2]], ['Left thigh', [55.4, 55.6, 55.9, 56.2]], ['Right thigh', [55.9, 56.0, 56.3, 56.5]]];
export const PERWEEK = [4, 5, 4, 5, 5, 4, 5, 2];
export const PAIN = [['Left knee', 4, 'Dec 4'], ['Lower back', 2, 'Nov 12']];
export const HEALTH = { steps: 5240, kcal: 286, sleep: '7h 20m', week: [['F', 8890], ['S', 6920], ['S', 9760], ['M', 8412], ['T', 10236], ['W', 7185], ['T', 5240]] };

// 41 badges: the 33 of the app, and 8 new ones for food. As in the app: number on the plate, name, what it takes, how far, goal
const B = (n, t, d, at, of, lit = `${n}`) => ({ n, t, d, at, of, img: at >= of ? `bd-${lit}` : `bd-${lit}x` });
export const BADGES = (() => { const w = 34, h = 128, m = 184, kg = 104600; return [
  B(1, 'First Rep', '1 workout', w, 1), B(10, 'Getting Going', '10 workouts', w, 10), B(25, 'Committed', '25 workouts', w, 25, '25p'), B(50, 'Halfway Hero', '50 workouts', w, 50), B(100, 'Century Club', '100 workouts', w, 100), B(200, 'Iron Will', '200 workouts', w, 200), B(365, 'Relentless', '365 workouts', w, 365),
  B(7, 'Habit Starter', '7 habit check-ins', h, 7), B(30, 'Habit Hero', '30 habit check-ins', h, 30), B(50, 'Habit Builder', '50 habit check-ins', h, 50), B(200, 'Habit Master', '200 habit check-ins', h, 200), B(500, 'Habit Legend', '500 habit check-ins', h, 500),
  B(1, 'First Bite', '1 meal logged', m, 1), B(25, 'Meal Logger', '25 meals logged', m, 25, '25p'), B(100, 'Nutrition Pro', '100 meals logged', m, 100),
  B(7, 'Week in the Book', '7 days of logging in a row', 12, 7), B(30, 'Month in the Book', '30 days of logging in a row', 12, 30), B(60, 'Two Months Straight', '60 days of logging in a row', 12, 60), B(100, 'Hundred Days Logged', '100 days of logging in a row', 12, 100), B(7, 'Protein Week', '7 days on protein in a row', 2, 7), B(30, 'Protein Month', '30 days on protein in a row', 2, 30), B(60, 'Protein Machine', '60 days on protein in a row', 2, 60), B(1, 'Home Cook', 'First saved meal', 2, 1),
  B(7, 'Hydration Habit', '7 days in a row', 7, 7), B(30, 'Hydration Hero', '30 days in a row', 5, 30), B(7, 'Step Streak', '7 days in a row', 3, 7), B(30, 'Step Master', '30 days in a row', 3, 30), B(4, 'Monthly Mover', '4 weeks in a row', 7, 4), B(12, 'Quarter Crusher', '12 weeks in a row', 7, 12),
  B(10, 'Bronze Contributor', '10 posts or comments', 4, 10), B(50, 'Silver Contributor', '50 posts or comments', 4, 50), B(200, 'Gold Contributor', '200 posts or comments', 4, 200),
  B(1, 'Champion', '1 challenge won', 0, 1), B(3, 'Dominator', '3 challenges won', 0, 3), B(10, 'Legend', '10 challenges won', 0, 10),
  B(100, 'Monkey Muscle', '100 kg lifted', kg, 100), B(1000, 'Gorilla Gains', '1,000 kg lifted', kg, 1000, '1K'), B(5000, 'Giraffe Strength', '5,000 kg lifted', kg, 5000, '5K'), B(12000, 'Bus Mover', '12,000 kg lifted', kg, 12000, '12K'), B(40000, 'Semi Strength', '40,000 kg lifted', kg, 40000, '40K'), B(150000, 'Whale Lifter', '150,000 kg lifted', kg, 150000, '150K'),
]; })();
// what a badge is for, and its colour: the place in its own series. In a longer series the last one is always diamond, as in the app
[['barbell', 7], ['check', 5], ['fork', 3], ['flame', 4], ['bolt', 3], ['pen', 1], ['drop', 2], ['shoe', 2], ['calendar-i', 2], ['talk', 3], ['cup', 3], ['scales', 6]].reduce((at, [kind, n]) => { BADGES.slice(at, at + n).forEach((b, i) => Object.assign(b, { kind, tier: ['bronze', 'silver', 'gold', 'platinum', 'diamond'][Math.max(0, i - Math.max(0, n - 5))] })); return at + n; }, 0);
export const LIFTED = 104600;

export const RACE = { title: 'December Reps', when: 'December 1 to 31', rule: '10 points for a workout, 5 for a day on target, 2 for a shared meal', limits: 'On target means all four: within 100 cal, 10 g protein, 10 g carbs and 5 g fat.', food: { Priya: 9, Maya: 8, Chloe: 7, Dana: 5, Grace: 6, Sofia: 2 }, text: 'A friendly push through the busiest month of the year. Every workout you finish counts, short ones too.', board: [['Priya', 12], ['Maya', 10], ['Chloe', 9], ['Dana', 7], ['Grace', 6], ['Sofia', 4]] };
export const PASTRACES = [{ title: 'November Steps', when: 'November 1 to 30', rule: '1 point for every 1,000 steps', won: 'Chloe' }];
export const FORM = [
  { k: 'rate', q: 'How was your energy this week?', from: 1, to: 10, need: true, ends: ['Low', 'High'] },
  { k: 'one', q: 'How much did you sleep on most nights?', o: ['Less than 6 hours', '6 to 7 hours', '7 to 8 hours', 'More than 8 hours'], need: true },
  { k: 'many', q: 'What went well?', o: ['Workouts', 'Meals', 'Water', 'Steps', 'Sleep'], need: true },
  { k: 'num', q: 'On how many days did you hit your protein goal?', need: true },
  { k: 'text', q: 'What was your biggest win?', need: true },
  { k: 'text', q: 'Anything Taylor should know before next week?' },
];
export const GUIDES = [['Eating Out Without Stress', 'What to order, and what to skip', '1.2 MB'], ['Stretching at Home', 'Ten minutes before bed', '2.4 MB'], ['Training While Travelling', 'Three workouts without equipment', '1.8 MB'], ['Your Grocery Basics', 'What to always have in the kitchen', '0.9 MB']];
export const NEWS = [
  { icon: 'fork', t: 'Quick one: have you logged lunch yet?', s: 'Tap to add it.', w: 'Yesterday, 1:00 PM', act: 'data-act="toslot" data-x="Lunch"', food: true },
  { icon: 'fork', t: 'Your coach replied about your dinner', s: 'Great plate. Next time try 1 katori of curry.', w: '1 hour ago', act: 'data-act="reply2"', fresh: true },
  { icon: 'caldrop', t: 'Your period may start in about 2 days', s: 'Only you see this.', w: 'Today', act: 'data-go="cycle"', fresh: true, cycle: true },
  { icon: 'talk', t: 'New message from Taylor', s: "Love it. Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set.", w: '2 hours ago', go: 'chat', fresh: true },
  { icon: 'clipboard', t: 'Check-in form assigned', s: 'Weekly check-in', w: '3 hours ago', go: 'form', fresh: true },
  { icon: 'bowl', t: 'Nutrition goal updated', s: 'Your nutrition goal is now 1,825 cal, 140 g protein, 170 g carbs, 65 g fat.', w: '3 days ago', go: 'nutrition' },
  { icon: 'cup', t: 'Badge unlocked', s: 'Semi Strength', w: '4 days ago', go: 'badges' },
  { icon: 'cup', t: 'Badge unlocked', s: 'Week in the Book, for 7 days of logging in a row', w: '5 days ago', go: 'badges' },
  { icon: 'calendar-i', t: 'New program assigned', s: 'Strong & Lean has been assigned to you.', w: '7 weeks ago', go: 'calendar' },
];

export const CHAT = [
  ['day', 'Monday, Dec 14'],
  ['t', 'Great walk this morning, Maya! Your pace is up almost a full minute per km since Foundation. 🙌', '6:05 PM', { re: ['❤️', 1] }],
  ['m', 'Thanks! Honestly felt easy today. Should I bump the incline next time?', '6:22 PM'],
  ['t', 'Yes, go to 10% and keep the same 30 minutes.', '6:38 PM', { quote: 'Should I bump the incline next time?' }],
  ['t', '', '6:40 PM', { voice: '0:24' }],
  ['day', 'Today'],
  ['m', 'Lunch is ready to go 💪', '7:55 AM', { photo: 'poke' }],
  ['t', "Love it. Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set. Last week of Build, let's finish it strong!", '8:10 AM'],
];
export const GROUP = [
  ['day', 'Yesterday'], ['note', 'Chloe completed Upper Body Sculpt!'], ['g', 'Dumbbell or kettlebell for the swings?', '6:10 PM', { who: 'Grace' }], ['g', 'Kettlebell if you have one. A dumbbell works too.', '6:31 PM', { who: 'Taylor' }],
  ['day', 'Today'], ['note', 'Priya completed Upper Body Sculpt!'],
  ['g', 'Twelve down. Who is coming with me on Saturday?', '7:12 AM', { who: 'Priya', re: [['❤️', 3, true], ['👍', 2, false]], thr: [['Dana', 'Me! Which entrance?', '7:20 AM'], ['Priya', 'The lake entrance, at nine', '7:24 AM', true], ['Maya', 'Count me in', '7:31 AM']] }],
  ['g', 'The lake entrance, at nine', '7:24 AM', { who: 'Priya' }], ['g', 'Saturday walk for me too', '7:40 AM', { who: 'Chloe' }], ['g', '@Maya bring that playlist please', '7:41 AM', { who: 'Chloe' }], ['m', 'Lower body today. I am catching up 😄', '7:58 AM'],
];
export const GROUP2 = [['day', 'Yesterday'], ['g', 'Porridge and a walk before work. Who else is up?', '6:40 AM', { who: 'Chloe' }], ['g', '', '6:52 AM', { who: 'Dana', photo: 'acai' }]];
export const POSTS = [
  { by: 'Jordan', role: 'Coach', when: '2 hours ago', recipe: 'poke', photo: 'poke', text: 'Meal-prep favourite 🥢 48 g of protein and ready in 15 minutes. Double the batch, it keeps for three days in the fridge.', likes: [['❤️', 7], ['👍', 5]], talk: [['Maya', 'This is on my plan for lunch today, so good!', '1 hour ago'], ['Jordan', 'Try it with a squeeze of lime on top 🍋', '1 hour ago']] },
  { by: 'Taylor', role: 'Coach', when: '5 hours ago', text: "What's your biggest win this week? 🏆", poll: [['Hit a new PR 💪', 4], ['Protein goal every day 🍗', 3], ["Didn't miss a single workout", 3], ['Slept 7+ hours every night 😴', 1]], likes: [['👍', 9]], talk: [] },
  { by: 'Priya', when: 'Yesterday', text: 'First time I made it to four workouts in one week. Thank you all for the push on Tuesday!', likes: [['❤️', 11], ['👍', 6], ['😮', 1]], talk: [['Taylor', 'So proud of you, Priya!', 'Yesterday', { n: 3, r: [['Priya', 'Thank you coach 💕', 'Yesterday'], ['Dana', 'She never skips!', 'Yesterday'], ['Priya', '@Dana only on Sundays', 'Yesterday'], ['Grace', 'Teach us your ways', 'Yesterday']] }], ['Maya', 'Amazing! See you at five next week 🙌', 'Yesterday'], ['Chloe', 'Legend.', 'Yesterday']] },
  { by: 'Taylor', role: 'Coach', when: '2 days ago', text: 'Welcome to our 4 new members this week 👋 Say hello below and tell us your #1 goal for the next 12 weeks!', likes: [['❤️', 13], ['👍', 8]], early: [['Hana', 'Hi all! My goal is ten full push-ups.', '2 days ago'], ['Leila', 'Sleep before midnight. Wish me luck 😴', '2 days ago'], ['Taylor', 'Love these. Keep them coming!', '2 days ago']], talk: [['Maya', 'Welcome everyone! Week 8 for me. The first two weeks are the hardest, then it just clicks 🙌', '2 days ago']] },
];
