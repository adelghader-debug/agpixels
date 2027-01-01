// Small helpers to open a screen at the right place. The screen lists use them.
import { $, $$ } from './stage.js';
import { S, go, changed } from './core.js';
export const at = (id, y) => { const e = typeof y === 'string' ? $(y, $(`#${id}`)) : null, v = $(`#${id}`); v.scrollTop = e ? e.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - 96 : y || 0; };
export const see = (id, y) => { S.trail = ['today']; go(id, { still: true }); changed(); if (y) at(id, y); };
export const tab = (id, y) => { go(id, { still: true }); changed(); if (y) at(id, y); };
export const sheetTo = (y) => { const b = $('.modal .body'); b.scrollTop = typeof y === 'number' ? y : $(y, b).offsetTop - 60; };
export const tap = (s, n = 0) => $$(`.modal ${s}`)[n]?.click();
