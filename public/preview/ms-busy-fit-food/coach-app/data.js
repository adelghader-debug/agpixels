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
  { date: 14, day: 'Monday', head: ['Upper Body', 'Sculpt'], n: 6, min: 45, img: 'd150-lit', is: 'done', list: 'upper', sum: { min: 47, sets: 19, vol: 9840 } },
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
  { id: 'lunge', name: 'Walking Lunge', kind: 'db', gear: 'Dumbbells', sets: 3, reps: '10 each leg', r: 10, legs: 2, w: 20, rest: 90, last: [20, 10], best: 20, note: 'Light on purpose, for your knee.', swaps: ['Split Squat', 'Step-up'] },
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
  { id: 'form', icon: 'clipboard', t: 'Weekly check-in', s: '6 questions, due today', go: 'form' },
  { id: 'call', icon: 'video', t: 'Video call with Taylor', s: '5:30 PM', join: true },
];
export const HABITS = [
  { t: 'Hit 8,000 steps', n: 3, i: 'shoe' }, { t: 'Protein at every meal', n: 8, i: 'fork', on: true }, { t: '10-min evening stretch', n: 10, i: 'stretch' },
];
export const HABITWEEK = [4, 4, 4];                     // how many of the 4 habits were done on Monday, Tuesday, Wednesday
export const WATER = { ml: 1750, goal: 3000, streak: 5, week: [['Fri', 2750], ['Sat', 3000], ['Sun', 3250], ['Mon', 3000], ['Tue', 3000], ['Wed', 3000]] };

export const GOAL = { kcal: 1825, p: 140, c: 170, f: 65 };
const I = (s) => s.split('; ').map((x) => x.split(' | '));
export const MEALS = {
  crepes: { name: 'Protein Crepes', type: 'Breakfast', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 534, p: 52, c: 40, f: 18, min: 10, ing: I('Eggs | 2; Egg whites | 120 ml; Vanilla protein powder | 30 g; Greek yogurt | 150 g; Strawberries | 120 g; Almond butter | 15 g'), how: ['Blend the eggs, egg whites and protein powder until smooth.', 'Cook thin crepes in a non-stick pan, about one minute on each side.', 'Fill with yogurt and berries, then top with almond butter.'] },
  poke: { name: 'Ahi Tuna Poke Bowl', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Asian', meat: 'No meat', kcal: 474, p: 48, c: 39, f: 14, min: 15, note: 'Add lime on top. Double it, tomorrow is covered.', ing: I('Ahi tuna | 170 g; Cooked rice | 130 g; Avocado | 40 g; Cucumber | 80 g; Soy sauce | 15 ml; Nori | 2 g; Sesame seeds | 5 g'), how: ['Cut the tuna into cubes and toss with the soy sauce.', 'Slice the cucumber and avocado.', 'Build the bowl on the rice and finish with nori and sesame.'] },
  smoothie: { name: 'Apple Pie Protein Smoothie', type: 'Snack', fits: ['Breakfast', 'Snack'], food: 'American', meat: 'No meat', kcal: 230, p: 16, c: 29, f: 7, min: 5, ing: I('Apple | 1; Milk | 200 ml; Vanilla protein powder | 12 g; Cinnamon | 1 g; Walnuts | 8 g'), how: ['Core and chop the apple.', 'Blend everything with a handful of ice.', 'Top with cinnamon.'] },
  family: { name: 'Steak Salad, Family Size', type: 'Dinner', fits: ['Dinner'], food: 'Mediterranean', meat: 'Beef', kcal: 0, p: 0, c: 0, f: 0, bare: true, min: 25, ing: I('Lean steak | 600 g; Arugula | 200 g; Cherry tomatoes | 400 g'), how: ['Sear the steak and let it rest.', 'Slice it over the salad.'] },
  chicken: { name: 'Apple Rosemary Braised Chicken', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'American', meat: 'Chicken', kcal: 498, p: 49, c: 38, f: 17, min: 25, ing: I('Chicken thighs | 220 g; Apple | 1; Onion | 80 g; Fresh rosemary | 3 g; Chicken broth | 150 ml; Butter | 5 g; Potatoes | 120 g'), how: ['Brown the chicken on both sides.', 'Add onion, apple, rosemary and broth.', 'Cover and simmer for 15 minutes. Serve with the potatoes.'] },
  salmon: { name: 'Salmon with Lemon Couscous', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Mediterranean', meat: 'No meat', kcal: 522, p: 37, c: 47, f: 20, min: 20, ing: I('Salmon | 150 g; Couscous | 60 g; Lemon | 1; Zucchini | 100 g; Olive oil | 5 ml; Parsley | 5 g'), how: ['Roast the salmon for 12 minutes.', 'Pour hot water over the couscous and leave it for five minutes.', 'Stir in lemon, zucchini and parsley.'] },
  steak: { name: 'Arugula Bowl with Steak', type: 'Lunch', fits: ['Lunch', 'Dinner'], food: 'Mediterranean', meat: 'Beef', kcal: 548, p: 44, c: 54, f: 19, min: 15, ing: I('Lean steak | 160 g; Arugula | 60 g; Cooked quinoa | 180 g; Cherry tomatoes | 100 g; Feta | 20 g; Balsamic vinegar | 10 ml'), how: ['Sear the steak for three minutes on each side and let it rest.', 'Toss arugula, quinoa and tomatoes with the vinegar.', 'Slice the steak on top and add the feta.'] },
  stirfry: { name: 'Chicken Veggie Stir Fry', type: 'Dinner', fits: ['Lunch', 'Dinner'], food: 'Asian', meat: 'Chicken', kcal: 492, p: 37, c: 45, f: 20, min: 15, ing: I('Chicken breast | 150 g; Broccoli | 100 g; Bell pepper | 80 g; Cooked rice | 130 g; Soy sauce | 15 ml; Sesame oil | 10 ml'), how: ['Slice the chicken and fry it hot for five minutes.', 'Add the vegetables for three more minutes.', 'Finish with soy sauce and serve on rice.'] },
  acai: { name: 'Acai Bowl', type: 'Breakfast', fits: ['Breakfast'], food: 'American', meat: 'No meat', kcal: 486, p: 40, c: 37, f: 22, min: 5, ing: I('Frozen acai | 100 g; Vanilla protein powder | 40 g; Banana | 60 g; Almonds | 20 g; Coconut flakes | 8 g'), how: ['Blend the acai, protein powder and banana.', 'Pour into a bowl.', 'Top with almonds and coconut.'] },
};
export const SLOTNAMES = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
export const PLAN = [['acai', 'steak', 'smoothie', 'stirfry'], ['crepes', 'poke', 'smoothie', 'salmon'], ['acai', 'stirfry', 'smoothie', 'chicken'], ['crepes', 'poke', 'smoothie', 'chicken'], ['acai', 'steak', 'smoothie', 'salmon'], ['crepes', 'salmon', 'smoothie', 'stirfry'], ['acai', 'poke', 'smoothie', 'steak']];
// where the coach leaves a choice: weekday and meal, then the meals to choose from. Only one of them counts
export const EITHER = { '3-3': ['chicken', 'salmon'], '6-3': ['steak', 'stirfry'] };
export const SLOTS = [{ at: 'Breakfast', meal: 'crepes', eaten: true }, { at: 'Lunch', meal: 'poke' }, { at: 'Snack', meal: 'smoothie' }, { at: 'Dinner', meal: 'chicken' }];
export const PILLS = [{ t: 'Creatine', dose: '5 g, every day', note: 'Any time of day, with water.', week: [1, 1, 1, 1, 0, 1], on: true }, { t: 'Vitamin D', dose: '1,000 IU, with breakfast', note: '', week: [1, 1, 0, 1, 1, 1] }];
export const GUIDE = ['Anchor every meal with 30 g or more of protein and put most of your carbs around training. 3 L of water a day.', 'One flexible meal per week. Enjoy it, no guilt. On rest days swap the rice for extra vegetables, and keep the protein where it is. If you are hungry at night, move the snack to after dinner.'];
export const AISLES = { Produce: 'Strawberries, Avocado, Cucumber, Apple, Onion, Fresh rosemary, Potatoes, Lemon, Zucchini, Parsley, Arugula, Cherry tomatoes, Broccoli, Bell pepper, Banana', 'Meat and seafood': 'Ahi tuna, Chicken thighs, Salmon, Lean steak, Chicken breast', 'Dairy and eggs': 'Eggs, Egg whites, Greek yogurt, Milk, Butter, Feta', Frozen: 'Frozen acai' };

// weekly weigh-ins, in kilograms
export const WEIGHTS = [['Oct 28', 63.5], ['Nov 4', 63.2], ['Nov 11', 62.8], ['Nov 18', 62.6], ['Nov 25', 62.2], ['Dec 2', 61.9], ['Dec 9', 61.6], ['Dec 16', 61.3]];
// tape measurements, in centimetres, one a fortnight
export const TAPE = [['Chest', [88.6, 88.4, 88.2, 88.0]], ['Waist', [74.2, 73.1, 72.3, 71.4]], ['Hips', [99.6, 98.9, 98.4, 97.8]], ['Left bicep', [28.2, 28.4, 28.7, 29.0]], ['Left thigh', [55.4, 55.6, 55.9, 56.2]]];
export const PERWEEK = [4, 5, 4, 5, 5, 4, 5, 2];
export const PAIN = [['Left knee', 4, 'Dec 4'], ['Lower back', 2, 'Nov 12']];
export const HEALTH = { steps: 5240, kcal: 286, sleep: '7h 20m', week: [['F', 8890], ['S', 6920], ['S', 9760], ['M', 8412], ['T', 10236], ['W', 7185], ['T', 5240]] };

// 33 badges, as in the app: number on the plate, name, what it takes, how far, goal
const B = (n, t, d, at, of, lit = `${n}`) => ({ n, t, d, at, of, img: at >= of ? `bd-${lit}` : `bd-${lit}x` });
export const BADGES = (() => { const w = 34, h = 128, m = 184, kg = 104600; return [
  B(1, 'First Rep', '1 workout', w, 1), B(10, 'Getting Going', '10 workouts', w, 10), B(25, 'Committed', '25 workouts', w, 25, '25p'), B(50, 'Halfway Hero', '50 workouts', w, 50), B(100, 'Century Club', '100 workouts', w, 100), B(200, 'Iron Will', '200 workouts', w, 200), B(365, 'Relentless', '365 workouts', w, 365),
  B(7, 'Habit Starter', '7 habit check-ins', h, 7), B(30, 'Habit Hero', '30 habit check-ins', h, 30), B(50, 'Habit Builder', '50 habit check-ins', h, 50), B(200, 'Habit Master', '200 habit check-ins', h, 200), B(500, 'Habit Legend', '500 habit check-ins', h, 500),
  B(1, 'First Bite', '1 meal logged', m, 1), B(25, 'Meal Logger', '25 meals logged', m, 25, '25p'), B(100, 'Nutrition Pro', '100 meals logged', m, 100),
  B(7, 'Hydration Habit', '7 days in a row', 7, 7), B(30, 'Hydration Hero', '30 days in a row', 5, 30), B(7, 'Step Streak', '7 days in a row', 3, 7), B(30, 'Step Master', '30 days in a row', 3, 30), B(4, 'Monthly Mover', '4 weeks in a row', 7, 4), B(12, 'Quarter Crusher', '12 weeks in a row', 7, 12),
  B(10, 'Bronze Contributor', '10 posts or comments', 4, 10), B(50, 'Silver Contributor', '50 posts or comments', 4, 50), B(200, 'Gold Contributor', '200 posts or comments', 4, 200),
  B(1, 'Champion', '1 challenge won', 0, 1), B(3, 'Dominator', '3 challenges won', 0, 3), B(10, 'Legend', '10 challenges won', 0, 10),
  B(100, 'Monkey Muscle', '100 kg lifted', kg, 100), B(1000, 'Gorilla Gains', '1,000 kg lifted', kg, 1000, '1K'), B(5000, 'Giraffe Strength', '5,000 kg lifted', kg, 5000, '5K'), B(12000, 'Bus Mover', '12,000 kg lifted', kg, 12000, '12K'), B(40000, 'Semi Strength', '40,000 kg lifted', kg, 40000, '40K'), B(150000, 'Whale Lifter', '150,000 kg lifted', kg, 150000, '150K'),
]; })();
export const LIFTED = 104600;

export const RACE = { title: 'December Reps', when: 'December 1 to 31', rule: '10 points for a workout, 5 for a day on target', food: { Priya: 9, Maya: 8, Chloe: 7, Dana: 5, Grace: 6, Sofia: 2 }, text: 'A friendly push through the busiest month of the year. Every workout you finish counts, short ones too.', board: [['Priya', 12], ['Maya', 10], ['Chloe', 9], ['Dana', 7], ['Grace', 6], ['Sofia', 4]] };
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
  { icon: 'fork', t: 'Your coach replied about your dinner', s: 'Great plate. Next time try 1 katori of curry.', w: '1 hour ago', act: 'data-act="reply2"', fresh: true },
  { icon: 'calendar-i', t: 'Your period may start in about 2 days', s: 'Only you see this.', w: 'Today', act: 'data-go="cycle"', fresh: true, cycle: true },
  { icon: 'talk', t: 'New message from Taylor', s: "Love it. Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set.", w: '2 hours ago', go: 'chat', fresh: true },
  { icon: 'clipboard', t: 'Check-in form assigned', s: 'Weekly check-in', w: '3 hours ago', go: 'form', fresh: true },
  { icon: 'cup', t: 'Badge unlocked', s: 'Semi Strength', w: '3 days ago', go: 'badges' },
  { icon: 'bowl', t: 'Nutrition goal updated', s: 'Your nutrition goal is now 1,825 cal, 140 g protein, 170 g carbs, 65 g fat.', w: '1 week ago', go: 'nutrition' },
  { icon: 'calendar-i', t: 'New program assigned', s: 'Strong & Lean has been assigned to you.', w: '7 weeks ago', go: 'calendar' },
];

export const CHAT = [
  ['day', 'Monday'],
  ['t', 'Great walk this morning, Maya! Your pace is up almost a full minute per km since Foundation. 🙌', '6:05 PM', { re: ['❤️', 1] }],
  ['m', 'Thanks! Honestly felt easy today. Should I bump the incline next time?', '6:22 PM'],
  ['t', 'Yes, go to 10% and keep the same 30 minutes.', '6:38 PM', { quote: 'Should I bump the incline next time?' }],
  ['t', '', '6:40 PM', { voice: '0:24' }],
  ['day', 'Today'],
  ['m', 'Lunch is ready to go 💪', '7:55 AM', { photo: 'poke' }],
  ['t', "Love it. Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set. Last week of Build, let's finish it strong!", '8:10 AM'],
];
export const GROUP = [['day', 'Today'], ['note', 'Priya completed Upper Body Sculpt!'], ['g', 'Twelve down. Who is coming with me on Saturday?', '7:12 AM', { who: 'Priya' }], ['g', 'Saturday walk for me too', '7:40 AM', { who: 'Chloe' }], ['m', 'Lower body today. I am catching up 😄', '7:58 AM']];
export const POSTS = [
  { by: 'Jordan', role: 'Coach', when: '2 hours ago', recipe: 'poke', photo: 'poke', text: 'Meal-prep favourite 🥢 48 g of protein and ready in 15 minutes. Double the batch, it keeps for three days in the fridge.', likes: [['❤️', 7], ['👍', 5]], talk: [['Maya', 'This is on my plan for lunch today, so good!', '1 hour ago'], ['Jordan', 'Try it with a squeeze of lime on top 🍋', '1 hour ago']] },
  { by: 'Taylor', role: 'Coach', when: '5 hours ago', text: "What's your biggest win this week? 🏆", poll: [['Hit a new PR 💪', 4], ['Protein goal every day 🍗', 3], ["Didn't miss a single workout", 3], ['Slept 7+ hours every night 😴', 1]], likes: [['👍', 9]], talk: [] },
  { by: 'Priya', when: 'Yesterday', text: 'First time I made it to four workouts in one week. Thank you all for the push on Tuesday!', likes: [['❤️', 11], ['👍', 6], ['😮', 1]], talk: [['Taylor', 'So proud of you, Priya!', 'Yesterday'], ['Maya', 'Amazing! See you at five next week 🙌', 'Yesterday'], ['Chloe', 'Legend.', 'Yesterday']] },
  { by: 'Taylor', role: 'Coach', when: '2 days ago', text: 'Welcome to our 4 new members this week 👋 Say hello below and tell us your #1 goal for the next 12 weeks!', likes: [['❤️', 13], ['👍', 8]], talk: [['Maya', 'Welcome everyone! Week 8 for me. The first two weeks are the hardest, then it just clicks 🙌', '2 days ago']] },
];
