// Mở app đã cài trên Windows, thêm ảnh, xuất MP4 và mở phần 3D.
const { _electron } = require('playwright-core'), path = require('path'), fs = require('fs'), os = require('os'), assert = require('assert');
(async () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'dv-')), want = require('../../package.json').version, exe = process.env.DV_EXE || require('./tim.cjs').exe();
  const a = await _electron.launch({ executablePath: exe, args: process.env.DV_ARGS ? process.env.DV_ARGS.split('|') : [] }), p = await a.firstWindow(); p.on('dialog', () => { }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.waitForFunction(() => window.__app); assert.equal(await p.getAttribute('meta[name=dung-video-version]', 'content'), want); if (!process.env.DV_ARGS) assert.equal(await a.evaluate(({ app }) => app.getVersion()), want);
  const title = await a.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getTitle()); assert(title.includes('Bản ' + want), title); assert.equal(await p.textContent('#ver'), 'Bản ' + want); console.log('Tiêu đề:', title);
  await a.evaluate(({ session, dialog }, out) => { dialog.showMessageBox = async () => ({ response: 1 }); session.defaultSession.on('will-download', (_, i) => i.setSavePath(out + '/' + i.getFilename())); }, out);
  await p.setInputFiles('#fImg', path.join(__dirname, '..', 'icon.png')); await p.waitForFunction(() => __app.P.clips.length === 1);
  await p.evaluate(() => { __app.P.clips[0].dur = 1; __app.P.height = 360; __app.P.fps = 10; }); await p.click('#bExport');
  await p.waitForFunction(() => /xuất|lỗi|không/i.test(document.getElementById('toast').textContent), null, { timeout: 90000 }); console.log(await p.textContent('#toast')); await p.waitForTimeout(1500);
  const mp4 = fs.readdirSync(out).find(f => f.endsWith('.mp4')); assert(mp4, 'không có file MP4'); assert(fs.statSync(path.join(out, mp4)).size > 5000, 'MP4 rỗng'); console.log('MP4:', mp4);
  assert(await p.evaluate(() => __app.dirty())); await p.click('#bSave'); await p.waitForTimeout(1500); assert(!await p.evaluate(() => __app.dirty())); assert(fs.readdirSync(out).some(f => f.endsWith('.json')), 'không lưu được dự án');
  if (process.platform === 'win32') {
    const n = () => (require('child_process').execSync('tasklist /FI "IMAGENAME eq chrome.exe"').toString().match(/chrome\.exe/g) || []).length; assert.equal(n(), 0, 'Chrome đã chạy sẵn');
    await p.click('#goF'); await p.waitForTimeout(6000); assert(n() > 0, 'không mở được Chrome'); console.log('Mở web bằng Chrome: được');
  }
  await p.evaluate(() => document.getElementById('wSample').click()); await p.waitForFunction(() => __app.E && __app.P.clips.length > 1, null, { timeout: 60000 }); console.log('3D: chạy được');
  assert.deepEqual(errs, []); await a.evaluate(({ app }) => app.exit(0)).catch(() => { }); console.log('ĐẠT bản', want);
  if (process.platform === 'win32') try { require('child_process').execSync('taskkill /F /T /IM chrome.exe', { stdio: 'ignore' }); } catch { } // Chrome còn mở thì bước này không kết thúc
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
