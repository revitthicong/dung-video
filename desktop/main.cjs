const { app, BrowserWindow, Menu, dialog, shell, session } = require('electron'), fs = require('fs'), path = require('path');
const feed = require('./package.json').updateFeed || null; // nơi app hỏi bản mới
const bundled = path.join(__dirname, 'app.html'), local = () => path.join(app.getPath('userData'), 'app.html');
const verOf = f => { try { return (fs.readFileSync(f, 'utf8').slice(0, 4000).match(/<meta name="dung-video-version" content="(\d+\.\d+\.\d+)"/) || [])[1] || null; } catch { return null; } };
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const page = () => { const l = verOf(local()); return l && newer(l, verOf(bundled)) ? local() : bundled; };
app.commandLine.appendSwitch('force_high_performance_gpu'); // máy có hai card thì dùng card rời
app.commandLine.appendSwitch('enable-unsafe-swiftshader'); // không có card hoặc driver lỗi thì dựng 3D bằng CPU, chậm nhưng vẫn chạy
// Mở web bằng Google Chrome nếu máy có, không thì dùng trình duyệt mặc định
const chrome = () => process.platform !== 'win32' ? null : [process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean).map(d => path.join(d, 'Google', 'Chrome', 'Application', 'chrome.exe')).find(f => fs.existsSync(f));
function openWeb(u) { const c = chrome(); if (!c) return shell.openExternal(u); const p = require('child_process').spawn(c, [u], { detached: true, stdio: 'ignore' }); p.on('error', () => shell.openExternal(u)); p.unref(); }
let win; const say = (message, detail, type = 'info') => dialog.showMessageBox(win, { type, title: 'Dựng video dự án', message, detail, buttons: ['Đóng'] });
async function fromFile() {
  const r = await dialog.showOpenDialog(win, { title: 'Chọn file DungVideo.html mới', filters: [{ name: 'Bản cập nhật', extensions: ['html'] }], properties: ['openFile'] }); if (r.canceled) return;
  const v = verOf(r.filePaths[0]), cur = verOf(page()); if (!v) return say('File này không phải bản cập nhật của app.', '', 'error'); if (!newer(v, cur)) return say(`Bạn đang dùng bản ${cur}, file này là bản ${v}.`, 'Không cần cập nhật.');
  fs.copyFileSync(r.filePaths[0], local()); const a = await dialog.showMessageBox(win, { type: 'question', message: `Đã cập nhật lên bản ${v}.`, detail: 'Mở lại app để dùng. Hãy lưu dự án trước nếu đang làm dở.', buttons: ['Mở lại ngay', 'Để sau'], cancelId: 1 }); if (!a.response) win.loadFile(page());
}
let up; function online(manual) {
  if (!feed) return manual && say('Chưa có nơi tải bản mới qua mạng.', 'Dùng “Cập nhật từ file” với file DungVideo.html mới.'); if (!app.isPackaged) return;
  if (!up) { up = require('electron-updater').autoUpdater; up.setFeedURL(feed); up.on('error', e => { if (up.manual) say('Không kiểm tra được bản mới.', String(e.message || e).slice(0, 300), 'error'); }); up.on('update-not-available', () => up.manual && say('Bạn đang dùng bản mới nhất.')); up.on('update-downloaded', async i => { const a = await dialog.showMessageBox(win, { type: 'question', message: `Đã tải xong ${i.releaseName || 'bản ' + i.version}.`, detail: 'Nếu chọn Để sau, bản mới sẽ tự cài khi bạn đóng app.', buttons: ['Cài và mở lại', 'Để sau'], defaultId: 1, cancelId: 1 }); if (a.response) return;
    if (await win.webContents.executeJavaScript('__app.dirty()').catch(() => false)) return say('Dự án có thay đổi chưa lưu.', 'Hãy lưu dự án rồi đóng app, bản mới sẽ tự cài.'); up.quitAndInstall(true, true); }); }
  up.manual = manual; up.checkForUpdates().catch(() => { });
}
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(() => {
    require('./thu-muc.cjs')(() => win);
    session.defaultSession.setPermissionRequestHandler((_, p, cb) => cb(['clipboard-sanitized-write', 'fullscreen'].includes(p)));
    session.defaultSession.on('will-download', (_, i) => i.once('done', (_, st) => { if (st !== 'completed' && i.getMimeType() === 'application/json' && win) win.webContents.executeJavaScript('__app.unsaved()').catch(() => { }); })); // bấm Huỷ lúc lưu thì vẫn tính là chưa lưu
    win = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, backgroundColor: '#1b1c1d', title: 'Dựng video dự án', icon: path.join(__dirname, 'icon.png'), webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.cjs'), backgroundThrottling: false } }); win.maximize();
    const c = win.webContents, ext = u => { if (/^https:\/\//.test(u)) openWeb(u); };
    c.setWindowOpenHandler(({ url }) => { ext(url); return { action: 'deny' }; }); c.on('will-navigate', (e, u) => { e.preventDefault(); ext(u); });
    c.on('will-prevent-unload', e => { if (dialog.showMessageBoxSync(win, { type: 'warning', message: 'Đóng app khi chưa lưu?', detail: 'Những thay đổi chưa lưu sẽ mất.', buttons: ['Ở lại', 'Vẫn đóng'], defaultId: 0, cancelId: 0 }) === 1) e.preventDefault(); });
    c.on('render-process-gone', async () => { await say('App vừa gặp sự cố và sẽ mở lại.', '', 'error'); win.loadFile(page()); });
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      { label: 'Phần mềm', submenu: [{ label: 'Cập nhật từ file…', click: fromFile }, { label: 'Kiểm tra bản mới qua mạng', click: () => online(true) }, { type: 'separator' }, { label: 'Phiên bản', click: () => say(win.getTitle()) }, { role: 'quit', label: 'Thoát' }] },
      { label: 'Sửa', submenu: [{ role: 'cut', label: 'Cắt' }, { role: 'copy', label: 'Chép' }, { role: 'paste', label: 'Dán' }, { role: 'selectAll', label: 'Chọn hết' }] },
      { label: 'Xem', submenu: [{ role: 'togglefullscreen', label: 'Toàn màn hình' }, { role: 'zoomIn', label: 'Phóng to' }, { role: 'zoomOut', label: 'Thu nhỏ' }, { role: 'resetZoom', label: 'Cỡ gốc' }] }]));
    win.loadFile(page()); setTimeout(() => online(false), 8000);
  });
  app.on('window-all-closed', () => app.quit());
}
