// Progress photos and the camera, the measurement form with its figure, bloodwork, files from the coach, and the windows of Settings and of the check-in.
import { $, $$, calm } from './stage.js';
import { failed, S, app, ACT, OPEN, SHOW, RESET, view, views, go, back, backBar, icon, btn, row, pic, go_, head, link, seg, slide, pills, only, face, ask, shut, sheet, safe, toast, buzz, one, body, clamp, changed, press } from './core.js';
import { WEIGHTS, TAPE, PERWEEK, PAIN, FORM, LB } from './data.js';
import { plus, gap, short, long, NOW } from './cal.js';
import { C, scene, dayNo, phase, titled } from './cycle.js';
import { shows } from './period.js';
import { weight, piles, logged, lastKg, tapeAt, cmOf, lenUnit, noTape, figure, Z } from './progress.js';
import { setForm } from './more.js';
import { setEnter } from './enter.js';
import { WK } from './train.js';
import { at, see, tab, sheetTo } from './to.js';

const OFFLINE = 'You appear to be offline. Check your connection and try again.', POSES = ['Front', 'Side', 'Back'];
const SETS = [{ d: '2026-12-10', p: [1, 1, 1] }, { d: '2026-11-12', p: [2, 2, 0] }, { d: '2026-10-31', p: [3, 3, 3] }];
const LABS = [
  { d: '2026-12-02', lab: 'LifeLabs', file: 'blood-results-december.pdf', size: '412 KB', note: 'Fasted, drawn at 8 in the morning.', coach: 'Iron is back up. Keep the lentils and the spinach, we test again in March.' },
  { d: '2026-09-08', lab: 'LifeLabs', file: 'blood-results-september.pdf', size: '388 KB', note: 'Had a cold the week before.' },
  { d: '2026-06-11', lab: 'Dr. Lin', file: 'lab-report-june.docx', size: '1.2 MB' },
  { d: '2026-03-04', lab: 'LifeLabs', file: 'blood-results-march.pdf', size: '401 KB' }, { d: '2025-11-20', lab: 'LifeLabs', file: 'blood-results-2025.pdf', size: '396 KB' },
];
const FILES = [['Winter Training Plan', 'Dec 14', '1.8 MB'], ['Protein Cheat Sheet', 'Nov 30', '640 KB'], ['Your Starting Notes', 'Oct 28', '212 KB']];
const D = {}, zero = () => Object.assign(D, { page: '', pull: false, wk: '', pain: '', ph: '', sets: [], at: 0, see: null, cmp: null, bl: '', labs: [], all: false, lab: '', fl: '', files: [], file: -1, av: false, ay: 12, aw: false, hk: 'on', push: false, coach: 'Taylor', coachOff: false, name: 'Maya', since: true, mail: 'maya@msbusyfit.com', del: false, form: '', sharp: '', cam: 'on', lens: 'Front', n: 0 });
zero(); let job, tick; const later = (f, ms) => { clearTimeout(job); job = setTimeout(f, calm.matches ? 60 : ms); };
const KEEPF = structuredClone(FORM);
RESET.push(() => { clearTimeout(job); clearInterval(tick); zero(); Object.assign(U, blankU()); Object.assign(B, blankB()); Object.assign(M, blankM()); FORM.splice(0, FORM.length, ...structuredClone(KEEPF)); app.classList.remove('xd-typing'); loose(); });

/* small pieces */
const loose = () => $('.toast').classList.remove('xd-stay');
app.addEventListener('click', loose, true);
const into = (e, soft) => { const r = e.getBoundingClientRect(), b = sheet.getBoundingClientRect(); sheet.scrollTo({ top: sheet.scrollTop + (r.top - b.top - (b.height - r.height) / 2) / S.z, behavior: soft && !calm.matches ? 'smooth' : 'auto' }); };
const bad = (t) => failed(t), stay = (t, ok) => { (ok ? toast : bad)(t); $('.toast').classList.add('xd-stay'); };
const spin = '<i class="spn xd-sp"></i>', wheel = (t = 'Loading') => `<p class="wheel0" role="status" aria-label="${t}">${spin}</p>`;
const oops = (t, act) => `<div class="xd-oops" role="alert"><b>${t}</b><p>${OFFLINE}</p>${btn('g s', 'Try again', `data-act="xdretry" data-x="${act}" aria-label="Try again: ${t}"`)}</div>`;
const say = (t) => { const e = $('.xd-say', sheet); if (e) { e.textContent = t; e.hidden = !t; if (t) into(e); } };
const working = (b, t) => { if (!b) return; b.disabled = true; b.innerHTML = t ? `${spin}${t}` : spin; if (!t) b.setAttribute('aria-label', 'One moment'); };
ACT.xdbusy = (b, f, t = '') => { working(b, t); later(f, 800); };
const yearOf = (s) => `${short(s)}, ${s.slice(0, 4)}`, hd = (t, end) => `<div class="xd-hd"><h2>${t}</h2>${end}</div>`, xbtn = `<button class="ib" data-act="shut" aria-label="Close">${icon('x')}</button>`;
const sureAsk = (t, x, yes, act, no = 'Cancel') => ask(`<h2>${t}</h2><p class="mut">${x}</p>${btn('w xl', yes, act)}${btn('g xl', no, 'data-act="shut"')}`);
// the phone's own keyboard, so you can see that the boxes stay above it
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], kbd = document.createElement('div'); kbd.className = 'xd-kb'; kbd.setAttribute('aria-hidden', 'true');
kbd.innerHTML = KEYS.map((r, i) => `<p>${i === 2 ? '<b class="w">⇧</b>' : ''}${[...r].map((k) => `<b>${k}</b>`).join('')}${i === 2 ? '<b class="w">⌫</b>' : ''}</p>`).join('') + '<p><b class="w2">123</b><b class="sp">space</b><b class="w2">return</b></p>'; app.append(kbd);
const typing = (sel) => { app.classList.add('xd-typing'); const e = $(sel, sheet); if (e) { e.classList.add('xd-focus'); into(e); } };
app.addEventListener('click', () => app.classList.remove('xd-typing'));

/* the Progress page: loading, an error, nothing yet, and everything that is filled in here */
const PG = views.progress, hold = document.createElement('div'); hold.className = 'xd-hold'; $('.hero', PG).append(hold);
const pulled = document.createElement('p'); pulled.className = 'xd-pull'; pulled.setAttribute('role', 'status'); pulled.innerHTML = `${spin}<span>Getting the newest numbers</span>`; $('.hero .top', PG).after(pulled);
const was = SHOW.progress; SHOW.progress = (o) => { was(o); page(); };
const shot = (p, tone, c = '') => `<span class="xd-shot t${tone} ${c}"><img src="img/pose-${figure()}${POSES[p].toLowerCase()}.webp" alt=""></span>`;
function page() {
  PG.classList.toggle('xd-shutp', D.page === 'load' || D.page === 'err'); PG.classList.toggle('xd-bare', D.page === 'none'); PG.classList.toggle('xd-onep', WEIGHTS.length < 2); PG.dataset.hk = D.hk === 'on' && !C.android ? 'on' : 'off'; pulled.hidden = !D.pull;
  hold.innerHTML = D.page === 'load' ? wheel('Loading your progress') : D.page === 'err' ? `<div class="panel">${oops("Couldn't load your progress", 'page')}</div>` : D.page === 'none' ? '<p class="xd-dash" aria-label="No weight yet">–</p><p class="sub">No measurements yet.</p>' : WEIGHTS.length < 2 ? '<p class="sub xd-more">Log another measurement to see your trend.</p>' : '';
  $('[data-health]', PG).hidden = PG.dataset.hk === 'off';
  const pw = $('.piles', PG), all = $('[data-all]', PG), ex = $('.xd-wk', PG) || Object.assign(document.createElement('div'), { className: 'xd-wk' }); pw.after(ex); ex.innerHTML = D.wk === 'load' ? wheel('Loading your workouts') : D.wk === 'err' ? `<div class="panel">${oops("Couldn't load your workout trend", 'wk')}</div>` : ''; if (D.wk) { pw.hidden = true; all.textContent = ''; }
  pains(); photos(); files();
}
const pains = () => { const e = $('[data-pain]', PG); if (D.pain === 'err') e.innerHTML = oops("Couldn't load your pain reports", 'pain'); else if (!PAIN.length) e.innerHTML = '<p class="mut pad0">Nothing hurts? Great. If something does, report it and your coach will see it right away.</p>'; };
ACT.xdretry = (x, b) => { working(b); later(() => { if (x === 'pain') D.pain = ''; else if (x === 'form') D.form = ''; else D[x] = ''; if (S.view === 'form') SHOW.form(); else { if (x === 'page') D.page = ''; SHOW.progress({}); } }, 800); };
// pulling the page down reads everything again
{ let y0 = null; PG.addEventListener('touchstart', (e) => { y0 = PG.scrollTop < 1 && !e.target.closest('.curve') ? e.touches[0].clientY : null; }, { passive: true }); PG.addEventListener('touchmove', (e) => { if (y0 !== null && e.touches[0].clientY - y0 > 70 && !D.pull) { y0 = null; D.pull = true; pulled.hidden = false; buzz(); later(() => { D.pull = false; pulled.hidden = true; }, 1100); } }, { passive: true }); }
// a reminder in the calendar comes in here
ACT.xdremlog = () => { shut(); go('progress'); OPEN.log(); }; ACT.xdrempic = () => { shut(); go('progress'); at('progress', '[data-photos]'); };

/* progress photos */
const sorted = () => D.sets.sort((a, b) => (a.d < b.d ? 1 : -1)), setOf = (d) => D.sets.find((s) => s.d === d);
function photos() {
  const e = $('[data-photos]', PG), l = sorted(), s = l[D.at] || l[0];
  const none = () => `<div class="panel nophoto"><span>${icon('camera')}</span><h3>No progress photos yet</h3><p class="mut">Snap a front, side, and back to track your progress over time.</p><div class="poses">${POSES.map((t, i) => `<button data-act="pose" data-x="${i}" aria-label="Add ${t} photo"><img src="img/pose-${figure()}${t.toLowerCase()}.webp" alt=""><b>${t}</b></button>`).join('')}</div>${btn('g xd-wide', 'Upload photos', 'data-act="xdup"')}</div>`;
  const list = () => `${l.length > 1 ? `<div class="xd-dates" data-sideways><div class="chips" role="group" aria-label="Date">${l.map((x, i) => `<button data-act="xddate" data-x="${i}" aria-pressed="${x === s}">${i ? short(x.d) : 'Latest'}</button>`).join('')}</div></div>` : ''}<p class="xd-day">${yearOf(s.d)}</p><div class="xd-three">${POSES.map((t, i) => (s.p[i] ? `<button data-act="xdsee" data-x="${i}" data-hold="${i}" aria-label="${t} photo, ${yearOf(s.d)}. Opens it. Press and hold to delete.">${shot(i, s.p[i])}<b>${t}</b></button>` : `<button class="add" data-act="xdup" data-x="${s.d}|${i}" aria-label="Add ${t} photo">${icon('plus')}<b>${t}</b></button>`)).join('')}</div><p class="mut xd-hint">Tap a photo to see it large. Press and hold it to delete it.</p>`;
  e.innerHTML = head('Progress photos', D.ph ? '' : l.length ? `<span class="xd-two">${l.length > 1 ? link('Compare', 'data-act="xdcmp" aria-label="Compare progress photos"') : ''}${link('Upload', 'data-act="xdup" aria-label="Upload progress photos"')}</span>` : link('How it works', 'data-open="walk"')) + (D.ph === 'load' ? wheel('Loading your photos') : D.ph === 'err' ? `<div class="panel">${oops("Couldn't load progress photos", 'ph')}</div>` : l.length ? list() : none());
}
ACT.xddate = (x) => { D.at = +x; photos(); buzz(); };
// hold a photo to delete it
{ let t, held = false; PG.addEventListener('pointerdown', (e) => { const b = e.target.closest('[data-hold]'); held = false; if (!b) return; t = setTimeout(() => { held = true; buzz(20); dropAsk(+b.dataset.hold); }, 450); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => PG.addEventListener(n, () => clearTimeout(t))); PG.addEventListener('pointermove', (e) => { if (Math.abs(e.movementY) > 4) clearTimeout(t); }); PG.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold]')) e.preventDefault(); }); PG.addEventListener('click', (e) => { if (held && e.target.closest('[data-hold]')) { e.stopPropagation(); held = false; } }, true); }
const dropAsk = (i) => sureAsk(`Delete ${POSES[i]} photo?`, 'This cannot be undone.', 'Delete', `data-act="xddrop" data-x="${i}"`);
ACT.xddrop = (x) => { const s = sorted()[D.at]; s.p[+x] = 0; if (!s.p.some(Boolean)) { D.sets.splice(D.sets.indexOf(s), 1); D.at = 0; } shut(); photos(); };
// one photo, as large as the screen. A tap anywhere closes it
const big = view('xphoto', 'Progress photo', `<button class="xd-big" data-act="back" aria-label="Close the photo"></button><div class="top"><i class="gap"></i><p class="tt"></p><button class="ib" data-act="back" aria-label="Close">${icon('x')}</button></div>`, '', { cls: 'full cam xd-see' });
SHOW.xphoto = () => { const s = sorted()[D.at], i = D.see ?? 0; $('.xd-big', big).innerHTML = D.ph === 'big' ? wheel('Loading the photo') : s ? shot(i, s.p[i] || 1) : ''; $('.tt', big).textContent = s ? `${POSES[i]}, ${yearOf(s.d)}` : ''; };
ACT.xdsee = (x) => { D.see = +x; go('xphoto'); };
/* two dates next to each other */
const near = (d) => { let b = null; WEIGHTS.forEach(([w, kg]) => { const n = gap(dayOf(w), d); if (Math.abs(n) <= 14 && (!b || Math.abs(n) < Math.abs(b.n))) b = { kg, n }; }); return b; }, dayOf = (t) => { const [m, d] = t.split(' '); return `2026-${{ Oct: '10', Nov: '11', Dec: '12' }[m]}-${d.padStart(2, '0')}`; };
ACT.xdcmp = (x) => {
  const l = sorted(); D.cmp ??= { p: 0, a: l.at(-1).d, b: l[0].d }; if (x) { const [k, v] = x.split('|'); D.cmp[k] = k === 'p' ? +v : v; buzz(); } const { p, a, b } = D.cmp, A = near(a), Z2 = near(b);
  const side = (t, d, w) => { const s = setOf(d); return `<div><h3>${t}</h3>${s.p[p] ? shot(p, s.p[p]) : `<span class="xd-miss">No ${POSES[p]} photo</span>`}<b>${yearOf(d)}</b>${w ? `<small>${one(body(w.kg))} ${S.unit}${Math.abs(w.n) > 1 ? `, logged ${Math.abs(w.n)}d ${w.n > 0 ? 'before' : 'after'}` : ''}</small>` : ''}</div>`; };
  const dw = A && Z2 ? +one(body(Z2.kg)) - +one(body(A.kg)) : null, chips = (k, v) => `<div class="xd-dates" data-sideways><div class="chips" role="group" aria-label="${k === 'a' ? 'Before' : 'After'}">${l.map((s) => `<button data-act="xdcmp" data-x="${k}|${s.d}" aria-pressed="${s.d === v}">${short(s.d)}</button>`).join('')}</div></div>`, y = app.classList.contains('ask') ? sheet.scrollTop : 0;
  ask(`${hd('Compare', xbtn)}${seg(POSES.map((t, i) => [`p|${i}`, t]), `p|${p}`, 'xdcmp', 'Pose')}<div class="xd-pair">${side('Before', a, A)}${side('After', b, Z2)}</div>${dw === null ? '' : `<p class="xd-dif">${Math.abs(dw) < 0.1 ? 'No weight change' : `${dw < 0 ? '−' : '+'}${one(Math.abs(dw))} ${S.unit}`}</p>`}<h3>Pick "Before"</h3>${chips('a', a)}<h3>Pick "After"</h3>${chips('b', b)}`, { tall: true }); sheet.scrollTop = y;
};
/* uploading: three places, one date */
const blankU = () => ({ d: NOW, pick: [0, 0, 0], hl: -1, err: '', back: false }), U = blankU();
const setU = (o) => Object.assign(U, blankU(), o);
function upload() {
  const ex = setOf(U.d)?.p || [0, 0, 0], n = U.pick.filter(Boolean).length, over = U.pick.filter((p, i) => p && ex[i]).length;
  ask(`${hd('Upload progress photos', xbtn)}<label class="xd-lab"><span>Date</span><input class="area one" type="text" inputmode="numeric" maxlength="10" value="${safe(U.d)}" placeholder="YYYY-MM-DD" aria-label="Date, year month day" data-ud></label><div class="xd-line">${row(pic('camera'), 'Guided walkthrough', 'Step-by-step poses with a self-timer', go_, 'data-act="xdguide" data-x="0"')}</div>
  <div class="xd-three up">${POSES.map((t, i) => `<div class="${U.hl === i ? 'hl' : ''}"><h3>${t}</h3>${U.pick[i] ? `<span class="xd-slot">${shot(i, U.pick[i])}${ex[i] ? '<em>Replacing</em>' : ''}<button class="ib" data-act="xdunpick" data-x="${i}" aria-label="Remove the ${t} photo">${icon('x')}</button></span>` : ex[i] ? `<button class="xd-slot have" data-act="xdpick" data-x="${i}" aria-label="${t} photo uploaded. Replace it">${icon('check')}<b>Uploaded</b><u>Replace</u></button>` : `<button class="xd-slot" data-act="xdpick" data-x="${i}" aria-label="Add ${t} photo">${icon('camera')}<b>Add</b></button>`}<button class="lk" data-act="xdguide" data-x="${i}" aria-label="Guided ${t} photo">Guided</button></div>`).join('')}</div>
  ${over ? `<p class="mut xd-over">${over === 1 ? '1 photo' : `${over} photos`} will be replaced for this date.</p>` : ''}<p class="xd-say" role="alert"${U.err ? '' : ' hidden'}>${U.err}</p><div class="acts xd-acts">${btn('g', 'Cancel', 'data-act="shut"')}${btn('w', n ? `Save ${n} ${n === 1 ? 'photo' : 'photos'}` : 'Save', `data-act="xdsaveup"${n ? '' : ' disabled'}`)}</div>`, { tall: true });
  $('[data-ud]', sheet).addEventListener('change', (e) => { U.d = e.target.value.trim(); upload(); });
}
Object.assign(ACT, {
  xdup: (x) => { const [d, i] = (x || '').split('|'); setU({ d: d || NOW, hl: i ? +i : -1 }); upload(); }, xdunpick: (x) => { U.pick[+x] = 0; upload(); },
  xdpick: (x) => { const i = +x; U.err = ''; ask(`<h2>${POSES[i]} photo</h2><div class="lines">${row(pic('image'), 'Photo library', '', '', `data-act="xdlib" data-x="slot${i}"`)}${row(pic('camera'), 'Take photo', '', '', `data-act="xdsnap" data-x="${i}"`)}</div>${btn('g xl', 'Cancel', 'data-act="xdagain"')}`); }, xdagain: () => upload(),
  xdsnap: (x) => { U.solo = true; Z.i = +x; shut(); D.cam = 'on'; go('xcam'); }, xdguide: (x) => { U.solo = false; U.flow = true; Z.err = ''; ACT.pose(x); },
  xdsaveup: (x, b) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(U.d)) { say('Date must be YYYY-MM-DD.'); return; } $$('.xd-acts .btn', sheet)[0].disabled = true; ACT.xdbusy(b, () => { let s = setOf(U.d); if (!s) { s = { d: U.d, p: [0, 0, 0] }; D.sets.push(s); } U.pick.forEach((p, i) => { if (p) s.p[i] = p; }); D.at = sorted().indexOf(s); shut(); setU({}); photos(); at('progress', '[data-photos]'); }); },
});
/* the phone's own photo page. Only here so that a tap leads somewhere */
let want = ''; ACT.xdlib = (x) => { want = x; const cells = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 1], [2, 2]]; ask(`${hd('Photos', `<button class="lk" data-act="${x === 'pose' || x === 'ob' || x === 'av' ? 'shut' : 'xdagain'}">Cancel</button>`)}<div class="xd-lib">${cells.map(([p, t], i) => `<button data-act="xdgot" data-x="${t}" aria-label="Photo ${i + 1}">${shot(p, t)}</button>`).join('')}</div><p class="mut mid">This page belongs to the phone.</p>`, { tall: true }); };
ACT.xdgot = (x) => { if (want === 'ob' || want === 'av') { crop(); return; } if (want === 'pose') { shut(); kept(+x); return; } U.pick[+want.slice(4)] = +x; upload(); };
ACT.xdposelib = () => ACT.xdlib('pose');

/* the camera: her own picture, the faint figure to line up with, and a countdown */
const cam = view('xcam', 'Camera', '<div class="xd-room"></div><div class="xd-ctop"><button class="btn g s" data-act="xdcamback" aria-label="Back to instructions">Back</button><p></p><button class="btn g s" data-act="xdflip" aria-label="Switch between front and back camera">Flip</button></div><p class="xd-count" role="timer" hidden></p><div class="xd-nocam" hidden></div>', `<p class="mid xd-lens"></p><button class="shoot" data-act="xdshoot" aria-label="Take photo"></button>`, { cls: 'full cam xd-cam' });
SHOW.xcam = () => {
  const t = POSES[Z.i], off = D.cam !== 'on', img = `<img src="img/pose-${figure()}${t.toLowerCase()}.webp" alt="">`; cam.classList.toggle('off', off); cam.classList.toggle('rear', D.lens === 'Back'); $('.xd-room', cam).innerHTML = off ? '' : `<span class="me">${img}</span><span class="ghost">${img}</span>`; $('.xd-ctop p', cam).textContent = t; $('.xd-lens', cam).innerHTML = `${D.lens} camera${Z.t ? `. <b>${Z.t}s timer on</b>` : ''}`;
  $('.shoot', cam).setAttribute('aria-label', Z.t ? `Take photo, ${Z.t} second timer` : 'Take photo'); $('.xd-count', cam).hidden = !D.n; $('.xd-count', cam).textContent = D.n || '';
  const no = $('.xd-nocam', cam); no.hidden = !off; no.innerHTML = D.cam === 'ask' ? `<p class="mut">Requesting camera access…</p><button class="lk" data-act="xdcamback">Back to instructions</button>` : `<span class="xd-round">${icon('camera')}</span><h2>Camera unavailable</h2><p class="mut">${D.cam === 'old' ? 'The in-app camera needs an app update. You can still take your photo with the system camera.' : 'We could not get permission to use the camera here. You can allow camera access in Settings, or use the system camera instead.'}</p>${btn('w xl', 'Use system camera', 'data-act="xdsys"')}<button class="lk" data-act="xdcamback">Back to instructions</button>`;
};
const kept = (tone) => { const i = Z.i; U.pick[i] = tone; if (S.view === 'xcam') back(); if (U.solo) { U.solo = false; if (S.view !== 'progress') back(); upload(); return; } forth(); };
// on to the next pose that has no photo yet; after the last one the photos wait in the upload window
const forth = () => { const i = Z.i, next = [1, 2].map((k) => (i + k) % 3).find((k) => k > i && !U.pick[k]); Z.err = ''; if (next !== undefined) { Z.i = next; SHOW.pose(); views.pose.scrollTop = 0; } else { back(); if (S.view !== 'progress') go('progress'); if (U.pick.some(Boolean)) upload(); } };
Object.assign(ACT, {
  tookpose: () => { D.cam = 'on'; go('xcam'); }, skippose: () => forth(), xdsys: () => { D.cam = 'on'; SHOW.xcam(); }, xdcamback: () => { clearInterval(tick); D.n = 0; if (U.solo) { U.solo = false; back(); upload(); } else ACT.back(); }, xdflip: () => { D.lens = D.lens === 'Front' ? 'Back' : 'Front'; SHOW.xcam(); buzz(); },
  xdshoot: () => { if (D.n) return; const snap = () => { buzz(20); kept(4); }; if (!Z.t) { snap(); return; } D.n = Z.t; SHOW.xcam(); buzz(); clearInterval(tick); tick = setInterval(() => { D.n -= 1; if (S.view !== 'xcam') { clearInterval(tick); D.n = 0; return; } if (D.n < 1) { clearInterval(tick); D.n = 0; snap(); } else { SHOW.xcam(); buzz(); } }, 1000); },
});

/* the measurement form: a day, a weight, the figure with its rings, and a box for every part */
const RINGS = { 'm-': [[300, 360, 112, 16], [300, 510, 108, 16], [302, 650, 128, 18], [436, 385, 31, 10], [163, 385, 31, 10], [373, 800, 40, 13], [233, 800, 40, 13]], '': [[301, 367, 96, 16], [301, 495, 98, 16], [299, 615, 120, 18], [420, 385, 27, 10], [185, 385, 27, 10], [357, 800, 39, 13], [242, 800, 39, 13]], 'n-': [[302, 365, 100, 16], [302, 490, 96, 16], [297, 630, 122, 18], [424, 385, 28, 10], [184, 385, 28, 10], [364, 800, 39, 13], [242, 800, 39, 13]] };
const PARTS = [['Chest', 0], ['Bicep', 3, 4], ['Waist', 1], ['Hips', 2], ['Thigh', 5, 6]], blankM = () => ({ d: NOW, w: '', t: {}, on: -1, note: '', none: false }), M = blankM();
const clean = (t) => t.replace(/[^\d.,]/g, '').slice(0, 6), num = (t) => { const s = t.trim().replace(',', '.'); return /^\d*\.?\d+\.?$/.test(s) ? parseFloat(s) : NaN; };
OPEN.log = () => { Object.assign(M, blankM()); form(); };
function form() {
  const r = RINGS[figure()], t = gap(M.d, NOW), box = (i, tag, name) => `<label class="xd-box${tag ? '' : ' xd-long'}" data-b="${i}">${tag ? `<small>${tag}</small>` : ''}<input type="text" inputmode="decimal" value="${M.t[i] ?? ''}" placeholder="${M.none ? '–' : tapeAt(i)}" data-i="${i}" aria-label="${name}${tag ? (tag === 'L' ? ' left' : ' right') : ''} in ${S.unit === 'lb' ? 'inches' : 'centimetres'}"></label>`, y = app.classList.contains('ask') ? sheet.scrollTop : 0;
  ask(`${hd('Log measurement', '<button class="lk" data-act="savelog" aria-label="Save measurement">Save</button>')}<div class="xd-when"><button class="ib" data-act="xdday" data-x="-1" aria-label="Previous day">${icon('left')}</button><p><b>${t === 0 ? 'Today' : t === 1 ? 'Yesterday' : short(M.d)}</b>${long(M.d)}, ${M.d.slice(0, 4)}</p><button class="ib" data-act="xdday" data-x="1" aria-label="Next day"${t ? '' : ' disabled'}>${icon('right')}</button></div>
  ${shows() && dayNo() && !t ? `<p class="cychip">${icon('drop')}<span>You're on ${titled().replace(/^Day/, 'day')}.${['late', 'menstrual'].includes(phase()) ? ' Weight is often higher around this time.' : ''}</span></p>` : ''}
  <div class="xd-bw"><h3>Body weight<i class="xd-dot"${M.w ? '' : ' hidden'}></i></h3>${seg([['lb', 'lb'], ['kg', 'kg']], S.unit, 'xdunit', 'Weight unit')}</div><div class="step xd-step"><button class="rb" data-act="st" data-x="-1" aria-label="Less">${icon('minus')}</button><output><input type="text" inputmode="decimal" value="${M.w}" placeholder="${M.none ? '–' : one(body(lastKg()))}" data-w aria-label="Body weight in ${S.unit === 'lb' ? 'pounds' : 'kilograms'}"></output><button class="rb" data-act="st" data-x="1" aria-label="More">${icon('plus')}</button></div>
  <div class="xd-fig"><div><img src="img/pose-${figure()}front.webp" alt=""><svg viewBox="0 0 600 1200" aria-hidden="true">${r.map(([cx, cy, rx, ry], i) => `<ellipse class="o" data-r="${i}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${r.map(([cx, cy, rx, ry], i) => `<ellipse class="h" data-act="xdring" data-x="${i}" cx="${cx}" cy="${cy}" rx="${rx + 30}" ry="${ry + 34}"/>`).join('')}</svg></div><p class="mut">Tap a ring to find its box.</p></div>
  <div class="xd-parts">${PARTS.map(([n, a, b]) => `<div data-p="${n}"><span>${n}<i class="xd-dot" hidden></i></span>${b === undefined ? box(a, '', n) : box(a, 'L', n) + box(b, 'R', n)}<em>${lenUnit()}</em></div>`).join('')}</div>
  <label class="xd-lab"><span>Note (optional)</span><textarea class="area" rows="2" placeholder="e.g. Felt strong this week." data-note>${safe(M.note)}</textarea></label>${btn('w xl', 'Save measurement', 'data-act="savelog"')}`, { tall: true });
  sheet.scrollTop = y; $('[data-w]', sheet).addEventListener('input', (e) => { M.w = e.target.value = clean(e.target.value); marks(); }); $('[data-w]', sheet).addEventListener('focus', () => { M.on = -1; marks(); }); $('[data-note]', sheet).addEventListener('input', (e) => { M.note = e.target.value; });
  $$('.xd-box input', sheet).forEach((e) => { e.addEventListener('input', () => { M.t[e.dataset.i] = e.value = clean(e.value); marks(); }); e.addEventListener('focus', () => { M.on = +e.dataset.i; marks(); }); }); marks();
}
// the ring of the part she fills in blinks, and a dot stands behind what she filled in
function marks() { $('.xd-bw .xd-dot', sheet).hidden = !M.w; $$('[data-r]', sheet).forEach((e) => e.classList.toggle('on', +e.dataset.r === M.on)); $$('[data-b]', sheet).forEach((e) => e.classList.toggle('on', +e.dataset.b === M.on)); PARTS.forEach(([n, ...l]) => { const e = $(`[data-p="${n}"]`, sheet); e.classList.toggle('on', l.includes(M.on)); $('.xd-dot', e).hidden = !l.some((i) => M.t[i]); }); }
Object.assign(ACT, {
  st: (x) => { const n = Number.isNaN(num(M.w)) ? +one(body(lastKg())) : num(M.w); M.w = one(Math.max(20, Math.round(n * 10 + +x) / 10)); $('[data-w]', sheet).value = M.w; marks(); buzz(); },
  xdday: (x) => { if (+x > 0 && M.d >= NOW) return; if (+x < 0 && M.d <= '2026-10-01') return; M.d = plus(M.d, +x); form(); buzz(); }, xdunit: (x) => { const n = num(M.w); if (x !== S.unit && !Number.isNaN(n)) M.w = one(x === 'kg' ? n * LB : n / LB); ACT.unit(x); page(); form(); },
  xdring: (x) => { M.on = +x; marks(); buzz(); const e = $(`[data-b="${x}"]`, sheet); into(e, true); $('input', e).focus({ preventScroll: true }); },
  savelog: (x, b) => {
    const w = M.w.trim() ? num(M.w) : 0, l = Object.entries(M.t).filter(([, t]) => t.trim()).map(([i, t]) => [i, num(t)]); if (Number.isNaN(w)) { bad("Couldn't save: Weight must be a number."); return; } if (l.some(([, n]) => Number.isNaN(n))) { bad("Couldn't save: Measurements must be numbers."); return; } if (!w && !l.length) { bad("Couldn't save: Fill in at least one measurement."); return; }
    const end = () => { if (D.page === 'none') { D.page = ''; WEIGHTS.splice(0, WEIGHTS.length, ...(w ? [] : [WEIGHTS[0]])); } logged(short(M.d), w ? (S.unit === 'lb' ? w * LB : w) : 0, Object.fromEntries(l.map(([i, n]) => [i, cmOf(n)]))); page(); }; if (b) { if (b.matches('.lk')) { b.disabled = true; b.textContent = 'Saving…'; later(end, 700); } else ACT.xdbusy(b, end); } else end();
  },
});

/* bloodwork, and the files the coach shared */
const blankB = () => ({ f: null, d: NOW, lab: '', note: '', err: '', busy: false }), B = blankB();
const word = (f) => (f.endsWith('docx') ? 'DOCX' : 'PDF');
function files() {
  const e = $('[data-files]', PG), l = D.all ? D.labs : D.labs.slice(0, 3), up = btn('g s', 'Upload', 'data-open="xdblood" aria-label="Upload bloodwork"'), empty = !D.bl && !D.fl && !D.labs.length && !D.files.length;
  if (empty) { e.innerHTML = `<section class="panel"><div class="row">${pic('drop')}<span class="tx"><b>Bloodwork</b><small>No bloodwork uploaded yet. Lab results help your coach tailor your plan.</small></span>${up}</div>${row(pic('clip'), 'Attachments', 'Files your coach shares with you will appear here.', '', '', 'div')}</section>`; return; }
  const lab = (r, i) => `<div class="xd-lb"><div><p><b>${yearOf(r.d)}</b>${r.lab ? `<small>${safe(r.lab)}</small>` : ''}</p>${btn('g s', D.lab === `open${i}` ? spin : `View ${word(r.file)}`, `data-act="xdopen" data-x="${i}" aria-label="View ${word(r.file)}, ${yearOf(r.d)}"${D.lab === `open${i}` ? ' disabled' : ''}`)}</div><small>${safe(r.file)}, ${r.size}</small>${r.note ? `<p class="n">${safe(r.note)}</p>` : ''}${r.coach ? `<p class="c"><b>Coach note</b>${r.coach}</p>` : ''}<button class="lk red" data-act="xdlabask" data-x="${i}" aria-label="Delete bloodwork, ${yearOf(r.d)}"${D.lab === `del${i}` ? ' disabled' : ''}>${D.lab === `del${i}` ? 'Deleting…' : 'Delete'}</button></div>`;
  e.innerHTML = `<section class="panel xd-blood"><div class="row">${pic('drop')}<span class="tx"><b>Bloodwork</b>${!D.bl && !D.labs.length ? '<small>No bloodwork uploaded yet. Lab results help your coach tailor your plan.</small>' : ''}</span>${up}</div>${D.bl === 'load' ? wheel('Loading your bloodwork') : D.bl === 'err' ? oops("Couldn't load bloodwork", 'bl') : l.map(lab).join('')}${!D.bl && D.labs.length > l.length ? `<button class="lk xd-all" data-act="xdall" aria-label="View all ${D.labs.length} bloodwork files">View all ${D.labs.length}</button>` : ''}</section>
  <section data-att>${head('Attachments')}${D.fl === 'load' ? wheel('Loading your files') : D.fl === 'err' ? `<div class="panel">${oops("Couldn't load attachments", 'fl')}</div>` : D.files.length ? `<div class="panel">${D.files.map(([t, d, s], i) => row(pic('book'), t, `${d}, ${s}`, D.file === i ? `<span class="xd-dw">${spin}</span>` : '<em class="xd-op">Open</em>', `data-act="xdfile" data-x="${i}"${D.file === i ? ' disabled' : ''}`)).join('')}</div>` : '<p class="mut">Files your coach shares with you will appear here.</p>'}</section>`;
}
Object.assign(ACT, {
  xdall: () => { D.all = true; files(); }, xdopen: (x) => { D.lab = `open${x}`; files(); later(() => { D.lab = ''; files(); paper(D.labs[+x].file, 'lab'); }, 700); }, xdfile: (x) => { D.file = +x; files(); later(() => { D.file = -1; files(); paper(D.files[+x][0], 'file'); }, 700); },
  xdlabask: (x) => sureAsk('Delete bloodwork?', 'This permanently removes the file. Your coach will lose access to it.', 'Delete', `data-act="xdlabgo" data-x="${x}"`), xdlabgo: (x) => { shut(); D.lab = `del${x}`; files(); later(() => { D.labs.splice(+x, 1); D.lab = ''; files(); }, 800); },
});
function blood() {
  ask(`${hd('Upload bloodwork', xbtn)}<div class="xd-lab"><span>File</span><div class="xd-line">${row(pic('clip'), B.f ? safe(B.f[0]) : 'Choose a PDF or DOCX', B.f ? `${B.f[1]}, ${word(B.f[0])}` : 'Tap to pick from device', go_, `data-act="xdfiles"${B.busy ? ' disabled' : ''}`)}</div></div>
  <label class="xd-lab"><span>Date drawn</span><input class="area one" type="text" inputmode="numeric" maxlength="10" value="${safe(B.d)}" placeholder="YYYY-MM-DD" aria-label="Date drawn, year month day" data-bk="d"></label><label class="xd-lab"><span>Lab (optional)</span><input class="area one" type="text" value="${safe(B.lab)}" placeholder="e.g. Quest Diagnostics, LabCorp" data-bk="lab"></label><label class="xd-lab"><span>Notes (optional)</span><textarea class="area" rows="3" placeholder="Anything the coach should know: fasting state, recent illness, etc." data-bk="note">${safe(B.note)}</textarea></label>
  <p class="xd-say" role="alert"${B.err ? '' : ' hidden'}>${B.err}</p>${B.busy ? '<p class="mut xd-over" role="status">Uploading...</p>' : ''}<div class="acts xd-acts">${btn('g', 'Cancel', `data-act="shut"${B.busy ? ' disabled' : ''}`)}${btn('w', B.busy ? spin : 'Upload', `data-act="xdsend"${B.f && !B.busy ? '' : ' disabled'}`)}</div>`, { tall: true });
  $$('[data-bk]', sheet).forEach((e) => e.addEventListener('input', () => { B[e.dataset.bk] = e.value; }));
}
OPEN.xdblood = () => { Object.assign(B, blankB()); blood(); };
const PICK = [['blood-results-dec-17.pdf', '405 KB'], ['lab-report-december.docx', '1.1 MB'], ['all-results-since-2019.pdf', '24.6 MB'], ['IMG_2041.jpg', '3.2 MB']];
Object.assign(ACT, {
  xdfiles: () => ask(`${hd('Files', '<button class="lk" data-act="xdnofile">Cancel</button>')}<div class="lines">${PICK.map(([n, s], i) => row(pic(i > 2 ? 'image' : 'file'), n, s, '', `data-act="xdtook" data-x="${i}"${i > 2 ? ' disabled' : ''}`)).join('')}</div><p class="mut mid xd-over">Only PDF and DOCX files can be picked, one at a time. This page belongs to the phone.</p>`, { tall: true }), xdnofile: () => blood(),
  xdtook: (x) => { const big2 = x === '2'; B.f = big2 ? null : PICK[+x]; B.err = big2 ? 'That file is over 20 MB. Please choose a smaller PDF or DOCX.' : ''; blood(); if (big2) say(B.err); },
  xdsend: () => { if (!/^\d{4}-\d{2}-\d{2}$/.test(B.d)) { B.err = 'Date drawn must be YYYY-MM-DD.'; blood(); say(B.err); return; } B.err = ''; B.busy = true; blood(); sheet.scrollTop = 9999; later(() => { D.labs.push({ d: B.d, lab: B.lab, file: B.f[0], size: B.f[1], note: B.note }); D.labs.sort((a, b) => (a.d < b.d ? 1 : -1)); B.busy = false; shut(); files(); }, 1100); },
});
/* a file or a web page, in the phone's own reader */
const doc = view('xdoc', 'File', `<div class="top"><button class="btn g s" data-act="back">Done</button><p class="tt cut"></p></div>`, '<div class="xd-paper"></div>', { cls: 'xd-doc' });
const PAPER = { lab: ['Lab results', 'Hemoglobin|13.4', 'Ferritin|48', 'Vitamin D|32', 'Vitamin B12|410', 'Glucose|88'], file: ['From your coach', 0, 0, 1, 0, 0, 1, 0], privacy: ['Privacy policy', 0, 0, 0, 1, 0, 0, 1, 0, 0], terms: ['Terms of service', 0, 0, 1, 0, 0, 0, 1, 0, 0] };
let pp = ['', 'file']; const paper = (name, kind) => { pp = [name, kind]; go('xdoc'); };
SHOW.xdoc = () => { const [n, k] = pp, [t, ...l] = PAPER[k]; $('.tt', doc).textContent = n; $('.xd-paper', doc).innerHTML = `<h2>${k === 'file' ? safe(n) : t}</h2>${l.map((x) => (typeof x === 'string' ? `<p><span>${x.split('|')[0]}</span><b>${x.split('|')[1]}</b></p>` : x ? '<i class="h"></i>' : '<i></i><i></i><i class="s"></i>')).join('')}`; };
ACT.xdweb = (x) => { shut(); paper(`web.msbusyfit.com/${x}`, x); };

/* settings */
ACT.xdface = () => `<span class="xd-me" style="--t:${D.ay}%"><img src="img/pose-${figure()}front.webp" alt=""></span>`; ACT.xdname = () => D.name;
const first = () => (D.name.trim() || 'Client').split(' ')[0][0].toUpperCase();
ACT.xdset = () => {
  const s = views.settings, a = $('.av.xl', s); a.innerHTML = `${D.av ? ACT.xdface() : safe(first())}<i>${D.aw ? '<span class="spn"></span>' : icon(D.av ? 'pencil' : 'plus')}</i>`; a.setAttribute('aria-label', D.av ? 'Change your photo' : 'Add a photo'); a.disabled = D.aw; $$('#today .av').forEach((e) => { e.innerHTML = D.av ? ACT.xdface() : safe(first()); });
  $('[data-nm]', s).textContent = D.name.trim() || 'Client'; $('[data-ms]', s).innerHTML = D.since ? 'Member since October 2026' : D.mail ? safe(D.mail).replace('@', '@<wbr>') : 'Not set';
  $('[data-coach]', s).innerHTML = D.coach === '…' || !D.coach ? row(pic('people'), 'Coach', D.coach || 'Not assigned', '', '', 'div') : row(face(D.coach[0].toUpperCase() + D.coach.slice(1)), D.coach, 'Your coach', go_, 'data-act="chatwith" data-x="Taylor"');
  $('[data-pushoff]', s).hidden = !D.push; $('[data-mail]', s).innerHTML = row(pic('envelope'), 'Email', D.mail || 'Not set', '', '', 'div'); const d = $('[data-open=xddel]', s); d.disabled = D.del; $('.xd-dw', d).hidden = !D.del; $('.xd-dw', d).innerHTML = spin;
  const k = C.android ? 'droid' : D.hk, sub = { on: 'Connected', sync: 'Connected', old: 'Update the app to connect', droid: 'iPhone only', wait: '…' }[k] || ''; $('[data-hkb]', s).innerHTML = `<div class="row">${pic('heart')}<span class="tx"><b>Apple Health</b>${sub ? `<small${sub === 'Connected' ? ' class="ok2"' : ''}>${sub === 'Connected' ? icon('check') : ''}${sub}</small>` : ''}</span>${k === 'off' || k === 'join' ? btn('g s', k === 'join' ? 'Connecting…' : 'Connect', `data-act="xdhkask" data-x="set" aria-label="Connect Apple Health"${k === 'join' ? ' disabled' : ''}`) : ''}</div>${k === 'on' || k === 'sync' ? `<div class="xd-hka">${btn('g s', k === 'sync' ? 'Syncing…' : 'Sync now', `data-act="xdsync"${k === 'sync' ? ' disabled' : ''}`)}${btn('g s', 'Disconnect', 'data-act="xdhkoff" aria-label="Disconnect Apple Health"')}</div>` : ''}`;
};
const redo = () => { if (S.view === 'settings') ACT.xdset(); };
// Apple's own question, then the first reading
let from = ''; ACT.xdhkask = (x) => { from = x; const l = ['Active Energy', 'Sleep', 'Steps'].map((t) => `<button class="row" data-act="xdhksw" role="switch" aria-checked="false"><span class="tx"><b>${t}</b></span><i class="sw"></i></button>`).join(''); ask(`<div class="hk"><div class="hkt"><button data-act="xdhkno">Don't Allow</button><b>Health Access</b><button data-act="xdhkok" disabled>Allow</button></div><span class="hki">${icon('heart')}</span><h2>Health</h2><p>"Ms Busy Fit" would like to access your Health data.</p><button class="hkall" data-act="xdhkall">Turn On All</button><h3>Allow "Ms Busy Fit" to read</h3><div>${l}</div><small>This screen belongs to the iPhone.</small></div>`, { tall: true }); };
const hkon = () => { $('[data-act=xdhkok]', sheet).disabled = !$$('.hk [aria-checked=true]', sheet).length; }, NODATA = 'No data yet. Check Health permissions for Ms Busy Fit in Settings', joined = (ok) => { shut(); if (from === 'ob') { ACT.enskip(); return; } D.hk = 'join'; redo(); later(() => { D.hk = 'on'; redo(); toast(ok ? 'Apple Health connected. Activity will sync automatically' : NODATA); if (!ok) $('.toast').classList.add('plain'); }, 1000); };
Object.assign(ACT, {
  xdhksw: (x, b) => { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); hkon(); }, xdhkall: () => { const l = $$('.hk [role=switch]', sheet), on = l.some((b) => b.getAttribute('aria-checked') !== 'true'); l.forEach((b) => b.setAttribute('aria-checked', on)); hkon(); }, xdhkok: () => joined(true), xdhkno: () => joined(false),
  xdsync: () => { D.hk = 'sync'; redo(); later(() => { D.hk = 'on'; redo(); toast('Activity synced'); }, 900); }, xdhkoff: () => { D.hk = 'off'; redo(); toast('Apple Health disconnected'); },
  xdav: () => { if (!D.av) { ACT.xdlib('av'); return; } ask(`<h2>Your photo</h2><div class="lines">${row(pic('image'), 'Change photo', '', '', 'data-act="xdlib" data-x="av"')}${row(pic('trash'), '<span class="red">Remove</span>', '', '', 'data-act="xdavoff"')}</div>${btn('g xl', 'Cancel', 'data-act="shut"')}`); }, xdavoff: () => { shut(); D.aw = true; redo(); later(() => { D.aw = false; D.av = false; redo(); }, 800); },
  xdcropped: () => { D.av = true; if (want === 'ob') { ACT.enphoto2(); return; } shut(); D.aw = true; redo(); later(() => { D.aw = false; redo(); }, 1000); },
});
function crop() {
  ask(`<h2>Move the photo</h2><p class="mut">Slide it until your face is in the square.</p><div class="xd-stage"><div class="xd-sq" style="--t:${D.ay}%"><img src="img/pose-${figure()}front.webp" alt="" draggable="false"><i></i></div></div><div class="acts">${btn('g', 'Cancel', 'data-act="shut"')}${btn('w', 'Use this photo', 'data-act="xdcropped"')}</div>`);
  const e = $('.xd-stage', sheet), q = $('.xd-sq', e); let y0 = null, t0 = 0; e.addEventListener('pointerdown', (v) => { y0 = v.clientY; t0 = D.ay; e.setPointerCapture(v.pointerId); }); e.addEventListener('pointermove', (v) => { if (y0 === null) return; D.ay = clamp(t0 + (v.clientY - y0) / q.clientHeight / S.z * 100, -260, 30); q.style.setProperty('--t', `${D.ay}%`); }); ['pointerup', 'pointercancel'].forEach((n) => e.addEventListener(n, () => { y0 = null; }));
}
/* name, password, leaving */
ACT.xdsaveprof = (b, done) => { const n = $('[data-pn]', sheet).value.trim(); if (!n) { say('Name cannot be empty.'); return; } say(''); ACT.xdbusy(b, () => { D.name = n; done(); }, 'Saving…'); };
OPEN.xdpw = () => ask(`<h2>Change password</h2><p class="mut">Choose a new password for your account.</p><label class="xd-lab"><span>New password</span><input class="area one" type="password" placeholder="At least 8 characters" autocomplete="new-password" data-pw></label><label class="xd-lab"><span>Confirm new password</span><input class="area one" type="password" placeholder="Repeat password" autocomplete="new-password" data-pw></label><p class="xd-say" role="alert" hidden></p><div class="acts">${btn('g', 'Cancel', 'data-act="shut"')}${btn('w', 'Update', 'data-act="xdpwgo"')}</div>`);
const fine = (t, x, done) => ask(`<div class="xd-fine"><span class="xd-round">${icon('check')}</span><h2>${t}</h2><p class="mut">${x}</p></div>${btn('w xl', 'OK', 'data-act="shut"')}`, { done }), gone2 = () => { ACT.signoff(); fine('Account deleted', 'Your account and data have been removed.'); };
ACT.xdpwgo = (x, b) => { const [p, q] = $$('[data-pw]', sheet).map((e) => e.value); if (p.length < 8) { say('Password must be at least 8 characters.'); return; } if (p !== q) { say("Passwords don't match."); return; } say(''); ACT.xdbusy(b, () => fine('Password updated', 'Your password has been changed.'), 'Saving…'); };
OPEN.xddel = () => sureAsk('Delete your account?', `This permanently removes your profile, ${C.sex === 'Female' && (C.on || C.periods.length) ? 'workout, meal and cycle logs' : 'workout and meal logs'}, photos, messages and connected services. It cannot be undone. If you only want a break, sign out instead.`, 'Continue', 'data-open="xddel2"');
OPEN.xddel2 = () => sureAsk('Last chance', 'Delete everything now? You will be signed out and cannot get this data back.', 'Delete my account', 'data-act="xddelgo"');
ACT.xddelgo = () => { shut(); D.del = true; redo(); later(() => { D.del = false; redo(); gone2(); }, 1200); };
OPEN.xdmail = () => ask(`${hd('New message', '<button class="lk" data-act="shut">Cancel</button>')}<dl class="xd-mail"><div><dt>To</dt><dd>info@msbusyfit.com</dd></div><div><dt>Subject</dt><dd>Support request</dd></div></dl><p class="xd-blank" aria-hidden="true"></p><p class="mut mid">Your own email app opens with this filled in.</p>`);

/* the check-in: bars, a date, what is missing, already sent, not found */
const FV = views.form; FV.classList.add('xd-fit'); const bars = document.createElement('p'); bars.className = 'xd-bars'; bars.setAttribute('role', 'progressbar'); $('.foot', FV).prepend(bars); const sentp = document.createElement('div'); sentp.className = 'xd-sent'; $('.allq', FV).before(sentp);
const full = (x) => (Array.isArray(x) ? x.length > 0 : x !== undefined && x !== null && `${x}`.trim() !== ''); let sent = false;
ACT.xdbars = (l, A) => { sent = A.sent; const n = l.filter((_, i) => full(A.v[i])).length; bars.innerHTML = l.map((_, i) => `<i class="${full(A.v[i]) ? 'on' : ''}"></i>`).join(''); bars.setAttribute('aria-label', `${n} of ${l.length} questions answered`); };
ACT.xdmiss = (l) => bad(`Please answer question${l.length === 1 ? '' : 's'} ${l.join(', ')} before submitting.`);
const formWas = SHOW.form; SHOW.form = () => { formWas(); const no = !!D.form, lock = sent && !no; FV.classList.toggle('xd-noform', no); FV.classList.toggle('xd-lock', lock); sentp.innerHTML = D.form === 'load' ? wheel('Loading the check-in') : no ? `<div class="panel"><p>${D.form}</p>${btn('g s', 'Back', 'data-act="back"')}</div>` : lock ? `<div class="panel xd-done">${icon('check')}<b>You already submitted this check-in.</b></div>` : ''; $$('.allq button, .allq textarea, .allq input', FV).forEach((e) => { e.disabled = lock; }); };

/* ------------------------------------------------------------------ the numbered screens */
const P = (o, y) => () => { Object.assign(D, structuredClone(o)); tab('progress', y); }, pics = { sets: SETS }, labs = { labs: LABS, files: FILES }, set = (o, y) => () => { Object.assign(D, o); see('settings', y); };
const up = (o, x = {}) => () => { P({ sets: SETS, ...x }, '[data-photos]')(); setU(o); upload(); if (U.err || U.pick.some(Boolean)) sheetTo(9999); }, bw = (o = {}, x = {}) => () => { P({ ...labs, ...x }, '[data-files]')(); Object.assign(B, blankB(), o); blood(); if (B.err || B.busy) sheetTo(9999); }, lg = (o = {}, y = 0) => () => { tab('progress'); Object.assign(M, blankM(), o); form(); sheetTo(y); };
const ps = (i, o = {}) => () => { see('progress'); Object.assign(Z, o); ACT.pose(`${i}`); }, cm = (o = {}, z = {}) => () => { see('progress'); Object.assign(D, o); Object.assign(Z, { i: 0, t: 0 }, z); S.trail = ['progress', 'pose']; go('xcam', { still: true }); };
const BODY = { step: 1, sex: 'Female', dd: 14, mm: 5, yy: 1991, ft: '5', inch: '6', kg: '154' }, ob = (o, y) => () => { setEnter(o); S.trail = []; go('setup1', { still: true }); S.trail = []; if (y) at('setup1', y); }, miss = (err, o = {}) => ob({ ...BODY, ...o, err }, '.say2'), FULL = [7, '7 to 8 hours', ['Workouts', 'Water'], 5, 'I finished every workout.', ''];
const ck = (v, y, o = {}, s = false) => () => { C.on = false; Object.assign(D, o); see('form'); setForm(v, s); if (y) at('form', y); }, prof = (v, msg) => () => { see('settings'); OPEN.profile(); $('[data-pn]', sheet).value = v; if (msg) say(msg); }, pw = (a, b, msg) => () => { see('settings'); OPEN.xdpw(); const l = $$('[data-pw]', sheet); l[0].value = a; l[1].value = b; if (msg) say(msg); };
export const MORE = [
  ['More', 'The first set-up, in more detail', [
    ['d-ob-name', 'First name missing', '', ob({ step: 0, n1: '', err: 'Enter your first name.' }, '.say2'), []],
    ['d-ob-last', 'Last name missing', '', ob({ step: 0, n2: '', err: 'Enter your last name.' }, '.say2'), []],
    ['d-ob-nozone', 'No time zone picked', 'Happens when the phone does not say where it is.', ob({ step: 0, tz: '', err: 'Pick your time zone.' }, '.say2'), []],
    ['d-ob-phone', 'A phone number that cannot be right', 'The number may stay empty.', ob({ step: 0, tel: '416 55', err: 'Enter a valid phone number (7 to 15 digits).' }, '.say2'), []],
    ['d-ob-find', 'Searching for a time zone', 'By city, by name, or by part of the world.', () => { ob({ step: 0 })(); OPEN.enpick('tz'); const f = $('.find input', sheet); f.value = 'europe'; f.dispatchEvent(new Event('input')); }, []],
    ['d-ob-nofind', 'No time zone found', '', () => { ob({ step: 0 })(); OPEN.enpick('tz'); const f = $('.find input', sheet); f.value = 'Springfield'; f.dispatchEvent(new Event('input')); }, []],
    ['d-ob-picked', 'Another time zone picked', 'The list closes by itself and the field shows the new choice.', () => { ob({ step: 0 })(); OPEN.enpick('tz'); ACT.enchoose('tz|Vancouver'); }, []],
    ['d-ob-sex', 'Nothing picked for sex', '', miss('Pick an option for sex.', { sex: '' }), []],
    ['d-ob-day', 'The days of a month', 'February 1991 stops at 28, so a wrong day cannot be picked.', () => { ob({ ...BODY, mm: 2, dd: 28 }, '[data-x=dd]')(); OPEN.enpick('dd'); }, []],
    ['d-ob-year', 'The years', 'The newest year is on top.', () => { ob({ ...BODY, yy: '' }, '[data-x=yy]')(); OPEN.enpick('yy'); }, []],
    ['d-ob-age', 'Too young', 'From 13 to 100 years.', miss('You need to be between 13 and 100.', { yy: 2013, mm: 12, dd: 20 }), []],
    ['d-ob-metric', 'Centimetres and kilograms', 'A comma works as well as a point.', ob({ ...BODY, d: 'metric', w: 'kg', cm: '167,5', kg: '69,8' }, '[data-k=cm]'), []],
    ['d-ob-cm', 'A height that cannot be right', '', miss('Enter your height in cm (100 to 250).', { d: 'metric', w: 'kg', cm: '16', kg: '69,8' }), []],
    ['d-ob-ft', 'Height missing', '', miss('Enter your height in feet and inches.', { ft: '', inch: '' }), []],
    ['d-ob-kg', 'A weight that cannot be right', '', miss('Enter your current weight in lbs.', { kg: '15' }), []],
    ['d-ob-act', 'No activity level picked', '', ob({ step: 2, act: '', err: 'Pick the option that fits you best.' }, '.say2'), []],
    ['d-ob-nosave', 'The page could not be saved', 'Her answers stay, she can try again.', () => { ob({ ...BODY, step: 0 })(); stay(`Couldn't save. ${OFFLINE}`); }, []],
    ['d-ob-lib', 'Choosing a profile photo', "The phone's own photos.", () => { ob({ step: 3 })(); ACT.xdlib('ob'); }, []],
    ['d-ob-crop', 'Cutting the photo to a square', 'She slides it until her face is in the square.', () => { ob({ step: 3 })(); ACT.xdlib('ob'); crop(); }, []],
    ['d-ob-wait', 'The photo is being saved', '', ob({ step: 3, photo: 'wait' }), []],
    ['d-ob-face', 'The photo is in', '', ob({ step: 3, photo: true }), []],
    ['d-ob-noperm', 'No access to her photos', '', () => { ob({ step: 3 })(); stay('Allow photo library access to set a profile photo.'); }, []],
    ['d-ob-hk', "Apple's question", 'The iPhone shows this screen, the app cannot change it.', () => { ob({ step: 4 })(); ACT.xdhkask('ob'); }, []],
    ['d-rules-wait', 'Agreeing to the rules', 'The button shows that it is working.', () => { S.trail = []; go('rules', { still: true }); S.trail = []; working($('#rules [data-act=enagree]')); }, []],
    ['d-rules-err', 'Agreeing did not work', '', () => { S.trail = []; go('rules', { still: true }); S.trail = []; stay(`Couldn't save. ${OFFLINE}`); }, []],
    ['d-terms', 'Terms of service', 'Opens as a web page. The privacy policy works the same way.', () => { S.trail = ['settings']; pp = ['web.msbusyfit.com/terms', 'terms']; go('xdoc', { still: true }); }, []],
  ]],
  ['More', 'Progress: when something is missing', [
    ['d-load', 'Progress is loading', '', P({ page: 'load' }), []],
    ['d-err', 'Progress could not load', '', P({ page: 'err' }), []],
    ['d-none', 'No weigh-in yet', '', () => { noTape(); P({ page: 'none' })(); }, []],
    ['d-one', 'Only one weigh-in', 'The date stands under the number until there is something to compare.', () => { WEIGHTS.splice(0, WEIGHTS.length - 1); P({})(); }, []],
    ['d-older', 'An earlier weigh-in', 'She slides along the line and sees the date.', () => { tab('progress'); const e = $('#progress .curve input'); e.value = 3; e.dispatchEvent(new Event('input')); }, []],
    ['d-pull', 'Pulling the page down', 'Everything on the page is read again.', P({ pull: true }), []],
    ['d-rem-log', 'From a measurement reminder', 'A reminder in the calendar opens Progress with this window already open.', () => { ACT.xdremlog(); }, []],
    ['d-rem-pic', 'From a photo reminder', 'It goes straight down to her photos.', () => { Object.assign(D, structuredClone(pics)); ACT.xdrempic(); }, []],
    ['d-wk', 'Workouts in eight weeks', 'The total and the average per week.', P({}, '.piles'), []],
    ['d-wk-none', 'No finished workout yet', '', () => { PERWEEK.fill(0); P({}, '[data-all]')(); }, []],
    ['d-wk-load', 'Workouts are loading', '', P({ wk: 'load' }, '.xd-wk'), []],
    ['d-wk-err', 'Workouts could not load', '', P({ wk: 'err' }, '.xd-wk'), []],
    ['d-nohk', 'Without Apple Health', 'Steps, calories and sleep are not shown at all, measurements come right after the workouts.', P({ hk: 'off' }, '.piles'), []],
    ['d-tape', 'Every measurement', 'With the change since last time. A tap opens the chart.', P({}, '[data-tape]'), []],
    ['d-tape-line', 'One measurement over time', '', () => { P({}, '[data-tape]')(); OPEN.tape('1'); }, []],
    ['d-tape-one', 'A measurement logged once', '', () => { TAPE[4][1].splice(0, 3); P({}, '[data-tape]')(); OPEN.tape('4'); }, []],
  ]],
  ['More', 'Pain', [
    ['d-pain', 'Her last three reports', '7 and higher is red.', () => { PAIN.unshift(['Right shoulder', 8, 'Dec 15']); P({}, '[data-pain]')(); }, []],
    ['d-pain-none', 'Nothing hurts', '', () => { PAIN.splice(0); P({}, '[data-pain]')(); }, []],
    ['d-pain-err', 'Pain reports could not load', '', P({ pain: 'err' }, '[data-pain]'), []],
    ['d-pain-side', 'Which side, and how bad', 'The side is only asked where there are two. 8 is red.', () => { P({}, '[data-pain]')(); OPEN.pain(); $('[data-act=where][data-x=Knee]', sheet).click(); $('[data-act=hurt][data-x="8"]', sheet).click(); sheetTo(80); }, []],
    ['d-pain-sent', 'The report is sent', '', () => { PAIN.unshift(['Left knee', 8, 'today']); P({}, '[data-pain]')(); stay('Pain report sent. Your coach can see it and suggest mobility work', true); }, []],
    ['d-pain-fail', 'The report was not sent', 'What she filled in stays.', () => { P({}, '[data-pain]')(); OPEN.pain(); $('[data-act=where][data-x="Lower back"]', sheet).click(); $('[data-act=hurt][data-x="5"]', sheet).click(); stay(`Couldn't save. ${OFFLINE}`); }, []],
  ]],
  ['More', 'Progress photos', [
    ['d-pics', 'Her photos', 'Front, side and back of one date. She picks an earlier date above them.', P(pics, '[data-photos]'), []],
    ['d-pics-gap', 'A date with a photo missing', 'The empty place adds that pose to that date.', P({ ...pics, at: 1 }, '[data-photos]'), []],
    ['d-pics-load', 'Photos are loading', '', P({ ph: 'load' }, '[data-photos]'), []],
    ['d-pics-err', 'Photos could not load', '', P({ ph: 'err' }, '[data-photos]'), []],
    ['d-pic', 'A photo, full screen', 'A tap anywhere closes it.', () => { Object.assign(D, structuredClone(pics), { see: 0 }); see('xphoto'); }, []],
    ['d-pic-load', 'The large photo is loading', '', () => { Object.assign(D, structuredClone(pics), { see: 0, ph: 'big' }); see('xphoto'); }, []],
    ['d-pic-del', 'Deleting a photo', 'She holds her finger on it.', () => { P(pics, '[data-photos]')(); dropAsk(1); }, []],
    ['d-pic-nodel', 'A photo could not be deleted', '', () => { P(pics, '[data-photos]')(); stay(`Couldn't delete photo: ${OFFLINE}`); }, []],
    ['d-cmp', 'Compare two dates', 'With her weight around each date and the difference.', () => { P(pics, '[data-photos]')(); ACT.xdcmp(); }, []],
    ['d-cmp-pick', 'Picking the two dates', 'A pose that was not taken that day stays empty.', () => { P(pics, '[data-photos]')(); ACT.xdcmp(); ACT.xdcmp('p|2'); ACT.xdcmp('b|2026-11-12'); sheetTo(9999); }, []],
    ['d-cmp-same', 'No difference in weight', '', () => { WEIGHTS[0][1] = WEIGHTS[6][1]; P(pics, '[data-photos]')(); ACT.xdcmp(); }, []],
  ]],
  ['More', 'Uploading progress photos', [
    ['d-up', 'Upload progress photos', 'Three poses in one go. The date starts at today.', up({}), []],
    ['d-up-pose', 'Adding the missing pose', 'The date is filled in, and the pose she tapped is pink.', up({ d: '2026-11-12', hl: 2 }), []],
    ['d-up-menu', 'Library or camera', '', () => { up({})(); ACT.xdpick('0'); }, []],
    ['d-up-lib', "The phone's photos", '', () => { up({})(); ACT.xdlib('slot0'); }, []],
    ['d-up-two', 'Two photos chosen', 'The button counts them. The cross takes one out.', up({ pick: [4, 4, 0] }), []],
    ['d-up-over', 'This date already has photos', 'It says which ones are replaced.', up({ d: '2026-12-10', pick: [4, 0, 0] }), []],
    ['d-up-wait', 'The photos are being saved', '', () => { up({ pick: [4, 4, 4] })(); $$('.xd-acts .btn', sheet)[0].disabled = true; working($('[data-act=xdsaveup]', sheet)); }, []],
    ['d-up-part', 'One photo did not upload', 'The others are saved.', up({ d: '2026-12-10', pick: [4, 4, 4], err: `2 uploaded, 1 failed: ${OFFLINE}` }), []],
    ['d-up-back', 'The old photo stays', 'When a new photo does not upload, the one she had is put back.', () => { P(pics, '[data-photos]')(); stay('The new Front photo did not upload. Your old one is still here.'); }, []],
    ['d-up-lost', 'The old photo could not be put back', 'Very rare. It asks her to upload it again.', up({ d: '2026-12-10', pick: [4, 0, 0], err: `The new Front photo did not upload and the previous one could not be restored. Please upload it again. (${OFFLINE})` }), []],
    ['d-up-nolib', 'No access to her photos', '', up({ err: 'Photo library permission denied.' }), []],
    ['d-up-nocam', 'No access to the camera', '', up({ err: 'Camera permission denied.' }), []],
    ['d-up-date', 'The date is not right', '', up({ d: '2026-12', pick: [4, 0, 0], err: 'Date must be YYYY-MM-DD.' }), []],
  ]],
  ['More', 'The guided camera', [
    ['d-pose-side', 'Guided: the side', 'After the front it goes on by itself. The self timer is on 3 seconds here.', ps(1, { t: 3 }), []],
    ['d-pose-back', 'Guided: the back', '', ps(2), []],
    ['d-pose-man', 'The figure for a man', '', () => { C.sex = 'Male'; ps(0)(); }, []],
    ['d-pose-neutral', 'The neutral figure', 'When nothing is filled in, or non-binary.', () => { C.sex = ''; ps(0)(); }, []],
    ['d-pose-nolib', 'Guided: no access to her photos', '', () => { ps(0, { err: 'Photo library permission denied.' })(); $('#pose').scrollTop = 999; }, []],
    ['d-cam', 'The camera', 'A faint figure stands over her own picture, so every photo is taken the same way.', cm(), []],
    ['d-cam-count', 'The countdown', 'Large numbers, and a small buzz every second.', cm({ n: 3 }, { t: 3 }), []],
    ['d-cam-rear', 'The other camera', 'One tap on "Flip".', cm({ lens: 'Back' }, { t: 5, i: 1 }), []],
    ['d-cam-ask', 'Asking for the camera', "The phone's own question stands over this.", cm({ cam: 'ask' }), []],
    ['d-cam-no', 'No camera access', '', cm({ cam: 'no' }), []],
    ['d-cam-old', 'An old version of the app', '', cm({ cam: 'old' }), []],
    ['d-cam-done', 'After the last pose', 'The photos wait here until she saves them.', up({ pick: [4, 4, 4] }, { sets: [] }), []],
  ]],
  ['More', 'Log a measurement', [
    ['d-log', 'Log measurement', 'Her last numbers stand lightly in the boxes.', lg(), []],
    ['d-log-fig', 'The figure with rings', 'The ring of the part she fills in blinks, and a dot marks what is filled in. Left and right are as if the figure faces her.', lg({ on: 1, t: { 0: '34,4', 3: '11.5' } }, '.xd-fig'), []],
    ['d-log-save', 'Note and save', 'Save is at the top and at the bottom.', lg({ t: { 1: '28.0' }, note: '' }, 9999), []],
    ['d-log-day', 'For another day', 'The arrows go back a day. Later than today is not possible.', lg({ d: '2026-12-16' }), []],
    ['d-log-old', 'For an earlier day, in kilograms', '', () => { S.unit = 'kg'; lg({ d: '2026-12-12', w: '61,2' })(); }, []],
    ['d-log-man', 'The figure for a man', '', () => { C.sex = 'Male'; lg({ on: 3 }, '.xd-fig')(); }, []],
    ['d-log-neutral', 'The neutral figure', '', () => { C.sex = ''; lg({}, '.xd-fig')(); }, []],
    ['d-log-first', 'Her very first measurement', 'Nothing to compare with yet, so the boxes show a dash.', () => { noTape(); P({ page: 'none' })(); Object.assign(M, blankM(), { none: true }); form(); }, []],
    ['d-log-empty', 'Saving with nothing filled in', '', () => { lg()(); stay("Couldn't save: Fill in at least one measurement."); }, []],
    ['d-log-w', 'A weight that is not a number', '', () => { lg({ w: '13.5.1' })(); stay("Couldn't save: Weight must be a number."); }, []],
    ['d-log-m', 'A measurement that is not a number', '', () => { lg({ t: { 1: '28..' } }, '.xd-parts')(); stay("Couldn't save: Measurements must be numbers."); }, []],
    ['d-log-wait', 'The measurement is being saved', '', () => { lg({ w: '134.8' })(); const b = $('.xd-hd .lk', sheet); b.disabled = true; b.textContent = 'Saving…'; working($('.btn.xl', sheet)); }, []],
    ['d-log-fail', 'The measurement was not saved', 'What she filled in stays.', () => { lg({ w: '134.8' })(); stay(`Couldn't save: ${OFFLINE}`); }, []],
    ['d-log-ok', 'The measurement is saved', '', () => { C.on = false; lg({ w: '134.8' })(); ACT.savelog(); stay('Measurement saved', true); }, []],
  ]],
  ['More', 'Bloodwork', [
    ['d-bw-none', 'No lab results and no files yet', '', P({}, '[data-files]'), []],
    ['d-bw', 'Her lab results', 'With your note under a result.', P(labs, '[data-files]'), []],
    ['d-bw-all', 'View all', 'It shows three, and one tap shows the rest.', P(labs, '.xd-all'), []],
    ['d-bw-load', 'Bloodwork is loading', '', P({ ...labs, bl: 'load' }, '[data-files]'), []],
    ['d-bw-err', 'Bloodwork could not load', '', P({ ...labs, bl: 'err' }, '[data-files]'), []],
    ['d-bw-open', 'A result is opening', '', P({ ...labs, lab: 'open0' }, '[data-files]'), []],
    ['d-bw-file', 'Looking at a result', "The file opens in the phone's own reader.", () => { Object.assign(D, structuredClone(labs)); S.trail = ['progress']; pp = ['blood-results-december.pdf', 'lab']; go('xdoc', { still: true }); }, []],
    ['d-bw-noopen', 'A result did not open', '', () => { P(labs, '[data-files]')(); stay(`Couldn't open file. ${OFFLINE}`); }, []],
    ['d-bw-del', 'Deleting a result', '', () => { P(labs, '[data-files]')(); ACT.xdlabask('0'); }, []],
    ['d-bw-gone', 'The result is being deleted', '', P({ ...labs, lab: 'del0' }, '[data-files]'), []],
    ['d-bw-nodel', 'A result could not be deleted', '', () => { P(labs, '[data-files]')(); stay(`Couldn't delete. ${OFFLINE}`); }, []],
    ['d-bw-up', 'Upload bloodwork', 'Empty every time it opens. The date starts at today. Upload only works once there is a file.', bw(), []],
    ['d-bw-pick', "The phone's files", 'Pictures cannot be picked.', () => { bw()(); ACT.xdfiles(); }, []],
    ['d-bw-full', 'Filled in', 'A tap on the file picks another one.', bw({ f: PICK[0], lab: 'LifeLabs', note: 'Fasted since 8 in the evening.' }), []],
    ['d-bw-word', 'A DOCX file', '', bw({ f: PICK[1] }), []],
    ['d-bw-keys', 'While she types', 'The boxes stay above the keyboard.', () => { bw({ f: PICK[0], lab: 'LifeLabs', note: 'Fasted since 8' })(); typing('[data-bk=note]'); }, []],
    ['d-bw-big', 'The file is too large', '', bw({ err: 'That file is over 20 MB. Please choose a smaller PDF or DOCX.' }), []],
    ['d-bw-date', 'The date is not right', '', bw({ f: PICK[0], d: 'Dec 17', err: 'Date drawn must be YYYY-MM-DD.' }), []],
    ['d-bw-wait', 'It is being uploaded', '', bw({ f: PICK[0], lab: 'LifeLabs', busy: true }), []],
    ['d-bw-fail', 'The upload failed', 'The reason stands in the window, and what she filled in stays.', bw({ f: PICK[0], lab: 'LifeLabs', note: 'Fasted since 8 in the evening.', err: OFFLINE }), []],
    ['d-bw-new', 'The new result is in the list', 'By itself, on top.', P({ ...labs, labs: [{ d: NOW, lab: 'LifeLabs', file: PICK[0][0], size: PICK[0][1], note: 'Fasted since 8 in the evening.' }, ...LABS] }, '[data-files]'), []],
  ]],
  ['More', 'Files from you', [
    ['d-fl', 'Files you shared with her', 'With the name, the day and the size.', P(labs, '[data-att]'), []],
    ['d-fl-open', 'A file is opening', '', P({ ...labs, file: 0 }, '[data-att]'), []],
    ['d-fl-none', 'No files yet', '', P({ labs: LABS }, '[data-att]'), []],
    ['d-fl-load', 'Files are loading', '', P({ labs: LABS, fl: 'load' }, '[data-att]'), []],
    ['d-fl-err', 'Files could not load', '', P({ labs: LABS, fl: 'err' }, '[data-att]'), []],
    ['d-fl-noopen', 'A file did not open', '', () => { P(labs, '[data-att]')(); stay("Couldn't open. Please try again."); }, []],
  ]],
  ['More', 'The check-in, in more detail', [
    ['d-ck', 'The check-in, half filled in', 'One bar for every question. The bars light up with every answer.', ck([7, '7 to 8 hours', ['Workouts', 'Water']], '[data-q="1"]'), []],
    ['d-ck-date', 'A question with a date', '', () => { FORM.push({ k: 'date', q: 'When do you want to take your next photos?' }); ck([...FULL, '2026-12-28'], '[data-q="6"]')(); }, []],
    ['d-ck-ready', 'Every question is answered', 'The button now sends it.', ck(FULL, '[data-q="4"]'), []],
    ['d-ck-miss', 'Something is not answered', 'It names the questions and goes to the first one.', () => { ck([7, undefined, ['Workouts'], undefined, 'I finished every workout.'])(); ACT.submit(); stay('Please answer questions 2, 4 before submitting.'); }, []],
    ['d-ck-wait', 'The check-in is being sent', '', () => { ck(FULL, '[data-q="4"]')(); working($('#form [data-act=submit]')); }, []],
    ['d-ck-fail', 'The check-in was not sent', 'Her answers stay. Sending it again never sends it twice.', () => { ck(FULL, '[data-q="4"]')(); stay(`Submission failed: ${OFFLINE}`); }, []],
    ['d-ck-ok', 'The check-in is sent', 'It goes back by itself.', () => { tab('today'); stay('Submitted. Thanks! Your coach reads every answer.', true); }, []],
    ['d-ck-done', 'Already submitted', 'Her answers are locked.', ck(FULL, 0, {}, true), []],
    ['d-ck-load', 'The check-in is loading', '', ck([], 0, { form: 'load' }), []],
    ['d-ck-none', 'The check-in is not found', '', ck([], 0, { form: 'Calendar entry not found.' }), []],
    ['d-ck-nolink', 'Nothing is linked to it', '', ck([], 0, { form: 'No form is linked to this calendar entry.' }), []],
    ['d-ck-noform', 'The form is gone', '', ck([], 0, { form: 'Form not found.' }), []],
  ]],
  ['More', 'Settings: her photo and profile', [
    ['d-av', 'With a photo', 'A pencil on the photo. Without a photo it is a plus.', set({ av: true }), []],
    ['d-av-menu', 'A tap on the photo', '', () => { set({ av: true })(); ACT.xdav(); }, []],
    ['d-av-crop', 'Cutting the photo to a square', '', () => { set({})(); want = 'av'; crop(); }, []],
    ['d-av-wait', 'The photo is being saved', '', set({ av: true, aw: true }), []],
    ['d-av-noperm', 'No access to her photos', '', () => { set({})(); stay('Allow photo library access to set an avatar.'); }, []],
    ['d-av-fail', 'The photo was not saved', '', () => { set({})(); stay(`Couldn't update avatar. ${OFFLINE}`); }, []],
    ['d-av-norem', 'The photo could not be removed', '', () => { set({ av: true })(); stay(`Couldn't remove avatar. ${OFFLINE}`); }, []],
    ['d-pf', 'Edit profile', 'Tap the gender again to clear it. It picks the figure for photos and measurements.', prof('Maya'), []],
    ['d-pf-keys', 'The keyboard opens by itself', '', () => { prof('Maya')(); typing('[data-pn]'); }, []],
    ['d-pf-empty', 'Without a name', '', prof('', 'Name cannot be empty.'), []],
    ['d-pf-wait', 'The profile is being saved', '', () => { prof('Maya Okafor')(); working($('[data-act=saveprof]', sheet), 'Saving…'); }, []],
    ['d-pf-fail', 'The profile was not saved', '', prof('Maya Okafor', "Couldn't save your profile. Please try again."), []],
    ['d-pf-blank', 'No name and no email known', '', set({ name: '', mail: '', since: false }), []],
    ['d-pf-since', 'The start date is not known', 'Her email stands there instead.', set({ since: false }), []],
    ['d-co-none', 'No coach yet', '', set({ coach: '' }), []],
    ['d-co-wait', 'The coach is being looked up', '', set({ coach: '…' }), []],
    ['d-co-mail', 'A coach without a name', 'The email stands there instead.', set({ coach: 'taylor@msbusyfit.com' }), []],
  ]],
  ['More', 'Settings: notifications and Apple Health', [
    ['d-push-off', 'Notifications are off in the phone', '', set({ push: true }, '[data-act=push]'), []],
    ['d-push-fail', 'A switch was not saved', 'It goes back by itself.', () => { set({}, '[data-act=push]')(); stay(`Couldn't save. ${OFFLINE}`); }, []],
    ['d-hk-on', 'Apple Health is connected', '', set({}, '[data-hk]'), []],
    ['d-hk-off', 'Apple Health is not connected', '', set({ hk: 'off' }, '[data-hk]'), []],
    ['d-hk-ask', "Apple's question", 'The iPhone shows this screen, the app cannot change it.', () => { set({ hk: 'off' }, '[data-hk]')(); ACT.xdhkask('set'); }, []],
    ['d-hk-join', 'Connecting', '', set({ hk: 'join' }, '[data-hk]'), []],
    ['d-hk-ok', 'Just connected', '', () => { set({}, '[data-hk]')(); stay('Apple Health connected. Activity will sync automatically', true); }, []],
    ['d-hk-fail', 'It did not connect', 'Or the exact reason.', () => { set({ hk: 'off' }, '[data-hk]')(); stay("Couldn't connect Apple Health"); }, []],
    ['d-hk-sync', 'Syncing', '', set({ hk: 'sync' }, '[data-hk]'), []],
    ['d-hk-synced', 'Synced', '', () => { set({}, '[data-hk]')(); stay('Activity synced', true); }, []],
    ['d-hk-nosync', 'It did not sync', '', () => { set({}, '[data-hk]')(); stay("Couldn't sync. Try again later"); }, []],
    ['d-hk-empty', 'Connected, but there is no data', '', () => { set({}, '[data-hk]')(); stay(NODATA); }, []],
    ['d-hk-bye', 'Disconnected', '', () => { set({ hk: 'off' }, '[data-hk]')(); stay('Apple Health disconnected', true); }, []],
    ['d-hk-old', 'An old version of the app', '', set({ hk: 'old' }, '[data-hk]'), []],
    ['d-hk-droid', 'On an Android phone', '', () => { C.android = true; set({}, '[data-hk]')(); }, []],
    ['d-hk-wait', 'The phone is being checked', 'For a moment, when Settings opens.', set({ hk: 'wait' }, '[data-hk]'), []],
  ]],
  ['More', 'Settings: account and help', [
    ['d-acc', 'Account and help', '', set({}, '[data-mail]'), []],
    ['d-pw', 'Change password', 'Empty every time it opens.', pw('', ''), []],
    ['d-pw-short', 'The password is too short', '', pw('plates', 'plates', 'Password must be at least 8 characters.'), []],
    ['d-pw-diff', 'The passwords are not the same', 'What she types is hidden.', pw('plates-and-bar', 'plates-and', "Passwords don't match."), []],
    ['d-pw-wait', 'The password is being saved', '', () => { pw('plates-and-bar', 'plates-and-bar')(); working($('[data-act=xdpwgo]', sheet), 'Saving…'); }, []],
    ['d-pw-ok', 'The password is changed', '', () => { see('settings'); fine('Password updated', 'Your password has been changed.'); }, []],
    ['d-mail', 'Contact support', 'Her own email app opens, with the address and the subject filled in.', () => { set({}, '[data-open=xdmail]')(); OPEN.xdmail(); }, []],
    ['d-mail-no', 'No email app on the phone', '', () => { set({}, '[data-open=xdmail]')(); stay('No email app found. Write to info@msbusyfit.com'); }, []],
    ['d-web-no', 'A page did not open', '', () => { set({}, '[data-open=xdmail]')(); stay('Could not open the page. Visit https://web.msbusyfit.com/privacy in your browser.'); }, []],
    ['d-out', 'Signing out with a workout still open', 'The workout stays on this phone.', () => { see('settings'); WK.live = true; OPEN.signout(); }, []],
    ['d-out2', 'With two workouts open', '', () => { see('settings'); WK.live = true; OPEN.signout(); $('.mut', sheet).textContent = 'You have 2 workouts in progress. It stays saved on this phone and picks up where you left off when you sign back in.'; }, []],
    ['d-del', 'Delete account', 'The first of two questions.', () => { set({}, 9999)(); OPEN.xddel(); }, []],
    ['d-del2', 'Delete account, the last question', '', () => { set({}, 9999)(); OPEN.xddel2(); }, []],
    ['d-del-wait', 'The account is being deleted', '', set({ del: true }, 9999), []],
    ['d-del-fail', 'The account was not deleted', '', () => { set({}, 9999)(); stay(`Couldn't delete your account. ${OFFLINE}`); }, []],
    ['d-del-ok', 'Account deleted', 'She is signed out by itself.', () => { S.trail = []; go('signin', { still: true }); S.trail = []; fine('Account deleted', 'Your account and data have been removed.'); }, []],
  ]],
];
