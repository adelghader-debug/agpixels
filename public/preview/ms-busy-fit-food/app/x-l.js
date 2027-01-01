// The states of the cycle tracker that no numbered screen showed yet.
import { $ } from './stage.js';
import { ACT, OPEN, changed } from './core.js';
import { C, scene } from './cycle.js';
import { NOW, plus } from './cal.js';
import { at, see, tab, sheetTo, tap } from './to.js';

const cyc = (s, y) => { scene(s); see('cycle', y); }, sex = (x) => { scene('day9'); C.sex = x; changed(); };
// her history with one period she forgot to log: the long gap stays in the list and is left out of the average
const gapped = () => { scene('day9'); const l = [35, 36, 28, 29, 97, 28, 27, 28, 28]; let s = C.periods.at(-1).s; const p = [{ s, e: plus(s, 4) }]; [...l].reverse().forEach((n) => { s = plus(s, -n); p.unshift({ s, e: plus(s, 4) }); }); C.periods = p; };
const swapOpen = () => { ACT.start(); OPEN.exswap(); };
const calDay = (d) => { tab('calendar'); $(`#calendar .grid [data-x="${d}"]`)?.click(); };

export const MORE = [
  ['More', 'Cycle: clients who do not see it', [
    ['l-male', 'A client who is male: Today', 'No card and no question. Habits are followed by the rest of the day.', () => { sex('Male'); tab('today', '[data-hb]'); }, []],
    ['l-male-progress', 'A client who is male: Progress', 'No bands, no cycle line under the weight, no Cycle part.', () => { sex('Male'); tab('progress'); }, []],
    ['l-male-set', 'A client who is male: Settings', 'Only Nutrition stands under Trackers.', () => { sex('Male'); see('settings', '[data-cyrow]'); }, []],
    ['l-male-swap', 'A client who is male: swap reasons', 'Without "Period symptoms".', () => { sex('Male'); swapOpen(); }, []],
    ['l-blank', 'Gender not filled in yet', 'Nothing about cycles shows. Cycle tracking is only named once Female is picked.', () => { scene('setup'); C.sex = ''; see('settings'); OPEN.profile(); }, []],
    ['l-tomale', 'Female changed by mistake', 'The tracker is hidden at once. Her days are kept for 30 days, so changing it back brings them back.', () => { scene('day9'); see('settings'); OPEN.profile(); tap('[data-x=Male]'); }, []],
  ]],
  ['More', 'Cycle: every state', [
    ['l-never', '"Don\'t ask again"', 'The card is gone for good. Settings and Progress still have it.', () => { scene('setup'); tab('today', '[data-cyc]'); ACT.cnever(); }, []],
    ['l-first', 'Nothing logged yet, on Progress', 'No bands and no legend under the weight, only the line to begin.', () => { scene('first'); tab('progress', '[data-cyc2]'); }, []],
    ['l-exact', 'What her coach sees, in full', 'Opened with "See exactly what", during the set-up and in Settings.', () => { scene('day9'); see('cset'); $('#cset .seeall').click(); at('cset', '.seeall'); }, []],
    ['l-logged', 'Today, after she logged', 'The card says what she logged.', () => { scene('day9'); C.logs[NOW] = { flow: 'spotting', sym: { Cramps: 2, Bloating: 1 }, energy: 3, sleep: 2 }; tab('today', '[data-cyc]'); }, []],
    ['l-chips', 'Mood, cravings and digestion', 'The chips further down. A second tap makes it moderate.', () => { scene('day9'); tab('today', '[data-cyc]'); OPEN.feel(); tap('[data-x=Irritable]'); tap('[data-x=Chocolate]'); tap('[data-x=Chocolate]'); sheetTo('.syms[aria-label=Mood]'); $('.modal .body').scrollTop -= 30; }, []],
    ['l-twice', 'Period started, a second time', 'Within a few days the app asks instead of starting a new one.', () => { scene('day9'); tab('today', '[data-cyc]'); ACT.pstart(); }, []],
    ['l-ovu', 'A tap on another day of the circle', 'The name of the phase always says "estimated".', () => { cyc('both'); ACT.cday('2026-12-14'); }, []],
    ['l-late', 'Late, on her cycle page', 'The same question as on Today.', () => cyc('late'), []],
    ['l-gap', 'A period she forgot to log', 'The gap of 97 days stays in the list, but does not count in the average. Only her last six cycles do.', () => { gapped(); see('cycle'); ACT.allp(); at('cycle', '.trip.avg'); }, []],
    ['l-none', 'She picked "I don\'t get periods right now"', 'Nothing about cycles shows, and nobody asks why.', () => { scene('day9'); Object.assign(C, { on: false, asked: true, profile: 'none' }); tab('progress', '[data-cyc2]'); }, []],
    ['l-ctype', 'Change her cycle type', 'From Cycle settings, any time. Her past periods stay.', () => { scene('day9'); see('cset'); OPEN.ctype(); }, []],
    ['l-noalert', 'The alert with another cycle type', 'It says why none comes.', () => { scene('irregular'); see('cset', '[data-act=calert]'); }, []],
    ['l-peri', 'Logging in perimenopause', 'Hot flushes and night sweats stand first.', () => { scene('peri'); tab('today', '[data-cyc]'); OPEN.feel(); }, []],
    ['l-calper', 'A period day in the calendar', 'With what she logged. A tap opens that day of her cycle.', () => { scene('day9'); calDay('2026-12-09'); at('calendar', '#calendar [data-open=cycday]'); }, []],
    ['l-bell', 'The alert, two days later', 'It stays in her bell until she logs her period, or until the expected days are over.', () => { scene('premenstrual'); C.periods.forEach((p) => { p.s = plus(p.s, -2); p.e = plus(p.e, -2); }); tab('today', '[data-cyc]'); OPEN.news(); }, []],
    ['l-nobody', 'Who looked, just after she started', 'Also after she deleted everything and began again.', () => { scene('day9'); C.unseen = true; see('cset', '.seeall'); OPEN.looked(); }, []],
    ['l-again', 'Turned on again', 'Everything she logged is back.', () => { scene('day9'); Object.assign(C, { on: false, asked: true }); see('cset'); ACT.ctoggle(); }, []],
  ]],
];
