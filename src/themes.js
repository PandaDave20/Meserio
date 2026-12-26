import { JOBS } from './jobs.js';
import { TICK } from './icon.js';
// n: cheia numelui, o: felul paginii principale, d: întunecat, culori: fundal, panou, adânc, text, text slab, linie, accent, pe accent, al doilea accent
const F = { tech: '"Saira Semi Condensed","Arial Narrow",sans-serif', barlow: 'Barlow,"Segoe UI",sans-serif', round: 'Nunito,"Segoe UI",sans-serif', serif: 'Lora,Georgia,serif', mono: '"IBM Plex Mono",Consolas,monospace', sys: '"Segoe UI",system-ui,sans-serif' };
const row = (n, o, d, c, h, b, r, x = {}) => ({ n, o, d, c: c.split(' '), h: F[h], b: F[b], r, ...x });
export const TH = {
  tech: row('th_tech', 'circuit', 1, '#15181a #1f2427 #0f1213 #eef0ee #a9b2b3 #343b3f #f0935a #23110a #8fd3c8', 'tech', 'barlow', 6),
  classic: row('th_classic', 'cards', 0, '#ffffff #f3f5f8 #e6ebf2 #1b2430 #556273 #cdd5df #1f5fbf #ffffff #a4501c', 'sys', 'sys', 6),
  vegan: row('th_vegan', 'rings', 0, '#f2f7e6 #ffffff #dcebbd #22331a #4f6442 #c3d5a4 #3f7d20 #ffffff #b5421f', 'round', 'round', 18),
  notebook: row('th_notebook', 'page', 0, '#fdfcf7 #ffffff #eef3fa #1d2a44 #5a6478 #b9cbe4 #c22f2f #ffffff #1d5fa8', 'serif', 'serif', 2),
  ocean: row('th_ocean', 'rings', 1, '#06303b #0c4250 #042530 #e9fbfa #a3cdd0 #1c5b69 #ffd166 #2b1f00 #7be0d3', 'round', 'round', 14),
  minimal: row('th_minimal', 'cards', 0, '#ffffff #ffffff #f4f4f4 #111111 #5c5c5c #d9d9d9 #111111 #ffffff #111111', 'sys', 'sys', 0),
  terminal: row('th_terminal', 'circuit', 1, '#060b06 #0c140c #030603 #b8f5b0 #7fb878 #1f3a1f #5cf25c #021002 #f2d95c', 'mono', 'mono', 0),
  blueprint: row('th_blueprint', 'circuit', 1, '#12408a #1a4d9e #0d3473 #ffffff #c3d6f5 #4d78ba #ffe45c #1e2a00 #9fe3ff', 'tech', 'barlow', 2, { bgi: 'linear-gradient(#ffffff12 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#ffffff12 1px,transparent 1px) 0 0/24px 24px' }),
  candy: row('th_candy', 'rings', 0, '#ffe3ef #ffffff #ffc9df #43112b #7a3f5b #f5a9c8 #d6156c #ffffff #6a3fd1', 'round', 'round', 22),
  elegant: row('th_elegant', 'cards', 1, '#2a0d18 #3a1523 #1f0811 #f8ecdf #d0b3a8 #5a2a3a #e3b866 #2a1405 #f0a7a0', 'serif', 'barlow', 4),
  sunset: row('th_sunset', 'rings', 1, '#3b1c4a #4c2760 #2c1238 #fff0e6 #dcb9d6 #6b4080 #ff9a5c #331000 #ffd27a', 'round', 'barlow', 14),
  contrast: row('th_contrast', 'cards', 1, '#000000 #000000 #000000 #ffffff #ffffff #ffffff #ffff00 #000000 #00ffff', 'sys', 'sys', 4)
};
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b };
for (const j of JOBS) TH['j_' + j.k] = { n: '', job: j.k, x: j.x, o: j.o, d: lum(j.c[0]) < .2 ? 1 : 0, c: j.c, h: F[j.h], b: F[j.b], r: j.r, i: j.i };
export const LOOKS = Object.keys(TH).filter(k => !k.startsWith('j_'));
export const glyph = k => TH[k]?.i || TICK;
const N = ['bg', 'pan', 'sea', 'ink', 'soft', 'line', 'hot', 'on', 'ok'];
export const vars = k => { const t = TH[k] || TH.tech; return N.map((n, i) => `--${n}:${t.c[i]}`).join(';') + `;--hd:${t.h};--bd:${t.b};--r:${t.r}px;--bgi:${t.bgi || 'none'};color-scheme:${t.d ? 'dark' : 'light'}` };
export const shape = k => { const r = (TH[k] || TH.tech).r; return r <= 4 ? 'square' : r < 12 ? 'soft' : 'round' };
export const apply = k => { const r = (TH[k] || TH.tech).r, f = shape(k); document.documentElement.style.cssText = vars(k) + (f === 'square' ? `;--s1:${r}px;--s2:${r}px` : f === 'soft' ? ';--s1:8px;--s2:10px' : ';--s1:21px;--s2:22px'); document.documentElement.dataset.o = (TH[k] || TH.tech).o; document.querySelector('meta[name=theme-color]')?.setAttribute('content', (TH[k] || TH.tech).c[2]) };
