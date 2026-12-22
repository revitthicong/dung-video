// Đường chuyển động camera: từ một góc nhìn gốc {p,t} suy ra vị trí tại u (0..1)
import * as THREE from 'three';
const V = a => new THREE.Vector3().fromArray(a);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const soft = u => { const c = clamp(u); return THREE.MathUtils.lerp(u, c * c * (3 - 2 * c), 0.55); };

export const MOVES = {
  orbit: 'Quay quanh công trình', push: 'Tiến lại gần', pull: 'Lùi ra xa',
  pan: 'Lia ngang', rise: 'Bay lên cao', path: 'Đi qua các góc nhìn', still: 'Đứng yên',
};

export function viewAt(clip, u) {
  const p = V(clip.view.p), t = V(clip.view.t), k = soft(u), amt = clip.amount ?? 1;
  const d = p.distanceTo(t);
  switch (clip.move) {
    case 'orbit': {
      const a = THREE.MathUtils.degToRad(45 * amt) * (k - 0.5);
      p.sub(t).applyAxisAngle(new THREE.Vector3(0, 1, 0), a).add(t); break;
    }
    case 'push': p.lerp(t, clamp(0.3 * amt * k, 0, 0.9)); break;
    case 'pull': p.lerp(t, clamp(0.3 * amt * (1 - k), 0, 0.9)); break;
    case 'pan': {
      const r = t.clone().sub(p).cross(new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(d * 0.3 * amt * (k - 0.5));
      p.add(r); t.add(r); break;
    }
    case 'rise': p.y -= Math.max(0, Math.min(d * 0.35 * amt, p.y - 1.6)) * (1 - k); break;
    case 'path': {
      const vs = clip.views?.length ? clip.views : [clip.view];
      if (vs.length < 2) return { p: V(vs[0].p), t: V(vs[0].t) };
      const c = a => new THREE.CatmullRomCurve3(a, false, 'centripetal').getPoint(clamp(k));
      // điểm nhìn trùng nhau sẽ làm hỏng đường cong nên lệch đi rất nhỏ
      const uniq = key => vs.map((v, i) => V(v[key]).addScalar(i * 1e-4));
      return { p: c(uniq('p')), t: c(uniq('t')) };
    }
  }
  return { p, t };
}

export function autoClips(box, ground, fov, aspect, name) {
  const s = box.getBoundingSphere(new THREE.Sphere()), R = s.radius;
  const v = THREE.MathUtils.degToRad(fov), h = 2 * Math.atan(Math.tan(v / 2) * aspect);
  const D = R / Math.sin(Math.min(v, h) / 2) * 0.72;
  const view = (az, el, f, ty = 0) => {
    const a = az * Math.PI / 180, e = el * Math.PI / 180, t = s.center.clone(); t.y += ty * R;
    const p = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(D * f).add(t);
    p.y = Math.max(p.y, ground + 1.6);
    return { p: p.toArray(), t: t.toArray() };
  };
  const m = (move, vw, dur, x = {}) => ({ type: 'model', move, view: vw, dur, amount: 1, fade: 0.8, effect: 'none', title: '', sub: '', style: 'lower', ...x });
  return [
    m('orbit', view(38, 16, 1), 7, { effect: 'build', title: name, style: 'lower' }),
    m('push', view(22, 3, 0.95), 5),
    m('pan', view(-38, 8, 0.85), 5),
    m('rise', view(-140, 28, 0.95), 5),
    m('pull', view(45, 34, 1.1), 6),
  ];
}
