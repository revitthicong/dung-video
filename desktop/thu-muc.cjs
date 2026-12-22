// Hai thư mục của dự án: ảnh gốc (goc) và ảnh đã làm thật trên Flow (flow). Chỉ đọc ảnh, không sửa hay xoá gì.
const { app, ipcMain, dialog, shell } = require('electron'), fs = require('fs'), path = require('path');
const NAME = { goc: '1. Ảnh gốc', flow: '2. Ảnh Flow' }, IMG = /\.(jpe?g|png|webp)$/i, store = () => path.join(app.getPath('userData'), 'thu-muc.json');
const load = () => { try { const d = JSON.parse(fs.readFileSync(store(), 'utf8')); return { goc: d.goc || null, flow: d.flow || null }; } catch { return { goc: null, flow: null }; } }, save = d => fs.writeFileSync(store(), JSON.stringify(d));
const key = k => { if (!Object.hasOwn(NAME, k)) throw new Error('Thư mục không hợp lệ'); return k; };
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).filter(f => f.isFile() && IMG.test(f.name) && !f.name.startsWith('.')).map(f => { const s = fs.statSync(path.join(dir, f.name)); return { name: f.name, time: Math.round(s.mtimeMs), size: s.size }; }).filter(f => f.size > 0);
const list = () => { const d = load(), out = {}; for (const k in NAME) { let fl = [], err = false; if (d[k]) try { fl = files(d[k]); } catch { err = true; } out[k] = { path: d[k], files: fl, err }; } return out; };
module.exports = win => {
  const on = (n, f) => ipcMain.handle(n, (e, ...a) => { if (e.sender !== win().webContents || !e.senderFrame.url.startsWith('file:')) throw new Error('Không được phép'); return f(...a); });
  on('fd:list', list);
  on('fd:pick', async k => { key(k); const d = load(), r = await dialog.showOpenDialog(win(), { title: k === 'goc' ? 'Chọn thư mục ảnh gốc' : 'Chọn thư mục ảnh Flow', defaultPath: d[k] || d.goc || d.flow || undefined, properties: ['openDirectory', 'createDirectory'] }); if (!r.canceled) { d[k] = r.filePaths[0]; save(d); } return list(); });
  on('fd:make', async name => {
    const r = await dialog.showOpenDialog(win(), { title: 'Chọn nơi đặt thư mục dự án', defaultPath: app.getPath('documents'), buttonLabel: 'Tạo ở đây', properties: ['openDirectory', 'createDirectory'] }); if (r.canceled) return list();
    const root = path.join(r.filePaths[0], String(name).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').replace(/[. ]+$/, '').trim().slice(0, 80) || 'Dự án'), d = {}; for (const k in NAME) { d[k] = path.join(root, NAME[k]); fs.mkdirSync(d[k], { recursive: true }); } save(d); return list();
  });
  on('fd:open', async k => { const p = load()[key(k)]; if (p) await shell.openPath(p); });
  on('fd:read', async (k, n) => { const p = load()[key(k)]; if (!p || path.basename(String(n)) !== n || !IMG.test(n)) throw new Error('Ảnh không hợp lệ'); return fs.promises.readFile(path.join(p, n)); });
};
