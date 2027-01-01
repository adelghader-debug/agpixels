// Buttons that used to say "opens in the real app": the time wheel, and the file with her data.
import { $, $$ } from './stage.js';
import { S, ACT, OPEN, RESET, icon, btn, ask, shut, sheet, toast, failed, buzz, pic, row } from './core.js';
import { NS, EX } from './more.js';
import { see } from './to.js';

const H = Array.from({ length: 12 }, (_, i) => `${i + 1}`), M = ['00', '15', '30', '45'], AP = ['AM', 'PM'], TALL = 44;
let T = null, F = { t: 0, x: '' };
const col = (l, v, name) => `<div class="xn-c" role="listbox" aria-label="${name}" tabindex="0">${l.map((x) => `<button role="option" aria-selected="${x === v}" data-act="xnpick">${x}</button>`).join('')}</div>`;
const near = (c) => { const b = $$('button', c), i = Math.min(b.length - 1, Math.max(0, Math.round(c.scrollTop / TALL))); b.forEach((e, n) => e.setAttribute('aria-selected', n === i)); return b[i].textContent; };
OPEN.xntime = (x) => {
  const [kind, k, name] = x.split('|'), now = kind === 'r' ? NS.times[k] : NS.meals[+k] || '9:00 PM', [h, m, a] = now.split(/[: ]/); T = { kind, k };
  ask(`<h2>${name || k}</h2><p class="mut">${kind === 'r' ? (k[0] === 'F' ? 'A reminder to lock in your points.' : 'You only get this reminder if the meal is still empty.') : 'Around this time, "Log food" opens on this meal.'}</p><div class="xn-w"><i></i>${col(H, h, 'Hour')}${col(M, m, 'Minutes')}${col(AP, a, 'Morning or afternoon')}</div><div class="acts">${btn('g', 'Cancel', 'data-act="xnback"')}${btn('w', 'Save', 'data-act="xnsave"')}</div>`);
  $$('.xn-c', sheet).forEach((c) => { c.scrollTop = $$('button', c).findIndex((b) => b.getAttribute('aria-selected') === 'true') * TALL; c.addEventListener('scroll', () => near(c), { passive: true }); });
};
Object.assign(ACT, {
  xnpick: (x, b) => { b.parentNode.scrollTo({ top: $$('button', b.parentNode).indexOf(b) * TALL, behavior: 'smooth' }); buzz(); },
  xnback: () => OPEN.nset(),
  xnsave: () => { const [h, m, a] = $$('.xn-c', sheet).map(near), t = `${h}:${m} ${a}`; if (T.kind === 'r') NS.times[T.k] = t; else NS.meals[+T.k] = t; OPEN.nset(); toast(`Saved, ${t}`); },
});

/* the file with everything she logged */
const DONE = 'maya-okafor-my-data.csv';
const share = () => ask(`<div class="xn-f">${pic('file')}<span class="tx"><b>${DONE}</b><small>Spreadsheet, 86 KB</small></span></div><div class="lines">${row(pic('file'), 'Save to Files', '', '', 'data-act="xndone" data-x="Saved to your files"')}${row(pic('envelope'), 'Send by email', '', '', 'data-act="xndone" data-x="Ready in your email app"')}${row(pic('up'), 'Open in another app', '', '', 'data-act="shut"')}</div><p class="mut xn-s">This window belongs to the phone.</p>${btn('g xl', 'Cancel', 'data-act="shut"')}`);
ACT.xndone = (t) => { shut(); toast(t); };
ACT.exgo = () => {
  const b = $('[data-act=exgo]', sheet); b.disabled = true; b.innerHTML = '<i class="spn"></i>Making your file…'; clearTimeout(F.t);
  const end = () => { if (F.x === 'fail') { b.disabled = false; b.textContent = 'Make the file'; F.x = ''; failed("Couldn't make the file. Check your connection and try again."); } else share(); };
  if (F.x === 'wait') return;
  if (F.now) end(); else F.t = setTimeout(end, 1100);
};
OPEN.xncycle = () => { Object.assign(EX, { food: false, body: false, train: false }); OPEN.export(); const c = $('[data-act=exon][data-x=cycle]', sheet); if (c) ACT.exon('cycle', c); };
const t0 = { ...NS.times }, m0 = [...NS.meals];
RESET.push(() => { clearTimeout(F.t); F = { t: 0, x: '' }; Object.assign(NS.times, t0); NS.meals.splice(0, 9, ...m0); });

const file = (x) => () => { F.x = x; F.now = true; see('settings'); OPEN.export(); ACT.exgo(); F.now = false; };
export const MORE = [['More', 'Times and your data', [
  ['n-time', 'The time of a reminder', 'From Settings, Nutrition.', () => { see('settings'); OPEN.nset(); OPEN.xntime('r|Lunch'); }, [145]],
  ['n-meal', 'The time of a meal', '', () => { see('settings'); OPEN.nset(); OPEN.xntime('m|0|Breakfast'); }, [145]],
  ['n-saved', 'The new time is saved', '', () => { see('settings'); OPEN.nset(); OPEN.xntime('r|Lunch'); $$('.xn-c', sheet)[1].scrollTop = TALL * 2; ACT.xnsave(); }, [145]],
  ['n-long', 'A longer message', 'The box grows with her, up to five lines.', () => { see('chat'); const w = $('#chat .wbox'); w.value = 'Quick question about Saturday. Can I swap the long walk with the upper body day?'; w.dispatchEvent(new Event('input', { bubbles: true })); }, []],
  ['n-exwait', 'The file is being made', '', file('wait'), [151]],
  ['n-exfile', 'The file is ready', 'She saves it or sends it, whatever her phone offers.', file(''), [151]],
  ['n-exfail', 'The file could not be made', '', file('fail'), [151]],
  ['n-excycle', 'Export from the cycle page', 'The same window, with only the cycle log ticked.', () => { see('cycle'); OPEN.xncycle(); }, [151]],
]]];
