// The studio on Thursday, December 17, 2026. Everyone and every number is made up.
import { RESET } from './core.js';
export const TEAM = [
  { n: 'Taylor Reid', role: 'Owner', mail: 'taylor@msbusyfit.com', phone: '+1 416 555 0148', tz: 'Toronto', locale: 'English (Canada)', joined: 'Jan 12, 2026', on: 'Jan 12, 2026', you: true },
  { n: 'Jordan Blake', role: 'Admin', mail: 'jordan@msbusyfit.com', phone: '+1 416 555 0172', tz: 'Toronto', locale: 'English (Canada)', joined: 'Feb 3, 2026', on: 'Feb 4, 2026', shares: true },
  { n: 'Rowan Ellis', role: 'Coach', mail: 'rowan@msbusyfit.com', phone: 'Not set', tz: 'Vancouver', locale: 'English (Canada)', joined: 'Jun 22, 2026', on: 'Jun 23, 2026' },
  { n: 'Samira Haddad-Lindqvist', role: 'Coach', mail: 'samira@msbusyfit.com', phone: 'Not set', tz: 'London', locale: 'English (UK)', joined: 'Dec 14, 2026', on: '' },
];
// st: stage. d7: days logged out of 7, and how they went. cy: what she lets her coaches see of her cycle
const C = (n, st, coach, o = {}) => ({ n, st, coach, mail: `${n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '.')}@postbox.ca`, tags: [], d7: 0, d7k: 'n', cy: '', sex: 'Female', tz: 'Toronto', joined: 'Oct 26, 2026', ago: '7 weeks', ...o });
const ALL = [
  C('Maya Okafor', 'Active', 'Taylor Reid', { tags: ['Challenge', 'High Ticket', 'Nutrition', 'Indian'], d7: 6, d7k: 'g', cy: 'summary', why: 'On track' }),
  C('Priya Raman', 'Active', 'Taylor Reid', { tags: ['Challenge', 'Nutrition'], d7: 7, d7k: 'g', cy: 'full', why: 'On track', done: 'Taylor' }),
  C('Chloe Martin', 'Active', 'Taylor Reid', { tags: ['Traveling', 'Challenge'], d7: 2, d7k: 'r', cy: 'off', why: 'Missed 2 workouts in a row', tz: 'Lisbon' }),
  C('Dana Whitfield', 'Active', 'Taylor Reid', { tags: ['Challenge'], d7: 5, d7k: 'a', cy: 'summary', why: 'Off on macros 3 days in a row', tz: 'London' }),
  C('Grace Lindholm', 'Active', 'Taylor Reid', { tags: ['Low Ticket', 'Challenge'], d7: 6, d7k: 'g', why: 'Pain reported on Dec 16, right shoulder' }),
  C('Sofia Marchetti', 'Active', 'Jordan Blake', { tags: ['Vacation'], d7: 0, d7k: 'n', cy: 'summary', why: 'No app activity for 5 days' }),
  C('Wilhelmina Vandenberg-Achterberg', 'Active', 'Taylor Reid', { tags: ['High Ticket', 'Nutrition', 'Indian', 'Challenge', 'Traveling'], d7: 4, d7k: 'a', why: 'Program ends in 4 days', tz: 'Vancouver' }),
  C('Hana Suzuki', 'Active', 'Jordan Blake', { tags: ['Nutrition'], d7: 7, d7k: 'g', cy: 'full', why: 'On track', done: 'Jordan' }),
  C('Leila Farouk', 'Active', 'Rowan Ellis', { d7: 3, d7k: 'r', why: 'No message from you for 9 days' }),
  C('Nora Bergström', 'Trial', 'Taylor Reid', { d7: 5, d7k: 'a', ago: '9 days', joined: 'Dec 8, 2026', why: 'On track' }),
  C('Imani Brooks', 'Trial', 'Rowan Ellis', { d7: 1, d7k: 'r', ago: '4 days', joined: 'Dec 13, 2026', why: 'On track' }),
  C('Beatriz Alves', 'Lead', 'Taylor Reid', { inv: '2 days', joined: 'Dec 15, 2026' }),
  C('Ruth Oyelaran', 'Lead', 'Taylor Reid', { draft: true, joined: 'Dec 16, 2026' }),
  C('Marta Kowalczyk', 'Paused', 'Jordan Blake', { tags: ['Low Ticket'], ago: '5 months', joined: 'Jul 6, 2026' }),
  C('Ellen Drew', 'Churned', 'Taylor Reid', { ago: '8 months', joined: 'Apr 2, 2026' }),
  C('Aisha Karim', 'Ended', 'Rowan Ellis', { ago: '6 months', joined: 'Jun 1, 2026' }),
];
export const CLIENTS = [], ME = {}, by = (n) => CLIENTS.find((c) => c.n === n || c.n.split(' ')[0] === n), mine = (c) => c.coach === ME.n;
export const start = () => { CLIENTS.splice(0, CLIENTS.length, ...structuredClone(ALL)); Object.assign(ME, { n: 'Taylor Reid', role: 'Owner', unit: 'lbs' }); TEAM.forEach((t) => { t.grant = t.n === 'Rowan Ellis'; }); };
export const boss = () => ME.role !== 'Coach', active = () => CLIENTS.filter((c) => c.st === 'Active');
export const ZONES = [{ head: 'Americas' }, ['Toronto', 'Toronto', 'America/Toronto, UTC −5'], ['Vancouver', 'Vancouver', 'America/Vancouver, UTC −8'], ['New York', 'New York', 'America/New_York, UTC −5'], ['Sao Paulo', 'São Paulo', 'America/Sao_Paulo, UTC −3'], { head: 'Europe' }, ['London', 'London', 'Europe/London, UTC +0'], ['Lisbon', 'Lisbon', 'Europe/Lisbon, UTC +0'], ['Paris', 'Paris', 'Europe/Paris, UTC +1'], { head: 'Asia' }, ['Dubai', 'Dubai', 'Asia/Dubai, UTC +4'], ['Kolkata', 'Kolkata', 'Asia/Kolkata, UTC +5:30'], ['Tokyo', 'Tokyo', 'Asia/Tokyo, UTC +9'], { head: 'Pacific' }, ['Sydney', 'Sydney', 'Australia/Sydney, UTC +11'], ['Auckland', 'Auckland', 'Pacific/Auckland, UTC +13']];
export const OFF = { Toronto: 0, Vancouver: -3, London: 5, Lisbon: 5 }, clock = (t, tz = 'Toronto') => { const [h, m] = t.split(':').map(Number), x = (h + (OFF[tz] || 0) + 24) % 24; return `${x % 12 || 12}:${String(m).padStart(2, '0')} ${x < 12 ? 'AM' : 'PM'}`; };

/* the library */
const E = (id, n, type, mus, eq, tags, o = {}) => ({ id, n, type, mus, eq, tags, at: 0, ...o });
export const EXES = [], WORKOUTS = [], PROGRAMS = [], FORMS = [], RECIPES = [], BOOKS = [];
const LIB = {
  EXES: [E('squat', 'Back Squat', 'Strength', ['Quads', 'Glutes'], ['Barbell'], ['Squat', 'Compound', 'Bilateral', 'Knee dominant', 'Quads', 'Glutes', 'Barbell'], { used: 6, video: true, at: 9 }), E('thrust', 'Hip Thrust', 'Strength', ['Glutes', 'Hamstrings'], ['Barbell', 'Bench'], ['Hinge', 'Compound', 'Hip dominant', 'Glutes'], { used: 5, video: true, at: 8 }), E('rdl', 'DB Romanian Deadlift', 'Strength', ['Hamstrings', 'Glutes'], ['Dumbbell'], ['Hinge', 'Compound', 'Hamstrings', 'Dumbbell'], { used: 4, video: true, at: 7 }), E('lunge', 'Walking Lunge', 'Strength', ['Quads', 'Glutes'], ['Dumbbell'], ['Lunge', 'Unilateral', 'Dumbbell'], { used: 3, video: true, at: 6 }), E('curl', 'Lying Leg Curl', 'Strength', ['Hamstrings'], ['Machine'], ['Isolation', 'Hamstrings', 'Machine'], { used: 2, at: 5 }), E('bench', 'Dumbbell Bench Press', 'Strength', ['Chest', 'Triceps'], ['Dumbbell', 'Bench'], ['Push', 'Compound', 'Chest', 'Dumbbell'], { used: 4, video: true, at: 4 }), E('pull', 'Lat Pulldown', 'Strength', ['Lats', 'Biceps'], ['Cable', 'Machine'], ['Pull', 'Compound', 'Lats'], { used: 3, at: 3 }), E('plank', 'Side Plank with Hip Dip', 'Core', ['Obliques'], ['Mat'], ['Isometric', 'Core', 'Unilateral'], { used: 1, at: 2 }), E('slides', 'Wall Slides', 'Mobility', ['Shoulders', 'Rotator cuff'], ['Body weight'], ['Mobility', 'Warm-up', 'Shoulders'], { used: 0, at: 1, video: true }), E('knee', 'Terminal Knee Extension', 'Mobility', ['Quads', 'Knees'], ['Long loop band'], ['Mobility', 'Knees', 'Low impact'], { used: 1, at: 10, lock: true })],
  WORKOUTS: [{ id: 'lower', n: 'Lower Body Strength', tags: ['Lower body', 'Barbell', 'Glutes', 'Strength'], min: 50, list: 'lower' }, { id: 'upper', n: 'Upper Body Sculpt', tags: ['Upper body', 'Dumbbell'], min: 45, list: 'upper' }, { id: 'full', n: 'Full Body Power', tags: ['Full body', 'Kettlebell', 'Power'], min: 40, list: 'full' }, { id: 'core', n: 'Core and Mobility', tags: ['Core', 'Mobility'], min: 20, list: 'upper' }, { id: 'hotel', n: 'Hotel Room Circuit, No Equipment Needed', tags: ['Travel', 'Full body', 'Body weight', 'Circuit'], min: 25, list: 'full' }, { id: 'glute', n: 'Glute Finisher', tags: ['Glutes', 'Lower body'], min: 15, list: 'lower' }, { id: 'push', n: 'Push Day, Dumbbells', tags: ['Upper body', 'Dumbbell', 'Strength'], min: 40, list: 'upper' }, { id: 'glcore', n: 'Glutes and Core', tags: ['Glutes', 'Core'], min: 35, list: 'lower' }, { id: 'quick', n: 'Quick Full Body', tags: ['Full body', 'Dumbbell'], min: 25, list: 'upper' }, { id: 'legs', n: 'Leg Day, Heavy', tags: ['Lower body', 'Barbell', 'Strength'], min: 55, list: 'lower' }],
  PROGRAMS: [{ id: 'lean', n: 'Strong & Lean', d: 'Three phases of four weeks: foundation, build, peak.', w: 12, on: 6 }, { id: 'reset', n: 'Spring Strength Reset', d: 'Back to the basics after a break.', w: 6, on: 2 }, { id: 'travel', n: 'Travel Light', d: 'Short sessions without a gym.', w: 4, on: 0 }, { id: 'hollow', n: 'Untitled program', d: '', w: 4, on: 0, bare: true }],
  FORMS: [{ id: 'week', n: 'Weekly check-in', d: 'Six quick questions, every Thursday.', k: 'Check-in' }, { id: 'nut', n: 'Nutrition check-in', d: 'How the food went.', k: 'Nutrition check-in' }, { id: 'intake', n: 'Welcome questions', d: 'Before the first call.', k: 'Intake' }],
  BOOKS: [{ n: 'Eating Out Without Stress', f: 'eating-out.pdf', s: '1.2 MB', to: ['Maya Okafor', 'Priya Raman', 'Dana Whitfield'] }, { n: 'Stretching at Home', f: 'stretching-at-home.pdf', s: '2.4 MB', to: ['Grace Lindholm'] }, { n: 'Training While Travelling, Three Workouts Without Equipment', f: 'travel-workouts-final-version.pdf', s: '1.8 MB', to: [] }],
};
export const FQ = [{ q: 'How was your energy this week?', k: 'Rating', min: 1, max: 10, need: true }, { q: 'How much did you sleep on most nights?', k: 'Single choice', o: ['Less than 6 hours', '6 to 7 hours', '7 to 8 hours', 'More than 8 hours'], need: true }, { q: 'What went well?', k: 'Multiple choice', o: ['Workouts', 'Meals', 'Water', 'Steps', 'Sleep'], need: true }, { q: 'On how many days did you hit your protein goal?', k: 'Number', need: true }, { q: 'What was your biggest win?', k: 'Text', need: true }, { q: 'When is your next trip?', k: 'Date' }];
const libs = { EXES, WORKOUTS, PROGRAMS, FORMS, BOOKS };
export const restock = () => Object.entries(libs).forEach(([k, l]) => l.splice(0, l.length, ...structuredClone(LIB[k])));
start(); restock(); RESET.unshift(() => { start(); restock(); });
export const exe = (id) => EXES.find((e) => e.id === id), wk = (id) => WORKOUTS.find((w) => w.id === id);
