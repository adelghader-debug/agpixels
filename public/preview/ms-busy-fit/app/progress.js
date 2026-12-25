// Progress: the line is the weight curve, and the dot follows the finger along it.
import { WEIGHTS, TAPE, PERWEEK, PAIN, HEALTH, LB } from './data.js';
import { $, $$, calm } from './stage.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, view, icon, btn, row, pic, go_, head, link, seg, slide, ask, shut, sheet, fmt, one, clamp, buzz, body, move, toast, roll as swapNumber, scrub, app, line, bend, SHAPE } from './core.js';
import { hill, flow, on, OUT } from './curve.js';
import { strip, bars } from './medal.js';
const v = view('progress', 'Progress', `<div class="top"><p class="tt l">Progress</p><button class="btn g s" data-open="log">${icon('plus')}Log</button></div><div class="say"><p class="huge"><span></span></p><p class="sub"></p></div><div class="unitseg">${seg([['lb', 'lb'], ['kg', 'kg']], 'lb', 'unit', 'Unit')}</div><div class="curve"><input class="sr" type="range" min="0" aria-label="Weigh-ins"></div>`,
`<div class="dates"><span></span><span></span></div>
  <section>${head('Workouts per week', '<p class="mut" data-all></p>')}<div class="beads" role="img"></div></section>
  <section>${head('Activity and sleep', '<p class="mut">Apple Health</p>')}<dl class="trip"><div><dt>Steps today</dt><dd>${fmt(HEALTH.steps)}</dd></div><div><dt>Active kcal</dt><dd>${HEALTH.kcal}</dd></div><div><dt>Sleep</dt><dd>${HEALTH.sleep.replace(/([hm])/g, '<small>$1</small>')}</dd></div></dl>${bars(HEALTH.week.map(([d, n]) => [d, n, `${(n / 1000).toFixed(1)}k`]), 'Steps on the last seven days')}</section>
  <section>${head('Measurements', link('Log', 'data-open="log"'))}<div class="panel" data-tape></div></section>
  <section>${head('Pain and recovery', link('Report', 'data-open="pain"'))}<div class="panel" data-pain></div></section>
  <section>${head('Progress photos', link('How it works', 'data-open="walk"'))}<div class="poses">${['Front', 'Side', 'Back'].map((t) => `<button data-act="say" data-x="The camera opens in the real app.">${icon('camera')}<b>${t}</b></button>`).join('')}</div><p class="mut">Snap a front, side, and back to track your progress over time.</p></section>
  <section class="panel">${row(pic('drop'), 'Bloodwork', 'Lab results help your coach tailor your plan.', '<span class="btn g s">Upload</span>', 'data-act="say" data-x="The upload opens in the real app."')}${row(pic('clip'), 'Attachments', 'Files your coach shares with you will appear here.', '', '', 'div')}</section>`);
const c = $('.curve', v), knob = $('input', c), huge = $('.huge span', v); export const G = { i: WEIGHTS.length - 1, P: [], f: null };
const long = (d) => d.replace('Oct', 'October').replace('Nov', 'November').replace('Dec', 'December');
// every weigh-in is a small mark on the line; past the last one the line runs on, not lit yet
export function curve() {
  const w = S.W, k = S.k, h = c.offsetHeight, top = c.offsetTop, n = WEIGHTS.length - 1, y = WEIGHTS.map((p) => p[1]), hi = Math.max(...y), lo = Math.min(...y), a = 34 * k, b = w - 72 * k, P = G.P = y.map((q, i) => [a + (b - a) * i / n, top + 52 * k + (h - 92 * k) * (hi - q) / (hi - lo || 1)]), [ex, ey] = P[n];
  G.f = flow([[-90, P[0][1] - 7 * k], ...P, [ex + 40 * k, ey + 5 * k], [w + 90, ey + 5 * k]], 15 * k, true); knob.max = n; knob.value = G.i; const [d0, d1] = $$('.dates span', v); d0.textContent = WEIGHTS[0][0]; d1.textContent = WEIGHTS[n][0]; d1.style.right = `${w - ex - 26}px`;
}
SHAPE.progress = () => hill(G.f, { b: on(G.P[G.P.length - 1][0]), u: on(G.P[G.i][0]), mk: G.P.map((p) => on(p[0])), m: 1 });
let sliding = false; export function point(i, still) {
  const was = G.i; if (i === was && !still) return; G.i = i; const n = WEIGHTS.length - 1, now = body(WEIGHTS[i][1]), d = body(WEIGHTS[0][1]) - body(WEIGHTS[n][1]); swapNumber(huge, one(now), i > was);
  $('.say .sub', v).textContent = i === n ? `${one(Math.abs(d))} ${S.unit} ${d >= 0 ? 'down' : 'up'} since ${long(WEIGHTS[0][0])}` : `${S.unit} on ${long(WEIGHTS[i][0])}`; if (still) return; buzz(); knob.value = i; if (!sliding) bend(520, OUT);
}
knob.addEventListener('input', () => point(+knob.value));
scrub(c, (e, slides) => { const n = WEIGHTS.length - 1, a = G.P[0][0], b = G.P[n][0], x = clamp((e.clientX - app.getBoundingClientRect().left) / S.z, a, b); sliding = slides; if (slides) line.set({ u: on(x) }); point(Math.round((x - a) / (b - a) * n)); sliding = false; }, () => bend(380, OUT));
const cm = (x) => (S.unit === 'lb' ? x / 2.54 : x), lu = () => (S.unit === 'lb' ? 'in' : 'cm'), diff = (a, b) => { const x = cm(b) - cm(a); return `${one(Math.abs(x))} ${x < 0 ? 'down' : 'up'}`; };
// one dot for every workout
export function piles() { const all = PERWEEK.reduce((a, b) => a + b, 0); $('[data-all]', v).textContent = `${all} so far`; const p = $('.beads', v); p.setAttribute('aria-label', `Workouts per week: ${PERWEEK.join(', ')}`); p.innerHTML = PERWEEK.map((n, i) => `<div class="${i === 7 ? 'now' : ''}"><p>${Array.from({ length: i === 7 ? 5 : n }, (_, k) => `<i${k < n ? '' : ' class="to"'}></i>`).join('')}</p><span>${i === 7 ? 'Now' : i + 1}</span></div>`).join(''); }
export function weight(still = true) {
  const n = WEIGHTS.length - 1; G.i = Math.min(G.i, n); slide($(`.unitseg [data-x=${S.unit}]`, v)); if (S.view === 'progress') curve(); point(G.i, still);
  $('[data-tape]', v).innerHTML = TAPE.map(([t, l], i) => `<button class="row tape" data-open="tape" data-x="${i}"><span class="tx"><b>${t}</b><small>${diff(l[0], l[l.length - 1])} since October 28</small></span><em>${one(cm(l[l.length - 1]))}<small>${lu()}</small></em></button>`).join('');
  $('[data-pain]', v).innerHTML = PAIN.map(([w, x, d]) => `<div class="row"><span class="lvl${x > 6 ? ' hi' : ''}">${x}</span><span class="tx"><b>${w}</b><small>${x} out of 10, ${d}</small></span></div>`).join('');
}
export const size = () => { const top = c.offsetTop, h = clamp(S.H - top - 246, 190, 268); c.style.height = `${h}px`; };
SHOW.progress = () => { point(G.i, true); size(); piles(); weight(); }; SIZED.push(() => { if (S.view === 'progress') SHOW.progress(); });
ACT.unit = (x) => { S.unit = x; weight(); };

/* one measurement over time */
const WHEN = ['Oct 28', 'Nov 11', 'Nov 25', 'Dec 9', 'Dec 17'];
OPEN.tape = (x) => { const [t, l] = TAPE[+x], w = 342, h = 158, q = l.map(cm), hi = Math.max(...q), lo = Math.min(...q), P = q.map((y, i) => [26 + (w - 60) * i / (q.length - 1), 46 + (h - 100) * (hi - y) / (hi - lo || 1)]), n = P.length - 1;
  ask(`<h2>${t}</h2><p class="mut">${diff(l[0], l[l.length - 1])} since October 28</p><div class="mini" role="img" aria-label="${q.map((y, i) => `${WHEN[i]} ${one(y)}`).join(', ')}">${strip([[-60, P[0][1] - (P[1][1] - P[0][1]) * 0.6], ...P, [w + 60, P[n][1] + (P[n][1] - P[n - 1][1]) * 0.2]], w, h, P[n][0], { soft: 15, marks: P.slice(0, -1).map((p) => p[0]), graph: true, more: P.map((p, i) => `<text x="${p[0]}" y="${p[1] - 21}">${one(q[i])}</text><text class="d" x="${p[0]}" y="${h - 4}">${WHEN[i]}</text>`).join('') })}</div>${btn('w xl', 'Log measurement', 'data-open="log"')}`); };

/* logging */
let W = 0; const last = () => WEIGHTS[WEIGHTS.length - 1];
OPEN.log = () => { W = +one(body(last()[1])); ask(`<h2>Log measurement</h2><p class="mut">Thursday, December 17</p><div class="step"><button class="rb" data-act="st" data-x="-1" aria-label="Less">${icon('minus')}</button><output><span>${one(W)}</span><small>${S.unit}</small></output><button class="rb" data-act="st" data-x="1" aria-label="More">${icon('plus')}</button></div><div class="fields">${TAPE.map(([t, l], i) => `<label><span>${t}</span><input type="text" inputmode="decimal" maxlength="5" data-i="${i}" placeholder="${one(cm(l[l.length - 1]))}"><em>${lu()}</em></label>`).join('')}</div><textarea class="area" rows="2" placeholder="Note, e.g. Felt strong this week." aria-label="Note"></textarea>${btn('w xl', 'Save', 'data-act="savelog"')}`, { tall: true }); };
ACT.st = (x) => { W = Math.max(60, Math.round(W * 10 + +x)) / 10; swapNumber($('.step span', sheet), one(W), x > 0); buzz(); };
ACT.savelog = () => {
  const kg = S.unit === 'lb' ? W * LB : W; $$('.fields input', sheet).forEach((e) => { const n = parseFloat(e.value.replace(',', '.')); if (!n) return; const l = TAPE[+e.dataset.i][1], q = S.unit === 'lb' ? n * 2.54 : n; if (l.length > 4) l[4] = q; else l.push(q); });
  if (last()[0] === 'Dec 17') last()[1] = kg; else WEIGHTS.push(['Dec 17', kg]); shut(); G.i = WEIGHTS.length - 2; weight(); point(WEIGHTS.length - 1); toast('Saved'); $('#progress').scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
};
OPEN.walk = () => ask(`<h2>Progress photos</h2><ol class="steps"><li>Stand two steps away from the phone, in good light.</li><li>Take one photo from the front, one from the side, one from the back.</li><li>Repeat every four weeks and compare them side by side.</li></ol>${btn('w xl', 'Got it', 'data-act="shut"')}`);
const KEEP = structuredClone({ WEIGHTS, TAPE, PERWEEK, PAIN }); RESET.push(() => { Object.entries({ WEIGHTS, TAPE, PERWEEK, PAIN }).forEach(([k, l]) => l.splice(0, l.length, ...structuredClone(KEEP[k]))); S.unit = 'lb'; G.i = WEIGHTS.length - 1; });
