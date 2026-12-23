// Everything the sample shows. The people and the numbers are made up.
export const LB = 0.45359237;

// plate pictures: width, height, plate size and thickness, in points
export const SIZE = {
  'd150-lit': [94, 160, 150, 26], 'd112-lit': [82, 122, 112, 26], 'd112-dim': [82, 122, 112, 26], 'd48-lit': [52, 58, 48, 20], 'd48-dim': [52, 58, 48, 20],
  'd164-now': [100, 174, 164, 26], 'd164-lit': [100, 174, 164, 26], 'd132-dim': [88, 142, 132, 26], 'd132-lit': [88, 142, 132, 26], 'd150-dim': [94, 160, 150, 26], 'd164-dim': [100, 174, 164, 26],
  w45: [114, 196, 186, 32], w35: [102, 176, 166, 28], w25: [92, 154, 144, 25], w10: [74, 120, 110, 19], w5: [60, 94, 84, 15], w2: [50, 72, 62, 12],
};

// the week on the bar: plate size follows the minutes
export const WEEK = [
  { date: 14, day: 'Monday', head: ['Upper Body', 'Sculpt'], n: 6, min: 45, img: 'd150-lit', is: 'done', tip: 'Done', list: 'upper', sum: { min: 47, sets: 19, vol: 9840 } },
  { date: 15, day: 'Tuesday', head: ['Incline', 'Walk'], min: 30, img: 'd112-lit', is: 'done', tip: 'Done', sum: { min: 31 } },
  { date: 16, day: 'Wednesday', head: ['Rest', 'day'], img: 'd48-lit', is: 'rest', past: true, tip: 'Rest' },
  { date: 17, day: 'Thursday', head: ['Lower Body', 'Strength'], n: 5, min: 50, img: 'd164-now', is: 'today', tip: 'Today', list: 'lower' },
  { date: 18, day: 'Friday', head: ['Full Body', 'Power'], n: 5, min: 40, img: 'd132-dim', is: 'next', tip: 'Tomorrow', list: 'full' },
  { date: 19, day: 'Saturday', head: ['Incline', 'Walk'], min: 30, img: 'd112-dim', is: 'next', tip: 'Saturday' },
  { date: 20, day: 'Sunday', head: ['Rest', 'day'], img: 'd48-dim', is: 'rest', tip: 'Rest' },
];

export const LOWER = [
  { id: 'squat', name: 'Back Squat', kind: 'bar', sets: 4, reps: '6 to 8', r: 8, w: 105, step: 5, min: 45, max: 315, rest: 150, last: '100 lb x 8', best: 105,
    how: ['Rest the bar across your upper back, feet shoulder-width apart.', 'Push your hips back and lower until your thighs are parallel to the floor.', 'Drive through your heels to stand, and squeeze your glutes at the top.'] },
  { id: 'thrust', name: 'Hip Thrust', kind: 'bar', sets: 4, reps: '8 to 10', r: 10, w: 155, step: 5, min: 45, max: 405, rest: 120, last: '150 lb x 10', best: 155,
    how: ['Upper back on the bench, bar over your hips, feet flat.', 'Drive through your heels until your hips are level with your knees.', 'Pause for a full second at the top, ribs down, then lower with control.'] },
  { id: 'rdl', name: 'DB Romanian Deadlift', kind: 'db', sets: 3, reps: '8 to 10', r: 10, w: 45, step: 5, min: 5, max: 75, rest: 90, last: '40 lb x 10', best: 45,
    how: ['Stand tall with a dumbbell in each hand, knees soft.', 'Push your hips back and let the dumbbells travel down your legs, back flat.', 'Stop when you feel your hamstrings stretch, then drive your hips forward.'] },
  { id: 'lunge', name: 'Walking Lunge', kind: 'db', sets: 3, reps: '10 each leg', r: 10, legs: 2, w: 20, step: 5, min: 5, max: 75, rest: 90, last: '20 lb x 10', best: 20,
    how: ['Stand tall with a dumbbell in each hand.', 'Step forward and lower your back knee toward the floor.', 'Drive through your front heel straight into the next step.'] },
  { id: 'curl', name: 'Lying Leg Curl', kind: 'stack', sets: 3, reps: '12 to 15', r: 15, w: 60, step: 10, min: 10, max: 100, rest: 60, last: '60 lb x 12', best: 60,
    how: ['Lie face down with your ankles under the pad, hips pressed into the bench.', 'Curl your heels toward your glutes.', 'Squeeze at the top, then lower slowly.'] },
];
const row = (name, dose) => ({ name, dose });
export const LISTS = {
  lower: LOWER.map((e) => row(e.name, e.reps.includes('leg') ? `${e.sets} sets, ${e.reps}` : `${e.sets} sets of ${e.reps}`)),
  upper: [row('Dumbbell Bench Press', '4 sets of 8 to 10'), row('Lat Pulldown', '3 sets of 10 to 12'), row('Seated Cable Row', '3 sets of 10 to 12'), row('Shoulder Press', '3 sets of 8 to 10'), row('Bicep Curl', '3 sets of 12'), row('Tricep Pushdown', '3 sets of 12')],
  full: [row('Trap Bar Deadlift', '4 sets of 5 to 6'), row('Goblet Squat', '3 sets of 10 to 12'), row('Kettlebell Swing', '3 sets of 15'), row('Push-up', '3 sets of 10'), row('Plank Row', '3 sets of 10')],
};

export const GOAL = { kcal: 1820, p: 140, c: 170, f: 60 };
export const MEALS = {
  crepes: { name: 'Protein Crepes', kcal: 534, p: 52, c: 40, f: 18 }, poke: { name: 'Ahi Tuna Poke Bowl', kcal: 474, p: 48, c: 39, f: 14 },
  smoothie: { name: 'Apple Pie Protein Smoothie', kcal: 230, p: 16, c: 29, f: 7 }, chicken: { name: 'Apple Rosemary Braised Chicken', kcal: 498, p: 49, c: 38, f: 17 },
  salmon: { name: 'Salmon with Lemon Couscous', kcal: 522, p: 37, c: 47, f: 20 }, steak: { name: 'Arugula Bowl with Steak', kcal: 548, p: 44, c: 54, f: 19 },
  stirfry: { name: 'Chicken Veggie Stir Fry', kcal: 492, p: 37, c: 45, f: 20 }, acai: { name: 'Acai Bowl', kcal: 486, p: 40, c: 37, f: 22 },
};
export const SLOTS = [{ at: 'Breakfast', meal: 'crepes', eaten: true }, { at: 'Lunch', meal: 'poke' }, { at: 'Snack', meal: 'smoothie' }, { at: 'Dinner', meal: 'chicken' }];
export const GROCERY = [['Produce', ['Apples', 'Avocados', 'Cucumber', 'Lemons', 'Fresh rosemary']], ['Protein', ['Ahi tuna', 'Chicken thighs', 'Eggs', 'Vanilla protein powder']], ['Pantry', ['Brown rice', 'Sesame seeds', 'Cinnamon']]];

// weekly weigh-ins, in kilograms
export const WEIGHTS = [['Oct 28', 63.5], ['Nov 4', 63.2], ['Nov 11', 62.8], ['Nov 18', 62.6], ['Nov 25', 62.2], ['Dec 2', 61.9], ['Dec 9', 61.6], ['Dec 16', 61.3]];
export const TAPE = [['Chest', 88.6, 88.0], ['Waist', 71.4, 74.2], ['Hips', 97.8, 99.6]];
export const PERWEEK = [4, 5, 4, 5, 5, 4, 5, 2];
export const BADGES = [[1, 'First Rep', 'bd-1'], [10, 'Getting Going', 'bd-10'], [25, 'Committed', 'bd-25'], [50, 'Halfway Hero', 'bd-50x'], [100, 'Century Club', 'bd-100x']];

export const CHAT = [
  ['day', 'Monday'],
  ['t', 'Great walk this morning, Maya! Your pace is up almost a full minute per km since Foundation. 🙌', '6:05 PM'],
  ['m', 'Thanks! Honestly felt easy today. Should I bump the incline next time?', '6:22 PM'],
  ['t', "Yes, go to 10% and keep the same 30 minutes. How's the knee since we switched you to the lighter lunges?", '6:40 PM'],
  ['day', 'Today'],
  ['m', 'Barely noticed it on Friday. Ready for lower body 💪', '7:55 AM'],
  ['t', "Love it. Squats are at 105 lb today. If set 3 moves fast, you've earned 110 on the last set. Last week of Build, let's finish it strong!", '8:10 AM'],
];
export const POSTS = [
  { by: 'Jordan', role: 'Nutrition coach', when: '2 h', photo: 'poke', text: 'Meal-prep favourite 🥢 48 g of protein and ready in 15 minutes. Double the batch, it keeps for three days in the fridge.', likes: 12, talk: [['Maya', 'This is on my plan for lunch today, so good!'], ['Jordan', 'Try it with a squeeze of lime on top 🍋']] },
  { by: 'Taylor', role: 'Coach', when: '5 h', text: "What's your biggest win this week? 🏆", poll: [['Hit a new PR 💪', 4], ['Protein goal every day 🍗', 3], ["Didn't miss a single workout", 3], ['Slept 7+ hours every night 😴', 1]], likes: 9, talk: [] },
  { by: 'Taylor', role: 'Coach', when: '1 day', text: 'Welcome to our 4 new members this week 👋 Say hello below and tell us your #1 goal for the next 12 weeks!', likes: 21, talk: [['Maya', 'Welcome everyone! Week 8 for me. The first two weeks are the hardest, then it just clicks 🙌']] },
];
