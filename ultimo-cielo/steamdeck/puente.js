// Lo único que la página ve de fuera: el estado del mando y cómo salir.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('deckHid', { alRecibir: cb => { ipcRenderer.on('mando', (_, e) => cb(e)); }, salir: () => ipcRenderer.send('salir') });
