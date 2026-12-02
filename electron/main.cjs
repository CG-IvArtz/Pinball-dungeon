// App de escritorio: ventana del juego, guardado en disco y Steam (si está disponible).
const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const STEAM_APP_ID = Number(process.env.STEAM_APP_ID || 480); // 480 = app de pruebas de Valve; cambiar por el ID real
let steam = null;
try { steam = require('steamworks.js').init(STEAM_APP_ID); } catch (e) { console.log('Steam no disponible:', e.message); }

// Guardado en archivos: %APPDATA%/Pinball de mazmorra/saves/<clave>.json, con copia .bak
const SAVE_DIR = path.join(app.getPath('userData'), 'saves');
fs.mkdirSync(SAVE_DIR, { recursive: true });
const file = k => path.join(SAVE_DIR, String(k).replace(/[^\w.-]/g, '_') + '.json');
ipcMain.on('save:readAll', e => {
  const out = {};
  for (const f of fs.readdirSync(SAVE_DIR)) if (f.endsWith('.json')) { try { out[f.slice(0, -5)] = fs.readFileSync(path.join(SAVE_DIR, f), 'utf8'); } catch {} }
  e.returnValue = out;
});
ipcMain.on('save:write', (e, k, v) => {
  const f = file(k);
  try { if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak'); fs.writeFileSync(f + '.tmp', v); fs.renameSync(f + '.tmp', f); } catch (err) { console.error(err); }
  e.returnValue = true;
});
ipcMain.on('save:remove', (e, k) => { try { fs.rmSync(file(k), { force: true }); } catch {} e.returnValue = true; });

// Logros de Steam
ipcMain.on('steam:achievement', (_e, id) => { try { steam && steam.achievement.activate(id); } catch {} });
ipcMain.on('steam:available', e => { e.returnValue = !!steam; });

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 1024, minHeight: 600,
    backgroundColor: '#2a1838', title: 'Pinball de mazmorra', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: false },
  });
  Menu.setApplicationMenu(null);
  if (process.env.DEV_URL) win.loadURL(process.env.DEV_URL); else win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (i.type === 'keyDown' && i.key === 'F12' && process.env.DEV_URL) win.webContents.toggleDevTools();
  });
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
if (steam) require('steamworks.js').electronEnableSteamOverlay();
