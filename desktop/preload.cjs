const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('desktop', {
  status: () => ipcRenderer.invoke('status'),
  listApps: () => ipcRenderer.invoke('list-apps'),
  saveKey: key => ipcRenderer.invoke('save-key', key),
  generateQuote: payload => ipcRenderer.invoke('quote', payload),
  beginGate: app => ipcRenderer.invoke('begin-gate', app),
  cancelGate: () => ipcRenderer.invoke('cancel-gate'),
  openApp: app => ipcRenderer.invoke('open-app', app)
});
