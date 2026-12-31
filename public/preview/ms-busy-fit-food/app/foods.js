// The food database of the sample: per 100 g, with the ways people really serve each food. Numbers are typical values, not a source.
const F = (id, name, per, srv, o = {}) => ({ id, name, per, srv: srv.map(([label, g]) => ({ label, g })), ok: true, d: 0, ...o });
// per: kcal, protein, carbs, fat, fibre. d: which serving comes first. oil: a home dish, so extra oil or ghee can be added
export const FOODS = [
  F('roti', 'Roti', [280, 9, 52, 4, 7], [['small', 30], ['medium', 40], ['large', 55]], { d: 1, as: 'chapati chapatti phulka fulka roti' }),
  F('paratha', 'Aloo paratha', [265, 5.5, 37, 11, 3.5], [['piece', 110]], { as: 'paratha parantha' }),
  F('idli', 'Idli', [135, 4.5, 27, 0.6, 1.2], [['piece', 40]], { as: 'idly' }),
  F('moong', 'Moong dal', [86, 5.5, 12, 1.8, 4], [['katori', 150], ['ladle', 60]], { oil: true, as: 'daal dal mung' }),
  F('tadka', 'Dal tadka', [101, 5.5, 13, 3, 4], [['katori', 150], ['ladle', 60]], { oil: true, as: 'daal dal yellow' }),
  F('makhani', 'Dal makhani', [130, 5, 13, 6.5, 4], [['katori', 150], ['Restaurant portion', 300]], { oil: true, as: 'daal dal black' }),
  F('chana', 'Chana masala', [132, 6, 17, 4.5, 5.5], [['katori', 150], ['Restaurant portion', 300]], { oil: true, as: 'chole chickpea' }),
  F('rajma', 'Rajma', [125, 6.5, 17, 3.5, 6], [['katori', 150]], { oil: true, as: 'kidney beans' }),
  F('bhindi', 'Bhindi sabzi', [96, 2, 8, 6.2, 3.5], [['katori', 120]], { oil: true, as: 'okra' }),
  F('gobi', 'Aloo gobi', [100, 2.3, 12, 5, 2.5], [['katori', 130]], { oil: true, as: 'cauliflower potato' }),
  F('veg', 'Mixed vegetable sabzi', [85, 2.5, 10, 4, 3.2], [['katori', 130], ['cup', 160]], { oil: true, as: 'vegetables stir fry' }),
  F('palak', 'Palak paneer', [150, 8, 6, 10.5, 2], [['katori', 150], ['Restaurant portion', 300]], { oil: true, as: 'panir saag spinach' }),
  F('tikka', 'Paneer tikka', [232, 15, 6, 16.5, 1], [['piece', 30]], { as: 'panir' }),
  F('butter', 'Butter chicken', [155, 12, 5.5, 9.5, 1], [['katori', 150], ['Restaurant portion', 350]], { oil: true, as: 'murgh makhani' }),
  F('curry', 'Chicken curry', [135, 14, 4, 7, 1], [['katori', 150], ['ladle', 70]], { oil: true, as: 'murgh' }),
  F('breast', 'Chicken breast, grilled', [165, 31, 0, 3.6, 0], [['piece', 120], ['100 g', 100]], {}),
  F('rice', 'Basmati rice, cooked', [130, 2.7, 28, 0.4, 0.5], [['katori', 130], ['cup', 160]], { as: 'chawal' }),
  F('jeera', 'Jeera rice', [155, 3, 27, 4, 0.7], [['katori', 130]], { as: 'chawal cumin' }),
  F('raita', 'Raita', [55, 2.8, 5, 2.5, 0.4], [['katori', 120]], { as: 'dahi yogurt' }),
  F('chai', 'Masala chai, milk and sugar', [45, 1.3, 6.5, 1.5, 0], [['cup', 200]], { as: 'tea' }),
  F('yogurt', 'Greek yogurt, plain', [59, 10, 3.6, 0.4, 0], [['katori', 150], ['tbsp', 18]], { as: 'dahi curd' }),
  F('egg', 'Boiled egg', [143, 12.6, 0.7, 9.5, 0], [['egg', 50]], {}),
  F('banana', 'Banana', [89, 1.1, 22.8, 0.3, 2.6], [['medium', 118]], { ok: false }),
  F('almonds', 'Almonds', [579, 21, 22, 50, 12.5], [['handful', 20], ['tbsp', 9]], { ok: false }),
  F('samosa', 'Samosa', [290, 5, 32, 16, 3], [['piece', 80]], {}),
  F('gulab', 'Gulab jamun', [320, 5, 50, 11, 0.5], [['piece', 50]], {}),
  F('bar', 'Peanut protein bar', [378, 33.3, 35, 11.7, 8], [['bar', 60]], { ok: false, brand: 'North Peak' }),
  F('oat', 'Oat drink, unsweetened', [40, 1, 6, 1.5, 0.8], [['cup', 240]], { ok: false, brand: 'Field & Mill' }),
];
export const food = (id) => FOODS.find((f) => f.id === id);
export const OIL = { none: [0, 0], tsp: [45, 5], tbsp: [126, 14] };
// what a number of servings comes to, rounded the way the app shows it
export function worth(f, s, n, oil = 'none') { const g = f.srv[s] ? f.srv[s].g * n : n, [k, p, c, x, b] = f.per.map((v) => v * g / 100), [ok, of] = OIL[oil]; return { kcal: Math.round(k + ok), p: Math.round(p), c: Math.round(c), f: Math.round(x + of), fib: +b.toFixed(1), g: Math.round(g) }; }
const half = (n) => (n % 1 ? n.toFixed(1) : `${n}`);
export function said(f, s, n, oil = 'none') {
  const v = f.srv[s]; let t; if (!v) t = `${Math.round(n)} g`; else if (['small', 'medium', 'large'].includes(v.label)) t = `${half(n)} ${v.label}`; else if (v.label === 'Restaurant portion') t = n === 1 ? 'Restaurant portion' : `${half(n)} restaurant portions`; else if (v.label === '100 g') t = `${Math.round(100 * n)} g`; else t = `${half(n)} ${v.label}${n > 1 && !/tbsp|katori/.test(v.label) ? 's' : ''}`;
  return oil === 'none' ? t : `${t}, extra ${oil === 'tsp' ? '1 tsp' : '1 tbsp'} oil or ghee`;
}
// Forgiving about spelling: chapati, chapatti and phulka find roti, panir finds paneer. The whole word comes first, so "dal" does not bury plain dal
export function find(q, kind = 'All') {
  q = q.trim().toLowerCase().replace(/^daa?l$/, 'dal').replace('panir', 'paneer'); if (q.length < 2) return [];
  return FOODS.filter((f) => (kind === 'Brands' ? f.brand : !(kind === 'All' && f.brand) || q.length > 3)).map((f) => { const n = f.name.toLowerCase(), a = `${f.as || ''} ${(f.brand || '').toLowerCase()}`; const s = n === q ? 0 : n.startsWith(q) ? 1 : new RegExp(`\\b${q}\\b`).test(n) ? 2 : a.split(' ').includes(q) ? 3 : n.includes(q) || a.includes(q) ? 4 : 9; return { f, s: s + (f.ok ? 0 : 0.5) }; }).filter((x) => x.s < 9).sort((x, y) => x.s - y.s).map((x) => x.f);
}
