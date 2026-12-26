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
// ---------- personalizare peste un stil: ac culoare, bk fundal, tx textură, ft font
const hx = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') }, rat = (a, b) => { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05) }, HEX = /^#[0-9a-f]{6}$/i;
const fit = (c, bgs, dark) => { for (let i = 0; i < 40 && bgs.some(b => rat(c, b) < 4.6); i++) c = mix(c, dark ? '#ffffff' : '#000000', .06); return c };
export const onCol = c => rat('#ffffff', c) >= 4.5 || rat('#ffffff', c) > rat('#111111', c) ? '#ffffff' : '#111111';
export const ACC = ['#f0935a', '#e5484d', '#d6409f', '#8e4ec6', '#2f6fed', '#12a594', '#3f9b3f', '#ffc53d'], BKS = ['#ffffff', '#fbf5e6', '#eaf4fd', '#e8f6ec', '#fdeaf0', '#efeaf9', '#ececec', '#23272b', '#0e1b2e', '#10291c', '#2a1426', '#000000'], ICOL = ['#f0935a', '#e5484d', '#d6409f', '#8e4ec6', '#2f6fed', '#12a594', '#ffc53d', '#111111'];
export const FTS = { barlow: ['Barlow', F.barlow], nunito: ['Nunito', F.round], atk: ['Atkinson Hyperlegible', '"Atkinson Hyperlegible",sans-serif'], fredoka: ['Fredoka', 'Fredoka,sans-serif'], comfortaa: ['Comfortaa', 'Comfortaa,sans-serif'], oswald: ['Oswald', F.barlow, 'Oswald,sans-serif'], lora: ['Lora', F.serif], playfair: ['Playfair Display', F.serif, '"Playfair Display",serif'], slab: ['Roboto Slab', '"Roboto Slab",serif'], caveat: ['Caveat', F.round, 'Caveat,cursive'], mono: ['IBM Plex Mono', F.mono], courier: ['Courier Prime', '"Courier Prime",monospace'], sys: ['System', F.sys] };
const noise = (f, oc, a, w, s) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${oc}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 ${w} 0 0 0 0 ${w} 0 0 0 0 ${w} ${a} 0 0 0 ${-a * .42}"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`)}") 0 0/${s}px ${s}px`;
export const TXS = { no: () => 'none', dots: w => `radial-gradient(#${w}2b 1.400px,transparent 1.900px) 0 0/20px 20px`, grid: w => `linear-gradient(#${w}1a 1px,transparent 1px) 0 0/24px 24px,linear-gradient(90deg,#${w}1a 1px,transparent 1px) 0 0/24px 24px`, lines: w => `linear-gradient(transparent 31px,#${w}24 31px) 0 0/100% 32px`, diag: w => `repeating-linear-gradient(45deg,#${w}12 0 2px,transparent 2px 11px)`, carbon: w => `linear-gradient(45deg,#${w}17 25%,transparent 25% 75%,#${w}17 75%) 0 0/8px 8px,linear-gradient(45deg,#${w}17 25%,transparent 25% 75%,#${w}17 75%) 4px 4px/8px 8px`, linen: w => `repeating-linear-gradient(0deg,#${w}14 0 1px,transparent 1px 4px),repeating-linear-gradient(90deg,#${w}14 0 1px,transparent 1px 4px)`, paper: (w, d) => noise('.8', 3, d ? .42 : .34, d ? 1 : 0, 200), wood: (w, d) => noise('.012 .24', 4, d ? .34 : .3, d ? 1 : .22, 420), stone: (w, d) => noise('.035', 5, d ? .2 : .24, d ? 1 : 0, 380), metal: (w, d) => noise('.004 .9', 2, d ? .34 : .3, d ? 1 : 0, 320) };
export const real = (k, o) => { const b = TH[k] || TH.tech; if (!o || !(o.ac || o.bk || o.tx || o.ft)) return b; const r = { ...b, c: [...b.c] }, bk = HEX.test(o.bk) ? o.bk.toLowerCase() : '', ac = HEX.test(o.ac) ? o.ac.toLowerCase() : '';
  if (bk) { const d = lum(bk) < .19, ink = mix(d ? '#f7f8f8' : '#14181c', bk, .05), pan = d ? mix(bk, '#ffffff', .085) : lum(bk) > .97 ? '#f4f5f7' : mix(bk, '#ffffff', .62), sea = d ? lum(bk) < .002 ? '#0d0d0d' : mix(bk, '#000000', .32) : mix(bk, ink, .075); r.d = d ? 1 : 0; r.c = [bk, pan, sea, fit(ink, [bk, pan, sea], d), fit(mix(ink, bk, .34), [bk, pan, sea], d), mix(bk, ink, .22), b.c[6], b.c[7], b.c[8]]; r.c[8] = fit(r.c[8], [bk, pan, sea], d); r.bgi = null }
  if (ac || bk) { r.c[6] = fit(ac || r.c[6], r.c.slice(0, 3), r.d); r.c[7] = onCol(r.c[6]) }
  if (TXS[o.tx]) r.bgi = TXS[o.tx](r.d ? 'ffffff' : '000000', r.d); if (FTS[o.ft]) { r.b = FTS[o.ft][1]; r.h = FTS[o.ft][2] || r.b } return r };
export const vars = (k, ov) => { const t = real(k, ov); return N.map((n, i) => `--${n}:${t.c[i]}`).join(';') + `;--hd:${t.h};--bd:${t.b};--r:${t.r}px;--bgi:${t.bgi || 'none'};color-scheme:${t.d ? 'dark' : 'light'}` };
export const shape = k => { const r = (TH[k] || TH.tech).r; return r <= 4 ? 'square' : r < 12 ? 'soft' : 'round' };
export const apply = (k, ov) => { const r = (TH[k] || TH.tech).r, f = shape(k); document.documentElement.style.cssText = vars(k, ov) + (f === 'square' ? `;--s1:${r}px;--s2:${r}px` : f === 'soft' ? ';--s1:8px;--s2:10px' : ';--s1:21px;--s2:22px'); document.documentElement.dataset.o = (TH[k] || TH.tech).o; document.querySelector('meta[name=theme-color]')?.setAttribute('content', real(k, ov).c[2]) };

export const hsl = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }; return '#' + f(0) + f(8) + f(4) };
export const toHsl = c => { const [r, g, b] = hx(c).map(x => x / 255), a = Math.max(r, g, b), z = Math.min(r, g, b), l = (a + z) / 2, d = a - z; return [d ? Math.round(60 * (a === r ? ((g - b) / d + 6) % 6 : a === g ? (b - r) / d + 2 : (r - g) / d + 4)) : 0, d ? Math.round(100 * d / (1 - Math.abs(2 * l - 1))) : 0, Math.round(l * 100)] };
