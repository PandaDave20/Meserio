// Mișcare: deschiderea aplicației, trecerea între pagini, glisarea cu degetul, meniul și listele de ales
import { t } from './i18n.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)'), touchy = matchMedia('(pointer:coarse)').matches;
const EZ = 'cubic-bezier(.2,.85,.25,1)', E = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const wait = ms => new Promise(y => setTimeout(y, ms));

// ---------- deschiderea: semnul meseriei se desenează, apoi cortina pleacă după forma stilului
let sp = null; export async function splash(path, name, shape, quick) {
  if (calm.matches || sp) return; const e = sp = document.createElement('div'); e.id = 'spl'; e.dataset.f = shape; e.setAttribute('aria-hidden', 'true');
  const inner = `<div class="si"><svg viewBox="0 0 24 24"><path pathLength="1" d="${path}"/></svg><b>${E(name)}</b></div>`; e.innerHTML = shape === 'square' ? `<div class="h">${inner}</div><div class="h">${inner}</div>` : inner; if (quick) e.classList.add('q'); document.body.append(e);
  let skip; const tap = new Promise(y => skip = y); e.onpointerdown = skip; await Promise.race([wait(quick ? 620 : 1150), tap]); e.classList.add('out'); await wait(480); e.remove(); sp = null }
export const covered = () => !!sp;

// ---------- la prima pornire: culoarea meseriei crește din butonul apăsat
export async function wave(el, bg, fg, path, change) { if (calm.matches || !el) return change(); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.createElement('div'); e.id = 'wv'; e.setAttribute('aria-hidden', 'true'); Object.assign(e.style, { background: bg, color: fg }); e.innerHTML = `<svg viewBox="0 0 24 24"><path pathLength="1" d="${path}"/></svg>`; document.body.append(e); await e.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)` }], { duration: 560, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }).finished.catch(() => {}); await wait(260); change(); await e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.12)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {}); e.remove() }

// ---------- pagina veche iese, cea nouă intră din partea potrivită
let ghosts = 0; export function slide(el, dir, change, from = 0) {
  if (calm.matches || document.hidden) return change(); let g = null; const r = el.getBoundingClientRect(), w = Math.max(r.width, 200);
  if (dir && r.height < 9000 && ghosts < 2) { g = el.cloneNode(true); g.removeAttribute('id'); g.inert = true; g.setAttribute('aria-hidden', 'true'); g.className = 'ghost' }
  el.style.transform = ''; change(); const o = { duration: 340, easing: EZ };
  if (g) { const p = el.parentNode.getBoundingClientRect(); Object.assign(g.style, { left: r.left - from - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', transform: '' }); el.after(g); ghosts++; g.animate([{ transform: `translateX(${from}px)`, opacity: 1 }, { transform: `translateX(${-dir * w}px)`, opacity: 0 }], o).finished.catch(() => {}).then(() => { g.remove(); ghosts-- }) }
  el.animate(dir ? [{ transform: `translateX(${from + dir * w}px)`, opacity: .2 }, { transform: 'none', opacity: 1 }] : [{ opacity: 0, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], o) }

// ---------- pătratul care înconjoară alegerea
const last = {}; const spot = b => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight }), put = (p, s) => Object.assign(p.style, { transform: `translate(${s.x}px,${s.y}px)`, width: s.w + 'px', height: s.h + 'px' });
export function pill(box, b, key) { let p = $(':scope>.pill', box); if (!p) { p = document.createElement('i'); p.className = 'pill'; p.setAttribute('aria-hidden', 'true'); box.prepend(p) } if (!b || !b.offsetWidth) { p.hidden = true; last[key] = null; return } p.hidden = false; const s = spot(b), o = last[key]; put(p, s); last[key] = s;
  if (o && !calm.matches && (Math.abs(o.x - s.x) > 1 || Math.abs(o.y - s.y) > 1)) { const mid = { x: Math.min(o.x, s.x), y: o.y === s.y ? s.y : Math.min(o.y, s.y), w: o.y === s.y ? Math.max(o.x + o.w, s.x + s.w) - Math.min(o.x, s.x) : s.w, h: o.y === s.y ? s.h : Math.max(o.y + o.h, s.y + s.h) - Math.min(o.y, s.y) }, f = v => ({ transform: `translate(${v.x}px,${v.y}px)`, width: v.w + 'px', height: v.h + 'px' }), far = Math.hypot(o.x - s.x, o.y - s.y) > 420; p.animate(far ? [f(o), f(s)] : [f(o), { ...f(mid), offset: .4 }, f(s)], { duration: 360, easing: EZ }) }
  if (box.scrollWidth > box.clientWidth + 2) { const L = s.x - (box.clientWidth - s.w) / 2; if (!o || Math.abs(o.x - s.x) > 1) box.scrollTo({ left: L, behavior: calm.matches || !o ? 'auto' : 'smooth' }) } }

// ---------- glisare cu degetul. zones: [{box, btns, cur, el, pick, hit}]
export function swipes(main, zones) {
  let s = null; const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });
  const scrolls = (e, dx) => { for (; e && e !== document.body; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) { if (dx < 0 ? e.scrollLeft + e.clientWidth < e.scrollWidth - 3 : e.scrollLeft > 3) return true } return false };
  main.addEventListener('touchstart', e => { s = null; if (e.touches.length > 1 || $('dialog[open]') || covered()) return; const p = e.touches[0]; if (p.clientX < 20 || p.clientX > innerWidth - 20 || e.target === document.activeElement && e.target.matches('input,textarea')) return; s = { x: p.clientX, y: p.clientY, at: performance.now(), el: e.target, dx: 0 } }, { passive: true });
  main.addEventListener('touchmove', e => { if (!s) return; const p = e.touches[0], dx = p.clientX - s.x, dy = p.clientY - s.y;
    if (!s.z) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; if (Math.abs(dy) > Math.abs(dx) * .8 || scrolls(s.el, dx)) { s = null; return } const z = zones.find(z => z.hit(s.el)); if (!z) { s = null; return } s.z = z; s.b = z.btns(); s.i = s.b.indexOf(z.cur()); if (s.i < 0) { s = null; return } s.w = z.el().getBoundingClientRect().width || innerWidth }
    e.preventDefault(); s.dx = dx; const to = s.b[s.i + (dx < 0 ? 1 : -1)], k = to ? dx : dx * .22; s.k = k; if (!calm.matches) { s.z.el().style.transform = `translateX(${k}px)`; if (to) { const p = $(':scope>.pill', s.z.box()); if (p) put(p, mix(spot(s.b[s.i]), spot(to), Math.min(1, Math.abs(dx) / s.w))) } } }, { passive: false });
  const end = () => { const q = s; s = null; if (!q?.z) return; const v = Math.abs(q.dx) / (performance.now() - q.at), to = q.b[q.i + (q.dx < 0 ? 1 : -1)], el = q.z.el(); eat(); if (to && (Math.abs(q.dx) > q.w * .24 || v > .45 && Math.abs(q.dx) > 34)) { const p = $(':scope>.pill', q.z.box()); if (p) last[q.z.key] = mix(spot(q.b[q.i]), spot(to), Math.min(1, Math.abs(q.dx) / q.w)); q.z.pick(to, q.dx < 0 ? 1 : -1, q.k) } else { el.style.transform = ''; el.animate([{ transform: `translateX(${q.k}px)` }, { transform: 'none' }], { duration: 220, easing: EZ }); const p = $(':scope>.pill', q.z.box()); if (p) put(p, spot(q.b[q.i])) } };
  main.addEventListener('touchend', end); main.addEventListener('touchcancel', end) }
const eat = () => { const f = e => { e.stopPropagation(); e.preventDefault() }; addEventListener('click', f, { capture: true, once: true }); setTimeout(() => removeEventListener('click', f, true), 60) };
// ---------- glitch, înainte de Ajutor AI. Doar deplasări, fără pâlpâiri de lumină
export async function glitch() { if (calm.matches) return; const e = document.createElement('div'); e.id = 'gl'; e.innerHTML = [6, 19, 31, 47, 62, 78].map((y, k) => `<i style="top:${y}%;height:${[4, 8, 3, 9, 5, 7][k]}%;--x:${[22, -34, 40, -20, 30, -44][k]}px;animation-delay:${k * 38}ms"></i>`).join(''); document.body.append(e); document.body.classList.add('gl'); await wait(520); document.body.classList.remove('gl'); e.remove() }

// ---------- meniul cu trei linii
let drag = null; export function menu(open, now) { const m = $('#menu'), b = $('#mb'); if (!m) return; const is = m.classList.contains('on'); if (open === undefined) open = !is; if (open === is) return; m.classList.toggle('now', !!now); m.style.transform = ''; m.classList.toggle('on', open); m.inert = !open; $('#app').inert = open; b.setAttribute('aria-expanded', open); $('#veil').classList.toggle('on', open); if (!now) open ? $('#mx').focus({ preventScroll: true }) : b.focus({ preventScroll: true }) }
export const menuOpen = () => $('#menu')?.classList.contains('on');
export function menuInit() { const m = $('#menu'), side = () => innerWidth > 820 ? -1 : 1; $('#mb').onclick = () => menu(true); $('#mx').onclick = $('#veil').onclick = () => menu(false); m.addEventListener('keydown', e => { if (e.key === 'Escape') menu(false) });
  m.addEventListener('touchstart', e => { drag = { x: e.touches[0].clientX, y: e.touches[0].clientY } }, { passive: true }); m.addEventListener('touchmove', e => { if (!drag) return; const dx = (e.touches[0].clientX - drag.x) * side(), dy = Math.abs(e.touches[0].clientY - drag.y); if (!drag.on) { if (Math.abs(dx) < 9 && dy < 9) return; if (dy > Math.abs(dx)) { drag = null; return } drag.on = 1 } e.preventDefault(); drag.d = Math.max(0, dx); m.classList.add('now'); m.style.transform = `translateX(${drag.d * side()}px)` }, { passive: false }); const end = () => { const d = drag; drag = null; if (!d?.on) return; eat(); m.classList.remove('now'); m.style.transform = ''; if (d.d > 70) menu(false) }; m.addEventListener('touchend', end); m.addEventListener('touchcancel', end) }

// ---------- liste de ales, în forma aplicației
function choose(s) { if ($('dialog.pick')) return; const d = document.createElement('dialog'), l = s.closest('label'), name = s.getAttribute('aria-label') || [...(l?.childNodes || [])].filter(n => n.nodeType === 3).map(n => n.data).join('').trim(), all = $$('option', s), big = all.length > 12; d.className = 'pick small'; d.setAttribute('aria-label', name);
  const o = x => `<button type="button" role="option" data-v="${all.indexOf(x)}" aria-selected="${x.selected}"><span>${E(x.textContent)}</span></button>`; d.innerHTML = `<h2 tabindex="-1" autofocus>${E(name)}</h2>${big ? `<input type="search" placeholder="${E(t('search'))}" aria-label="${E(t('search'))}">` : ''}<div role="listbox" aria-label="${E(name)}">${[...s.children].map(c => c.tagName === 'OPTGROUP' ? `<h3>${E(c.label)}</h3>` + $$('option', c).map(o).join('') : o(c)).join('')}</div>`;
  document.body.append(d); const end = i => { d.onclick = null; if (i != null && s.selectedIndex !== i) { s.selectedIndex = i; for (const n of ['input', 'change']) s.dispatchEvent(new Event(n, { bubbles: true })) } fade(d); if (s.isConnected) s.focus({ preventScroll: true }) };
  d.onclick = e => { const b = e.target.closest('[data-v]'); if (b) return end(+b.dataset.v); const r = d.getBoundingClientRect(); if (e.target === d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) end() }; d.oncancel = e => { e.preventDefault(); end() };
  const q = $('input', d); if (q) q.oninput = () => { const v = q.value.toLowerCase(); $$('[data-v]', d).forEach(b => b.hidden = !b.textContent.toLowerCase().includes(v)); $$('h3', d).forEach(h => { let n = h.nextElementSibling, any = false; while (n && n.tagName !== 'H3') { any ||= !n.hidden; n = n.nextElementSibling } h.hidden = !any }) };
  d.onkeydown = e => { if (!/^Arrow(Up|Down)$/.test(e.key)) return; e.preventDefault(); const B = $$('[data-v]:not([hidden])', d), i = B.indexOf(document.activeElement); B[Math.max(0, Math.min(B.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]?.focus() }; d.showModal(); const c = $('[aria-selected=true]', d); c?.scrollIntoView({ block: 'center' }); if (!touchy) c?.focus({ preventScroll: true }) }
document.addEventListener('mousedown', e => { if (e.target.closest?.('select')) e.preventDefault() }, true);
document.addEventListener('click', e => { const s = e.target.closest?.('select'); if (s && !s.disabled) { e.preventDefault(); choose(s) } }, true);
document.addEventListener('keydown', e => { if (e.target.matches?.('select') && ['Enter', ' ', 'ArrowDown', 'ArrowUp', 'F4'].includes(e.key)) { e.preventDefault(); choose(e.target) } }, true);

// ---------- ferestre și butoane
export function fade(d, after) { if (d.dataset.end) return; d.dataset.end = 1; const fin = () => { d.close(); d.remove(); after?.() }; if (calm.matches || !d.open) return fin(); d.classList.add('bye'); setTimeout(fin, 170) }
document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !calm.matches && b.isConnected && !b.closest('#nav,#seg')) b.animate([{ scale: .95 }, { scale: 1.015, offset: .55 }, { scale: 1 }], { duration: 240, easing: 'ease-out' }) }, true);
