// Mở bản cũ đã cài, chờ app tự tải bản mới, đồng ý cài, rồi kiểm tra bản đang nằm trên máy.
const { _electron } = require('playwright-core'), { execFileSync } = require('child_process'), [, , cu, moi] = process.argv, wait = ms => new Promise(r => setTimeout(r, ms));
const ver = f => execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${f}').VersionInfo.ProductVersion`]).toString().trim();
(async () => {
  const exe = require('./tim.cjs').exe(), a = await _electron.launch({ executablePath: exe }); await a.firstWindow(); console.log('đang chạy', await a.evaluate(({ app }) => app.getVersion()), 'chờ', moi);
  await a.evaluate(({ dialog }) => { global.msg = []; dialog.showMessageBox = async (w, o) => { global.msg.push(o.message); return { response: 0 }; }; });
  const closed = new Promise(r => a.on('close', () => r(true))); if (!await Promise.race([closed, wait(180000).then(() => false)])) throw new Error('App không tự cập nhật: ' + JSON.stringify(await a.evaluate(() => global.msg)));
  for (let i = 0; i < 60; i++) { await wait(2000); try { const v = ver(exe); if (v.startsWith(moi)) { console.log('ĐẠT', cu, '->', v); process.exit(0); } } catch { } } throw new Error('Sau khi cài vẫn là bản ' + ver(exe));
})().catch(e => { console.error(e); process.exit(1); });
