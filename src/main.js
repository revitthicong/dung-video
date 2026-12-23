import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec, Input, BlobSource, ALL_FORMATS, CanvasSink } from 'mediabunny';
import { FILM, prompt } from './film.js';
import { realPrompt, carPrompt, nightPrompt, REAL, KINDS, LEVELS } from './that.js';
import * as K from './kling.js';
import { paint, gpu, skyShare, broken, forget, horizon, inCar } from './alive.js';
import { sketch, alike, detail, pair, votes } from './folders.js';
import { scan } from './auto.js'; import { runRoads, band } from './roads.js'; import { nightPair, forgetNight, dusk } from './night.js'; import { TRANS, INTRO, STYLE, mix, isMix, intro, OLD } from './trans.js';
import { MOVES, viewAt, autoClips } from './camera.js';
import { loadModel, sampleModel, MODEL_EXT, IMAGE_EXT } from './loaders.js';

let E = null; // phần 3D nặng nên chỉ nạp khi thật sự có mô hình
const need3D = async () => { if (E) return; E = await import('./engine.js'); E.renderer.domElement.addEventListener('webglcontextlost', () => toast('Card đồ hoạ bị quá tải. Hãy lưu dự án rồi mở lại app.')); };
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
// Chạy trong tab "Video kiến trúc" của app Dựng video thi công: lưu bằng hộp thoại Windows của app đó
const HOST = (() => { try { const p = window.parent; return p !== window && typeof p.setArchVideo === 'function' && typeof p.saveFile === 'function' ? p : null; } catch { return null; } })();
async function openFlow() { // trong app thi công (cửa sổ Edge) thì nhờ app mở bằng Google Chrome
  const u = 'https://labs.google/fx/tools/flow'; if (HOST && typeof HOST.api === 'function') try { if ((await HOST.api('/api/openweb', { u }))?.ok) return true; } catch { }
  return open(u, '_blank');
}
const ICON = {
  moon: 'M20 14.5A8.5 8.5 0 119.5 4 7 7 0 0020 14.5z',
  folder: 'M3 19V6h6l2 2h10v11zM3 11h18', close: 'M6 6l12 12M18 6L6 18', reload: 'M20 5v5h-5M20 10a8 8 0 10 0 5',
  shade: 'M9 12a4 4 0 110-8 4 4 0 010 8M9 12v5M7 17l13 3M13 20h7M15 17h5', road: 'M8 4L4 20M16 4l4 16M12 5v3M12 11v3M12 17v3', car: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v2M17 16v2', leaf: 'M5 19c0-9 5-14 15-14 0 10-5 15-14 14M5 21c1-6 4-9 9-11', check: 'M5 13l4 4L19 7',
  out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-3', open: 'M3 19V6h6l2 2h8v3M3 19l3-8h16l-3 8z', save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', shot: 'M4 7h4l1.5-2h5L16 7h4v12H4zM12 16a3 3 0 100-6 3 3 0 000 6', film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M4 14h4M16 10h4M16 14h4', play: 'M7 5l12 7-12 7z', pause: 'M8 5v14M16 5v14', plus: 'M12 5v14M5 12h14', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', left: 'M14 6l-6 6 6 6', right: 'M10 6l6 6-6 6', del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', pin: 'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4', sun: 'M12 16a4 4 0 100-8 4 4 0 000 8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5', brush: 'M4 20c0-3 1-5 4-5 2 0 3 3 0 4.500-1 .5-3 .5-4 .5zM10 14L20 4M11 16l9-12', music: 'M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0M20 16a3 3 0 11-6 0 3 3 0 016 0', wand: 'M4 20L15 9M17 3v4M15 5h4M20 11v3M18.500 12.500h3M9 4v2M8 5h2',
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
for (const [id, i, t] of [['bModel', 'cube', 'Nhập mô hình'], ['bImg', 'image', 'Thêm ảnh, clip'], ['bFilm', 'film', 'Dựng phim'], ['wFilm', 'film', 'Nhập ảnh, tự dựng thành phim'], ['bUndo', 'undo', ''], ['bOpen', 'open', 'Mở'], ['bSave', 'save', 'Lưu'], ['bShot', 'shot', 'Lưu ảnh'], ['bExport', 'film', 'Xuất MP4'], ['bPlay', 'play', ''], ['addScene', 'plus', 'Cảnh mô hình'], ['dup', 'copy', 'Nhân đôi'], ['left', 'left', ''], ['right', 'right', ''], ['del', 'del', 'Xoá cảnh'], ['wImg', 'image', 'Thêm ảnh hoặc clip'], ['wModel', 'cube', 'Nhập mô hình 3D'], ['wOpen', 'open', 'Mở dự án đã lưu'], ['wSample', 'play', 'Xem thử nhà mẫu 3D'], ['useView', 'pin', 'Dùng góc này cho cảnh'], ['mkDone', 'check', 'Xong, xem thử'], ['mkNext', 'right', 'Ảnh tiếp'], ['bFd', 'folder', 'Thư mục ảnh'], ['wFd', 'folder', 'Lấy ảnh từ 2 thư mục'], ['fdX', 'close', 'Đóng']]) $(id).innerHTML = ic(i) + t;
$('fModel').accept = '.ifc,.fbx,.glb,.gltf,.bin,.obj,.mtl,.jpg,.jpeg,.png,.webp';

/* ---------- trạng thái ---------- */
let P = { name: 'Dự án của tôi', ratio: '16:9', height: 1080, fps: 30, quality: 24, look: { sky: 'day', az: 60, el: 42, exposure: 0.8, ground: 'grass', groundY: 0 }, model: { file: '', unit: 1, zUp: false }, mats: {}, clips: [], logo: null, music: null, volume: 0.8 };
const A = new Map(); // tài nguyên: id -> {src, bmp} hoặc {name, buf}
let sample = false, hasModel = false, sel = 0, T = 0, playing = false, free = false, tab = 'scene', matSel = null, dirty = 1, idleN = 0, exporting = false;
const undo = []; let lastKey = '', lastAt = 0;
const blankP = JSON.stringify(P); const dirtyP = () => exporting || jobs.size > 0 || P.clips.length > 0 && state() !== clean; let clean = ''; const state = () => JSON.stringify([P, [...takes]]), saved = () => { clean = state(); };
function edit(fn, key = '') {
  const now = performance.now(); if (!key || key !== lastKey || now - lastAt > 900) { undo.push(JSON.stringify(P)); if (undo.length > 80) undo.shift(); } lastKey = key; lastAt = now;
  fn(); apply(); if (!key) panel(); timeline(); $('bUndo').disabled = false;
}
$('bUndo').onclick = () => { if (!undo.length) return; const s0 = P.clips[sel]?.img; P = JSON.parse(undo.pop()); lastKey = ''; sel = Math.min(sel, Math.max(0, P.clips.length - 1)); T = Math.min(T, total()); setUnit(); if (P.clips[sel]?.img !== s0) endMark(); apply(); panel(); timeline(); $('bUndo').disabled = !undo.length; };
$('bUndo').disabled = true;
let unitKey = '';
const setUnit = () => { const k = P.model.unit + '|' + P.model.zUp; if (hasModel && k !== unitKey) { unitKey = k; E.setTransform(P.model.unit, P.model.zUp); } };
function apply() { for (const c of P.clips) c.uid ||= uid(); if (hasModel) { E.setLook(P.look); E.setMaterials(P.mats); } $('welcome').hidden = !!P.clips.length; $('name').value = P.name; sizeStage(); touch(); thumbsSoon(); }
const touch = () => { dirty = 1; idleN = 0; };
const ratio = () => { const [a, b] = P.ratio.split(':').map(Number); return a / b; };
const dims = (h = P.height) => { const r = ratio(), short = h, w = r >= 1 ? short * r : short, hh = r >= 1 ? short : short / r; return [Math.round(w / 2) * 2, Math.round(hh / 2) * 2]; };
const total = () => P.clips.reduce((s, c) => s + c.dur, 0);
function at(t) { let s = 0; for (let i = 0; i < P.clips.length; i++) { const c = P.clips[i]; if (t < s + c.dur || i === P.clips.length - 1) return { i, c, l: Math.min(t - s, c.dur), s }; s += c.dur; } return null; }
const startOf = i => P.clips.slice(0, i).reduce((s, c) => s + c.dur, 0);
const toast = m => { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').hidden = true, 7000); };

/* ---------- vẽ một khung hình ---------- */
const fovOf = c => c.fov || 45;
const cutOf = (c, l) => c.effect === 'build' ? Math.min(1, Math.max(0.004, 1 - (1 - Math.min(1, l / (c.dur * 0.7))) ** 1.6)) : null;
function modelFast(c, l) { return E.renderFast(viewAt(c, l / c.dur), fovOf(c), cutOf(c, l)); }
function modelFine(c, l, n) { for (let i = 0; i < n; i++) { const lt = l + ((i + 0.5) / n - 0.5) * 0.5 / P.fps; E.sample(i, viewAt(c, lt / c.dur), fovOf(c), cutOf(c, lt)); } return E.resolve(n); }
const needOf = c => c.need ? { need: c.need, ai: !!c.prompt, p: c.prompt, move: c.move0 || 'in' } : c.role != null && FILM[c.role];
const marksOf = c => P.alive?.[c.img] || {};
// kiểu chuyển cảnh: cùng một ảnh thì máy quay bay thẳng sang khung mới, khác ảnh thì quét mềm
const transOf = i => { const c = P.clips[i], p = P.clips[i - 1], k = c?.trans; if (!p || !k || k === 'fade') return 'fade'; const same = c.type === 'image' && p.type === 'image' && c.img && c.img === p.img && c.fit !== 'contain' && p.fit !== 'contain' && !!c.live === !!p.live; return k !== 'auto' ? k : same ? 'glide' : 'dip'; };
const flowTime = (c, l) => { if (c.flow) return [c.flow[0] + l, c.flow[1]]; let i = P.clips.indexOf(c), t = l; while (i > 0 && transOf(i) === 'glide') t += P.clips[--i].dur; return [t, P.clips[Math.max(0, i)].dur / 2]; }; // bay liền mạch thì mây, lá, xe cũng chạy tiếp
/* ---------- kết phim ban đêm: cảnh cuối tối dần rồi đèn bật lên ---------- */
const nightOf = (cs = P.clips) => cs.find(c => c.night), lastDay = (cs = P.clips) => cs.findLast(c => c.type === 'image' && !c.night && A.get(c.img)?.bmp);
function dropNight(cs) { const n = nightOf(cs); if (!n) return cs; if (n.title || n.sub) { const d = lastDay(cs); if (d && !d.title && !d.sub) { d.title = n.title; d.sub = n.sub; d.style = n.style; } } return cs.filter(c => !c.night); }
function putNight(cs, id) {
  cs = dropNight(cs); const d = lastDay(cs); if (!d) return cs; const a = A.get(d.img).bmp, r = ratio(), W = 1600, H = W / r, [x, y, w, h] = boxOf(W, H, { ...d, fit: 'cover' }, d.dur, a), v = n => Math.round(n * 1e4) / 1e4, from = [v((W / 2 - x) / w), v((H / 2 - y) / h), v(Math.min(1, Math.max(W / a.width, H / a.height) * a.width / w))];
  const z0 = 1 / Math.max(1, boxOf(W, H, { ...d, fit: 'cover' }, 0, a)[2] / (Math.max(W / a.width, H / a.height) * a.width)), z = z0 > .93 ? .86 : 1, lim = n => Math.min(1 - z / 2, Math.max(z / 2, n));
  cs.splice(cs.indexOf(d) + 1, 0, { type: 'image', img: id, night: d.img, move: 'frame', move0: 'frame', amount: 1, fit: 'cover', from, to: [v(lim(from[0])), v(lim(from[1])), v(z)], dur: 11, fade: 6.5, trans: 'night', tAt: 6, nv: 2, title: d.title, sub: d.sub, style: 'lower', live: false }); d.title = d.sub = ''; return cs;
}
function nightDay(id) { // ảnh đêm thuộc góc ngày nào; không chắc thì trả về null
  const n = detail(A.get(id).bmp), L = [...new Set(P.clips.filter(c => c.type === 'image' && !c.night && A.get(c.img)?.bmp).map(c => c.img))].map(d => [votes(detail(A.get(d).bmp), n), d]).sort((a, b) => b[0] - a[0]); return L[0] && L[0][0] >= .11 && (!L[1] || L[0][0] >= L[1][0] * 1.5) ? L[0][1] : null;
}
function endWith(cs, day) { // đổi cảnh cuối sang đúng góc của ảnh đêm
  cs = dropNight(cs); const d = lastDay(cs); if (!day || !d || d.img === day) return cs; const cut = { move: 'frame', move0: 'frame', from: [.5, .5, .88], to: [.5, .5, 1], intro: '' };
  if (cs.some(c => c !== d && c.img === d.img)) Object.assign(d, cut, { img: day }); else { cs.splice(cs.indexOf(d) + 1, 0, { type: 'image', img: day, amount: 1, fit: 'cover', dur: 5, fade: .9, trans: 'auto', title: d.title, sub: d.sub, style: d.style || 'lower', live: !!d.live, ...cut }); if (cs.indexOf(d) > 0) d.title = d.sub = ''; } return cs;
}
/* ---------- chọn ảnh mở đầu và ảnh kết phim ---------- */
const filmImgs = () => [...new Set(P.clips.filter(c => c.type === 'image' && !c.night && A.get(c.img)?.bmp).map(c => c.img))], picSrc = new Map();
const picOf = id => { if (!picSrc.has(id)) { const b = A.get(id).bmp, [cv, g] = newCv(192, 108), k = Math.max(192 / b.width, 108 / b.height); g.imageSmoothingQuality = 'high'; g.drawImage(b, (192 - b.width * k) / 2, (108 - b.height * k) / 2, b.width * k, b.height * k); picSrc.set(id, cv.toDataURL('image/jpeg', .8)); } return picSrc.get(id); };
const strip = (k, n) => { const L = filmImgs(), on = k === 'first' ? P.clips.find(c => c.type === 'image' && !c.night)?.img : lastDay()?.img; return L.length < 2 ? '' : `<p class="lb">${n}</p><div class="pics" role="group" aria-label="${n}">${L.map((id, i) => `<button data-${k}="${id}" class="${id === on ? 'on' : ''}" aria-pressed="${id === on}" title="${esc(A.get(id).name || '')}"><img src="${picOf(id)}" alt=""><span>Ảnh ${i + 1}</span></button>`).join('')}</div>`; };
function firstWith(cs, id) { // đưa mọi cảnh của ảnh này lên đầu, trừ cảnh kết
  const end = lastDay(cs), old = cs[0], mv = cs.filter(c => c.img === id && c.type === 'image' && !c.night && (c !== end || !cs.some(x => x !== c && x.img === id))); if (!mv.length || mv[0] === old) return cs; const n = mv[0]; if (old.title && !n.title) { n.title = old.title; n.sub = old.sub; n.style = old.style; old.title = old.sub = ''; }
  old.trans = 'auto'; old.fade = Math.min(old.dur / 2, n.fade || .9); n.fade = 0; return [...mv, ...cs.filter(c => !mv.includes(c))];
}
function setEnds(k, id) { pause(); const ng = nightOf(), lost = k === 'last' && ng && ng.night !== id; edit(() => { P[k] = id; P.clips = k === 'first' ? firstWith(P.clips, id) : ng && !lost ? P.clips : endWith(P.clips, id); sel = Math.min(sel, P.clips.length - 1); }); seek(k === 'first' ? 0 : Math.max(0, startOf(P.clips.indexOf(lastDay())) + .5)); toast(k === 'first' ? 'Phim đã mở đầu bằng ảnh này.' : 'Phim đã kết bằng ảnh này.' + (lost ? ' Ảnh đêm cũ thuộc góc khác nên đã bỏ, hãy làm ảnh đêm mới cho góc này.' : '')); }
const nightBox = inOut => (inOut ? '' : strip('last', 'Ảnh kết phim, cũng là ảnh sẽ làm đêm')) + (nightOf() ? `<p>Đã có: ở cảnh cuối, trời tối dần rồi đèn bật lên.</p><div class="row"><button id="ngTry" class="go">${ic('play')}Xem thử</button><button id="ngPick">${ic('image')}Đổi ảnh đêm</button><button id="ngRm">${ic('del')}Bỏ cảnh đêm</button></div>` : `<p>Ở cảnh cuối, trời tối dần rồi đèn bật lên. Chỉ cần một ảnh đêm làm từ ảnh cuối của phim.</p>`) + `<details ${nightOf() ? '' : 'open'}><summary>Cách làm ảnh đêm trên Flow</summary><div><p>Bấm nút đầu để chép câu lệnh, tải ảnh cuối và mở Flow. Bên Flow chọn tạo <b>hình ảnh</b>, thêm ảnh vừa tải rồi dán. Tải ảnh đêm về và bấm nút thứ hai.</p><button id="ngFlow">${ic('out')}Chép câu lệnh và mở Flow</button><button id="ngPick2" class="${nightOf() ? '' : 'go'}">${ic('moon')}Chọn ảnh đêm vừa tải</button><label>Câu lệnh ảnh đêm<textarea id="ngP" rows="6">${esc(nightPrompt())}</textarea></label></div></details>`;
async function setNight(id) { await busy('Đang khớp ảnh đêm với ảnh ngày'); await wake([{ type: 'image', img: id }]); const day = nightDay(id); edit(() => { P.clips = putNight(endWith(P.clips, day), id); if (day) P.last = day; sel = Math.min(sel, P.clips.length - 1); }); const i = P.clips.findIndex(c => c.night), pr = i >= 0 && pairOf(P.clips[i]); busy(); if (i < 0) return toast('Hãy thêm ảnh ban ngày vào phim trước.'); const a = A.get(id).bmp, b = A.get(P.clips[i].night).bmp; seek(Math.max(0, startOf(i) - 1)); play(); toast('Đã thêm cảnh kết ban đêm.' + (!pr.ok ? ' Ảnh đêm khác ảnh ngày nhiều quá nên không khớp được, hãy tạo lại trên Flow với đúng ảnh app đã tải.' : Math.abs(a.width / a.height / (b.width / b.height) - 1) > .03 ? ' Ảnh đêm khác tỉ lệ với ảnh ngày nên có thể bị lệch, nên làm lại trên Flow với đúng ảnh đã tải.' : '')); }
function restyle(k) { // áp kiểu phim; bấm nhiều lần không làm thời lượng cộng dồn
  const s = STYLE[k]; let n = 0, z = 0; const seen = new Set(); P.vstyle = k; P.grade = s.grade; P.bars = s.bars || 0;
  P.clips.forEach((c, i) => { if (c.night) return; const p = P.clips[i - 1], same = p && p.type === 'image' && c.type === 'image' && c.img === p.img;
    if (c.type === 'image') { const d = c.durS === c.dur ? c.dur0 : c.dur; c.dur0 = d; c.dur = c.durS = Math.max(2.5, Math.round(d * s.k * 2) / 2); c.intro = s.intro && !seen.has(c.img) && c.dur >= 4 ? s.intro[z++ % s.intro.length] : ''; seen.add(c.img); }
    if (i) { c.trans = same ? s.same : s.t[n++ % s.t.length]; c.fade = Math.min(c.dur / 2, s.fade); } });
}
const soft = u => { u = Math.min(1, Math.max(0, u)); return u * u * u * (u * (6 * u - 15) + 10); };
let push = 1; // phóng nhẹ thêm lúc chuyển cảnh
function put(g, W, H, c, l, a, x, y, w, h) { // ảnh tĩnh đi qua card đồ hoạ để phóng nét hơn; clip video vẽ thẳng
  const o = c.type === 'image' && paint(a, c.live ? marksOf(c) : null, ...flowTime(c, l), W, H, x, y, w, h, { amount: c.liveK ?? 1, grade: P.grade || 0, fine: exporting || W > stage.width || !gpu().soft }); if (!o) return g.drawImage(a, x, y, w, h);
  const X = Math.max(0, x), Y = Math.max(0, y), R = Math.min(W, x + w) - X, B = Math.min(H, y + h) - Y; if (R > 0 && B > 0) g.drawImage(o, X, Y, R, B, X, Y, R, B);
}
function drawImageClip(g, W, H, c, l, a = picFor(c)) {
  g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
  if (!a) { const S = Math.min(W, H) / 1080; g.fillStyle = '#33363a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f1f0ed'; g.textAlign = 'center'; g.font = `700 ${50 * S}px ${FONT}`; wrap(g, 'Cần ảnh: ' + (needOf(c)?.need || 'chọn lại file'), W * 0.8).forEach((t, i) => g.fillText(t, W / 2, H * 0.48 + i * 62 * S)); return; }
  if (c.fit === 'contain') { const cover = Math.max(W / a.width, H / a.height); g.save(); g.filter = `blur(${Math.round(H / 28)}px) brightness(.55)`; const w = a.width * cover * 1.15, h = a.height * cover * 1.15; g.drawImage(a, (W - w) / 2, (H - h) / 2, w, h); g.restore(); }
  let [x, y, w, h] = boxOf(W, H, c, l, a); const g2 = glideOf(W, H, c, l, a); if (g2) [x, y, w, h] = g2;
  if (push !== 1) { x = W / 2 - (W / 2 - x) * push; y = H / 2 - (H / 2 - y) * push; w *= push; h *= push; }
  put(g, W, H, c, l, a, x, y, w, h); if (c.intro && c.type === 'image' && l >= 0 && transOf(P.clips.indexOf(c)) !== 'glide') intro(g, W, H, c.intro, l, c.dur);
}
// Các cảnh liền nhau cùng một ảnh gộp thành một cú máy: đi từ khung đầu tới khung cuối, tốc độ đều, không dừng ở chỗ nối
const joined = i => transOf(i) === 'glide' || sameShot(i), sameShot = i => { const c = P.clips[i], p = P.clips[i - 1]; return !!c?.night && c.trans === 'night' && p?.img === c.night && p.type === 'image' && p.fit !== 'contain'; }; // ngày và đêm là một cú máy
const pairOf = c => { const d = c.night && A.get(c.night)?.bmp, n = A.get(c.img)?.bmp; return d && n ? nightPair(d, n) : null; }, picFor = c => c.type === 'image' && pairOf(c)?.cv || A.get(c.img)?.bmp;
function glideOf(W, H, c, l, a) {
  const C = P.clips, i = C.indexOf(c.geo || c); if (i < 0) return; let s = i, e = i, t = l, T = c.dur; while (s > 0 && joined(s)) { s--; t += C[s].dur; T += C[s].dur; } while (e + 1 < C.length && joined(e + 1)) { e++; T += C[e].dur; } if (s === e) return;
  const A = boxOf(W, H, C[s], 0, a), B = boxOf(W, H, C[e], C[e].dur, a), u = t / T, v = u <= 1 ? .4 * u + .6 * u * u * (3 - 2 * u) : B[2] < A[2] ? 1 : 1 + .4 * (u - 1), r = B[2] / A[2], w = A[2] * r ** v, k = Math.abs(r - 1) < .02 ? v : (1 / A[2] - 1 / w) / (1 / A[2] - 1 / B[2]), m = (n, z) => n + (z - n) * k;
  const h = w * A[3] / A[2], cx = m((W / 2 - A[0]) / A[2], (W / 2 - B[0]) / B[2]), cy = m((H / 2 - A[1]) / A[3], (H / 2 - B[1]) / B[3]); return [Math.min(0, Math.max(W - w, W / 2 - cx * w)), Math.min(0, Math.max(H - h, H / 2 - cy * h)), w, h];
}
function boxOf(W, H, c, l, a) { // ảnh nằm ở đâu so với khung hình tại thời điểm l
  const u = l / c.dur, k = c.amount ?? 1, z = 0.12 * k, cover = Math.max(W / a.width, H / a.height), contain = Math.min(W / a.width, H / a.height);
  if (c.move === 'frame') { // khung = [tâm x, tâm y, bề rộng] theo tỉ lệ ảnh
    const A0 = c.from || [0.5, 0.5, 1], B0 = c.to || [0.5, 0.5, 0.8], q = Math.min(1, Math.max(0, u)), e = u + (q * q * (3 - 2 * q) - q) * 0.5, mix = i => A0[i] + (B0[i] - A0[i]) * e, s = cover * Math.max(1, 1 / (A0[2] * (B0[2] / A0[2]) ** e)), iw = a.width * s, ih = a.height * s;
    return [Math.min(0, Math.max(W - iw, W / 2 - mix(0) * iw)), Math.min(0, Math.max(H - ih, H / 2 - mix(1) * ih)), iw, ih]; }
  const base = c.fit === 'contain' ? contain : cover, m = c.move;
  const s = base * (m === 'in' ? 1 + z * u : m === 'out' ? Math.max(1, 1 + z * (1 - u)) : m === 'still' ? 1 : 1 + z), w = a.width * s, h = a.height * s;
  let x = (W - w) / 2, y = (H - h) / 2; const dx = W * z * (u - 0.5), dy = H * z * (u - 0.5);
  if (m === 'left') x += dx; if (m === 'right') x -= dx; if (m === 'up') y += dy; if (m === 'down') y -= dy; return [x, y, w, h];
}
const FONT = 'BVP,BVPV,"Segoe UI",sans-serif';
function wrap(g, s, max) { const out = []; let l = ''; for (const w of s.split(/\s+/)) { const t = l ? l + ' ' + w : w; if (l && g.measureText(t).width > max) { out.push(l); l = w; } else l = t; } if (l) out.push(l); return out; }
function caption(g, W, H, c, l) {
  if (c.tAt) { l -= c.tAt; c = { ...c, dur: c.dur - c.tAt }; } if (!c.title && !c.sub) return; const a = Math.min(1, Math.max(0, (l - 0.4) / 0.7)) * Math.min(1, Math.max(0, (c.dur - l) / 0.5)); if (a <= 0) return;
  const S = Math.min(W, H) / 1080, big = c.style === 'center'; if (!big) H -= barH(W, H); const fs = (big ? 92 : 58) * S, f2 = (big ? 38 : 32) * S, m = 72 * S, ease = (1 - (1 - a) ** 3), mw = W - 2 * m;
  g.save(); g.globalAlpha = a; g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; g.textAlign = big ? 'center' : 'left';
  g.font = `700 ${fs}px ${FONT}`; const L = c.title ? wrap(g, c.title, mw) : []; g.font = `400 ${f2}px ${FONT}`; const L2 = c.sub ? wrap(g, c.sub, mw) : [];
  const h = L.length * fs * 1.15 + L2.length * f2 * 1.4; let y = big ? (H - h) / 2 : H - m - h; const x = big ? W / 2 : m + (1 - ease) * -30 * S;
  if (big) { g.fillStyle = 'rgba(0,0,0,.38)'; g.fillRect(0, 0, W, H); } else { const q = g.createLinearGradient(0, H - m - h - 160 * S, 0, H); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, 'rgba(0,0,0,.62)'); g.fillStyle = q; g.fillRect(0, H - m - h - 160 * S, W, h + m + 160 * S); }
  g.fillStyle = '#fff'; g.font = `700 ${fs}px ${FONT}`; const al = d => a * soft((l - .4 - d) / .8); // chữ trồi lên từng dòng, có vạch nhấn
  if (P.grade && !big && L.length) { g.globalAlpha = a; g.fillStyle = '#e2583a'; const bh = h * soft((l - .3) / .9); g.fillRect(m - 26 * S, H - m - bh, 6 * S, bh); g.fillStyle = '#fff'; }
  L.forEach((s, n) => { y += fs * 1.15; if (P.grade) g.globalAlpha = al(n * .12); g.fillText(s, P.grade && !big ? m : x, y - fs * 0.25 + (P.grade ? (1 - soft((l - .4 - n * .12) / .8)) * fs * .45 : 0)); }); g.font = `400 ${f2}px ${FONT}`; L2.forEach((s, n) => { y += f2 * 1.4; if (P.grade) g.globalAlpha = al(.35 + n * .12); g.fillText(s, P.grade && !big ? m : x, y - f2 * 0.3 + (P.grade ? (1 - soft((l - .75 - n * .12) / .8)) * f2 * .5 : 0)); }); g.restore();
}
const srcTime = (c, l) => { const v = A.get(c.img); return Math.min(Math.max(0, (c.in || 0) + l * (c.speed || 1)), Math.max(0, (v?.len || 0) - 0.05)); };
const vframes = new Map(); // khung hình đã giải mã chính xác, chỉ dùng khi xuất
function drawVideoClip(g, W, H, c, l) { const v = A.get(c.img); drawImageClip(g, W, H, c, l, exporting === true ? vframes.get(c) || v?.bmp : v?.cv || v?.bmp); }
function syncVideo(q) { // cho clip chạy theo con trỏ thời gian khi xem trước
  const want = new Map(); if (q && !free) { if (q.c.type === 'video') want.set(q.c.img, [q.c, q.l]); const p = P.clips[q.i - 1]; if (p?.type === 'video' && q.l < q.c.fade && !want.has(p.img)) want.set(p.img, [p, p.dur + q.l]); }
  for (const [id, a] of A) { if (!a.el) continue; const w = want.get(id); if (!w) { if (!a.el.paused) a.el.pause(); continue; }
    const t = srcTime(...w), sp = w[0].speed || 1, run = playing && t < a.len - 0.1; a.el.playbackRate = sp; const off = Math.abs(a.el.currentTime - t);
    if (run) { if (a.el.paused) a.el.play().catch(() => { }); if (off > 0.35 && !a.el.seeking) a.el.currentTime = t; } else { if (!a.el.paused) a.el.pause(); if (off > 0.03 && !a.el.seeking) a.el.currentTime = t; }
    if (a.el.readyState >= 2 && !a.el.seeking) { a.cv ||= newCv(a.bmp.width, a.bmp.height)[0]; a.cv.getContext('2d').drawImage(a.el, 0, 0, a.cv.width, a.cv.height); } }
}
function drawClip(g, W, H, c, l, model) { if (c.type === 'image') drawImageClip(g, W, H, c, l); else if (c.type === 'video') drawVideoClip(g, W, H, c, l); else if (hasModel) g.drawImage(model(c, l), 0, 0, W, H); else { g.fillStyle = '#33363a'; g.fillRect(0, 0, W, H); } caption(g, W, H, c, l); }
function frame(g, W, H, t, model) {
  g.globalAlpha = 1; g.imageSmoothingQuality = 'high'; const q = at(t); if (!q) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  const { i, c, l } = q, f = Math.min(c.fade, c.dur), D = total();
  const tr = i > 0 && l < f && transOf(i); if (tr === 'glide') drawClip(g, W, H, c, l, model);
  else if (tr === 'cut') drawClip(g, W, H, c, l, model);
  else if (tr === 'dip') { const u = l / f, p = P.clips[i - 1]; if (u < .5) drawClip(g, W, H, p, p.dur + l, model); else drawClip(g, W, H, c, l, model); g.globalAlpha = u < .46 ? soft(u / .46) : u > .54 ? 1 - soft((u - .54) / .46) : 1; g.fillStyle = '#07090b'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } // tối nhẹ rồi sáng ở góc mới, hai công trình không chồng lên nhau
  else if (tr === 'night' && sameShot(i)) { const p = P.clips[i - 1]; for (const k of [fadeCv, oldCv]) if (k.width !== W || k.height !== H) { k.width = W; k.height = H; } fg.imageSmoothingQuality = og.imageSmoothingQuality = 'high'; const nc = { ...c, geo: c, title: '', sub: '', intro: '' };
    drawClip(og, W, H, { ...nc, img: p.img, night: null, live: p.live, liveK: p.liveK, flow: flowTime(p, p.dur) }, l, model); drawClip(fg, W, H, nc, l, model); const pr = pairOf(c); dusk(g, W, H, oldCv, fadeCv, l / f, pr, glideOf(W, H, c, l, pr.cv) || boxOf(W, H, c, l, pr.cv)); caption(g, W, H, c, l); }
  else if (isMix(tr)) { const p = P.clips[i - 1]; for (const k of [fadeCv, oldCv]) if (k.width !== W || k.height !== H) { k.width = W; k.height = H; } fg.imageSmoothingQuality = og.imageSmoothingQuality = 'high'; drawClip(og, W, H, p, p.dur + l, model); drawClip(fg, W, H, c, l, model); mix(g, W, H, oldCv, fadeCv, l / f, tr); }
  else if (tr) { const p = P.clips[i - 1], wipe = tr === 'wipe', e = soft(l / f); if (wipe) push = 1 + .05 * e * e; drawClip(g, W, H, p, p.dur + l, model); push = 1; if (!wipe) g.globalAlpha = l / f; if (fadeCv.width !== W || fadeCv.height !== H) { fadeCv.width = W; fadeCv.height = H; } fg.imageSmoothingQuality = 'high'; if (wipe) push = 1 + .06 * (1 - e) ** 2; drawClip(fg, W, H, c, l, model); push = 1;
    if (wipe) { const b = .45, X = -b + (1 + 2 * b) * e, gr = fg.createLinearGradient((X - b) * W, 0, (X + b) * W, H * .12); for (let n = 0; n <= 8; n++) gr.addColorStop(n / 8, `rgba(0,0,0,${1 - soft(n / 8)})`); fg.globalCompositeOperation = 'destination-in'; fg.fillStyle = gr; fg.fillRect(0, 0, W, H); fg.globalCompositeOperation = 'source-over'; }
    g.drawImage(fadeCv, 0, 0); g.globalAlpha = 1; }
  else drawClip(g, W, H, c, l, model);
  const bar = barH(W, H); if (bar) { g.fillStyle = '#000'; g.fillRect(0, 0, W, bar); g.fillRect(0, H - bar, W, bar); }
  const lg = P.logo && A.get(P.logo)?.bmp; if (lg) { const S = Math.min(W, H), s = Math.min(S * 0.2 / lg.width, S * 0.1 / lg.height); g.globalAlpha = 0.95; g.drawImage(lg, W - lg.width * s - S * 0.045, S * 0.045 + bar, lg.width * s, lg.height * s); g.globalAlpha = 1; }
  const k = Math.max(1 - t / 0.5, 1 - (D - t) / (P.grade ? 1.4 : 0.7), 0); if (k > 0 && (playing || exporting)) { g.fillStyle = `rgba(0,0,0,${Math.min(1, k)})`; g.fillRect(0, 0, W, H); }
}
const fadeCv = document.createElement('canvas'), fg = fadeCv.getContext('2d'), oldCv = document.createElement('canvas'), og = oldCv.getContext('2d'), barH = (W, H) => P.bars && W > H ? Math.max(0, Math.round((H - W / 2.2) / 2)) : 0;

/* ---------- khoanh tán cây ---------- */
let carOpen = null, marking = false, ring = null, loopP = null, carP = null, bodyP = null, tip = null, auto1 = false, roadP = null; // marking = 'tree' | 'car'; ring = vòng đang kéo; loopP = nét đang vẽ quanh xe; carP = xe chờ kéo hướng chạy
function markBox() { const b = A.get(P.clips[sel]?.img)?.bmp; if (!b) return null; const s = Math.min(stage.width / b.width, stage.height / b.height), w = b.width * s, h = b.height * s; return { b, w, h, x: (stage.width - w) / 2, y: (stage.height - h) / 2 }; }
function drawMark() { const bm = markBox()?.b;
  const m = markBox(), c = P.clips[sel]; if (!m) return endMark(); sg.globalAlpha = 1; sg.fillStyle = '#000'; sg.fillRect(0, 0, stage.width, stage.height); sg.drawImage(m.b, m.x, m.y, m.w, m.h); { const W = Math.round(m.w), H = Math.round(m.h), o = marking !== 'road' && paint(m.b, marksOf(c), 0, 0, W, H, 0, 0, W, H, { tint: true }); if (o) sg.drawImage(o, m.x, m.y); }
  for (const [t, col] of [...(marking === 'road' ? [] : marksOf(c).trees || []).map(t => [t, '#fff']), ...(ring ? [[ring, '#ffd23f']] : [])]) { sg.beginPath(); sg.arc(m.x + t[0] * m.w, m.y + t[1] * m.h, t[2] * m.w, 0, 7); for (const [w, k] of [[4, '#0008'], [2, col]]) { sg.lineWidth = w; sg.strokeStyle = k; sg.stroke(); } }
  const line = (P, col, close) => { sg.beginPath(); P.forEach(([x, y], i) => sg[i ? 'lineTo' : 'moveTo'](m.x + x * m.w, m.y + y * m.h)); if (close) sg.closePath(); for (const [w, k] of [[4, '#0008'], [2, col]]) { sg.lineWidth = w; sg.strokeStyle = k; sg.stroke(); } };
  const arrow = (P, to, col) => { const [x, y] = mid(P), a = Math.atan2((to[1] - y) * m.h, (to[0] - x) * m.w), h = t => [to[0] - 12 * Math.cos(a + t) / m.w, to[1] - 12 * Math.sin(a + t) / m.h]; line([[x, y], to], col); line([h(.5), to, h(-.5)], col); };
  if (marking === 'road') { const mk = marksOf(c), hz = horizon(bm); for (const [R, col] of [...(mk.roads || []).map(r => [r, '#5fe08a']), ...(roadP ? [[roadP, '#ffd23f']] : [])]) { if (Math.hypot(R[2] - R[0], R[3] - R[1]) > .02) { const Z = band(R, mk.found || [], hz, bm.width, bm.height); sg.beginPath(); Z.forEach(([x, y], i) => sg[i ? 'lineTo' : 'moveTo'](m.x + x * m.w, m.y + y * m.h)); sg.closePath(); sg.globalAlpha = .22; sg.fillStyle = col; sg.fill(); sg.globalAlpha = 1; } line([[R[0], R[1]], [R[2], R[3]]], col); } for (const f of mk.found || []) if (!(mk.cars || []).some(k => k.p === f.p || inCar(k.p, ...mid(f.b)))) line(f.b, '#ffd23f', true); }
  for (const f of free1()) if (f.p !== carP) line(f.p, '#ffd23f', true); for (const k of marksOf(c).cars || []) { line(k.p, '#fff', true); if (k.b) line(k.b, '#5fe08a', true); arrow(k.p, k.to, '#fff'); } for (const p of marksOf(c).shades || []) line(p, '#d9a5ff', true); if (loopP) line(loopP, '#ffd23f'); if (carP) { line(carP, '#ffd23f', true); if (bodyP) line(bodyP, '#5fe08a', true); if (tip) arrow(carP, tip, '#ffd23f'); }
}
const mid = P => { const X = P.map(p => p[0]), Y = P.map(p => p[1]); return [(Math.min(...X) + Math.max(...X)) / 2, (Math.min(...Y) + Math.max(...Y)) / 2]; };
const mkText = () => { $('mkT').textContent = marking === 'road' ? `${guide ? `Ảnh ${guide.i + 1}/${guide.L.length}. ` : ''}${marksOf(P.clips[sel]).roads?.length ? 'Đã kẻ. Còn đường khác thì kẻ tiếp, bấm vào nét để xoá.' : 'Kéo một đường dọc giữa lòng đường. Ảnh không có đường thì bỏ qua.'}` : marking === 'tree' ? 'Bấm giữa tán cây rồi kéo ra mép. Bấm vào vòng cũ để xoá.' : marking === 'shade' ? 'Vẽ một vòng quanh bóng cây dưới đất. Bấm vào vòng cũ để xoá.' : bodyP ? 'Kéo chuột từ xe tới nơi xe sẽ chạy đến.' : carP ? 'Bước 2: vẽ sát quanh thân xe, không lấy bóng.' : free1().length ? `${guide ? `Ảnh ${guide.i + 1}/${guide.L.length}. ` : ''}Kéo từ xe (viền vàng) dọc theo đường tới nơi xe sẽ đến. Xe đỗ thì bỏ qua.` : guide ? `Ảnh ${guide.i + 1}/${guide.L.length}. Đã xong các xe trong ảnh này.` : 'Vẽ một vòng rộng quanh xe và bóng xe. Bấm vào xe cũ để xoá.'; $('mkNext').hidden = !guide || guide.i >= guide.L.length - 1; };
const roadCars = (id, roads) => { const b = A.get(id).bmp, m = P.alive?.[id] || {}, mine = (m.cars || []).filter(k => !k.road); return [...mine, ...runRoads((m.found || []).filter(f => !mine.some(k => inCar(k.p, ...mid(f.b)))), roads, horizon(b), b.width, b.height)].slice(0, 6); };
async function markRoad() { // nét kẻ dọc giữa đường: thêm hoặc xoá, rồi cho các xe trên đó chạy
  const L = roadP, c = P.clips[sel], id = c.img, m = P.alive?.[id] || {}, old = m.roads || [], g = guide; roadP = null; const k = A.get(id).bmp.height / A.get(id).bmp.width, far = Math.hypot(L[2] - L[0], (L[3] - L[1]) * k); let roads;
  if (far < .04) { const hit = old.findIndex(([a, b, x, y]) => { const u = Math.min(1, Math.max(0, ((L[0] - a) * (x - a) + (L[1] - b) * (y - b) * k * k) / ((x - a) ** 2 + (y - b) ** 2 * k * k))); return Math.hypot(a + (x - a) * u - L[0], (b + (y - b) * u - L[1]) * k) < .02; }); touch(); if (hit < 0) return toast('Giữ chuột và kéo dọc theo giữa con đường.'); roads = old.filter((_, i) => i !== hit); }
  else roads = [...old, L.map(v => Math.round(v * 1e4) / 1e4)];
  let found = m.found; if (!found) { await busy('Đang tìm xe trong ảnh'); try { const s = await scan(A.get(id).bmp); found = s.found; if (s.fail) toast('Bộ nhận diện xe không chạy được trên máy này.'); } catch { found = []; } busy(); }
  edit(() => { const n = (P.alive ||= {})[id] ||= {}; n.found = found; n.roads = roads; n.cars = roadCars(id, roads); for (const x of P.clips) if (x.img === id && n.cars.length) x.live = true; }); guide = g; mkText(); touch();
  const n = P.alive[id].cars.length; if (roads.length > old.length) toast(n ? `${n} xe sẽ chạy trên đường (viền trắng). Các xe khác đứng yên.` : found.length ? 'Không có xe nào nằm trên đường vừa kẻ. Bấm vào nét kẻ để xoá rồi kẻ lại giữa đường.' : 'Ảnh này không có xe. Hãy dùng ảnh có xe trên đường.');
}
const free1 = () => marking === 'car' ? (marksOf(P.clips[sel]).found || []).filter(f => !(marksOf(P.clips[sel]).cars || []).some(k => inCar(k.p, ...mid(f.b)) || inCar(f.p, ...mid(k.b || k.p)))) : []; // xe app tự khoanh mà chưa cho chạy
let guide = null; // đang dẫn qua từng ảnh có xe
function guideTo(i) { const G = guide; sel = Math.max(0, P.clips.findIndex(c => c.img === G.L[i])); seek(startOf(sel) + .1); panel(); timeline(); startMark('road'); guide = { L: G.L, i }; mkText(); }
const startMark = k => { endMark(); pause(); leaveFree(); marking = k; mkText(); ctl.enabled = false; stage.style.cursor = 'crosshair'; $('mkbar').hidden = false; touch(); };
function endMark() { if (!marking) return; marking = false; guide = null; $('mkNext').hidden = true; ring = loopP = carP = bodyP = tip = roadP = null; ctl.enabled = true; stage.style.cursor = ''; $('mkbar').hidden = true; touch(); }
function markAt(e) { const m = markBox(), b = $('stage').getBoundingClientRect(); return m && [((e.clientX - b.left) / b.width * stage.width - m.x) / m.w, ((e.clientY - b.top) / b.height * stage.height - m.y) / m.h, m.h / m.w]; }
function markDown(e) { const q = markAt(e); if (!q || q[0] < 0 || q[0] > 1 || q[1] < 0 || q[1] > 1) return; if (marking === 'road') roadP = [q[0], q[1], q[0], q[1]]; else if (marking === 'tree') ring = [q[0], q[1], 0]; else if (bodyP) tip = [q[0], q[1]]; else if (marking === 'car' && free1().some(f => inCar(f.p, q[0], q[1]))) { const f = free1().find(f => inCar(f.p, q[0], q[1])); carP = f.p; bodyP = f.b; tip = [q[0], q[1]]; auto1 = true; } else loopP = [[q[0], q[1]]]; touch(); stage.setPointerCapture(e.pointerId); }
function markMove(e) { if (roadP) { const q = markAt(e); roadP[2] = Math.min(1, Math.max(0, q[0])); roadP[3] = Math.min(1, Math.max(0, q[1])); return touch(); } if (!ring && !loopP && !tip) return; const q = markAt(e); if (!ring) { if (tip) tip = [q[0], q[1]]; else if (Math.hypot(q[0] - loopP.at(-1)[0], q[1] - loopP.at(-1)[1]) > .002) loopP.push([Math.min(1, Math.max(0, q[0])), Math.min(1, Math.max(0, q[1]))]); return touch(); } ring[2] = Math.min(0.3, Math.hypot(q[0] - ring[0], (q[1] - ring[1]) * q[2])); touch(); }
function markCar() {
  const c = P.clips[sel], old = marksOf(c).cars || [], R = v => Math.round(v * 1e4) / 1e4, put = cars => edit(() => { ((P.alive ||= {})[c.img] ||= {}).cars = cars; });
  if (loopP) { const P0 = loopP; loopP = null; const X = P0.map(p => p[0]), Y = P0.map(p => p[1]), big = Math.max(...X) - Math.min(...X) > .008 && Math.max(...Y) - Math.min(...Y) > .008;
    const st = Math.max(1, P0.length / 60), P1 = Array.from({ length: Math.min(60, P0.length) }, (_, i) => P0[i * st | 0].map(R));
    if (marking === 'shade') { const sh = marksOf(c).shades || [], i = big ? -1 : sh.findLastIndex(k => inCar(k, X[0], Y[0])); if (!big && i < 0) { touch(); return toast('Giữ chuột và vẽ một vòng kín quanh bóng cây.'); } return edit(() => { ((P.alive ||= {})[c.img] ||= {}).shades = big ? [...sh, P1] : sh.filter((_, j) => j !== i); }); }
    if (carP) { if (!big) { touch(); return toast('Vẽ một vòng kín sát quanh thân xe.'); } bodyP = P1; mkText(); return touch(); }
    if (!big) { const i = old.findLastIndex(k => inCar(k.p, X[0], Y[0])); touch(); return i >= 0 ? put(old.filter((_, j) => j !== i)) : toast('Giữ chuột và vẽ một vòng kín quanh xe.'); }
    if (old.length >= 6) { touch(); return toast('Mỗi ảnh cho chạy tối đa 6 xe.'); } carP = P1; mkText(); return touch(); }
  const [x, y] = mid(carP), to = tip, p = carP, b = bodyP; tip = null; if (Math.hypot(to[0] - x, to[1] - y) < .02) { if (auto1) carP = bodyP = null; auto1 = false; touch(); return toast('Kéo xa hơn một chút theo hướng con đường.'); }
  if (old.length >= 6) { carP = bodyP = null; touch(); return toast('Mỗi ảnh cho chạy tối đa 6 xe.'); } auto1 = false; carP = bodyP = null; const hz = horizon(markBox().b), s = hz == null || y - hz < .02 ? 1 : Math.min(3, Math.max(.3, (to[1] - hz) / (y - hz))); put([...old, { p, b, to: to.map(R), s: Math.round(s * 100) / 100, sec: secOf(b, [x, y], to, s, markBox()), back: 0 }]); mkText();
}
const secOf = (b, a, to, s, m) => { const X = b.map(p => p[0] * m.w), Y = b.map(p => p[1] * m.h), len = Math.max(Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)), go = Math.hypot((to[0] - a[0]) * m.w, (to[1] - a[1]) * m.h) / len / Math.sqrt(s); return Math.min(12, Math.max(2.5, Math.round(go / 1.5 * 2) / 2)); }; // chừng 25 km/giờ, tính theo chiều dài xe
function markUp(e) {
  if (roadP) return markRoad();
  if (loopP || tip) return markCar(); if (!ring) return; const c = P.clips[sel], k = markAt(e)[2], [x, y, r] = ring, old = marksOf(c).trees || [], hit = old.findLastIndex(t => Math.hypot(t[0] - x, (t[1] - y) * k) < t[2]); ring = null; const R = v => Math.round(v * 1e4) / 1e4;
  if (r < 0.006 && hit < 0) { touch(); return toast('Bấm vào giữa tán cây, giữ chuột và kéo ra tới mép tán.'); }
  edit(() => { const m = (P.alive ||= {})[c.img] ||= {}; m.trees = r < 0.006 ? old.filter((_, i) => i !== hit) : [...old, [R(x), R(y), R(r)]]; });
}
const wake = async cs => { // tìm vùng trời trước để lúc phát không bị khựng
  const bs = [...new Set(cs.filter(c => c.live && c.type === 'image').map(c => A.get(c.img)?.bmp).filter(Boolean))]; for (const [i, b] of bs.entries()) { await busy('Đang tìm vùng trời', bs.length > 1 ? `Ảnh ${i + 1} / ${bs.length}` : ''); skyShare(b); }
};

const autoMarks = async (ids, force) => { // tự tìm cây, bóng cây, xe. Ảnh đã khoanh thì giữ nguyên
  const L = ids.filter(id => A.get(id)?.bmp && (force || !(P.alive?.[id]?.trees?.length || P.alive?.[id]?.cars?.length || P.alive?.[id]?.auto))), o = {}; let fail = ''; for (const [i, id] of L.entries()) { await busy('Đang tìm cây và xe', `Ảnh ${i + 1} / ${L.length}`); const m = await scan(A.get(id).bmp); fail ||= m.fail; o[id] = { ...(P.alive?.[id] || {}), trees: m.trees, shades: m.shades, found: m.found, auto: 1 }; }
  return { o, fail };
};
async function oldMarks(f) { // chép vùng đã khoanh từ dự án cũ sang các ảnh giống hệt
  await busy('Đang đọc dự án cũ'); try { const d = JSON.parse(await f.text()); if (d.app !== 'dung-video') throw new Error('Đây không phải file dự án của app.'); const o = {}, sk = {}, best = {}, mine = [...new Set(P.clips.filter(c => c.type === 'image' && A.get(c.img)?.bmp).map(c => c.img))];
    for (const [id, m] of Object.entries(d.P.alive || {})) { const a = d.assets[id]; if (!a?.src || a.video || a.music || !(m.trees?.length || m.cars?.length || m.shades?.length)) continue; const b = await createImageBitmap(await (await fetch(a.src)).blob()); const k = sketch(b); for (const x of mine) { const v = Math.abs(A.get(x).bmp.width / A.get(x).bmp.height / (b.width / b.height) - 1) < .02 ? alike(sk[x] ||= sketch(A.get(x).bmp), k) : 0; if (v > .8 && v > (best[x] || 0)) { best[x] = v; o[x] = structuredClone(m); } } b.close(); }
    const n = Object.keys(o).length; if (n) { edit(() => { P.alive = { ...P.alive, ...o }; for (const c of P.clips) if (o[c.img] && c.type === 'image') c.live = true; }); await wake(P.clips); } toast(n ? `Đã lấy vùng cây, bóng và xe cho ${n} / ${mine.length} ảnh từ dự án cũ.` : 'Không có ảnh nào giống ảnh trong dự án cũ.');
  } catch (e) { toast('Không lấy được. ' + why(e)); } busy();
}

/* ---------- khung xem ---------- */
const stage = $('stage'), sg = stage.getContext('2d'), fcam = new THREE.PerspectiveCamera(), ctl = new OrbitControls(fcam, stage);
ctl.addEventListener('change', () => { if (free) touch(); }); ctl.enableDamping = false; ctl.zoomToCursor = true;
function sizeStage() {
  const b = stage.parentElement.getBoundingClientRect(), r = ratio(); let w = b.width - 28, h = w / r; if (h > b.height - 28) { h = b.height - 28; w = h * r; } if (w < 20 || h < 20) return;
  const q = Math.min(devicePixelRatio || 1, 1.5) * (lite && hasModel ? 0.6 : 1), W = Math.round(w * q), H = Math.round(h * q); stage.style.width = w + 'px'; stage.style.height = h + 'px'; if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; touch(); }
}
const roStage = new ResizeObserver(sizeStage); roStage.observe(stage.parentElement);
const curModelClip = () => { const q = at(T); return q?.c.type === 'model' ? q : null; };
function enterFree() {
  if (free || !hasModel || exporting) return; const q = curModelClip(); if (!q) return; pause(); const v = viewAt(q.c, q.l / q.c.dur);
  fcam.position.copy(v.p); ctl.target.copy(v.t); fcam.fov = fovOf(q.c); fcam.aspect = ratio(); fcam.updateProjectionMatrix(); fcam.lookAt(v.t); free = true; ctl.update(); $('free').hidden = false; sel = q.i; panel(); timeline();
}
const leaveFree = () => { free = false; $('free').hidden = true; touch(); };
let down = null;
stage.addEventListener('pointercancel', () => { ring = loopP = tip = null; });
stage.addEventListener('pointerdown', e => { if (marking) return markDown(e); down = [e.clientX, e.clientY]; if (tab !== 'mat') enterFree(); }, true); // chạy trước OrbitControls
stage.addEventListener('pointermove', e => { if (marking) return markMove(e); if (down && !free && tab === 'mat' && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) enterFree(); });
stage.addEventListener('wheel', () => enterFree(), { capture: true, passive: true });
stage.addEventListener('pointerup', e => {
  if (marking) return markUp(e);
  const d = down; down = null; if (!d || Math.hypot(e.clientX - d[0], e.clientY - d[1]) > 4 || tab !== 'mat' || !hasModel) return; const q = curModelClip(); if (!q) return;
  const b = stage.getBoundingClientRect(); E.resize(stage.width, stage.height); const v = free ? { p: fcam.position, t: ctl.target } : viewAt(q.c, q.l / q.c.dur), s = E.pick((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2, v, fovOf(q.c));
  matSel = s?.key || null; panel(); document.querySelector('.mat.on')?.scrollIntoView({ block: 'nearest' }); touch();
});
const freeView = () => ({ p: fcam.position.toArray(), t: ctl.target.toArray() });
$('exitFree').onclick = leaveFree; $('mkDone').onclick = () => { const g = guide; endMark(); if (g) seek(0); play(); }; $('mkNext').onclick = () => guide && guideTo(guide.i + 1);
$('useView').onclick = () => { const v = freeView(), c = P.clips[sel]; if (c?.type !== 'model') return; edit(() => { if (c.move === 'path') (c.views ||= [c.view]).push(v); else c.view = v; }); if (c.move === 'path') toast(`Đã thêm góc nhìn ${c.views.length}. Xoay tiếp để thêm góc nữa.`); else { leaveFree(); seek(startOf(sel) + c.dur * 0.5); } };

function seek(t) { endMark(); T = Math.min(Math.max(0, t), total()); if (free) leaveFree(); touch(); head(); if (playing) { stopMusic(); startMusic(); } }
function head() { const q = at(T), f = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; $('time').textContent = f(T) + ' / ' + f(total()); const p = $('ph'); if (p) p.style.left = T * pps + 'px'; return q; }
let last = 0, lite = false, slow = 0;
function loop(now) {
  requestAnimationFrame(loop); if (exporting) { last = now; return; } const gap = now - last, dt = Math.min(0.2, gap / 1000); last = now;
  if (playing) { T += dt; if (T >= total()) { T = 0; pause(); } const q = head(); if (q && q.i !== sel) { sel = q.i; mark(); panel(); } touch(); }
  const W = stage.width, H = stage.height, q = at(T); if (W < 2) return; if (hasModel) E.resize(W, H);
  if (idleN > 1 && gap > 130 && !lite && ++slow > 2) { lite = true; E.shadowSize(2048, 1024); sizeStage(); touch(); } // máy yếu: hạ mức xem trước, bản xuất không đổi
  const fv = free ? { p: fcam.position, t: ctl.target } : null, fast = (c, l) => fv ? E.renderFast(fv, fovOf(c), null) : modelFast(c, l);
  if (marking) { if (dirty) { dirty = 0; drawMark(); } return; }
  if (dirty) { syncVideo(q); frame(sg, W, H, T, fast); dirty = 0; idleN = 0; idleAt = now + 350; return; }
  // đứng yên: cộng dồn dần để xem trước đúng chất lượng khi xuất
  if (playing || now < idleAt || !q || q.c.type !== 'model' || !hasModel || lite || idleN >= 48 || (q.i > 0 && q.l < q.c.fade && !fv)) return;
  E.sample(idleN++, fv || viewAt(q.c, q.l / q.c.dur), fovOf(q.c), fv ? null : cutOf(q.c, q.l)); if (idleN >= 12 && idleN % 6 === 0) frame(sg, W, H, T, () => E.resolve(idleN));
}
let idleAt = 0;

/* ---------- nhạc ---------- */
let ac, node; const gainOf = () => P.volume;
function startMusic() { const b = P.music && A.get(P.music)?.buf; if (!b) return; ac ||= new AudioContext(); ac.resume(); node = ac.createBufferSource(); node.buffer = b; node.loop = true; const g = ac.createGain(); g.gain.value = gainOf(); node.connect(g).connect(ac.destination); node.start(0, T % b.duration); }
function stopMusic() { try { node?.stop(); } catch { } node = null; }
function pause() { playing = false; stopMusic(); $('bPlay').innerHTML = ic('play'); touch(); }
function play() { if (!P.clips.length) return; endMark(); if (free) leaveFree(); playing = true; startMusic(); $('bPlay').innerHTML = ic('pause'); }
$('bPlay').onclick = () => playing ? pause() : play();

/* ---------- timeline ---------- */
let pps = 40; const kindName = c => c.type === 'model' ? MOVES[c.move] : needOf(c)?.need || A.get(c.img)?.name || 'Hình ảnh'; const thumbs = new Map(); let thT;
const thumbsSoon = () => { clearTimeout(thT); thT = setTimeout(makeThumbs, 700); };
const thKey = c => JSON.stringify([c.type, c.move, c.view, c.views, c.amount, c.fov, c.img, c.fit, c.role, c.need, c.from, c.to, c.type === 'model' && [P.look, P.mats, P.model], P.ratio]);
function makeThumbs() {
  if (playing || exporting || free) return thumbsSoon(); const cv = document.createElement('canvas'), g = cv.getContext('2d'), [w, h] = dims(110); cv.width = w; cv.height = h; let n = 0;
  for (const c of P.clips) { const k = thKey(c); if (thumbs.has(k)) continue; if (c.type === 'model') { if (!hasModel) continue; E.resize(w * 2, h * 2); g.drawImage(E.renderFast(viewAt(c, 0.5), fovOf(c), null), 0, 0, w, h); } else drawImageClip(g, w, h, c, c.dur / 2); thumbs.set(k, cv.toDataURL('image/jpeg', 0.75)); n++; }
  if (thumbs.size > 200) thumbs.clear(); if (n) { touch(); timeline(); }
}
function timeline() {
  const D = Math.max(total(), 5), bw = $('tl').clientWidth || 800; pps = Math.max(bw / D * 0.99, 26); const tr = $('track'); tr.style.width = D * pps + 'px'; let s = 0; const step = pps > 60 ? 1 : pps > 22 ? 2 : 5;
  tr.innerHTML = `<div id="ruler">${Array.from({ length: Math.floor(D / step) + 1 }, (_, i) => `<span style="left:${i * step * pps}px">${i * step}s</span>`).join('')}</div>` + P.clips.map((c, i) => { const x = s; s += c.dur; const th = thumbs.get(thKey(c)); return `<div class="clip ${i === sel ? 'on' : ''}" draggable="true" data-i="${i}" style="left:${x * pps}px;width:${c.dur * pps}px;${th ? `background-image:url(${th})` : ''}"><b>${esc(c.title || kindName(c))}</b><i data-r="${i}"></i></div>`; }).join('') + '<div id="ph"></div>'; head();
  for (const id of ['dup', 'left', 'right', 'del']) $(id).disabled = !P.clips.length; $('addScene').disabled = !hasModel;
}
const mark = () => document.querySelectorAll('.clip').forEach(e => e.classList.toggle('on', +e.dataset.i === sel));
let rez = null, drag = null;
$('track').addEventListener('pointerdown', e => {
  const x = ev => ev.clientX - $('track').getBoundingClientRect().left;
  if (e.target.dataset.r != null) { rez = { i: +e.target.dataset.r, x: e.clientX, d: P.clips[+e.target.dataset.r].dur, pps }; e.preventDefault(); return; }
  if (e.target.id === 'ruler') { const mv = ev => seek(x(ev) / pps); mv(e); const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); }; addEventListener('pointermove', mv); addEventListener('pointerup', up); return; }
});
addEventListener('pointermove', e => { if (rez) edit(() => { P.clips[rez.i].dur = Math.max(1, Math.round((rez.d + (e.clientX - rez.x) / rez.pps) * 2) / 2); }, 'rez' + rez.i); });
addEventListener('pointerup', () => { if (rez) { rez = null; panel(); } });
$('track').addEventListener('click', e => { const c = e.target.closest('.clip'); if (!c || e.target.dataset.r != null) return; sel = +c.dataset.i; tab = 'scene'; seek(startOf(sel) + P.clips[sel].dur * 0.5); mark(); panel(); });
$('track').addEventListener('dragstart', e => { if (rez || !e.target.dataset.i) return e.preventDefault(); drag = +e.target.dataset.i; e.dataTransfer.setData('text/plain', 'clip'); });
$('track').addEventListener('dragover', e => { if (drag == null) return; e.preventDefault(); document.querySelectorAll('.clip').forEach(c => c.classList.toggle('drop', c === e.target.closest('.clip'))); });
$('track').addEventListener('dragend', () => { drag = null; timeline(); });
$('track').addEventListener('drop', e => { if (drag == null) return; e.preventDefault(); e.stopPropagation(); const c = e.target.closest('.clip'), to = c ? +c.dataset.i : P.clips.length - 1, from = drag; drag = null; move(from, to); });
function move(from, to) { if (to < 0 || to >= P.clips.length || from === to) return; edit(() => { P.clips.splice(to, 0, P.clips.splice(from, 1)[0]); sel = to; }); }
$('left').onclick = () => move(sel, sel - 1); $('right').onclick = () => move(sel, sel + 1);
$('dup').onclick = () => P.clips[sel] && edit(() => { P.clips.splice(sel + 1, 0, { ...JSON.parse(JSON.stringify(P.clips[sel])), uid: uid() }); sel++; });
$('del').onclick = () => { if (!P.clips[sel]) return; leaveFree(); edit(() => { P.clips.splice(sel, 1); sel = Math.max(0, Math.min(sel, P.clips.length - 1)); }); seek(Math.min(T, total())); };
const auto = () => autoClips(E.modelBox, E.groundY, 45, ratio(), P.name);
$('addScene').onclick = () => { const v = free ? freeView() : null; leaveFree(); edit(() => { const c = auto()[(P.clips.length + 1) % 5]; c.title = ''; c.effect = 'none'; if (v) c.view = v; P.clips.splice(P.clips.length ? sel + 1 : 0, 0, c); sel = P.clips.length === 1 ? 0 : sel + 1; }); seek(startOf(sel) + 2); };

/* ---------- bảng điều khiển ---------- */
const TABS = [['scene', 'film', 'Cảnh'], ['light', 'sun', 'Ánh sáng'], ['mat', 'brush', 'Vật liệu'], ['out', 'music', 'Video']];
const opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${esc(k)}" ${String(v) === k ? 'selected' : ''}>${esc(t)}</option>`).join('');
const selF = (id, t, o, v) => `<label>${t}<select id="${id}">${opt(o, v)}</select></label>`;
const rng = (id, t, a, b, s, v, u = '') => `<label><span>${t}<output>${v}${u}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${s}" value="${v}" data-u="${u}"></label>`;
const txt = (id, t, v) => `<label>${t}<input id="${id}" value="${esc(v)}" autocomplete="off"></label>`;
const IMGMOVE = { in: 'Phóng to chậm', out: 'Thu nhỏ chậm', left: 'Lia trái sang phải', right: 'Lia phải sang trái', up: 'Lia lên', down: 'Lia xuống', frame: 'Từ khung đầu đến khung cuối', still: 'Đứng yên' };
function mediaPanel(c) {
  const s = needOf(c); let h = s ? `<p>${c.need ? 'Nội dung' : 'Ảnh cần có'}: <b>${esc(s.need)}</b></p>` : '';
  h += `<div class="row"><button id="pickS">${ic('image')}${c.img ? 'Đổi ảnh' : 'Chọn ảnh'}</button><button id="pickV">${ic('film')}${c.type === 'video' ? 'Đổi clip' : 'Thay bằng clip AI'}</button></div>`;
  if (c.type === 'video' && c.still) h += `<button id="toStill">Quay lại ảnh tĩnh</button>`;
  if (c.type === 'image' && A.get(c.img)?.bmp) {
    if (!c.live) h += `<button id="sgOn" class="go">${ic('leaf')}Làm sống ảnh</button><p>Mây trôi, lá cây lay và xe chạy ngay trên ảnh, công trình giữ nguyên. Không cần AI, không tốn tín dụng.</p>`;
    else { const m = marksOf(c), n = m.trees?.length || 0, sk = skyShare(A.get(c.img).bmp) > 0.005;
      h += `<h2>Làm sống ảnh</h2><label class="ck"><input type="checkbox" id="sg_sky" ${m.sky !== false && sk ? 'checked' : ''} ${sk ? '' : 'disabled'}>Mây trôi</label>${sk ? '' : '<p>Không tìm thấy vùng trời nối tới mép trên của ảnh.</p>'}<button id="sgMk" class="${n ? '' : 'go'}">${ic('leaf')}${n ? `Sửa tán cây (${n})` : 'Khoanh tán cây'}</button><button id="sgSh">${ic('shade')}${m.shades?.length ? `Sửa bóng cây (${m.shades.length})` : 'Khoanh bóng cây'}</button><button id="sgRd" class="${m.cars?.length ? '' : 'go'}">${ic('road')}${m.roads?.length ? `Sửa đường xe chạy (${m.cars?.length || 0} xe)` : 'Kẻ đường cho xe chạy'}</button><button id="sgRdAll">${ic('road')}Kẻ đường cho mọi ảnh</button><button id="sgCar">${ic('car')}Kéo hướng từng xe</button>` + (m.cars || []).map((k, i) => `<details ${carOpen === i ? 'open' : ''} data-car="${i}"><summary>Xe ${i + 1}</summary><div>${k.b ? '' : '<p>Xe này khoanh theo cách cũ nên bóng chưa tách riêng. Hãy xoá rồi khoanh lại.</p>'}` + rng(`car${i}_sec`, 'Số giây chạy tới nơi', 2, 20, 0.5, k.sec, ' giây') + rng(`car${i}_back`, 'Xuất phát lùi lại', 0, 1.5, 0.05, k.back || 0) + rng(`car${i}_s`, 'Cỡ xe khi tới nơi', 0.3, 3, 0.05, k.s, '×') + selF(`car${i}_fill`, 'Vá nền sau xe', { auto: 'Tự chọn', front: 'Lấy nền phía trước xe', back: 'Lấy nền phía sau xe' }, k.fill || 'auto') + `<div class="row"><button data-flip="${i}">${ic('reload')}Đổi chiều chạy</button><button data-rmcar="${i}">${ic('close')}Cho xe này đứng yên</button></div>` + '</div></details>').join('') + rng('sg_k', 'Độ mạnh của gió', 0.3, 3, 0.1, c.liveK ?? 1) + `<button id="sgAuto">${ic('reload')}Tự tìm lại cây và xe</button><button id="sgOld">${ic('open')}Lấy vùng từ dự án cũ</button><div class="row"><button id="sgAll">${ic('copy')}Bật cho mọi cảnh ảnh</button><button id="sgOff">Tắt</button></div>`; }
    h += '<hr>';
  }
  if (s && !s.ai) h += '<p>Cảnh này nên giữ ảnh tĩnh để chi tiết đúng thiết kế.</p>';
  const tk = takes.get(c.uid) || []; if (tk.length) h += `<div class="row">${tk.map((id, i) => `<button data-take="${id}" class="${c.type === 'video' && c.img === id ? 'go' : ''}">Lần ${i + 1}</button>`).join('')}</div>`;
  if (!stillOf(c)) return h + '<hr>';
  const jb = jobs.get(c.uid), n = aiSec(c), ends = P.clips.map((x, i) => [x, i]).filter(([x]) => x !== c && stillOf(x));
  if (c.type === 'image') h += `<label>Việc cần làm trên Google Flow<select id="fl_step">${opt({ real: 'Bước 1: Làm ảnh thật, thêm cây, xe, người', cars: 'Thêm xe chạy vào ảnh đã thật', night: 'Làm ảnh ban đêm để kết phim', clip: 'Bước 2: Tạo clip chuyển động từ ảnh thật' }, flStep)}</select></label>`;
  if (c.type === 'image' && flStep === 'night') return h + nightBox() + '<hr>';
  if (c.type === 'image' && flStep === 'cars') { const o = rlO();
    return h + `<div class="rl3"><label>Loại công trình<select data-rl="kind">${opt(KINDS, o.kind)}</select></label><label>Số xe<select data-rl="cars">${opt({ 1: LEVELS[1], 2: LEVELS[2], 3: LEVELS[3] }, Math.max(1, o.cars))}</select></label></div><label>Câu lệnh thêm xe<textarea id="rl_text" rows="9">${esc(carPrompt(o))}</textarea></label><button id="goF" class="go">${ic('out')}Chuyển sang Google Flow</button><p>Dùng khi ảnh đã thật nhưng đường còn trống. Bên Flow chọn tạo <b>hình ảnh</b>, thêm ảnh của cảnh này và dán. Tải ảnh về, bấm Đổi ảnh ở trên. Muốn xe chạy thì bấm Tự tìm lại cây và xe, rồi Kẻ đường cho xe chạy.</p><div class="row"><button id="cpP">${ic('copy')}Chép câu lệnh</button><button id="dlS">${ic('save')}Tải ảnh</button></div><hr>`; }
  if (c.type === 'image' && flStep === 'real') { const o = rlO();
    return h + `<div class="rl2">${rlForm(o)}</div><label>Câu lệnh tạo ảnh<textarea id="rl_text" rows="9">${esc(rlTxt.get(c.uid) ?? realPrompt(o))}</textarea></label><button id="goF" class="go">${ic('out')}Chuyển sang Google Flow</button><p>Sao chép câu lệnh, tải ảnh của cảnh về máy, rồi mở Flow. Bên Flow chọn tạo <b>hình ảnh</b>, không chọn video, rồi thêm ảnh và dán.${+o.ref ? ' Nhớ thêm ảnh thật đã làm xong làm ảnh thứ hai.' : ''} Tải ảnh thật về, bấm Đổi ảnh ở trên.</p><div class="row"><button id="cpP">${ic('copy')}Chép câu lệnh</button><button id="dlS">${ic('save')}Tải ảnh</button></div><hr>`; }
  h += selF('ai_mode', 'Kiểu clip AI', { safe: 'Ít sai: chỉ lá cây và mây động nhẹ', live: 'Sinh động: máy quay, xe, người chuyển động' }, c.aiMode || 'safe') + ((c.aiMode || 'safe') === 'safe' ? '<p>Bên Flow, đặt cùng một ảnh vào cả ô Bắt đầu và ô Kết thúc để công trình khó bị biến dạng. App tự thêm phóng chậm khi đưa clip vào phim.</p>' : '');
  h += `<label>Câu lệnh cho AI<textarea id="ai_text" rows="6">${esc(c.aiText ?? prompt(s, c.aiMode))}</textarea></label><button id="goF" class="go">${ic('out')}Chuyển sang Google Flow</button><p>Sao chép câu lệnh, tải ảnh của cảnh về máy, rồi mở Flow. Bên Flow bạn chỉ cần kéo ảnh vào và dán.</p><div class="row"><button id="cpP">${ic('copy')}Chép câu lệnh</button><button id="dlS">${ic('save')}Tải ảnh</button></div>`;
  return h + `<details id="aiBox" ${aiOpen || jb ? 'open' : ''}><summary>Tạo clip bằng Kling</summary><div>`
    + (K.getKey() && !keyEdit ? `<div class="vw"><span>Đã có khoá fal.ai</span><button id="ai_chg">Đổi khoá</button></div>` : `<label>Khoá API của fal.ai<input type="password" id="ai_key" value="${esc(K.getKey())}" autocomplete="off" spellcheck="false"></label><label class="ck"><input type="checkbox" id="ai_keep" ${K.remembered() ? 'checked' : ''}>Nhớ khoá trên máy này</label><p>Tạo khoá ở fal.ai/dashboard/keys. Khoá không được ghi vào file dự án.</p>`)
    + selF('ai_len', 'Thời lượng clip', Object.fromEntries(Array.from({ length: 13 }, (_, i) => [i + 3, i + 3 + ' giây'])), n) + selF('ai_end', 'Ảnh kết thúc (không bắt buộc)', { '': 'Không dùng', ...Object.fromEntries(ends.map(([x, i]) => [x.uid, `Cảnh ${i + 1}: ${x.title || kindName(x)}`])) }, c.aiEnd || '')
    + `<label>Chất lượng<select id="ai_q">${opt(Object.fromEntries(Object.entries(K.MODELS).map(([k, m]) => [k, m.name])), aiQ)}</select></label>`
    + (jb ? `<p role="status">${esc(jb.text)}</p>${jb.id ? '<button id="ai_stop">Huỷ yêu cầu</button>' : ''}` : `<button id="ai_go" class="go">${ic('wand')}Tạo clip, khoảng ${(n * K.MODELS[aiQ].usd).toFixed(2).replace('.', ',')} USD</button><p>Ảnh của cảnh được gửi tới fal.ai để xử lý. Giá là ước tính, fal.ai trừ tiền theo giá trên trang của họ.</p>`)
    + `</div></details><hr>`;
}
let flStep = 'real'; const aiBoxT = () => $('rl_text') || $('ai_text'); const rlTxt = new Map(); // câu lệnh ảnh người dùng tự sửa, theo cảnh
/* ---------- Kling ---------- */
const jobs = new Map(), takes = new Map(); // theo uid của cảnh, để không mất khi hoàn tác
let aiQ = 'standard', aiOpen = false, keyEdit = false;
const stillOf = c => c.type === 'image' ? c.img : c.type === 'video' ? c.still : null, aiSec = c => c.aiLen || Math.min(15, Math.max(3, Math.ceil(c.dur + 0.8)));
const refresh = u => { if (tab === 'scene' && P.clips[sel]?.uid === u && !/ai_text|ai_key|rl_text/.test(document.activeElement?.id)) panel(); };
const say = (u, text) => { const j = jobs.get(u); if (j && j.text !== text) { j.text = text; refresh(u); } };
function aiFrame(c) { // cắt đúng tỉ lệ phim, đúng khung đầu của cảnh
  const r = ratio(), w = Math.round(r >= 1 ? 1920 : 1080), h = Math.round(w / r), [cv, g] = newCv(w, h); g.imageSmoothingQuality = 'high'; drawImageClip(g, w, h, { ...c, move: c.type === 'video' ? c.move0 || 'still' : c.move }, 0, A.get(stillOf(c)).bmp); return new Promise(res => cv.toBlob(res, 'image/jpeg', 0.95));
}
async function aiGo(c) {
  const u = c.uid; if (jobs.has(u)) return; if (!K.getKey()) return toast('Hãy nhập khoá API của fal.ai trước.'); const text = (c.aiText ?? prompt(needOf(c), c.aiMode)).trim(); if (!text) return toast('Câu lệnh đang trống.');
  if (text.length > 2500) return toast(`Câu lệnh dài ${text.length} ký tự, hãy rút xuống dưới 2500.`);
  jobs.set(u, { text: 'Đang gửi ảnh…' }); panel();
  try { const e = c.aiEnd && P.clips.find(x => x.uid === c.aiEnd), j = await K.submit(aiQ, { start: await aiFrame(c), end: e && stillOf(e) ? await aiFrame(e) : null, prompt: text, seconds: aiSec(c) }); jobs.set(u, { ...j, text: 'Đã gửi, đang xếp hàng…' }); refresh(u); await aiWait(u); }
  catch (e) { jobs.delete(u); refresh(u); toast('Kling: ' + K.explain(e)); }
}
async function aiWait(u) {
  const j = jobs.get(u), t0 = Date.now(); let bad = 0;
  while (jobs.get(u) === j) {
    let st; try { st = await K.status(j); bad = 0; } catch (e) { if (e?.status === 401 || e?.status === 403 || ++bad > 5) { j.paused = true; say(u, 'Tạm mất liên lạc: ' + K.explain(e) + ' Clip vẫn đang chạy ở fal.ai. Hãy lưu dự án rồi mở lại để nhận.'); return; } }
    if (st === 'COMPLETED') break; if (st) say(u, st === 'IN_QUEUE' ? 'Đang xếp hàng…' : `Kling đang dựng clip, đã ${Math.floor((Date.now() - t0) / 60000)} phút…`); await new Promise(r => setTimeout(r, 4000));
  }
  if (jobs.get(u) !== j) return; let url;
  try {
    url = await K.result(j); say(u, 'Đang tải clip về…'); const b = await (await fetch(url)).blob(), c0 = P.clips.find(x => x.uid === u), no = (takes.get(u)?.length || 0) + 1, id = await addVideo(await dataURL(b), `Kling lần ${no}`);
    takes.set(u, [...(takes.get(u) || []), id]); jobs.delete(u); if (c0) { edit(() => fitVideo(P.clips.find(x => x.uid === u), id)); toast(`Clip Kling cho cảnh ${P.clips.findIndex(x => x.uid === u) + 1} đã xong. Hãy xem kỹ bảng hiệu, cửa, lan can và xe.`); }
  } catch (e) { jobs.delete(u); refresh(u); if (url) { toast('Clip đã xong nhưng app không tải về được. Đang mở clip ở tab mới, hãy lưu lại rồi bấm “Thay bằng clip AI”.'); open(url, '_blank'); } else toast('Kling không tạo được clip. ' + K.explain(e)); }
}
const bind = {}; // id -> [hàm gán, có vẽ lại bảng không]
function panel() {
  $('tabs').innerHTML = TABS.map(([k, i, t]) => `<button role="tab" aria-selected="${k === tab}" data-t="${k}">${ic(i)}${t}</button>`).join(''); for (const k in bind) delete bind[k]; const c = P.clips[sel]; let h = '';
  if (tab === 'scene') {
    if (!c) h = '<h2>Chưa có cảnh nào</h2><p>Nhập mô hình hoặc thêm hình ảnh để bắt đầu.</p>';
    else {
      h = `<h2>Cảnh ${sel + 1}: ${c.type === 'model' ? 'mô hình' : c.type === 'video' ? 'clip video' : 'hình ảnh'}</h2>`;
      if (c.type !== 'model') h += mediaPanel(c);
      if (c.type === 'model') {
        h += selF('c_move', 'Chuyển động camera', MOVES, c.move);
        if (c.move === 'path') h += `<p>Kéo chuột trên khung hình để xoay, rồi bấm “Dùng góc này cho cảnh” để thêm từng điểm trên đường đi.</p>` + (c.views || [c.view]).map((_, i) => `<div class="vw"><span>Góc nhìn ${i + 1}</span><button data-go="${i}">Xem</button><button data-rm="${i}" aria-label="Xoá góc nhìn ${i + 1}" ${(c.views || []).length < 2 ? 'disabled' : ''}>${ic('del')}</button></div>`).join('');
        else { if (c.move !== 'still') h += rng('c_amount', 'Độ mạnh chuyển động', 0.2, 3, 0.1, c.amount); h += `<p>Kéo chuột trên khung hình để chọn góc nhìn khác.</p>`; }
        h += rng('c_fov', 'Góc ống kính', 20, 85, 1, fovOf(c), '°') + selF('c_effect', 'Hiệu ứng', { none: 'Không', build: 'Công trình mọc dần từ dưới lên' }, c.effect);
      } else h += selF('c_move', 'Chuyển động', IMGMOVE, c.move) + (c.move === 'frame' ? [['from', 'Khung đầu'], ['to', 'Khung cuối']].map(([k, t]) => rng('c_' + k + '0', t + ': ngang', 0, 1, 0.01, c[k][0]) + rng('c_' + k + '1', t + ': dọc', 0, 1, 0.01, c[k][1]) + rng('c_' + k + '2', t + ': bề rộng', 0.3, 1, 0.01, c[k][2])).join('') : rng('c_amount', 'Độ mạnh chuyển động', 0.2, 3, 0.1, c.amount)) + (c.type === 'video' ? rng('c_speed', 'Tốc độ clip', 0.25, 2, 0.05, c.speed || 1, '×') + rng('c_in', 'Bắt đầu từ giây', 0, Math.max(0, Math.floor(((A.get(c.img)?.len || 1) - 0.5) * 10) / 10), 0.1, c.in || 0, ' giây') : '') + selF('c_fit', 'Khi ảnh lệch tỉ lệ khung', { cover: 'Cắt cho đầy khung', contain: 'Giữ trọn ảnh, nền mờ' }, c.fit);
      h += rng('c_dur', 'Thời lượng', 1, 30, 0.5, c.dur, ' giây') + rng('c_fade', 'Thời gian chuyển từ cảnh trước', 0, c.night ? 8 : 3, 0.1, c.fade, ' giây') + (sel ? selF('c_trans', 'Kiểu chuyển cảnh', c.night ? { night: 'Trời tối dần, đèn bật lên', ...TRANS } : TRANS, c.trans || 'fade') + `<div class="row"><button id="trTry">${ic('play')}Xem thử</button><button id="trAll">${ic('copy')}Dùng cho mọi cảnh</button></div>` : '') + (c.type === 'image' ? selF('c_intro', 'Mở cảnh', INTRO, c.intro || '') + `<button id="inTry">${ic('play')}Xem thử mở cảnh</button>` : '') + '<hr>' + txt('c_title', 'Dòng chữ chính', c.title) + txt('c_sub', 'Dòng chữ phụ', c.sub) + selF('c_style', 'Vị trí chữ', { lower: 'Góc dưới bên trái', center: 'Lớn, giữa khung hình' }, c.style);
    }
    h += `<hr><button id="film">${ic('wand')}Kịch bản phim từ ảnh render</button><p>Tạo 11 cảnh “Một ngày ở công trình”, 60 giây, kèm câu lệnh AI. Thay các cảnh hiện có.</p>`;
    if (hasModel) h += `<hr><button id="autoS">${ic('wand')}Tạo lại kịch bản tự động</button><p>Thay toàn bộ cảnh mô hình bằng 5 góc quay dựng sẵn, giữ lại cảnh hình ảnh.</p>`;
    bind.sg_sky = [v => { ((P.alive ||= {})[c.img] ||= {}).sky = v; }, 1]; bind.sg_k = [v => c.liveK = +v]; (marksOf(c).cars || []).forEach((_, i) => { for (const k of ['sec', 'back', 's']) bind[`car${i}_${k}`] = [v => marksOf(c).cars[i][k] = +v]; bind[`car${i}_fill`] = [v => marksOf(c).cars[i].fill = v, 1]; });
    bind.ai_text = [v => c.aiText = v]; bind.ai_mode = [v => { c.aiMode = v; delete c.aiText; }, 1]; bind.ai_len = [v => c.aiLen = +v, 1]; bind.ai_end = [v => c.aiEnd = v, 1];
    for (const k of ['move', 'effect', 'fit', 'style']) bind['c_' + k] = [v => { c[k] = v; if (k === 'move' && v === 'path' && !c.views) c.views = [c.view]; if (k === 'move' && v === 'frame') { c.from ||= [0.5, 0.5, 1]; c.to ||= [0.5, 0.5, 0.8]; } }, 1];
    for (const k of ['from', 'to']) for (const i of [0, 1, 2]) bind['c_' + k + i] = [v => c[k][i] = +v];
    for (const k of ['amount', 'fov', 'dur', 'fade', 'speed', 'in']) bind['c_' + k] = [v => c[k] = +v]; bind.c_trans = [v => c.trans = v, 1]; bind.c_intro = [v => c.intro = v, 1]; for (const k of ['title', 'sub']) bind['c_' + k] = [v => c[k] = v];
  }
  if (tab === 'light' && !hasModel) h = '<h2>Ánh sáng và bối cảnh</h2><p>Phần này dành cho cảnh mô hình 3D. Nhập mô hình để chỉnh nắng, bầu trời và mặt đất.</p>';
  else if (tab === 'light') {
    const L = P.look; h = `<h2>Ánh sáng và bối cảnh</h2>` + selF('l_sky', 'Bầu trời', Object.fromEntries(Object.entries(E.SKIES).map(([k, s]) => [k, s.name])), L.sky) + rng('l_az', 'Hướng nắng', 0, 360, 5, L.az, '°') + rng('l_el', 'Độ cao mặt trời', 2, 88, 1, L.el, '°') + rng('l_exposure', 'Độ sáng', 0.3, 2, 0.05, L.exposure) + '<hr>' + selF('l_ground', 'Mặt đất', E.GROUNDS, L.ground);
    const hh = Math.max(1, Math.ceil(E.modelBox.isEmpty() ? 10 : E.modelBox.max.y)); if (L.ground !== 'none') h += rng('l_groundY', 'Cao độ mặt đất', 0, hh, hh > 40 ? 0.25 : 0.05, L.groundY, ' m') + '<p>Nâng mặt đất lên nếu mô hình có tầng hầm hoặc móng.</p>';
    bind.l_sky = [v => { const s = E.SKIES[v]; Object.assign(L, { sky: v, az: s.az, el: s.el }); }, 1]; for (const k of ['az', 'el', 'exposure', 'groundY']) bind['l_' + k] = [v => L[k] = +v]; bind.l_ground = [v => L.ground = v, 1];
    if (hasModel) { h += '<hr>' + selF('m_unit', 'Đơn vị của file mô hình', { 1: 'Mét', 0.01: 'Centimét', 0.001: 'Milimét', 0.3048: 'Feet' }, P.model.unit) + `<label class="ck"><input type="checkbox" id="m_zUp" ${P.model.zUp ? 'checked' : ''}>Mô hình bị nằm ngang, dựng đứng lại</label><p>Kích thước hiện tại: ${E.modelBox.getSize(new THREE.Vector3()).toArray().map(x => x.toFixed(1)).join(' × ')} m (ngang × cao × sâu)</p>`;
      const re = () => { setUnit(); P.look.groundY = 0; const a = auto(); let i = 0; P.clips = P.clips.map(c => c.type === 'model' ? { ...c, view: a[i % 5].view, views: undefined, move: c.move === 'path' ? 'orbit' : c.move, ...(i++, {}) } : c); }; bind.m_unit = [v => { P.model.unit = +v; re(); }, 1]; bind.m_zUp = [v => { P.model.zUp = v; re(); }, 1]; }
  }
  if (tab === 'mat') {
    h = '<h2>Vật liệu</h2>' + (hasModel ? `<p>Bấm vào một bề mặt trên khung hình để tìm nhanh vật liệu của nó.</p>` : '<p>Nhập mô hình để chỉnh vật liệu.</p>');
    if (hasModel) E.slots.slice(0, 150).forEach((s, i) => { const o = { kind: s.kind, color: s.color }; h += `<div class="mat ${s.key === matSel ? 'on' : ''}"><input type="color" id="mc${i}" value="${o.color}" aria-label="Màu ${esc(s.name)}"><span title="${esc(s.key)}">${esc(s.name)}</span><select id="mk${i}" aria-label="Loại ${esc(s.name)}">${opt(E.KINDS, o.kind)}</select></div>`;
      const set = x => { P.mats[s.key] = { ...(P.mats[s.key] || {}), ...x }; }; bind['mc' + i] = [v => set({ color: v })]; bind['mk' + i] = [v => set({ kind: v }), 1]; });
  }
  if (tab === 'out') {
    const cd = gpu(); h = (cd.soft ? '<p role="status"><b>App đang chạy bằng CPU nên sẽ chậm.</b> Hãy cập nhật driver card đồ hoạ rồi khởi động lại máy.</p>' : `<p>Card đồ hoạ đang dùng: <b id="gpu">${esc(cd.name)}</b></p>`) + '<h2>Kiểu phim</h2>' + selF('vstyle', 'Chọn một kiểu cho cả phim', Object.fromEntries(Object.entries(STYLE).map(([k, s]) => [k, s.n])), P.vstyle || 'em') + `<button id="stGo" class="go">${ic('film')}Áp dụng kiểu này</button><label class="ck"><input type="checkbox" id="bars" ${P.bars ? 'checked' : ''}>Khung điện ảnh (hai dải đen trên dưới)</label><p>Đổi chuyển cảnh, nhịp phim và màu cho các cảnh. Chữ, xe và cây giữ nguyên. Không ưng thì bấm Hoàn tác.</p><hr>${filmImgs().length > 1 ? `<h2>Mở đầu và kết thúc</h2>${strip('first', 'Ảnh mở đầu phim')}${strip('last', 'Ảnh kết phim')}<p>Bấm Dựng phim lại thì vẫn giữ lựa chọn này.</p><hr>` : ''}<h2>Kết phim ban đêm</h2>` + nightBox(1) + `<hr>` + '<h2>Khung hình</h2>' + selF('ratio', 'Tỉ lệ', { '16:9': 'Ngang 16:9 (YouTube, trình chiếu)', '9:16': 'Dọc 9:16 (TikTok, Reels)', '1:1': 'Vuông 1:1', '4:5': 'Dọc 4:5 (Facebook)' }, P.ratio) + selF('height', 'Độ phân giải', { 720: 'HD 720p', 1080: 'Full HD 1080p', 1440: '2K 1440p' }, P.height) + selF('fps', 'Số khung hình mỗi giây', { 24: '24 (điện ảnh)', 30: '30', 60: '60 (rất mượt)' }, P.fps) + selF('quality', 'Chất lượng dựng hình', { 1: 'Nháp, xuất nhanh', 12: 'Khá', 24: 'Đẹp', 64: 'Rất đẹp, xuất lâu' }, P.quality)
      + rng('grade', 'Màu điện ảnh cho cảnh ảnh', 0, 1, 0.05, P.grade || 0) + `<button id="best">${ic('film')}Đặt chất lượng cao nhất</button><p>Đặt 1080p, 60 khung hình mỗi giây, màu điện ảnh và chuyển cảnh điện ảnh cho cả phim. Xuất sẽ lâu hơn.</p>` + `<hr><h2>Nhạc nền</h2>${P.music ? `<p>${esc(A.get(P.music)?.name || '')}</p>` + rng('volume', 'Âm lượng', 0, 1, 0.05, P.volume) : '<p>Chưa có nhạc. Nhạc tự lặp và nhỏ dần ở cuối video.</p>'}<div class="row"><button id="pickM">${ic('music')}Chọn nhạc</button>${P.music ? '<button id="rmM">Bỏ nhạc</button>' : ''}</div><hr><h2>Logo</h2><p>Hiện ở góc trên bên phải suốt video.</p><div class="row"><button id="pickL">${ic('image')}Chọn logo</button>${P.logo ? '<button id="rmL">Bỏ logo</button>' : ''}</div>`;
    bind.vstyle = [v => P.vstyle = v]; bind.bars = [v => P.bars = v ? 1 : 0]; bind.ratio = [v => { // lùi hoặc tiến camera để công trình vẫn vừa khung mới
      const fit = () => { const f = THREE.MathUtils.degToRad(45), h = 2 * Math.atan(Math.tan(f / 2) * ratio()); return 1 / Math.sin(Math.min(f, h) / 2); }, a = fit(); P.ratio = v; const k = fit() / a;
      const sc = w => ({ t: w.t, p: w.p.map((x, i) => w.t[i] + (x - w.t[i]) * k) }); for (const c of P.clips) if (c.type === 'model') { c.view = sc(c.view); if (c.views) c.views = c.views.map(sc); } }, 1]; for (const k of ['height', 'fps', 'quality', 'volume', 'grade']) bind[k] = [v => P[k] = +v];
  }
  $('panel').innerHTML = h;
}
$('tabs').onclick = e => { const b = e.target.closest('[data-t]'); if (b) { endMark(); tab = b.dataset.t; panel(); $('panel').scrollTop = 0; } };
$('panel').addEventListener('input', e => { const b = bind[e.target.id]; if (!b) return; const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (e.target.type === 'range') e.target.parentElement.querySelector('output').textContent = v + e.target.dataset.u; const live = /range|text|color/.test(e.target.type); edit(() => b[0](v), live || !b[1] ? e.target.id + sel : ''); if (e.target.id === 'c_dur') T = Math.min(T, total()); });
$('panel').addEventListener('change', e => { if (e.target.id === 'ai_key' || e.target.id === 'ai_keep') { K.setKey($('ai_key').value, $('ai_keep').checked); if (K.getKey()) for (const [u, j] of [...jobs]) if (j.paused) { jobs.set(u, { id: j.id, ep: j.ep, text: 'Đang hỏi lại kết quả…' }); aiWait(u); } } if (e.target.id === 'ai_q') { aiQ = e.target.value; panel(); } });
$('panel').addEventListener('toggle', e => { if (e.target.id === 'aiBox') aiOpen = e.target.open; if (e.target.dataset.car) carOpen = e.target.open ? +e.target.dataset.car : carOpen === +e.target.dataset.car ? null : carOpen; }, true);
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const c = P.clips[sel];
  if (b.dataset.go) { const vs = c.views || [c.view], v = vs[+b.dataset.go]; T = startOf(sel) + 0.01; free = false; enterFree(); fcam.position.fromArray(v.p); ctl.target.fromArray(v.t); ctl.update(); touch(); }
  if (b.dataset.rm) edit(() => c.views.splice(+b.dataset.rm, 1));
  if (b.id === 'trTry') { const s = startOf(sel); seek(Math.max(0, s - 1)); play(); }
  if (b.id === 'inTry') { seek(startOf(sel)); play(); }
  if (b.id === 'trAll') { edit(() => P.clips.forEach((x, i) => { if (i && !x.night) { x.trans = c.trans === 'night' ? 'auto' : c.trans; x.fade = Math.min(x.dur / 2, c.fade); } })); toast(`Đã dùng “${TRANS[c.trans || 'fade']}” cho mọi cảnh.`); }
  if (b.id === 'stGo') { const k = P.vstyle || 'em'; pause(); edit(() => restyle(k)); seek(0); play(); toast(`Đã đổi sang kiểu “${STYLE[k].n}”, phim dài ${Math.round(total())} giây.`); }
  if (b.dataset.first) setEnds('first', b.dataset.first); if (b.dataset.last) setEnds('last', b.dataset.last);
  if (b.id === 'ngPick' || b.id === 'ngPick2') lastDay() ? $('fNight').click() : toast('Hãy thêm ảnh ban ngày vào phim trước.');
  if (b.id === 'ngTry') { seek(Math.max(0, startOf(P.clips.findIndex(x => x.night)) - 1)); play(); }
  if (b.id === 'ngRm') { pause(); edit(() => { P.clips = dropNight(P.clips); sel = Math.min(sel, P.clips.length - 1); }); seek(Math.min(T, total())); toast('Đã bỏ cảnh kết ban đêm.'); }
  if (b.id === 'ngFlow') (async () => { const d = lastDay(); if (!d) return toast('Hãy thêm ảnh ban ngày vào phim trước.'); let ok = true; try { await navigator.clipboard.writeText($('ngP').value); } catch { $('ngP').select(); ok = document.execCommand('copy'); }
    const m = A.get(d.img).bmp, [cv, g] = newCv(m.width, m.height); g.drawImage(m, 0, 0); download(await new Promise(z => cv.toBlob(z, 'image/jpeg', .95)), `${fname()}-anh-cuoi.jpg`); await openFlow(); toast((ok ? 'Đã sao chép câu lệnh' : 'Chưa sao chép được câu lệnh, hãy chép ở ô bên dưới') + ` và tải ${fname()}-anh-cuoi.jpg.`); })();
  if (b.id === 'best') { edit(() => { P.height = 1080; P.fps = 60; P.quality = 64; P.grade = .6; if (!P.vstyle || P.vstyle === 'em') P.clips.forEach((x, i) => { if (i && !x.night) { x.trans = 'auto'; x.fade = Math.min(x.dur / 2, .9); } }); }); toast('Đã đặt chất lượng cao nhất cho cả phim. Bấm Hoàn tác nếu muốn quay lại.'); }
  if (b.id === 'sgOn' || b.id === 'sgAll') (async () => {
    const cs = b.id === 'sgOn' ? [c] : P.clips.filter(x => x.type === 'image' && A.get(x.img)); try { await wake(cs.map(x => ({ ...x, live: true }))); } finally { busy(); }
    edit(() => { for (const x of cs) { x.live = true; if (x !== c) x.liveK = c.liveK; } }); if (b.id === 'sgOn') paint(A.get(c.img).bmp, marksOf(c), 0, 0, 64, 36, 0, 0, 64, 36);
    toast(broken() ? 'Máy này không chạy được hiệu ứng, ảnh vẫn đứng yên.' : b.id === 'sgAll' ? `Đã bật cho ${cs.length} cảnh. Mỗi ảnh chỉ cần khoanh cây một lần.` : 'Đã bật. Bấm phát để xem, và khoanh tán cây nếu ảnh có cây.');
  })();
  if (b.id === 'sgOld') $('fOld').click(); if (b.id === 'sgAuto') (async () => { endMark(); try { const { o, fail } = await autoMarks([c.img], true); edit(() => { P.alive = { ...P.alive, ...o }; }); const m = o[c.img]; toast(`Tìm được ${m.trees.length} tán cây, ${m.shades.length} bóng cây và ${m.found.length} xe.` + (fail ? ' Bộ nhận diện xe không chạy được trên máy này.' : '')); } catch (e) { toast('Không tìm được. ' + why(e)); } busy(); })();
  if (b.dataset.flip != null || b.dataset.rmcar != null) edit(() => { const L = P.alive[c.img].cars, i = +(b.dataset.flip ?? b.dataset.rmcar), k = L[i]; if (b.dataset.rmcar != null) L.splice(i, 1); else { const [x, y] = mid(k.p), R = v => Math.round(v * 1e4) / 1e4; k.to = [R(2 * x - k.to[0]), R(2 * y - k.to[1])]; k.s = Math.round(Math.min(3, Math.max(.3, 2 - k.s)) * 100) / 100; } });
  if (b.id === 'sgOff') { endMark(); edit(() => { c.live = false; }); } if (b.id === 'sgMk') marking === 'tree' ? endMark() : startMark('tree'); if (b.id === 'sgSh') marking === 'shade' ? endMark() : startMark('shade'); if (b.id === 'sgRd') marking === 'road' ? endMark() : startMark('road'); if (b.id === 'sgRdAll') { guide = { L: [...new Set(P.clips.filter(x => x.type === 'image' && A.get(x.img)?.bmp).map(x => x.img))], i: 0 }; guideTo(0); } if (b.id === 'sgCar') marking === 'car' ? endMark() : startMark('car');
  if (b.id === 'pickS') $('fStill').click(); if (b.id === 'pickV') $('fClip').click();
  if (b.id === 'goF') (async () => {
    let ok = true; try { await navigator.clipboard.writeText(aiBoxT().value); } catch { aiBoxT().select(); ok = document.execCommand('copy'); }
    const n = `${fname()}-canh-${sel + 1}.jpg`; download(await aiFrame(c), n); const w = await openFlow();
    toast((ok ? 'Đã sao chép câu lệnh' : 'Chưa sao chép được câu lệnh, hãy bấm Chép câu lệnh') + ` và tải ${n}.` + (w || /Electron/.test(navigator.userAgent) ? '' : ' Trình duyệt chặn mở tab mới, hãy tự mở labs.google/flow.'));
  })();
  if (b.id === 'dlS') aiFrame(c).then(x => download(x, `${fname()}-canh-${sel + 1}.jpg`)); // đã cắt đúng tỉ lệ phim
  if (b.id === 'toStill') edit(() => { c.type = 'image'; c.img = c.still; c.move = c.move0 || needOf(c)?.move || 'in'; });
  if (b.dataset.take) edit(() => fitVideo(c, b.dataset.take));
  if (b.id === 'ai_go') aiGo(c); if (b.id === 'ai_chg') { keyEdit = true; panel(); }
  if (b.id === 'ai_stop') { const j = jobs.get(c.uid); jobs.delete(c.uid); K.cancel(j).then(() => toast('Đã huỷ yêu cầu.'), () => toast('Không huỷ được, clip có thể đã bắt đầu dựng và vẫn bị tính tiền.')); panel(); }
  if (b.id === 'cpP') { const t = aiBoxT(); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).catch(() => document.execCommand('copy')).then(() => toast('Đã sao chép câu lệnh.')); }
  if (b.id === 'film') { leaveFree(); pause(); if (sample) { sample = false; hasModel = false; E?.setModel([]); P.name = 'Dự án của tôi'; } edit(() => { P.clips = FILM.map((s, i) => ({ type: 'image', role: i, img: null, move: s.move, amount: 1, fit: 'cover', dur: s.dur, fade: i ? 0.8 : 0, title: s.title ? P.name : '', sub: '', style: s.title ? 'center' : 'lower' })); sel = 0; }); $('panel').scrollTop = 0; seek(startOf(0) + 2); }
  if (b.id === 'autoS') { leaveFree(); edit(() => { P.clips = [...auto(), ...P.clips.filter(c => c.type !== 'model')]; sel = 0; }); seek(0); }
  if (b.id === 'pickM') $('fMusic').click(); if (b.id === 'pickL') $('fLogo').click(); if (b.id === 'rmM') { pause(); edit(() => P.music = null); } if (b.id === 'rmL') edit(() => P.logo = null);
});
$('name').oninput = e => { const o = P.name, v = e.target.value; edit(() => { const c = P.clips[0]; for (const x of [c, P.clips.at(-1)]) if (x && x.title === o) x.title = v; P.name = v; }, 'name'); if (tab === 'scene') panel(); };

/* ---------- nhập file ---------- */
const uid = () => Math.random().toString(36).slice(2, 10), dataURL = f => new Promise((r, j) => { const x = new FileReader(); x.onload = () => r(x.result); x.onerror = j; x.readAsDataURL(f); });
async function addImg(src, name, id = uid()) { const im = new Image(); im.src = src; await im.decode(); let w = im.naturalWidth || 800, h = im.naturalHeight || 800; const k = Math.min(1, 5000 / Math.max(w, h)); const bmp = await createImageBitmap(im, { resizeWidth: Math.round(w * k), resizeHeight: Math.round(h * k), resizeQuality: 'high' }); A.set(id, { src, name, bmp }); return id; }
async function addVideo(src, name, id = uid()) {
  const blob = await (await fetch(src)).blob(), tr = await new Input({ source: new BlobSource(blob), formats: ALL_FORMATS }).getPrimaryVideoTrack(); if (!tr || !(await tr.canDecode())) throw new Error('Trình duyệt không giải mã được clip này, hãy chuyển sang MP4 H.264.');
  const len = await tr.computeDuration(), first = await new CanvasSink(tr).getCanvas(await tr.getFirstTimestamp()), bmp = await createImageBitmap(first.canvas), el = document.createElement('video');
  Object.assign(el, { muted: true, playsInline: true, preload: 'auto', src: URL.createObjectURL(blob) }); el.addEventListener('seeked', touch); el.addEventListener('loadeddata', touch); A.set(id, { src, name, bmp, el, len, tr, video: true }); return id;
}
const VIDEO_EXT = /\.(mp4|mov|webm|m4v)$/i;
const fitVideo = (c, id) => { const len = A.get(id).len, f = 0.8; if (c.type === 'image' && c.img) { c.still = c.img; c.move0 = c.move; } c.type = 'video'; c.img = id; c.in = 0; c.move = (c.aiMode || 'safe') !== 'safe' || !c.still ? 'still' : c.move0 === 'frame' ? ((c.to?.[2] ?? 0.8) > (c.from?.[2] ?? 1) ? 'out' : 'in') : c.move0 || 'in'; c.speed = Math.max(0.6, Math.floor(Math.min(1, len / (c.dur + f)) * 20 + 1e-6) / 20); c.dur = Math.max(1, Math.min(c.dur, Math.floor((len / c.speed - f) * 2) / 2)); };
async function importVideos(files) {
  await busy('Đang thêm clip video'); try { const ids = []; for (const f of files) try { ids.push(await addVideo(await dataURL(f), f.name)); } catch (e) { toast(`Không đọc được ${f.name}. ` + why(e)); }
    if (ids.length) { if (sample) { sample = false; hasModel = false; E?.setModel([]); P.clips = []; P.name = 'Dự án của tôi'; undo.length = 0; } edit(() => { sel = P.clips.length; for (const id of ids) { const c = { type: 'video', amount: 1, fit: 'cover', dur: 99, fade: 0.8, title: '', sub: '', style: 'lower' }; fitVideo(c, id); c.speed = 1; c.dur = Math.max(1, Math.floor((A.get(id).len - 0.8) * 2) / 2); P.clips.push(c); } tab = 'scene'; }); seek(startOf(sel) + 1); } } finally { busy(); }
}
async function addMusic(src, name, id = uid()) { const c = new OfflineAudioContext(2, 1, 48000), buf = await c.decodeAudioData(await (await fetch(src)).arrayBuffer()); A.set(id, { src, name, buf }); return id; }
const busy = (t, s) => { $('busy').hidden = !t; $('bT').textContent = t || ''; $('bS').textContent = s || ''; $('bC').hidden = true; $('bP').removeAttribute('value'); return new Promise(r => setTimeout(r, 60)); };
const why = e => /DRACO/i.test(e?.message) ? 'File GLB này nén kiểu Draco, app chưa đọc được. Hãy xuất lại GLB không nén Draco.' : e?.message || String(e);
async function importModel(files) {
  await busy('Đang đọc mô hình', 'Mô hình lớn có thể mất vài phút. Cửa sổ có thể đứng hình trong lúc đọc.');
  try {
    await need3D(); const m = await loadModel(files), keep = !sample && P.model.file === m.name && P.clips.some(c => c.type === 'model'); pause(); leaveFree();
    E.setModel(m.parts, { scale: keep ? P.model.unit : m.unit, zUp: keep ? P.model.zUp : m.zUp }); hasModel = true; thumbs.clear(); undo.length = 0; $('bUndo').disabled = true; matSel = null;
    if (!keep) {
      P.model = { file: m.name, unit: m.unit, zUp: m.zUp }; P.mats = {}; P.look.groundY = 0; if (sample || P.name === 'Dự án của tôi') P.name = m.name.replace(/\.[^.]+$/, '');
      P.look.ground = m.parts.some(p => p.name === 'Địa hình') ? 'none' : 'grass'; E.setLook(P.look); P.clips = [...auto(), ...(sample ? [] : P.clips.filter(c => c.type !== 'model'))]; sel = 0; T = 3;
    }
    sample = false; unitKey = P.model.unit + '|' + P.model.zUp; tab = 'scene'; apply(); panel(); timeline(); const n = m.parts.reduce((s, p) => s + p.tris, 0);
    toast(`Đã nhập ${m.name}: ${Math.round(n).toLocaleString('vi')} tam giác, ${m.parts.length} vật liệu.` + (m.missing?.length ? ` Thiếu ${m.missing.length} file đi kèm (texture), hãy chọn chung khi nhập nếu cần.` : ''));
  } catch (e) { console.error(e); toast('Không nhập được mô hình. ' + why(e)); } busy();
}
async function importImages(files) {
  await busy('Đang thêm hình ảnh'); try {
    const ids = []; for (const f of files) try { ids.push(await addImg(await dataURL(f), f.name)); } catch { toast('Không đọc được ảnh ' + f.name); }
    if (ids.length) { const mv = ['in', 'left', 'out', 'right'], cs = ids.map((img, i) => ({ type: 'image', img, move: mv[i % 4], amount: 1, fit: 'cover', dur: 4, fade: 0.8, title: '', sub: '', style: 'lower' }));
      if (sample) { sample = false; hasModel = false; E?.setModel([]); P.clips = []; P.name = 'Dự án của tôi'; undo.length = 0; }
      edit(() => { sel = P.clips.length; P.clips.push(...cs); tab = 'scene'; }); seek(startOf(sel) + 2); }
  } finally { busy(); }
}
/* ---------- tự dựng phim: mỗi góc một cảnh toàn và một cảnh cận liền máy, mở và kết bằng ảnh đầu ---------- */
function focusOf(bmp) { // vùng có nhiều cạnh của công trình nhất, bỏ qua trời, cỏ và cây
  const W = 96, H = 54, [cv, g] = newCv(W, H); g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data, L = (x, y) => { const i = (y * W + x) * 4; return d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; }, S = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) for (let x = 0, row = 0; x < W; x++) { const i = (y * W + x) * 4, green = d[i + 1] > d[i] + 4 && d[i + 1] > d[i + 2] + 10; if (x && y && x < W - 1 && y < H - 1 && !green) row += Math.min(60, Math.hypot(L(x + 1, y) - L(x - 1, y), L(x, y + 1) - L(x, y - 1))); S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row; }
  const w = Math.round(W * .6), h = Math.round(H * .6); let best = [-1, .5, .5]; for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) { const cx = (x + w / 2) / W, cy = (y + h / 2) / H, e = (S[(y + h) * (W + 1) + x + w] - S[y * (W + 1) + x + w] - S[(y + h) * (W + 1) + x] + S[y * (W + 1) + x]) * (1 - .5 * Math.hypot(cx - .5, cy - .5)); if (e > best[0]) best = [e, cx, cy]; } return best.slice(1);
}
async function autoFilm() {
  const imgs = [...new Set(P.clips.filter(c => c.type === 'image' && !c.night && A.get(c.img)).map(c => c.img))], ng = nightOf()?.img, nd = nightOf()?.night; if (sample || !imgs.length) return $('fFilm').click(); if (imgs.includes(P.first)) imgs.sort((a, b) => (b === P.first) - (a === P.first)); const fin = [nd, P.last, imgs[0]].find(x => imgs.includes(x));
  await busy('Đang dựng phim'); try {
    const n3 = v => Math.round(v * 1e3) / 1e3, inside = (x, y, w) => [n3(Math.min(1 - w / 2, Math.max(w / 2, x))), n3(Math.min(1 - w / 2, Math.max(w / 2, y))), w], base = { type: 'image', move: 'frame', move0: 'frame', amount: 1, fit: 'cover', fade: .9, trans: 'auto', title: '', sub: '', style: 'lower', live: true };
    const host = k => { try { return HOST?.document.getElementById(k)?.value.trim() || ''; } catch { return ''; } }, name = P.name !== 'Dự án của tôi' ? P.name : [host('t1'), host('t2')].filter(Boolean).join(' '), sub = P.clips.find(c => c.title && c.title === name)?.sub || host('l1'), cs = [];
    imgs.forEach((img, i) => { const [x, y] = focusOf(A.get(img).bmp), z = i ? [.86, .92][i % 2] : .82, to = inside(.5 + (x - .5) * .35, .5 + (y - .5) * .35, z);
      cs.push({ ...base, img, from: [.5, .5, 1], to, dur: i ? 6 : 7, title: i ? '' : name, sub: i ? '' : sub });
      if (i < 2 || i < imgs.length - 1) { const s = i % 2 ? -.03 : .03; cs.push({ ...base, img, from: inside(x - s, y, .66), to: inside(x + s, y, .56), dur: i % 3 === 2 ? 5 : 4 }); }
    });
    const end = cs[0]; cs.push(...P.clips.filter(c => c.type !== 'image'), { ...base, img: fin, from: fin !== imgs[0] ? [.5, .5, .85] : end.to, to: [.5, .5, 1], dur: 7, title: name, sub, style: 'center' }); await wake(cs); const { o: mk, fail } = await autoMarks(imgs);
    edit(() => { if (name) P.name = name; P.clips = cs; P.alive = { ...P.alive, ...mk }; P.clips[0].fade = 0; P.grade = .6; if (P.vstyle && P.vstyle !== 'em') restyle(P.vstyle); if (ng) P.clips = putNight(P.clips, ng); sel = 0; tab = 'scene'; }); seek(1);
    toast(`Đã dựng ${cs.length} cảnh, dài ${Math.round(total())} giây, từ ${imgs.length} ảnh. Mây và cây đã động. Để xe trên đường chạy, kẻ một đường dọc giữa đường ở từng ảnh.${fail ? ' Bộ nhận diện xe không chạy được, hãy khoanh xe ở mục Làm sống ảnh.' : ''}`);
    const G = imgs.filter(id => P.alive?.[id]?.found?.length && !P.alive[id].cars?.length); if (G.length) { guide = { L: G, i: 0 }; guideTo(0); }
  } catch (e) { toast('Không dựng được phim. ' + why(e)); } finally { busy(); }
}
const route = fs => { fs = [...fs]; if (fs.some(f => MODEL_EXT.test(f.name))) return importModel(fs); const im = fs.filter(f => IMAGE_EXT.test(f.name)), vd = fs.filter(f => VIDEO_EXT.test(f.name)); if (im.length || vd.length) return (async () => { if (im.length) await importImages(im); if (vd.length) await importVideos(vd); })(); const pj = fs.find(f => /\.json$/i.test(f.name)); if (pj) { HOST?.archOther?.(); return openProject(pj); } toast(fs.some(f => /\.(rvt|rfa|skp|dwg)$/i.test(f.name)) ? 'App không đọc trực tiếp file này. Hãy xuất sang IFC hoặc FBX rồi nhập lại.' : 'Định dạng chưa hỗ trợ. Dùng IFC, FBX, GLB, OBJ hoặc ảnh JPG, PNG, WebP.'); };
const picker = (b, f, fn) => { if (b) $(b).onclick = () => $(f).click(); $(f).onchange = e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) fn(fs); }; };
picker('bModel', 'fModel', route); picker('bImg', 'fImg', route); $('bFilm').onclick = $('wFilm').onclick = () => { if (!exporting) autoFilm(); }; $('bFilm').title = 'Tự xếp cảnh toàn, cảnh cận, chuyển cảnh và màu phim từ các ảnh đang có';
picker(null, 'fFilm', async f => { if (!sample) P.clips = P.clips.filter(c => c.type !== 'image' || A.get(c.img)); await importImages(f); if (P.clips.some(c => A.get(c.img))) await autoFilm(); });
const tiny = b => { const [cv, g] = newCv(32, 18); g.drawImage(b, 0, 0, 32, 18); return g.getImageData(0, 0, 32, 18).data; };
const samePic = (a, b) => { if (!a || !b || Math.abs(a.width / a.height / (b.width / b.height) - 1) > 0.01) return false; const x = tiny(a), y = tiny(b); let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return s / x.length < 4; };
picker(null, 'fStill', async f => { const c = P.clips[sel]; await busy('Đang thêm hình ảnh'); try { const id = await addImg(await dataURL(f[0]), f[0].name); const old = stillOf(c), same = old && samePic(A.get(old)?.bmp, A.get(id).bmp), cs = same ? P.clips.filter(x => x !== c && x.type === 'image' && x.img === old) : []; await wake([{ ...c, type: 'image', img: id }]);
    edit(() => { if (c.type === 'video') c.move = needOf(c)?.move || 'in'; c.type = 'image'; c.img = id; delete c.still; if (same) { for (const x of cs) x.img = id; for (const k of ['first', 'last']) if (P[k] === old) P[k] = id; if (P.alive?.[old]) P.alive[id] = P.alive[old]; } }); if (cs.length) toast(`Cùng một ảnh nên đã thay luôn ở ${cs.length} cảnh khác và giữ vùng cây đã khoanh.`); } catch { toast('Không đọc được ảnh này.'); } busy(); });
picker(null, 'fNight', async f => { await busy('Đang thêm ảnh đêm'); try { await setNight(await addImg(await dataURL(f[0]), f[0].name)); } catch { toast('Không đọc được ảnh này.'); } busy(); });
picker(null, 'fOld', f => oldMarks(f[0])); picker(null, 'fClip', async f => { const c = P.clips[sel]; await busy('Đang thêm clip video'); try { const id = await addVideo(await dataURL(f[0]), f[0].name), d = c.dur; edit(() => fitVideo(c, id)); if (c.dur < d) toast(`Clip ngắn hơn dự kiến nên cảnh còn ${c.dur} giây thay vì ${d} giây.`); } catch (e) { toast('Không đọc được clip này. ' + why(e)); } busy(); }); picker('bOpen', 'fOpen', f => { HOST?.archOther?.(); openProject(f[0]); });
picker(null, 'fMusic', async f => { try { const id = await addMusic(await dataURL(f[0]), f[0].name); pause(); edit(() => P.music = id); } catch { toast('Không đọc được file nhạc này.'); } });
picker(null, 'fLogo', async f => { try { const id = await addImg(await dataURL(f[0]), f[0].name); edit(() => P.logo = id); } catch { toast('Không đọc được file logo này.'); } });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length && !exporting) route(e.dataTransfer.files); });

/* ---------- hai thư mục: ảnh gốc và ảnh Flow ---------- */
const hostFD = () => { // đọc thư mục qua phần chạy nền của app thi công
  const LS = 'dungvideo.thumuc', IMG = /\.(jpe?g|png|webp)$/i, load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } }, save = d => localStorage.setItem(LS, JSON.stringify(d)), api = (p, a, b) => HOST.api(p, a, b);
  const list = async () => { const d = load(), o = {}; for (const k of ['goc', 'flow']) { o[k] = { path: d[k] || null, files: [], err: false }; if (d[k]) try { const r = await api('/api/ls', { p: d[k] }), L = Array.isArray(r.files) ? r.files : r.files ? [r.files] : []; o[k].files = L.filter(f => IMG.test(f.name) && !f.name.startsWith('.') && f.size > 0).map(f => ({ name: f.name, time: f.mtime, size: f.size })); } catch { o[k].err = true; } } return o; };
  return { list, async pick(k) { const d = load(), r = await api('/api/pickdir', { title: k === 'goc' ? 'Chọn thư mục ảnh gốc' : 'Chọn thư mục ảnh Flow', start: d[k] || d.goc || d.flow || '' }); if (r.path) { d[k] = r.path; save(d); } return list(); },
    async make(name) { const r = await api('/api/pickdir', { title: 'Chọn nơi đặt thư mục dự án', start: '' }); if (!r.path) return list(); const root = r.path.replace(/[\\/]+$/, '') + '\\' + (String(name).replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').replace(/[. ]+$/, '').trim().slice(0, 80) || 'Dự án'), d = { goc: root + '\\1. Ảnh gốc', flow: root + '\\2. Ảnh Flow' }; for (const [k, t] of [['goc', 'Chép ảnh render gốc vào thư mục này.'], ['flow', 'Tải ảnh từ Flow về thư mục này.']]) await api('/api/write', { p: d[k] + '\\huong-dan.txt' }, new Blob(['\ufeff' + t])); save(d); return list(); },
    async read(k, n) { const r = await fetch('/api/file?p=' + encodeURIComponent(btoa(unescape(encodeURIComponent(load()[k] + '\\' + n)))) + '&_=' + Date.now()); if (!r.ok) throw new Error('Không đọc được ảnh'); return r.arrayBuffer(); } };
};
const FD = window.dvFolders || (HOST && typeof HOST.api === 'function' ? hostFD() : null), FDN = { goc: ['Ảnh gốc', 'Ảnh render từ phần mềm của bạn'], flow: ['Ảnh Flow', 'Ảnh đã làm thật trên Flow, dùng để dựng phim'] }, fdPic = new Map(); let fdN = null, fdL = null, fdP = [], fdPick = new Map(), fdRun = 0; // fdPick: góc -> ảnh Flow được chọn
const fdKey = (k, f) => `${k}|${f.name}|${f.time}|${f.size}`, fdFrom = () => P.tu ||= {}; // P.tu: ảnh trong dự án lấy từ file nào
const fdUsed = f => Object.entries(fdFrom()).find(([id, t]) => t.f === f.name && t.m === f.time && P.clips.some(c => c.img === id));
async function fdLoad(k, f) { // ảnh nhỏ để xem và nét phác để ghép góc
  const q = fdKey(k, f), dir = fdL[k].path; if (fdPic.get(q)?.dir === dir) return fdPic.get(q); const b = await createImageBitmap(new Blob([await FD.read(k, f.name)])), s = Math.min(1, 480 / b.width), [cv, g] = newCv(Math.round(b.width * s), Math.round(b.height * s)); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, cv.width, cv.height); const o = { dir, src: cv.toDataURL('image/jpeg', .8), dt: detail(cv), lum: (d => { let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; return s * 4 / d.length; })(g.getImageData(0, 0, cv.width, cv.height).data), key: dir + '|' + q, w: b.width, h: b.height }; b.close(); fdPic.set(q, o); return o;
}
const fdHand = () => { try { return JSON.parse(localStorage.getItem('dv-ghep') || '{}'); } catch { return {}; } }; // góc người dùng tự gán, nhớ theo thư mục ảnh Flow
const fdNewN = () => fdN && !fdUsed(fdN) ? fdN : null;
async function fdRead(list) {
  const run = ++fdRun; fdL = await (list || FD.list()); fdP = []; fdDraw(true); const got = { goc: [], flow: [] }; let bad = 0;
  for (const k of ['goc', 'flow']) for (const f of fdL[k].files) { try { got[k].push({ ...f, ...await fdLoad(k, f) }); } catch { bad++; } if (run !== fdRun) return; }
  { const m = got.goc.map(g => g.lum).sort((a, b) => a - b), md = m.length ? m[m.length >> 1] : 130, hand = fdHand()[fdL.flow.path] || {}, dem = f => !hand[f.name] && (/(^|[^\p{L}])(đêm|dem|night)([^\p{L}]|$)/iu.test(f.name.normalize('NFC')) || f.lum < 85 && f.lum < md * .62), N = got.flow.filter(dem).sort((a, b) => b.time - a.time); fdN = N[0] || null; got.flow = got.flow.filter(f => !N.includes(f)); } // ảnh đêm chỉ dùng để kết phim
  const L2 = await pair(got.goc, got.flow, fdHand()[fdL.flow.path], (i, n) => { if (run !== fdRun) return false; const e = $('fdS'); if (e) e.textContent = `Đang nhận diện góc nhìn: ảnh ${i} / ${n}…`; }); if (!L2 || run !== fdRun) return; fdP = L2;
  for (const a of fdP) if (a.goc) for (const { f } of a.flows) { const u = fdUsed(f); if (u) u[1].g = a.goc.name; }
  const pick = new Map(); for (const a of fdP) { if (!a.flows.length) continue; const n = a.goc?.name || '~' + a.flows[0].f.name, old = fdPick.get(n); pick.set(n, a.flows.some(x => x.f.name === old) ? old : (a.flows.find(x => fdUsed(x.f)) || a.flows[0]).f.name); } fdPick = pick; fdDraw(false, bad);
}
const fdName = a => a.goc?.name || '~' + a.flows[0].f.name;
const fdTodo = () => fdP.filter(a => a.flows.length && fdPick.get(fdName(a))).map(a => ({ a, f: a.flows.find(x => x.f.name === fdPick.get(fdName(a))).f })).filter(x => !fdUsed(x.f));
const fdAll = () => fdP.filter(a => a.flows.length && fdPick.get(fdName(a))).map(a => ({ a, f: a.flows.find(x => x.f.name === fdPick.get(fdName(a))).f }));
const fdOdd = () => { if (sample) return false; const g = new Set(fdL.goc.files.map(f => f.name)), w = new Set(fdL.flow.files.map(f => f.name)); return P.clips.some(c => { const t = P.tu?.[c.img]; return !t || !(g.has(t.g) || w.has(t.f)); }); }; // phim đang mở có cảnh của dự án khác
function fdDraw(wait, bad) {
  const L = fdL, two = L.goc.path && L.flow.path, nn = fdNewN(), todo = [...fdTodo(), ...(nn && (fdTodo().length || !sample) ? [nn] : [])], miss = fdP.filter(a => a.goc && !a.flows.length).length; let s = '';
  for (const k of ['goc', 'flow']) s += `<div class="fdr"><div><b>${FDN[k][0]}</b><small>${L[k].path ? esc(L[k].path) + (L[k].err ? '<br>Không mở được thư mục này. Hãy chọn lại.' : ` · ${L[k].files.length} ảnh`) : FDN[k][1]}</small></div><button data-pick="${k}">${ic('folder')}${L[k].path ? 'Đổi thư mục' : 'Chọn thư mục'}</button>${FD.open && L[k].path && !L[k].err ? `<button data-open="${k}">${ic('out')}Mở</button>` : '<span></span>'}</div>`;
  if (!L.goc.path && !L.flow.path) s += `<div class="row"><button class="go" id="fdMake">${ic('plus')}Tạo sẵn 2 thư mục cho dự án này</button></div><p>App tạo một thư mục tên “${esc(P.name)}”, bên trong có “1. Ảnh gốc” và “2. Ảnh Flow”. Bạn chỉ cần chép ảnh vào.</p>`;
  else if (wait) s += '<p id="fdS" role="status">Đang đọc ảnh…</p>';
  else {
    const odd = fdOdd(), all = fdAll().length; if (odd && all) s += `<p>Phim đang mở là <b>${esc(P.name)}</b> và có cảnh không lấy từ hai thư mục này. Nếu đây là dự án khác, hãy tạo phim mới.</p>`;
    s += `<div class="row">${odd && all ? `<button class="go" id="fdNew">${ic('plus')}Tạo phim mới từ ${all} ảnh</button>` : ''}<button class="${odd && all ? '' : 'go'}" id="fdGo" ${todo.length ? '' : 'disabled'}>${ic('film')}${todo.length ? odd ? `Thêm ${todo.length} ảnh vào phim đang mở` : `Đưa ${todo.length} ảnh vào phim` : 'Chưa có ảnh mới'}</button><button id="fdP">${ic('image')}Câu lệnh làm ảnh thật</button><button id="fdR">${ic('reload')}Đọc lại thư mục</button><button id="fdMake">${ic('plus')}Tạo thư mục cho dự án khác</button></div>`;
    if (bad) s += `<p>Có ${bad} ảnh không đọc được, có thể đang chép dở. Hãy chờ chép xong rồi bấm Đọc lại thư mục.</p>`; if (two && miss) s += `<p>Còn ${miss} góc chưa có ảnh Flow.</p>`; if (!L.flow.files.length) s += '<p>Thư mục Ảnh Flow chưa có ảnh nào. Hãy tải ảnh từ Flow về thư mục này.</p>'; else if (fdP.some(a => a.flows.length > 1)) s += '<p>Góc có nhiều ảnh Flow: bấm vào ảnh bạn muốn dùng.</p>'; if (two && fdP.some(a => !a.goc)) s += '<p>Ảnh chưa nhận ra góc nằm ở cuối danh sách. Hãy chọn góc ở ô dưới ảnh, app sẽ nhớ.</p>';
    if (fdN) s += `<div class="fda"><div><small><b>Ảnh đêm để kết phim</b><br>Cảnh cuối tối dần rồi đèn bật lên.</small></div><div class="fdf"><div><img src="${fdN.src}" alt=""><small>${esc(fdN.name)}${nn ? '' : '<br>Đã có trong phim'}</small></div></div></div>`;
    const gs = fdP.filter(a => a.goc).map(a => a.goc); fdP.forEach((a, i) => { s += `<div class="fda"><div>${a.goc ? `<img src="${a.goc.src}" alt=""><small>Gốc: ${esc(a.goc.name)}</small>` : '<small>Chưa nhận ra góc này. Chọn góc ở ô dưới ảnh.</small>'}</div><div class="fdf">${a.flows.map(({ f, by }) => `<div><label><input type="radio" name="fd${i}" data-a="${i}" value="${esc(f.name)}" ${fdPick.get(fdName(a)) === f.name ? 'checked' : ''}><img src="${f.src}" alt=""><small>${esc(f.name)}${fdUsed(f) ? '<br>Đã có trong phim' : ''}${f.w < 1900 ? `<br>Ảnh chỉ rộng ${f.w} điểm, nên tải bản 2K` : ''}</small></label>${gs.length ? `<select data-gan="${esc(f.name)}" aria-label="Góc của ảnh ${esc(f.name)}">${opt({ ...(a.goc ? {} : { '-': by ? 'Không thuộc góc nào' : 'Chọn góc…' }), ...Object.fromEntries(gs.map(g => ['g' + g.name, 'Góc: ' + g.name.replace(/\.[^.]+$/, '')])), ...(a.goc ? { '-': 'Không thuộc góc nào' } : {}), ...(by === 'tay' ? { '?': 'Để app tự nhận diện' } : {}) }, a.goc ? 'g' + a.goc.name : '-')}</select>` : ''}</div>`).join('') || '<small>Chưa có ảnh Flow cho góc này.</small>'}</div></div>`; });
  }
  $('fdB').innerHTML = s;
}
async function fdBuild(fresh) { // ảnh ngày trước, rồi gắn ảnh đêm vào cảnh cuối
  const n = fresh ? fdN : fdNewN(); if (fresh ? fdAll().length : fdTodo().length) await fdDays(fresh); if (!n) return; $('fd').hidden = true; await busy('Đang thêm ảnh đêm');
  try { const u = fdUsed(n), id = u ? u[0] : await addImg(await dataURL(new Blob([await FD.read('flow', n.name)], { type: /png$/i.test(n.name) ? 'image/png' : /webp$/i.test(n.name) ? 'image/webp' : 'image/jpeg' })), n.name); await setNight(id); fdFrom()[id] = { g: null, f: n.name, m: n.time }; } catch { toast('Không đọc được ảnh ' + n.name); } finally { busy(); }
}
async function fdDays(fresh) { // fresh: bỏ phim đang mở, dựng phim mới chỉ từ ảnh trong thư mục
  const todo = fresh ? fdAll() : fdTodo(); if (!todo.length) return; $('fd').hidden = true; pause(); endMark(); await busy('Đang đưa ảnh vào phim'); let add = 0, swap = 0; const mv = ['in', 'left', 'out', 'right'];
  try {
    const got = []; for (const x of todo) try { const u = fresh && fdUsed(x.f); got.push(u ? { ...x, id: u[0] } : { ...x, id: await addImg(await dataURL(new Blob([await FD.read('flow', x.f.name)], { type: /png$/i.test(x.f.name) ? 'image/png' : /webp$/i.test(x.f.name) ? 'image/webp' : 'image/jpeg' })), x.f.name) }); } catch { toast('Không đọc được ảnh ' + x.f.name); } if (!got.length) return;
    if (fresh) { const o = P; HOST?.archOther?.(); leaveFree(); undo.push(JSON.stringify(o)); lastKey = ''; { const live = Object.fromEntries(got.filter(x => o.alive?.[x.id]).map(x => [x.id, o.alive[x.id]])); P = { ...o, height: Math.min(1080, o.height), name: 'Dự án của tôi', clips: [], first: null, last: null, mats: {}, logo: null, model: { file: '', unit: 1, zUp: false }, alive: live, tu: {}, real: o.real && { ...o.real, note: '' } }; sel = 0; T = 0; } hasModel = false; E?.setModel([]); }
    if (sample) { sample = false; hasModel = false; E?.setModel([]); P.clips = []; P.name = 'Dự án của tôi'; undo.length = 0; } await wake(got.map(x => ({ type: 'image', img: x.id, live: true })));
    edit(() => {
      let ht = ''; try { ht = HOST ? ['t1', 't2'].map(k => HOST.document.getElementById(k)?.value.trim()).filter(Boolean).join(' ') : ''; } catch { } if (P.name === 'Dự án của tôi' && ht) P.name = ht; else if (P.name === 'Dự án của tôi') { const d = fdL.flow.path.split(/[\\/]/).filter(Boolean); if (d.length > 2) P.name = d.at(-2); } const n0 = P.clips.length, tu = fdFrom();
      for (const { a, f, id } of got) { // góc đã có trong phim thì thay ảnh, giữ nguyên cảnh và các vùng đã khoanh
        const old = a.goc && Object.keys(tu).find(k => tu[k].g === a.goc.name && P.clips.some(c => c.img === k)); tu[id] = { g: a.goc?.name || null, f: f.name, m: f.time };
        if (old) { for (const c of P.clips) if (c.img === old) c.img = id; for (const k of ['first', 'last']) if (P[k] === old) P[k] = id; if (P.alive?.[old]) P.alive[id] = P.alive[old]; swap++; } else { P.clips.push({ type: 'image', img: id, move: mv[P.clips.length % 4], amount: 1, fit: 'cover', dur: 5, fade: 1.2, trans: 'auto', title: n0 || add ? '' : P.name, sub: '', style: 'lower', live: true }); add++; }
      } if (add) sel = n0; tab = 'scene';
    }); if (fresh) undo.pop(); if (add && add === P.clips.length) { await autoFilm(); return; } seek(startOf(sel) + 1); toast([add && `Đã thêm ${add} cảnh.`, swap && `Đã thay ảnh mới cho ${swap} góc.`, add && 'Mây đã động. Bấm Dựng phim để cây và xe cũng động.'].filter(Boolean).join(' '));
  } finally { busy(); }
}
if (FD) {
  $('bFd').hidden = $('wFd').hidden = false; const go = f => f.catch(e => toast('Không đọc được thư mục. ' + why(e))); $('bFd').onclick = $('wFd').onclick = () => { if (exporting) return; pause(); $('fd').hidden = false; $('fdX').focus(); go(fdRead()); }; const shut = () => { fdRun++; $('fd').hidden = true; }; $('fdX').onclick = shut; $('fd').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') shut(); });
  $('fdB').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pick) go(FD.pick(b.dataset.pick).then(fdRead)); if (b.dataset.open) go(FD.open(b.dataset.open)); if (b.id === 'fdMake') go(FD.make(P.name).then(fdRead)); if (b.id === 'fdP') { shut(); rlOpen(); } if (b.id === 'fdR') go(fdRead()); if (b.id === 'fdGo') go(fdBuild()); if (b.id === 'fdNew') go(fdBuild(true)); }; $('fdB').onchange = e => { const n = e.target.dataset.gan; if (n != null) { const v = e.target.value, all = fdHand(), k = fdL.flow.path, o = { ...all[k] }; if (v === '?') delete o[n]; else o[n] = v === '-' ? '' : v.slice(1); try { localStorage.setItem('dv-ghep', JSON.stringify({ ...all, [k]: o })); } catch { } if (v[0] === 'g') fdPick.set(v.slice(1), n); const y = $('fdB').scrollTop; go(fdRead(fdL).then(() => { $('fdB').scrollTop = y; })); return; } if (e.target.dataset.a) { fdPick.set(fdName(fdP[e.target.dataset.a]), e.target.value); fdDraw(); } };
  addEventListener('focus', () => { if (!$('fd').hidden && fdL) FD.list().then(l => { if (JSON.stringify(l) !== JSON.stringify(fdL)) go(fdRead(l)); }).catch(() => { }); }); // vừa chép ảnh xong quay lại app thì tự thấy ảnh mới
}

/* ---------- câu lệnh làm ảnh thật: thêm cây, xe, người vào ảnh render còn trống ---------- */
const rlO = () => { let d = {}; try { d = JSON.parse(localStorage.getItem('dv-that') || '{}'); } catch { } return { ...REAL, ...d, ...(P.real || {}) }; };
function rlForm(o) {
  const S = (k, n, l) => `<label>${n}<select data-rl="${k}">${opt(l, o[k])}</select></label>`;
  return `<div class="rl3">${S('kind', 'Loại công trình', KINDS)}${S('trees', 'Cây xanh', LEVELS)}${S('cars', 'Xe', LEVELS)}${S('people', 'Người', LEVELS)}</div>` + S('ref', 'Ảnh gửi lên Flow', { 0: 'Góc đầu tiên: chỉ gửi ảnh render', 1: 'Các góc sau: thêm ảnh thật đã làm xong' }) + `<label>Màu và chữ trên biển hiệu (không bắt buộc)<input type="text" data-rl="note" value="${esc(o.note)}" placeholder="Ví dụ: chữ ABC xanh dương, tường xám nhạt"></label>`;
}
function rlSet(e) { // đổi lựa chọn thì soạn lại câu lệnh
  const k = e.target.dataset.rl; if (!k) return null; const o = { ...rlO(), [k]: /kind|note/.test(k) ? e.target.value : +e.target.value }; P.real = o; try { localStorage.setItem('dv-that', JSON.stringify({ ...o, note: '', ref: 0 })); } catch { } rlTxt.clear(); return flStep === 'cars' && $('rl').hidden ? carPrompt(o) : realPrompt(o);
}
$('panel').addEventListener('input', e => { if (e.target.id === 'rl_text' && flStep === 'real') rlTxt.set(P.clips[sel].uid, e.target.value); const s = rlSet(e); if (s != null) $('rl_text').value = s; });
$('panel').addEventListener('change', e => { if (e.target.id === 'fl_step') { flStep = e.target.value; panel(); } if (e.target.dataset.rl === 'ref') panel(); });
function rlOpen() {
  pause(); const o = rlO();
  $('rlB').innerHTML = `<p>Mỗi ảnh gốc được Google Flow làm thành ảnh thật. Câu lệnh giữ nguyên công trình và thêm những phần ảnh render còn thiếu.</p>` + rlForm(o)
    + `<label>Câu lệnh<textarea id="rlP" rows="10">${esc(realPrompt(o))}</textarea></label><div class="row"><button class="go" id="rlF">${ic('out')}Chép và mở Flow</button><button id="rlC">${ic('copy')}Chép câu lệnh</button></div><button id="rlN">${ic('moon')}Làm ảnh ban đêm để kết phim</button>`
    + `<p>Trong Flow, chọn tạo <b>hình ảnh</b>, thêm ảnh rồi dán câu lệnh. Làm xong góc đầu tiên thì chọn “Các góc sau” để cây, xe và màu ở mọi góc giống nhau. Tải ảnh thật về thư mục Ảnh Flow.</p>`;
  $('rl').hidden = false; $('rlX').focus();
}
const rlShut = () => { $('rl').hidden = true; $('bFd').click(); };
$('rlX').innerHTML = $('fdX').innerHTML || ic('close'); $('rlX').setAttribute('aria-label', 'Đóng'); $('rlX').onclick = rlShut; $('rl').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') rlShut(); });
$('rlB').addEventListener('click', e => { if (!e.target.closest('#rlN')) return; $('rl').hidden = true; if (!lastDay()) toast('Hãy đưa ảnh ban ngày vào phim trước.'); tab = 'out'; panel(); $('ngFlow').closest('details').open = true; $('ngFlow').scrollIntoView({ block: 'center' }); });
$('rlB').oninput = e => { const s = rlSet(e); if (s != null) $('rlP').value = s; };
$('rlB').onclick = async e => {
  const b = e.target.closest('button'); if (!b) return; let ok = true; try { await navigator.clipboard.writeText($('rlP').value); } catch { $('rlP').select(); ok = document.execCommand('copy'); } let m = ok ? 'Đã sao chép câu lệnh.' : 'Chưa sao chép được, hãy chọn chữ trong ô rồi bấm Ctrl+C.';
  if (b.id === 'rlF') { if (!await openFlow() && !/Electron/.test(navigator.userAgent)) m += ' Trình duyệt chặn mở tab mới, hãy tự mở labs.google/flow.'; } toast(m);
};

/* ---------- lưu / mở ---------- */
const fname = () => P.name.trim().replace(/[\\/:*?"<>|]+/g, '-') || 'video';
async function download(blob, name) {
  if (HOST) return await HOST.saveFile(blob, name, /\.mp4$/i.test(name) ? 'video' : /\.json$/i.test(name) ? 'json' : 'any');
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
const projBlob = () => { const use = new Set([P.logo, P.music, ...P.clips.flatMap(c => [c.img, c.still, ...(takes.get(c.uid) || [])])]), assets = {}; for (const [k, a] of A) if (use.has(k)) assets[k] = { src: a.src, name: a.name, music: !!a.buf, video: !!a.video }; return new Blob([JSON.stringify({ app: 'dung-video', v: 1, sample, P, assets, takes: [...takes], jobs: [...jobs].filter(([, j]) => j.id).map(([u, j]) => [u, { id: j.id, ep: j.ep }]) })], { type: 'application/json' }); };
$('bSave').onclick = async () => { if (HOST?.archSaveAll) { if (!P.clips.length) return toast('Chưa có cảnh nào để lưu.'); const r = await HOST.archSaveAll(); return toast(r === 1 ? 'Đã lưu phim kiến trúc cùng với dự án.' : r || 'Chưa lưu.'); } const st0 = state(), to = await download(projBlob(), fname() + '.json'); if (HOST) { if (!to) return toast('Chưa lưu dự án.'); HOST.setArchProject(to); } toast('Đã lưu dự án. File này không chứa mô hình 3D, hãy giữ file mô hình gốc để nhập lại khi mở.'); clean = st0; };
// Tab trong app thi công: app thi công lấy thẳng phim đang mở, xem trước từng khung hình và tự xuất khi cần
if (HOST) {
  window.dvOpen = b => openProject(b); window.dvDirty = () => dirtyP(); window.dvBlob = () => projBlob(); window.dvSaved = () => saved();
  window.dvInfo = () => { const miss = P.clips.findIndex(c => c.type !== 'model' && !A.get(c.img)), [w, h] = dims(); return { n: P.clips.length, name: fname(), title: P.name, dur: Math.max(1, Math.round(total() * P.fps)) / P.fps, w, h, sig: JSON.stringify({ ...P, real: undefined }), busy: exporting, sample, scenes: P.clips.map((c, i) => ({ t: Math.round(startOf(i) * 100) / 100, d: c.dur, title: c.title || '', sub: c.sub || '', need: c.need || '' })), bad: !P.clips.length ? 'chưa có cảnh nào' : !hasModel && P.clips.some(c => c.type === 'model') ? `cần nhập lại file mô hình ${P.model.file}` : miss >= 0 ? `cảnh ${miss + 1} chưa có ảnh` : '' }; };
  window.dvStill = i => { const c = P.clips[i]; return c && c.type !== 'model' ? aiFrame(c) : null; };
  window.dvFrame = (g, w, h, t, run) => { const p0 = playing; playing = !!run; try { const q = g ? at(t) : null; syncVideo(q); if (g) { if (hasModel) E.resize(w, h); frame(g, w, h, t, modelFast); } } finally { playing = p0; } touch(); };
  window.dvNew = () => { if (exporting) return; pause(); leaveFree(); endMark(); forget(); takes.clear(); jobs.clear(); sample = false; hasModel = false; E?.setModel([]); P = JSON.parse(blankP); sel = 0; T = 0; undo.length = 0; thumbs.clear(); apply(); panel(); timeline(); saved(); }; // phim trống cho dự án khác
  window.dvName = v => { const o = P.name; edit(() => { for (const x of P.clips) if (x.title && x.title.trim() === o.trim()) x.title = v; P.name = v; }); $('name').value = v; panel(); };
  window.dvExport = say => exportVideo(say); window.dvCancel = () => { cancel = true; };
  const b = $('bExport').cloneNode(false); b.id = 'bToSeq'; b.innerHTML = ic('film') + 'Đưa vào video trình tự'; b.title = 'Chèn phim đang mở vào video trình tự, không cần xuất rồi chọn lại file'; $('bExport').classList.remove('go'); $('bExport').after(b); b.onclick = () => HOST.archLive?.();
}
async function openProject(f) {
  await busy('Đang mở dự án'); try { const d = JSON.parse(await f.text()); if (d.app !== 'dung-video') throw new Error('Đây không phải file dự án của app.');
    for (const [k, a] of Object.entries(d.assets)) await (a.music ? addMusic : a.video ? addVideo : addImg)(a.src, a.name, k); pause(); leaveFree(); endMark(); forget(); P = d.P; P.vstyle = OLD[P.vstyle] || P.vstyle; for (const c of P.clips) c.intro = OLD[c.intro] || c.intro; if (P.height > 1440) P.height = 1080; /* dự án 4K cũ về 1080p cho nhẹ, ai cần thì chọn 2K */ for (const m of Object.values(P.alive || {})) if (m.cars) m.cars = m.cars.filter(c => !c.auto); /* xe do bản 1.13 tự cho chạy hay sai, trả về đứng yên */ takes.clear(); jobs.clear(); for (const [u, t] of d.takes || []) takes.set(u, t.filter(id => A.has(id))); sel = 0; T = 0; undo.length = 0; thumbs.clear(); sample = d.sample;
    if (sample) await loadSample(); else { hasModel = false; E?.setModel([]); if (P.clips.some(c => c.type === 'model')) toast(`Bấm “Nhập mô hình” và chọn lại file ${P.model.file} để hiện các cảnh 3D.`); }
    forgetNight(); { const n = nightOf(), L = lastDay(); if (n && n.nv !== 2 && L) { const i = P.clips.indexOf(n), t = { title: n.title, sub: n.sub }; P.clips = putNight(P.clips, n.img); const m = nightOf(); if (m) Object.assign(m, t); void i; } } await wake(P.clips); if (nightOf()) pairOf(nightOf()); apply(); panel(); timeline(); saved();
    for (const [u, j] of d.jobs || []) if (P.clips.some(c => c.uid === u) && Object.values(K.MODELS).some(m => m.ep === j.ep)) { jobs.set(u, { ...j, text: 'Đang hỏi lại kết quả…' }); if (K.getKey()) aiWait(u); else { jobs.get(u).paused = true; jobs.get(u).text = 'Nhập khoá fal.ai để nhận clip đang chờ.'; } } panel();
  } catch (e) { toast('Không mở được dự án. ' + why(e)); } busy();
}

/* ---------- xuất ---------- */
const tick = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); // không bị trình duyệt hãm khi chuyển tab
const newCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { alpha: false })]; };
const modelFor = q => q <= 1 ? modelFast : (c, l) => modelFine(c, l, q);
$('bShot').onclick = async () => { if (!P.clips.length) return; if (needModel()) return; endMark(); const v = free && freeView(), fv = v && { p: new THREE.Vector3(...v.p), t: new THREE.Vector3(...v.t) }; pause(); await busy('Đang dựng ảnh'); exporting = true; try { const [w, h] = dims(), [cv, g] = newCv(w, h); if (hasModel) { E.shadowSize(4096, 2048); E.resize(w, h); } const t = T, D = total(), n = Math.max(48, P.quality); if (fv) { for (let i = 0; i < n; i++) E.sample(i, fv, fovOf(P.clips[sel]), null); g.drawImage(E.resolve(n), 0, 0); } else { exporting = 'shot'; playing = false; const ex = exporting; exporting = false; frame(g, w, h, Math.min(t, D), modelFor(n)); exporting = ex; } download(await new Promise(r => cv.toBlob(r, 'image/png')), fname() + '.png'); } catch (e) { toast('Không lưu được ảnh. ' + why(e)); } exporting = false; touch(); busy(); };
const needModel = () => { if (!hasModel && P.clips.some(c => c.type === 'model')) { toast(`Hãy nhập lại file mô hình ${P.model.file} trước khi xuất.`); return true; } };
function videoFeeds() { // mỗi clip một luồng giải mã tuần tự, gồm cả phần kéo dài khi hoà cảnh
  vframes.clear(); const its = new Map(); let s = 0;
  P.clips.forEach((c, i) => { if (c.type === 'video') { const a = s, n = Math.max(1, Math.round(total() * P.fps)), ks = []; for (let k = 0; k < n; k++) { const t = k / P.fps; if (uses(i, t)) ks.push(srcTime(c, t - a)); } const v = A.get(c.img); its.set(i, new CanvasSink(v.tr, { poolSize: 2 }).canvasesAtTimestamps(ks)); } s += c.dur; });
  return { async load(t) { for (const [i, it] of its) if (uses(i, t)) { const r = await it.next(); if (r.value) vframes.set(P.clips[i], r.value.canvas); } }, async close() { for (const it of its.values()) await it.return?.(); vframes.clear(); } };
}
const uses = (i, t) => { const q = at(t); return q.i === i || (q.i === i + 1 && q.l < Math.min(q.c.fade, q.c.dur)); };
let cancel = false; $('bC').onclick = () => { cancel = true; };
async function exportVideo(say) { // say: app thi công gọi, trả về file thay vì hỏi nơi lưu
  let made = null;
  if (!P.clips.length) return toast('Chưa có cảnh nào để xuất.'); if (needModel()) return; const miss = P.clips.findIndex(c => c.type !== 'model' && !A.get(c.img)); if (miss >= 0) { sel = miss; tab = 'scene'; seek(startOf(miss) + 1); panel(); mark(); return toast(`Cảnh ${miss + 1} chưa có ảnh. Hãy chọn ảnh hoặc xoá cảnh này rồi xuất lại.`); }
  if (!window.VideoEncoder) return toast('Trình duyệt này không xuất được video. Hãy mở app bằng Chrome hoặc Edge bản mới.');
  pause(); leaveFree(); endMark(); exporting = true; cancel = false; const [w, h] = dims(), D = total(), n = Math.max(1, Math.round(D * P.fps)), bitrate = Math.round(w * h * P.fps * 0.16 * (h * w > 4e6 ? 0.7 : 1)); await busy('Đang xuất video', 'Chuẩn bị…'); $('bC').hidden = false; let out, feeds;
  try {
    const codec = await getFirstEncodableVideoCodec(['avc', 'hevc', 'vp9', 'av1'], { width: w, height: h, bitrate }); if (!codec) throw new Error('Máy không mã hoá được độ phân giải này, hãy chọn thấp hơn.');
    const [cv, g] = newCv(w, h), target = new BufferTarget(); out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target }); const vsrc = new CanvasSource(cv, { codec, bitrate, keyFrameInterval: 2 }); out.addVideoTrack(vsrc, { frameRate: P.fps });
    const mus = P.music && A.get(P.music)?.buf; let asrc, ab, noAudio = false;
    if (mus) { const ca = await getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000, bitrate: 192000 }); if (ca) { const oc = new OfflineAudioContext(2, Math.ceil(D * 48000), 48000), s = oc.createBufferSource(), gn = oc.createGain(); s.buffer = mus; s.loop = true; gn.gain.setValueAtTime(P.volume, Math.max(0, D - 2.5)); gn.gain.linearRampToValueAtTime(0, D); s.connect(gn).connect(oc.destination); s.start(); ab = await oc.startRendering(); asrc = new AudioBufferSource({ codec: ca, bitrate: 192000 }); out.addAudioTrack(asrc); } else noAudio = true; }
    await out.start(); if (asrc) { await asrc.add(ab); asrc.close(); }
    if (hasModel) { E.shadowSize(4096, 2048); E.resize(w, h); } const t0 = performance.now(), md = modelFor(P.quality); feeds = videoFeeds();
    for (let i = 0; i < n; i++) {
      if (cancel) { await out.cancel(); throw 0; } await feeds.load(i / P.fps); frame(g, w, h, i / P.fps, md); await vsrc.add(i / P.fps, 1 / P.fps); $('bP').value = (i + 1) / n;
      if (i % 3 === 0) { const s = (performance.now() - t0) / 1000, r = s / (i + 1) * (n - i - 1); $('bS').textContent = `Khung hình ${i + 1} / ${n}` + (s > 2 ? `, còn khoảng ${r > 90 ? Math.ceil(r / 60) + ' phút' : Math.ceil(r) + ' giây'}` : ''); say?.($('bS').textContent, (i + 1) / n); } await tick();
    }
    await out.finalize(); const blob = new Blob([target.buffer], { type: 'video/mp4' }); window.__lastVideo = blob; if (say) { made = blob; throw 1; } const to = await download(blob, fname() + '.mp4');
    if (HOST) { if (to) { HOST.setArchVideo(to, n / P.fps, w, h); toast(`Đã lưu video và điền vào mục 2 của tab Video trình tự.`); } else toast('Chưa lưu video. Bấm Xuất MP4 để xuất lại.'); } else toast(`Đã xuất ${fname()}.mp4 (${blob.size < 1e6 ? Math.ceil(blob.size / 1e3) + " KB" : (blob.size / 1e6).toFixed(1) + " MB"}, ${w}×${h}).` + (noAudio ? ' Trình duyệt không mã hoá được âm thanh nên video không có nhạc.' : codec === 'avc' ? '' : ` Mã hoá ${codec.toUpperCase()}: máy này không hỗ trợ H.264.`));
  } catch (e) { if (e === 1) { } else { if (say) made = e === 0 ? 0 : String(why(e)); if (e !== 0) { console.error(e); try { await out?.cancel(); } catch { } } toast(e === 0 ? 'Đã huỷ xuất video.' : 'Xuất video bị lỗi. ' + why(e)); } }
  await feeds?.close().catch(() => { }); if (lite && hasModel) E.shadowSize(2048, 1024); exporting = false; busy(); touch(); return made;
}
$('bExport').onclick = () => exportVideo();

addEventListener('keydown', e => { if (exporting || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range') return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $('bUndo').click(); } if (e.code === 'Space') { e.preventDefault(); if (e.target.tagName === 'BUTTON') e.target.blur(); $('bPlay').click(); } if (e.key === 'Escape') endMark(); if (e.key === 'Delete') $('del').click(); if (e.key === 'ArrowLeft' && e.target.type !== 'range') seek(T - 1 / P.fps); if (e.key === 'ArrowRight' && e.target.type !== 'range') seek(T + 1 / P.fps); });
addEventListener('beforeunload', e => { if (dirtyP()) e.preventDefault(); }); addEventListener('resize', timeline);

async function loadSample() { await need3D(); const m = sampleModel(); E.setModel(m.parts, { scale: 1 }); hasModel = true; unitKey = '1|false'; }
async function start() {
  await Promise.all(['400', '700'].map(w => document.fonts.load(`${w} 40px BVP,BVPV`, 'Dựng ư')));
  sizeStage(); apply(); panel(); timeline(); requestAnimationFrame(loop);
}
$('wSample').onclick = async () => { await busy('Đang dựng nhà mẫu'); try { sample = true; await loadSample(); P.name = 'Nhà mẫu'; E.setLook(P.look); P.clips = auto(); P.clips[0].sub = 'Mô hình mẫu, hãy nhập mô hình của bạn để thay thế'; T = 5.6; sel = 0; apply(); panel(); timeline(); saved(); } catch (e) { sample = false; toast('Máy này không chạy được phần 3D. ' + why(e)); } busy(); };
for (const [w, b] of [['wImg', 'bImg'], ['wModel', 'bModel'], ['wOpen', 'bOpen']]) $(w).onclick = () => $(b).click();
window.__app = { dirty: () => dirtyP(), unsaved() { clean = ''; }, get P() { return P; }, get E() { return E; }, seek, scan, importImages, route, exportVideo }; start();
