/* Người dùng kẻ một đường dọc giữa lòng đường. Xe nằm trên đường đó chạy song song với nó (cùng điểm tụ), đi bên phải.
   Xe ở chỗ khác (trong nhà máy, bãi đỗ) và vật không phải xe đứng yên. */
const box = P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; }, r4 = v => Math.round(v * 1e4) / 1e4, med = L => [...L].sort((a, b) => a - b)[L.length >> 1];
const HALF = 2.7; // nửa lòng đường, tính bằng bề ngang xe con (khoảng 5 m). Đường rộng thì kẻ thêm nét
const flat = (y, H, w) => Math.min(1, Math.max(.16, (y - H) / (w * .85))); // mặt đất bị ép dẹt bao nhiêu
function car(f, w, h, H) { const [x0, y0, x1, y1] = box(f.b), bw = (x1 - x0) * w, bh = (y1 - y0) * h, fs = flat((y0 + y1) / 2 * h, H, w); return { f, fs, x: (x0 + x1) / 2 * w, y: (y1 - (y1 - y0) * (.12 + .23 * fs)) * h, wid: Math.min(bw, bh * 1.2), bw, bh }; }
const sizes = (found, w, h, H) => { const C = found.map(f => car(f, w, h, H)).filter(c => c.y > H + 8 && c.bw < w * .4), u = C.length > 2 ? med(C.map(c => c.wid / (c.y - H))) : 0; return { C: C.filter(c => !u || c.wid / (c.y - H) < u * 2.4 && c.wid / (c.y - H) > u * .3), u }; };
export function runRoads(found, roads, hz, w, h) { // → danh sách xe chạy
  const H = (hz ?? 0) * h, { C, u } = sizes(found, w, h, H), out = [], N = [];
  for (const c of C) { let best = null; if (u) c.wid = Math.min(c.wid, u * 1.25 * (c.y - H)); // hai xe đỗ dính nhau không được tính là xe to
    for (const [a, b, A, B] of roads) {
      const p = [a * w, b * h], q = [A * w, B * h], dx = q[0] - p[0], dy = q[1] - p[1], k = Math.abs(dy) < 1e-3 || hz == null ? 1e9 : (H - p[1]) / dy, V = Math.abs(k * Math.hypot(dx, dy)) < w * 12 ? [p[0] + dx * k, H] : null; // điểm tụ của con đường
      let ux = dx, uy = dy; if (V) { ux = c.x - V[0]; uy = c.y - V[1]; if (ux * dx + uy * dy < 0) { ux = -ux; uy = -uy; } } let n = Math.hypot(ux, uy); if (!n) continue; ux /= n; uy /= n; // hướng của đường tại chỗ xe đứng
      // khoảng cách ngang tới tim đường, đo trên mặt đất
      const e = Math.hypot(ux, uy / c.fs), vx = -uy / c.fs / e, vy = ux * c.fs / e, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, d = ((c.x - p[0]) * nx + (c.y - p[1]) * ny) / (vx * nx + vy * ny) / c.wid; // dương: xe nằm bên phải theo chiều kẻ
      if (!(Math.abs(d) <= HALF)) continue; const len = 2.5 * c.wid / e, t = ((c.x - d * c.wid * vx - p[0]) * dx + (c.y - d * c.wid * vy - p[1]) * dy) / L; if (t < -len || t > L + len) continue;
      if (!best || Math.abs(d) < Math.abs(best.d)) best = { d, ux, uy, len, t, L, p, q };
    }
    if (best) N.push([c, best]);
  }
  const vote = N.reduce((a, [, b]) => a + (Math.abs(b.d) < .45 ? 0 : Math.sign(b.d)), 0); // xe đè lên nét kẻ thì chạy theo chiều số đông
  for (const [c, best] of N) {
    const fw = Math.abs(best.d) < .45 ? vote >= 0 : best.d > 0, s1 = fw ? 1 : -1, ux = best.ux * s1, uy = best.uy * s1, end = fw ? best.q : best.p, open = end[0] < w * .04 || end[1] < h * .04 || end[0] > w * .96 || end[1] > h * .96, left = Math.max(0, fw ? best.L - best.t : best.t);
    const [e0, e1, e2, e3] = box(c.f.b); if (e0 < .004 && ux > .1 || e2 > .996 && ux < -.1 || e1 < .004 && uy > .1 || e3 > .996 && uy < -.1) continue; // xe bị mép ảnh cắt mà chạy vào trong thì lộ phần thiếu
    let D = best.len * 5; const lim = !open && left < D * 2.2; if (lim) D = Math.max(0, left - best.len * .5); if (D < best.len * .8) continue; // hết đường thì đứng yên
    const go = () => { const b = box(c.f.p), x = (b[0] + b[2]) / 2, y = (b[1] + b[3]) / 2, Y = y + uy * D / h; return { to: [x + ux * D / w, Y], s: hz == null || y - hz < .02 ? 1 : (Y - hz) / (y - hz) }; }; let g = go(); for (let i = 0; i < 30 && (g.s < .45 || g.s > 2.6); i++) { D *= .88; g = go(); }
    const s = Math.min(3, Math.max(.3, g.s)), k = D / best.len / Math.sqrt(s) / .8; // chạy chậm chừng 13 km/giờ để xe còn trong khung hình
    out.push({ w: c.bw, c: { p: c.f.p, b: c.f.b, to: g.to.map(r4), s: Math.round(s * 100) / 100, sec: Math.min(20, Math.max(lim ? 8 : 1.5, Math.round(k * 10) / 10)), back: 0, road: 1 } });
  }
  return out.sort((a, b) => b.w - a.w).slice(0, 6).map(o => o.c);
}
export function band([a, b, A, B], found, hz, w, h) { // dải mặt đường quanh nét kẻ, để người dùng thấy xe nào sẽ chạy
  const H = (hz ?? 0) * h, { C, u } = sizes(found, w, h, H), k = u || (C[0] ? C[0].wid / (C[0].y - H) : .12), dx = (A - a) * w, dy = (B - b) * h, S = [[], []];
  for (let i = 0; i <= 12; i++) { const x = a * w + dx * i / 12, y = b * h + dy * i / 12, fs = flat(y, H, w), e = Math.hypot(dx, dy / fs) || 1, r = Math.max(2, (y - H) * k * HALF); for (const s of [0, 1]) S[s].push([(x + (s ? 1 : -1) * -dy / fs / e * r) / w, (y + (s ? 1 : -1) * dx * fs / e * r) / h]); }
  return [...S[0], ...S[1].reverse()];
}
