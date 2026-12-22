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
export const SAME = .27;
const num = (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true });
// trả về danh sách góc: { goc, flows: [{ f, s }] } xếp theo tên ảnh gốc; ảnh Flow không khớp góc nào thì goc = null
export function pair(goc, flow) {
  const G = [...goc].sort(num).map(g => ({ goc: g, flows: [] })), alone = [];
  for (const f of [...flow].sort(num)) { let b = null, s = 0; for (const g of G) { const v = alike(g.goc.sk, f.sk); if (v > s) { s = v; b = g; } } if (b && s >= SAME) b.flows.push({ f, s }); else alone.push({ goc: null, flows: [{ f, s }] }); }
  for (const g of G) g.flows.sort((a, b) => b.f.time - a.f.time); return [...G, ...alone];
}
