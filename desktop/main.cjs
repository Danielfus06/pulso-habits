const { app, BrowserWindow, ipcMain, safeStorage, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { generateQuote } = require('./ai.cjs');
const { installedApps } = require('./apps.cjs');
let deviceAppIds = new Set();
const urls = { instagram: 'https://www.instagram.com/', tiktok: 'https://www.tiktok.com/', youtube: 'https://www.youtube.com/' };
let gate = null;
app.setName('Pulso');
if (process.env.PULSO_TEST_MODE === '1') app.setPath('userData', path.join(app.getPath('temp'), 'pulso-test-' + process.pid));
app.whenReady().then(() => {
  const keyFile = path.join(app.getPath('userData'), 'ai-key.enc');
  const readKey = () => { try { return safeStorage.decryptString(fs.readFileSync(keyFile)); } catch { return ''; } };
  ipcMain.handle('status', () => ({ hasKey: !!readKey(), platform: 'windows' }));
  ipcMain.handle('list-apps', async () => { try { const apps = await installedApps(); deviceAppIds = new Set(apps.map(x=>x.id)); return { apps }; } catch(error) { return { error: error.message }; } });
  ipcMain.handle('save-key', (_, key) => {
    if (typeof key !== 'string' || key.length > 500) throw new Error('Clave no válida.');
    if (!key.trim()) { if (fs.existsSync(keyFile)) fs.unlinkSync(keyFile); return { hasKey: false }; }
    if (!safeStorage.isEncryptionAvailable()) throw new Error('Windows no permite guardar la clave de forma segura.');
    fs.writeFileSync(keyFile, safeStorage.encryptString(key.trim())); return { hasKey: true };
  });
  ipcMain.handle('quote', async (_, payload) => { try { return await generateQuote(readKey(), payload); } catch (error) { return { error: error.message }; } });
  ipcMain.handle('begin-gate', async (_, id) => {
    if (!urls[id] && !deviceAppIds.has(id)) { const apps = await installedApps(); deviceAppIds = new Set(apps.map(x=>x.id)); }
    if (!urls[id] && !deviceAppIds.has(id)) throw new Error('Esta app ya no está disponible. Actualiza la lista de aplicaciones.');
    gate = { id, deadline: Date.now() + 60000, readyAt: performance.now() + 60000 }; return gate.deadline;
  });
  ipcMain.handle('cancel-gate', () => { gate = null; });
  ipcMain.handle('open-app', async (_, id) => {
    if (!gate || gate.id !== id || performance.now() < gate.readyAt) return { error: 'Espera a que termine el minuto.' };
    gate = null;
    if (urls[id]) { await shell.openExternal(urls[id]); return { ok: true }; }
    return { ok: true, simulated: true };
  });
  const win = new BrowserWindow({ width: 1370, height: 960, minWidth: 390, minHeight: 660, show: process.env.PULSO_TEST_MODE !== '1', title: 'Pulso', backgroundColor: '#f7f8fa', autoHideMenuBar: true, icon: path.join(__dirname, '../assets/icon.ico'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.loadFile(path.join(__dirname, '../web/index.html'));
});
app.on('window-all-closed', () => app.quit());
