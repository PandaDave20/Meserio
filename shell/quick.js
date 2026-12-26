const { contextBridge, ipcRenderer: r } = require('electron');
contextBridge.exposeInMainWorld('q', { send: t => r.send('quick', t) });
