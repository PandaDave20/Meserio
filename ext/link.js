// Vorbește cu aplicația TaskBoard de pe acest calculator
const PORTS = [47615, 47616, 47617]; let base = '';
const post = async (u, b, ms) => { const r = await fetch(u, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b), signal: AbortSignal.timeout(ms) }); return { s: r.status, j: await r.json().catch(() => ({})) } };
export const tok = async () => (await chrome.storage.local.get('token')).token || '';
export async function find() { const token = await tok(); for (const p of PORTS) try { const r = await post(`http://127.0.0.1:${p}/hi`, { token }, 1500); if (r.j.app === 'TaskBoard') { base = `http://127.0.0.1:${p}`; return r.j } } catch {} return null }
export async function pair() { const r = await post(base + '/pair', {}, 120000); if (!r.j.ok) return false; await chrome.storage.local.set({ token: r.j.token }); return true }
export const call = async (op, data) => { const r = await post(`${base}/${op}`, { token: await tok(), data }, 100000); if (r.s !== 200) throw Error(r.j.error || 'http ' + r.s); if (r.j.error) throw Error(r.j.error); return r.j };
// citește pagina deschisă; pe paginile browserului rămân doar titlul și adresa
function grab() { const m = n => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || '', s = String(getSelection() || '').trim(), e = document.querySelector('main,article,[role=main]'), a = (e?.innerText || '').trim(), b = (document.body?.innerText || '').trim(); return { sel: s.slice(0, 12000), text: [m('og:title'), m('description') || m('og:description'), a.length > 400 ? a : b].filter(Boolean).join('\n').slice(0, 14000) } }
export async function page(tab, sel = '') { const o = { url: tab.url || '', title: tab.title || '', sel, text: '' }; try { const [r] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: grab }); o.text = r.result.text; o.sel ||= r.result.sel } catch {}
  if (!o.sel && o.text.length < 250) try { o.shot = await chrome.tabs.captureVisibleTab(tab.windowId, { format: 'jpeg', quality: 55 }) } catch {} return o }
