/* Ngày sang đêm: nắn ảnh đêm khớp từng chi tiết với ảnh ngày, rồi làm ảnh ngày tối dần theo đúng độ sáng của ảnh đêm, sau cùng bật đèn.
   Trong suốt lúc trời tối chỉ có một ảnh sắc nét, nên không bị chồng hai hình. */
const cl = v => Math.min(1, Math.max(0, v)), soft = u => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); };
const newC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
function field(b, W, H) { // hướng nét, không kể chiều sáng tối, vì ô cửa ban đêm đổi từ tối sang sáng
  const [, g] = newC(W, H); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, L = new Float32Array(W * H), X = new Float32Array(W * H), Y = new Float32Array(W * H); for (let i = 0; i < L.length; i++) L[i] = Math.log(14 + d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, a = L[i + 1] - L[i - 1], c = L[i + W] - L[i - W], m = Math.hypot(a, c), k = Math.sqrt(m) / (m * m + 1e-5); X[i] = (a * a - c * c) * k; Y[i] = 2 * a * c * k; } return { X, Y, W, H };
}
function picks(f, n, R, gap) { // các mảng có nét theo nhiều hướng, rải đều
  const { X, Y, W, H } = f, P = []; for (let y = R + 2; y < H - R - 2; y += 2) for (let x = R + 2; x < W - R - 2; x += 2) { let e = 0, sx = 0, sy = 0; for (let v = -R; v <= R; v += 2) for (let u = -R; u <= R; u += 2) { const i = (y + v) * W + x + u, m = Math.hypot(X[i], Y[i]); e += m; sx += X[i]; sy += Y[i]; } P.push([e - Math.hypot(sx, sy) * .9, x, y]); }
  P.sort((a, b) => b[0] - a[0]); const out = [], cell = new Map(); for (const [, x, y] of P) { if (out.length >= n) break; const k = Math.floor(x / gap) + ',' + Math.floor(y / gap); if ((cell.get(k) || 0) >= 1) continue; cell.set(k, 1); out.push([x, y]); } return out;
}
function find(A, B, x, y, px, py, R, S) { // tìm mảng (x,y) của A trong B quanh (px,py), trả về vị trí lẻ và độ giống
  const W = A.W, H = A.H; let na = 0; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const i = (y + v) * W + x + u; na += A.X[i] ** 2 + A.Y[i] ** 2; } const n = 2 * S + 1, C = new Float32Array(n * n).fill(-1); let b = -1, bi = 0;
  for (let dy = -S; dy <= S; dy++) for (let dx = -S; dx <= S; dx++) { const cx = px + dx, cy = py + dy; if (cx < R + 1 || cy < R + 1 || cx >= W - R - 1 || cy >= H - R - 1) continue; let s = 0, nb = 0; for (let v = -R; v <= R; v++) { let i = (y + v) * W + x - R, j = (cy + v) * W + cx - R; for (let u = -R; u <= R; u++, i++, j++) { const p = B.X[j], q = B.Y[j]; s += A.X[i] * p + A.Y[i] * q; nb += p * p + q * q; } } s /= Math.sqrt(na * nb) + 1e-6; const k = (dy + S) * n + dx + S; C[k] = s; if (s > b) { b = s; bi = k; } }
  const ix = bi % n, iy = (bi - ix) / n, par = (a, m, c) => a < 0 || c < 0 ? 0 : Math.max(-.5, Math.min(.5, .5 * (a - c) / (a - 2 * m + c || 1))); if (b < 0) return null;
  return [px + ix - S + (ix > 0 && ix < n - 1 ? par(C[bi - 1], b, C[bi + 1]) : 0), py + iy - S + (iy > 0 && iy < n - 1 ? par(C[bi - n], b, C[bi + n]) : 0), b];
}
function affine(M) { // bình phương tối thiểu có trọng số: x' = a x + b y + c
  const s = Array.from({ length: 3 }, () => [0, 0, 0]), rx = [0, 0, 0], ry = [0, 0, 0]; for (const [x, y, u, v, w = 1] of M) { const p = [x, y, 1]; for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) s[i][j] += w * p[i] * p[j]; rx[i] += w * p[i] * u; ry[i] += w * p[i] * v; } }
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]), D = det(s); if (Math.abs(D) < 1e-9) return null; const sol = r => [0, 1, 2].map(k => det(s.map((q, i) => q.map((z, j) => j === k ? r[i] : z))) / D); return [sol(rx), sol(ry)];
}
const at = (T, x, y) => [T[0][0] * x + T[0][1] * y + T[0][2], T[1][0] * x + T[1][1] * y + T[1][2]];
function agree(M, tol) { // phép biến đổi được nhiều mảng đồng ý nhất
  let best = null, top = 0, z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647; if (M.length < 8) return null;
  for (let k = 0; k < 400; k++) { const s = [0, 1, 2].map(() => M[Math.floor(rnd() * M.length)]), T = affine(s); if (!T || Math.abs(T[0][0] - 1) > .12 || Math.abs(T[1][1] - 1) > .12 || Math.abs(T[0][1]) > .08 || Math.abs(T[1][0]) > .08) continue; let n = 0; for (const m of M) { const [u, v] = at(T, m[0], m[1]); if (Math.hypot(u - m[2], v - m[3]) < tol) n++; } if (n > top) { top = n; best = T; } }
  if (!best) return null; let I = []; for (let k = 0; k < 4; k++) { I = M.filter(m => { const [u, v] = at(best, m[0], m[1]); return Math.hypot(u - m[2], v - m[3]) < tol; }); if (I.length < 6) return null; best = affine(I) || best; } return { T: best, I };
}
const GX = 40, GY = 23, cache = new Map();
export function nightPair(day, night) { // day, night: ảnh; trả về { cv: ảnh đêm đã khớp, map: tỉ lệ sáng đêm/ngày }
  let m = cache.get(day); if (!m) cache.set(day, m = new Map()); if (m.has(night)) return m.get(night);
  const W1 = 240, H1 = Math.round(W1 * day.height / day.width), W2 = 960, H2 = H1 * 4; let A = field(day, W1, H1), B = field(night, W1, H1), M = []; for (const [x, y] of picks(A, 170, 7, 11)) { const r = find(A, B, x, y, x, y, 7, 9); if (r && r[2] > .35) M.push([x, y, r[0], r[1]]); }
  const g1 = agree(M, 1.8), T0 = g1 && g1.I.length >= Math.max(12, M.length * .3) ? g1.T : [[1, 0, 0], [0, 1, 0]]; A = field(day, W2, H2); B = field(night, W2, H2); M = [];
  for (const [x, y] of picks(A, 420, 9, 26)) { const [u, v] = at(T0, x / 4, y / 4), r = find(A, B, x, y, Math.round(u * 4), Math.round(v * 4), 9, 7); if (r && r[2] > .42) M.push([x, y, r[0], r[1]]); }
  const g2 = agree(M, 5), ok = !!g2 && g2.I.length >= 24, T = ok ? g2.T : [[1, 0, 0], [0, 1, 0]]; let I = ok ? g2.I.map(q => { const [u, v] = at(T, q[0], q[1]); return [q[0], q[1], q[2] - u, q[3] - v]; }) : [];
  // độ lệch riêng từng vùng, trung bình theo các mảng ở gần
  const NX = 33, NY = 19, dx = new Float32Array(NX * NY), dy = new Float32Array(NX * NY), sg = 70; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = i / (NX - 1) * W2, y = j / (NY - 1) * H2; let s = .6, a = 0, b = 0; for (const q of I) { const w = Math.exp(-((q[0] - x) ** 2 + (q[1] - y) ** 2) / (2 * sg * sg)); s += w; a += w * q[2]; b += w * q[3]; } dx[j * NX + i] = a / s; dy[j * NX + i] = b / s; }
  const W = day.width, H = day.height, [cv, g] = newC(W, H); g.imageSmoothingQuality = 'high'; g.drawImage(night, 0, 0, W, H);
  if (ok) { const src = g.getImageData(0, 0, W, H), S = new Uint32Array(src.data.buffer), s8 = src.data, out = g.createImageData(W, H), o = out.data, kx = W / W2, ky = H / H2; void S;
    for (let y = 0; y < H; y++) { const fy = y / (H - 1) * (NY - 1), j = Math.min(NY - 2, fy | 0), ty = fy - j; for (let x = 0; x < W; x++) { const fx = x / (W - 1) * (NX - 1), i = Math.min(NX - 2, fx | 0), tx = fx - i, k = j * NX + i, a = (1 - tx) * (1 - ty), b = tx * (1 - ty), c = (1 - tx) * ty, d = tx * ty, X = x / kx, Y = y / ky;
      let u = (T[0][0] * X + T[0][1] * Y + T[0][2] + dx[k] * a + dx[k + 1] * b + dx[k + NX] * c + dx[k + NX + 1] * d) * kx, v = (T[1][0] * X + T[1][1] * Y + T[1][2] + dy[k] * a + dy[k + 1] * b + dy[k + NX] * c + dy[k + NX + 1] * d) * ky; u = u < 0 ? 0 : u > W - 1.001 ? W - 1.001 : u; v = v < 0 ? 0 : v > H - 1.001 ? H - 1.001 : v;
      const ux = u | 0, vy = v | 0, p = u - ux, q = v - vy, n = (vy * W + ux) * 4, e = n + W * 4, z = (y * W + x) * 4, w0 = (1 - p) * (1 - q), w1 = p * (1 - q), w2 = (1 - p) * q, w3 = p * q; o[z] = s8[n] * w0 + s8[n + 4] * w1 + s8[e] * w2 + s8[e + 4] * w3; o[z + 1] = s8[n + 1] * w0 + s8[n + 5] * w1 + s8[e + 1] * w2 + s8[e + 5] * w3; o[z + 2] = s8[n + 2] * w0 + s8[n + 6] * w1 + s8[e + 2] * w2 + s8[e + 6] * w3; o[z + 3] = 255; } } g.putImageData(out, 0, 0); }
  // đêm tối hơn ngày bao nhiêu ở từng vùng, bỏ qua chỗ có đèn
  const K = 6, w = GX * K, h = GY * K, px = b => { const [, c] = newC(w, h); c.imageSmoothingQuality = 'high'; c.drawImage(b, 0, 0, w, h); return c.getImageData(0, 0, w, h).data; }, D = px(day), N = px(cv), raw = [0, 1, 2].map(() => new Float32Array(GX * GY));
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) for (let c = 0; c < 3; c++) { const R = []; for (let v = 0; v < K; v++) for (let u = 0; u < K; u++) { const n = ((j * K + v) * w + i * K + u) * 4 + c; R.push((N[n] + 3) / (D[n] + 3)); } R.sort((a, b) => a - b); raw[c][j * GX + i] = R[Math.floor(R.length * .3)]; }
  const map = raw.map(r => { const all = [...r].sort((a, b) => a - b), md = all[all.length >> 1]; let q = r.map(v => Math.min(1, Math.max(.05, Math.min(v, md * 2.2)))); for (let n = 0; n < 2; n++) q = q.map((_, k) => { const x = k % GX, y = (k - x) / GX; let s = 0, t = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = x + u, Y = y + v; if (X < 0 || Y < 0 || X >= GX || Y >= GY) continue; const e = (2 - Math.abs(u)) * (2 - Math.abs(v)); s += q[Y * GX + X] * e; t += e; } return s / t; }); return q; });
  const res = I.length ? I.map(q => Math.hypot(q[2], q[3])).sort((a, b) => a - b)[I.length >> 1] : null, r = { cv, map, ok, n: I.length, off: ok ? Math.hypot(...at(T, W2 / 2, H2 / 2).map((v, k) => v - [W2, H2][k] / 2)) * W / W2 : 0, res }; m.set(night, r); return r;
}
export function forgetNight() { cache.clear(); }

let small, sg, lay, lg, order;
export function dusk(g, W, H, a, b, u, pr, [x, y, w, h]) { // a: khung ngày, b: khung đêm, cùng góc máy; hộp là vị trí ảnh trong khung hình
  if (!small) { [small, sg] = newC(GX, GY); [lay, lg] = newC(1, 1); lg = lay.getContext('2d'); let z = 11; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, r = Float32Array.from({ length: GX * GY }, rnd); order = r.map((_, k) => { const i = k % GX, j = (k - i) / GX, p = r[Math.floor(j / 3) * GX + Math.floor(i / 3)]; return .75 * p + .25 * r[k]; }); }
  if (lay.width !== W || lay.height !== H) { lay.width = W; lay.height = H; } g.globalAlpha = 1; g.drawImage(a, 0, 0);
  const e = soft(u / .62) * .55 + cl(u / .62) ** 1.4 * .45, warm = Math.sin(Math.PI * cl(u / .5)) ** 2, I = sg.createImageData(GX, GY); // tối theo cấp số nhân, mắt thấy đều; nắng chiều ấm nhẹ ở giữa
  for (let k = 0; k < GX * GY; k++) { for (let c = 0; c < 3; c++) I.data[k * 4 + c] = 255 * pr.map[c][k] ** e * (1 - warm * [0, .07, .2][c]) + .5; I.data[k * 4 + 3] = 255; } sg.putImageData(I, 0, 0);
  g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'multiply'; g.drawImage(small, x, y, w, h); g.restore();
  if (u > .4) { for (let k = 0; k < GX * GY; k++) { I.data[k * 4] = I.data[k * 4 + 1] = I.data[k * 4 + 2] = 0; I.data[k * 4 + 3] = 255 * soft((u - .4 - .28 * order[k]) / .32) + .5; } sg.putImageData(I, 0, 0); lg.globalCompositeOperation = 'copy'; lg.imageSmoothingEnabled = true; lg.imageSmoothingQuality = 'high'; lg.drawImage(small, x, y, w, h); lg.globalCompositeOperation = 'source-in'; lg.drawImage(b, 0, 0); g.drawImage(lay, 0, 0); }
}
