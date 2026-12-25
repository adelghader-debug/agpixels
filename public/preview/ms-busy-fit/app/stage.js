// Small helpers every file uses.
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const wait = (ms) => new Promise((ok) => setTimeout(ok, calm.matches ? Math.min(ms, 40) : ms));
