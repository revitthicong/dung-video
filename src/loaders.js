// Đọc mô hình và gộp lưới theo vật liệu để mô hình lớn vẫn chạy mượt
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import * as WebIFC from 'web-ifc';
import wasm from 'web-ifc/web-ifc.wasm';

export const MODEL_EXT = /\.(ifc|fbx|glb|gltf|obj)$/i;
export const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

class Merger {
  constructor() { this.g = new Map(); this.o = null; }
  add(key, info, pos, nor, uv, idx, M) {
    let b = this.g.get(key); if (!b) this.g.set(key, b = { info, chunks: [], nv: 0, ni: 0 });
    const n = pos.length / 3, P = new Float32Array(n * 3), Q = new Float32Array(n * 3), e = M.elements, flip = M.determinant() < 0;
    const nm = new THREE.Matrix3().getNormalMatrix(M).elements;
    for (let i = 0; i < n; i++) {
      const j = i * 3, x = pos[j], y = pos[j + 1], z = pos[j + 2], a = nor[j], c = nor[j + 1], d = nor[j + 2];
      const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      this.o ||= [X, Y, Z]; // toạ độ dự án rất lớn sẽ gây rung hình nếu không dời về gốc
      P[j] = X - this.o[0]; P[j + 1] = Y - this.o[1]; P[j + 2] = Z - this.o[2];
      const u = nm[0] * a + nm[3] * c + nm[6] * d, v = nm[1] * a + nm[4] * c + nm[7] * d, w = nm[2] * a + nm[5] * c + nm[8] * d, l = Math.hypot(u, v, w) || 1;
      Q[j] = u / l; Q[j + 1] = v / l; Q[j + 2] = w / l;
    }
    const I = new Uint32Array(idx); if (flip) for (let i = 0; i + 2 < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; }
    b.chunks.push({ P, Q, U: uv, I }); b.nv += n; b.ni += I.length;
  }
  parts() {
    const out = [];
    for (const [key, b] of this.g) {
      if (!b.ni) continue;
      const P = new Float32Array(b.nv * 3), Q = new Float32Array(b.nv * 3), U = new Float32Array(b.nv * 2), I = new Uint32Array(b.ni); let v = 0, i = 0;
      for (const c of b.chunks) { P.set(c.P, v * 3); Q.set(c.Q, v * 3); if (c.U) U.set(c.U, v * 2); for (let k = 0; k < c.I.length; k++) I[i + k] = c.I[k] + v; v += c.P.length / 3; i += c.I.length; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1));
      out.push({ key, geometry: g, tris: b.ni / 3, ...b.info }); b.chunks = null;
    }
    return out.sort((a, b) => b.tris - a.tris);
  }
}

const GUESS = [[/glass|glaz|kính|kinh\b/i, 'glass'], [/wood|timber|oak|walnut|gỗ|\bgo\b/i, 'wood'], [/brick|gạch xây/i, 'brick'], [/tile|ceramic|gạch/i, 'tile'], [/concrete|bê ?tông|be ?tong|cement/i, 'concrete'], [/steel|metal|alumin|chrome|thép|nhôm|inox/i, 'metal'], [/grass|lawn|cỏ/i, 'grass'], [/water|nước/i, 'water']];
const guess = n => GUESS.find(g => g[0].test(n))?.[1];
const attr = (a, size) => { if (!a) return null; const o = new Float32Array(a.count * size); for (let i = 0; i < a.count; i++) { o[i * size] = a.getX(i); o[i * size + 1] = a.getY(i); if (size > 2) o[i * size + 2] = a.getZ(i); } return o; };

function fromObject(obj) {
  const mg = new Merger(), keys = new Map(), used = new Set(); obj.updateMatrixWorld(true);
  const reg = m => {
    if (keys.has(m)) return keys.get(m);
    const name = m.name || 'Vật liệu ' + (keys.size + 1); let key = name, i = 2; while (used.has(key)) key = name + ' (' + i++ + ')'; used.add(key);
    const op = m.transparent || m.opacity < 1 ? m.opacity : 1, g = m.map ? null : op < 0.85 ? 'glass' : guess(name);
    const r = { key, info: { name: key, kind: g || 'original', color: '#' + (m.color || new THREE.Color('#ccc')).getHexString(), src: { map: m.map, normalMap: m.normalMap, roughness: m.isMeshStandardMaterial ? m.roughness : 0.8, metalness: m.metalness ?? 0, opacity: op, alphaTest: m.alphaTest } } };
    if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
    keys.set(m, r); return r;
  };
  obj.traverseVisible(o => {
    if (!o.isMesh || !o.geometry?.attributes.position) return;
    const g = o.geometry; if (!g.attributes.normal) g.computeVertexNormals();
    const pos = attr(g.attributes.position, 3), nor = attr(g.attributes.normal, 3), uv = attr(g.attributes.uv, 2);
    const idx = g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i);
    const mats = Array.isArray(o.material) ? o.material : [o.material], groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: idx.length, materialIndex: 0 }];
    const Ms = o.isInstancedMesh ? Array.from({ length: o.count }, (_, i) => { const m = new THREE.Matrix4(); o.getMatrixAt(i, m); return m.premultiply(o.matrixWorld); }) : [o.matrixWorld];
    for (const gr of groups) {
      const sub = idx.subarray(gr.start, Math.min(idx.length, gr.start + gr.count)), r = reg(mats[gr.materialIndex] || mats[0]);
      if (groups.length === 1) { for (const M of Ms) mg.add(r.key, r.info, pos, nor, uv, sub, M); continue; }
      const map = new Map(), I = new Uint32Array(sub.length), ids = []; for (let i = 0; i < sub.length; i++) { let k = map.get(sub[i]); if (k === undefined) { map.set(sub[i], k = ids.length); ids.push(sub[i]); } I[i] = k; }
      const cut = (a, s) => { if (!a) return null; const o = new Float32Array(ids.length * s); ids.forEach((v, i) => { for (let c = 0; c < s; c++) o[i * s + c] = a[v * s + c]; }); return o; };
      const p = cut(pos, 3), n = cut(nor, 3), t = cut(uv, 2); for (const M of Ms) mg.add(r.key, r.info, p, n, t, I, M);
    }
  });
  return mg.parts();
}

const TYPES = { IFCWALL: 'Tường', IFCWALLSTANDARDCASE: 'Tường', IFCSLAB: 'Sàn', IFCROOF: 'Mái', IFCWINDOW: 'Cửa sổ', IFCDOOR: 'Cửa đi', IFCCOLUMN: 'Cột', IFCBEAM: 'Dầm', IFCSTAIR: 'Cầu thang', IFCSTAIRFLIGHT: 'Cầu thang', IFCRAILING: 'Lan can', IFCCURTAINWALL: 'Vách kính', IFCPLATE: 'Tấm vách kính', IFCMEMBER: 'Khung', IFCCOVERING: 'Lớp hoàn thiện', IFCSITE: 'Địa hình', IFCFURNISHINGELEMENT: 'Nội thất', IFCFURNITURE: 'Nội thất', IFCBUILDINGELEMENTPROXY: 'Cấu kiện khác', IFCFOOTING: 'Móng', IFCRAMP: 'Ram dốc', IFCRAMPFLIGHT: 'Ram dốc', IFCFLOWTERMINAL: 'Thiết bị', IFCFLOWSEGMENT: 'Đường ống', IFCGEOGRAPHICELEMENT: 'Cảnh quan' };
let api;
async function loadIFC(buf) {
  if (!api) { const a = new WebIFC.IfcAPI(), url = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' })); await a.Init(() => url, true); api = a; }
  const id = api.OpenModel(new Uint8Array(buf), { COORDINATE_TO_ORIGIN: true }); if (id < 0) throw new Error('File IFC không đọc được.');
  const mg = new Merger(), M = new THREE.Matrix4(), cache = new Map();
  api.StreamAllMeshes(id, fm => {
    const code = api.GetNameFromTypeCode(api.GetLineType(id, fm.expressID)).toUpperCase(), type = TYPES[code] || code.replace('IFC', '').toLowerCase();
    for (let i = 0; i < fm.geometries.size(); i++) {
      const g = fm.geometries.get(i), c = g.color; let d = cache.get(g.geometryExpressID);
      if (!d) {
        const q = api.GetGeometry(id, g.geometryExpressID), v = api.GetVertexArray(q.GetVertexData(), q.GetVertexDataSize()), I = api.GetIndexArray(q.GetIndexData(), q.GetIndexDataSize()), n = v.length / 6, P = new Float32Array(n * 3), Q = new Float32Array(n * 3);
        for (let k = 0; k < n; k++) for (let a = 0; a < 3; a++) { P[k * 3 + a] = v[k * 6 + a]; Q[k * 3 + a] = v[k * 6 + 3 + a]; }
        d = { P, Q, I: I.slice() }; cache.set(g.geometryExpressID, d); q.delete?.();
      }
      if (!d.I.length) continue;
      const hex = '#' + [c.x, c.y, c.z].map(x => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('');
      const kind = c.w < 0.85 ? 'glass' : code === 'IFCSITE' || code === 'IFCGEOGRAPHICELEMENT' ? 'grass' : 'paint', key = type + ' ' + hex + (c.w < 0.85 ? ' trong' : '');
      mg.add(key, { name: type + (c.w < 0.85 ? ' (kính)' : ''), kind, color: hex, src: {} }, d.P, d.Q, null, d.I, M.fromArray(g.flatTransformation));
    }
  });
  api.CloseModel(id); return mg.parts();
}

export async function loadModel(files) {
  const main = files.find(f => MODEL_EXT.test(f.name)), ext = main.name.split('.').pop().toLowerCase(), buf = await main.arrayBuffer(), urls = [];
  if (ext === 'ifc') return { parts: await loadIFC(buf), unit: 1, zUp: false, name: main.name };
  const byName = new Map(files.map(f => [f.name.toLowerCase(), f])), man = new THREE.LoadingManager(), missing = new Set();
  man.setURLModifier(u => {
    if (/^(blob|data):/.test(u)) return u; const n = decodeURIComponent(u.split(/[\\/]/).pop()).toLowerCase(), f = byName.get(n);
    if (!f) { missing.add(n); return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='; }
    const b = URL.createObjectURL(f); urls.push(b); return b;
  });
  let pending = false; const idle = new Promise(r => { man.onStart = () => { pending = true; }; man.onLoad = r; });
  let obj, unit = 1, zUp = false;
  if (ext === 'glb' || ext === 'gltf') { const l = new GLTFLoader(man); l.setMeshoptDecoder(MeshoptDecoder); obj = (await l.parseAsync(buf, '')).scene; }
  else if (ext === 'fbx') { obj = new FBXLoader(man).parse(buf, ''); unit = 0.01; }
  else { const l = new OBJLoader(man), mtl = files.find(f => /\.mtl$/i.test(f.name)); if (mtl) { const m = new MTLLoader(man).parse(await mtl.text(), ''); m.preload(); l.setMaterials(m); } obj = l.parse(new TextDecoder().decode(buf)); }
  if (pending) await Promise.race([idle, new Promise(r => setTimeout(r, 15000))]);
  const parts = fromObject(obj); if (!parts.length) throw new Error('File không chứa khối 3D nào.');
  // đoán đơn vị: công trình hiếm khi lớn hơn 1,5 km
  const box = new THREE.Box3(); for (const p of parts) { p.geometry.computeBoundingBox(); box.union(p.geometry.boundingBox); } const s = box.getSize(new THREE.Vector3()), mx = Math.max(s.x, s.y, s.z);
  if (ext !== 'glb' && ext !== 'gltf') { unit = mx > 15000 ? 0.001 : mx > 1500 ? 0.01 : 1; zUp = ext === 'obj' && s.z > 0 && s.y > s.z * 3; }
  return { parts, unit, zUp, name: main.name, missing: [...missing] };
}

/* Mô hình mẫu để thử app khi chưa có file dự án */
export function sampleModel() {
  const mg = new Merger(), box = new THREE.BoxGeometry(1, 1, 1), M = new THREE.Matrix4(), I4 = new THREE.Quaternion();
  const mats = { wall: ['Tường sơn trắng', 'paint', '#efece5'], slab: ['Sàn bê tông', 'concrete', '#c9c6bf'], glass: ['Kính', 'glass', '#9fb8c4'], frame: ['Khung nhôm', 'metal', '#3a3d40'], wood: ['Lam gỗ', 'wood', '#a8703f'], brick: ['Tường gạch', 'brick', '#a5563d'], pave: ['Sân lát', 'tile', '#cfcac0'], water: ['Hồ nước', 'water', '#3c8296'], leaf: ['Cây xanh', 'grass', '#56753a'], trunk: ['Thân cây', 'wood', '#6b4c34'] };
  const add = (g, k, x, y, z, a, b, c) => { const m = mats[k]; M.compose(new THREE.Vector3(x, y, z), I4, new THREE.Vector3(a, b, c)); mg.add(m[0], { name: m[0], kind: m[1], color: m[2], src: {} }, g.attributes.position.array, g.attributes.normal.array, null, g.index ? g.index.array : Uint32Array.from({ length: g.attributes.position.count }, (_, i) => i), M); };
  const b = (k, x, y, z, w, h, d) => add(box, k, x + w / 2, y + h / 2, z + d / 2, w, h, d);
  b('pave', -15, 0, -9, 30, 0.15, 22); b('water', -13, 0.12, 6.5, 11, 0.1, 4.5); 
  for (let f = 0; f < 3; f++) {
    const y = 0.15 + f * 3.6, ox = f === 1 ? -1.5 : 0, w = f === 2 ? 13 : 20, x0 = -10 + ox;
    b('slab', x0 - 0.6, y, -6.6, w + 1.2, 0.35, 11.8 + (f === 1 ? 1.4 : 0));
    b('wall', x0, y + 0.35, -6, w, 3.25, 0.3); b('brick', x0, y + 0.35, -6, 0.3, 3.25, 10); b('wall', x0 + w - 0.3, y + 0.35, -6, 0.3, 3.25, 10);
    const n = f === 2 ? 6 : 9, s = (w - 0.6) / n;
    for (let i = 0; i < n; i++) {
      const x = x0 + 0.3 + i * s, solid = (i + f * 2) % 4 === 3;
      if (solid) b('brick', x, y + 0.35, 3.6, s, 3.25, 0.3); else b('glass', x + 0.04, y + 0.4, 3.75, s - 0.08, 3.15, 0.04);
      b('frame', x - 0.04, y + 0.35, 3.68, 0.08, 3.25, 0.16);
    }
    if (f === 1) for (let i = 0; i < 26; i++) b('wood', x0 + 0.4 + i * 0.3, y + 0.35, 4.9, 0.08, 3.25, 0.2);
    for (let i = 0; i < 4; i++) b('slab', x0 + 0.5 + i * (w - 1.4) / 3, y, 4.2, 0.4, 3.6, 0.4);
    if (f < 2) { b('frame', x0, y + 4.9, 4.9, w, 0.05, 0.05); for (let i = 0; i <= 20; i++) b('frame', x0 + i * w / 20 - 0.02, y + 3.95, 4.9, 0.03, 0.95, 0.03); }
  }
  b('slab', -10.9, 10.95, -6.9, 14.8, 0.4, 12.6); b('wall', 3.4, 7.7, -6, 6.6, 0.9, 0.2); b('wall', 9.8, 7.7, -6, 0.2, 0.9, 10);
  const ico = new THREE.IcosahedronGeometry(1, 2); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (const [x, z, h] of [[-17, 3, 6], [-18, -6, 7.5], [16.5, 9, 5.5], [18, -3, 7], [12, -13, 8], [-6, -14, 7], [3, 13.5, 4.5]]) { add(box, 'trunk', x, h * 0.3, z, 0.25, h * 0.6, 0.25); for (let i = 0; i < 26; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * h * 0.25, e = h * (0.09 + r() * 0.08); add(ico, 'leaf', x + Math.cos(a) * q, h * (0.55 + r() * 0.4), z + Math.sin(a) * q, e, e * 0.8, e); } }
  return { parts: mg.parts(), unit: 1, zUp: false, name: 'Nhà mẫu' };
}
