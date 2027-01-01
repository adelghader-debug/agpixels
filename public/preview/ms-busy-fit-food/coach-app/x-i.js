// The library, the editors, training, the calendar, the meal plan and the workouts: the states no other numbered screen shows. Also pulling a list down to load it again, and the keyboard.
import { $, $$, calm } from './stage.js';
import { S, app, views, RESET, icon, go, back, buzz, clamp } from './core.js';
import { Z, paint, close, OPENED, toast, film } from './kit.js';
import { by, exe, WORKOUTS } from './roster.js';
import { openClient } from './client.js';
import { openLib } from './library.js';
import { openExercise } from './exercise.js';
import { openMeal } from './meal.js';
import { openForm } from './form.js';
import { openEditor } from './workout.js';
import { openProgram } from './program.js';
import { openPlan, PLANS } from './plan.js';
import { openPreview, openRecord } from './session.js';
import { recipe } from './recipe.js';
import { calTo } from './ccal.js';
import { pro } from './profile.js';
import { tr } from './training.js';

/* pull the Library down: a plate turns at the top while the list is loaded again */
const UNDO = []; let soonT = 0; const clear = () => { clearTimeout(soonT); UNDO.splice(0).forEach((f) => f()); };
const pulled = (n = 62) => { const v = views.library; if (!$('.xi-pull', v)) { const e = document.createElement('div'); e.className = 'xi-pull'; e.setAttribute('role', 'status'); e.setAttribute('aria-label', 'Loading again'); e.innerHTML = '<img src="img/mini-now.webp" alt="">'; v.append(e); v.classList.add('xi-off'); UNDO.push(() => { e.remove(); v.classList.remove('xi-off'); v.style.removeProperty('--xi-top'); }); } v.style.setProperty('--xi-top', `${n}px`); };
/* the schedule follows the finger from the left edge, and the client's page lies underneath */
const aside = (n) => { const a = views[S.view], b = views[S.trail.at(-1) || 'client']; if (!a.classList.contains('xi-top')) { a.classList.add('xi-top'); b.classList.add('xi-under'); UNDO.push(() => { a.classList.remove('xi-top'); b.classList.remove('xi-under'); a.style.translate = ''; }); } a.style.translate = `${n}px 0`; };
{ let p = null; const y = (e) => e.touches?.[0].clientY ?? e.clientY, x = (e) => e.touches?.[0].clientX ?? e.clientX;
  const down = (e) => { p = null; if (!e.target.closest?.('.view') || app.classList.contains('ask') || UNDO.length) return; const left = (x(e) - app.getBoundingClientRect().left) / S.z; if (S.view === 'library' && views.library.scrollTop < 1) p = { k: 'pull', y: y(e), x: x(e), n: 0 }; else if (S.view === 'schedule' && left < 24 && S.trail.length) p = { k: 'side', x: x(e), n: 0 }; };
  const drag = (e) => { if (!p) return; if (p.k === 'side') { p.n = Math.max(0, (x(e) - p.x) / S.z); aside(p.n); return; } const d = (y(e) - p.y) / S.z; if (!p.n && (d < 14 || Math.abs(x(e) - p.x) > d)) { if (Math.abs(x(e) - p.x) > 16 || d < -4) p = null; return; } p.n = clamp(d * 0.5, 0, 84); pulled(p.n); };
  const up = () => { const q = p; p = null; if (!q?.n) return; const stop = (e) => { e.stopPropagation(); e.preventDefault(); }; app.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => app.removeEventListener('click', stop, true), 60); if (q.k === 'pull' && q.n >= 46) { pulled(); buzz(); soonT = setTimeout(() => { clear(); paint('library'); }, calm.matches ? 60 : 1000); return; } clear(); if (q.k === 'side' && q.n > 90) back(); };
  addEventListener('touchstart', down, { passive: true }); addEventListener('touchmove', drag, { passive: true }); addEventListener('touchend', up); addEventListener('touchcancel', up); addEventListener('mousedown', down); addEventListener('mousemove', drag); addEventListener('mouseup', up); }

/* the phone's keyboard: the page or window ends above it */
const kb = document.createElement('div'); kb.className = 'xi-kb'; kb.setAttribute('aria-hidden', 'true'); kb.innerHTML = `<p>${[...'qwertyuiop'].map((k) => `<b>${k}</b>`).join('')}</p><p>${[...'asdfghjkl'].map((k) => `<b>${k}</b>`).join('')}</p><p><b class="w">⇧</b>${[...'zxcvbnm'].map((k) => `<b>${k}</b>`).join('')}<b class="w">⌫</b></p><p><b class="w2">123</b><b class="sp">space</b><b class="w2">Done</b></p>`; app.append(kb);
const quietKeys = () => { app.classList.remove('xi-typing'); app.style.removeProperty('--xi-kb'); }; kb.addEventListener('click', quietKeys); app.addEventListener('focusout', () => { if (app.classList.contains('xi-typing')) setTimeout(() => { if (!document.activeElement?.matches('input,textarea')) quietKeys(); }, 30); });
const typing = (label) => { const root = app.classList.contains('ask') ? $('.modal', app) : $('.view.on', app), e = $$('input,textarea', root).find((x) => `${x.getAttribute('aria-label')} ${x.placeholder}`.includes(label)); if (!e) throw new Error(`No field "${label}"`); app.classList.add('xi-typing'); app.style.setProperty('--xi-kb', `${kb.offsetHeight}px`); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' }); };

let turn = 0; RESET.push(() => { turn += 1; clear(); quietKeys(); dispatchEvent(new PointerEvent('pointercancel')); });

export const more = ({ spot, tap, type, hold, see }) => {
  const MAYA = () => by('Maya'), c = (tab, n = 'Maya') => () => openClient(n, tab), g = (id) => () => go(id), lib = (k) => () => openLib(k), plan = () => openPlan(MAYA(), PLANS(MAYA())[0].id), on = (d, n = 'Maya', m) => () => { openClient(n, 'calendar'); calTo(d, m); };
  const own = (...open) => () => { tr(MAYA()).own = true; openClient('Maya', 'training'); open.forEach((k) => { OPENED[k] = true; }); }, sched = () => { tr(MAYA()).own = true; openClient('Maya', 'training'); go('schedule'); };
  const root = () => (app.classList.contains('ask') ? $('.modal', app) : $('.view.on', app)), last = () => $$('.modal .btn', app).at(-1).click(), text = (t, i = 0) => () => { const l = $$('button', root()).filter((b) => b.textContent.trim() === t); if (!l.length) throw new Error(`No button that says "${t}"`); l.at(i).click(); }, nth = (t, i) => () => spot(t, i).click(), quiet = () => $('.toast', app).classList.remove('on');
  // bring what this screen is about into sight: words, or an element
  const bring = (w, to = 0.42) => { if (!w) return; if (typeof w === 'string' && $('.toast.on', app)?.textContent.includes(w)) return; const r0 = root(), e = typeof w === 'function' ? w(r0) : $$('*', r0).filter((x) => x.textContent.includes(w) && x.getClientRects().length).at(-1); if (!e) throw new Error(`Not on the screen: ${w}`); let s = e.parentElement; while (s && s !== app && !(s.scrollHeight > s.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(s).overflowY))) s = s.parentElement; if (!s || s === app) return; const r = e.getBoundingClientRect(), q = s.getBoundingClientRect(), y = r.top + Math.min(r.height, 120) / 2; if (y < q.top + 110 || y > q.top + q.height * 0.62 || typeof w === 'function') s.scrollTop += y - q.top - q.height * to; };
  const at = (w, to) => () => bring(w, to), keys = (label) => () => typing(label);
  const row = ([id, name, say, state, start, taps = [], look]) => [id, name, say, () => { const me = ++turn; Object.assign(Z, state); start(); paint(); const walk = (l) => { for (let i = 0; i < l.length; i++) { const x = l[i]; if (typeof x === 'number') { setTimeout(() => { if (me === turn) walk(l.slice(i + 1)); }, x); return; } if (typeof x === 'function') x(); else if (Array.isArray(x)) type(...x); else tap(x); } }; walk(taps); if (look) [170, 420].forEach((t) => setTimeout(() => { if (me === turn) (typeof look === 'function' && look.length === 0 ? look() : bring(look)); }, t)); }, []];
  // press and hold something and carry it: the same finger movements as a coach makes
  const carry = (from, to, wait, over) => () => { const me = turn; setTimeout(() => { if (me !== turn) return; const a = from(), r = a.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 120), y = r.top + r.height / 2, ev = (n, el, q, w) => el.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, clientX: q, clientY: w, pointerId: 1, isPrimary: true })); ev('pointerdown', a, x, y); setTimeout(() => { if (me !== turn) return; const t = to().getBoundingClientRect(), tx = t.left + t.width * (over || 0.5), ty = t.top + t.height / 2; ev('pointermove', app, x + 4, y - 12); ev('pointermove', app, tx, ty); }, wait); }, 200); };
  const noDays = () => { const f = () => $$('.modal .dowp [aria-pressed="true"]', app)[0]; for (let i = 0; i < 8 && f(); i++) f().click(); }, act = (kind) => [() => tap('Add activity'), text(kind)], add = (...l) => [...l, 'Add to calendar'];
  const G = (name, rows) => ['More', name, rows.map(row)];
  return [
    G('PDF library', [
      ['i-book-busy', 'PDFs are being uploaded', 'The button turns until all files are in', { hold: true }, g('books'), ['Upload PDF']],
      ['i-book-del', 'Delete a PDF', 'It asks first', {}, g('books'), ['Delete']],
      ['i-book-people', 'Who has the PDF', 'Tick to give it, untick to take it away', {}, g('books'), ['Assign to clients', 'Grace Lindholm', 'Dana Whitfield'], at('Assign “', 0.1)],
      ['i-book-find', 'Search for a client', 'The window stays above the keyboard', {}, g('books'), ['Assign to clients', ['Search', 'gr'], keys('Search clients')]],
    ]),
    G('Library', [
      ['i-lib-sort', 'Sort the exercises', '', {}, lib('exercises'), ['Sort']],
      ['i-lib-tag', 'Filtered by one tag', 'The button says which', {}, lib('exercises'), ['Filter by tag', text2('Glutes'), () => close()]],
      ['i-lib-tags', 'Filtered by two tags', 'Everything with one of the two', {}, lib('exercises'), ['Filter by tag', text2('Glutes'), text2('Lats'), () => close()]],
      ['i-lib-switch', 'Another section', 'Search and tags start empty again', {}, lib('workouts'), [['Search', 'glute'], 'Programs']],
      ['i-lib-select', 'Several exercises at once', 'Archive or delete them together', {}, lib('exercises'), ['Select', 'Back Squat', 'DB Romanian Deadlift']],
      ['i-lib-archived', 'Two exercises archived', '', {}, lib('exercises'), ['Select', 'Back Squat', 'DB Romanian Deadlift', 'Archive']],
      ['i-lib-delete', 'Delete several exercises', 'It asks first', {}, lib('exercises'), ['Select', 'Wall Slides', 'Delete']],
      ['i-lib-noarch', 'Archiving fails', '', { lib2: true }, lib('exercises'), ['Select', 'Back Squat', 'Archive']],
      ['i-lib-nodel', 'Deleting fails', '', { lib2: true }, lib('exercises'), ['Select', 'Wall Slides', 'Delete', last]],
      ['i-lib-pull', 'Pull down to load again', 'A plate turns at the top', {}, lib('workouts'), [() => pulled()]],
      ['i-lib-none-ex', 'No exercises yet', '', { lib2: 'empty' }, lib('exercises')],
      ['i-lib-none-pr', 'No programs yet', '', { lib2: 'empty' }, lib('programs')],
      ['i-lib-none-fo', 'No forms yet', '', { lib2: 'empty' }, lib('forms')],
      ['i-lib-none-me', 'No meals yet', '', { lib2: 'empty' }, lib('meals')],
      ['i-lib-err-ex', 'The exercises do not load', '', { lib: 'err' }, lib('exercises')],
      ['i-lib-err-pr', 'The programs do not load', '', { lib: 'err' }, lib('programs')],
      ['i-lib-err-fo', 'The forms do not load', '', { lib: 'err' }, lib('forms')],
      ['i-lib-err-me', 'The meals do not load', '', { lib: 'err' }, lib('meals')],
    ]),
    G('Archive and delete', [
      ['i-arch', 'Archive a workout', 'The same question for programs, forms and meals', {}, () => openEditor('lower'), ['Details', 'Archive workout']],
      ['i-arch-ex', 'Archive an exercise', 'Says where it is used', {}, () => openExercise('squat'), ['Archive exercise']],
      ['i-forever', 'Delete forever', 'The same question everywhere in the Library', {}, () => openProgram('travel'), ['Delete forever']],
    ]),
    G('Exercise', [
      ['i-ex-new', 'New exercise', 'Save is off until there is a name', {}, () => openExercise('')],
      ['i-ex-used', 'Where an exercise is used', 'Tap a row to open that workout', {}, () => openExercise('squat'), ['Used in 6 workouts']],
      ['i-ex-tags', 'Tags of an exercise', 'Muscles and equipment are added by themselves', {}, () => openExercise('squat'), [], at((v) => $$('h2,h3,label,.fl', v).find((h) => h.textContent.trim().startsWith('Tags')), 0.14)],
      ['i-ex-tags2', 'Muscles of an exercise', '', {}, () => openExercise('squat'), [], at((v) => $$('h2,h3,h4,label,.fl,small,p', v).find((h) => h.textContent.trim() === 'Lower body'), 0.3)],
      ['i-ex-text', 'Cues, instructions and video', '', {}, () => openExercise('squat'), [], at((v) => $$('h2,h3,label,.fl', v).find((h) => h.textContent.trim().startsWith('Cues')), 0.14)],
      ['i-ex-busy', 'An exercise is being saved', '', { hold: true }, () => openExercise('squat'), ['Save']],
      ['i-ex-err', 'An exercise is not saved', '', { save: 'on' }, () => openExercise('squat'), ['Save']],
    ]),
    G('Meal', [
      ['i-meal-new', 'New meal', 'An empty photo box', {}, () => openMeal('')],
      ['i-meal-one', 'New meal, ingredients and steps', 'One empty line of each, the last one cannot be removed', {}, () => openMeal(''), [], at((v) => $$('h2', v).find((h) => h.textContent === 'Ingredients'), 0.16)],
      ['i-meal-tags', 'Allergens, and when it fits', '', {}, () => openMeal('crepes'), [], at((v) => $$('h2,h3,label,.fl', v).find((h) => h.textContent.trim().startsWith('Allergens')), 0.14)],
      ['i-meal-kind', 'Cuisine, meat and flavor', '', {}, () => openMeal('crepes'), [], at((v) => $$('h2,h3,label,.fl', v).find((h) => h.textContent.trim().startsWith('Cuisine')), 0.14)],
      ['i-meal-steps', 'The steps of a meal', '', {}, () => openMeal('crepes'), [], at((v) => $$('h2,h3,label,.fl', v).find((h) => h.textContent.trim().startsWith('Directions')), 0.14)],
      ['i-meal-own', 'A copy for one client', 'The meal in the Library stays as it is', {}, plan, ['Edit a copy of Protein Crepes']],
      ['i-meal-crop', 'The cover photo', 'Move it and choose', {}, () => openMeal('crepes'), ['Change the cover photo']],
      ['i-meal-photo', 'No access to photos', '', { photo: true }, () => openMeal(''), ['Add cover photo']],
      ['i-meal-err', 'A meal is not saved', '', { save: 'on' }, () => openMeal('crepes'), ['Save']],
    ]),
    G('Form', [
      ['i-form-opt', 'The choices of a question', 'Add, change, remove', {}, () => openForm('week'), [], at((v) => $$('.qed', v)[1], 0.2)],
      ['i-form-rate', 'A rating', 'Lowest and highest number', {}, () => openForm('week'), [], at((v) => $('.qed', v), 0.2)],
      ['i-form-end', 'The end of a form', '', {}, () => openForm('week'), [], 'Archive form'],
      ['i-form-noopt', 'A question without choices', '', {}, () => openForm('week'), ['Add question', () => type('Question 7', 'Where do you train?'), () => $$('#form .qed', app).at(-1).querySelectorAll('.chips button')[1].click(), 'Save']],
      ['i-form-busy', 'A form is being saved', '', { hold: true }, () => openForm('week'), ['Save']],
      ['i-form-err', 'A form is not saved', '', { save: 'on' }, () => openForm('week'), ['Save']],
    ]),
    G('Program', [
      ['i-prog-new', 'New program', '', {}, () => openProgram('')],
      ['i-prog-text', 'The seven days', 'With how saving works', {}, () => openProgram('lean'), [], 'Tap any day to add'],
      ['i-prog-busy', 'A program is being saved', '', { hold: true }, () => openProgram('lean'), ['Save program']],
      ['i-prog-err', 'A program is not saved', '', { save: 'on' }, () => openProgram('lean'), ['Save program']],
      ['i-prog-nobody', 'Nobody is on this program', '', {}, () => openProgram('travel'), ['Push to assigned clients', last]],
      ['i-day-many', 'A day with several activities', 'Each can be removed', {}, () => openProgram('lean'), ['Thursday']],
      ['i-day-rest', 'Mark as rest day', 'It asks when activities would go', {}, () => openProgram('lean'), ['Thursday', 'Rest day']],
      ['i-day-clear', 'A rest day', 'Clear it to add activities', {}, () => openProgram('lean'), ['Wednesday']],
      ['i-day-pick', 'A workout for the day', 'Search by name or tag', {}, () => openProgram('lean'), ['Monday', 'Glute Finisher'], 'Selected: '],
      ['i-day-none', 'No workout with that name', '', {}, () => openProgram('lean'), ['Monday', ['Search name or tag', 'zzz']], 'No matches'],
      ['i-day-title', 'Cardio on a day', 'With a title for the client', {}, () => openProgram('lean'), ['Monday', text('Cardio')], 'Shown to your client'],
      ['i-day-all', 'The same in every week', '', {}, () => openProgram('lean'), ['Wednesday', 'Apply to all weeks'], 'Apply to all weeks'],
      ['i-day-keys', 'While you type', 'The window stays above the keyboard', {}, () => openProgram('lean'), ['Monday', text('Cardio'), ['Title', 'Easy bike ride'], keys('Title')]],
    ]),
    G('Workout', [
      ['i-work-one', 'One exercise ticked', 'It takes two for a superset', {}, () => openEditor('lower'), ['Select Back Squat']],
      ['i-work-circuit', 'A circuit', 'Made from two ticked exercises', {}, () => openEditor('lower'), ['Select Back Squat', 'Select Hip Thrust', 'Circuit'], at((v) => $('.grp2', v), 0.18)],
      ['i-work-added', 'An exercise was added', 'It starts with 3 sets of 8-12', {}, () => openEditor(''), ['Add exercise', 'Hip Thrust'], at((v) => $('.exc', v), 0.2)],
      ['i-work-tags', 'Its tags come along', 'The workout takes the tags of the exercise', {}, () => openEditor(''), ['Add exercise', 'Hip Thrust', quiet], at((v) => $('.tgs.big', v), 0.3)],
      ['i-work-min', 'The minutes of a workout', 'Auto works them out from the exercises', {}, () => openEditor('lower'), ['Details'], 'Estimated minutes'],
      ['i-work-time', 'Counted in time', 'Seconds typed or picked, once per side', {}, () => openEditor('lower'), [], 'Timer runs once per side'],
      ['i-work-carry', 'From reps to time', '“30 sec each side” comes along', {}, () => openEditor(''), ['Add exercise', 'Side Plank', () => text('Reps')(), ['Reps', '30 sec each side'], text('Time')], 'Timer runs once per side'],
      ['i-work-drop', 'Drop sets open', 'Reps, percent of the weight, rest', {}, () => openEditor('lower'), ['Drop sets (1)'], at((v) => $('.drr', v), 0.42)],
      ['i-work-rest', 'Rest after an exercise', '', {}, () => openEditor('lower'), [], 'Rest after'],
      ['i-work-web', 'A section made on the web', 'Its exercises can be changed', {}, () => openEditor('lower'), [], at((v) => $('.webl', v), 0.16)],
      ['i-work-drag', 'Drag a card', 'A line shows where it lands', {}, () => openEditor('lower'), [at((v) => $$('.blk', v)[2], 0.2), carry(() => $$('#workout .blk', app)[2].querySelector('.grip'), () => $$('#workout .blk', app)[2].querySelector('.pair2'), 260, 0.3)]],
      ['i-work-create', 'A new exercise from its name', '', {}, () => openEditor('lower'), ['Add exercise', ['Search', 'Banded Side Step']]],
      ['i-work-creating', 'The exercise is being made', '', { hold: true }, () => openEditor('lower'), ['Add exercise', ['Search', 'Banded Side Step'], 'Create “']],
      ['i-work-nocreate', 'The exercise is not made', '', { save: 'on' }, () => openEditor('lower'), ['Add exercise', ['Search', 'Banded Side Step'], 'Create “']],
      ['i-work-load', 'Exercises are loading', '', { picker: 'load' }, () => openEditor('lower'), ['Add exercise']],
      ['i-work-60', 'The end of the list', 'At most 60 are shown', {}, () => openEditor('lower'), ['Add exercise'], 'Showing 60 of'],
      ['i-work-keys', 'While you search', 'The window stays above the keyboard', {}, () => openEditor('lower'), ['Add exercise', ['Search', 'plank'], keys('Search or type')]],
      ['i-work-busy', 'A workout is being saved', '', { hold: true }, () => openEditor('lower'), ['Save workout']],
      ['i-work-err', 'A workout is not saved', '', { save: 'on' }, () => openEditor('lower'), ['Save workout']],
    ]),
    G('Training', [
      ['i-tr-copy', 'A private copy is made', 'The library stays as it is', {}, c('training'), ['Customize for this client']],
      ['i-pool-open', 'A workout from the pool', 'Tap one to open it', {}, own('pool'), ['Open Lower Body, Knee Friendly']],
      ['i-tr-day', 'The window of a day', 'Remove, add, or make it a rest day', {}, sched, ['Monday']],
      ['i-tr-updated', 'A workout is put on a day', '', { first: true }, sched, ['Tuesday', () => $$('.modal .row', app).find((b) => b.matches('button') && b.textContent.includes('Full Body Power')).click()]],
      ['i-tr-removed', 'A workout is taken off a day', '', { first: true }, sched, ['Monday', 'Remove ', () => close()]],
      ['i-tr-rest', 'A day becomes a rest day', '', { first: true }, sched, ['Monday', 'Mark as rest day']],
      ['i-tr-cal', 'The calendar follows', 'After every change', {}, sched, ['Monday', 'Mark as rest day']],
      ['i-tr-twice', 'Already on this day', '', {}, sched, ['Monday', () => $$('.modal .row', app).find((b) => b.matches('button') && b.textContent.includes('Upper Body Sculpt')).click()]],
      ['i-tr-drag', 'Carry a workout to a day', 'The day lights up', {}, sched, [at((v) => $$('h2', v).find((h) => h.textContent.startsWith('Workout pool')), 0.55), carry(() => $('#schedule [data-drag="full"] .hit', app), () => $$('#schedule .dayr', app)[5], 520, 0.45)]],
      ['i-tr-named', 'A workout has a new name', 'For this client only', { first: true }, own('pool'), ['Rename Lower Body', ['Workout name', 'Legs, Knee Friendly'], 'Save']],
      ['i-tr-reset', 'Back to the library name', '', { first: true }, own('pool'), ['Rename Lower Body', ['Workout name', ''], 'Save']],
      ['i-tr-keys', 'While you rename', 'The window stays above the keyboard', {}, own('pool'), ['Rename Lower Body', keys('Workout name')]],
      ['i-tr-drop', 'Take a workout out of the pool', 'It names the days it is on', {}, own('pool'), ['Remove Lower Body']],
      ['i-pool-add', 'Workouts for the pool', 'At most 60 are shown', {}, own('pool'), [text('Add workout'), 'Glute Finisher', 'Glutes and Core'], 'Showing 60 of 84'],
      ['i-pool-own', 'Custom workouts', "This client's own ones", {}, own('pool'), [text('Add workout'), 'Custom workouts']],
      ['i-pool-tags', 'Filtered by two tags', '', {}, own('pool'), [text('Add workout'), text2('Glutes'), text2('Lower body')]],
      ['i-pool-load', 'Workouts are loading', '', { picker: 'load' }, own('pool'), [text('Add workout')]],
      ['i-pool-none', 'No workout with that name', '', {}, own('pool'), [text('Add workout'), ['Search', 'zzz']]],
      ['i-swipe', 'Swipe back from the edge', 'The page follows the finger, Training lies below', {}, sched, [() => aside(150)]],
    ]),
    G('Add-ons', [
      ['i-addo-tick', 'An extra was added', 'Green tick for new ones, grey for what was there', {}, own('addo'), [text('Exercise'), 'Hip Thrust']],
      ['i-addo-load', 'Exercises are loading', '', { picker: 'load' }, own('addo'), [text('Exercise')]],
      ['i-addo-load2', 'Workouts are loading', '', { picker: 'load' }, own('addo'), [text('Workout')]],
      ['i-addo-edit', 'An extra without numbers', 'Examples stand in the empty boxes', {}, own('addo'), ['Edit Side Plank']],
      ['i-addo-busy', 'An extra is being saved', '', { hold: true }, own('addo'), ['Edit Lying Leg Curl', 'Save']],
      ['i-addo-err', 'An extra is not saved', '', { addon: true }, own('addo'), ['Edit Lying Leg Curl', 'Save']],
      ['i-addo-keys', 'While you type', 'The window stays above the keyboard', {}, own('addo'), ['Edit Lying Leg Curl', keys('Notes')]],
    ]),
    G('Calendar', [
      ['i-cal-done', 'A day that is done', 'With every habit ticked', {}, on('2026-12-14', 'Priya')],
      ['i-cal-missed', 'A day with a missed walk', 'Also a photo day and an ebook', {}, on('2026-12-15')],
      ['i-cal-skip', 'A day with a skipped workout', '', {}, on('2026-12-10', 'Priya')],
      ['i-cal-next', 'Tomorrow', 'An appointment and a message', {}, on('2026-12-18')],
      ['i-cal-rest', 'A rest day', 'With a body stat', {}, on('2026-12-16')],
      ['i-cal-menu', 'What you can do with a finished one', '', {}, on('2026-12-10'), ['Options for Lower Body Strength']],
      ['i-cal-del', 'Delete one activity', 'It asks first', {}, c('calendar'), ['Options for Meal plan', 'Delete']],
      ['i-cal-week', 'Hold an activity in the week', '', {}, on('2026-12-17', 'Maya', 'week'), [() => hold('Lower Body Strength')]],
      ['i-cal-dots', 'The habit dots of a month', 'Filled when every habit was done', {}, on('2026-12-17', 'Priya', 'month'), [], at((v) => $('.cmo', v), 0.2)],
      ['i-cal-list', 'Tap a date in the month', 'Its day stands below', {}, on('2026-12-18', 'Maya', 'month'), [], 'Tap a date to see'],
    ]),
    G('Schedule a program', [
      ['i-sch-avoid', 'Exercises from the avoid list', 'Six names, then how many more', {}, c('calendar'), [() => { pro(MAYA()).avoid = ['squat', 'thrust', 'deadlift', 'lunge', 'curl', 'press', 'row', 'pulldown']; }, 'Schedule a program', 'Strong & Lean'], "On Maya's Avoid these list"],
      ['i-sch-manual', 'You move the phases', '', {}, c('calendar'), ['Schedule a program', 'Spring Strength Reset', 'Manual'], 'Manual'],
      ['i-sch-date', 'The day it starts', 'Picked from a month, so it is always a real date', {}, c('calendar'), ['Schedule a program', () => $('.modal .pickf', app).click()]],
      ['i-sch-busy', 'The program is being scheduled', '', { hold: true }, c('calendar'), ['Schedule a program', 'Spring Strength Reset', last]],
      ['i-sch-done', 'The program is on the calendar', 'The window closes, the week is filled', {}, c('calendar'), ['Schedule a program', 'Spring Strength Reset', last, 200, 'Week']],
    ]),
    G('Add an activity', [
      ['i-act-call', 'A video call', 'With the meeting link', {}, c('calendar'), [...act('Video call'), ['Meeting link', 'https://zoom.us/j/8412']]],
      ['i-act-form', 'A check-in with a form', '', {}, c('calendar'), [...act('Check-in'), () => $('.modal .pickf', app).click(), 'Weekly check-in']],
      ['i-act-forms', 'Choose the form', '', {}, c('calendar'), [...act('Check-in'), () => $('.modal .pickf', app).click()]],
      ['i-act-msg', 'An auto message', 'Written now, sent later', {}, c('calendar'), act('Auto message')],
      ['i-act-me', 'Sent in your own name', '', {}, c('calendar'), [...act('Auto message'), ['Message', 'How did this week go? Reply here 👋'], text('Me')]],
      ['i-act-cardio', 'Cardio', 'The title is filled in when you leave it empty', {}, c('calendar'), act('Cardio')],
      ['i-act-appt', 'An appointment', '', {}, c('calendar'), act('Appointment')],
      ['i-act-photo', 'A photo reminder', '', {}, c('calendar'), act('Photo')],
      ['i-act-stat', 'A body stat reminder', '', {}, c('calendar'), act('Body stat')],
      ['i-act-find', 'Search for a workout', 'By name or tag, × clears it', {}, c('calendar'), ['Add activity', ['Search name or tag', 'glute']]],
      ['i-act-60', 'The end of the workouts', 'At most 60 are shown', {}, c('calendar'), ['Add activity'], 'Showing 60 of 84'],
      ['i-act-avoid', 'A workout from the avoid list', '', {}, c('calendar'), ['Add activity', 'Lower Body Strength'], 'Avoid these list'],
      ['i-act-zone', 'A client in another time zone', 'The time is on her clock', {}, c('calendar', 'Dana'), act('Cardio'), 'Dana is in London'],
      ['i-act-hers', 'A call, in her time', 'With the same moment for you', {}, c('calendar', 'Dana'), act('Video call'), 'for you'],
      ['i-act-mine', 'A call, in your time', 'With the same moment for her', {}, c('calendar', 'Dana'), [...act('Video call'), ['Time', '10:00'], 'My time'], 'for Dana'],
      ['i-act-weekly', 'Every week', 'Pick the days and how many weeks', {}, c('calendar'), [...act('Cardio'), 'Weekly', 'Tuesday'], 'On these days'],
      ['i-act-keys', 'While you type', 'The window stays above the keyboard', {}, c('calendar'), [...act('Auto message'), keys('Message')]],
      ['i-act-busy', 'An activity is being added', '', { hold: true }, c('calendar'), add(...act('Cardio'))],
      ['i-act-done', 'The activity is on the calendar', 'The window closes, the day shows it', {}, c('calendar'), add(...act('Cardio'), ['Title', 'Easy bike ride']), 'Easy bike ride'],
      ['i-err-workout', 'No workout picked', '', {}, c('calendar'), add('Add activity')],
      ['i-err-form', 'No form picked', '', {}, c('calendar'), add(...act('Check-in'))],
      ['i-err-msg', 'No message written', '', {}, c('calendar'), add(...act('Auto message'))],
      ['i-err-link', 'No meeting link', '', {}, c('calendar'), add(...act('Video call'))],
      ['i-err-http', 'Not a web link', '', {}, c('calendar'), add(...act('Video call'), ['Meeting link', 'zoom.us/j/8412'])],
      ['i-err-time', 'Not a time', '', {}, c('calendar'), add(...act('Cardio'), ['Time', '7'])],
      ['i-err-day', 'No day of the week', '', {}, c('calendar'), add(...act('Cardio'), 'Weekly', noDays)],
      ['i-err-weeks', 'No number of weeks', '', {}, c('calendar'), add(...act('Cardio'), 'Weekly', ['For how many weeks', '0'])],
    ]),
    G('Move an activity', [
      ['i-move-ok', 'An activity was moved', '', {}, c('calendar'), ['Options for Lower Body Strength', 'Reschedule', () => $$('.modal button[data-act="dbin"]', app).find((b) => !b.disabled && b.textContent.trim() === '19').click(), last]],
      ['i-move-appt', 'Move an appointment', 'The coach moves it directly', {}, on('2026-12-18'), ['Options for Studio session', 'Reschedule']],
      ['i-move-time', 'Not a time', '', {}, c('calendar'), ['Options for Lower Body Strength', 'Reschedule', ['New time', '7'], last], 'Time must be HH:MM'],
    ]),
    G('Nutrition', [
      ['i-nut-new', 'A new client', 'Starts with 1,800 calories', {}, c('nutrition', 'Leila')],
      ['i-nut-saved', 'The targets are saved', '', {}, c('nutrition'), ['More protein', 'Save targets']],
      ['i-nut-err', 'The targets are not saved', '', { save: 'on' }, c('nutrition'), ['More protein', 'Save targets']],
      ['i-nut-or', 'A choice in the live plan', 'Two dinners with / between them', {}, c('nutrition'), [], at((v) => $('.planc .orr', v), 0.5)],
      ['i-nut-marks', 'All her plans', 'Scheduled, ended and draft', {}, c('nutrition'), [], 'Travel days'],
      ['i-nut-copied', 'A plan is copied', 'The copy is a draft', {}, c('nutrition'), ['Copy this meal plan'], 'Travel days'],
      ['i-nut-next', 'Nothing runs today', 'The next plan is shown', {}, () => { PLANS(MAYA()).splice(0, 1); openClient('Maya', 'nutrition'); }, [], at((v) => $('.planc', v), 0.2)],
      ['i-nut-last', 'Nothing runs and nothing comes', 'The last plan is shown', {}, () => { PLANS(MAYA()).splice(0, 2); PLANS(MAYA()).length = 1; openClient('Maya', 'nutrition'); }, [], at((v) => $('.planc', v), 0.2)],
      ['i-nut-keys', 'Writing the guidelines', 'The page moves, the whole box stays in sight', {}, c('nutrition'), [keys('Guidelines')]],
    ]),
    G('Meal plan', [
      ['i-plan-ends', 'A plan with an end', 'Open-ended is off', {}, plan, ['Open-ended'], 'Ends '],
      ['i-plan-new', 'New meal plan', 'Three empty days to start with', {}, () => openPlan(MAYA(), '')],
      ['i-plan-fill', 'Filling the plan', 'It reads the library first', { hold: true }, plan, ['Auto-generate plan', 'Generate'], 'Loading library'],
      ['i-plan-full', 'The plan is filled', '', {}, plan, ['Auto-generate plan', 'Generate']],
      ['i-plan-left', 'What is left on a training day', '', {}, plan, [], '(training day)'],
      ['i-plan-one', 'Choose one of two', 'Unlink takes the choice away', {}, plan, [], at((v) => $('.cho', v), 0.3)],
      ['i-plan-link', 'Not yet a choice', 'Link two meals of the same part of the day', {}, plan, ['Link as alternative'], 'Breakfast'],
      ['i-plan-draft', 'The draft is saved', '', {}, () => { openClient('Maya', 'nutrition'); plan(); }, ['Save draft']],
      ['i-plan-live', 'The plan is published', '', {}, () => { openClient('Maya', 'nutrition'); plan(); }, ['Publish']],
      ['i-plan-alone', 'No other clients', '', { alone: true }, plan, ['Assign to clients']],
      ['i-plan-some', 'A plan for several clients', 'Each gets their own copy', {}, plan, ['Assign to clients', 'Priya Raman', 'Grace Lindholm']],
    ]),
    G('Recipe and workouts', [
      ['i-rcp-note', 'A recipe with your note', 'For three people', {}, () => { openClient('Maya', 'nutrition'); recipe('poke'); }, ['More servings', 'More servings'], at('Add lime on top', 0.5)],
      ['i-rcp-steps', 'The steps of a recipe', '', {}, () => { openClient('Maya', 'nutrition'); recipe('poke'); }, [], at((v) => $$('.modal h3,.modal h2', app).find((h) => h.textContent === 'Method'), 0.3)],
      ['i-prev-film', 'The first exercise, full screen', '', {}, () => openPreview('lower'), ['Play the video of the first exercise']],
      ['i-prev-more', 'The whole text from the coach', 'Less folds it again', {}, () => openPreview('lower'), ['more'], 'less'],
      ['i-prev-super', 'A superset in the plan', 'With the rest between the sets', {}, () => openPreview('lower'), [], 'Superset of 3 sets'],
      ['i-prev-circuit', 'A circuit in the plan', 'Opened from the calendar', {}, on('2026-12-18'), ['Full Body Power'], 'Circuit of 3 rounds'],
      ['i-rec-done', 'From the calendar to what she did', 'Drop set, note and a heavier set', {}, on('2026-12-10'), ['Lower Body Strength'], 'Drop 1'],
      ['i-rec-skip', 'Another exercise, and a skipped one', '', {}, () => openRecord('lower', '2026-12-10', 'Maya Okafor'), [], at((v) => $$('.dx', v)[3], 0.14)],
      ['i-rec-note', "The client's notes", '', {}, () => openRecord('lower', '2026-12-10', 'Maya Okafor'), [], 'Felt strong today'],
      ['i-rec-open', 'A workout that is still going', '', {}, () => openRecord('lower', '2026-12-17', 'Maya Okafor', true)],
    ]),
  ];
  // a tag button carries its number behind the word
  function text2(t) { return () => { const b = $$('.modal button', app).find((x) => x.firstChild?.textContent.trim() === t); if (!b) throw new Error(`No tag "${t}"`); b.click(); }; }
};
