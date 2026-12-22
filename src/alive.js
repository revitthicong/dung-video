// Làm sống ảnh tĩnh: mây trôi, lá cây lay nhẹ. Mọi điểm ảnh ngoài vùng trời và tán cây giữ nguyên ảnh gốc.
// marks = { sky: true|false, trees: [[x, y, r], …] }, toạ độ 0..1, r tính theo bề rộng ảnh.
const VS = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D I, M, F; uniform vec2 px; uniform vec4 R; uniform vec2 out_; uniform float t, d, k, tint, ss, on;
float h(vec3 q){ q = fract(q*vec3(.1031,.1030,.0973)); q += dot(q, q.yxz+33.33); return fract((q.x+q.y)*q.z); }
float n(vec3 q){ vec3 i = floor(q), f = fract(q); f = f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.; }
vec3 cub(vec2 u){ vec2 s = u/px, c = floor(s-.5)+.5, f = s-c, w0 = f*(-.5+f*(1.-.5*f)), w1 = 1.+f*f*(-2.5+1.5*f), w2 = f*(.5+f*(2.-1.5*f)), w3 = f*f*(-.5+.5*f), w = w1+w2;
  vec2 a = (c-1.)*px, b = (c+w2/w)*px, e = (c+2.)*px;
  vec3 r = textureLod(I,vec2(b.x,a.y),0.).rgb*w.x*w0.y + textureLod(I,vec2(a.x,b.y),0.).rgb*w0.x*w.y + textureLod(I,b,0.).rgb*w.x*w.y + textureLod(I,vec2(e.x,b.y),0.).rgb*w3.x*w.y + textureLod(I,vec2(b.x,e.y),0.).rgb*w.x*w3.y;
  return clamp(r/(w.x*w0.y+w0.x*w.y+w.x*w.y+w3.x*w.y+w.x*w3.y),0.,1.); }
// phóng to: nội suy bậc ba; thu nhỏ: lấy mip để không nhấp nháy
vec3 pic(vec2 u, float lod){ return lod > .2 ? textureLod(I, u, lod-.4).rgb : cub(u); }
void main(){
  vec2 st = R.zw/out_, uv = R.xy + v*R.zw; float lod = log2(max(st.x/px.x, st.y/px.y)); vec4 m = on > .5 ? texture(M, uv) : vec4(0.); vec2 s = vec2(0.), sz = vec2(2000., 2000.*px.x/px.y);
  if(tint > .5){ vec3 c = textureLod(I, uv, max(lod,0.)).rgb; c = mix(c, vec3(.35,.45,1.), m.r*.5); c = mix(c, vec3(1.,.25,.1), m.g*.7); o = vec4(c,1.); return; }
  if(m.g > .004){ vec2 u = uv*sz; s = vec2(n(vec3(u/130., t*.45))*3.2 + n(vec3(u/22., t*1.5+9.))*1.7, n(vec3(u/22.+40., t*1.5))*1.3)*m.g*k/sz; }
  vec2 q0 = uv + s; vec3 c;
  if(ss > .5) c = (pic(q0+st*vec2(-.125,-.375),lod)+pic(q0+st*vec2(.375,-.125),lod)+pic(q0+st*vec2(.125,.375),lod)+pic(q0+st*vec2(-.375,.125),lod))*.25; else c = pic(q0, lod);
  c = clamp(c + (c - textureLod(I, q0, max(lod,0.)+1.2).rgb)*.4*smoothstep(.1, -.7, lod), 0., 1.); // bù nét khi phóng to
  if(m.r > .004){ vec2 u = uv + vec2(d, 0.); u.x = u.x < 0. ? -u.x : u.x > 1. ? 2.-u.x : u.x; float q = smoothstep(.9, 1., texture(M, u).r); c = mix(c, mix(texture(F, u).rgb, textureLod(I, u, max(lod,0.)).rgb, q), m.r); }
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
  let sum = 0; for (const s of S) sum += s; return { w, h, sky: S, fill: new Uint8Array(F.buffer), leaf, skyShare: sum / N };
}
export function maskOf(an, marks) {
  const { w, h, sky, leaf } = an, o = new Uint8Array(w * h * 4), T = new Float32Array(w * h);
  for (const [x, y, r] of marks.trees || []) { const X = x * w, Y = y * h, R = Math.max(3, r * w); for (let b = Math.max(0, Y - R | 0); b < Math.min(h, Y + R); b++) for (let a = Math.max(0, X - R | 0); a < Math.min(w, X + R); a++) { const e = Math.min(1, (1 - Math.hypot(a - X, b - Y) / R) * 4), i = b * w + a; if (e > T[i]) T[i] = e; } }
  for (let i = 0; i < w * h; i++) { if (marks.sky !== false) o[i * 4] = sky[i] * 255; o[i * 4 + 1] = T[i] * Math.min(1, Math.max(0, leaf[i] * 1.5 - .25)) * 255; o[i * 4 + 3] = 255; } return o;
}

let G = null; const info = new Map(); // ảnh -> phân tích, texture
const lost = () => { G = null; for (const x of info.values()) x.tex = null; };
function setup() {
  const cv = canvas(16, 16), gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('WebGL2'); cv.addEventListener('webglcontextlost', () => { if (G?.cv === cv) lost(); });
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['I', 'M', 'F', 'px', 'R', 'out_', 't', 'd', 'k', 'tint', 'ss', 'on'].map(k => [k, gl.getUniformLocation(p, k)])); gl.uniform1i(u.I, 0); gl.uniform1i(u.M, 1); gl.uniform1i(u.F, 2); G = { cv, gl, u, max: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
}
const tex = (gl, unit, up, mip) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); up(); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
let bad = false; export const broken = () => bad;
export const skyShare = bmp => look(bmp).an.skyShare;
function look(bmp) { let x = info.get(bmp); if (!x) info.set(bmp, x = {}); x.an ||= analyse(bmp); return x; }
let nm; // tên card đang thật sự chạy app
export function gpu() { if (nm === undefined) { nm = ''; try { if (!G) setup(); const { gl } = G, x = gl.getExtension('WEBGL_debug_renderer_info'); nm = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { bad = true; } } const soft = !nm || /swiftshader|basic render|llvmpipe|software/i.test(nm); return { soft, name: (nm.match(/ANGLE \([^,]*, ?(.*?)(?: \(0x| Direct3D|,|\)$)/)?.[1] || nm).trim() }; }
const blank = new Uint8Array([0, 0, 0, 255]);
// Vẽ phần ảnh nằm trong khung W×H, với ảnh đặt tại (x, y, w, h). marks = null: chỉ phóng ảnh, không có chuyển động. Trả về null nếu máy không chạy được.
export function paint(bmp, marks, t, mid, W, H, x, y, w, h, { amount = 1, tint = false, fine = false } = {}) {
  if (bad) return null;
  try {
    if (!G) setup(); const { cv, gl, u } = G; if (gl.isContextLost()) { lost(); return null; }
    let q = info.get(bmp); if (!q) info.set(bmp, q = {}); if (marks) look(bmp); const an = marks && q.an;
    if (!q.tex) { // giữ tối đa 6 ảnh trên card đồ hoạ
      const on = [...info.values()].filter(y => y.tex); if (on.length >= 6) { const y = on.sort((a, c) => a.used - c.used)[0]; for (const z of [y.tex.I, y.tex.F, y.tex.M]) if (z) gl.deleteTexture(z); y.tex = null; }
      let src = bmp; if (Math.max(bmp.width, bmp.height) > G.max) { const s = G.max / Math.max(bmp.width, bmp.height); src = canvas(Math.floor(bmp.width * s), Math.floor(bmp.height * s)); src.getContext('2d').drawImage(bmp, 0, 0, src.width, src.height); }
      q.tex = { w: src.width, h: src.height, I: tex(gl, 0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src), true) }; q.key = null;
    }
    if (an) {
      if (!q.tex.F) q.tex.F = tex(gl, 2, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, an.w, an.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, an.fill)); const key = JSON.stringify([marks.sky, marks.trees]);
      if (q.key !== key) { if (q.tex.M) gl.deleteTexture(q.tex.M); q.tex.M = tex(gl, 1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, an.w, an.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, maskOf(an, marks))); q.key = key; }
    }
    G.none ||= tex(gl, 1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, blank));
    q.used = performance.now(); [q.tex.I, an ? q.tex.M : G.none, an ? q.tex.F : G.none].forEach((z, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, z); });
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H); gl.uniform4f(u.R, -x / w, -y / h, W / w, H / h); gl.uniform2f(u.out_, W, H); gl.uniform2f(u.px, 1 / q.tex.w, 1 / q.tex.h); gl.uniform1f(u.t, t); gl.uniform1f(u.d, (t - mid) * .0016 * amount); gl.uniform1f(u.k, amount); gl.uniform1f(u.tint, tint ? 1 : 0); gl.uniform1f(u.ss, fine ? 1 : 0); gl.uniform1f(u.on, an ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return cv;
  } catch (e) { console.error(e); bad = true; return null; }
}
export const forget = () => { if (G) for (const x of info.values()) if (x.tex) for (const q of [x.tex.I, x.tex.F, x.tex.M]) if (q) G.gl.deleteTexture(q); info.clear(); };
