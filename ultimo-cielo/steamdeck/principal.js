// Ventana del juego en la Steam Deck. Sirve los ficheros con un protocolo propio y pasa el mando completo a la página.
const { app, BrowserWindow, protocol, net, powerSaveBlocker, ipcMain } = require('electron'), path = require('path'), { pathToFileURL } = require('url'), { escucha } = require('./mando.js');
const RAIZ = path.join(__dirname, '..');
protocol.registerSchemesAsPrivileged([{ scheme: 'juego', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit();
app.whenReady().then(() => {
  protocol.handle('juego', r => { const p = path.normalize(path.join(RAIZ, decodeURIComponent(new URL(r.url).pathname))), f = p.endsWith(path.sep) ? path.join(p, 'index.html') : p; return f.startsWith(RAIZ + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 404 }); });
  const ventana = new BrowserWindow({ width: 1280, height: 800, fullscreen: !process.env.VENTANA, autoHideMenuBar: true, backgroundColor: '#0f2f3a', title: 'Último Cielo', webPreferences: { preload: path.join(__dirname, 'puente.js'), backgroundThrottling: false, spellcheck: false } });
  ventana.removeMenu(); ventana.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); ventana.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('juego://')) e.preventDefault(); });
  const ruta = process.env.ULTIMO_CIELO_HID, para = escucha(e => { if (!ventana.isDestroyed()) ventana.webContents.send('mando', e); }, { aviso: t => console.log(t), ...(ruta ? { rutas: () => [ruta] } : {}) });
  powerSaveBlocker.start('prevent-display-sleep'); ipcMain.on('salir', () => app.quit()); app.on('window-all-closed', () => { para(); app.quit(); });
  ventana.loadURL('juego://cielo/');
});
