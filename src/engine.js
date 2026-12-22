// Dựng hình 3D. Chất lượng cao = cộng dồn nhiều mẫu: nắng có bóng mềm, bóng đổ từ bầu trời, khử răng cưa, nhòe chuyển động
import * as THREE from 'three';

export const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.localClippingEnabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const floatOK = renderer.extensions.has('EXT_color_buffer_float') && renderer.extensions.has('EXT_float_blend');

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 5000);
const root = new THREE.Group(); scene.add(root);
const C = h => new THREE.Color(h);

export const SKIES = {
  day: { name: 'Nắng đẹp', zen: '#2f6cc0', hor: '#c4dcf0', sun: '#fff0d8', si: 4.2, ki: 1.0, cloud: 0.5, el: 42, az: 60 },
  golden: { name: 'Nắng chiều', zen: '#5277ad', hor: '#ffcf9c', sun: '#ffb26b', si: 4.2, ki: 0.8, cloud: 0.55, el: 14, az: 70 },
  overcast: { name: 'Trời nhiều mây', zen: '#a9b5c0', hor: '#dfe5ea', sun: '#ffffff', si: 0.7, ki: 1.25, cloud: 0.95, el: 50, az: 40 },
  dusk: { name: 'Chạng vạng, đèn sáng', zen: '#2a4688', hor: '#cfa79c', sun: '#ff9a6b', si: 0.5, ki: 0.6, cloud: 0.6, el: 5, az: 100, glow: 1.6 },
  studio: { name: 'Nền trắng', zen: '#ffffff', hor: '#ffffff', sun: '#ffffff', si: 2.2, ki: 1.0, cloud: 0, el: 48, az: 45 },
};

/* ---------- bầu trời ---------- */
const skyU = { zen: { value: C('#fff') }, hor: { value: C('#fff') }, sunC: { value: C('#fff') }, sunD: { value: new THREE.Vector3(0, 1, 0) }, ki: { value: 1 }, cloud: { value: 0 }, disc: { value: 1 } };
const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 zen,hor,sunC,sunD;uniform float ki,cloud,disc;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,zen,pow(y,.55));
    float s=max(dot(v,sunD),0.);c+=sunC*(pow(s,8.)*.10+pow(s,64.)*.18)*step(.001,cloud);
    if(cloud>0.&&v.y>.005){vec2 q=v.xz/(v.y+.18)*1.3;float f=fbm(q+fbm(q*1.7)*.6);
      float m=smoothstep(1.-cloud*.95,1.25-cloud*.7,f+.18)*smoothstep(0.,.16,v.y);
      vec3 cc=mix(mix(hor,vec3(1.),.55),mix(hor,zen,.35)*.85,smoothstep(.45,.85,f))+sunC*pow(s,6.)*.15;c=mix(c,cc,m*.85);}
    c+=sunC*smoothstep(.9994,.9998,s)*12.*disc;
    gl_FragColor=vec4(c*ki,1.);}`,
}));
dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
const pmrem = new THREE.PMREMGenerator(renderer); let envRT;

/* ---------- đèn ---------- */
const mkLight = size => { const l = new THREE.DirectionalLight('#fff', 1); l.castShadow = true; l.shadow.mapSize.set(size, size); scene.add(l, l.target); return l; };
const sun = mkLight(4096), skyL = mkLight(2048);
export function shadowSize(a, b) { for (const [l, n] of [[sun, a], [skyL, b]]) if (l.shadow.mapSize.x !== n) { l.shadow.mapSize.set(n, n); l.shadow.map?.dispose(); l.shadow.map = null; fitShadow(l); } }
let R = 20, center = new THREE.Vector3(), sunDir = new THREE.Vector3(0, 1, 0), look = SKIES.day, skyRad = C('#fff');
export let modelBox = new THREE.Box3(), groundY = 0;

function aim(l, dir) { l.position.copy(center).addScaledVector(dir, R * 3); l.target.position.copy(center); l.target.updateMatrixWorld(); }
function fitShadow(l) {
  const c = l.shadow.camera, e = R * 1.25; c.left = c.bottom = -e; c.right = c.top = e; c.near = R * 0.5; c.far = R * 6; c.updateProjectionMatrix();
  l.shadow.normalBias = 2 * e / l.shadow.mapSize.x * 2.2; l.shadow.bias = -0.0004;
}

/* ---------- vật liệu ---------- */
export const KINDS = { original: 'Giữ nguyên', paint: 'Sơn', glass: 'Kính', metal: 'Kim loại', wood: 'Gỗ', brick: 'Gạch xây', tile: 'Gạch lát', concrete: 'Bê tông', grass: 'Cỏ', water: 'Nước' };
const N = 512;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function noise(cells) { // nhiễu lặp lại được
  const g = Float32Array.from({ length: cells * cells }, rnd), s = x => x * x * (3 - 2 * x);
  return (x, y) => { const X = x * cells, Y = y * cells, i = Math.floor(X), j = Math.floor(Y), u = s(X - i), v = s(Y - j), q = (a, b) => g[((b % cells + cells) % cells) * cells + ((a % cells + cells) % cells)];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
}
function tex(f) {
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const v = Math.max(0, Math.min(1, f(x / N, y / N))) * 255, i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const n8 = noise(8), n32 = noise(32), n128 = noise(128), n256 = noise(256), cell = Array.from({ length: 256 }, rnd);
const fr = x => x - Math.floor(x);
const TEX = { // giá trị trung bình khoảng 0.8, nhân với màu người dùng chọn
  wood: [[0.6, 2.4], tex((x, y) => { const k = Math.floor(x * 4), e = fr(x * 4); return (e < 0.02 ? 0.35 : 0.72 + cell[k] * 0.14) + (n128(x * 1 + cell[k], y * 0.06) - 0.5) * 0.22 + (n32(x + cell[k + 9], y * 0.12) - 0.5) * 0.2; })],
  brick: [[0.92, 0.6], tex((x, y) => { const r = Math.floor(y * 8), X = x * 4 + (r % 2) * 0.5, e = fr(X), f = fr(y * 8); return e < 0.045 || f < 0.13 ? 0.98 : 0.68 + cell[(r * 4 + Math.floor(X) % 4) & 255] * 0.2 + (n128(x, y) - 0.5) * 0.15; })],
  tile: [[1.2, 1.2], tex((x, y) => fr(x * 2) < 0.008 || fr(y * 2) < 0.008 ? 0.5 : 0.8 + (cell[Math.floor(x * 2) + 2 * Math.floor(y * 2)] - 0.5) * 0.06 + (n8(x, y) - 0.5) * 0.05)],
  concrete: [[3, 3], tex((x, y) => 0.8 + (n8(x, y) - 0.5) * 0.14 + (n32(x, y) - 0.5) * 0.08 + (n256(x, y) - 0.5) * 0.08)],
  grass: [[5, 5], tex((x, y) => 0.8 + (n8(x, y) - 0.5) * 0.25 + (n128(x, y) - 0.5) * 0.35 + (n256(x, y) - 0.5) * 0.5)],
};
const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e6);

function build(kind, color, src = {}) {
  const m = new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 });
  if (kind === 'original') {
    if (src.map) { m.map = src.map; } if (src.normalMap) m.normalMap = src.normalMap;
    if (src.roughness != null) m.roughness = Math.max(0.05, src.roughness); if (src.metalness != null) m.metalness = src.metalness;
    if (src.alphaTest) m.alphaTest = src.alphaTest;
    if ((src.opacity ?? 1) < 0.98) { m.transparent = true; m.opacity = src.opacity; m.depthWrite = false; }
  }
  if (kind === 'glass') m.color.lerp(C('#b9c6cb'), 0.65);
  if (kind === 'glass') Object.assign(m, { roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 1.6 });
  if (kind === 'metal') Object.assign(m, { roughness: 0.32, metalness: 0.9 });
  if (kind === 'water') Object.assign(m, { roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.85 });
  if (kind === 'wood') m.roughness = 0.6; if (kind === 'tile') m.roughness = 0.3;
  if (TEX[kind]) {
    const [sz, t] = TEX[kind], far = kind === 'grass' || kind === 'concrete';
    m.onBeforeCompile = s => {
      s.uniforms.tx = { value: t }; s.uniforms.sz = { value: new THREE.Vector2(...sz) };
      s.vertexShader = 'varying vec3 vWP;varying vec3 vWN;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;vWN=mat3(modelMatrix)*objectNormal;');
      s.fragmentShader = 'varying vec3 vWP;varying vec3 vWN;uniform sampler2D tx;uniform vec2 sz;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        vec3 an=abs(vWN);vec2 bu=(an.y>an.x&&an.y>an.z?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy))/sz;
        float tv=texture2D(tx,bu).r*1.25;${far ? 'tv*=texture2D(tx,bu*.137+.3).r*1.25;' : ''}diffuseColor.rgb*=tv;`);
    };
    m.customProgramCacheKey = () => 'box' + far;
  }
  return m;
}
const applyGlow = () => { for (const s of slots) { if (s.mesh.material.emissive) { const g = s.kind === 'glass' ? look.glow || 0 : 0; s.mesh.material.emissive.set('#ffb869'); s.mesh.material.emissiveIntensity = g; } } };

export let slots = []; // {key,name,kind,color,src,mesh,base:{kind,color}}
export function setModel(parts, { scale = 1, zUp = false } = {}) {
  for (const s of slots) { root.remove(s.mesh); s.mesh.geometry.dispose(); s.mesh.material.dispose(); }
  slots = parts.map(p => {
    const mesh = new THREE.Mesh(p.geometry, build(p.kind, p.color, p.src)); mesh.castShadow = p.kind !== 'glass' && p.kind !== 'water'; mesh.receiveShadow = true; root.add(mesh);
    mesh.material.clippingPlanes = [clip]; mesh.material.clipShadows = true;
    return { ...p, mesh, base: { kind: p.kind, color: p.color } };
  });
  setTransform(scale, zUp);
}
export function setTransform(scale, zUp) {
  root.position.set(0, 0, 0); root.scale.setScalar(scale); root.rotation.set(zUp ? -Math.PI / 2 : 0, 0, 0); root.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(root), c = b.getCenter(new THREE.Vector3());
  root.position.set(-c.x, -b.min.y, -c.z); root.updateMatrixWorld(true);
  modelBox = new THREE.Box3().setFromObject(root);
  const s = modelBox.getBoundingSphere(new THREE.Sphere()); R = Math.max(s.radius, 0.01); center.copy(s.center);
  fitShadow(sun); fitShadow(skyL); camera.near = R / 400; camera.far = R * 80;
}
export function setMaterials(over = {}) {
  for (const s of slots) {
    const o = { ...s.base, ...(over[s.key] || {}) };
    if (o.kind === s.kind && o.color === s.color) continue;
    s.kind = o.kind; s.color = o.color; s.mesh.material.dispose(); s.mesh.material = build(o.kind, o.color, s.src);
    s.mesh.material.clippingPlanes = [clip]; s.mesh.material.clipShadows = true; s.mesh.castShadow = o.kind !== 'glass' && o.kind !== 'water';
  }
  applyGlow();
}

/* ---------- mặt đất ---------- */
const GROUND = { grass: ['grass', '#6f8a45'], concrete: ['concrete', '#b9b7b1'], white: ['paint', '#ffffff'] };
export const GROUNDS = { grass: 'Cỏ', concrete: 'Bê tông', white: 'Trắng trơn', none: 'Không có (mô hình đã có địa hình)' };
const ground = new THREE.Mesh(new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2), build('grass', '#6f8a45')); ground.receiveShadow = true; scene.add(ground);
let envKey = '', groundKind = '';
export function setLook(L) {
  look = SKIES[L.sky] || SKIES.day;
  const e = THREE.MathUtils.degToRad(L.el), a = THREE.MathUtils.degToRad(L.az);
  sunDir.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  skyU.zen.value.set(look.zen); skyU.hor.value.set(look.hor); skyU.sunC.value.set(look.sun); skyU.sunD.value.copy(sunDir); skyU.ki.value = look.ki; skyU.cloud.value = look.cloud;
  sun.color.set(look.sun); renderer.toneMappingExposure = L.exposure;
  skyRad = C(look.zen).lerp(C(look.hor), 0.5).multiplyScalar(look.ki);
  scene.fog = new THREE.Fog(C(look.hor).multiplyScalar(look.ki), R * 6, R * 34);
  if (L.ground !== groundKind) { groundKind = L.ground; const g = GROUND[L.ground]; if (g) { ground.material.dispose(); ground.material = build(...g); } }
  ground.visible = L.ground !== 'none'; ground.scale.set(R * 45, 1, R * 45); groundY = L.groundY; ground.position.y = groundY - R * 0.0008;
  const k = [L.sky, L.az, L.el].join();
  if (k !== envKey) {
    envKey = k; const es = new THREE.Scene(), d = dome.clone(); skyU.disc.value = 0; es.add(d);
    const g = new THREE.Mesh(new THREE.CircleGeometry(50, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: skyRad.clone().multiplyScalar(0.35) })); g.position.y = -2; es.add(g);
    envRT?.dispose(); envRT = pmrem.fromScene(es, 0, 0.1, 100); scene.environment = envRT.texture; skyU.disc.value = 1; g.geometry.dispose(); g.material.dispose();
  }
  applyGlow();
}

/* ---------- cộng dồn mẫu ---------- */
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const vs = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(14.)),1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false });
const outMat = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec2 q=u-.5;gl_FragColor=vec4(texture2D(t,u).rgb*k*(1.-dot(q,q)*.32),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}', depthTest: false, depthWrite: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), addMat); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad);
let W = 0, H = 0, one, smp, acc;
export function resize(w, h) {
  if (w === W && h === H) return; W = w; H = h; renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  one?.dispose(); smp?.dispose(); acc?.dispose();
  one = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  smp = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  acc = new THREE.WebGLRenderTarget(w, h, { type: floatOK ? THREE.FloatType : THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
}
const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
function place(v, fov, cut) {
  camera.fov = fov; camera.aspect = W / H; camera.position.copy(v.p); camera.up.set(0, 1, 0); camera.lookAt(v.t); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  clip.constant = cut == null ? 1e6 : modelBox.min.y + (modelBox.max.y - modelBox.min.y) * cut * 1.002;
}
function out(t, k) { quad.material = outMat; outMat.uniforms.t.value = t; outMat.uniforms.k.value = k; renderer.setRenderTarget(null); renderer.render(qs, quadCam); }

export function renderFast(v, fov, cut) {
  camera.clearViewOffset(); place(v, fov, cut); aim(sun, sunDir); sun.intensity = look.si; skyL.visible = false; scene.environmentIntensity = 0.85;
  renderer.setRenderTarget(one); renderer.render(scene, camera); out(one.texture, 1); return renderer.domElement;
}
const tmp = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
export function sample(i, v, fov, cut) {
  const a = halton(i + 1, 2), b = halton(i + 1, 3), c = halton(i + 1, 5), d = halton(i + 1, 7);
  camera.setViewOffset(W, H, a - 0.5, b - 0.5, W, H); place(v, fov, cut);
  t1.set(0, 1, 0).cross(sunDir).normalize(); t2.copy(sunDir).cross(t1);
  const r = 0.012 * Math.sqrt(a); tmp.copy(sunDir).addScaledVector(t1, r * Math.cos(6.2832 * b)).addScaledVector(t2, r * Math.sin(6.2832 * b)).normalize(); aim(sun, tmp); sun.intensity = look.si;
  const y = 0.06 + 0.94 * c, q = Math.sqrt(1 - y * y); tmp.set(q * Math.cos(6.2832 * d), y, q * Math.sin(6.2832 * d)); aim(skyL, tmp);
  skyL.visible = true; skyL.color.copy(skyRad); skyL.intensity = 2 * Math.PI * 0.7; scene.environmentIntensity = 0.3;
  renderer.setRenderTarget(smp); renderer.render(scene, camera);
  renderer.setRenderTarget(acc); renderer.autoClear = false;
  if (i === 0) { renderer.setClearColor(0, 0); renderer.clear(); }
  quad.material = addMat; addMat.uniforms.t.value = smp.texture; renderer.render(qs, quadCam); renderer.autoClear = true;
}
export function resolve(count) { out(acc.texture, 1 / count); return renderer.domElement; }

const ray = new THREE.Raycaster();
export function pick(x, y, v, fov) { // x,y trong -1..1
  camera.clearViewOffset(); place(v, fov, null); ray.setFromCamera(new THREE.Vector2(x, y), camera);
  const h = ray.intersectObjects(slots.map(s => s.mesh), false)[0]; return h && slots.find(s => s.mesh === h.object);
}
