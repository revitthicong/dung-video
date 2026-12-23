/* Các kiểu chuyển cảnh và hiệu ứng mở cảnh. a = cảnh cũ, b = cảnh mới (hai canvas cỡ khung hình), u = 0..1 */
export const TRANS = { auto: 'Điện ảnh êm (tự chọn)', fade: 'Hoà mờ', dip: 'Tối nhẹ rồi sáng lên', white: 'Loé sáng trắng', light: 'Vệt nắng ấm', blur: 'Nhoè nét rồi rõ', zoom: 'Lao tới', whip: 'Lia máy nhanh', slide: 'Trượt khung lớp', lines: 'Mành kiến trúc', iris: 'Mở khung từ giữa', wipe: 'Quét mềm', cut: 'Cắt thẳng' };
export const INTRO = { '': 'Không', sketch: 'Nét vẽ tay thành ảnh thật', blue: 'Bản vẽ xanh thành ảnh thật' };
// t: kiểu nối giữa hai ảnh khác nhau, lần lượt; same: nối hai cảnh cùng ảnh; k: hệ số thời lượng
export const STYLE = {
  em: { n: 'Điện ảnh êm', t: ['auto'], same: 'auto', fade: .9, k: 1, grade: .6 },
  sang: { n: 'Sang trọng: chậm, vệt nắng, khung điện ảnh', t: ['light', 'dip', 'blur'], same: 'auto', fade: 1.5, k: 1.15, grade: .75, bars: 1 },
  dong: { n: 'Năng động: nhịp nhanh, lao tới, lia máy', t: ['zoom', 'whip', 'slide'], same: 'zoom', fade: .7, k: .75, grade: .7 },
  ve: { n: 'Bản vẽ thành công trình', t: ['lines', 'iris'], same: 'auto', fade: 1.1, k: 1.1, grade: .6, intro: 'sketch' },
  xanh: { n: 'Kỹ thuật: bản vẽ xanh, mành trượt', t: ['slide', 'lines', 'iris'], same: 'auto', fade: .9, k: 1, grade: .65, intro: 'blue' },
};
const cl = v => Math.min(1, Math.max(0, v)), soft = u => { u = cl(u); return u * u * u * (u * (6 * u - 15) + 10); }, io = u => (u = cl(u), u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2);
const many = (g, n, f) => { for (let k = 0; k < n; k++) { g.globalAlpha = 1 / (k + 1); f(n > 1 ? k / (n - 1) - .5 : 0); } g.globalAlpha = 1; }; // chồng nhiều lần vẽ thành nhoè chuyển động
const scaled = (g, c, W, H, s) => { // s < 1: lấp mép bằng ảnh soi gương
  const w = W * s, h = H * s, x = (W - w) / 2, y = (H - h) / 2; if (s < 1) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (i || j) { g.save(); g.translate(x + i * w + (i ? w / 2 : 0), y + j * h + (j ? h / 2 : 0)); g.scale(i ? -1 : 1, j ? -1 : 1); g.drawImage(c, i ? -w / 2 : 0, j ? -h / 2 : 0, w + .6, h + .6); g.restore(); } g.drawImage(c, x, y, w, h); };
export function mix(g, W, H, a, b, u, kind) {
  g.save(); g.globalAlpha = 1;
  if (kind === 'white') { const m = u < .5; g.drawImage(m ? a : b, 0, 0); g.globalAlpha = m ? soft(u / .48) : 1 - soft((u - .5) / .5); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); }
  else if (kind === 'light') { g.drawImage(a, 0, 0); g.globalAlpha = soft((u - .36) / .28); g.drawImage(b, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'screen'; const k = 1.15 * Math.sin(Math.PI * cl(u)) ** 1.3; for (const [px, py, r, c, v] of [[-.2 + 1.4 * u, .15, .75, '255,176,84', .95], [1.15 - 1.1 * u, .9, .6, '255,120,60', .55], [-.1 + 1.2 * u, .5, .35, '255,238,205', .8]]) { const q = g.createRadialGradient(px * W, py * H, 0, px * W, py * H, r * W); q.addColorStop(0, `rgba(${c},${Math.min(1, v * k)})`); q.addColorStop(.5, `rgba(${c},${v * k * .35})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, W, H); } }
  else if (kind === 'blur') { const R = W / 38, f = (c, r, al) => { const s = 1 + 3 * r / W * 1.4; g.globalAlpha = al; g.filter = r > .3 ? `blur(${r.toFixed(2)}px)` : 'none'; g.drawImage(c, W * (1 - s) / 2, H * (1 - s) / 2, W * s, H * s); }; const k = soft((u - .32) / .36); if (k < 1) f(a, R * soft(u / .5), 1); if (k > 0) f(b, R * (1 - soft((u - .45) / .55)), k); g.filter = 'none'; }
  else if (kind === 'zoom') { const e = io(u), v = io(u + .02) - io(u - .02); if (u < .5) { const s = 1 + 1.7 * e; many(g, Math.min(22, 1 + Math.round(v * 140)), d => scaled(g, a, W, H, s * (1 + d * v * 1.8 + v * .9))); } else { const s = 1 - .55 * (1 - e); many(g, Math.min(16, 1 + Math.round(v * 100)), d => scaled(g, b, W, H, s * (1 + d * v * 1.4))); } }
  else if (kind === 'whip') { const e = io(u), v = io(u + .018) - io(u - .018); many(g, Math.min(36, 1 + Math.round(v * 260)), d => { const x = Math.round((-e + d * v * 1.1) * W); g.drawImage(a, x, 0); g.drawImage(b, x + W, 0); if (x > 0) g.drawImage(a, 0, 0, 2, H, 0, 0, x, H); if (x < -W) g.drawImage(b, W - 2, 0, 2, H, x + 2 * W, 0, -x - W, H); }); }
  else if (kind === 'slide') { const e = soft(u), x = (1 - e) * W; g.drawImage(a, -.28 * W * e, 0); g.fillStyle = `rgba(0,0,0,${.45 * e})`; g.fillRect(0, 0, x, H); const q = g.createLinearGradient(x - W * .06, 0, x, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = q; g.fillRect(x - W * .06, 0, W * .06, H); g.beginPath(); g.rect(x, 0, W, H); g.clip(); g.drawImage(b, x * .28, 0); }
  else if (kind === 'lines') { const N = W > H ? 14 : 8, w = W / N; g.drawImage(a, 0, 0); for (let i = 0; i < N; i++) { const e = soft((u - i / N * .5) / .5); if (e <= 0) continue; const x = Math.round(i * w), x1 = Math.round((i + 1) * w), k = (x1 - x) * e; g.drawImage(b, x, 0, k, H, x, 0, k, H); if (e < 1) { g.fillStyle = `rgba(0,0,0,${.35 * (1 - e)})`; g.fillRect(x, 0, k, H); g.fillStyle = `rgba(255,255,255,${.75 * Math.sin(Math.PI * e)})`; g.fillRect(x + k - W / 960, 0, W / 960, H); } } }
  else if (kind === 'iris') { const e = soft(u), s = 1.14 - .14 * e; g.drawImage(a, W * -.03 * e, H * -.03 * e, W * (1 + .06 * e), H * (1 + .06 * e)); g.fillStyle = `rgba(0,0,0,${.5 * e})`; g.fillRect(0, 0, W, H); const k = e, w = W * k, h = H * Math.min(1, k * 1.0), x = (W - w) / 2, y = (H - h) / 2; if (w > 1) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(b, W * (1 - s) / 2, H * (1 - s) / 2, W * s, H * s); g.restore(); g.strokeStyle = `rgba(255,255,255,${.9 * cl((1 - e) * 4)})`; g.lineWidth = W / 640; g.strokeRect(x, y, w, h); } }
  g.restore();
}
export const isMix = k => /^(white|light|blur|zoom|whip|slide|lines|iris)$/.test(k);

/* ---------- mở cảnh: nét vẽ hiện dần, rồi thành ảnh thật ---------- */
const arts = new WeakMap(), PAPER = { sketch: [244, 241, 234], blue: [16, 48, 84] }, INK = { sketch: [44, 48, 54], blue: [214, 233, 250] };
function art(bmp, kind) {
  let m = arts.get(bmp); if (!m) arts.set(bmp, m = {}); if (m[kind]) return m[kind];
  const s = Math.min(1, 1920 / bmp.width), w = Math.round(bmp.width * s), h = Math.round(bmp.height * s), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }); g.filter = 'blur(1.1px)'; g.drawImage(bmp, 0, 0, w, h); g.filter = 'none';
  const I = g.getImageData(0, 0, w, h), D = I.data, L = new Float32Array(w * h), P = PAPER[kind], K = INK[kind]; for (let i = 0; i < w * h; i++) L[i] = D[i * 4] * .3 + D[i * 4 + 1] * .59 + D[i * 4 + 2] * .11;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, l = x ? i - 1 : i, r = x < w - 1 ? i + 1 : i, u = y ? w : 0, d = y < h - 1 ? w : 0, gx = L[r - u] + 2 * L[r] + L[r + d] - L[l - u] - 2 * L[l] - L[l + d], gy = L[l + d] + 2 * L[i + d] + L[r + d] - L[l - u] - 2 * L[i - u] - L[r - u]; let e = cl((Math.hypot(gx, gy) / (40 + L[i] * .55) - .22) / .75); e = e * e * (3 - 2 * e) * .92; const t = kind === 'sketch' ? (1 - L[i] / 255) * .16 : L[i] / 255 * .13; e = Math.max(e, t); for (let c = 0; c < 3; c++) D[i * 4 + c] = P[c] + (K[c] - P[c]) * e; D[i * 4 + 3] = 255; }
  g.putImageData(I, 0, 0); if (kind === 'blue') { g.strokeStyle = 'rgba(190,220,250,.13)'; g.lineWidth = 1; const n = w / 32; g.beginPath(); for (let x = n; x < w; x += n) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = n; y < h; y += n) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke(); }
  return m[kind] = cv;
}
export const warm = (bmp, kind) => { if (bmp && PAPER[kind]) art(bmp, kind); };
let ov, og;
export function intro(g, W, H, kind, bmp, x, y, w, h, l, dur) {
  const D = Math.min(3.4, dur * .62); if (l >= D || !PAPER[kind]) return; if (!ov) { ov = document.createElement('canvas'); og = ov.getContext('2d'); } if (ov.width !== W || ov.height !== H) { ov.width = W; ov.height = H; }
  og.globalCompositeOperation = 'source-over'; og.imageSmoothingQuality = 'high'; og.clearRect(0, 0, W, H); og.drawImage(art(bmp, kind), x, y, w, h);
  const p = soft(l / (D * .55)), q = soft((l - D * .42) / (D * .58)), c = PAPER[kind].join(), b = .22;
  if (p < 1) { const X = (1 + 2 * b) * p - b, q1 = og.createLinearGradient((X - b) * W, 0, (X + b) * W, H * .25); q1.addColorStop(0, `rgba(${c},0)`); q1.addColorStop(1, `rgba(${c},1)`); og.fillStyle = q1; og.fillRect(0, 0, W, H); }
  if (q > 0) { const Y = 1 + b - (1 + 2 * b) * q, q2 = og.createLinearGradient(0, (Y - b) * H, W * .06, (Y + b) * H); for (let n = 0; n <= 6; n++) q2.addColorStop(n / 6, `rgba(0,0,0,${soft(n / 6)})`); og.globalCompositeOperation = 'destination-out'; og.fillStyle = q2; og.fillRect(0, 0, W, H); }
  g.drawImage(ov, 0, 0);
}
