// Ghép ảnh Flow với ảnh gốc theo đường nét, không theo màu, vì Flow đổi màu và ánh sáng nhưng giữ góc nhìn.
const W = 96, H = 54;
export function sketch(bmp) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(W / bmp.width, H / bmp.height), w = bmp.width * k, h = bmp.height * k; g.imageSmoothingQuality = 'high'; g.drawImage(bmp, (W - w) / 2, (H - h) / 2, w, h);
  const d = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H), e = new Float32Array(W * H * 2); for (let i = 0; i < L.length; i++) L[i] = Math.log(12 + d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, a = L[i + 1] - L[i - 1], b = L[i + W] - L[i - W], m = Math.hypot(a, b), f = Math.sqrt(m) / (m + 1e-3); e[i * 2] = a * f; e[i * 2 + 1] = b * f; } return e;
}
export function alike(a, b) { // 0..1, cho lệch vài điểm ảnh
  let best = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { let s = 0, p = 0, q = 0; for (let y = 4; y < H - 4; y++) for (let x = 4; x < W - 4; x++) { const i = (y * W + x) * 2, j = ((y + dy) * W + x + dx) * 2; for (let k = 0; k < 2; k++) { s += a[i + k] * b[j + k]; p += a[i + k] ** 2; q += b[j + k] ** 2; } } best = Math.max(best, s / Math.sqrt(p * q || 1)); } return best;
}
/* So theo chi tiết công trình: chọn các mảng nhỏ nhiều nét ở ảnh gốc, tìm lại từng mảng trong ảnh Flow rồi đếm số mảng cùng dời theo một hướng.
   Cây, cỏ, xe được thêm vào chỉ làm mất vài mảng nên vẫn nhận ra góc. */
const BW = 192, BH = 108, R = 5, S = 11;
export function detail(bmp) {
  const c = document.createElement('canvas'); c.width = BW; c.height = BH; const g = c.getContext('2d', { willReadFrequently: true }), k = Math.max(BW / bmp.width, BH / bmp.height), w = bmp.width * k, h = bmp.height * k; g.imageSmoothingQuality = 'high'; g.drawImage(bmp, (BW - w) / 2, (BH - h) / 2, w, h);
  const d = g.getImageData(0, 0, BW, BH).data, L = new Float32Array(BW * BH), X = new Float32Array(BW * BH), Y = new Float32Array(BW * BH), N = new Float32Array(BW * BH); for (let i = 0; i < L.length; i++) L[i] = Math.log(16 + d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
  for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) { const i = y * BW + x, a = L[i + 1] - L[i - 1], b = L[i + BW] - L[i - BW], m = Math.sqrt(Math.hypot(a, b)) + 1e-3; X[i] = a / m; Y[i] = b / m; }
  const P = []; for (let y = R + 1; y < BH - R - 1; y++) for (let x = R + 1; x < BW - R - 1; x++) { let n = 0, xx = 0, yy = 0, xy = 0; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const i = (y + v) * BW + x + u, a = X[i], b = Y[i]; xx += a * a; yy += b * b; xy += a * b; } n = xx + yy; N[y * BW + x] = Math.sqrt(n); if ((x + y) % 2 === 0) P.push([(n - Math.sqrt((xx - yy) ** 2 + 4 * xy * xy)) / 2, x, y]); }
  P.sort((a, b) => b[0] - a[0]); const pick = [], used = new Uint8Array(BW * BH); for (const [q, x, y] of P) { if (pick.length >= 160 || q < .15) break; if (used[y * BW + x]) continue; pick.push([x, y]); for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const yy = y + v, xx = x + u; if (yy >= 0 && yy < BH && xx >= 0 && xx < BW) used[yy * BW + xx] = 1; } } return { X, Y, N, pick };
}
export function votes(a, b) { // số mảng khớp cùng một phép dời và phóng nhẹ, trên tổng số mảng
  const M = []; for (const [x, y] of a.pick) { let best = 0, bx = 0, by = 0; const na = a.N[y * BW + x]; for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) { const X = x + dx, Y = y + dy; if (X < R + 1 || Y < R + 1 || X >= BW - R - 1 || Y >= BH - R - 1) continue; const nb = b.N[Y * BW + X]; if (nb < na * .3) continue; let s = 0; for (let v = -R; v <= R; v++) { let i = (y + v) * BW + x - R, j = (Y + v) * BW + X - R; for (let u = 0; u <= 2 * R; u++, i++, j++) s += a.X[i] * b.X[j] + a.Y[i] * b.Y[j]; } s /= na * nb; if (s > best) { best = s; bx = dx; by = dy; } } if (best > .45) M.push([x - BW / 2, y - BH / 2, bx, by]); }
  let top = 0; for (const z of [-.06, -.03, 0, .03, .06]) for (const [x, y, u, v] of M) { const ox = u - x * z, oy = v - y * z; let n = 0; for (const m of M) if (Math.abs(m[2] - m[0] * z - ox) <= 1.6 && Math.abs(m[3] - m[1] * z - oy) <= 1.6) n++; if (n > top) top = n; } return a.pick.length ? top / a.pick.length : 0;
}
const num = (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true });
const stem = n => n.replace(/\.[a-z0-9]+$/i, '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
// Trả về danh sách góc: { goc, flows: [{ f, s, by }] } xếp theo tên ảnh gốc; ảnh Flow không khớp góc nào thì goc = null.
// Thứ tự ưu tiên: người dùng tự gán, tên file trùng tên ảnh gốc, rồi so chi tiết công trình.
const seen = new Map();
export async function pair(goc, flow, fixed = {}, tick) {
  const G = [...goc].sort(num).map(g => ({ goc: g, flows: [] })), alone = []; let t = performance.now(), n = 0;
  for (const f of [...flow].sort(num)) {
    n++; const at = fixed[f.name]; let b = null, s = 0, by = '';
    if (at === '') by = 'tay'; else if (at && (b = G.find(g => g.goc.name === at))) by = 'tay';
    if (!by) { const q = stem(f.name); b = G.filter(g => { const k = stem(g.goc.name); return k && (q === k || q.startsWith(k + ' ')); }).sort((x, y) => stem(y.goc.name).length - stem(x.goc.name).length)[0] || null; if (b) by = 'ten'; }
    if (!by) { let s2 = 0; for (const g of G) { const k = g.goc.key + '>' + f.key; let v = seen.get(k); if (v == null) { v = votes(g.goc.dt, f.dt); seen.set(k, v); if (performance.now() - t > 60) { if (tick?.(n, flow.length) === false) return null; await new Promise(r => setTimeout(r)); t = performance.now(); } } if (v > s) { s2 = s; s = v; b = g; } else if (v > s2) s2 = v; } if (s >= .2 || s >= .11 && s >= s2 * 1.8) by = 'hinh'; else b = null; }
    (b ? b.flows : (alone.push({ goc: null, flows: [] }), alone.at(-1).flows)).push({ f, s, by });
  }
  for (const g of G) g.flows.sort((a, b) => b.f.time - a.f.time); return [...G, ...alone];
}
