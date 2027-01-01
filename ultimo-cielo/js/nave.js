// La nave, pieza a pieza: lo que montas en el taller es lo que se ve volar.
import { T, gouache, materialLuz } from './pintura.js';
import { Molde, luz, tono } from './molde.js';
import { PINTURAS } from './piezas.js';
import { azar } from './ruido.js';

const CREMA = '#fff0d2', METAL = '#8d9aa8', OSC = '#33414f', LATON = '#d9a441', CUERO = '#8a5236';
let mat = null, matC = null;
/** Ala con perfil, costillas y remate. lado: -1 izquierda, 1 derecha. */
function ala(m, lado, { x0 = 1.1, x1, z0, z1, c0, c1, y0 = 0, y1 = 0, g = 0.34, A, B, n = 10, curva = 0 }) {
  const g0 = new T.BufferGeometry(), v = [], idx = [], K = 8, perfil = [[0, 0], [0.08, 0.62], [0.3, 1], [0.62, 0.66], [1, 0.06], [0.62, -0.25], [0.3, -0.38], [0.08, -0.32]];
  for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, c = (c0 + (c1 - c0) * t) * (t > 0.88 ? 1 - ((t - 0.88) / 0.12) ** 2 * 0.55 : 1), z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t + curva * t * t; for (const [u, h] of perfil) v.push(lado * x, y + h * g * (1 - t * 0.55), z + u * c); }
  for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K, q = [a, b, a + K, b, b + K, a + K]; idx.push(...(lado > 0 ? q : q.slice().reverse())); }
  for (let k = 1; k < K - 1; k++) { const b = n * K; idx.push(...(lado > 0 ? [b, b + k, b + k + 1] : [b, b + k + 1, b + k])); }
  g0.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g0.setIndex(idx); g0.computeVertexNormals();
  m.add(g0, (x, y, z) => { const t = (Math.abs(x) - x0) / (x1 - x0); return t > 0.90 || (t > 0.62 && t < 0.70) ? A : Math.abs(t * n - Math.round(t * n)) < 0.07 ? tono(B, 0.88) : B; });
}
/** Construye el grupo visible. Devuelve {g, pon(estado)} con animaciones de hélice, llama y alabeo. */
export function crearModelo(build, pintura = 'bermellon', propia = null) {
  mat = mat || gouache({ trazo: 5 }); matC = matC || gouache({ hielo: 1, trazo: 3 });
  const P = propia || PINTURAS[pintura] || PINTURAS.bermellon, A = P.a, B = P.b, C = P.c, g = new T.Group(), m = new Molde(), v = new Molde(), anim = [], X = Math.PI / 2;
  const rib = (p, b) => b > 2.9 && b < 3.35 ? A : b < -3.4 ? A : Math.abs(b - 0.2) < 0.10 || Math.abs(b + 2.1) < 0.08 ? tono(B, 0.8) : B;
  m.perfil(0, 0, 0.3, [[0.02, -5.2], [0.28, -5.0], [0.46, -4.2], [0.72, -2.8], [1.02, -1.0], [1.16, 0.8], [1.14, 2.2], [1.02, 3.3], [0.96, 3.7]], rib, 28, -X, 0, 0);
  for (const s of [-1, 1]) { m.caja(s * 1.06, 0.05, -0.2, 0.10, 0.34, 4.8, C); for (let k = 0; k < 7; k++) m.bola(s * 1.12, 0.05, -2.2 + k * 0.66, 0.055, LATON, 0.055, 0.055, 6, 5); }
  // cola
  ala(m, 1, { x0: 0.3, x1: 2.3, z0: 3.9, z1: 4.5, c0: 1.3, c1: 0.7, g: 0.14, A, B, n: 6 }); ala(m, -1, { x0: 0.3, x1: 2.3, z0: 3.9, z1: 4.5, c0: 1.3, c1: 0.7, g: 0.14, A, B, n: 6 });
  m.caja(0, 1.05, 4.75, 0.14, 1.9, 1.1, A, 0, -0.18).caja(0, 1.15, 5.35, 0.12, 1.5, 0.45, B, 0, -0.18).bola(0, 2.05, 4.95, 0.16, luz('#ffcf74'));
  // patines
  for (const s of [-1, 1]) { m.barra([s * 0.6, -0.8, -1.2], [s * 1.15, -1.75, -1.5], 0.09, METAL, 8).barra([s * 0.6, -0.8, 1.4], [s * 1.15, -1.75, 1.5], 0.09, METAL, 8).barra([s * 1.15, -1.75, -2.5], [s * 1.15, -1.75, 2.1], 0.13, CUERO, 10).barra([s * 1.15, -1.75, -2.5], [s * 1.15, -1.45, -3.0], 0.13, CUERO, 10); }
  // — Cabina
  const cab = build.cabina; m.toro(0, 0.92, -0.35, 0.72, 0.13, CUERO, X, 0, 0, 10, 28).bola(0, 1.28, -0.2, 0.40, '#c98d5b').bola(0, 1.40, -0.16, 0.43, CUERO, 0.36, 0.43).caja(0, 1.30, -0.58, 0.62, 0.17, 0.12, luz('#9fe8ff')).caja(0, 0.95, 0.35, 1.0, 0.9, 0.16, CUERO, 0, 0.15);
  { const b = new T.Mesh(new T.BoxGeometry(0.26, 0.05, 1.5, 1, 1, 8).translate(0, 0, 0.75), (() => { const q = gouache({ doble: true, color: A }); q.vertexColors = true; return q; })()); const n = b.geometry.attributes.position.count; b.geometry.setAttribute('color', new T.Float32BufferAttribute(new Array(n * 3).fill(1), 3)); b.position.set(0.1, 1.12, 0.1); g.add(b); const p0 = b.geometry.attributes.position.array.slice(); anim.push((t, e) => { const p = b.geometry.attributes.position; for (let i = 0; i < n; i++) { const z = p0[i * 3 + 2]; p.setY(i, p0[i * 3 + 1] + Math.sin(t * 13 - z * 4.5) * 0.15 * z * (0.3 + e.aire)); p.setX(i, p0[i * 3] + Math.sin(t * 9 - z * 3) * 0.10 * z); } p.needsUpdate = true; }); } // bufanda
  if (cab === 'abierta') m.add(new T.CylinderGeometry(0.8, 0.9, 0.5, 20, 1, true, Math.PI * 0.72, Math.PI * 0.56), '#bfe6ea', 0, 1.2, -0.45, 0.3);
  else { v.add(new T.SphereGeometry(0.88, 24, 14, 0, 6.3, 0, 1.55), (a, b) => b > 0.80 ? '#ffffff' : '#bfe6ea', 0, 0.88, -0.25, 0, 0, 0, 1, 0.98, 1.5); for (const a of [-0.55, 0, 0.55]) m.toro(0, 0.88, -0.25 + a * 1.3, 0.90 * Math.sqrt(1 - a * a * 0.72), 0.05, cab === 'escudo' ? METAL : LATON, 0, 0, 0, 6, 24, Math.PI); if (cab === 'escudo') { for (let k = 0; k < 5; k++) m.add(new T.SphereGeometry(1.2, 20, 5, 0, 6.3, 0.25 + k * 0.24, 0.20), k % 2 ? '#e9e2d2' : '#cfc7b8', 0, 0, -2.9, -X); for (const s of [-1, 1]) m.caja(s * 1.18, 0.2, 1.2, 0.16, 1.1, 2.4, '#e9e2d2', 0, 0, s * 0.1); } }
  // — Alas
  const gira = []; const alas = { lona: { x1: 5.6, z0: -1.3, z1: -0.9, c0: 2.1, c1: 1.5, y1: 0.35 }, planeador: { x1: 9.2, z0: -1.1, z1: -0.5, c0: 1.9, c1: 0.8, y1: 0.5, curva: 0.7, g: 0.30, n: 16 }, delta: { x1: 4.5, z0: -2.7, z1: 2.1, c0: 5.0, c1: 0.9, y1: -0.15, g: 0.26, n: 9 } }[build.alas];
  for (const s of [-1, 1]) { const y0 = build.alas === 'lona' ? 0.55 : 0.2; ala(m, s, { ...alas, y0, y1: alas.y1 + y0, A, B });
    if (build.alas === 'lona') { ala(m, s, { x1: 4.7, z0: -1.2, z1: -0.9, c0: 1.7, c1: 1.2, y0: -0.55, y1: -0.35, A, B }); for (const x of [2.6, 4.3]) for (const z of [-0.9, 0.35]) m.barra([s * x, -0.45, z], [s * x, 0.78, z], 0.06, CUERO, 6); m.barra([s * 1.2, 0.5, -0.3], [s * 2.6, -0.42, -0.3], 0.02, OSC).barra([s * 2.6, 0.7, -0.3], [s * 4.3, -0.38, -0.3], 0.02, OSC); }
    if (build.alas === 'planeador') m.bola(s * 9.3, 1.45, -0.1, 0.14, luz(s > 0 ? '#7dffb0' : '#ff6a5a')).caja(s * 9.2, 1.75, 0.0, 0.10, 0.75, 0.6, A, 0, 0, s * -0.2); else m.bola(s * alas.x1, y0 + alas.y1, alas.z1 + 0.3, 0.14, luz(s > 0 ? '#7dffb0' : '#ff6a5a'));
    if (build.alas === 'delta') m.caja(s * 4.4, 0.55, 2.7, 0.10, 1.2, 0.9, A, 0, -0.2, s * -0.1); }
  // — Depósito
  const dep = build.deposito; if (dep === 'bidon') m.cil(0, -1.05, 0.5, 0.55, 0.55, 2.0, '#2f6f86', 20, X).toro(0, -1.05, -0.1, 0.57, 0.05, LATON).toro(0, -1.05, 1.1, 0.57, 0.05, LATON); else for (const s of [-1, 1]) { const r = dep === 'gemelos' ? 0.5 : 0.62, L = dep === 'gemelos' ? 2.6 : 3.4, c = dep === 'gemelos' ? '#2f6f86' : '#dff3fb', p = [s * (1.25 + r * 0.4), -0.55, 1.2]; m.cil(...p, r, r, L, (a, b) => Math.abs(b) > 0.36 && Math.abs(b) < 0.42 ? LATON : c, 20, X).bola(p[0], p[1], p[2] - L / 2, r, c).bola(p[0], p[1], p[2] + L / 2, r, c).barra([s * 0.7, 0, 1.2], p, 0.1, METAL); if (dep === 'criogenico') m.caja(p[0], p[1] + 0.05, 1.2, r * 2.08, 0.3, 0.4, '#6fc2ea'); }
  // — Motor
  const llamas = [], mo = build.motor, pon = (x, y, z, r, L, c) => { const geo = new T.ConeGeometry(r, L, 14, 1, true).translate(0, L / 2, 0).rotateX(X); const q = new T.Mesh(geo, materialLuz(c, { fuerza: 1.5, eje: 0.3, llama: 1 })); q.position.set(x, y, z); q.frustumCulled = false; g.add(q); llamas.push(q); };
  if (mo === 'helice') { m.cil(0, 0, -3.75, 0.98, 0.9, 0.7, (a, b, c) => Math.sin(Math.atan2(a, c) * 9) > 0 ? LATON : tono(LATON, 0.75), 27, X); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; m.cil(Math.cos(a) * 0.98, Math.sin(a) * 0.98, -3.5, 0.17, 0.2, 0.7, METAL, 9, 0, 0, a - X); } const h = new Molde(); h.bola(0, 0, 0, 0.36, A, 0.36, 0.52); for (let k = 0; k < 3; k++) h.caja(Math.cos(k * 2.094) * 1.1, Math.sin(k * 2.094) * 1.1, 0, 2.1, 0.30, 0.08, (x) => x > 0.36 ? '#ffcf4a' : CUERO, 0, 0.5, k * 2.094); const q = h.malla(mat); q.position.set(0, 0, -4.35); g.add(q); const disco = new T.Mesh(new T.CircleGeometry(2.2, 32), materialLuz('#fff2cf', { fuerza: 0.16, eje: 0 })); { const u = disco.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.atan2(u.getY(i) - 0.5, u.getX(i) - 0.5), 0.15); } disco.position.z = -4.4; g.add(disco); let a = 0; anim.push((t, e, dt) => { a += dt * (4 + e.gas * 34); q.rotation.z = a; disco.visible = e.gas > 0.2; }); }
  else { m.perfil(0, 0, -3.2, [[1.05, 0], [0.92, 0.7], [0.6, 1.5], [0.25, 2.1], [0.02, 2.3]], (a, b) => b > 1.35 ? A : b > 1.2 ? C : B, 26, -X);
    if (mo === 'turbina') for (const s of [-1, 1]) { const x = s * 1.75; m.perfil(x, 0.95, 2.6, [[0.50, -1.9], [0.68, -1.5], [0.76, 0], [0.72, 1.4], [0.60, 1.75], [0.48, 1.6], [0.46, 0.9]], (a, b) => b > 1.3 ? LATON : b < -1.4 ? OSC : B, 24, -X).barra([s * 0.8, 0.5, 2.4], [x, 0.95, 2.4], 0.18, C, 10); const h = new Molde(); for (let k = 0; k < 9; k++) h.caja(Math.cos(k * 0.698) * 0.28, Math.sin(k * 0.698) * 0.28, 0, 0.52, 0.12, 0.04, METAL, 0, 0.6, k * 0.698); h.bola(0, 0, 0, 0.14, LATON); const q = h.malla(mat); q.position.set(x, 0.95, 1.5); g.add(q); anim.push((t, e, dt) => q.rotation.z += dt * (5 + e.gas * 40)); pon(x, 0.95, 4.4, 0.42, 3.6, '#62c8ff'); }
    else { m.perfil(0, 0, 4.6, [[0.5, 1.6], [0.85, 1.2], [0.95, 0.4], [0.62, 0], [0.55, -0.15], [0.78, -0.55], [1.12, -1.25], [1.22, -1.5], [1.08, -1.45]], (a, b) => b < -0.2 ? (Math.sin(b * 22) > 0 ? OSC : '#4d5c6b') : b > 1 ? LATON : METAL, 26, -X); for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785; m.barra([Math.cos(a) * 0.9, Math.sin(a) * 0.9, 3.4], [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 5.0], 0.08, LATON, 8); } pon(0, 0, 6.0, 1.0, 9, '#ffb14e'); pon(0, 0, 6.0, 0.5, 5, '#fff1c9'); } }
  // — Útil
  const ut = build.util; if (ut === 'brujula') { m.cil(0, 1.5, 2.1, 0.08, 0.1, 1.3, METAL, 8); const h = new Molde(); h.add(new T.SphereGeometry(0.6, 18, 8, 0, 6.3, 0, 0.9), B, 0, 0, 0, X + 0.5).bola(0, 0.1, -0.45, 0.1, luz('#ff7a5a')); const q = h.malla(mat); q.position.set(0, 2.2, 2.1); g.add(q); anim.push(t => q.rotation.y = t * 1.6); }
  if (ut === 'iman') m.toro(0, -1.5, -2.2, 0.5, 0.17, A, 0, 0, Math.PI, 10, 20, Math.PI).caja(-0.5, -1.45, -2.2, 0.36, 0.25, 0.36, METAL).caja(0.5, -1.45, -2.2, 0.36, 0.25, 0.36, METAL).barra([0, -0.8, -2.2], [0, -1.1, -2.2], 0.1, METAL);
  if (ut === 'propulsores') for (const z of [-2.5, 3.0]) for (const s of [-1, 1]) m.caja(s * (z < 0 ? 0.95 : 0.85), 0.35, z, 0.4, 0.4, 0.5, METAL).cil(s * (z < 0 ? 1.28 : 1.15), 0.35, z, 0.1, 0.17, 0.3, OSC, 10, 0, 0, s * X);
  // — Acelerador
  let acel = null; if (build.lanzadera === 'acelerador') { const h = new Molde(); for (const s of [-1, 1]) h.cil(s * 0.75, -1.5, 1.6, 0.52, 0.52, 4.6, (a, b) => Math.floor(b * 5 + 9) % 2 ? A : CREMA, 18, X).add(new T.ConeGeometry(0.52, 1.1, 18), A, s * 0.75, -1.5, -1.25, -X).cil(s * 0.75, -1.5, 4.1, 0.6, 0.4, 0.6, OSC, 16, -X); acel = new T.Group(); acel.add(h.malla(mat)); for (const s of [-1, 1]) { const q = new T.Mesh(new T.ConeGeometry(0.6, 10, 14, 1, true).translate(0, 5, 0).rotateX(X), materialLuz('#ffd27a', { fuerza: 1.8, eje: 0.2, llama: 1 })); q.position.set(s * 0.75, -1.5, 4.4); q.frustumCulled = false; acel.add(q); } g.add(acel); }
  const turbo = new T.Mesh(new T.ConeGeometry(0.7, 7, 14, 1, true).translate(0, 3.5, 0).rotateX(X), materialLuz('#58f0d6', { fuerza: 1.6, eje: 0.3, llama: 1 })); turbo.position.set(0, 0.1, 4.7); turbo.frustumCulled = false; g.add(turbo);
  g.add(m.malla(mat)); if (v.p.length) g.add(v.malla(matC)); g.traverse(o => o.frustumCulled = false);
  return { g, pintura: P, acel, pon(t, dt, e) { for (const f of anim) f(t, e, dt); llamas.forEach(l => { const k = e.emp; l.visible = k > 0.02; l.scale.set(0.7 + k * 0.4, 0.7 + k * 0.4, (0.25 + k) * (0.9 + 0.2 * Math.sin(t * 47))); }); turbo.visible = e.turbo; turbo.scale.z = 0.9 + 0.25 * Math.sin(t * 39); if (acel) acel.visible = e.impulso > 0 || e.quieta; },
    libera() { g.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== mat && o.material !== matC) o.material.dispose(); }); g.removeFromParent(); } };
}

/** Estelas de las puntas de las alas, chispas y humo. */
export class Efectos {
  constructor(esc) {
    this.N = 420; this.i = 0; this.P = Array.from({ length: this.N }, () => ({ p: new T.Vector3(0, -1e5, 0), v: new T.Vector3(), vida: 0, dura: 1, t: 1, c: 0 }));
    const geo = new T.SphereGeometry(1, 8, 6); { const u = geo.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 0.1); }
    this.M = ['#fff3dc', '#ffb14e', '#58f0d6', '#c79bff'].map(c => { const I = new T.InstancedMesh(geo, materialLuz(c, { fuerza: 0.8, eje: 1 }), this.N); I.frustumCulled = false; esc.add(I); return I; });
    this.est = [0, 1].map(() => { const L = 46, g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(L * 6), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(L * 6).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); const uv = [], id = []; for (let k = 0; k < L; k++) { uv.push(k / L * 2, 0.04 + k / L, k / L * 2, 0.04 + k / L); if (k < L - 1) id.push(k * 2, k * 2 + 1, k * 2 + 2, k * 2 + 1, k * 2 + 3, k * 2 + 2); } g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); const m = new T.Mesh(g, materialLuz('#ffffff', { fuerza: 0.5, eje: 0 })); m.frustumCulled = false; esc.add(m); return { m, L, pts: [] }; });
    const c = new T.CylinderGeometry(0.16, 0.16, 1, 8).translate(0, 0.5, 0); this.cuerda = new T.Mesh(c, materialLuz('#ffe7b0', { fuerza: 1.3, eje: 0 })); { const u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 0.1); } this.cuerda.frustumCulled = false; this.cuerda.visible = false; esc.add(this.cuerda);
    this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.s = new T.Vector3(); this.Y = new T.Vector3(0, 1, 0);
  }
  chispa(p, v, { n = 1, abre = 4, dura = 0.9, t = 0.7, c = 0 } = {}) { for (let k = 0; k < n; k++) { const o = this.P[this.i = (this.i + 1) % this.N]; o.p.copy(p); o.v.copy(v).add(this.s.set((Math.random() - 0.5) * abre, (Math.random() - 0.5) * abre, (Math.random() - 0.5) * abre)); o.vida = o.dura = dura * (0.6 + Math.random() * 0.7); o.t = t * (0.6 + Math.random() * 0.8); o.c = c; } }
  ata(a, b) { const d = this.cuerda; if (!a) { d.visible = false; return; } d.visible = true; d.position.copy(a); this.s.copy(b).sub(a); const l = this.s.length(); d.quaternion.setFromUnitVectors(this.Y, this.s.normalize()); d.scale.set(1, l, 1); }
  limpia() { for (const e of this.est) e.pts.length = 0; for (const o of this.P) o.vida = 0; this.ata(null); }
  paso(dt, puntas, fuerza) {
    this.P.forEach((o, i) => { o.vida -= dt; const v = o.vida > 0; if (v) { o.p.addScaledVector(o.v, dt); o.v.multiplyScalar(1 - dt * 1.2); } const k = v ? o.t * Math.min(1, o.vida / o.dura * 1.6) : 0; for (let c = 0; c < 4; c++) { this.m.compose(o.p, this.q, this.s.setScalar(c === o.c ? k : 0)); this.M[c].setMatrixAt(i, this.m); } }); for (const I of this.M) I.instanceMatrix.needsUpdate = true;
    if (puntas) this.est.forEach((e, k) => { const u = e.pts[0]; if (!u || u.distanceTo(puntas[k]) > 1.4) { e.pts.unshift(puntas[k].clone()); if (e.pts.length > e.L) e.pts.pop(); } const a = e.m.geometry.attributes.position; for (let i = 0; i < e.L; i++) { const p = e.pts[Math.min(i, e.pts.length - 1)] || puntas[k], w = 0.16 * (1 - i / e.L); a.setXYZ(i * 2, p.x, p.y - w, p.z); a.setXYZ(i * 2 + 1, p.x, p.y + w, p.z); } a.needsUpdate = true; e.m.material.uniforms.uF.value = fuerza; e.m.visible = fuerza > 0.02; });
  }
}
/** Pintura generada: infinitas combinaciones para quien lo tiene todo. */
export function pinturaAzar(sem) { const r = azar(sem), c = new T.Color(), h = r(), f = (a, s, l) => '#' + c.setHSL(((a % 1) + 1) % 1, s, l).getHexString(); return { nombre: `Mezcla n.º ${sem % 1000}`, a: f(h, 0.55 + r() * 0.35, 0.36 + r() * 0.25), b: f(h + 0.08 + r() * 0.1, 0.5, 0.86 + r() * 0.1), c: f(h + 0.45 + r() * 0.2, 0.5, 0.25 + r() * 0.15) }; }
