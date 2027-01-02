// Molde: junta cientos de formas pintadas en una sola malla (una llamada de dibujo por lugar).
import * as T from '../vendor/three.module.min.js';
import { ruido3, azar, acota } from './ruido.js';
import { materialHoja } from './pintura.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), N3 = new T.Matrix3();
const cache = new Map();
export function C(hex) { if (Array.isArray(hex)) return hex; let c = cache.get(hex); if (!c) { const k = new T.Color(hex); cache.set(hex, c = [k.r, k.g, k.b]); } return c; }
/** Color con luz propia. */
export const luz = hex => { const c = C(hex); return [c[0] + 2, c[1], c[2]]; };
export const tono = (hex, k) => C(hex).map(v => acota(v * k, 0, 1.3));

/** Une vértices que coinciden para que las normales salgan suaves. */
export function soldar(g) {
  const p = g.attributes.position, mapa = new Map(), idx = [], pos = [];
  const ind = g.index ? g.index.array : null, n = ind ? ind.length : p.count;
  for (let i = 0; i < n; i++) {
    const k = ind ? ind[i] : i, x = p.getX(k), y = p.getY(k), z = p.getZ(k), h = `${Math.round(x * 1e3)},${Math.round(y * 1e3)},${Math.round(z * 1e3)}`;
    let j = mapa.get(h); if (j === undefined) { j = pos.length / 3; pos.push(x, y, z); mapa.set(h, j); } idx.push(j);
  }
  const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}

export class Molde {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.h = []; }
  /** Pincelada suelta de follaje (k=0) o mata de hierba (k=1). */
  hoja(x, y, z, nx, ny, nz, t, c, k = 0) { c = C(c); this.h.push(x, y, z, t, nx, ny, nz, k, c[0], c[1], c[2]); return this; }
  /** Copa frondosa: un núcleo oscuro que da sombra y muchas pinceladas alrededor. */
  copa(x, y, z, rx, ry, rz, color, n, t, r) {
    this.add(new T.IcosahedronGeometry(1, 2), tono(color, 0.62), x, y, z, 0, r() * 6, 0, rx * 0.84, ry * 0.84, rz * 0.84);
    for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * 6.283, q = Math.sqrt(1 - u * u), nx = q * Math.cos(a), nz = q * Math.sin(a), e = 0.82 + r() * 0.24; this.hoja(x + nx * rx * e, y + u * ry * e, z + nz * rz * e, nx, u * 0.9 + 0.1, nz, t * (0.7 + r() * 0.6), tono(color, 0.80 + r() * 0.42 + u * 0.10)); }
    return this;
  }
  add(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.set(sx, sy, sz)); N3.getNormalMatrix(M);
    const p = g.attributes.position, n = g.attributes.normal, b = this.p.length / 3, fn = typeof color === 'function', c0 = fn ? null : C(color);
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i);
      V.set(lx, ly, lz).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      const wx = V.x, wy = V.y, wz = V.z;
      V.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
      const c = fn ? C(color(lx, ly, lz, V, wx, wy, wz)) : c0; this.c.push(c[0], c[1], c[2]);
    }
    if (g.index) for (const k of g.index.array) this.i.push(b + k); else for (let k = 0; k < p.count; k++) this.i.push(b + k);
    return this;
  }
  caja(x, y, z, w, h, d, c, ry = 0, rx = 0, rz = 0) { return this.add(new T.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz); }
  cil(x, y, z, r1, r2, h, c, seg = 14, rx = 0, ry = 0, rz = 0) { return this.add(new T.CylinderGeometry(r1, r2, h, seg), c, x, y, z, rx, ry, rz); }
  bola(x, y, z, rx, c, ry = rx, rz = rx, s = 14, t = 10) { return this.add(new T.SphereGeometry(1, s, t), c, x, y, z, 0, 0, 0, rx, ry, rz); }
  toro(x, y, z, r, g, c, rx = 0, ry = 0, rz = 0, s = 8, t = 28, arco = Math.PI * 2) { return this.add(new T.TorusGeometry(r, g, s, t, arco), c, x, y, z, rx, ry, rz); }
  /** Barra entre dos puntos. */
  barra(a, b, g, c, seg = 5) {
    const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), geo = new T.CylinderGeometry(g, g, l, seg);
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()));
    return this.add(geo, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  perfil(x, y, z, puntos, c, seg = 20, rx = 0, ry = 0, rz = 0) { return this.add(new T.LatheGeometry(puntos.map(([r, h]) => new T.Vector2(r, h)), seg), c, x, y, z, rx, ry, rz); }
  /** Roca deformada; `plana` achata la parte de arriba (isla flotante). */
  roca(x, y, z, rx, ry, rz, color, sem = 1, { plana = false, aspereza = 0.35, s = 26, t = 18 } = {}) {
    s = Math.round(s * 1.7); t = Math.round(t * 1.7); const col0 = color; color = (...a) => { const c = C(typeof col0 === 'function' ? col0(...a) : col0); return c[0] >= 1.9 ? c : [c[0], c[1], c[2] + 2]; };
    let g = soldar(new T.SphereGeometry(1, s, t)); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i); const k = 1 + (ruido3(V.x * 2.1 + sem, V.y * 2.1, V.z * 2.1, sem) - 0.5) * aspereza * 2 + (ruido3(V.x * 5 + sem, V.y * 5, V.z * 5, sem + 3) - 0.5) * aspereza * 0.9 + (ruido3(V.x * 12 + sem, V.y * 15, V.z * 12, sem + 7) - 0.5) * aspereza * 0.42;
      let yy = V.y, h = 1;
      if (plana) { if (yy > 0) yy = Math.min(yy, 0.24) * 0.6; else h = 1 - Math.pow(-yy, 1.6) * 0.62; }
      p.setXYZ(i, V.x * k * h, yy * (plana && yy > 0 ? 1 + (k - 1) * 1.2 : k), V.z * k * h);
    }
    g.computeVertexNormals(); return this.add(g, color, x, y, z, 0, 0, 0, rx, ry, rz);
  }
  /** Globo aerostático a gajos, con red y cordaje hasta (x, suelo, z). */
  globo(x, y, z, r, c1, c2, suelo = null, gajos = 8, rc = r * 0.5) {
    const g = new T.SphereGeometry(1, 64, 32), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i), k = yy < 0 ? 1 - Math.pow(-yy, 2.2) * 0.42 : 1; p.setXYZ(i, p.getX(i) * k, yy * (yy < 0 ? 1.22 : 1), p.getZ(i) * k); }
    g.computeVertexNormals();
    const A = C(c1), B = C(c2); this.add(g, (a, b, c) => (Math.abs(b) < 0.10 ? tono(c2, 0.82) : Math.floor((Math.atan2(a, c) / Math.PI + 1) * gajos + 0.375) % 2 ? A : B), x, y, z, 0, 0, 0, r);
    this.cil(x, y - r * 1.16, z, r * 0.24, r * 0.2, r * 0.12, '#5a4436', 10);
    if (suelo !== null) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; this.barra([x + Math.cos(a) * r * 0.8, y - r * 0.55, z + Math.sin(a) * r * 0.8], [x + Math.cos(a) * rc, suelo, z + Math.sin(a) * rc], Math.max(0.18, r * 0.008), '#6b5444', 4); }
    return this;
  }
  casa(x, y, z, w, d, h, ry, pared = '#fff3dc', techo = '#d9694a', sem = 1) {
    const r = azar(sem), co = Math.cos(ry), si = Math.sin(ry), L = (lx, lz) => [x + lx * co + lz * si, z - lx * si + lz * co];
    const K = (lx, ly, lz, a, b, c, col, rz = 0) => { const [p, q] = L(lx, lz); return this.caja(p, y + ly, q, a, b, c, col, ry, 0, rz); };
    this.caja(x, y + h / 2, z, w, h, d, pared, ry).caja(x, y + 0.5, z, w + 0.5, 1.6, d + 0.5, tono(pared, 0.72), ry).caja(x, y + h - 0.15, z, w + 0.7, 0.5, d + 0.7, tono(pared, 0.86), ry);
    const n = 6, al = h * 0.46, g = new T.CylinderGeometry(0.62, 0.7071, 1, 4, 1); g.rotateY(Math.PI / 4); { const p = g.toNonIndexed(); p.computeVertexNormals(); // hiladas de teja
      for (let k = 0; k < n; k++) { const e = 1 - k / n, v = 0.86 + r() * 0.26; this.add(p, k % 2 ? tono(techo, v) : tono(techo, v * 1.06), x, y + h + al * (k + 0.5) / n, z, 0, ry, 0, w * 1.18 * e, al / n * 1.25, d * 1.18 * e); } }
    { const [a, b] = L(w * 0.24, d * 0.1); this.caja(a, y + h + al * 0.62, b, w * 0.11, al * 0.9, w * 0.11, tono(pared, 0.9), ry).caja(a, y + h + al * 1.08, b, w * 0.15, al * 0.12, w * 0.15, tono(techo, 0.8), ry); }
    for (const s of [-1, 1]) for (let k = -1; k <= 1; k += 2) { const lx = k * w * 0.27, z0 = s * (d / 2), a = w * 0.13, b = h * 0.27, ly = h * 0.6, pos = C('#2f7f78');
      K(lx, ly, z0 + s * 0.05, a + 0.5, b + 0.5, 0.3, '#fff9e8'); K(lx, ly, z0 + s * 0.16, a, b, 0.25, r() < 0.55 ? luz('#ffcf74') : '#3d6f86'); K(lx, ly, z0 + s * 0.24, 0.16, b, 0.2, '#fff9e8'); K(lx, ly - b * 0.62, z0 + s * 0.4, a + 0.9, 0.3, 0.8, tono(pared, 0.8));
      for (const q of [-1, 1]) K(lx + q * (a * 0.5 + a * 0.32), ly, z0 + s * 0.22, a * 0.44, b + 0.4, 0.22, tono(pos, 0.9 + r() * 0.3)); if (r() < 0.6) { const [p, q] = L(lx, z0 + s * 0.8); for (let j = 0; j < 6; j++) this.hoja(p + (r() - 0.5) * a, y + ly - b * 0.45 + r() * 0.4, q + (r() - 0.5) * 0.6, 0, 1, 0, 0.9, j % 2 ? '#e8556a' : '#6f9a4c'); } }
    K(0, h * 0.24, d / 2 + 0.1, w * 0.19, h * 0.52, 0.3, tono(pared, 0.72)); K(0, h * 0.23, d / 2 + 0.2, w * 0.14, h * 0.46, 0.3, '#2f6f78'); K(0, h * 0.55, d / 2 + 0.7, w * 0.24, 0.3, 1.6, tono(techo, 0.9), 0); K(0, 0.2, d / 2 + 0.9, w * 0.24, 0.8, 1.6, '#d8c3a0');
    return this;
  }
  cipres(x, y, z, h, sem = 0) {
    const v = 0.85 + (sem % 7) * 0.05, r = azar(Math.floor(sem * 991 + x * 7 + z * 13)), c = tono('#3f6b4c', v);
    this.cil(x, y + h * 0.06, z, h * 0.022, h * 0.04, h * 0.16, '#6b4a38', 8);
    this.add(new T.SphereGeometry(1, 12, 10), tono(c, 0.6), x, y + h * 0.53, z, 0, sem, 0, h * 0.085, h * 0.44, h * 0.085);
    for (let i = 0; i < 64; i++) { const t = r(), a = r() * 6.283, w = h * 0.115 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72) * 0.96 + 0.06), 0.7); this.hoja(x + Math.cos(a) * w, y + h * (0.10 + t * 0.9), z + Math.sin(a) * w, Math.cos(a), 0.25, Math.sin(a), h * (0.085 + r() * 0.05) * (1.15 - t * 0.5), tono(c, 0.85 + r() * 0.5)); }
    return this;
  }
  pino(x, y, z, h, sem = 0) {
    const r = azar(Math.floor(sem * 977 + x * 11 + z * 5)), v = 0.9 + (sem % 5) * 0.06, dx = Math.sin(sem) * h * 0.14, dz = Math.cos(sem * 1.7) * h * 0.08, c = tono('#5f8a4c', v), m = [x + dx * 0.25, y + h * 0.36, z + dz * 0.6], a = [x + dx, y + h * 0.64, z + dz];
    this.barra([x, y - 1, z], m, h * 0.034, '#8a5a44', 8).barra(m, a, h * 0.027, '#94634a', 8);
    for (let k = 0; k < 4; k++) { const q = k / 4 * 6.283 + sem, w = h * (0.2 + r() * 0.1), b = [a[0] + Math.cos(q) * w, a[1] + h * (0.10 + r() * 0.07), a[2] + Math.sin(q) * w]; this.barra(a, b, h * 0.014, '#8a5a44', 5); this.copa(b[0], b[1] + h * 0.05, b[2], h * 0.19, h * 0.085, h * 0.19, c, 15, h * 0.15, r); }
    return this.copa(a[0], a[1] + h * 0.19, a[2], h * 0.26, h * 0.10, h * 0.26, c, 24, h * 0.16, r);
  }
  /** Pista de aterrizaje pintada. */
  pista(x, y, z, r, c = '#f7ead0', aro = '#e0523a') {
    this.plaza = { x, y, z, r };
    this.cil(x, y - 1, z, r, r * 1.04, 2, '#b98e68', 24).cil(x, y + 0.05, z, r * 0.94, r * 0.94, 0.2, c, 24).cil(x, y + 0.12, z, r * 0.72, r * 0.72, 0.2, aro, 24).cil(x, y + 0.19, z, r * 0.56, r * 0.56, 0.2, c, 24);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; this.bola(x + Math.cos(a) * r * 0.97, y + 0.5, z + Math.sin(a) * r * 0.97, 0.55, luz('#ffd27a'), 0.55, 0.55, 6, 5); }
    return this;
  }
  banderin(x, y, z, h, c) { this.cil(x, y + h / 2, z, 0.16, 0.2, h, '#6b4a38', 5); return this.caja(x + 1.7, y + h - 1, z, 3.2, 1.7, 0.12, c, 0.15); }
  malla(mat, sombra = true) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); g.computeBoundingSphere(); g.boundingSphere.radius += 160;
    const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = sombra; if (this.h.length) m.add(mallaHojas(this.h, g.boundingSphere.radius ? g.boundingSphere : null)); return m;
  }
}

let matHoja = null; const CARA = [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0];
export function mallaHojas(h, esfera) {
  const b = new T.InstancedInterleavedBuffer(new Float32Array(h), 11), g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(CARA, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('aP', new T.InterleavedBufferAttribute(b, 4, 0)); g.setAttribute('aN', new T.InterleavedBufferAttribute(b, 4, 4)); g.setAttribute('aC', new T.InterleavedBufferAttribute(b, 3, 8)); g.instanceCount = h.length / 11;
  if (esfera) g.boundingSphere = esfera.clone(); else { const c = new T.Box3(), v = new T.Vector3(); for (let i = 0; i < h.length; i += 11) c.expandByPoint(v.set(h[i], h[i + 1], h[i + 2])); g.boundingSphere = c.getBoundingSphere(new T.Sphere()); g.boundingSphere.radius += 160; }
  return new T.Mesh(g, matHoja || (matHoja = materialHoja()));
}
