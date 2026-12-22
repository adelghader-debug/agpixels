// The same parts, laid out for a computer: every page in the side menu, balance and bars across the top.
import { coll, goals, more, recent, S, t } from './app.js';
import { icon } from './core.js';

const li = (ic, name, to, on, extra = '') => `<button class="nv ${on ? 'on' : ''}" data-act="${to || 'soon'}" ${on ? 'aria-current="page"' : ''}>${icon(ic)}<span>${name}</span>${extra}</button>`;

export function deskSide() {
  const n = t().nav, g = t().groups, h = S.screen === 'home', c = S.screen === 'cards';
  return `<div class="lgo"><svg viewBox="0 0 32 34" aria-hidden="true"><use href="#mark"/></svg><span><b>WAFER</b><em>وافر</em></span></div>
  <div class="nvs"><h4>${g.dash}</h4>${li('layout-dashboard', n.dash, 'home', h)}${li('arrow-left-right', n.tx)}
  <h4>${g.sav}</h4>${li('zap', n.set)}${li('target', n.goals)}${li('wallet', n.sav)}${li('circle-arrow-up', n.withdraw)}${li('credit-card', n.cards, 'cards', c)}${li('trophy', n.ach)}${li('gift', n.ref)}
  <h4>${g.bank}</h4>${li('building-2', n.bank)}
  <h4>${g.help}</h4>${li('circle-user-round', n.me)}${li('file-text', n.st)}${li('receipt-text', n.inv)}${li('bell', n.bell, '', false, '<i class="dot2">2</i>')}${li('headphones', n.contact)}</div>
  <button class="usr" data-act="usr" aria-expanded="false"><span class="av">${t().name[0]}</span><span class="nm">${t().name}<small>sara@example.com</small></span>${icon('chevron-down', 'chev')}</button>`;
}

export const deskHome = () => `<div class="grid"><div class="ca"><div class="panel">${coll()}</div>${goals()}</div><div class="cb">${recent()}${more()}</div></div>`;

export const deskMenu = () => {
  const n = t().nav;
  return `<div class="um" role="menu"><div class="row"><b>${n.look}</b><span class="sw"><button data-set="dark" class="${S.theme === 'dark' ? 'on' : ''}" aria-label="${n.dark}">${icon('moon')}</button><button data-set="light" class="${S.theme === 'light' ? 'on' : ''}" aria-label="${n.light}">${icon('sun')}</button></span></div>
  <div class="row"><b>${n.lang}</b><span class="sw"><button data-set="ar" class="${S.lang === 'ar' ? 'on' : ''}" lang="ar">العربية</button><button data-set="en" class="${S.lang === 'en' ? 'on' : ''}" lang="en">English</button></span></div>
  <button class="nv" data-act="out" style="color:var(--red)">${icon('log-out', 'flip')}<span>${n.out}</span></button></div>`;
};
