// The home page, drawn like the workplace of each job. d: projects with a (done), b (total), f (0..1)
import { t } from './i18n.js';
const E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const btn = (x, cls, inner) => `<button class="${cls}" data-go="${E(x.p.id)}">${inner}</button>`, nm = x => `<b class="nm">${E(x.p.name)}</b>`, ct = x => `<small>${x.a}/${x.b}</small>`;
const units = (x, n) => { const m = Math.min(x.b, n), k = x.b ? (x.a === x.b ? m : Math.min(m - (m ? 1 : 0), Math.round(x.f * m))) : 0; return [...Array(m)].map((_, i) => i < k) }; // how many units are full, never showing a false "done"
const cells = (x, n) => units(x, n).map(v => `<i class="${v ? 'on' : ''}"></i>`).join('');
const pc = x => Math.round(x.f * 100), VES = {
  tooth: 'M30 14C22 5 5 6 5 24c0 14 6 17 8 40 .5 5 7 5 8 0 1.500-10 3-18 9-18s7.500 8 9 18c1 5 7.500 5 8 0 2-23 8-26 8-40C55 6 38 5 30 14z',
  bottle: 'M20 3h20v11c0 5 11 9 11 18v30a5 5 0 0 1-5 5H14a5 5 0 0 1-5-5V32c0-9 11-13 11-18z',
  tank: 'M8 12a22 7 0 0 1 44 0v46a22 7 0 0 1-44 0z', tube: 'M19 4h22v44a11 19 0 0 1-22 0z',
  arch: 'M6 67V32C6 16 17 9 30 3c13 6 24 13 24 29v35z' };
const vessel = (x, k, i) => { const id = 'v' + i, h = 64 * x.f; return `<svg viewBox="0 0 60 70" aria-hidden="true"><clipPath id="${id}"><path d="${VES[k]}"/></clipPath><path class="v0" d="${VES[k]}"/><g clip-path="url(#${id})"><rect class="vf" x="0" y="${67 - h}" width="60" height="${h + 3}"/>${k === 'arch' ? '<path class="vl" d="M30 0v70M4 34h52M17 10v60M43 10v60"/>' : k === 'tooth' ? '' : '<path class="vl" d="M44 20h8M44 32h8M44 44h8M44 56h8"/>'}</g><path class="v1" d="${VES[k]}"/></svg>` };
const ecg = f => { let p = 'M0 20'; for (let k = 0; k < 6; k++) { const o = k * 50; p += `H${o + 14}l4-5 4 5h4l3 4 5-22 5 28 3-10h4l3-4 3 4` } p += 'H300'; return `<svg viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="${p}"/><path class="v" d="${p}" style="--f:${f}"/></svg>` };
const dial = f => { const a = Math.PI * (1 - f), x = 50 + 30 * Math.cos(a), y = 50 - 30 * Math.sin(a); return `<svg viewBox="0 0 100 58" aria-hidden="true"><path class="g0" d="M10 50A40 40 0 0 1 90 50" pathLength="100"/>${f ? `<path class="g1" d="M10 50A40 40 0 0 1 90 50" pathLength="100" stroke-dasharray="${f * 100} 200"/>` : ''}<path class="nd" d="M50 50L${x.toFixed(1)} ${y.toFixed(1)}"/><circle cx="50" cy="50" r="5"/></svg>` };
const tally = n => { const m = Math.min(n, 15); let o = ''; for (let k = 0; k < m; k++) { const g = Math.floor(k / 5), i = k % 5, x = g * 34 + i * 6 + 4; o += i < 4 ? `M${x} 4l1 18` : `M${g * 34} 19l24-11` } return `<svg viewBox="0 0 104 26" aria-hidden="true"><path d="${o || 'M0 0'}"/></svg>` };
const plant = v => v ? '<svg viewBox="0 0 24 26"><path d="M12 25V9M12 16c-6 0-8-3-8-7 5 0 8 2 8 7zM12 12c0-5 3-8 8-8 0 5-3 8-8 8z"/></svg>' : '<svg viewBox="0 0 24 26"><path d="M12 25v-4M8 25q4-5 8 0"/></svg>';
const staff = x => { const u = units(x, 14), H = [30, 26, 22, 26, 18, 22, 14, 18]; return `<svg viewBox="0 0 ${Math.max(6, u.length) * 26 + 20} 44" aria-hidden="true"><path class="ln" d="${[10, 16, 22, 28, 34].map(y => `M0 ${y}H9999`).join('')}"/>${u.map((v, k) => { const y = H[k % 8], X = 22 + k * 26; return `<g class="${v ? 'on' : ''}"><ellipse cx="${X}" cy="${y}" rx="5" ry="3.800" transform="rotate(-20 ${X} ${y})"/><path d="M${X + 4.6} ${y - 1}V${y - 19}"/></g>` }).join('')}</svg>` };
export const wired = o => o === 'circuit' || o === 'topo';
export function overview(o, x, D, [d, m]) {
  const P = m ? Math.floor(d / m * 100) : 0, tot = `<div class="tot"><b>${P}%</b><span>${t('xofy', { n: d, m })}</span></div>`, map = f => D.map(f).join('');
  if (o === 'rows') {
    if (x === 'code') return tot + `<div class="codeb">${map((p, k) => btn(p, 'cr', `<i class="ln">${String(k + 1).padStart(2, 0)}</i><span class="nm">${E(p.p.name)}</span><span class="br" aria-hidden="true">[${'█'.repeat(Math.round(p.f * 12))}${'·'.repeat(12 - Math.round(p.f * 12))}]</span>${ct(p)}`))}</div>`;
    if (x === 'ledger') return tot + `<div class="led"><div class="lh" aria-hidden="true"><span>${t('project')}</span><span>${t('done')}</span><span>${t('todo')}</span><span>%</span></div>${map(p => btn(p, 'lr', `<span class="nm">${E(p.p.name)}</span><span>${p.a}</span><span>${p.b - p.a}</span><span>${Math.floor(p.f * 100)}</span>`))}</div>`;
    if (x === 'staff') return tot + map(p => btn(p, 'sr1', `<span class="sh">${nm(p)}${ct(p)}</span>${staff(p)}`));
    if (x === 'ruler') return tot + map(p => btn(p, 'rl', `<span class="sh">${nm(p)}${ct(p)}</span><span class="ru"><i style="width:${p.f * 100}%"></i></span>`));
    return tot + map((p, k) => btn(p, 'wd', `<span class="bed ${p.b && p.a === p.b ? 'on' : ''}">${k + 1}</span>${nm(p)}<span class="dt">${cells(p, 12)}</span>${ct(p)}`));
  }
  if (o === 'vitals') return `<div class="mon">${tot}${map(p => btn(p, 'vt', `${nm(p)}${ecg(p.f)}<span class="big">${Math.floor(p.f * 100)}<small>%</small></span>`))}</div>`;
  if (o === 'fill') return tot + map((p, k) => btn(p, 'vs', vessel(p, x, k) + nm(p) + ct(p)));
  if (o === 'building') return tot + `<div class="site">${map(p => { const n = Math.max(3, Math.min(8, p.b)), u = units(p, 8); return btn(p, 'bl', `<span class="fls" style="--n:${n}">${[...Array(n)].map((_, i) => `<i class="${u[n - 1 - i] ? 'on' : ''}"></i>`).join('')}</span>${nm(p)}${ct(p)}`) })}</div>`;
  if (o === 'draw') return `<div class="sheet">${map((p, k) => btn(p, 'dw', `<small class="no">${String.fromCharCode(65 + k % 26)}${k > 25 ? Math.floor(k / 26) : ''}</small>${nm(p)}<span class="dim"><i style="width:${Math.max(2, p.f * 100)}%"></i></span>${ct(p)}`))}<div class="tb1"><b>${P}%</b><span>${t('xofy', { n: d, m })}</span></div></div>`;
  if (o === 'tiles') return tot + map((p, k) => btn(p, 'tl t-' + x, `<i class="dc ${p.b && p.a === p.b ? 'on' : ''}" style="--f:${p.f}"></i>${nm(p)}${ct(p)}`));
  if (o === 'gauges') return tot + map(p => btn(p, 'ga', dial(p.f) + nm(p) + ct(p)));
  if (o === 'board-chalk') return `<div class="chk">${tot}${map(p => btn(p, 'ck1', nm(p) + tally(p.a) + ct(p)))}</div>`;
  if (o === 'route') return tot + `<div class="rt">${map((p, k) => btn(p, 'sp1', `<i class="${p.b && p.a === p.b ? 'on' : ''}">${k + 1}</i>${nm(p)}<span class="rb"><u style="width:${p.f * 100}%"></u></span>${ct(p)}`))}</div>`;
  if (o === 'shelves') return tot + `<div class="rk">${map(p => btn(p, 'sf', `<span class="bx">${cells(p, 14)}</span><span class="sh">${nm(p)}${ct(p)}</span>`))}</div>`;
  if (o === 'field') return tot + `<div class="fd">${map(p => btn(p, 'fr', `<span class="sh">${nm(p)}${ct(p)}</span><span class="pl" aria-hidden="true">${units(p, 12).map(plant).join('')}</span>`))}</div>`;
  return '';
}
