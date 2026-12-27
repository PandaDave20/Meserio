const { contextBridge, ipcRenderer: r } = require('electron');
const api = {};
for (const n of ['load', 'save', 'fileGet', 'filePut', 'fileDel', 'backups', 'backupGet', 'exportTo', 'openFile', 'open', 'keySet', 'keyHas', 'login', 'logout', 'aiBase', 'ai', 'aiStop', 'notify', 'icon', 'config', 'version', 'updCheck', 'updRun', 'extDone', 'extInfo', 'extOff', 'extOpen']) api[n] = (...a) => r.invoke(n, ...a);
api.saveSync = s => r.sendSync('saveSync', s);
api.on = (n, f) => { if (['quick', 'openItem', 'hidden', 'ext', 'upd'].includes(n)) { if (n === 'upd') r.removeAllListeners(n); r.on(n, (e, x) => f(x)) } };
contextBridge.exposeInMainWorld('tbHost', api);
