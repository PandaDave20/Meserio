import { host } from './host.js';
export const R = new Map();
export const S = { lang: '', theme: '', mode: 'list', cur: 'all', dev: '', code: '', left: {}, log: [], cursor: {}, dirty: {}, fdirty: {}, fdel: {}, fired: {}, tray: true, autostart: false, quick: true, accel: 'Control+Shift+Space', pin: null, idle: 0, ai: { p: 'gemini', m: {} }, fb: null, aiSort: true, board: 'main', wnote: true };
export const bus = new EventTarget(), emit = (n, d) => bus.dispatchEvent(new CustomEvent(n, { detail: d }));
export const uid = () => Date.now().toString(36) + [...crypto.getRandomValues(new Uint8Array(6))].map(x => (x % 36).toString(36)).join('');
let clock = 0; const tick = () => clock = Math.max(Date.now(), clock + 1);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- saving on the device
let tm, loaded = false; export const dump = () => JSON.stringify({ v: 1, recs: [...R.values()], S });
export const later = () => { if (!loaded) return; clearTimeout(tm); tm = setTimeout(() => { tm = 0; host.save(dump()).catch(() => emit('saveError')) }, 350) };
export const flush = () => { if (loaded && tm) { clearTimeout(tm); tm = 0; host.saveSync(dump()) } };
export async function boot() {
  const d = await host.load(); if (d) { for (const r of d.recs || []) R.set(r.id, r); Object.assign(S, d.S || {}) }
  loaded = true; if (S.ready) firstBoard(S.theme || 'tech'); const old = Date.now() - 30 * 864e5;
  for (const r of R.values()) if (r.v.del && r.v.del < old || r.k === 'i' && !r.v.gone && R.get(r.v.p)?.v.gone) kill(r.id);
  addEventListener('beforeunload', flush); addEventListener('pagehide', flush); document.addEventListener('visibilitychange', () => document.hidden && flush());
}
// ---------- records: every field has its own time, the newest wins
export function merge(a, b) {
  let ch = {}, ahead = false;
  for (const f in b.t) { const x = a.t[f] || 0, y = b.t[f]; if (y > x || y === x && !eq(a.v[f], b.v[f]) && JSON.stringify(b.v[f] ?? null) > JSON.stringify(a.v[f] ?? null)) { if (!eq(a.v[f], b.v[f])) ch[f] = 1; a.v[f] = b.v[f]; a.t[f] = y } else if (x > y || !eq(a.v[f], b.v[f])) ahead = true }
  for (const f in a.t) if (!(f in b.t)) ahead = true;
  if (a.v.gone) { const t = a.t.gone, sh = a.v.sh, ts = a.t.sh; a.v = { gone: 1, ...(sh ? { sh } : {}) }; a.t = { gone: t, ...(sh ? { sh: ts } : {}) } }
  return { ch: Object.keys(ch), ahead };
}
export const alive = r => r && !r.v.gone && !r.v.del;
export const flat = r => r && { ...r.v, id: r.id };
export const get = id => { const r = R.get(id); return alive(r) ? flat(r) : null };
export const projects = () => [...R.values()].filter(r => r.k === 'p' && alive(r)).map(flat).sort((a, b) => (a.o || 0) - (b.o || 0));
export const items = () => [...R.values()].filter(r => r.k === 'i' && alive(r) && alive(R.get(r.v.p))).map(flat);
// boards: each has its own job and look. A shared project keeps its board in the personal record, so it does not change for others.
export const firstBoard = (th, v = {}) => { if ([...R.values()].some(r => r.k === 'b' && alive(r))) return; const id = R.has('main') ? 'b' + uid() : 'main', f = { name: '', job: '', th, o: 0, ...v }; R.set(id, { id, k: 'b', v: f, t: Object.fromEntries(Object.keys(f).map(x => [x, 1])) }); S.board = id; S.dirty[id] = 'me'; later() };
export const boards = () => [...R.values()].filter(r => r.k === 'b' && alive(r)).map(flat).sort((a, b) => (a.o || 0) - (b.o || 0) || (a.id < b.id ? -1 : 1));
export const board = () => { const l = boards(); return l.find(b => b.id === S.board) || l[0] || null };
export const boardOf = p => { const l = boards(), b = p?.sh ? R.get(p.sh)?.v.b : p?.b; return (l.find(x => x.id === b) || l.find(x => x.id === 'main') || l[0])?.id };
export const setBoard = (pid, b) => { const p = get(pid); if (p) p.sh ? patch(p.sh, { b }, null) : patch(pid, { b }, null) };
export const doneAt = id => { const r = R.get(id); return r?.v.st === 'done' ? r.t.st : r?.v.ar ? r.t.ar || 0 : 0 };
export const trash = () => [...R.values()].filter(r => 'pib'.includes(r.k) && !r.v.gone && r.v.del).map(r => ({ ...flat(r), k: r.k })).sort((a, b) => b.del - a.del);
export const shares = () => [...R.values()].filter(r => r.k === 's' && alive(r)).map(flat);
const spaceOf = r => r.k === 'i' ? R.get(r.v.p)?.v.sh || 'me' : r.k === 'p' ? r.v.sh || 'me' : 'me';
export function log(w, t, id, d) { S.log.unshift({ ts: Date.now(), w, t: String(t || '').slice(0, 120), id, d: d || S.dev }); S.log.length > 500 && (S.log.length = 500); }
function touch(r) { S.dirty[r.id] = spaceOf(r); later(); emit('change'); kick() }
export function put(k, v, id = uid(), quiet) { const t = tick(), r = { id, k, v: { ...v, d: S.dev }, t: {} }; for (const f in r.v) r.t[f] = t; R.set(id, r); if (!quiet && k !== 's' && k !== 'd') log('add', v.t || v.name, id); touch(r); return id }
export function patch(id, v, w = 'edit') { const r = R.get(id); if (!r || r.v.gone) return; const t = tick(); let n = 0; for (const f in v) if (!eq(r.v[f], v[f])) { r.v[f] = v[f]; r.t[f] = t; n++ } if (!n) return; r.v.d = S.dev; r.t.d = t; if (w) log(w, r.v.t || r.v.name, id); touch(r) }
export function kill(id) { const r = R.get(id); if (!r) return; for (const f of r.v.f || []) { host.fileDel(f.id); if (S.code || r.v.sh) for (let n = 0; n * CH < (f.z || 0) && f.z <= FMAX; n++) S.fdel[f.id + '_' + n] = spaceOf(r) } const sh = r.v.sh, t = tick(), k = spaceOf(r); r.v = { gone: 1, ...(sh ? { sh } : {}) }; r.t = { gone: t, ...(sh ? { sh: t } : {}) }; S.dirty[id] = k; later(); emit('change'); kick() }
// moving between projects; between different spaces a copy is made, so former members no longer see the item
export function move(id, p) { const r = R.get(id); if (!r || r.v.p === p) return id; if (spaceOf(r) === (R.get(p)?.v.sh || 'me')) { patch(id, { p }, null); return id } const v = { ...r.v, p }; const f = r.v.f; r.v.f = []; kill(id); const n = put('i', { ...v, f }, uid(), true); for (const x of f || []) S.fdirty[x.id] = n; kick(); return n }

// ---------- encryption
const AL = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', te = new TextEncoder(), td = new TextDecoder();
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(24))].map(x => AL[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
export const normCode = s => { const c = String(s || '').toUpperCase().replace(/.*#J=/, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); return c.length === 24 && [...c].every(x => AL.includes(x)) ? c.replace(/(.{4})(?=.)/g, '$1-') : null };
const b64u = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
export async function derive(code) { const k = await crypto.subtle.importKey('raw', te.encode(code.replace(/-/g, '')), 'HKDF', false, ['deriveBits', 'deriveKey']), p = i => ({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('taskboard-v1'), info: te.encode(i) });
  return { sid: b64u(new Uint8Array(await crypto.subtle.deriveBits(p('space'), k, 192))), key: await crypto.subtle.deriveKey(p('data'), k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) } }
export const seal = async (key, id, u) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: te.encode(id) }, key, u)), o = new Uint8Array(12 + c.length); o.set(iv); o.set(c, 12); return o };
export const unseal = async (key, id, o) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: o.slice(0, 12), additionalData: te.encode(id) }, key, o.slice(12)));

// ---------- sync
export const net = { state: 'off', err: '' }; // off | noconfig | connecting | ok | offline | error
let F = null, db = null, sp = new Map(), pushing = false, kt; const setNet = (s, e = '') => { if (net.state !== s || net.err !== e) { net.state = s; net.err = e; emit('net') } };
let conf; export async function config() { if (S.fb) return S.fb; if (conf !== undefined) return conf; conf = null;
  try { const c = await (await fetch('config.json')).json(); if (c.firebase?.apiKey) conf = c.firebase } catch {}
  if (!conf && host.web) try { const r = await fetch('/__/firebase/init.json'); if (r.ok) conf = await r.json() } catch {} return conf }
export const parseFb = s => { const o = {}; for (const k of ['apiKey', 'authDomain', 'projectId', 'appId']) { const m = String(s).match(new RegExp('["\']?' + k + '["\']?\\s*:\\s*["\']([^"\']+)["\']')); if (m) o[k] = m[1] } if (/["']?emu["']?\s*:\s*true/.test(s)) o.emu = true; return o.apiKey && o.projectId ? o : null };
export async function connect() {
  const want = new Map(); if (S.code) want.set('me', S.code); for (const s of shares()) want.set(s.id, s.code);
  for (const [k, x] of sp) if (want.get(k) !== x.code) { x.stop?.(); sp.delete(k) }
  if (!want.size) return setNet('off'); const c = await config(); if (!c) return setNet('noconfig');
  try {
    if (!F) { if (!sp.size) setNet('connecting'); F = await import('./fire.js'); db = await F.start(c) }
    for (const [k, code] of want) if (!sp.has(k)) { const x = { code, ready: false }; sp.set(k, x); Object.assign(x, await derive(code));
      if (sp.get(k) !== x) continue; const from = S.cursor[x.sid] || 0;
      x.stop = F.listen(db, x.sid, from ? from - 120000 : 0, async (docs, live) => { let hit = false; const l = []; for (const d of docs) { if (d.u) S.cursor[x.sid] = Math.max(S.cursor[x.sid] || 0, d.u); try { l.push([d.id, JSON.parse(td.decode(await unseal(x.key, d.id, d.c)))]) } catch {} } l.sort((a, b) => (b[1]?.k === 'p') - (a[1]?.k === 'p')); for (const [id, b] of l) hit = take(k, x, id, b) || hit; if (live && !x.ready) { x.ready = true } if (hit) { later(); emit('change') } if (live) { setNet('ok'); kick() } }, e => { x.stop = null; sp.delete(k); setNet('error', e.code || ''); setTimeout(connect, 30000) }) }
  } catch (e) { F = null; db = null; setNet(navigator.onLine ? 'error' : 'offline', e?.code || ''); setTimeout(connect, 30000) }
}
function take(k, x, id, b) {
  if (!b || b.id !== id || !['p', 'i', 's', 'd', 'b'].includes(b.k) || !b.v || !b.t) return false;
  if (k !== 'me' && 'sdb'.includes(b.k)) return false;                       // a member cannot send codes
  if (k !== 'me') { if (b.k === 'p') b.v.sh = k; else { const p = R.get(b.v.p); if (!b.v.gone && p && p.v.sh !== k) return false } }
  for (const f in b.t) if (!(b.t[f] < Date.now() + 864e5)) b.t[f] = Date.now();        // wrong clock on another device
  const a = R.get(b.id), own = R.get(k)?.v.pid; if (a && a.k !== b.k) return false;
  if (a && !a.v.gone && spaceOf(a) !== k && !(own && (a.id === own || a.v.p === own)) && !(a.k === 'i' && !R.get(a.v.p))) return false;
  if (!a) { R.set(b.id, b); if (alive(b) && x.ready) note('add', b); if (b.k === 's') setTimeout(connect); return true }
  const o = { done: a.v.st === 'done', del: a.v.del, a: a.v.a }, m = merge(a, b); if (m.ahead) S.dirty[a.id] = k; if (!m.ch.length) return false;
  if (a.k === 's') setTimeout(connect);
  const w = a.v.gone || a.v.del && !o.del ? 'del' : !a.v.del && o.del ? 'back' : a.v.st === 'done' && !o.done ? 'done' : m.ch.includes('a') && a.v.a ? 'ans' : 'edit';
  if (m.ch.some(f => f !== 'd' && f !== 'o') && !a.v.gone) note(w, a); return true;
}
const note = (w, r) => { if (r.k === 'i' || r.k === 'p') log(w, r.v.t || r.v.name, r.id, r.v.d || '?') };
export const kick = () => { clearTimeout(kt); kt = setTimeout(push, 700) };
const soon = (p, ms = 25000) => { let k; return Promise.race([p, new Promise((_, n) => k = setTimeout(() => n({ code: 'stuck' }), ms))]).finally(() => clearTimeout(k)) };
async function restart() { const f = F; F = null; db = null; for (const x of sp.values()) x.stop?.(); sp.clear(); setNet(navigator.onLine ? 'connecting' : 'offline'); await f?.reset(); setTimeout(connect, navigator.onLine ? 500 : 15000) }
async function push() {
  if (pushing || !F || !db) return; pushing = true; let again = false, late = null;
  try {
    const by = new Map(); for (const id of Object.keys(S.dirty)) { const r = R.get(id); if (!r) { delete S.dirty[id]; continue } const x = sp.get(r.v.gone ? S.dirty[id] : spaceOf(r)); if (x?.ready) by.has(x) ? by.get(x).push(id) : by.set(x, [id]) }
    const send = async (x, ids) => { const l = [], was = {}; for (const id of ids) { const r = R.get(id); if (!r) continue; was[id] = JSON.stringify(r); l.push([id, await seal(x.key, id, te.encode(was[id]))]) } if (!l.length) return;
      try { await soon(F.writeMany(db, x.sid, l)) } catch (e) { if (ids.length < 2 || !/permission|invalid/.test(e?.code || '')) throw e; let bad; for (const id of ids) try { await send(x, [id]) } catch (z) { if (!/permission|invalid/.test(z?.code || '')) throw z; bad = z } if (bad) late = bad; return } // one bad record does not hold back the others
      for (const id in was) if (JSON.stringify(R.get(id)) === was[id]) delete S.dirty[id]; else again = true; later(); emit('net') };
    for (const [x, ids] of by) { let l = [], z = 0; for (const id of ids) { const n = JSON.stringify(R.get(id) || '').length; if (l.length && (l.length >= 25 || z + n > 2e6)) { await send(x, l); l = []; z = 0 } l.push(id); z += n } if (l.length) await send(x, l) }
    for (const fid of Object.keys(S.fdirty)) { const r = R.get(S.fdirty[fid]); if (!r || !(r.v.f || []).some(f => f.id === fid)) { delete S.fdirty[fid]; continue } const x = sp.get(spaceOf(r)); if (!x?.ready) continue; const u = await host.fileGet(fid);
      if (u && u.length <= FMAX) for (let n = 0; n * CH < u.length; n++) await soon(F.writeFile(db, x.sid, fid + '_' + n, await seal(x.key, fid + '_' + n, u.slice(n * CH, (n + 1) * CH))), 120000); delete S.fdirty[fid]; later() }
    for (const id of Object.keys(S.fdel)) { const x = sp.get(S.fdel[id]); if (x && !x.ready) continue; if (x) await F.removeFile(db, x.sid, id); delete S.fdel[id]; later() }
    if (late) throw late; if (sp.size && [...sp.values()].every(x => x.ready)) setNet('ok');
  } catch (e) { if (e?.code === 'stuck') { pushing = false; return restart() } setNet(navigator.onLine ? 'error' : 'offline', e?.code || ''); setTimeout(push, 20000) } finally { pushing = false; if (again) kick() }
}
export const FMAX = 6e6, CH = 7e5;
const wait = new Map(); export function file(i, f) { if (wait.has(f.id)) return wait.get(f.id); const p = (async () => { let u = await host.fileGet(f.id); if (u) return new Uint8Array(u); const r = R.get(i), x = r && sp.get(spaceOf(r)); if (!x?.key || !F || !db || !f.z || f.z > FMAX) return null;
  const o = []; for (let n = 0; n * CH < f.z; n++) { const c = await F.readFile(db, x.sid, f.id + '_' + n); if (!c) return null; o.push(await unseal(x.key, f.id + '_' + n, c)) } u = new Uint8Array(o.reduce((a, b) => a + b.length, 0)); let at = 0; for (const c of o) { u.set(c, at); at += c.length } await host.filePut(f.id, u); return u })().catch(() => null); wait.set(f.id, p); p.then(() => setTimeout(() => wait.delete(f.id), 4000)); return p }
export const waiting = () => Object.keys(S.dirty).length;
const all = (k, ids) => { for (const r of R.values()) if (!ids || ids(r)) { S.dirty[r.id] = k || spaceOf(r); for (const f of r.v.f || []) S.fdirty[f.id] = r.id } };
export async function link(code, mine) { S.code = code; if (!mine) { const m = R.get('main'); if (m && !m.v.gone) for (const f in m.t) m.t[f] = 1 } all('', r => spaceOf(r) === 'me'); device(); later(); connect().then(kick) }
export function device() { if (!S.code) return; S.devId ||= 'dev' + uid(); const v = { name: S.dev, seen: Date.now(), web: !!host.web }; R.has(S.devId) && alive(R.get(S.devId)) ? patch(S.devId, v, null) : put('d', v, S.devId, true) }
export function unlink() { S.code = ''; S.dirty = {}; for (const r of [...R.values()]) if (r.k === 'd') R.delete(r.id); S.devId = ''; later(); connect(); emit('change') }
export async function share(pid) { const p = R.get(pid); if (p.v.sh) return R.get(p.v.sh)?.v.code; const code = newCode(), id = 's' + uid(); put('s', { code, pid, b: boardOf(flat(p)) || '' }, id, true); const mine = sp.get('me'); if (mine && F) for (const r of R.values()) if (r.id === pid || r.k === 'i' && r.v.p === pid) F.remove(db, mine.sid, r.id).catch(() => {}); patch(pid, { sh: id }, null); all('', r => r.id === pid || r.k === 'i' && r.v.p === pid); connect().then(kick); return code }
export async function join(code) { if (shares().some(s => s.code === code)) return false; put('s', { code, b: board()?.id || '' }, 's' + uid(), true); connect(); return true }
export function leave(pid) { const sh = R.get(pid)?.v.sh; if (!sh) return; for (const r of [...R.values()]) if (r.id === pid || r.k === 'i' && r.v.p === pid) { R.delete(r.id); delete S.dirty[r.id] } patch(sh, { del: Date.now(), code: '' }, null); connect(); emit('change') }
addEventListener('online', () => { connect(); kick() }); addEventListener('offline', () => sp.size && setNet('offline'));
