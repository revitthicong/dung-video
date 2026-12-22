// Làm sống ảnh tĩnh: mây trôi, lá cây lay nhẹ. Mọi điểm ảnh ngoài vùng trời và tán cây giữ nguyên ảnh gốc.
// marks = { sky: true|false, trees: [[x, y, r], …], shades: [[[x, y], …], …] vòng quanh bóng cây, cars: [{ p: [[x, y], …] vòng quanh xe và bóng, b: vòng sát thân xe, to: [x, y], s, sec, back, wh }] }, toạ độ 0..1, r tính theo bề rộng ảnh.
// xe: to = điểm đến của tâm xe, s = cỡ xe ở điểm đến so với ban đầu, sec = số giây chạy tới đó, back = xuất phát lùi lại bao nhiêu phần quãng đường, wh = bánh xe [[x, y, rx, ry]].
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D I, M, F; uniform vec2 px; uniform vec4 R; uniform vec2 out_; uniform float t, d, k, tint, ss, on; uniform sampler2D Q, N; uniform vec3 kT; uniform float gd; const int NC = 6; uniform vec4 cB[NC], cM[NC], cW[NC*2]; uniform vec3 cS[NC];
float h(vec3 q){ q = fract(q*vec3(.1031,.1030,.0973)); q += dot(q, q.yxz+33.33); return fract((q.x+q.y)*q.z); }
float n(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.; }
vec3 cub(vec2 u){ vec2 s = u/px, c = floor(s-.5)+.5, f = s-c, w0 = f*(-.5+f*(1.-.5*f)), w1 = 1.+f*f*(-2.5+1.5*f), w2 = f*(.5+f*(2.-1.5*f)), w3 = f*f*(-.5+.5*f), w = w1+w2;
  vec2 a = (c-1.)*px, b = (c+w2/w)*px, e = (c+2.)*px;
  vec3 r = textureLod(I,vec2(b.x,a.y),0.).rgb*w.x*w0.y + textureLod(I,vec2(a.x,b.y),0.).rgb*w0.x*w.y + textureLod(I,b,0.).rgb*w.x*w.y + textureLod(I,vec2(e.x,b.y),0.).rgb*w3.x*w.y + textureLod(I,vec2(b.x,e.y),0.).rgb*w.x*w3.y;
  return clamp(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.); }
// phóng to: nội suy bậc ba; thu nhỏ: lấy mip để không nhấp nháy
vec3 pic(vec2 u, float lod){ return lod > .2 ? textureLod(I, u, lod-.4).rgb : cub(u); }
vec2 spin(vec2 u, vec4 w, float a){ if(w.z <= 0.) return u; vec2 e = (u-w.xy)/w.zw; float r = length(e); if(r >= 1.) return u; float c = cos(a), q = sin(a); return w.xy + vec2(c*e.x-q*e.y, q*e.x+c*e.y)*w.zw; }
void main(){
  vec2 st = R.zw/out_, uv = R.xy + v*R.zw; float lod = log2(max(st.x/px.x, st.y/px.y)); vec4 m = on > .5 ? texture(M, uv) : vec4(0.); vec2 s = vec2(0.), sz = vec2(2000., 2000.*px.x/px.y);
  if(tint > .5){ vec3 c = textureLod(I, uv, max(lod,0.)).rgb; c = mix(c, vec3(.35,.45,1.), m.r*.5); c = mix(c, vec3(1.,.25,.1), m.g*.7); c = mix(c, vec3(1.,.8,.1), m.a*.55); if(on > .5) c = mix(c, vec3(.75,.3,1.), max(texture(N, uv).r, texture(N, uv).g)*.55); o = vec4(c,1.); return; }
  if(m.g > .004){ vec2 u = uv*sz; s = vec2(n(vec3(u/190., t*.55))*2.4 + n(vec3(u/42., t*1.3+9.))*.7, n(vec3(u/110.+40., t*.8))*.8 + n(vec3(u/42.+80., t*1.3))*.4)*smoothstep(0., .35, m.g)*k/sz; s *= smoothstep(.2, .6, texture(M, uv+s).g); }
  vec2 q0 = uv + s; vec3 c;
  if(ss > .5) c = (pic(q0+st*vec2(-.125,-.375),lod)+pic(q0+st*vec2(.375,-.125),lod)+pic(q0+st*vec2(.125,.375),lod)+pic(q0+st*vec2(-.375,.125),lod))*.25; else c = pic(q0, lod);
  c = clamp(c + (c - textureLod(I, q0, max(lod,0.)+1.2).rgb)*.4*(1.-smoothstep(-.7, .1, lod)), 0., 1.); // bù nét khi phóng to
  if(m.b > .002) c = mix(c, texture(Q, q0).rgb, m.b);
  float sh = 0.; if(on > .5 && kT.x > 0.){ vec2 u = uv*sz, w = vec2(n(vec3(u/190.+7., t*.55))*2.4 + n(vec3(u/48., t*1.3+3.))*.8, n(vec3(u/120.+60., t*.8))*.9 + n(vec3(u/48.+50., t*1.3))*.4)*k/sz; float s0 = texture(N, uv).r; sh = texture(N, uv+w).r; c = min(vec3(1.), c*mix(vec3(1.), (1.-kT*sh)/(1.-kT*s0), 1.-m.g)); }
  for(int i = 0; i < NC; i++){ if(cS[i].x <= 0.) break; vec2 u = cM[i].xy + (uv-cM[i].zw)/cS[i].x; if(u.x < cB[i].x || u.y < cB[i].y || u.x > cB[i].z || u.y > cB[i].w) continue;
    if(abs(texelFetch(Q, ivec2(u*vec2(textureSize(Q,0))), 0).a*255. - cS[i].z) > 1.) continue; float al = texture(M, u).a*(1.-m.g), sd = texture(N, u).g*(1.-m.g);
    if(sd > .004) c *= 1.-sd*(1.-sh*.85)*vec3(1.03,1.,.94); // bóng xe phủ lên mặt đường, trong bóng cây thì gần như không thấy thêm
    if(al < .004) continue; float L = lod - log2(cS[i].x); vec3 e = vec3(0.); bool w = false; for(int j = 0; j < 2; j++){ vec4 z = cW[i*2+j]; if(z.z > 0. && length((u-z.xy)/z.zw) < 1.) w = true; }
    if(w){ for(int j = 0; j < 6; j++) e += pic(spin(spin(u, cW[i*2], cS[i].y+float(j)*.05), cW[i*2+1], cS[i].y+float(j)*.05), L); e /= 6.; float rr = 1.; for(int j = 0; j < 2; j++){ vec4 z = cW[i*2+j]; if(z.z > 0.) rr = min(rr, length((u-z.xy)/z.zw)); } e = mix(e, pic(u, L), smoothstep(.8, .95, rr)); }
    else if(ss > .5){ vec2 g = st/cS[i].x; e = (pic(u+g*vec2(-.125,-.375),L)+pic(u+g*vec2(.375,-.125),L)+pic(u+g*vec2(.125,.375),L)+pic(u+g*vec2(-.375,.125),L))*.25; } else e = pic(u, L);
    c = mix(c, e*(1.-kT*sh*.75), al); } // xe đi vào bóng cây thì tối đi
  if(m.r > .004){ vec2 u = uv + vec2(d, 0.); u.x = u.x < 0. ? -u.x : u.x > 1. ? 2.-u.x : u.x; float q = smoothstep(.9, 1., texture(M, u).r); c = mix(c, mix(texture(F, u).rgb, textureLod(I, u, max(lod,0.)).rgb, q), m.r); }
  if(gd > 0.){ vec3 e = mix(c, c*c*(3.-2.*c), .3); float y = dot(e, vec3(.3,.59,.11)); e = mix(vec3(y), e, 1.12) + (y-.45)*vec3(.035,.008,-.035); e *= 1.-.26*smoothstep(.5, 1.05, length((v-.5)*vec2(1.25,1.1))*1.25); vec2 gf = mod(gl_FragCoord.xy + floor(t*24.)*vec2(17.,31.), 1024.); float gr = fract(sin(dot(gf, vec2(12.9898,78.233)))*43758.5453); c = clamp(mix(c, e, gd) + (gr-.5)*.012*gd, 0., 1.); } // màu điện ảnh: tương phản, nắng ấm, tối nhẹ ở góc, hạt mịn để trời không bị sọc
  o = vec4(c, 1.); }`;

const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function box(a, w, h, r) { // làm mờ hộp hai lượt
  const b = new Float32Array(a.length), n = 2 * r + 1;
  for (let k = 0; k < 2; k++) {
    for (let y = 0; y < h; y++) { let s = 0, o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } }
  } return a;
}
export function analyse(bmp) {
  const w = Math.min(2000, bmp.width), h = Math.max(2, Math.round(bmp.height * w / bmp.width)), g = canvas(w, h).getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h).data, N = w * h, Y = new Float32Array(N); for (let i = 0; i < N; i++) Y[i] = D[i * 4] * .299 + D[i * 4 + 1] * .587 + D[i * 4 + 2] * .114; box(Y, w, h, 1);
  // trời: vùng trơn, sáng, nối liền mép trên. Thử trời xanh trước, không có thì nới cho trời xám.
  let sky; for (const [db, lim] of [[3, 22], [-6, 14]]) {
    const ok = new Uint8Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, R = D[i * 4], G = D[i * 4 + 1], B = D[i * 4 + 2]; if (B < 95 || B <= R + db || G > B + 6) continue; const xm = i - (x > 0), xp = i + (x < w - 1), up = y > 0 ? w : 0, dn = y < h - 1 ? w : 0, gx = Y[xp - up] - Y[xm - up] + 2 * (Y[xp] - Y[xm]) + Y[xp + dn] - Y[xm + dn], gy = Y[xm + dn] - Y[xm - up] + 2 * (Y[i + dn] - Y[i - up]) + Y[xp + dn] - Y[xp - up]; if (gx * gx + gy * gy < lim * lim) ok[i] = 1; }
    const st = new Int32Array(N); let n = 0, c = 0; for (let x = 0; x < w; x++) { let e = x; while (e < w && ok[w + e]) e++; if (e - x > w * .02) for (let j = x; j < e; j++) { ok[w + j] = 2; st[n++] = w + j; } x = e; }
    while (n) { const i = st[--n], x = i % w; c++; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < N && ok[j] === 1) { ok[j] = 2; st[n++] = j; } }
    sky = ok; if (c > N * .01) break; for (let i = 0; i < N; i++) sky[i] = 0;
  }
  const S = new Float32Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let m = 1; for (let b = -3; b <= 3 && m; b++) for (let a = -3; a <= 3; a++) { const X = Math.min(w - 1, Math.max(0, x + a)), q = Math.min(h - 1, Math.max(0, y + b)); if (sky[q * w + X] !== 2) { m = 0; break; } } S[i] = m; } box(S, w, h, 1);
  // loang màu trời ra ngoài vùng trời để mây có chỗ trôi vào từ sau mái nhà
  const lv = []; let a = new Float32Array(N * 4), W = w, H = h; for (let i = 0; i < N; i++) if (S[i] > .99) { a[i * 4] = D[i * 4]; a[i * 4 + 1] = D[i * 4 + 1]; a[i * 4 + 2] = D[i * 4 + 2]; a[i * 4 + 3] = 1; } lv.push([a, W, H]);
  while (W > 2 || H > 2) { const w2 = Math.max(1, W + 1 >> 1), h2 = Math.max(1, H + 1 >> 1), b = new Float32Array(w2 * h2 * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((y >> 1) * w2 + (x >> 1)) * 4; for (let c = 0; c < 4; c++) b[j + c] += a[i + c]; } for (let i = 0; i < b.length; i += 4) if (b[i + 3] > 1) { const s = 1 / b[i + 3]; b[i] *= s; b[i + 1] *= s; b[i + 2] *= s; b[i + 3] = 1; } lv.push([b, w2, h2]); a = b; W = w2; H = h2; }
  for (let L = lv.length - 2; L >= 0; L--) { const [b, bw, bh] = lv[L + 1], [q, qw, qh] = lv[L]; for (let y = 0; y < qh; y++) for (let x = 0; x < qw; x++) { const i = (y * qw + x) * 4, r = 1 - q[i + 3]; if (r <= 0) continue; const fx = Math.max(0, Math.min(bw - 1, x / 2 - .25)), fy = Math.max(0, Math.min(bh - 1, y / 2 - .25)), x0 = fx | 0, y0 = fy | 0, x1 = Math.min(bw - 1, x0 + 1), y1 = Math.min(bh - 1, y0 + 1), u = fx - x0, v = fy - y0; for (let c = 0; c < 4; c++) q[i + c] += r * ((b[(y0 * bw + x0) * 4 + c] * (1 - u) + b[(y0 * bw + x1) * 4 + c] * u) * (1 - v) + (b[(y1 * bw + x0) * 4 + c] * (1 - u) + b[(y1 * bw + x1) * 4 + c] * u) * v); } }
  const F = new Uint8ClampedArray(N * 4), q = lv[0][0]; for (let i = 0; i < N * 4; i += 4) { const s = q[i + 3] || 1; F[i] = q[i] / s; F[i + 1] = q[i + 1] / s; F[i + 2] = q[i + 2] / s; F[i + 3] = 255; }
  // màu lá: xanh, đậm, không quá sáng
  const leaf = new Float32Array(N); for (let i = 0; i < N; i++) { const R = D[i * 4], G = D[i * 4 + 1], B = D[i * 4 + 2], V = Math.max(R, G, B); if (G > B + 6 && V < 185 && (V - Math.min(R, G, B)) * 255 > 45 * V) leaf[i] = 1; } box(leaf, w, h, 3);
  let sum = 0; for (const s of S) sum += s; return { w, h, D, sky: S, fill: new Uint8Array(F.buffer), leaf, skyShare: sum / N };
}
export function maskOf(an, marks) {
  const { w, h, sky, leaf } = an, o = new Uint8Array(w * h * 4), T = new Float32Array(w * h);
  for (const [x, y, r] of marks.trees || []) { const X = x * w, Y = y * h, R = Math.max(3, r * w); for (let b = Math.max(0, Y - R | 0); b < Math.min(h, Y + R); b++) for (let a = Math.max(0, X - R | 0); a < Math.min(w, X + R); a++) { const e = Math.min(1, (1 - Math.hypot(a - X, b - Y) / R) * 4), i = b * w + a; if (e > T[i]) T[i] = e; } }
  for (let i = 0; i < w * h; i++) T[i] *= Math.min(1, Math.max(0, leaf[i] * 1.5 - .25)); if (marks.trees?.length) box(T, w, h, 2); // chuyển động tắt dần ở mép tán để không bị xé hình
  for (let i = 0; i < w * h; i++) { if (marks.sky !== false) o[i * 4] = sky[i] * 255; o[i * 4 + 1] = T[i] * 255; } return o;
}

// phép dời của xe tại quãng đường u (0 = chỗ ban đầu, 1 = điểm đến), đúng phối cảnh khi xe chạy đều
const center = p => { let x0 = 1, y0 = 1, x1 = 0, y1 = 0; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [(x0 + x1) / 2, (y0 + y1) / 2, x0, y0, x1, y1]; };
export function carAt(c, u) { const a = center(c.p), S = Math.min(4, Math.max(.2, c.s || 1)), K = 1 / S - 1, s = 1 / Math.max(.2, 1 + K * u), f = Math.abs(S - 1) < .01 ? u : (s - 1) / (S - 1); return { a, s, x: a[0] + (c.to[0] - a[0]) * f, y: a[1] + (c.to[1] - a[1]) * f }; }
export const inCar = (P, x, y) => inside(P, x, y);
const inside = (P, x, y) => { let r = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > y !== d > y && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
// tách xe và vá nền: nền lấy từ chỗ khác dọc theo đường xe chạy (vỉa hè, vạch kẻ thẳng hàng), rồi bù chênh lệch sáng ở mép
function cutCars(an, cars, mask, N2) {
  const { w, h, D } = an, plate = new Uint8Array(D.length); plate.set(D); const hole = new Uint8Array(w * h);
  const L = cars.map(c => { const P = c.p.map(([x, y]) => [x * w, y * h]), b = center(P.map(([x, y]) => [x / w, y / h])), m = 10, X0 = Math.max(0, b[2] * w - m | 0), Y0 = Math.max(0, b[3] * h - m | 0), X1 = Math.min(w, b[4] * w + m | 0), Y1 = Math.min(h, b[5] * h + m | 0); for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if (inside(P, x + .5, y + .5)) hole[y * w + x] = 1; return { c, X0, Y0, X1, Y1, P }; });
  const px = (x, y, k) => { x = Math.min(w - 1.001, Math.max(0, x)); y = Math.min(h - 1.001, Math.max(0, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, o = (j * w + i) * 4 + k; return (D[o] * (1 - u) + D[o + 4] * u) * (1 - v) + (D[o + w * 4] * (1 - u) + D[o + w * 4 + 4] * u) * v; };
  L.forEach(({ X0, Y0, X1, Y1, P }, n) => { for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].some(([a, b]) => inside(P, x + a + .5, y + b + .5))) { const o = (y * w + x) * 4 + 3; if (plate[o] === 255 || inside(P, x + .5, y + .5)) plate[o] = 20 + n * 20; } }); // số hiệu từng xe
  for (const { c, X0, Y0, X1, Y1, P } of L) {
    const W = X1 - X0, H = Y1 - Y0, N = W * H, In = new Uint8Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) In[y * W + x] = inside(P, x + X0 + .5, y + Y0 + .5) ? 1 : 0;
    const ring = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!In[i] && !hole[(y + Y0) * w + x + X0]) { let n = 0; for (let b = -3; b <= 3 && !n; b++) for (let a = -3; a <= 3; a++) { const q = (y + b) * W + x + a; if (y + b >= 0 && y + b < H && x + a >= 0 && x + a < W && In[q]) { n = 1; break; } } if (n) ring.push(i); } }
    const len = Math.hypot((c.to[0] - center(c.p)[0]) * w, (c.to[1] - center(c.p)[1]) * h) || 1, size = Math.hypot(W, H); let best = null;
    const cell = []; for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (In[y * W + x]) cell.push([x + X0, y + Y0]); const rim = ring.filter((_, i) => i % 2 === 0).map(i => [i % W + X0, (i / W | 0) + Y0]);
    const own = c.fill === 'front' || c.fill === 'back', cl = (v, n) => Math.min(n - 3, Math.max(2, v < 2 ? 4 - v : v > n - 3 ? 2 * (n - 3) - v : v)), at = (a, b, q) => D[(Math.round(b) * w + Math.round(a)) * 4 + q], test = T0 => { const T = own ? (x, y) => { const [a, b] = T0(x, y); return [cl(a, w), cl(b, h)]; } : T0; // đã chỉ định phía lấy nền thì cho chạm mép ảnh
      // mép phải khớp, bên trong càng ít chi tiết càng tốt để khỏi chép nhầm vạch kẻ hay xe khác
      let e = 0, bz = 0, bad = 0; for (const [x, y] of rim) { const [a, b] = T(x, y); if (a < 1 || b < 1 || a > w - 2 || b > h - 2 || hole[Math.round(b) * w + Math.round(a)]) { bad++; continue; } let v = 0; for (let q = 0; q < 3; q++) v += Math.abs(at(a, b, q) - D[(y * w + x) * 4 + q]); e += Math.min(120, v / 3); } if (bad > rim.length * .02) return;
      const f0 = 2 * e / rim.length; if (best && f0 > best.f) return; for (const [x, y] of cell) { const [a, b] = T(x, y); if (a < 2 || b < 2 || a > w - 3 || b > h - 3 || hole[Math.round(b) * w + Math.round(a)]) return; bz += Math.min(60, Math.abs(at(a + 1, b, 1) - at(a - 1, b, 1)) + Math.abs(at(a, b + 1, 1) - at(a, b - 1, 1))); } const f = f0 + .5 * bz / cell.length; if (!best || f < best.f) best = { f, T };
    };
    for (const sg of c.fill === 'front' ? [1] : c.fill === 'back' ? [-1] : [-1, 1]) for (let k = .6; k < 3; k += .05) { const m = carAt(c, sg * k * size / len); test((x, y) => [(m.x + (x / w - m.a[0]) * m.s) * w, (m.y + (y / h - m.a[1]) * m.s) * h]); }
    let bx = 0, by = 0, bf = Infinity; const go = (dx, dy) => { const f = best?.f; test((x, y) => [x + dx, y + dy]); if (best && best.f !== f) { bx = dx; by = dy; bf = best.f; } };
    const rx = Math.round(Math.max(120, W * 2)), ry = Math.round(Math.max(60, H * 1.6)); if (!best || !c.fill || c.fill === 'auto') for (let dy = -ry; dy <= ry; dy += 3) for (let dx = -rx; dx <= rx; dx += 3) go(dx, dy); if (bf < Infinity) { const x = bx, y = by; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) go(x + a, y + b); }
    if (!best) best = { T: (x, y) => [x, Math.min(h - 1, y + H)] };
    // màng bù sáng: giá trị ở mép lan dần vào trong
    const M = [0, 1, 2].map(() => new Float32Array(N)), src = [0, 1, 2].map(() => new Float32Array(N)); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, [a, b] = best.T(x + X0, y + Y0); for (let q = 0; q < 3; q++) { src[q][i] = px(a, b, q); } }
    const rg = new Uint8Array(N); let av = [0, 0, 0]; for (const i of ring) { rg[i] = 1; const o = ((i / W | 0) + Y0) * w * 4 + (i % W + X0) * 4; const g = [0, 1, 2].map(q => D[o + q] - src[q][i]), l = (g[0] + g[1] + g[2]) / 3; for (let q = 0; q < 3; q++) { M[q][i] = Math.max(-40, Math.min(40, l + .25 * (g[q] - l))); av[q] += M[q][i] / ring.length; } }
    for (let q = 0; q < 3; q++) { const m = M[q], z = m.slice(); for (const i of ring) { const v = []; for (let b = -9; b <= 9; b++) for (let a = -9; a <= 9; a++) { const j = i + b * W + a; if (j >= 0 && j < N && rg[j]) v.push(z[j]); } v.sort((p, q) => p - q); const k = v.length >> 2; let s = 0; for (let j = k; j < v.length - k; j++) s += v[j]; m[i] = s / (v.length - 2 * k); } for (let i = 0; i < N; i++) if (!rg[i]) m[i] = av[q]; for (let it = 0; it < 160; it++) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (In[i]) m[i] += 1.7 * ((m[i - 1] + m[i + 1] + m[i - W] + m[i + W]) / 4 - m[i]); } }
    const A = new Float32Array(N), B = new Float32Array(N), df = new Float32Array(N);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = ((y + Y0) * w + x + X0) * 4; let e = 0; if (In[i] || rg[i]) for (let q = 0; q < 3; q++) { const v = Math.max(0, Math.min(255, src[q][i] + M[q][i])); plate[o + q] = v; e = Math.max(e, Math.abs(v - D[o + q])); } df[i] = e; B[i] = In[i]; }
    box(df, W, H, 1); // phần giống nền và thông ra ngoài vòng thì không thuộc xe
    const out = new Uint8Array(N), stk = []; for (let i = 0; i < N; i++) if (!In[i]) { out[i] = 1; stk.push(i); } while (stk.length) { const i = stk.pop(), x = i % W; for (const j of [x ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < N && !out[j] && df[j] < 17) { out[j] = 1; stk.push(j); } }
    for (let i = 0; i < N; i++) A[i] = out[i] ? 0 : 1;
    if (c.b) { // có vòng thân xe: phần còn lại trong vòng ngoài là bóng, lưu riêng độ tối
      const Pb = c.b.map(([x, y]) => [x * w, y * h]), S = new Float32Array(N), v = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) A[y * W + x] = inside(Pb, x + X0 + .5, y + Y0 + .5) ? 1 : 0;
      const lum = (z, o) => z[o] * .3 + z[o + 1] * .59 + z[o + 2] * .11; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = ((y + Y0) * w + x + X0) * 4; if (In[i] && !A[i]) { S[i] = Math.max(0, 1 - lum(D, o) / Math.max(8, lum(plate, o))); if (S[i] > .25) v.push(S[i]); } } v.sort((p, q) => p - q); const md = v.length ? Math.min(.75, v[v.length >> 1]) : 0;
      for (let d = 0; d < 4; d++) { const cut = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!A[i] || A[i - 1] && A[i + 1] && A[i - W] && A[i + W]) continue; const o = ((y + Y0) * w + x + X0) * 4, near = f => Math.max(...[0, 1, 2].map(q => Math.abs(D[o + q] - plate[o + q] * f))); if (near(1) < 20 || md && near(1 - md) < 9) cut.push(i); } for (const i of cut) { A[i] = 0; S[i] = Math.max(0, 1 - lum(D, ((i / W | 0) + Y0) * w * 4 + (i % W + X0) * 4) / Math.max(8, lum(plate, ((i / W | 0) + Y0) * w * 4 + (i % W + X0) * 4))); } }
      const Z = Float32Array.from(S), wt = new Float32Array(N); for (let i = 0; i < N; i++) wt[i] = A[i] ? 0 : 1; box(Z, W, H, 2); box(wt, W, H, 2); for (let i = 0; i < N; i++) { const q = Z[i] / Math.max(.05, wt[i]), e = md ? Math.min(1, Math.max(0, (q / md - .35) / .35)) : 0; B[i] = In[i] && (A[i] || md && q > md * .22) ? 1 : 0; S[i] = A[i] ? md : In[i] ? e * Math.max(md, Math.min(.85, q)) : 0; } box(S, W, H, 1);
      box(B, W, H, 4); for (let i = 0; i < N; i++) B[i] = In[i] && B[i] > .08 ? 1 : 0; // chỉ vá đúng chỗ xe và bóng từng đứng, phần còn lại giữ ảnh gốc
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = ((y + Y0) * w + x + X0) * 4 + 1; N2[o] = Math.max(N2[o], 255 * S[i]); }
    }
    const rim1 = c.b ? 2 : 1; box(A, W, H, 1); box(B, W, H, rim1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = ((y + Y0) * w + x + X0) * 4; mask[o + 2] = Math.max(mask[o + 2], 255 * B[i]); mask[o + 3] = Math.max(mask[o + 3], 255 * Math.min(1, A[i] * 1.15) * Math.min(1, B[i] * 1.5)); }
  } return plate;
}

// bóng cây: độ phủ bóng từng điểm (0 = nắng, 1 = trong bóng) và độ tối trung bình
function cutShades(an, base, shades, N2) {
  const { w, h } = an, K = [[], [], []];
  for (const p of shades) {
    const P = p.map(([x, y]) => [x * w, y * h]), b = center(p), m = 12, X0 = Math.max(0, b[2] * w - m | 0), Y0 = Math.max(0, b[3] * h - m | 0), X1 = Math.min(w, b[4] * w + m | 0), Y1 = Math.min(h, b[5] * h + m | 0), W = X1 - X0, H = Y1 - Y0, N = W * H, L = new Float32Array(N), In = new Uint8Array(N), hist = new Float32Array(64); if (W < 4 || H < 4) continue;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = ((y + Y0) * w + x + X0) * 4; L[i] = base[o] * .3 + base[o + 1] * .59 + base[o + 2] * .11; if (inside(P, x + X0 + .5, y + Y0 + .5)) { In[i] = 1; hist[Math.min(63, Math.log2(1 + L[i]) * 8 | 0)]++; } }
    let tot = 0, sum = 0, wb = 0, sb = 0, bv = -1, th = 0; hist.forEach((v, i) => { tot += v; sum += i * v; }); hist.forEach((v, i) => { wb += v; sb += i * v; const wf = tot - wb; if (wb && wf) { const z = wb * wf * (sb / wb - (sum - sb) / wf) ** 2; if (z > bv) { bv = z; th = i; } } }); th = 2 ** ((th + 1) / 8) - 1;
    const near = (sel, z) => { const v = new Float32Array(N), n = new Float32Array(N); for (let i = 0; i < N; i++) if (sel(i)) { v[i] = z(i); n[i] = 1; } box(v, W, H, 7); box(n, W, H, 7); return i => n[i] > .02 ? v[i] / n[i] : null; }, lit = near(i => L[i] > th && L[i] < th * 3.2, i => L[i]), dk = near(i => L[i] <= th, i => L[i]), S = new Float32Array(N);
    for (let i = 0; i < N; i++) { const l = lit(i), d = dk(i); S[i] = !In[i] || d == null ? 0 : l == null ? 1 : l - d < 12 ? (L[i] <= th ? 1 : 0) : Math.min(1, Math.max(0, (l - L[i]) / (l - d))); } box(S, W, H, 1);
    const ch = [0, 1, 2].map(q => [near(i => L[i] > th && L[i] < th * 3.2, i => base[(((i / W | 0) + Y0) * w + i % W + X0) * 4 + q]), near(i => L[i] <= th, i => base[(((i / W | 0) + Y0) * w + i % W + X0) * 4 + q])]); for (let i = 0; i < N; i += 7) if (In[i]) for (let q = 0; q < 3; q++) { const l = ch[q][0](i), d = ch[q][1](i); if (l && d) K[q].push(1 - d / l); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = ((y + Y0) * w + x + X0) * 4; N2[o] = Math.max(N2[o], 255 * S[y * W + x]); }
  } return K.map(k => k.length ? Math.min(.75, Math.max(.05, k.sort((x, y) => x - y)[k.length >> 1])) : 0);
}

let G = null; const info = new Map(); // ảnh -> phân tích, texture
const lost = () => { G = null; for (const x of info.values()) x.tex = null; };
function setup() {
  const cv = canvas(16, 16), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2'); cv.addEventListener('webglcontextlost', () => { if (G?.cv === cv) lost(); });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['I', 'M', 'F', 'px', 'R', 'out_', 't', 'd', 'k', 'tint', 'ss', 'on', 'Q', 'N', 'kT', 'gd', 'cB', 'cM', 'cS', 'cW'].map(k => [k, gl.getUniformLocation(p, k)])); gl.uniform1i(u.I, 0); gl.uniform1i(u.M, 1); gl.uniform1i(u.F, 2); gl.uniform1i(u.Q, 3); gl.uniform1i(u.N, 4); G = { cv, gl, u, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
}
const tex = (gl, unit, up, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); up(); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
let bad = false; export const broken = () => bad;
export const analysis = bmp => look(bmp).an;
export const skyShare = bmp => look(bmp).an.skyShare;
export function horizon(bmp) { const { an } = look(bmp), { w, h, sky } = an, b = []; for (let x = 0; x < w; x += 8) { let y = 0; while (y < h && sky[y * w + x] > .5) y++; if (y > 2) b.push(y / h); } return b.length > w / 8 * .15 ? b.sort((p, q) => p - q)[b.length * .9 | 0] : null; } // đường chân trời, ước lượng từ mép dưới vùng trời
function look(bmp) { let x = info.get(bmp); if (!x) info.set(bmp, x = {}); x.an ||= analyse(bmp); return x; }
let nm; // tên card đang thật sự chạy app
export function gpu() { if (nm === undefined) { nm = ''; try { if (!G) setup(); const { gl } = G, x = gl.getExtension('WEBGL_debug_renderer_info'); nm = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { bad = true; } } const soft = !nm || /swiftshader|basic render|llvmpipe|software/i.test(nm); return { soft, name: (nm.match(/ANGLE \([^,]*, ?(.*?)(?: \(0x| Direct3D|,|\)$)/)?.[1] || nm).trim() }; }
const blank = new Uint8Array([0, 0, 0, 255]);
// Vẽ phần ảnh nằm trong khung W×H, với ảnh đặt tại (x, y, w, h). marks = null: chỉ phóng ảnh, không có chuyển động. Trả về null nếu máy không chạy được.
export function paint(bmp, marks, t, mid, W, H, x, y, w, h, { amount = 1, tint = false, fine = false, grade = 0 } = {}) {
  if (bad) return null;
  try {
    if (!G) setup(); const { cv, gl, u } = G; if (gl.isContextLost()) { lost(); return null; }
    let q = info.get(bmp); if (!q) info.set(bmp, q = {}); if (marks) look(bmp); const an = marks && q.an;
    if (!q.tex) { // giữ tối đa 6 ảnh trên card đồ hoạ
      const on = [...info.values()].filter(y => y.tex); if (on.length >= 6) { const y = on.sort((a, c) => a.used - c.used)[0]; for (const z of [y.tex.I, y.tex.F, y.tex.M, y.tex.Q, y.tex.N]) if (z) gl.deleteTexture(z); y.tex = null; }
      let src = bmp; if (Math.max(bmp.width, bmp.height) > G.max) { const s = G.max / Math.max(bmp.width, bmp.height); src = canvas(Math.floor(bmp.width * s), Math.floor(bmp.height * s)); src.getContext('2d').drawImage(bmp, 0, 0, src.width, src.height); }
      q.tex = { w: src.width, h: src.height, I: tex(gl, 0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src), true) }; q.key = null;
    }
    if (an) {
      if (!q.tex.F) q.tex.F = tex(gl, 2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, an.w, an.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, an.fill)); const key = JSON.stringify([marks.sky, marks.trees, marks.cars?.map(c => [c.p, c.b, c.to, c.s, c.fill]), marks.shades]);
      if (q.key !== key) { for (const z of ['M', 'Q', 'N']) if (q.tex[z]) { gl.deleteTexture(q.tex[z]); q.tex[z] = null; } const mk = maskOf(an, marks), n2 = new Uint8Array(mk.length), pl = marks.cars?.length ? cutCars(an, marks.cars.slice(0, 6), mk, n2) : null; q.kT = marks.shades?.length ? cutShades(an, pl || an.D, marks.shades, n2) : [0, 0, 0]; const up = d => () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, an.w, an.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); q.tex.M = tex(gl, 1, up(mk)); if (pl) q.tex.Q = tex(gl, 3, up(pl)); if (pl || q.kT[0]) q.tex.N = tex(gl, 4, up(n2)); q.key = key; }
    }
    G.none ||= tex(gl, 1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, blank));
    q.used = performance.now(); [q.tex.I, an ? q.tex.M : G.none, an ? q.tex.F : G.none, an && q.tex.Q || G.none, an && q.tex.N || G.none].forEach((z, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, z); });
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform4f(u.R, -x / w, -y / h, W / w, H / h); gl.uniform2f(u.out_, W, H); gl.uniform2f(u.px, 1 / q.tex.w, 1 / q.tex.h); const cB = new Float32Array(24), cM = new Float32Array(24), cS = new Float32Array(18), cW = new Float32Array(48);
    if (an) (marks.cars || []).slice(0, 6).map((c, n) => { const k = (c.sec || 6), v = t / k - (c.back || 0), m = carAt(c, v); return { c, m, v, n }; }).sort((a, b) => a.m.y - b.m.y).forEach(({ c, m, v, n }, i) => { cB.set([m.a[2] - .005, m.a[3] - .008, m.a[4] + .005, m.a[5] + .008], i * 4); cM.set([m.a[0], m.a[1], m.x, m.y], i * 4); const W0 = c.wh || [], dx = c.to[0] - m.a[0]; cS[i * 3] = m.s; cS[i * 3 + 2] = 20 + n * 20; if (W0[0]) cS[i * 3 + 1] = -dx / W0[0][2] * v; W0.slice(0, 2).forEach((z, j) => cW.set(z, (i * 2 + j) * 4)); });
    gl.uniform3fv(u.kT, an ? q.kT : [0, 0, 0]); gl.uniform4fv(u.cB, cB); gl.uniform4fv(u.cM, cM); gl.uniform3fv(u.cS, cS); gl.uniform4fv(u.cW, cW);
    gl.uniform1f(u.t, t); gl.uniform1f(u.gd, grade); gl.uniform1f(u.d, (t - mid) * .0016 * amount); gl.uniform1f(u.k, amount); gl.uniform1f(u.tint, tint ? 1 : 0); gl.uniform1f(u.ss, fine ? 1 : 0); gl.uniform1f(u.on, an ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  } catch (e) { console.error(e); bad = true; return null; }
}
export const forget = () => { if (G) for (const x of info.values()) if (x.tex) for (const q of [x.tex.I, x.tex.F, x.tex.M, x.tex.Q, x.tex.N]) if (q) G.gl.deleteTexture(q); info.clear(); };
