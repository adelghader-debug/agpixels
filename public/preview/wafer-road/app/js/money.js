// The boxes about money: add some by card, collect what the purchases have added up to, look into the wallet, send something to the bank.
// Nothing is really paid here. So that every answer can be seen, the card ending 4417 has too little on it and the one ending 8826 has expired (cards.js).
import { S, t, dock, go, visit, toast, wallet, recount } from './app.js';
import { GOALS, DONE, WALLET, COLLECT, saved, inGoals, reserved } from './copy.js';
import { $, $$, icon, money, anim, reduced } from './core.js';
import { amounts, name, spend } from './goals.js';
import { gained } from './land.js';

const l = () => t().pay, round = (v) => Math.round(v * 100) / 100, wait = (ms) => new Promise((ok) => setTimeout(ok, reduced() ? 260 : ms));
const usable = () => wallet.order.map((i) => wallet.get(i)).filter((c) => !c.old), first = (not) => { const U = usable().filter((c) => c.id !== not); return (U.find((c) => c.id === wallet.def && !c.dry) || U.find((c) => !c.dry) || U[0])?.id; };          // the card to begin with: the usual one, if it can be used. The one with too little on it has to be chosen
const face = (c) => `<span class="pan" dir="ltr"><i></i>${c.l4}</span>`, line = (words, v, c = '') => `<div class="rw ln ${c}"><b>${words}</b><span>${v}</span></div>`, rows = (...R) => `<div class="rows">${R.join('')}</div>`;
const sums = (A, now) => `<div class="m-amt n${A.length}">${A.map((v) => `<button data-v="${v}" aria-pressed="${v === now}">${money(v, 0)}</button>`).join('')}</div>`;
export const tiles = (L, now) => `<div class="m-cards n${L.length}">${L.map((c) => `<button class="m-c ${c.look}${c.old ? ' old' : ''}" data-c="${c.id}" aria-pressed="${c.id === now}" aria-label="mada ${c.l4}${c.old ? ', ' + t().cards.old : ''}" ${c.old ? 'disabled' : ''}>${face(c)}${c.old ? `<small>${t().cards.old}</small>` : ''}</button>`).join('')}</div>`;
const cards = (now) => `<p class="lb">${l().with}</p>${tiles(wallet.order.map((i) => wallet.get(i)), now)}`;
const press = (box, q, b) => $$(q, box).forEach((x) => x.setAttribute('aria-pressed', x === b)), wide = (words) => `<button class="btn btn-p wide" data-m="go">${words}</button>`, two = ([a, x], [b, y]) => `<div class="ask"><button class="btn btn-q" data-m="${a}">${x}</button><button class="btn btn-p" data-m="${b}">${y}</button></div>`;
// while it is being paid: the button keeps its size and shows three dots, nothing else can be tapped
async function paying(b, box) { b.style.width = b.offsetWidth + 'px'; b.innerHTML = '<span class="t-w"><i></i><i></i><i></i></span>'; b.setAttribute('aria-busy', 'true'); box.classList.add('busy'); await wait(1150); }
const sign = (ic, c) => `<span class="m-s ${c}">${icon(ic)}</span>`, rise = () => { const x = $('.box.own:not(.gone) .m-s', dock.glass); if (x) anim(x, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 120, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }); };
function answer(ic, c, h, p, more, on, gone) { dock.pop(`${sign(ic, c)}<h3 class="c">${h}</h3><p class="txt c">${p}</p>${more}`, { on, gone }); rise(); }
const toCards = () => { dock.close(); visit('cards'); }, noCard = () => answer('credit-card', 'hm', t().add, l().none, wide(`${icon('plus')}${t().addCard}`), toCards);
// the bank said no to this card: nothing was charged, and there are two ways on
const refused = (h, p, again, other) => answer('credit-card', 'hm', h, p, two(['again', l().again], ['other', t().change]), (b) => (b.dataset.m === 'again' ? again() : other()));

// ── add money by card: it goes to the wallet. then: what happens afterwards, when a goal has asked for it ──
export function addMoney(then, v = 100, card = first()) {
  if (!card) return noCard(); let A = v, C = card, off = false, busy = false; const words = () => l().go(money(A, 0));
  dock.pop(`<h3>${t().add}</h3><p class="lb">${l().which}</p>${sums([100, 200, 500], A)}${cards(C)}${wide(words())}`, { gone: () => { off = true; }, on: async (b, box) => {
    if (busy) return; if (b.dataset.v) { A = +b.dataset.v; press(box, '[data-v]', b); $('[data-m=go]', box).innerHTML = words(); return; } if (b.dataset.c) { C = +b.dataset.c; press(box, '[data-c]', b); return; }
    busy = true; await paying(b, box); if (off) return; COLLECT.top = !!wallet.get(C).dry; if (COLLECT.top) return refused(l().no, l().noP, () => addMoney(then, A, C), () => (first(C) ? addMoney(then, A, first(C)) : toCards()));
    WALLET.now = round(WALLET.now + A); recount(); if (then) { await dock.close(); toast(l().ok); return then(A); }
    answer('check', '', l().ok, l().okP, rows(line(l().now, money(WALLET.now, 0))) + (GOALS.some((g) => !g.hold) ? two(['done', l().done], ['use', l().use]) : wide(l().done)), (x) => { dock.close(); if (x.dataset.m !== 'use') return; if (S.screen === 'goals') spend(); else visit('goals', { money: true }); });
  } });
}

// ── collect now: the purchases' part, filled up to the smallest amount that can be collected ──
const LEAST = 100;
// every goal gets its share, never more than it still needs; the rest stays in the wallet. Whoever has it all now is complete.
function shareOut(sum) {
  let rest = sum; const done = [];                                                    // joy: nobody has seen it yet, so it is celebrated on the road
  for (const g of [...GOALS]) { if (g.hold || !g.auto) continue; const v = round(Math.min(g.of - g.now, (sum * g.auto) / 100)); if (!(v > 0)) continue; g.now = round(g.now + v); g.plus = v; rest = round(rest - v); if (g.now >= g.of) { GOALS.splice(GOALS.indexOf(g), 1); DONE.unshift(Object.assign(g, { on: 'today', kept: true, gave: g.auto, auto: 0, joy: true })); done.push(g); } }
  WALLET.now = round(WALLET.now + rest); return [round(sum - rest), rest, done];
}
export function collect(card = first()) {
  if (!card) return noCard(); if (COLLECT.now < 0.01) return; const add = round(Math.max(0, LEAST - COLLECT.now)), all = round(COLLECT.now + add); let C = card, off = false, busy = false;
  dock.pop(`<h3>${t().collect}</h3>${rows(line(l().from, money(COLLECT.now)), add ? line(l().you, money(add)) : '', line(l().all, money(all), 'all'))}${cards(C)}${wide(l().take(money(all, 0)))}`, { gone: () => { off = true; }, on: async (b, box) => {
    if (busy) return; if (b.dataset.c) { C = +b.dataset.c; press(box, '[data-c]', b); return; }
    busy = true; await paying(b, box); if (off) return; if (wallet.get(C).dry) { COLLECT.bad = wallet.get(C).l4; recount(); return refused(l().bad, l().badP, () => collect(C), () => (first(C) ? collect(first(C)) : toCards())); }
    const [went, stays, done] = shareOut(all); COLLECT.now = 0; COLLECT.bad = ''; recount(true); let to = null;
    answer('check', '', l().got, went ? l().gotP(money(went, 0), stays >= 0.5 ? money(stays, 0) : '') : l().gotW(money(stays, 0)), done.length ? `${done.map((g) => `<p class="txt c">${l().full(name(g))}</p>`).join('')}${two(['done', l().done], ['see', l().see])}` : wide(l().done), (x) => { if (x.dataset.m === 'see') to = done[0]; dock.close(); }, () => { if (to) return visit('goals', { at: to }); go(); gained(); });
  } });
}

// ── money on its way to the bank: which of the four steps it has reached ──
export const track = (out) => { const w = t().way, n = out + 1; return `<div class="g-sh g-bk"><span class="ic">${icon('landmark')}</span><div><b>${w.steps[n - 1]}<small><bdi dir="ltr">${n}/4</bdi></small></b><span class="g-four" aria-hidden="true">${[1, 2, 3, 4].map((k) => `<i class="${k < n ? 'ok' : k === n ? 'now' : ''}"></i>`).join('')}</span></div>${out === 1 ? `<button class="link" data-w="undo" data-m="undo">${w.stop}</button>` : ''}</div>`; };
// a request to the bank. from: what it is taken from, send: it has been sent. A completed goal goes as a whole, from the wallet one can choose how much
export function toBank(most, from, send, choose) {
  let A = most, off = false, busy = false; const L = choose ? amounts(most, true) : [], way = t().way;
  dock.pop(`<h3>${l().bank}</h3>${L.length > 1 ? sums(L, A) : ''}${rows(line(l().src, from), line(l().amount, money(A, 0), 'sum'), line(l().to, face({ l4: '7715' })))}<p class="txt">${l().note}</p>${wide(l().send)}`, { gone: () => { off = true; }, on: async (b, box) => {
    if (busy) return; if (b.dataset.v) { A = +b.dataset.v; press(box, '[data-v]', b); $('.sum>span', box).innerHTML = money(A, 0); return; }
    busy = true; await paying(b, box); if (off) return; send(A); dock.pop(`<h3>${l().sent}</h3><ol class="m-steps">${way.steps.map((x, i) => `<li class="${i ? (i === 1 ? 'now' : '') : 'ok'}"><i>${i ? i + 1 : icon('check')}</i><b>${x}</b>${i === 1 ? `<small>${l().run}</small>` : ''}</li>`).join('')}</ol>${wide(l().done)}`, { on: () => dock.close() });
  } });
}

// ── the wallet: what is free, what belongs to goals, what is on its way. fresh: opened anew, so a request has moved on one step ──
export function walletBox(fresh) {
  if (fresh && WALLET.held && ++WALLET.step === 3) { const v = WALLET.held; WALLET.held = WALLET.step = 0; answer('check', '', t().way.paidT, l().out(money(v, 0)), wide(l().done), () => dock.close()); return recount(); }
  const held = reserved(), row = (ic, words, v) => `<div class="rw">${icon(ic)}<b>${words}</b><span>${money(v)}</span></div>`;
  dock.pop(`<h3>${l().purse}</h3>${rows(row('wallet', l().free, WALLET.now), row('target', l().goals, inGoals()), held ? row('landmark', l().held, held) : '', line(t().total, money(saved()), 'all'))}${WALLET.held ? track(WALLET.step) : ''}<div class="ask"><button class="btn btn-q" data-m="bank" ${WALLET.now >= 1 && !WALLET.held ? '' : 'disabled'}>${icon('landmark')}${t().way.bank}</button><button class="btn btn-p" data-m="add">${icon('plus')}${t().add}</button></div>`, { on: async (b) => {
    const k = b.dataset.m, w = t().way; if (k === 'add') return addMoney(); if (k === 'bank') return toBank(Math.floor(WALLET.now), l().purse, (v) => { WALLET.now = round(WALLET.now - v); WALLET.held = v; WALLET.step = 0; recount(); }, true);
    if (await dock.ask({ h: w.undoH, p: w.undoP, ok: w.undoYes, no: w.undoNo, ic: '', c: 'btn-p' })) { WALLET.now = round(WALLET.now + WALLET.held); WALLET.held = WALLET.step = 0; recount(); } walletBox();
  } });
}
