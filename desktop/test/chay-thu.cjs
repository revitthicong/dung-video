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
  await p.click('[data-t=out]'); console.log('Card:', (await p.textContent('#panel p')).slice(0, 90)); await p.click('[data-t=scene]');
  await p.evaluate(async () => { const c = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 }), g = c.getContext('2d'), s = g.createLinearGradient(0, 0, 1280, 0); s.addColorStop(0, '#5a8fd8'); s.addColorStop(.5, '#a9c8ee'); s.addColorStop(1, '#5a8fd8'); g.fillStyle = s; g.fillRect(0, 0, 1280, 400); g.fillStyle = '#d8d4cc'; g.fillRect(0, 400, 1280, 320); g.fillStyle = '#c33'; g.fillRect(500, 200, 300, 400);
    for (let i = 0; i < 900; i++) { const a = i * 2.4, r = 90 * Math.sqrt(i / 900); g.fillStyle = i % 2 ? '#2f5a1e' : '#5c8a35'; g.fillRect(200 + r * Math.cos(a), 520 + r * Math.sin(a), 7, 7); } await __app.importImages([new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'canh.png')]); __app.P.clips.at(-1).move = 'still'; __app.P.clips.at(-1).fade = 0; });
  await p.click('#sgOn'); await p.click('#sgMk'); { const b = await p.locator('#stage').boundingBox(), X = v => b.x + b.width * v / 1280, Y = v => b.y + b.height * v / 720; await p.mouse.move(X(200), Y(520)); await p.mouse.down(); await p.mouse.move(X(300), Y(520), { steps: 4 }); await p.mouse.up(); }
  const shot = async t => { await p.evaluate(t => __app.seek(t), t); await p.waitForTimeout(400); return p.evaluate(() => { const s = document.getElementById('stage'), g = s.getContext('2d'), k = s.width / 1280, q = (x, y, w, h) => [...g.getImageData(x * k, y * k, w * k, h * k).data]; return { troi: q(100, 40, 300, 100), cay: q(150, 470, 100, 100), nha: q(520, 230, 260, 340), san: q(900, 480, 300, 200) }; }); }, s0 = await shot(1.2), s1 = await shot(4.6), df = k => s0[k].reduce((s, v, i) => s + Math.abs(v - s1[k][i]), 0) / s0[k].length;
  console.log('Làm sống ảnh:', ['troi', 'cay', 'nha', 'san'].map(k => k + ' ' + df(k).toFixed(3)).join(', ')); assert(df('troi') > .02 && df('cay') > .5, 'trời hoặc cây không động'); assert(df('nha') === 0 && df('san') === 0, 'công trình bị xê dịch');
  if (process.platform === 'win32') {
    const n = () => (require('child_process').execSync('tasklist /FI "IMAGENAME eq chrome.exe"').toString().match(/chrome\.exe/g) || []).length; assert.equal(n(), 0, 'Chrome đã chạy sẵn');
    await p.click('#goF'); await p.waitForTimeout(6000); assert(n() > 0, 'không mở được Chrome'); console.log('Mở web bằng Chrome: được');
  }
  await p.evaluate(() => document.getElementById('wSample').click()); await p.waitForFunction(() => __app.E && __app.P.clips.length > 1, null, { timeout: 60000 }); console.log('3D: chạy được');
  assert.deepEqual(errs, []); await a.evaluate(({ app }) => app.exit(0)).catch(() => { }); console.log('ĐẠT bản', want);
  if (process.platform === 'win32') try { require('child_process').execSync('taskkill /F /T /IM chrome.exe', { stdio: 'ignore' }); } catch { } // Chrome còn mở thì bước này không kết thúc
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
