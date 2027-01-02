// La nave, pieza a pieza: lo que montas en el taller es lo que se ve volar.
import { T, gouache, materialLuz } from './pintura.js';
import { Molde, luz, tono } from './molde.js';
import { PINTURAS } from './piezas.js';
import { azar } from './ruido.js';

const CREMA = '#fff0d2', METAL = '#8d9aa8', OSC = '#33414f', LATON = '#d9a441', ORO = '#ffc845', X90 = Math.PI / 2, CUERO = '#8a5236';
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
const ALAS = { lona: { x1: 5.6, z0: -1.3, z1: -0.9, c0: 2.1, c1: 1.5, y1: 0.35 }, planeador: { x1: 9.2, z0: -1.1, z1: -0.5, c0: 1.9, c1: 0.8, y1: 0.5, curva: 0.7, g: 0.30, n: 16 }, delta: { x1: 4.5, z0: -2.7, z1: 2.1, c0: 5.0, c1: 0.9, y1: -0.15, g: 0.26, n: 9 } };
// ── Lo que añade cada nivel de mejora: un detalle por nivel y un cambio de forma cada tres.
const PERFIL = [[0.02, -5.2], [0.28, -5.0], [0.46, -4.2], [0.72, -2.8], [1.02, -1.0], [1.16, 0.8], [1.14, 2.2], [1.02, 3.3], [0.96, 3.7]];
const radio = z => { const h = 0.3 - z; for (let i = 1; i < PERFIL.length; i++) if (h <= PERFIL[i][1]) { const [a, ha] = PERFIL[i - 1], [b, hb] = PERFIL[i]; return a + (b - a) * (h - ha) / (hb - ha); } return 0.96; };
export const escalon = n => Math.min(3, Math.floor((n || 0) / 3));
export const TURBOS = ['#58f0d6', '#7fb2ff', '#b98cff', '#ffd45a'], ESTELAS = ['#ffffff', '#ffe0a0', '#9ff5e4', '#d9b8ff'];
/** Punto de la nave donde se ve cada mejora, para llevar allí la cámara y las chispas. */
export const foco = (k, b) => ({ motor: b.motor === 'helice' ? [0.6, 0, -3.4] : b.motor === 'turbina' ? [1.75, 0.95, 2.6] : [0, 0, 5], alas: [3.4, 0.6, -0.3], deposito: b.deposito === 'bidon' ? [0.3, -0.8, 0.6] : [1.5, -0.5, 1.2], casco: [1.1, -0.2, -0.6], turbo: [0, 0.1, 4.5], timon: [0.4, 1.1, 4.6], rampa: [1.1, -1.7, -0.3], chasis: [0.7, 0.5, 1.6] })[k];
const DETALLE = {
  motor(m, n, e, b) {
    const q = Math.min(n, 6);
    if (b.motor === 'helice') { for (const s of [-1, 1]) { for (let i = 0; i < q; i++) { const z = -2.95 + i * 0.44, r = radio(z); m.barra([s * r * 0.86, -0.34, z], [s * (r + 0.34), -0.52, z + 0.42], 0.10, LATON, 10).toro(s * (r + 0.34), -0.52, z + 0.42, 0.10, 0.035, OSC, 0.4, s * 0.6, 0, 6, 12); } if (e > 0) m.barra([s * 1.34, -0.66, -2.7], [s * 1.42, -0.72, 1.3], 0.15, '#b8643a', 12).cil(s * 1.42, -0.72, 1.6, 0.16, 0.27, 0.6, LATON, 14, -X90); } if (e > 1) m.toro(0, 0, -3.05, 1.07, 0.09, LATON, 0, 0, 0, 10, 36).toro(0, 0, -3.2, 1.03, 0.05, luz('#ffb14e'), 0, 0, 0, 8, 36); if (e > 2) for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; m.caja(Math.cos(a) * 1.12, Math.sin(a) * 1.12, -3.5, 0.5, 0.16, 0.8, ORO, 0, 0, a); } }
    else if (b.motor === 'turbina') for (const s of [-1, 1]) { const x = s * 1.75; for (let i = 0; i < q; i++) m.toro(x, 0.95, 3.7 - i * 0.44, 0.77, 0.055, i % 2 ? METAL : LATON, 0, 0, 0, 8, 28); if (e > 0) m.cil(x, 1.72, 2.7, 0.24, 0.34, 1.5, LATON, 14, X90).bola(x, 1.72, 1.95, 0.24, OSC, 0.24, 0.1); if (e > 1) m.toro(x, 0.95, 1.05, 0.60, 0.06, luz('#7fd4ff'), 0, 0, 0, 8, 30).toro(x, 0.95, 4.3, 0.62, 0.05, luz('#7fd4ff'), 0, 0, 0, 8, 30); if (e > 2) for (let k = 0; k < 3; k++) m.caja(x + Math.cos(k * 2.09 + 0.5) * 0.95, 0.95 + Math.sin(k * 2.09 + 0.5) * 0.95, 3.5, 0.55, 0.08, 1.3, ORO, 0, 0, k * 2.09 + 0.5); }
    else { for (let i = 0; i < q; i++) m.toro(0, 0, 3.5 + i * 0.25, 0.92 + (i % 2) * 0.03, 0.06, i % 2 ? METAL : LATON, 0, 0, 0, 8, 32); if (e > 0) for (const s of [-1, 1]) for (const t of [-1, 1]) m.cil(s * 0.95, t * 0.95, 4.7, 0.13, 0.27, 0.9, OSC, 14, -X90).barra([s * 0.5, t * 0.5, 4], [s * 0.95, t * 0.95, 4.4], 0.07, LATON); if (e > 1) m.toro(0, 0, 6.05, 1.16, 0.07, luz('#ffb14e'), 0, 0, 0, 8, 36); if (e > 2) for (let k = 0; k < 4; k++) { const a = k * 1.571; m.caja(Math.cos(a) * 1.25, Math.sin(a) * 1.25, 5.2, 0.9, 0.1, 1.5, ORO, 0, 0, a); } }
  },
  alas(m, n, e, b, A) {
    const w = { x0: 1.1, g: 0.34, curva: 0, ...ALAS[b.alas] }, y0 = b.alas === 'lona' ? 0.55 : 0.2, y1 = w.y1 + y0, P = (s, t, u, h) => { const c = w.c0 + (w.c1 - w.c0) * t; return [s * (w.x0 + (w.x1 - w.x0) * t), y0 + (y1 - y0) * t + w.curva * t * t + h * w.g * (1 - t * 0.55) + 0.02, w.z0 + (w.z1 - w.z0) * t + u * c]; };
    for (const s of [-1, 1]) { for (let i = 0; i < Math.min(n, 8); i++) { const t = 0.10 + i * 0.098, k = 0.05; m.barra(P(s, t, 0.02, 0.45), P(s, t, 0.3, 1.02), k, LATON, 6).barra(P(s, t, 0.3, 1.02), P(s, t, 0.64, 0.68), k, LATON, 6).barra(P(s, t, 0.64, 0.68), P(s, t, 0.99, 0.1), k, LATON, 6); }
      if (e > 0) { const p = P(s, 0.99, 0.4, 0.2); m.caja(p[0], p[1] + 0.62, p[2] + 0.1, 0.12, 1.45, 1.05, A, 0, -0.25, s * -0.22).caja(p[0] - s * 0.06, p[1] + 1.28, p[2] + 0.28, 0.14, 0.18, 0.95, LATON, 0, -0.25, s * -0.22); }
      for (let i = 0; i < 8; i++) { const a = 0.03 + i * 0.116, c = a + 0.118; if (e > 1) m.barra(P(s, a, -0.01, 0.1), P(s, c, -0.01, 0.1), 0.10, LATON, 8); if (e > 2) m.barra(P(s, a, 1.0, 0), P(s, c, 1.0, 0), 0.075, luz(ESTELAS[2]), 8); } }
  },
  deposito(m, n, e, b) {
    const q = Math.min(n, 6), cob = '#b8643a';
    if (b.deposito === 'bidon') for (let i = 0; i < q; i++) m.toro(0, -1.05, 1.35 - i * 0.33, 0.58, 0.05, i % 2 ? cob : LATON, 0, 0, 0, 8, 26); else for (const s of [-1, 1]) { const r = b.deposito === 'gemelos' ? 0.5 : 0.62; for (let i = 0; i < q; i++) m.toro(s * (1.25 + r * 0.4), -0.55, 2.3 - i * 0.44, r + 0.03, 0.05, i % 2 ? cob : LATON, 0, 0, 0, 8, 26); }
    if (e > 0) for (const s of [-1, 1]) m.cil(s * 0.98, 0.62, 2.1, 0.27, 0.27, 1.5, cob, 16, X90).bola(s * 0.98, 0.62, 1.35, 0.27, cob).bola(s * 0.98, 0.62, 2.85, 0.27, cob).toro(s * 0.98, 0.62, 2.1, 0.29, 0.04, LATON, 0, 0, 0, 6, 18);
    if (e > 1) m.bola(0, 1.05, 2.1, 0.55, '#2f6f86', 0.5, 1.35, 20, 14).toro(0, 1.05, 1.7, 0.53, 0.05, LATON, 0, 0, 0, 8, 24).toro(0, 1.05, 2.6, 0.5, 0.05, LATON, 0, 0, 0, 8, 24);
    if (e > 2) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.bola(s * 0.5, 1.15, 1.45 + i * 0.6, 0.13, luz('#9fe8ff'));
  },
  casco(m, n, e) {
    const c = ['#c9793f', '#d98a4a', '#efe6d4', ORO][e];
    for (let i = 0; i < Math.min(n, 9); i++) { const z = [-0.6, -1.4, 0.2, -2.2, 1.0, 1.8, 2.5, -2.9, 3.1][i], r = radio(z); for (const s of [-1, 1]) { m.caja(s * (r * 0.93 + 0.05), -0.42, z, 0.12, 0.66, 0.72, i % 2 ? tono(c, 0.9) : c, 0, 0, s * -0.38); for (const y of [-0.66, -0.16]) for (const dz of [-0.26, 0.26]) m.bola(s * (r * 0.93 + 0.13 + (y + 0.42) * 0.36), y, z + dz, 0.045, OSC, 0.045, 0.045, 6, 5); } }
    if (e > 0) m.toro(0, 0, -2.75, radio(-2.75) + 0.05, 0.10, c, 0, 0, 0, 8, 34); if (e > 1) for (const s of [-1, 1]) m.caja(s * 0.92, 0.66, -1.9, 0.12, 0.6, 1.5, c, 0, 0, s * 0.72); if (e > 2) m.toro(0, 0, 3.3, radio(3.3) + 0.06, 0.10, c, 0, 0, 0, 8, 30).caja(0, 1.02, -2.3, 0.14, 0.5, 1.3, c, 0, 0.35);
  },
  turbo(m, n, e) {
    for (let i = 0; i < Math.min(n, 9); i++) { const a = [1.57, 4.71, 0, 3.14, 0.785, 3.925, 2.355, 5.495, 1.2][i], r = 0.52; m.cil(Math.cos(a) * r, Math.sin(a) * r + 0.02, 4.55, 0.10, 0.19, 0.75, i % 2 ? LATON : METAL, 12, -X90).toro(Math.cos(a) * r, Math.sin(a) * r + 0.02, 4.93, 0.17, 0.035, luz(TURBOS[e]), 0, 0, 0, 6, 16); }
    if (e > 0) m.perfil(0, 0.05, 5.0, [[0.30, 0.5], [0.34, 0.1], [0.52, -0.5], [0.60, -0.8], [0.5, -0.78]], (x, y) => y < -0.3 ? OSC : METAL, 24, -X90); if (e > 1) m.toro(0, 0.05, 5.8, 0.60, 0.07, luz(TURBOS[e]), 0, 0, 0, 8, 30).toro(0, 0.05, 5.1, 0.95, 0.05, luz(TURBOS[e]), 0, 0, 0, 8, 34); if (e > 2) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + 0.5; m.caja(Math.cos(a) * 0.85, Math.sin(a) * 0.85 + 0.05, 5.0, 0.5, 0.07, 0.8, ORO, 0, 0, a); }
  },
  timon(m, n, e, b, A, B) {
    for (let i = 0; i < Math.min(n, 6); i++) m.caja(0, 0.42 + i * 0.28, 4.78 + i * 0.05, 0.20, 0.09, 1.15, LATON, 0, -0.18);
    if (e > 0) for (const s of [-1, 1]) m.caja(s * 2.25, 0.35, 4.95, 0.12, 1.5, 0.95, A, 0, -0.2, s * -0.1).caja(s * 2.27, 0.35, 5.5, 0.10, 1.2, 0.3, B, 0, -0.2, s * -0.1); if (e > 1) for (const s of [-1, 1]) ala(m, s, { x0: 0.8, x1: 2.5, z0: -2.9, z1: -2.3, c0: 0.95, c1: 0.5, y0: 0.15, y1: 0.35, g: 0.14, A, B, n: 6 }); if (e > 2) { for (const s of [-1, 1]) m.barra([s * 2.3, -0.3, 5.7], [s * 2.25, 1.05, 5.45], 0.07, luz('#ffcf74'), 8); m.barra([0, 0.5, 5.75], [0, 1.95, 5.45], 0.08, luz('#ffcf74'), 8); }
  },
  rampa(m, n, e) {
    for (const s of [-1, 1]) { for (let i = 0; i < Math.min(n, 9) * 2; i++) m.toro(s * 1.15, -1.75, 1.9 - i * 0.24, 0.22, 0.05, i % 4 < 2 ? LATON : '#d7dde2', 0, 0.25, 0, 6, 16); if (e > 0) m.barra([s * 1.15, -1.62, 2.1], [s * 1.15, -1.2, 2.9], 0.10, METAL, 8).toro(s * 1.15, -1.1, 2.95, 0.20, 0.07, METAL, 0, X90, 0, 8, 16, 4.4); if (e > 1) m.cil(s * 1.62, -1.55, 0.4, 0.20, 0.20, 1.9, CREMA, 14, X90).add(new T.ConeGeometry(0.20, 0.5, 14), '#e0523a', s * 1.62, -1.55, -0.8, -X90).cil(s * 1.62, -1.55, 1.5, 0.14, 0.24, 0.4, OSC, 12, -X90); if (e > 2) m.barra([s * 1.15, -1.95, -2.5], [s * 1.15, -1.95, 2.1], 0.08, luz('#ffcf74'), 8); }
  },
  chasis(m, n, e) {
    for (let i = 0; i < Math.min(n, 7); i++) { const z = [1.5, 2.3, -1.7, 3.1, 0.8, -2.4, 3.8][i]; m.toro(0, 0, z, radio(z) + 0.04, 0.075, i % 2 ? '#6f8795' : METAL, 0, 0, 0, 8, 34); }
    if (e > 0) m.barra([0, -1.16, -2.4], [0, -1.16, 2.4], 0.11, METAL, 8); if (e > 1) m.caja(0, -1.3, 0.1, 0.16, 0.42, 4.6, '#566b79').caja(0, -1.52, 0.1, 0.24, 0.10, 4.8, LATON); if (e > 2) for (let i = 0; i < 7; i++) { const z = 1.1 + i * 0.5; m.add(new T.ConeGeometry(0.16, 0.5, 6), ORO, 0, radio(z) + 0.2, z, 0.5); }
  },
};
/** Construye el grupo visible. `niv` = nivel de cada mejora; `suelta` deja esa mejora en un grupo aparte para animarla. */
export function crearModelo(build, pintura = 'bermellon', propia = null, niv = {}, suelta = null) {
  mat = mat || gouache({ trazo: 5 }); matC = matC || gouache({ hielo: 1, trazo: 3 });
  const P = propia || PINTURAS[pintura] || PINTURAS.bermellon, A = P.a, B = P.b, C = P.c, g = new T.Group(), m = new Molde(), v = new Molde(), anim = [], X = Math.PI / 2;
  const rib = (p, b) => b > 2.9 && b < 3.35 ? A : b < -3.4 ? A : Math.abs(b - 0.2) < 0.10 || Math.abs(b + 2.1) < 0.08 ? tono(B, 0.8) : B;
  m.perfil(0, 0, 0.3, PERFIL, rib, 28, -X, 0, 0);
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
  const gira = []; const alas = ALAS[build.alas], eM = escalon(niv.motor), eT = escalon(niv.turbo);
  for (const s of [-1, 1]) { const y0 = build.alas === 'lona' ? 0.55 : 0.2; ala(m, s, { ...alas, y0, y1: alas.y1 + y0, A, B });
    if (build.alas === 'lona') { ala(m, s, { x1: 4.7, z0: -1.2, z1: -0.9, c0: 1.7, c1: 1.2, y0: -0.55, y1: -0.35, A, B }); for (const x of [2.6, 4.3]) for (const z of [-0.9, 0.35]) m.barra([s * x, -0.45, z], [s * x, 0.78, z], 0.06, CUERO, 6); m.barra([s * 1.2, 0.5, -0.3], [s * 2.6, -0.42, -0.3], 0.02, OSC).barra([s * 2.6, 0.7, -0.3], [s * 4.3, -0.38, -0.3], 0.02, OSC); }
    if (build.alas === 'planeador') m.bola(s * 9.3, 1.45, -0.1, 0.14, luz(s > 0 ? '#7dffb0' : '#ff6a5a')).caja(s * 9.2, 1.75, 0.0, 0.10, 0.75, 0.6, A, 0, 0, s * -0.2); else m.bola(s * alas.x1, y0 + alas.y1, alas.z1 + 0.3, 0.14, luz(s > 0 ? '#7dffb0' : '#ff6a5a'));
    if (build.alas === 'delta') m.caja(s * 4.4, 0.55, 2.7, 0.10, 1.2, 0.9, A, 0, -0.2, s * -0.1); }
  // — Flaps y faros de posado: salen al entrar en pista
  for (const s of [-1, 1]) { const A0 = { curva: 0, ...alas }, y0 = build.alas === 'lona' ? 0.55 : 0.2, t = 0.42, x = 1.1 + (A0.x1 - 1.1) * t, c = A0.c0 + (A0.c1 - A0.c0) * t, zt = A0.z0 + (A0.z1 - A0.z0) * t + c, lar = (A0.x1 - 1.1) * 0.52, inc = Math.atan2(A0.z1 + A0.c1 - A0.z0 - A0.c0, A0.x1 - 1.1), h = new Molde(); h.caja(0, 0, 0.36, lar, 0.09, 0.72, A).caja(0, 0.01, 0.68, lar, 0.11, 0.12, CREMA); const q = h.malla(mat), G1 = new T.Group(); q.castShadow = false; G1.position.set(s * x, y0 + A0.y1 * t + A0.curva * t * t, zt - 0.22); G1.rotation.y = -s * inc; G1.add(q); g.add(G1); let k = 0; anim.push((a, e, dt) => { k += ((e.tren || 0) - k) * (1 - Math.exp(-dt * 4)); q.visible = k > 0.02; q.rotation.x = k * 0.75; q.position.z = k * 0.22 - 0.3 * (1 - k); }); }
  for (const s of [-1, 1]) { const q = new T.Mesh(new T.ConeGeometry(3.4, 17, 18, 1, true).translate(0, -8.5, 0).rotateX(X - 0.42), materialLuz('#ffe9b0', { fuerza: 0.30, eje: 1 })); q.position.set(s * 1.15, -1.25, -2.9); q.castShadow = false; g.add(q); let k = 0; anim.push((a, e, dt) => { k += ((e.tren || 0) - k) * (1 - Math.exp(-dt * 3)); q.visible = k > 0.03; q.material.uniforms.uF.value = 0.30 * k; }); m.bola(s * 1.15, -1.30, -2.85, 0.17, luz('#ffe9b0')).cil(s * 1.15, -1.30, -2.68, 0.19, 0.13, 0.3, METAL, 10, X); }
  // — Depósito
  const dep = build.deposito; if (dep === 'bidon') m.cil(0, -1.05, 0.5, 0.55, 0.55, 2.0, '#2f6f86', 20, X).toro(0, -1.05, -0.1, 0.57, 0.05, LATON).toro(0, -1.05, 1.1, 0.57, 0.05, LATON); else for (const s of [-1, 1]) { const r = dep === 'gemelos' ? 0.5 : 0.62, L = dep === 'gemelos' ? 2.6 : 3.4, c = dep === 'gemelos' ? '#2f6f86' : '#dff3fb', p = [s * (1.25 + r * 0.4), -0.55, 1.2]; m.cil(...p, r, r, L, (a, b) => Math.abs(b) > 0.36 && Math.abs(b) < 0.42 ? LATON : c, 20, X).bola(p[0], p[1], p[2] - L / 2, r, c).bola(p[0], p[1], p[2] + L / 2, r, c).barra([s * 0.7, 0, 1.2], p, 0.1, METAL); if (dep === 'criogenico') m.caja(p[0], p[1] + 0.05, 1.2, r * 2.08, 0.3, 0.4, '#6fc2ea'); }
  // — Motor
  const llamas = [], mo = build.motor, pon = (x, y, z, r, L, c) => { const geo = new T.ConeGeometry(r, L, 14, 1, true).translate(0, L / 2, 0).rotateX(X); const q = new T.Mesh(geo, materialLuz(c, { fuerza: 1.5, eje: 0.3, llama: 1 })); q.position.set(x, y, z); q.frustumCulled = false; g.add(q); llamas.push(q); };
  if (mo === 'helice') { m.cil(0, 0, -3.75, 0.98, 0.9, 0.7, (a, b, c) => Math.sin(Math.atan2(a, c) * 9) > 0 ? LATON : tono(LATON, 0.75), 27, X); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; m.cil(Math.cos(a) * 0.98, Math.sin(a) * 0.98, -3.5, 0.17, 0.2, 0.7, METAL, 9, 0, 0, a - X); } const h = new Molde(); h.bola(0, 0, 0, 0.36, A, 0.36, 0.52); const pa = 3 + eM; for (let k = 0; k < pa; k++) { const a = k / pa * 6.283; h.caja(Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0, 2.1, 0.30, 0.08, (x) => x > 0.36 ? '#ffcf4a' : eM > 1 ? LATON : CUERO, 0, 0.5, a); } if (eM > 1) h.add(new T.ConeGeometry(0.34, 0.8, 20), ORO, 0, 0, -0.55, -X); const q = h.malla(mat); q.position.set(0, 0, -4.35); g.add(q); const disco = new T.Mesh(new T.CircleGeometry(2.2, 32), materialLuz('#fff2cf', { fuerza: 0.16, eje: 0 })); { const u = disco.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, Math.atan2(u.getY(i) - 0.5, u.getX(i) - 0.5), 0.15); } disco.position.z = -4.4; g.add(disco); let a = 0; anim.push((t, e, dt) => { a += dt * (4 + e.gas * 34); q.rotation.z = a; disco.visible = e.gas > 0.2; }); }
  else { m.perfil(0, 0, -3.2, [[1.05, 0], [0.92, 0.7], [0.6, 1.5], [0.25, 2.1], [0.02, 2.3]], (a, b) => b > 1.35 ? A : b > 1.2 ? C : B, 26, -X);
    if (mo === 'turbina') for (const s of [-1, 1]) { const x = s * 1.75; m.perfil(x, 0.95, 2.6, [[0.50, -1.9], [0.68, -1.5], [0.76, 0], [0.72, 1.4], [0.60, 1.75], [0.48, 1.6], [0.46, 0.9]], (a, b) => b > 1.3 ? LATON : b < -1.4 ? OSC : B, 24, -X).barra([s * 0.8, 0.5, 2.4], [x, 0.95, 2.4], 0.18, C, 10); const h = new Molde(); for (let k = 0; k < 9; k++) h.caja(Math.cos(k * 0.698) * 0.28, Math.sin(k * 0.698) * 0.28, 0, 0.52, 0.12, 0.04, METAL, 0, 0.6, k * 0.698); h.bola(0, 0, 0, 0.14, LATON); const q = h.malla(mat); q.position.set(x, 0.95, 1.5); g.add(q); anim.push((t, e, dt) => q.rotation.z += dt * (5 + e.gas * 40)); pon(x, 0.95, 4.4, 0.42, 3.6, '#62c8ff'); }
    else { m.perfil(0, 0, 4.6, [[0.5, 1.6], [0.85, 1.2], [0.95, 0.4], [0.62, 0], [0.55, -0.15], [0.78, -0.55], [1.12, -1.25], [1.22, -1.5], [1.08, -1.45]], (a, b) => b < -0.2 ? (Math.sin(b * 22) > 0 ? OSC : '#4d5c6b') : b > 1 ? LATON : METAL, 26, -X); for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.785; m.barra([Math.cos(a) * 0.9, Math.sin(a) * 0.9, 3.4], [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 5.0], 0.08, LATON, 8); } pon(0, 0, 6.0, 1.0, 9, '#ffb14e'); pon(0, 0, 6.0, 0.5, 5, '#fff1c9'); } }
  // — Útil
  const ut = build.util; if (ut === 'brujula') { m.cil(0, 1.5, 2.1, 0.08, 0.1, 1.3, METAL, 8); const h = new Molde(); h.add(new T.SphereGeometry(0.6, 18, 8, 0, 6.3, 0, 0.9), B, 0, 0, 0, X + 0.5).bola(0, 0.1, -0.45, 0.1, luz('#ff7a5a')); const q = h.malla(mat); q.position.set(0, 2.2, 2.1); g.add(q); anim.push(t => q.rotation.y = t * 1.6); }
  if (ut === 'iman') m.toro(0, -1.5, -2.2, 0.5, 0.17, A, 0, 0, Math.PI, 10, 20, Math.PI).caja(-0.5, -1.45, -2.2, 0.36, 0.25, 0.36, METAL).caja(0.5, -1.45, -2.2, 0.36, 0.25, 0.36, METAL).barra([0, -0.8, -2.2], [0, -1.1, -2.2], 0.1, METAL);
  if (ut === 'propulsores') for (const z of [-2.5, 3.0]) for (const s of [-1, 1]) m.caja(s * (z < 0 ? 0.95 : 0.85), 0.35, z, 0.4, 0.4, 0.5, METAL).cil(s * (z < 0 ? 1.28 : 1.15), 0.35, z, 0.1, 0.17, 0.3, OSC, 10, 0, 0, s * X);
  // — Acelerador
  let acel = null; if (build.lanzadera === 'acelerador') { const h = new Molde(); for (const s of [-1, 1]) h.cil(s * 0.75, -1.5, 1.6, 0.52, 0.52, 4.6, (a, b) => Math.floor(b * 5 + 9) % 2 ? A : CREMA, 18, X).add(new T.ConeGeometry(0.52, 1.1, 18), A, s * 0.75, -1.5, -1.25, -X).cil(s * 0.75, -1.5, 4.1, 0.6, 0.4, 0.6, OSC, 16, -X); acel = new T.Group(); acel.add(h.malla(mat)); for (const s of [-1, 1]) { const q = new T.Mesh(new T.ConeGeometry(0.6, 10, 14, 1, true).translate(0, 5, 0).rotateX(X), materialLuz('#ffd27a', { fuerza: 1.8, eje: 0.2, llama: 1 })); q.position.set(s * 0.75, -1.5, 4.4); q.frustumCulled = false; acel.add(q); } g.add(acel); }
  const turbo = new T.Mesh(new T.ConeGeometry(0.7 + eT * 0.12, 7, 14, 1, true).translate(0, 3.5, 0).rotateX(X), materialLuz(TURBOS[eT], { fuerza: 1.6, eje: 0.3, llama: 1 })); turbo.position.set(0, 0.1, eT ? 5.7 : 4.7); const lT = 1 + Math.min(niv.turbo || 0, 15) * 0.05, lM = 1 + Math.min(niv.motor || 0, 15) * 0.04; turbo.frustumCulled = false; g.add(turbo);
  // — Mejoras
  let pieza = null; for (const k in DETALLE) { const n = niv[k] || 0; if (!n) continue; if (k !== suelta) { DETALLE[k](m, n, escalon(n), build, A, B); continue; } const h = new Molde(), f = foco(k, build); DETALLE[k](h, n, escalon(n), build, A, B); const q = h.malla(mat); q.position.set(-f[0], -f[1], -f[2]); pieza = new T.Group(); pieza.position.set(...f); pieza.add(q); g.add(pieza); }
  g.add(m.malla(mat)); if (v.p.length) g.add(v.malla(matC)); g.traverse(o => o.frustumCulled = false);
  return { g, pintura: P, acel, pieza, mat, estela: ESTELAS[escalon(niv.alas)], pon(t, dt, e) { for (const f of anim) f(t, e, dt); llamas.forEach(l => { const k = e.emp; l.visible = k > 0.02; l.scale.set(0.7 + k * 0.4, 0.7 + k * 0.4, (0.25 + k) * lM * (0.9 + 0.2 * Math.sin(t * 47))); }); turbo.visible = e.turbo; turbo.scale.z = lT * (0.9 + 0.25 * Math.sin(t * 39)); if (acel) acel.visible = e.impulso > 0 || e.quieta; },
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
