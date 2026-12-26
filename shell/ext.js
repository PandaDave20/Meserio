// The link to the browser extension. Listens only on this computer and answers only extensions the person allowed.
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const PORTS = process.env.TB_EXT ? [+process.env.TB_EXT] : [47615, 47616, 47617], MAX = 4e6;
module.exports = ({ file, rpc, confirm, version, lang }) => {
  const h = s => crypto.createHash('sha256').update(s).digest('hex'); let l = []; try { l = JSON.parse(fs.readFileSync(file, 'utf8')) } catch {}
  const keep = () => fs.writeFileSync(file, JSON.stringify(l)); let asking = false, last = 0, port = 0;
  const srv = http.createServer((q, r) => {
    const out = (c, o) => { r.writeHead(c, { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' }); r.end(JSON.stringify(o)) };
    // ordinary web pages cannot get past this: another origin, another host name or a CORS preflight
    if (q.method !== 'POST' || !/^(chrome|moz)-extension:\/\/[\w-]+$/.test(q.headers.origin || '') || q.headers.host !== `127.0.0.1:${port}` || !/^application\/json/.test(q.headers['content-type'] || '')) { q.resume(); return out(403, {}) }
    const b = []; let n = 0; q.on('data', c => { n += c.length; if (n > MAX) { out(413, {}); q.destroy() } else b.push(c) }); q.on('error', () => {});
    q.on('end', async () => { try {
      const j = JSON.parse(Buffer.concat(b).toString() || '{}'), me = l.find(x => x.h === h(String(j.token || '')) && x.o === q.headers.origin);
      if (q.url === '/hi') return out(200, { app: 'TaskBoard', v: version, lang: lang(), paired: !!me });
      if (q.url === '/pair') { if (asking || Date.now() - last < 1500) return out(429, {}); asking = true; try { if (!await confirm()) return out(200, { ok: false }) } finally { asking = false; last = Date.now() } const token = crypto.randomBytes(32).toString('base64url'); l = [...l.filter(x => x.o !== q.headers.origin), { h: h(token), o: q.headers.origin, at: Date.now() }].slice(-10); keep(); return out(200, { ok: true, token }) }
      if (!me) return out(401, {}); if (q.url !== '/read' && q.url !== '/add') return out(404, {});
      out(200, await rpc(q.url.slice(1), j.data || {})) } catch (e) { try { out(500, { error: String(e?.message || e).slice(0, 200) }) } catch {} } }) });
  srv.requestTimeout = 30000; let k = 0; srv.on('error', () => { if (++k < PORTS.length) go() }); const go = () => { port = PORTS[k]; srv.listen(port, '127.0.0.1') }; go();
  return { count: () => l.length, clear: () => { l = []; keep() } };
};
// copies the extension to a place that does not change on update
module.exports.unpack = (from, to) => { fs.mkdirSync(to, { recursive: true }); fs.cpSync(from, to, { recursive: true }); return to };
