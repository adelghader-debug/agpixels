// Progress: the floor itself is the weight curve, and a plate rolls down along it.
import { WEIGHTS, TAPE, PERWEEK, PAIN, HEALTH, LB } from './data.js';
import { $, $$, calm } from './stage.js';
import { FOODDAYS } from './history.js';
import { C, PHASE, title, coming, dayNo, phase, backed, mean } from './cycle.js';
import { shows, coin } from './period.js';
import { gap, plus, dat, iso, NOW } from './cal.js';
import { GOAL } from './data.js';
import { S, ACT, OPEN, SHOW, RESET, SIZED, view, icon, btn, row, pic, go_, head, link, seg, slide, ask, shut, sheet, fmt, one, clamp, buzz, body, move, toast, roll as swapNumber, scrub } from './core.js';
const v = view('progress', 'Progress', `<div class="top"><p class="tt l">Progress</p><button class="btn g s" data-open="log">${icon('plus')}Log</button></div><div class="say"><p class="huge"><span></span></p><p class="sub"></p></div><div class="unitseg">${seg([['lb', 'lb'], ['kg', 'kg']], 'lb', 'unit', 'Unit')}</div><div class="curve"></div>`,
`<div class="dates"><span></span><span></span></div><div data-cw></div>
  <section>${head('Nutrition', link('Diary', 'data-go="nutrition"'))}${seg([['7', '7 days'], ['30', '30 days']], '7', 'nspan', 'Days')}<div data-nut></div></section>
  <section>${head('Workouts per week', '<p class="mut" data-all></p>')}<div class="piles" role="img"></div></section>
  <section>${head('Activity and sleep', '<p class="mut">Apple Health</p>')}<dl class="trip"><div><dt>Steps today</dt><dd>${fmt(HEALTH.steps)}</dd></div><div><dt>Active kcal</dt><dd>${HEALTH.kcal}</dd></div><div><dt>Sleep</dt><dd>${HEALTH.sleep.replace(/([hm])/g, '<small>$1</small>')}</dd></div></dl><div class="bars" role="img" aria-label="Steps on the last seven days">${HEALTH.week.map(([d, n], i) => `<p class="${i === 6 ? 'now' : ''}"><i style="height:${Math.round(n / Math.max(...HEALTH.week.map((d) => d[1])) * 92)}px"></i><b>${(n / 1000).toFixed(1)}k</b>${d}</p>`).join('')}</div></section>
  <section>${head('Measurements', link('Log', 'data-open="log"'))}<div class="panel" data-tape></div></section>
  <div data-cyc2></div>
  <section>${head('Pain and recovery', link('Report', 'data-open="pain"'))}<div class="panel" data-pain></div></section>
  <section>${head('Progress photos', link('How it works', 'data-open="walk"'))}<div class="poses">${['Front', 'Side', 'Back'].map((t) => `<button data-act="say" data-x="The camera opens in the real app.">${icon('camera')}<b>${t}</b></button>`).join('')}</div><p class="mut">Snap a front, side, and back to track your progress over time.</p></section>
  <section class="panel">${row(pic('drop'), 'Bloodwork', 'Lab results help your coach tailor your plan.', '<span class="btn g s">Upload</span>', 'data-act="say" data-x="The upload opens in the real app."')}${row(pic('clip'), 'Attachments', 'Files your coach shares with you will appear here.', '', '', 'div')}</section>`);
const c = $('.curve', v), G = { i: WEIGHTS.length - 1, P: [], T: [], at: 0 }, R = 33, huge = $('.huge span', v);
const long = (d) => d.replace('Oct', 'October').replace('Nov', 'November').replace('Dec', 'December');
export function curve() {
  const w = S.W, h = c.offsetHeight, n = WEIGHTS.length, y = WEIGHTS.map((p) => p[1]), hi = Math.max(...y), lo = Math.min(...y), P = y.map((q, i) => [34 + (w - 34 - 72) * i / (n - 1), 78 + (h - 78 - 26) * (hi - q) / (hi - lo || 1)]), g = 0.16; let d = `M-24 ${P[0][1] - 9}L${P[0]}`; G.P = P;
  for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], e = P[i + 1], f = P[Math.min(n - 1, i + 2)]; d += `C${b[0] + (e[0] - a[0]) * g} ${b[1] + (e[1] - a[1]) * g} ${e[0] - (f[0] - b[0]) * g} ${e[1] - (f[1] - b[1]) * g} ${e}`; }
  const [ex, ey] = P[n - 1]; d += `C${ex + 24} ${ey + 11} ${ex + 44} ${ey + 13} ${w + 24} ${ey + 13}`;
  c.innerHTML = `<svg width="${w}" height="${h}" aria-hidden="true"><path class="fl" d="${d}L${w + 24} ${h + 4}L-24 ${h + 4}Z"/>${bands(P, h)}<path class="ln" d="${d}"/><path class="ln to" d="${d}"/>${P.map((q) => `<circle cx="${q[0]}" cy="${q[1]}" r="3.5"/>`).join('')}</svg><i class="wheel"></i><input class="sr" type="range" min="0" max="${n - 1}" value="${G.i}" aria-label="Weigh-ins">`;
  $('.lid path').setAttribute('d', $('.fl', c).getAttribute('d')); const p = $('.ln', c), L = p.getTotalLength(); G.T = []; for (let s = 0; s <= L; s += 2) { const q = p.getPointAtLength(s); G.T.push([q.x, q.y]); }
  const [a, b] = $$('.dates span', v); a.textContent = WEIGHTS[0][0]; b.textContent = WEIGHTS[n - 1][0]; b.style.right = `${w - ex - 26}px`; $('input', c).addEventListener('input', (e) => point(+e.target.value)); G.at = where(G.i); wheel(G.at);
}
const where = (i) => { const x = G.P[i][0]; return Math.max(1, G.T.findIndex((t) => t[0] >= x)); };
// a white dot follows the finger along the line
function wheel(k) { const i = clamp(Math.floor(k), 0, G.T.length - 2), f = k - i, [x0, y0] = G.T[i], [x1, y1] = G.T[i + 1]; $('.wheel', c).style.transform = `translate3d(${x0 + (x1 - x0) * f}px,${y0 + (y1 - y0) * f}px,0)`; $('.ln.to', c).style.strokeDasharray = `${k * 2} 9999`; }
// the days of her period lie behind the line, the days before it a shade lighter
const when = (t) => { const [m, d] = t.split(' '); return `2026-${{ Oct: '10', Nov: '11', Dec: '12' }[m]}-${d.padStart(2, '0')}`; };
function bands(P, h) {
  if (!shows()) return ''; const a = when(WEIGHTS[0][0]), at = (s) => { const n = gap(a, s); for (let i = 1; i < WEIGHTS.length; i++) { const x = gap(a, when(WEIGHTS[i - 1][0])), y = gap(a, when(WEIGHTS[i][0])); if (n <= y || i === WEIGHTS.length - 1) return P[i - 1][0] + (P[i][0] - P[i - 1][0]) * (n - x) / (y - x); } }, r = (s, e, k) => { const x = Math.max(-24, at(s)), y = Math.min(S.W + 24, at(plus(e, 1))); return y > x ? `<rect class="${k}" x="${x.toFixed(1)}" y="0" width="${(y - x).toFixed(1)}" height="${h}"/>` : ''; };
  return C.periods.filter((q) => q.s >= '2026-10-10').map((q) => (C.profile === 'regular' ? r(plus(q.s, -5), plus(q.s, -1), 'b2') : '') + r(q.s, q.e || NOW, 'b1')).join('') + (phase() === 'late' ? r(plus(NOW, -(dayNo() - mean() + 4)), NOW, 'b2') : '');
}
// like with like: the same day of the last cycle
const kgAt = (s) => { const a = when(WEIGHTS[0][0]), l = WEIGHTS.map(([d, w]) => [gap(a, when(d)), w]), n = gap(a, s); for (let i = 1; i < l.length; i++) if (n <= l[i][0] || i === l.length - 1) { const f = clamp((n - l[i - 1][0]) / (l[i][0] - l[i - 1][0]), 0, 1); return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f; } };
export const same = () => { if (!backed() || C.periods.length < 2) return null; const s = plus(C.periods.at(-2).s, dayNo() - 1); return s < when(WEIGHTS[0][0]) ? null : body(kgAt(NOW)) - body(kgAt(s)); };
function cycleBits() {
  const on = shows(), d = on && same(); $('[data-cw]', v).innerHTML = on ? `${d ? `<div class="matched"><p>Compared with the same point last cycle</p><b>${one(Math.abs(d))} ${S.unit} ${d < 0 ? 'down' : 'up'}</b></div>` : ''}<p class="key"><i class="per"></i>Period${C.profile === 'regular' ? '<i class="pre"></i>Days before' : ''}</p><p class="mut">Weight often rises ${S.unit === 'lb' ? '1 to 3 lb' : '0.5 to 1.5 kg'} around this time.</p>` : '';
  $('[data-cyc2]', v).innerHTML = on ? `<section>${head('Cycle')}<div class="panel"><button class="row" data-go="cycle">${coin()}<span class="tx"><b>${title()}</b><small>${coming() || 'Bleeding and symptoms'}</small></span>${go_}</button></div></section>` : C.wiped || C.profile === 'none' ? '' : `<section>${head('Cycle')}<div class="panel">${row(pic('drop'), 'Start tracking', 'It helps your coach read your weight and energy.', go_, 'data-act="csetup"')}</div></section>`;
}
/* what she ate, against what was planned */
let span = 7; function nutrition() {
  const l = FOODDAYS(span), got = l.filter((x) => x.k), avg = (k) => Math.round(got.reduce((a, x) => a + x[k], 0) / got.length), top = Math.max(GOAL.kcal * 1.18, ...l.map((x) => x.k)), n = WEIGHTS.length - 1, w0 = body(WEIGHTS[Math.max(0, n - (span === 7 ? 1 : 4))][1]), dw = body(WEIGHTS[n][1]) - w0;
  $('[data-nut]', v).innerHTML = `<dl class="trip four2"><div><dt>Average cal, of ${fmt(GOAL.kcal)}</dt><dd>${fmt(avg('k'))}</dd></div><div><dt>Protein, of ${GOAL.p} g</dt><dd>${avg('p')}<small>g</small></dd></div><div><dt>Days logged</dt><dd>${got.length}<small>of ${span}</small></dd></div><div><dt>Weight in that time</dt><dd>${one(Math.abs(dw))}<small>${S.unit} ${dw <= 0 ? 'down' : 'up'}</small></dd></div></dl><div class="nbars${span > 7 ? ' many' : ''}" style="--gp:${(GOAL.kcal / top).toFixed(3)};--n:${span}" role="img" aria-label="Calories a day against your target"><i class="goal"><small>${fmt(GOAL.kcal)}</small></i>${l.map((x) => `<p><i class="${!x.k ? 'nil' : Math.abs(x.k - GOAL.kcal) <= 100 ? 'okd' : ''}" style="height:calc((100% - ${span > 7 ? 0 : 22}px)*${x.k ? (x.k / top).toFixed(3) : 0.04})"></i>${span > 7 ? '' : `<small>${x.d}</small>`}</p>`).join('')}</div><p class="key"><i class="okd"></i>On target<i class="off"></i>Off target</p>`;
}
ACT.nspan = (x, b) => { span = +x; slide(b); nutrition(); buzz(); };
let raf; export function point(i, still) {
  const was = G.i; if (i === was && !still) return; G.i = i; const n = WEIGHTS.length - 1, now = body(WEIGHTS[i][1]), to = where(i), from = G.at; swapNumber(huge, one(now), i > was); const d = body(WEIGHTS[0][1]) - body(WEIGHTS[n][1]);
  $('.say .sub', v).textContent = i === n ? `${one(Math.abs(d))} ${S.unit} ${d >= 0 ? 'down' : 'up'} since ${long(WEIGHTS[0][0])}` : `${S.unit} on ${long(WEIGHTS[i][0])}`; $$('circle', c).forEach((e, q) => e.classList.toggle('on', q === i)); if (!still) { buzz(); $('input', c).value = i; }
  cancelAnimationFrame(raf); if (still || calm.matches) { G.at = to; wheel(to); return; } const t0 = performance.now(), ms = clamp(Math.abs(to - from) * 5, 260, 900), f = (t) => { const q = clamp((t - t0) / ms, 0, 1); G.at = from + (to - from) * (1 - (1 - q) ** 3); wheel(G.at); if (q < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
}
scrub(c, (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * S.W; let b = 0; G.P.forEach((p, i) => { if (Math.abs(p[0] - x) < Math.abs(G.P[b][0] - x)) b = i; }); point(b); });
const cm = (x) => (S.unit === 'lb' ? x / 2.54 : x), lu = () => (S.unit === 'lb' ? 'in' : 'cm'), diff = (a, b) => { const x = cm(b) - cm(a); return `${one(Math.abs(x))} ${x < 0 ? 'down' : 'up'}`; };
export function piles() { const all = PERWEEK.reduce((a, b) => a + b, 0); $('[data-all]', v).textContent = `${all} so far`; const p = $('.piles', v); p.setAttribute('aria-label', `Workouts per week: ${PERWEEK.join(', ')}`); p.innerHTML = PERWEEK.map((n, i) => `<div class="${i === 7 ? 'now' : ''}"><p>${Array.from({ length: i === 7 ? 5 : n }, (_, k) => `<img src="img/pile-${i < 7 ? 'lit' : k < n ? 'now' : 'dim'}.webp" alt="" style="bottom:${k * 11.66}px">`).join('')}</p><span>${i === 7 ? 'Now' : i + 1}</span></div>`).join(''); }
export function weight(still = true) {
  const n = WEIGHTS.length - 1; G.i = Math.min(G.i, n); slide($(`.unitseg [data-x=${S.unit}]`, v)); if (c.offsetHeight && S.view === 'progress') curve(); if (G.P.length) point(G.i, still); else huge.textContent = one(body(WEIGHTS[n][1]));
  $('[data-tape]', v).innerHTML = TAPE.map(([t, l], i) => `<button class="row tape" data-open="tape" data-x="${i}"><span class="tx"><b>${t}</b><small>${diff(l[0], l[l.length - 1])} since October 28</small></span><em>${one(cm(l[l.length - 1]))}<small>${lu()}</small></em></button>`).join('');
  $('[data-pain]', v).innerHTML = PAIN.map(([w, x, d]) => `<div class="row"><span class="lvl${x > 6 ? ' hi' : ''}">${x}</span><span class="tx"><b>${w}</b><small>${x} out of 10, ${d}</small></span></div>`).join('');
}
export const size = () => { const top = c.offsetTop, h = clamp(S.H - top - 246, 190, 300); c.style.height = `${h}px`; };
SHOW.progress = () => { size(); piles(); weight(); nutrition(); cycleBits(); }; SIZED.push(() => { if (S.view === 'progress') { size(); weight(); } });
ACT.unit = (x) => { S.unit = x; weight(); nutrition(); cycleBits(); };

/* one measurement over time */
const WHEN = ['Oct 28', 'Nov 11', 'Nov 25', 'Dec 9', 'Dec 17'];
OPEN.tape = (x) => { const [t, l] = TAPE[+x], w = 320, h = 150, q = l.map(cm), hi = Math.max(...q), lo = Math.min(...q), P = q.map((y, i) => [22 + (w - 44) * i / (q.length - 1), 34 + (h - 74) * (hi - y) / (hi - lo || 1)]); ask(`<h2>${t}</h2><p class="mut">${diff(l[0], l[l.length - 1])} since October 28</p><svg class="mini" viewBox="0 0 ${w} ${h}" role="img" aria-label="${q.map((y, i) => `${WHEN[i]} ${one(y)}`).join(', ')}"><path d="M${P.map((p) => p.join(' ')).join('L')}"/>${P.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i === q.length - 1 ? 7 : 5}"/><text x="${p[0]}" y="${p[1] - 14}">${one(q[i])}</text><text class="d" x="${p[0]}" y="${h - 4}">${WHEN[i]}</text>`).join('')}</svg>${btn('w xl', 'Log measurement', 'data-open="log"')}`); };

/* logging */
let W = 0; const last = () => WEIGHTS[WEIGHTS.length - 1];
OPEN.log = () => { W = +one(body(last()[1])); ask(`<h2>Log measurement</h2><p class="mut">Thursday, December 17</p><div class="step"><button class="rb" data-act="st" data-x="-1" aria-label="Less">${icon('minus')}</button><output><span>${one(W)}</span><small>${S.unit}</small></output><button class="rb" data-act="st" data-x="1" aria-label="More">${icon('plus')}</button></div><div class="fields">${TAPE.map(([t, l], i) => `<label><span>${t}</span><input type="text" inputmode="decimal" maxlength="5" data-i="${i}" placeholder="${one(cm(l[l.length - 1]))}"><em>${lu()}</em></label>`).join('')}</div><textarea class="area" rows="2" placeholder="Note, e.g. Felt strong this week." aria-label="Note"></textarea>${btn('w xl', 'Save', 'data-act="savelog"')}`, { tall: true }); };
ACT.st = (x) => { W = Math.max(60, Math.round(W * 10 + +x)) / 10; swapNumber($('.step span', sheet), one(W), x > 0); buzz(); };
ACT.savelog = () => {
  const kg = S.unit === 'lb' ? W * LB : W; $$('.fields input', sheet).forEach((e) => { const n = parseFloat(e.value.replace(',', '.')); if (!n) return; const l = TAPE[+e.dataset.i][1], q = S.unit === 'lb' ? n * 2.54 : n; if (l.length > 4) l[4] = q; else l.push(q); });
  if (last()[0] === 'Dec 17') last()[1] = kg; else WEIGHTS.push(['Dec 17', kg]); shut(); G.i = WEIGHTS.length - 2; weight(); point(WEIGHTS.length - 1); cycleBits(); const up = body(kg) - body(WEIGHTS.at(-2)[1]); if (up > 0.2 && shows() && ['late', 'menstrual'].includes(phase())) calmly(up); else toast('Saved'); $('#progress').scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
};
const calmly = (up) => { const d = same(); ask(`<h2>Up ${one(up)} ${S.unit}, and that is common</h2><p class="mut">You're on day ${dayNo()}. Water retention is common around these days.</p>${d ? `<div class="matched in"><p>Compared with the same point last cycle</p><b>${one(Math.abs(d))} ${S.unit} ${d < 0 ? 'down' : 'up'}</b></div>` : ''}${btn('w xl', 'Okay', 'data-act="shut"')}`); };
OPEN.walk = () => ask(`<h2>Progress photos</h2><ol class="steps"><li>Stand two steps away from the phone, in good light.</li><li>Take one photo from the front, one from the side, one from the back.</li><li>Repeat every four weeks and compare them side by side.</li></ol>${btn('w xl', 'Got it', 'data-act="shut"')}`);
const KEEP = structuredClone({ WEIGHTS, TAPE, PERWEEK, PAIN }); RESET.push(() => { Object.entries({ WEIGHTS, TAPE, PERWEEK, PAIN }).forEach(([k, l]) => l.splice(0, l.length, ...structuredClone(KEEP[k]))); S.unit = 'lb'; G.i = WEIGHTS.length - 1; });
