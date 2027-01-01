// Saves every answer by itself: first on this phone or computer, then online. Used by the three pages and by answers.html.
const q = new URLSearchParams(location.search), BOARD = q.get('b') === 'check' ? 'ms-busy-fit-check' : 'ms-busy-fit', URL_ = '/api/review/' + BOARD, P = BOARD + ':', KEY = P + 'key';
const mem = (f) => { try { return f(); } catch { return null; } };   // private windows may refuse storage
export const key = q.get('k') || mem(() => localStorage.getItem(KEY)) || ''; if (q.get('k')) mem(() => localStorage.setItem(KEY, key));
export const withKey = (href) => { const u = new URL(href, location.href); if (q.get('k')) u.searchParams.set('k', key); if (q.get('b')) u.searchParams.set('b', q.get('b')); return u.pathname + u.search + u.hash; };
const touched = {}; let count = 0;   // an answer given while the list is being fetched is newer than that list
export const all = {}; const left = {}, seen = new Set(); let busy = false, timer = 0, wait = 3000, state = key ? 'load' : 'nokey';
export const status = () => state; export const on = (f) => seen.add(f); const tell = (ids) => seen.forEach((f) => f(ids));
const set_ = (s) => { if (s !== state) { state = s; tell(null); } };
const keep = (id) => mem(() => left[id] ? localStorage.setItem(P + 'x:' + id, JSON.stringify(left[id])) : localStorage.removeItem(P + 'x:' + id));
const put = (id, a) => { all[id] = { v: 0, c: '', t: 0, ...all[id], ...a }; };
mem(() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(P + 'x:')) { const id = k.slice(P.length + 2); left[id] = JSON.parse(localStorage.getItem(k)); put(id, left[id]); } } });
const ask = async (o = {}) => { const r = await fetch(URL_, { cache: 'no-store', ...o, headers: { 'X-Review-Key': key, ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); if (r.status === 401) { state = 'nokey'; tell(null); throw new Error('key'); } if (!r.ok) throw new Error(r.status); return r.json(); };
export async function load() { if (!key) return; const began = count; try { const { items } = await ask(); const ids = []; for (const id in items) { if (touched[id] > began) continue; const a = { ...items[id], ...left[id] }, b = all[id]; if (!b || b.v !== a.v || b.c !== a.c || b.t !== a.t) { all[id] = a; ids.push(id); } } wait = 3000; if (Object.keys(left).length) send(); else set_('saved'); tell(ids); } catch { if (state !== 'nokey') { set_('wait'); again(); } } }
const again = () => { clearTimeout(timer); timer = setTimeout(() => (Object.keys(left).length ? send() : load()), wait); wait = Math.min(wait * 2, 30000); };
export function set(id, a) { if (!key || state === 'nokey') return false; put(id, a); touched[id] = ++count; left[id] = { ...left[id], ...a }; keep(id); set_('saving'); tell([id]); clearTimeout(timer); timer = setTimeout(send, 'c' in a ? 700 : 0); return true; }
async function send(leaving) {
  const ids = Object.keys(left).slice(0, 100); if (!ids.length || (busy && !leaving) || !key) return; busy = true; clearTimeout(timer); const out = Object.fromEntries(ids.map((id) => [id, { ...left[id] }]));
  try { const { items } = await ask({ method: 'POST', keepalive: !!leaving, body: JSON.stringify({ items: ids.map((id) => ({ id, ...out[id] })) }) }); busy = false; wait = 3000;
    for (const id of ids) { const n = left[id]; if (!n) continue; for (const f in out[id]) if (n[f] === out[id][f]) delete n[f]; if (!Object.keys(n).length) delete left[id]; keep(id); touched[id] = ++count; if (items[id]) all[id] = { ...items[id], ...left[id] }; }
    if (Object.keys(left).length) { set_('saving'); send(); } else set_('saved'); tell(ids);
  } catch { busy = false; if (state !== 'nokey') { set_('wait'); again(); } }
}
addEventListener('online', () => { wait = 3000; if (Object.keys(left).length) send(); else load(); });
addEventListener('pagehide', () => send(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) send(true); else load(); });
load();
