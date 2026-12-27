const { app, BrowserWindow, ipcMain, protocol, net, Notification, Tray, Menu, globalShortcut, safeStorage, dialog, shell, nativeImage, powerMonitor } = require('electron');
const path = require('path'), fs = require('fs'), crypto = require('crypto'), { spawn } = require('child_process'), { pathToFileURL } = require('url');
// the app was called TaskBoard before 1.5: its data folder is kept, so lists, keys and links stay
const DIR = path.join(__dirname, 'app'), OLD = path.join(process.env.TB_HOME || app.getPath('appData'), 'TaskBoard'), NEW = process.env.TB_HOME ? path.join(process.env.TB_HOME, 'Meserio') : app.getPath('userData'), UD = process.env.TB_DATA || (fs.existsSync(path.join(OLD, 'data.json')) && !fs.existsSync(path.join(NEW, 'data.json')) ? OLD : NEW);
app.setPath('userData', UD);
const P = n => path.join(UD, n), FILES = P('files'), BACK = P('backups');
for (const d of [UD, FILES, BACK]) fs.mkdirSync(d, { recursive: true });
const AUMID = 'com.davidpomparau.meserio'; app.setAppUserModelId(AUMID);
if (!app.requestSingleInstanceLock()) app.quit();
protocol.registerSchemesAsPrivileged([{ scheme: 'tb', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);

let win, quick, tray, quitting = false, st = { tray: true, accel: '', labels: {} };
const readJ = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } };
const writeA = (f, s) => { const t = f + '.tmp'; const h = fs.openSync(t, 'w'); fs.writeSync(h, s); fs.fsyncSync(h); fs.closeSync(h); fs.renameSync(t, f) };
const okId = s => typeof s === 'string' && /^[\w-]{1,64}$/.test(s);
const own = e => { if (!win || e.sender !== win.webContents) throw Error('denied') };
const on = (n, f) => ipcMain.handle(n, (e, ...a) => { own(e); return f(...a) });

function load() {
  const main = readJ(P('data.json')); if (main) return main;
  for (const b of backups()) { const d = readJ(path.join(BACK, b.name)); if (d) return d }
  return fs.existsSync(P('data.json')) ? null : readJ(path.join(process.resourcesPath || '', 'seed.json'));
}
const backups = () => fs.readdirSync(BACK).filter(f => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse().map(name => ({ name, size: fs.statSync(path.join(BACK, name)).size }));
function save(s) {
  JSON.parse(s); writeA(P('data.json'), s);
  const d = new Date(), n = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}.json`;
  if (!fs.existsSync(path.join(BACK, n))) { writeA(path.join(BACK, n), s); for (const b of backups().slice(30)) fs.unlinkSync(path.join(BACK, b.name)) }
}
on('load', load);
on('save', s => { save(s); return true });
ipcMain.on('saveSync', (e, s) => { try { own(e); save(s); e.returnValue = true } catch { e.returnValue = false } });
on('fileGet', id => okId(id) && fs.existsSync(path.join(FILES, id)) ? fs.readFileSync(path.join(FILES, id)) : null);
on('filePut', (id, u8) => { if (!okId(id)) throw Error('id'); fs.writeFileSync(path.join(FILES, id), Buffer.from(u8)); return true });
on('fileDel', id => { if (okId(id)) fs.rmSync(path.join(FILES, id), { force: true }) });
on('backups', backups);
on('backupGet', n => /^\d{4}-\d\d-\d\d\.json$/.test(n) ? readJ(path.join(BACK, n)) : null);
on('exportTo', async (name, s) => { const r = await dialog.showSaveDialog(win, { defaultPath: name }); if (r.canceled) return false; fs.writeFileSync(r.filePath, s); return true });
on('openFile', async (id, name) => { if (!okId(id)) return; const d = path.join(app.getPath('temp'), 'Meserio'); fs.mkdirSync(d, { recursive: true });
  const e = path.extname(name).toLowerCase(); if (!['.pdf', '.txt', '.csv', '.md', '.json', '.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(e)) return false;
  const f = path.join(d, id + e); fs.copyFileSync(path.join(FILES, id), f); return (await shell.openPath(f)) === '' });
on('open', u => { if (/^https?:\/\//i.test(u)) shell.openExternal(u) });

// AI keys: encrypted by the system, never returned to the page
const secrets = () => readJ(P('secrets.json')) || {};
on('keySet', (p, k) => { const s = secrets(); if (k) { if (!safeStorage.isEncryptionAvailable()) throw Error('no-encryption'); s[p] = safeStorage.encryptString(k).toString('base64') } else delete s[p]; writeA(P('secrets.json'), JSON.stringify(s)) });
const secGet = k => { const s = secrets()[k]; if (!s) return null; try { return JSON.parse(safeStorage.decryptString(Buffer.from(s, 'base64'))) } catch { return null } }, secSet = (k, v) => { if (!safeStorage.isEncryptionAvailable()) throw Error('no-encryption'); const s = secrets(); s[k] = safeStorage.encryptString(JSON.stringify(v)).toString('base64'); writeA(P('secrets.json'), JSON.stringify(s)) };
const auth = require('./oauth.js')({ get: () => secGet('_cg'), set: v => secSet('_cg', v) });
on('login', async k => { try { const go = u => { if (/^https:\/\//.test(u) || process.env.TB_AUTH) shell.openExternal(u) }; if (k === 'chatgpt') await auth.chatgpt(go); else if (k === 'openrouter') { const v = await auth.openrouter(go), s = secrets(); s.openrouter = safeStorage.encryptString(v).toString('base64'); writeA(P('secrets.json'), JSON.stringify(s)) } else return { ok: false }; show(); return { ok: true } } catch (e) { return { ok: false, e: String(e.message || 'fail').slice(0, 60) } } });
on('logout', () => auth.out());
on('keyHas', p => p === 'chatgpt' ? auth.has() : !!secrets()[p]);
const HOST = { gemini: 'https://generativelanguage.googleapis.com', claude: 'https://api.anthropic.com', openai: 'https://api.openai.com', chatgpt: process.env.TB_CG || 'https://api.openai.com/v1', ollama: 'http://127.0.0.1:11434', ...readJ(path.join(__dirname, 'bases.json')) }, LOCAL = ['ollama', 'lmstudio', 'custom'];
const okBase = u => { try { const x = new URL(u), h = x.hostname; return !x.username && !x.search && !x.hash && (x.protocol === 'https:' || x.protocol === 'http:' && (/^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(h) || h.endsWith('.local'))) } catch { return false } };
on('aiBase', u => { if (!okBase(u)) return false; const s = secrets(); if (s._base !== u) delete s.custom; s._base = u; writeA(P('secrets.json'), JSON.stringify(s)); return true }); // the old key never goes to a new address
const calls = new Map();
on('ai', async (p, url, body, id) => {
  const base = p === 'custom' ? secrets()._base : HOST[p]; if (!base || !url.startsWith('/')) throw Error('host');
  const h = { 'content-type': 'application/json' }, s = p.startsWith('_') ? '' : secrets()[p];
  if (p === 'chatgpt') { let k; try { k = await auth.token() } catch { return { status: 0, text: '' } } if (!k) return { status: 401, text: '' }; h.authorization = 'Bearer ' + k } else if (s || !LOCAL.includes(p)) { if (!s) return { status: 401, text: '' }; let k; try { k = safeStorage.decryptString(Buffer.from(s, 'base64')) } catch { return { status: 401, text: '' } } if (p === 'gemini') h['x-goog-api-key'] = k; else if (p === 'claude') { h['x-api-key'] = k; h['anthropic-version'] = '2023-06-01' } else h.authorization = 'Bearer ' + k }
  let pay = body ? JSON.stringify(body) : undefined; if (body?.__wav) { if (p !== 'openai' && p !== 'groq') throw Error('host'); delete h['content-type']; pay = new FormData(); pay.append('file', new Blob([Buffer.from(body.__wav, 'base64')], { type: 'audio/wav' }), 'a.wav'); pay.append('model', String(body.model)); pay.append('language', String(body.language)) }
  const c = new AbortController(); calls.set(id, c); const to = setTimeout(() => c.abort(), 180000);
  try { const r = await fetch(base + url, { method: body ? 'POST' : 'GET', headers: h, body: pay, signal: c.signal }); return { status: r.status, text: await r.text() } }
  catch { return { status: 0, text: '' } } finally { clearTimeout(to); calls.delete(id) }
});
on('aiStop', id => calls.get(id)?.abort());

on('notify', (title, body, id) => { const n = new Notification({ title, body, icon: path.join(DIR, 'icon.png') }); n.on('click', () => { show(); win.webContents.send('openItem', id) }); n.show() });
on('config', o => { st = { ...st, ...o };
  if (app.isPackaged && process.platform === 'linux') try { const f = path.join(app.getPath('home'), '.config/autostart/meserio.desktop'); if (o.autostart) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, `[Desktop Entry]\nType=Application\nName=Meserio\nExec="${process.execPath}" --hidden\n`) } else fs.rmSync(f, { force: true }) } catch {}
  if (app.isPackaged && process.platform !== 'linux') app.setLoginItemSettings({ openAtLogin: !!o.autostart, args: ['--hidden'] });
  globalShortcut.unregisterAll(); let ok = true; if (o.accel) { try { ok = globalShortcut.register(o.accel, openQuick) } catch { ok = false } }
  makeTray(); return ok });
on('version', () => app.getVersion());

// the browser button
const XD = P('Meserio browser'), XO = P('TaskBoard browser'), XS = path.join(__dirname, 'ext'), ext = require('./ext.js'), waitX = new Map(); let xn = 0, xs = null;
const rpc = (op, data) => new Promise((y, n) => { if (!win) return n(Error('closed')); const id = ++xn, to = setTimeout(() => { waitX.delete(id); n(Error('timeout')) }, 95000); waitX.set(id, v => { clearTimeout(to); waitX.delete(id); y(v) }); win.webContents.send('ext', { id, op, data }) });
on('extDone', (id, v) => { waitX.get(id)?.(v || {}) });
const askX = async () => { show(); const L = st.labels, r = await dialog.showMessageBox(win, { type: 'question', title: 'Meserio', message: L.xask || 'Connect the browser button?', buttons: [L.xyes || 'Allow', L.xno || 'Cancel'], defaultId: 1, cancelId: 1, noLink: true }); return r.response === 0 };
on('extInfo', () => xs?.count() || 0); on('extOff', () => xs?.clear());
on('extOpen', () => { ext.unpack(XS, XD); shell.showItemInFolder(XD); return true });

// the icon follows the job: window, taskbar and shortcuts
const LNK = () => { const a = app.getPath('appData'), d = [path.join(a, 'Microsoft/Windows/Start Menu/Programs'), app.getPath('desktop')]; try { const t = path.join(a, 'Microsoft/Internet Explorer/Quick Launch/User Pinned/TaskBar'); if (fs.existsSync(t)) d.push(t) } catch {} return d.flatMap(x => { try { return fs.readdirSync(x).filter(f => /^(Meserio|TaskBoard).*\.lnk$/i.test(f)).map(f => path.join(x, f)) } catch { return [] } }) };
const ico = l => { const h = Buffer.alloc(6 + 16 * l.length); h.writeUInt16LE(1, 2); h.writeUInt16LE(l.length, 4); let at = h.length; l.forEach(([s, b], i) => { const o = 6 + 16 * i; h[o] = h[o + 1] = s & 255; h.writeUInt16LE(1, o + 4); h.writeUInt16LE(32, o + 6); h.writeUInt32LE(b.length, o + 8); h.writeUInt32LE(at, o + 12); at += b.length }); return Buffer.concat([h, ...l.map(x => x[1])]) };
let iconNow = null, trayImg = null;
on('icon', (key, pngs) => { if (!/^\w{1,60}$/.test(key)) return; const D = P('icons'); fs.mkdirSync(D, { recursive: true }); let img, file = '';
  if (pngs) { const l = [256, 64, 48, 32, 16].map(s => [s, Buffer.from(String(pngs[s] || '').replace(/^data:image\/png;base64,/, ''), 'base64')]).filter(x => x[1].length > 60 && x[1].readUInt32BE(0) === 0x89504e47); if (l.length !== 5) return;
    img = nativeImage.createFromBuffer(l[0][1]); trayImg = nativeImage.createFromBuffer(l[1][1]); const w = process.platform === 'win32'; file = path.join(D, key + (w ? '.ico' : '.png')); if (!fs.existsSync(file)) fs.writeFileSync(file, w ? ico(l) : l[0][1]); iconNow = file }
  else { img = nativeImage.createFromPath(path.join(DIR, 'icon.png')); trayImg = img; iconNow = null }
  tray?.setImage(trayImg.resize({ width: process.platform === 'darwin' ? 18 : 32, height: process.platform === 'darwin' ? 18 : 32 }));
  if (process.platform === 'darwin') { app.dock?.setIcon(img); return true } win.setIcon(iconNow && process.platform === 'win32' ? iconNow : img);
  if (process.platform === 'win32' && app.isPackaged) { const ic = iconNow || process.execPath; try { win.setAppDetails({ appId: AUMID, appIconPath: ic, appIconIndex: 0, relaunchCommand: `"${process.execPath}"`, relaunchDisplayName: 'Meserio' }) } catch {} for (const l of LNK()) try { const o = shell.readShortcutLink(l); if (o.icon !== ic || o.target !== process.execPath) shell.writeShortcutLink(l, 'update', { target: process.execPath, icon: ic, iconIndex: 0, appUserModelId: AUMID }) } catch {} }
  if (process.platform === 'linux' && app.isPackaged) try { const src = '/usr/share/applications/meserio.desktop', dst = path.join(app.getPath('home'), '.local/share/applications/meserio.desktop'); if (fs.existsSync(src)) { if (iconNow) { const s = fs.readFileSync(src, 'utf8').replace(/^Icon=.*$/m, 'Icon=' + iconNow); if (!fs.existsSync(dst) || fs.readFileSync(dst, 'utf8') !== s) { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.writeFileSync(dst, s) } } else if (fs.existsSync(dst) && fs.readFileSync(dst, 'utf8').includes('meserio')) fs.unlinkSync(dst) } } catch {}
  return true });

// updates from GitHub Releases
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); return false };
let upd = null;
const LX = process.platform === 'linux', MAC = process.platform === 'darwin', DEB = LX && process.execPath.startsWith('/opt/');
on('updCheck', async repo => { if (!/^[\w.-]+\/[\w.-]+$/.test(repo || '')) return null; let j;
  try { const r = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'Meserio' } }); if (!r.ok) return false; j = await r.json() } catch { return false }
  const v = String(j.tag_name || '').replace(/^v/, ''), want = process.platform === 'win32' ? /setup.*\.exe$/i : MAC ? (process.arch === 'arm64' ? /mac.*(apple|arm64).*\.zip$/i : /mac.*(intel|x64).*\.zip$/i) : DEB ? /\.deb$/i : /linux.*\.tar\.gz$/i, a = (j.assets || []).find(x => want.test(x.name)); if (!/^\d+\.\d+\.\d+$/.test(v) || !a || !newer(v, app.getVersion())) return null;
  upd = { v, url: a.browser_download_url, dg: a.digest, size: a.size }; return { v, pw: DEB, page: `https://github.com/${repo}/releases/latest` } });
const run = (c, a) => new Promise((y, n) => { const p = spawn(c, a, { stdio: 'ignore' }); p.on('error', n); p.on('close', k => k ? n(Object.assign(Error(c + ' ' + k), { k })) : y()) });
// puts the new folder in place of the running one; if anything fails, the old one goes back
const swapIn = (fresh, cur) => { const old = cur + '.old'; fs.rmSync(old, { recursive: true, force: true }); fs.renameSync(cur, old); try { fs.renameSync(fresh, cur) } catch (e) { fs.renameSync(old, cur); throw e } };
let updating = false; on('updRun', async () => { if (updating) return 'no'; if (!upd || !app.isPackaged || !/^sha256:[0-9a-f]{64}$/.test(upd.dg || '') || !upd.url.startsWith('https://github.com/')) return 'fail'; updating = true; const say = (s, n) => win.webContents.send('upd', { s, n }); let T;
  try { T = fs.mkdtempSync(path.join(app.getPath('temp'), 'meserio-')); const f = path.join(T, process.platform === 'win32' ? `Meserio-Setup-${upd.v}.exe` : MAC ? 'a.zip' : DEB ? 'a.deb' : 'a.tar.gz'), r = await fetch(upd.url); if (!r.ok) throw Error('http ' + r.status);
    const h = crypto.createHash('sha256'), all = +r.headers.get('content-length') || upd.size || 0, o = fs.openSync(f, 'w'); let got = 0, last = -1; try { for await (const b of r.body) { fs.writeSync(o, b); h.update(b); got += b.length; const p = all ? Math.min(100, Math.floor(got * 100 / all)) : 0; if (p !== last) say('dl', last = p) } fs.fsyncSync(o) } finally { fs.closeSync(o) }
    if ('sha256:' + h.digest('hex') !== upd.dg) throw Error('sha256'); say('in', 100); const again = () => { quitting = true; app.relaunch({ execPath: process.execPath, args: process.argv.slice(1).filter(x => x !== '--hidden') }); app.quit(); return 'ok' };
    if (process.platform === 'win32') { spawn(f, ['/UPD'], { detached: true, stdio: 'ignore' }).unref(); quitting = true; setTimeout(() => app.quit(), 600); return 'ok' }
    if (DEB) { try { await run('pkexec', ['/usr/bin/dpkg', '-i', f]) } catch (e) { if (e.k === 126 || e.k === 127) { updating = false; return 'no' } throw e } fs.rmSync(T, { recursive: true, force: true }); return again() }
    const cur = MAC ? path.resolve(process.execPath, '../../..') : path.dirname(process.execPath); if (MAC && (!cur.endsWith('.app') || cur.includes('/AppTranslocation/'))) throw Error('place'); const N = cur + '.new'; fs.rmSync(N, { recursive: true, force: true }); fs.mkdirSync(N); try { await (MAC ? run('/usr/bin/ditto', ['-x', '-k', f, N]) : run('tar', ['xzf', f, '-C', N])); swapIn(path.join(N, MAC ? 'Meserio.app' : 'Meserio'), cur) } finally { fs.rmSync(N, { recursive: true, force: true }) } fs.rmSync(T, { recursive: true, force: true }); return again() }
  catch (e) { console.error('update', e.message); updating = false; if (T) try { fs.rmSync(T, { recursive: true, force: true }) } catch {} return 'fail' } });
// what an update leaves behind
if (app.isPackaged) setTimeout(() => { try { const c = MAC ? path.resolve(process.execPath, '../../..') : path.dirname(process.execPath); if (!DEB && process.platform !== 'win32') fs.rmSync(c + '.old', { recursive: true, force: true }); for (const n of fs.readdirSync(app.getPath('temp'))) if (/^meserio-\w{6}$/.test(n) && !updating) fs.rmSync(path.join(app.getPath('temp'), n), { recursive: true, force: true }) } catch {} }, 20000);

function openQuick() {
  if (quick && !quick.isDestroyed()) { quick.show(); quick.focus(); return }
  quick = new BrowserWindow({ width: 560, height: 92, frame: false, resizable: false, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: st.bg || '#15181a', webPreferences: { preload: path.join(__dirname, 'quick.js'), sandbox: true } });
  quick.loadURL('tb://app/quick.html?' + new URLSearchParams({ ph: st.labels.quick || 'Add…', bg: st.bg || '#15181a', ink: st.ink || '#fff', hot: st.hot || '#f0935a' }));
  quick.once('ready-to-show', () => quick.show()); quick.on('blur', () => quick?.close()); quick.on('closed', () => quick = null);
}
ipcMain.on('quick', (e, t) => { if (!quick || e.sender !== quick.webContents) return; if (typeof t === 'string' && t.trim()) win.webContents.send('quick', t.slice(0, 2000)); quick.close() });

const show = () => { if (!win) return; if (win.isMinimized()) win.restore(); win.show(); win.focus() };
function makeTray() {
  if (!st.tray) { tray?.destroy(); tray = null; return }
  if (!tray) { try { tray = new Tray(nativeImage.createFromPath(path.join(DIR, 'icon.png')).resize({ width: process.platform === 'darwin' ? 18 : 32, height: process.platform === 'darwin' ? 18 : 32 })) } catch { return } tray.on('click', show); tray.setToolTip('Meserio') }
  tray.setContextMenu(Menu.buildFromTemplate([{ label: st.labels.open || 'Open', click: show }, { label: st.labels.quick || 'Quick add', click: openQuick }, { type: 'separator' }, { label: st.labels.quit || 'Quit', click: () => { quitting = true; app.quit() } }]));
}
app.on('second-instance', show); app.on('activate', show);
app.on('before-quit', () => quitting = true);
app.on('will-quit', () => globalShortcut.unregisterAll());
app.whenReady().then(() => {
  if (process.env.TB_DATA && process.platform === 'linux') safeStorage.setUsePlainTextEncryption?.(true); // tests only
  protocol.handle('tb', r => { const u = new URL(r.url), f = path.normalize(path.join(DIR, decodeURIComponent(u.pathname))); if (u.host !== 'app' || !f.startsWith(DIR + path.sep)) return new Response('', { status: 404 }); return net.fetch(pathToFileURL(f).toString()) });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]) : null);
  if (process.platform === 'win32' && app.isPackaged) { const l = path.join(app.getPath('appData'), 'Microsoft/Windows/Start Menu/Programs/Meserio.lnk'); try { if (fs.existsSync(l)) shell.writeShortcutLink(l, 'update', { target: process.execPath, appUserModelId: 'com.davidpomparau.meserio' }) } catch {} }
  win = new BrowserWindow({ width: 1240, height: 840, minWidth: 380, minHeight: 520, show: false, backgroundColor: '#15181a', icon: path.join(DIR, 'icon.png'), title: 'Meserio', webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, backgroundThrottling: false, spellcheck: true } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/i.test(url)) shell.openExternal(url); return { action: 'deny' } });
  win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('tb://app/')) { e.preventDefault(); if (/^https?:/i.test(u)) shell.openExternal(u) } });
  win.webContents.session.setPermissionRequestHandler((w, p, cb, d) => cb(p === 'clipboard-sanitized-write' || p === 'media' && !(d.mediaTypes || []).includes('video')));
  win.webContents.on('context-menu', (e, p) => { if (p.isEditable || p.selectionText) Menu.buildFromTemplate([...p.dictionarySuggestions.slice(0, 4).map(s => ({ label: s, click: () => win.webContents.replaceMisspelling(s) })), { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }]).popup() });
  win.on('close', e => { if (!quitting && st.tray && tray) { e.preventDefault(); win.hide(); win.webContents.send('hidden') } });
  win.on('closed', () => { win = null; app.quit() });
  win.once('ready-to-show', () => { if (!process.argv.includes('--hidden')) win.show() });
  powerMonitor.on('lock-screen', () => win?.webContents.send('hidden'));
  for (const d of [XD, XO]) try { if (fs.existsSync(d)) ext.unpack(XS, d) } catch {} if (process.platform === 'linux') for (const f of ['.config/autostart/taskboard.desktop', '.local/share/applications/taskboard.desktop']) try { fs.unlinkSync(path.join(app.getPath('home'), f)) } catch {} try { xs = ext({ file: P('browsers.json'), rpc, confirm: process.env.TB_EXT ? async () => true : askX, version: app.getVersion(), lang: () => st.lang || '' }) } catch {}
  win.loadURL('tb://app/index.html');
});
