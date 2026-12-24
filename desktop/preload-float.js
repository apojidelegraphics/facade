// The floating phone can read your profiles and nothing else.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('facadeLook', { get: () => ipcRenderer.invoke('float:get'), hasVideo: v => ipcRenderer.invoke('float:hasVideo', v), onChange: f => ipcRenderer.on('changed', () => f()) });
