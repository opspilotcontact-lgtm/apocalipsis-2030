// El mundo entero, del mar a los 100 km, sin cortes ni cargas.
import * as T from '../vendor/three.module.min.js';
import { gouache, materialNube, materialCubierta, materialMar, materialLuz, crearCielo, U } from './pintura.js';
import { Molde, C, luz, tono, soldar, mallaHojas } from './molde.js';
import { azar, fbm, cresta, ruido, ruido3, paso01, mezcla, acota } from './ruido.js';
import { LUGARES, SUELTOS, TIERRA, SUELTOS_TIERRA, lugar } from './lugares.js';
import { usaPaletas } from './pintura.js';
import { usaFisica } from './vuelo.js';

export const RADIO = 4200;
const TAU = Math.PI * 2;

// ═════ Terreno ═════
// ═════ Terreno continuo de otros planetas ═════
// Malla que se estira hacia el horizonte: fina donde vuelas, gruesa a lo lejos.
const NS = 300; let SUELO = null;
const estira = u => { const a = Math.abs(u), s = Math.sign(u); if (a <= 0.8) return u * 4250; const t = (a - 0.8) / 0.2; return s * (3400 + 850 * t + 15000 * t * t); };
const encoge = x => { const a = Math.abs(x), s = Math.sign(x); if (a <= 3400) return x / 4250; const t = (-850 + Math.sqrt(850 * 850 + 60000 * (a - 3400))) / 30000; return s * (0.8 + 0.2 * Math.min(1, t)); };
// Entrada de cada pista: una vaguada suave que baja hacia ella por el rumbo g (0 = desde +z).
function vaguada(h, [px, pz, r, y, g], x, z) { if (g === undefined) return h; const dx = x - px, dz = z - pz, s = Math.sin(g), c = Math.cos(g), u = dx * s + dz * c; if (u < 0 || u > 620) return h; const w = Math.abs(dx * c - dz * s), a = 20 + u * 0.11, tope = y - 0.6 + Math.max(0, u - r) * 0.055; if (h <= tope || w > a * 2.3) return h; return mezcla(h, tope, (1 - paso01(a, a * 2.3, w)) * (1 - paso01(480, 620, u))); }
/** ¿Cae (x, z) en la pista o en su entrada? Ahí no se planta nada. */
export function enVia(x, z) { const L = SUELO ? SUELO.planos : ISLAS.flatMap(i => i.planos); return L.some(([px, pz, , , g]) => { if (g === undefined) return false; const dx = x - px, dz = z - pz, s = Math.sin(g), c = Math.cos(g), u = dx * s + dz * c; return Math.hypot(dx, dz) < 20 || u > 0 && u < 230 && Math.abs(dx * c - dz * s) < 17 + u * 0.05; }); }
function mejorEntrada(r, p) { let m = 0, v = 1e9; for (const g of [0, 0.262, -0.262, 0.524, -0.524]) { let q = Math.abs(g) * 20; for (let u = 90; u < 420; u += 30) q += Math.max(0, alturaRelieve(r, p[0] + Math.sin(g) * u, p[1] + Math.cos(g) * u) - p[3] - u * 0.055); if (q < v) { v = q; m = g; } } return m; }
function alturaRelieve(r, x, z) {
  const f = r.escala || 1, s = r.s, a = x * f, b = z * f, ancho = fbm(a * 0.0006, b * 0.0006, s, 4); let h;
  if (r.tipo === 'dunas') { const w = fbm(a * 0.001, b * 0.001, s + 3, 3) * 900, d = ruido((a + w) * 0.0042, (b + w * 0.4) * 0.0011, s + 7); h = 30 + ancho * 190 + Math.pow(1 - Math.abs(d * 2 - 1), 1.6) * 95 + paso01(0.60, 0.72, ancho) * 260 * cresta(a * 0.002, b * 0.002, s + 9); }
  else if (r.tipo === 'mesas') { const q = fbm(a * 0.0013, b * 0.0013, s + 4, 4) * 6.2, e = Math.floor(q), t = paso01(0.34, 0.60, q - e); h = 24 + Math.max(0, e - 1.6 + t) * 118 + fbm(a * 0.01, b * 0.01, s, 3) * 16; }
  else if (r.tipo === 'crateres') { h = 60 + ancho * 190 + fbm(a * 0.008, b * 0.008, s, 3) * 16; for (const [c, e, k] of [[900, 0.42, 1], [420, 0.36, 0.55], [190, 0.34, 0.3]]) { const cx = Math.floor(a / c), cz = Math.floor(b / c); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = azar((cx + i) * 7349 + (cz + j) * 9151 + c + s), px = (cx + i + q()) * c, pz = (cz + j + q()) * c, R = c * e * (0.45 + 0.55 * q()); if (q() < 0.3) continue; const d = Math.hypot(a - px, b - pz) / R; if (d < 1.5) h += k * 95 * (d < 1 ? d * d * 1.35 - 1 : 0.35 * paso01(1.5, 1, d)); } } h = Math.max(8, h); }
  else if (r.tipo === 'agujas') h = 20 + ancho * 120 + Math.pow(cresta(a * 0.0019, b * 0.0019, s + 2, 5), 3.2) * 900;
  else h = (ancho - 0.43) * 900 + cresta(a * 0.003, b * 0.003, s + 2) * 90 * paso01(0.4, 0.6, ancho); // lagos
  return h - (r.baja || 0);
}
function preparaSuelo(r, planos) {
  planos = planos.map(p => [p[0], p[1], p[2], p[3], mejorEntrada(r, p)]); const H = new Float32Array((NS + 1) ** 2), eje = new Float32Array(NS + 1); for (let i = 0; i <= NS; i++) eje[i] = estira(i / NS * 2 - 1);
  for (let a = 0; a <= NS; a++) for (let b = 0; b <= NS; b++) { let h = alturaRelieve(r, eje[b], eje[a]); for (const [px, pz, rr, y] of planos) { const d = Math.hypot(eje[b] - px, eje[a] - pz); if (d < rr * 2.2) h = mezcla(h, y - 0.6, 1 - paso01(rr, rr * 2.2, d)); } for (const p of planos) h = vaguada(h, p, eje[b], eje[a]); H[a * (NS + 1) + b] = h; }
  SUELO = { H, eje, r, planos };
}
export { alturaRelieve };
function sueloPlaneta(x, z) {
  const u = (encoge(x) + 1) / 2 * NS, v = (encoge(z) + 1) / 2 * NS, i = acota(Math.floor(u), 0, NS - 1), j = acota(Math.floor(v), 0, NS - 1), e = SUELO.eje;
  const s = acota((x - e[i]) / (e[i + 1] - e[i]), 0, 1), t = acota((z - e[j]) / (e[j + 1] - e[j]), 0, 1), k = j * (NS + 1) + i, H = SUELO.H;
  return s + t < 1 ? H[k] + (H[k + 1] - H[k]) * s + (H[k + NS + 1] - H[k]) * t : H[k + NS + 2] + (H[k + NS + 1] - H[k + NS + 2]) * (1 - s) + (H[k + 1] - H[k + NS + 2]) * (1 - t);
}
function mallaSuelo(def) {
  const { H, eje } = SUELO, N = NS + 1, pos = new Float32Array(N * N * 3), idx = [], col = new Float32Array(N * N * 3), g = new T.BufferGeometry(), S = def.suelo;
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) pos.set([eje[b], H[a * N + b], eje[a]], (a * N + b) * 3);
  for (let a = 0; a < NS; a++) for (let b = 0; b < NS; b++) { const k = a * N + b; if (def.agua && Math.max(H[k], H[k + 1], H[k + N], H[k + N + 1]) < -14) continue; idx.push(k, k + N, k + 1, k + 1, k + N, k + N + 1); }
  g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal, [A, B, R1, R2, AL, CR] = S.map(C);
  for (let k = 0; k < N * N; k++) { const x = pos[k * 3], y = pos[k * 3 + 1], z = pos[k * 3 + 2], r = fbm(x * 0.004, z * 0.004, 5, 4), q = Math.sin(y * 0.11 + r * 6) > 0.1 ? R1 : R2, pen = paso01(0.90, 0.70, n.getY(k) + (r - 0.5) * 0.1), t = paso01(0.40, 0.58, r), al = paso01(260, 520, y + r * 120), cr = def.agua ? paso01(12, 3, y + r * 5) : paso01(0.64, 0.7, fbm(x * 0.0016 + 9, z * 0.0016, 6, 3)) * 0.6; for (let j = 0; j < 3; j++) { let c = mezcla(mezcla(A[j], B[j], t), AL[j], al); c = mezcla(c, CR[j], cr); col[k * 3 + j] = mezcla(c, q[j], pen); } }
  g.setAttribute('color', new T.BufferAttribute(col, 3));
  const q = azar(def.semilla + 3), hj = [], ver = !!!!def.flora && def.flora.tipos[0] !== 'cristal'; // matas bajas y guijarros
  for (let t = 0; t < 70000; t++) { const a = q() * TAU, d = Math.sqrt(q()) * 3000, x = Math.cos(a) * d, z = Math.sin(a) * d, y = sueloPlaneta(x, z); if (y < 7 || Math.abs(sueloPlaneta(x + 4, z) - y) > 2.6 || def.planos.some(p => Math.hypot(x - p[0], z - p[1]) < 24)) continue; const e = q(), c = e > 0.97 ? C(def.flora ? def.flora.c[1] : S[4]) : y > 300 ? C(S[4]) : C(q() < 0.5 ? S[0] : S[1]), k = ver && e < 0.9 ? 1 : 0; for (let j = 0; j < (k ? 1 : 3); j++) hj.push(x + (k ? 0 : q() - 0.5) * 3, y + (k ? -0.3 : 0.5), z + (k ? 0 : q() - 0.5) * 3, k ? 3 + q() * 4 : 1.2 + q() * 1.6, 0, 1, 0, k, c[0], c[1], c[2]); }
  g.userData.hojas = hj; return g;
}

// ═════ Islas de la Tierra ═════
const ISLAS_TIERRA = [
  { id: 'taller', x: 0, z: 0, r: 460, h: 170, tipo: 'colina', s: 3, planos: [[10, 8, 84, 92], [52, 30, 24, 92, -0.524]] },
  { id: 'faro', x: 900, z: -700, r: 340, h: 92, tipo: 'meseta', s: 9, planos: [[905, -640, 30, 64, 0.262], [940, -740, 26, 74]] },
  { id: 'molinos', x: -800, z: -1000, r: 500, h: 215, tipo: 'colina', s: 14, planos: [[-780, -960, 34, 128, -0.262]] },
  { id: 'dedos', x: 1500, z: 500, r: 430, h: 34, tipo: 'baja', s: 21, planos: [] },
  { id: 'brasa', x: -1700, z: 500, r: 760, h: 560, tipo: 'volcan', s: 27, planos: [[-1560, 760, 32, 262]] },
  { id: 'naufragio', x: 300, z: -2100, r: 600, h: 360, tipo: 'sierra', s: 33, planos: [[350, -2120, 62, 246]] },
  { id: 'i1', x: 640, z: 900, r: 210, h: 90, tipo: 'colina', s: 41, planos: [] },
  { id: 'i2', x: -900, z: 1500, r: 380, h: 230, tipo: 'sierra', s: 47, planos: [] },
  { id: 'i3', x: 2300, z: -400, r: 420, h: 270, tipo: 'sierra', s: 53, planos: [] },
  { id: 'i4', x: -2300, z: -1500, r: 480, h: 300, tipo: 'sierra', s: 59, planos: [] },
  { id: 'i5', x: 1300, z: 1900, r: 400, h: 180, tipo: 'meseta', s: 61, planos: [] },
  { id: 'i6', x: -420, z: -430, r: 120, h: 60, tipo: 'meseta', s: 67, planos: [] },
  { id: 'i7', x: 1500, z: -2400, r: 340, h: 200, tipo: 'sierra', s: 71, planos: [] },
];
export const ISLAS = [...ISLAS_TIERRA];
function alturaIsla(i, x, z) {
  const dx = x - i.x, dz = z - i.z, d0 = Math.hypot(dx, dz) / i.r; if (d0 > 1.25) return -30;
  const d = d0 + (fbm(x * 0.006, z * 0.006, i.s, 4) - 0.5) * 0.62 * Math.min(1, d0 * 1.6), c = 1 - d;
  let h;
  if (i.tipo === 'volcan') {
    h = i.h * Math.pow(Math.max(0, 1 - d0 * 1.02), 1.5) * (0.9 + 0.3 * cresta(x * 0.006, z * 0.006, i.s)) + 24 * paso01(0, 0.2, c) - 16;
    const borde = 0.16; if (d0 < borde) h = Math.min(h, i.h * (0.52 + 0.20 * paso01(0, borde, d0)));
  } else if (i.tipo === 'meseta') h = i.h * paso01(0.02, 0.24, c) * (0.72 + 0.42 * fbm(x * 0.008, z * 0.008, i.s + 2)) - 12 * (1 - paso01(0, 0.1, c));
  else if (i.tipo === 'baja') h = i.h * paso01(0, 0.7, c) * (0.5 + fbm(x * 0.01, z * 0.01, i.s)) - 10 * (1 - paso01(0, 0.15, c));
  else if (i.tipo === 'sierra') h = i.h * Math.pow(paso01(0, 0.95, c), 1.25) * (0.42 + 0.95 * cresta(x * 0.0052, z * 0.0052, i.s)) + 14 * paso01(0, 0.12, c) - 12;
  else h = i.h * paso01(0, 0.85, c) * (0.55 + 0.75 * fbm(x * 0.006, z * 0.006, i.s + 1)) + 9 * paso01(0, 0.1, c) - 11;
  h += ((fbm(x * 0.028, z * 0.028, i.s + 9, 3) - 0.5) * 11 + (cresta(x * 0.045, z * 0.045, i.s + 12, 2) - 0.4) * 5) * paso01(6, 60, h);
  if (c < 0) h = Math.min(h, -12 + c * 30);
  for (const [px, pz, r, y] of i.planos) { const t = 1 - paso01(r, r * 1.9, Math.hypot(x - px, z - pz)); if (t > 0) h = mezcla(h, y - 0.6, t); } for (const p of i.planos) h = vaguada(h, p, x, z);
  return h;
}
export function altura(x, z) { if (SUELO) return sueloPlaneta(x, z); let h = -30; for (const i of ISLAS) { const k = alturaIsla(i, x, z); if (k > h) h = k; } return h; }

function mallaIsla(i) {
  const N = Math.round(acota(i.r / 2.1, 80, 250)), lado = i.r * 2.5, pos = [], col = [], idx = [], H = new Float32Array((N + 1) ** 2), cel = lado / N;
  for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) H[a * (N + 1) + b] = alturaIsla(i, i.x - lado / 2 + b * cel, i.z - lado / 2 + a * cel);
  const g = new T.BufferGeometry();
  for (let a = 0; a <= N; a++) for (let b = 0; b <= N; b++) pos.push(i.x - lado / 2 + b * cel, H[a * (N + 1) + b], i.z - lado / 2 + a * cel);
  for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const k = a * (N + 1) + b; if (Math.max(H[k], H[k + 1], H[k + N + 1], H[k + N + 2]) < -9) continue; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal, arena = C('#f4d79a'), hierba = C('#93a84e'), seca = C('#cdb65a'), roca = C('#d69a72'), rocaB = C('#b9776a'), lava = C('#574a63'), nieve = C('#fff1de');
  for (let k = 0; k < H.length; k++) {
    const y = H[k], x = pos[k * 3], z = pos[k * 3 + 2], ny = n.getY(k), r = fbm(x * 0.02, z * 0.02, 5, 3), r2 = ruido(x * 0.05, z * 0.05, 8);
    let c = r > 0.5 ? hierba : seca.map((v, j) => mezcla(v, hierba[j], paso01(0.36, 0.5, r)));
    const pen = paso01(0.86, 0.66, ny + (r2 - 0.5) * 0.12); let p = Math.sin(y * 0.19 + r * 5) > 0.1 ? roca : rocaB;
    if (i.tipo === 'volcan') { const t = paso01(120, 300, y + r * 90); c = c.map((v, j) => mezcla(v, lava[j], t)); p = p.map((v, j) => mezcla(v, lava[j] * 0.9, paso01(60, 260, y))); }
    if (i.tipo === 'sierra') { const t = paso01(i.h * 0.86, i.h * 1.02, y + r * 30); c = c.map((v, j) => mezcla(v, nieve[j], t)); }
    c = c.map((v, j) => mezcla(v, p[j], pen)); const ar = paso01(9, 3.5, y + r * 4); c = c.map((v, j) => mezcla(v, arena[j], ar));
    if (i.tipo === 'volcan') { const d = Math.hypot(x - i.x, z - i.z) / i.r; if (d < 0.11) c = [2 + 1, 0.42 + r2 * 0.3, 0.12]; }
    col.push(...c);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeBoundingSphere(); g.boundingSphere.radius += 160;
  // Hierba, matas y flores pegadas a la malla
  const q = azar(i.s * 91), hj = [], quiere = Math.min(15000, i.r * i.r * 0.11);
  for (let t = 0; t < quiere; t++) { const u = q() * (N - 1), v = q() * (N - 1), a = Math.floor(v), b = Math.floor(u), k = a * (N + 1) + b, fu = u - b, fv = v - a, y = (H[k] * (1 - fu) + H[k + 1] * fu) * (1 - fv) + (H[k + N + 1] * (1 - fu) + H[k + N + 2] * fu) * fv; if (y < 7 || n.getY(k) < 0.84 || (i.tipo === 'volcan' && y > 170)) continue;
    const x = pos[0] + u * cel, z = pos[2] + v * cel; if (i.planos.some(p => Math.hypot(x - p[0], z - p[1]) < Math.min(p[2], 26))) continue; const c = [col[k * 3], col[k * 3 + 1], col[k * 3 + 2]], e = q();
    if (e < 0.90) hj.push(x, y - 0.3, z, 2.2 + q() * 2.6, 0, 1, 0, 1, c[0] * 1.06, c[1] * 1.08, c[2] * 0.95); else { const s = 1.6 + q() * 2.6, f = e > 0.975 ? C(['#f2cf4a', '#e8708a', '#fff3dc'][t % 3]) : c; for (let j = 0; j < 7; j++) hj.push(x + (q() - 0.5) * s * 1.5, y + s * 0.3 + q() * s * 0.5, z + (q() - 0.5) * s * 1.5, s * (f === c ? 0.9 : 0.5), (q() - 0.5) * 1.4, 0.8, (q() - 0.5) * 1.4, 0, f[0] * (f === c ? 0.72 : 1), f[1] * (f === c ? 0.86 : 1), f[2] * 0.8); } }
  g.userData.hojas = hj; return g;
}

// ═════ Colisiones ═════
let pueblaVida = () => {}; export const usaVida = f => { pueblaVida = f; };
export const solidos = [];
const sEsf = (x, y, z, r, o) => { const s = { t: 0, x, y, z, r, R: r, ...o }; solidos.push(s); return s; };
const sCil = (x, y0, z, y1, r) => solidos.push({ t: 1, x, y: (y0 + y1) / 2, z, h: (y1 - y0) / 2, r, R: Math.hypot(r, (y1 - y0) / 2) });
const sCaja = (x, y, z, w, h, d, ry = 0) => solidos.push({ t: 2, x, y, z, w: w / 2, h: h / 2, d: d / 2, c: Math.cos(ry), s: Math.sin(ry), R: Math.hypot(w, h, d) / 2 });
function sdf(o, x, y, z) {
  const dx = x - o.x, dy = y - o.y, dz = z - o.z;
  if (o.t === 0) return Math.hypot(dx, dy, dz) - o.r;
  let a, b, c = -1e9;
  if (o.t === 1) { a = Math.hypot(dx, dz) - o.r; b = Math.abs(dy) - o.h; }
  else { a = Math.abs(dx * o.c - dz * o.s) - o.w; c = Math.abs(dx * o.s + dz * o.c) - o.d; b = Math.abs(dy) - o.h; }
  return Math.min(Math.max(a, b, c), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0));
}
/** Distancia al obstáculo más cercano; escribe la normal en `n`. */
export function choque(p, n) {
  let d = 1e9, o = null;
  for (const s of solidos) { const q = Math.abs(p.y - s.y); if (q > s.R + 60) continue; const k = Math.hypot(p.x - s.x, q, p.z - s.z) - s.R; if (k > d || k > 60) continue; const e = sdf(s, p.x, p.y, p.z); if (e < d) { d = e; o = s; } }
  if (o) { const e = 0.3; n.set(sdf(o, p.x + e, p.y, p.z) - d, sdf(o, p.x, p.y + e, p.z) - d, sdf(o, p.x, p.y, p.z + e) - d).normalize(); }
  if (p.y < (SUELO ? 1250 : 760)) {
    const h = altura(p.x, p.z), e = 3;
    if (h > -3) { const nx = h - altura(p.x + e, p.z), nz = h - altura(p.x, p.z + e), l = Math.hypot(nx, e, nz), dt = (p.y - h) * e / l; if (dt < d) { d = dt; n.set(nx / l, e / l, nz / l); } }
  }
  return d;
}

// ═════ Corrientes de aire ═════
const TERMICAS_TIERRA = [
  { x: -1700, z: 500, r: 150, y0: 250, y1: 1750, w: 34 }, { x: -930, z: -1120, r: 120, y0: 60, y1: 1150, w: 23 }, { x: -640, z: -820, r: 95, y0: 60, y1: 850, w: 20 },
  { x: 260, z: 190, r: 105, y0: 20, y1: 900, w: 20 }, { x: 560, z: -2290, r: 120, y0: 80, y1: 1100, w: 23 }, { x: 1420, z: 330, r: 100, y0: 10, y1: 950, w: 21 },
  { x: -540, z: -2420, r: 120, y0: 300, y1: 1450, w: 25 }, { x: 980, z: -900, r: 100, y0: 20, y1: 900, w: 20 }, { x: 1950, z: -1180, r: 120, y0: 100, y1: 1150, w: 24 },
];
export const TERMICAS = [...TERMICAS_TIERRA];
export const CHORRO = { on: true, r: 1750, y: 1790, a: 130, w: 95 };
export const TORMENTA = { on: true, x: 2120, z: -1650, r: 400, a: 130, y0: 330, y1: 1230 };
const OLAS_TIERRA = [ // mantos de nubes noctilucentes: sostienen la nave como una ola
  { x: 800, y: 4040, z: -60, rx: 620, rz: 250, g: 0.6 }, { x: -520, y: 4240, z: 0, rx: 700, rz: 260, g: -0.5 }, { x: -700, y: 4560, z: 700, rx: 760, rz: 280, g: 0.3 },
  { x: 900, y: 4620, z: 900, rx: 620, rz: 240, g: -0.9 }, { x: 0, y: 4980, z: 200, rx: 780, rz: 290, g: 1.2 }, { x: -200, y: 5290, z: -900, rx: 700, rz: 260, g: 0.1 },
];
export const OLAS = [...OLAS_TIERRA];
export function viento(p, o, t) {
  o.set(0, 0, 0);
  for (const c of TERMICAS) {
    const dx = c.x - p.x, dz = c.z - p.z, d = Math.hypot(dx, dz); if (d > c.r || p.y < c.y0 - 40 || p.y > c.y1) continue;
    const k = (1 - (d / c.r) ** 3) * (1 - paso01(c.y1 - 160, c.y1, p.y)); o.y += c.w * k; o.x += dx / c.r * 4 * k; o.z += dz / c.r * 4 * k;
  }
  if (CHORRO.on) { const d = Math.hypot(p.x, p.z), q = Math.hypot(d - CHORRO.r, (p.y - CHORRO.y) * 1.1) / CHORRO.a; if (q < 1 && d > 1) { const k = (1 - q * q) * CHORRO.w; o.x += -p.z / d * k; o.z += p.x / d * k; o.y += (CHORRO.y + 60 - p.y) * 0.03; } }
  const to = nivelTormenta(p); if (to > 0) { o.x += Math.sin(t * 2.1 + p.z * 0.01) * 26 * to; o.y += Math.sin(t * 2.9 + p.x * 0.013) * 22 * to; o.z += Math.cos(t * 1.7 + p.y * 0.01) * 26 * to; }
  if (Math.hypot(p.x, p.z) > RADIO) { const d = Math.hypot(p.x, p.z), k = Math.min(1, (d - RADIO) / 500) * 45; o.x -= p.x / d * k; o.z -= p.z / d * k; }
  return o;
}
export const nivelTormenta = p => { const s = TORMENTA; if (!s.on) return 0; const d = Math.hypot(p.x - s.x, p.z - s.z); return paso01(s.a * 1.15, s.a * 0.25, Math.abs(d - s.r)) * paso01(s.y0 - 130, s.y0 + 40, p.y) * paso01(s.y1 + 130, s.y1 - 30, p.y); };
/** Altura sobre el manto de hielo más cercano, o null. */
export function sobreOla(p) { for (const o of OLAS) { if (Math.abs(p.y - o.y) > 130) continue; const c = Math.cos(o.g), s = Math.sin(o.g), x = p.x - o.x, z = p.z - o.z, u = (x * c - z * s) / o.rx, v = (x * s + z * c) / o.rz; if (u * u + v * v < 1) return p.y - o.y - alturaOla(u, v); } return null; }
const alturaOla = (u, v) => Math.sin(u * 7) * 16 + Math.sin(v * 5 + u * 3) * 9;

// ═════ Construcción ═════
export const anim = []; // funciones (t, dt, jugador) que mueven cosas
export const rampas = {};
/** Dónde está pintada la pista de cada lugar: {x, y, z, r}. */
export const plazas = new Map();
export const globitos = []; // combustible
export const aros = [];
export const ballenas = [], meteoros = [];
export const hallazgos = {}; // id → grupo con caja y haz

export const fotos = []; // cosas fotografiables: {id, nombre, p (viva), r}
export let DEF = null;
const renueva = (a, b = []) => { a.length = 0; a.push(...b); };
/** Construye un mundo. Sin `def` es la Tierra; con ella, un planeta generado (ver planetas.js). */
export async function crearMundo(raiz, def = null, avance = async () => {}) {
  DEF = def; const tierra = !def, esc = new T.Group(); raiz.add(esc);
  renueva(solidos); renueva(anim); renueva(globitos); renueva(aros); renueva(ballenas); renueva(meteoros); renueva(fotos); SUELO = null;
  for (const k in hallazgos) delete hallazgos[k]; for (const k in rampas) delete rampas[k]; plazas.clear();
  renueva(LUGARES, tierra ? TIERRA : def.lugares); renueva(SUELTOS, tierra ? SUELTOS_TIERRA : def.extra); renueva(TERMICAS, tierra ? TERMICAS_TIERRA : def.termicas); renueva(OLAS, tierra ? OLAS_TIERRA : def.olas || []);
  renueva(ISLAS, tierra ? ISLAS_TIERRA : def.islas || []); CHORRO.on = TORMENTA.on = tierra; usaFisica(tierra ? null : def.fisica); usaPaletas(tierra ? null : def.paletas, tierra ? {} : def.astro);
  if (!tierra && def.relieve) preparaSuelo(def.relieve, def.planos);
  const mat = gouache(), matS = gouache({ suelo: 1 }), matD = gouache({ doble: true }), hielo = gouache({ hielo: 1 }), nube = materialNube();
  const pon = (m, mt = mat, s = true) => { const k = m.malla(mt, s); esc.add(k); return k; };
  esc.add(crearCielo());

  // Sol con sombras que siguen al jugador
  const sol = new T.DirectionalLight('#fff', 1); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  const k = sol.shadow.camera; k.left = k.bottom = -210; k.right = k.top = 210; k.near = 10; k.far = 1100; sol.shadow.bias = -0.0012; sol.shadow.normalBias = 1.2; sol.shadow.radius = 2;
  esc.add(sol, sol.target);

  // Mar
  const NM = 200, RM = 2900, dat = new Float32Array(NM * NM);
  await avance('Llenando el mar', 0.1);
  for (let a = 0; a < NM; a++) for (let b = 0; b < NM; b++) dat[a * NM + b] = acota((altura((b / (NM - 1) * 2 - 1) * RM, (a / (NM - 1) * 2 - 1) * RM) + 26) / 26, 0, 1);
  const tm = new T.DataTexture(dat, NM, NM, T.RedFormat, T.FloatType); tm.needsUpdate = true;
  const tmb = new Uint8Array(NM * NM); dat.forEach((v, i) => tmb[i] = v * 255); const tx = new T.DataTexture(tmb, NM, NM, T.RedFormat); tx.unpackAlignment = 1; tx.minFilter = tx.magFilter = T.LinearFilter; tx.needsUpdate = true;
  const gm = new T.CircleGeometry(1, 96, 0, TAU), anillos = new T.BufferGeometry();
  { const pos = [0, 0, 0], idx = [], R = 90, A = 96; for (let r = 1; r <= R; r++) for (let a = 0; a < A; a++) { const d = 36000 * Math.pow(r / R, 2.6), an = a / A * TAU; pos.push(Math.cos(an) * d, 0, Math.sin(an) * d); }
    for (let a = 0; a < A; a++) idx.push(0, 1 + (a + 1) % A, 1 + a); for (let r = 0; r < R - 1; r++) for (let a = 0; a < A; a++) { const i = 1 + r * A + a, j = 1 + r * A + (a + 1) % A; idx.push(i, j, i + A, j, j + A, i + A); }
    anillos.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); anillos.setIndex(idx); } gm.dispose();
  const mar = new T.Mesh(anillos, materialMar(tx, RM)); mar.frustumCulled = false; if (tierra || def.agua) esc.add(mar);
  if (SUELO) { const m = new T.Mesh(mallaSuelo(def), matS); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; esc.add(m); esc.add(mallaHojas(m.geometry.userData.hojas)); }

  await avance('Levantando islas', 0.2);
  for (const i of ISLAS) { const m = new T.Mesh(mallaIsla(i), matS); m.castShadow = m.receiveShadow = true; esc.add(m); if (m.geometry.userData.hojas.length) esc.add(mallaHojas(m.geometry.userData.hojas)); delete m.geometry.userData.hojas; await avance(null, 0.2 + 0.25 * ISLAS.indexOf(i) / ISLAS.length); }

  // Montañas de horizonte
  if (tierra || def.islas) { const m = new Molde(), r = azar(77), hz = def ? [def.suelo[4], def.suelo[2], def.suelo[0]] : ['#f6e3cd', '#b58a79', '#8f9a62']; for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + r() * 0.2, d = 5600 + r() * 5200, w = 500 + r() * 900, h = 220 + r() * 620; m.roca(Math.cos(a) * d, -h * 0.25, Math.sin(a) * d, w, h, w * (0.6 + r() * 0.5), (x, y) => y > 0.72 ? hz[0] : y > 0.25 ? hz[1] : hz[2], i, { aspereza: 0.6, s: 22, t: 14 }); } pon(m, mat, false); }

  if (tierra) vegetacion(pon); else if (def.flora) floraAjena(pon, def, hielo);
  await avance('Pintando pueblos', 0.5);
  const ctx = { esc, pon, mat, matD, hielo, nube, def };
  for (const l of LUGARES) { const m = new Molde(), mh = new Molde(); (CONSTRUYE[l.tipo] || CONSTRUYE[l.id])(m, l, ctx, mh); plazas.set(l, m.plaza || mh.plaza || { x: l.p[0], y: l.p[1], z: l.p[2], r: 13 }); { const q = plazas.get(l); sCil(q.x, q.y - 3, q.z, q.y + 0.15, q.r); } fotos.push({ id: 'l_' + l.id, lugar: l.id, nombre: l.nombre, p: new T.Vector3(...l.p), r: 60 }); if (m.p.length) pon(m); if (mh.p.length) pon(mh, hielo); await avance(null, 0.5 + 0.2 * LUGARES.indexOf(l) / LUGARES.length); }
  // Rampas
  for (const l of LUGARES) if (l.rampa) rampas[l.id] = crearRampa(l, esc, mat);

  await avance('Soplando nubes', 0.72);
  nubes(esc, nube, def); const cubierta = new T.Mesh(mallaCubierta(), materialCubierta()); cubierta.frustumCulled = false; if (tierra || def.cubierta) esc.add(cubierta);
  await avance('Soltando ballenas', 0.85);
  fauna(esc, mat, matD, def); pueblaVida(esc, mat, matD, def); if (def && def.cinturon) cinturon(esc, mat, def); corrientes(esc); cieloAlto(esc, hielo, mat, def); vetas(esc, mat, hielo);
  combustible(esc, mat); cajas(esc, mat);

  return { grupo: esc, libera() { raiz.remove(esc); esc.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const k in cacheNube) delete cacheNube[k]; sol.shadow.map?.dispose(); tx.dispose(); },
    actualiza(t, dt, ojo, jug) {
      U.uT.value = t;
      mar.visible = true; mar.position.set(Math.round(ojo.x / 40) * 40, 0, Math.round(ojo.z / 40) * 40);
      cubierta.position.set(Math.round(ojo.x / 60) * 60, tierra ? 1500 : def.cubierta || 0, Math.round(ojo.z / 60) * 60);
      cubierta.material.uniforms.uCub.value = tierra ? mezcla(0.30, 0.60, paso01(1250, 2100, ojo.y)) : def.cubreNubes || 0.5;
      sol.target.position.copy(jug); sol.position.copy(jug).addScaledVector(U.uSol.value, 520);
      for (const f of anim) f(t, dt, jug, ojo);
    }, sol,
  };
}

function vegetacion(pon) {
  for (const i of ISLAS) {
    const m = new Molde(), r = azar(i.s * 7), n = i.r * 0.42;
    for (let k = 0; k < n; k++) {
      const a = r() * TAU, d = Math.sqrt(r()) * i.r * 0.85, x = i.x + Math.cos(a) * d, z = i.z + Math.sin(a) * d, y = altura(x, z), e = 4;
      const pen = Math.abs(altura(x + e, z) - y) + Math.abs(altura(x, z + e) - y), al = r(), sem = r() * 6;
      if (y < 7 || pen > 4.4 || (i.tipo === 'volcan' && y > 210) || (i.tipo === 'sierra' && y > i.h * 0.8) || i.planos.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] * (i.id === 'taller' ? 1.12 : 1.3)) || enVia(x, z)) continue;
      const g = 1 + r() * 0.7; if (al < 0.34) m.cipres(x, y, z, 15 * g, sem); else if (al < 0.86) m.pino(x, y, z, 11 * g, sem); else m.roca(x, y, z, 3 * g, 2.4 * g, 3 * g, '#d9a584', k, { s: 8, t: 6 });
    }
    // caseríos
    if (!['volcan', 'baja'].includes(i.tipo)) for (let k = 0, hechas = 0; k < 90 && hechas < i.r / 34; k++) {
      const a = r() * TAU, d = (0.35 + r() * 0.5) * i.r, x = i.x + Math.cos(a) * d, z = i.z + Math.sin(a) * d, y = altura(x, z), pen = Math.abs(altura(x + 6, z) - y) + Math.abs(altura(x, z + 6) - y);
      if (y < 9 || y > 150 || pen > 3.2 || i.planos.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] * 1.4) || enVia(x, z)) continue;
      const w = 9 + r() * 6; m.casa(x, y - 1.5, z, w, 8 + r() * 4, 7 + r() * 5, Math.round(r() * 4) * 0.4 + a, ['#fff3dc', '#ffe2bf', '#f9d3b4'][k % 3], ['#d9694a', '#c9583f', '#e08a58'][k % 3], k); sEsf(x, y + 4, z, w * 0.62); hechas++;
    }
    pon(m);
  }
}

const PARED = '#fff3dc', ROJO = '#e0523a', MAD = '#a8754f', AZUL = '#2f6f86', CREMA = '#f7ead0', ORO = '#f0b64a';
const colIsla = (a, b) => b > 0.05 ? '#93a84e' : Math.sin(b * 16) > 0.2 ? '#d69a72' : '#b9776a';
function islaFlotante(m, x, y, z, r, alto, s, fn = colIsla) { m.roca(x, y, z, r, alto, r, fn, s, { plana: true, s: 32, t: 22 }); sCil(x, y - alto * 0.3, z, y + alto * 0.10, r * 0.86); sEsf(x, y - alto * 0.42, z, Math.min(r * 0.62, alto * 0.5)); }
const sueloFlot = alto => alto * 0.144;
function cristal(m, x, y, z, r, h, rx, rz, c = '#bfeaff') { const g = new T.CylinderGeometry(0.02, 1, 1, 6, 1); const b = new T.CylinderGeometry(1, 0.55, 0.5, 6, 1); m.add(g.toNonIndexed(), c, x, y, z, rx, 0, rz, r, h, r); m.add(b.toNonIndexed(), tono(c, 0.85), x - Math.sin(-rz) * -h * 0.0, y - h * 0.62, z, rx, 0, rz, r, h * 0.5, r); }

const CONSTRUYE = {
  taller(m, l) {
    m.caja(0, 100, 0, 30, 16.5, 22, PARED).caja(0, 108.6, 0, 32, 1, 24, '#e9c79a').caja(0, 96, 11.3, 12, 9, 0.5, AZUL).caja(0, 101.6, 11.4, 14, 1, 1, ROJO);
    m.caja(-19, 97, 2, 9, 11, 13, '#ffe2bf'); m.add((() => { const g = new T.ConeGeometry(0.7071, 1, 4); g.rotateY(Math.PI / 4); return g; })(), '#d9694a', -19, 104.6, 2, 0, 0, 0, 10.6, 4.4, 14.8);
    for (const x of [-10, 10]) for (const s of [-1, 1]) m.caja(x, 101, s * 11.1, 3, 4, 0.3, luz('#ffcf74'));
    for (const z of [-5, 5]) for (const s of [-1, 1]) m.caja(s * 15.1, 101, z, 0.3, 4, 3, luz('#ffcf74'));
    m.cil(11, 113, -8, 0.3, 0.4, 9, MAD, 6).bola(11, 118, -8, 0.9, luz('#ff9b4a')); // baliza
    for (let k = 0; k < 4; k++) m.caja(-9 + k * 4.2, 93.5, 15 + (k % 2) * 3, 2.6, 2.6, 2.6, ['#c98d5b', '#d9a36a', '#b97d52'][k % 3], k);
    m.cil(20, 97, -6, 3.4, 3.4, 11, '#7fb3ae', 14).cil(20, 103, -6, 0.5, 3.6, 2, '#5c938f', 14);
    m.barra([-15, 109, 11], [-30, 92, 32], 0.15, MAD); m.pista(...l.p, 13); m.banderin(l.p[0] + 12, 92, l.p[2] + 8, 9, ROJO);
    sCaja(0, 100, 0, 30, 17, 22); sCaja(-19, 98, 2, 10, 14, 14); sCil(20, 92, -6, 104, 4);
  },
  faro(m, l, { esc }) {
    const [x, y, z] = [940, 74, -740]; m.cil(x, y + 3, z, 11, 12, 6, '#e9c79a', 20);
    for (let k = 0; k < 7; k++) m.cil(x, y + 10.5 + k * 9, z, 7.6 - (k + 1) * 0.42, 7.6 - k * 0.42, 9, k % 2 ? ROJO : PARED, 22);
    m.cil(x, y + 70, z, 7, 5, 1.6, AZUL, 20).cil(x, y + 75, z, 3.4, 3.4, 8, luz('#ffdf8c'), 14).cil(x, y + 81, z, 0.3, 5, 5, ROJO, 20).bola(x, y + 84.5, z, 0.8, ORO);
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; m.cil(x + Math.cos(a) * 6.4, y + 72.5, z + Math.sin(a) * 6.4, 0.15, 0.15, 3.4, PARED, 4); } m.toro(x, y + 74, z, 6.4, 0.16, PARED, Math.PI / 2);
    m.casa(x - 20, y - 1, z + 6, 15, 10, 9, 0.5); m.pista(...l.p, 12); sCil(x, y, z, y + 84, 7.5); sEsf(x - 20, y + 4, z + 6, 9);
    const haz = new T.Mesh(hazGeo(1, 26, 620), materialLuz('#ffdf9a', { fuerza: 0.5 })), g = new T.Group(); haz.rotation.z = -Math.PI / 2; g.position.set(x, y + 75, z); g.add(haz); const h2 = haz.clone(); h2.rotation.z = Math.PI / 2; g.add(h2); esc.add(g); anim.push(t => g.rotation.y = t * 0.35);
  },
  molinos(m, l, { esc, mat }) {
    m.pista(...l.p, 13); const r = azar(5);
    for (const [x, z, e] of [[-842, -985, 1.2], [-800, -1052, 1], [-705, -1005, 1.1], [-738, -888, 0.95], [-862, -905, 1.05]]) {
      const y = altura(x, z) - 1, h = 24 * e; m.cil(x, y + h / 2, z, 5 * e, 7.4 * e, h, PARED, 18).cil(x, y + h + 3.4 * e, z, 0.2, 6 * e, 7 * e, '#c9583f', 18).caja(x, y + 4, z + 7 * e, 3, 7, 1, AZUL);
      for (let k = 0; k < 3; k++) m.caja(x, y + h * (0.45 + k * 0.17), z + (6.6 - k * 0.5) * e, 1.4, 2, 0.6, luz('#ffcf74'));
      sCil(x, y, z, y + h + 6, 7 * e);
      const a = new Molde(); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; a.caja(Math.cos(an) * 9 * e, Math.sin(an) * 9 * e, 0, 17 * e, 0.4, 0.4, MAD, 0, 0, an); a.add(new T.BoxGeometry(11 * e, 3.2 * e, 0.15), k % 2 ? CREMA : '#ef9a78', Math.cos(an) * 10.5 * e - Math.sin(an) * 1.8 * e, Math.sin(an) * 10.5 * e + Math.cos(an) * 1.8 * e, 0, 0, 0, an); }
      const am = a.malla(mat); am.position.set(x, y + h + 1, z + 7.6 * e); esc.add(am); const v = 0.5 + r() * 0.4; anim.push(t => am.rotation.z = t * v);
    }
  },
  dedos(m, l) {
    const P = [[1560, 560, 40, 172], [1440, 600, 30, 238], [1610, 420, 27, 205], [1400, 430, 34, 150], [1520, 690, 24, 128]];
    P.forEach(([x, z, r, h], i) => {
      const g = soldar(new T.CylinderGeometry(1, 1.25, 1, 22, 16)), p = g.attributes.position;
      for (let k = 0; k < p.count; k++) { const a = p.getX(k), y = p.getY(k), c = p.getZ(k), w = 1 + (ruido3(a * 1.7, y * 7, c * 1.7, i) - 0.5) * 0.55 - Math.sin((y + 0.5) * 3.1) * 0.13; p.setX(k, a * w); p.setZ(k, c * w); }
      g.computeVertexNormals(); m.add(g, (a, y, c) => y > 0.47 ? '#93a84e' : Math.sin(y * 42 + a) > 0.1 ? '#dd9f74' : '#bd7868', x, h / 2, z, 0, 0, 0, r, h, r); sCil(x, -5, z, h - 1, r * 1.02);
      const q = azar(i); if (i) for (let k = 0; k < 9; k++) { const a = q() * TAU, d = q() * r * 0.7; m.pino(x + Math.cos(a) * d, h - 1, z + Math.sin(a) * d, 9 + q() * 6, k); }
    });
    m.cil(1560, 173, 560, 17, 20, 6, '#b9776a', 20).pista(...l.p, 15);
    // arco
    const g = soldar(new T.TorusGeometry(1, 0.2, 12, 30, Math.PI)), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = p.getX(k), b = p.getY(k), c = p.getZ(k), w = 1 + (ruido3(a * 4, b * 4, c * 4, 3) - 0.5) * 0.22; p.setXYZ(k, a * w, b * w, c * w * 1.15); } g.computeVertexNormals();
    const [ax, ay, az] = [1470, 62, 430], R = 78; m.add(g, (a, b) => b > 1.02 ? '#93a84e' : Math.sin(b * 22) > 0 ? '#dd9f74' : '#c27d6c', ax, ay - 10, az, 0, 0.6, 0, R, R * 1.15, R);
    for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI, c = Math.cos(a) * R; sEsf(ax + c * Math.cos(0.6), ay - 10 + Math.sin(a) * R * 1.15, az - c * Math.sin(0.6), 16); }
  },
  brasa(m, l, { esc, nube }) {
    m.pista(...l.p, 13).casa(-1540, 261, 792, 12, 9, 8, 0.3, '#ffe2bf').banderin(-1575, 262, 772, 9, ROJO); sEsf(-1540, 265, 792, 8);
    const g = nubeGeo(3), mt = nube.clone(); mt.uniforms = { ...nube.uniforms, uOsc: { value: 0.35 } }; const H = new T.InstancedMesh(g, mt, 9), M = new T.Matrix4(), Q = new T.Quaternion(); H.frustumCulled = false; esc.add(H);
    anim.push(t => { for (let i = 0; i < 9; i++) { const f = (t * 0.018 + i / 9) % 1, s = (14 + f * 60) * Math.sin(Math.min(1, f * 5) * 1.57) * paso01(1, 0.75, f); H.setMatrixAt(i, M.compose(new T.Vector3(-1700 + f * f * 420, 400 + f * 620, 500 + f * 160 + Math.sin(i * 4) * 20), Q.setFromAxisAngle(new T.Vector3(0, 1, 0), i), new T.Vector3(s, s, s))); } H.instanceMatrix.needsUpdate = true; });
  },
  naufragio(m, l) {
    m.pista(...l.p, 14); const o = new Molde(), L = 92;
    { const g = soldar(new T.BoxGeometry(1, 1, 1, 14, 5, 5)), p = g.attributes.position; for (let k = 0; k < p.count; k++) { let x = p.getX(k), y = p.getY(k), z = p.getZ(k); const a = x * 2, pr = a > 0.35 ? 1 - Math.pow((a - 0.35) / 0.65, 2) * 0.97 : 1 - Math.pow(Math.max(0, -a - 0.7), 2) * 2; p.setXYZ(k, x + (y > 0 && a > 0.5 ? (a - 0.5) * 0.10 : 0), y + Math.pow(Math.abs(a), 3) * 0.16 * (y > 0 ? 1 : 0.3), z * pr * (y > 0 ? 1 : 0.62 + 0.3 * (y + 0.5))); } g.computeVertexNormals();
      o.add(g, (x, y) => y < -0.22 ? '#b5483a' : y < 0.30 ? (Math.sin(x * 60) > 0.86 ? '#b0725a' : '#28495f') : CREMA, 0, 0, 0, 0, 0, 0, L, 20, 20); }
    o.caja(-26, 15, 0, 17, 13, 14, PARED).caja(-26, 22.5, 0, 20, 1.4, 17, '#e9c79a').caja(-26, 26, 0, 11, 6, 10, PARED).cil(-34, 30, 0, 2.6, 3, 14, ROJO, 14).cil(-34, 35, 0, 2.7, 2.7, 3, '#28384c', 14);
    for (let k = 0; k < 5; k++) o.caja(-17.4, 17, -5 + k * 2.5, 0.3, 2, 1.5, luz('#ffcf74'));
    for (const [x, c] of [[-4, '#d9694a'], [9, '#4f9c96'], [22, '#f0b64a']]) for (let k = 0; k < 2; k++) o.caja(x, 11.5, -4 + k * 8, 11, 5, 6.5, k ? c : tono(c, 0.85));
    o.cil(2, 22, 0, 0.4, 0.6, 24, MAD, 6).cil(28, 22, 0, 0.4, 0.5, 22, MAD, 6).barra([2, 34, 0], [44, 12, 0], 0.15, MAD).barra([2, 34, 0], [-26, 30, 0], 0.15, MAD);
    const g = o.malla(null).geometry; m.add(Object.assign(g, {}), () => [0, 0, 0], 0, 0, 0); // se recolorea abajo
    const n = o.p.length / 3, base = m.c.length - n * 3; for (let k = 0; k < n * 3; k++) m.c[base + k] = o.c[k];
    const R = new T.Matrix4().compose(new T.Vector3(330, 257, -2070), new T.Quaternion().setFromEuler(new T.Euler(0.12, 0.35, 0.10, 'YXZ')), new T.Vector3(1, 1, 1)), v = new T.Vector3(), b3 = m.p.length - n * 3, N = new T.Matrix3().getNormalMatrix(R);
    for (let k = 0; k < n; k++) { v.fromArray(m.p, b3 + k * 3).applyMatrix4(R).toArray(m.p, b3 + k * 3); v.fromArray(m.n, b3 + k * 3).applyMatrix3(N).toArray(m.n, b3 + k * 3); }
    for (const [x, r, y] of [[-34, 13, 4], [-20, 13, 6], [-5, 11, 2], [10, 11, 2], [25, 11, 2], [38, 8, 2]]) { v.set(x, y, 0).applyMatrix4(R); sEsf(v.x, v.y, v.z, r); }
    for (let k = 0; k < 7; k++) m.roca(300 + k * 11, 246, -2062 + Math.sin(k * 3) * 9, 8, 6, 8, '#d69a72', k, { s: 10, t: 8 });
  },
  ojo(m, l, { esc, nube }) {
    const [x, y, z] = l.p; islaFlotante(m, x, y - 9, z, 66, 62, 5); m.pista(x, y, z, 14); m.caja(x + 30, y + 5, z - 22, 12, 11, 10, '#ffe2bf', 0.4).caja(x + 30, y + 11, z - 22, 14, 1, 12, '#c9583f', 0.4); sEsf(x + 30, y + 5, z - 22, 8);
    for (let k = 0; k < 7; k++) m.cipres(x - 30 + k * 4, y - 1, z + 30 - Math.abs(k - 3) * 3, 13 + k % 3 * 3, k); m.cil(x + 22, y + 16, z - 10, 0.3, 0.5, 34, MAD, 6).bola(x + 22, y + 34, z - 10, 1.2, luz('#ff9b4a'));
    const mt = nube.clone(); mt.uniforms = { ...nube.uniforms, uOsc: { value: 1 }, uRayo: { value: 0 } }; const N = 130, I = new T.InstancedMesh(nubeGeo(1), mt, N), r = azar(91), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = TORMENTA;
    for (let i = 0; i < N; i++) { const a = r() * TAU, h = r(), d = s.r + (r() - 0.5) * s.a * 1.5 + h * 50, k = 62 + r() * 60; I.setMatrixAt(i, M.compose(new T.Vector3(s.x + Math.cos(a) * d, s.y0 + h * (s.y1 - s.y0), s.z + Math.sin(a) * d), q.setFromEuler(e.set(r() * 0.6, r() * 6, r() * 0.6)), new T.Vector3(k * 1.25, k, k * 1.25))); } I.frustumCulled = false; esc.add(I);
    let sig = 2; anim.push((t, dt) => { mt.uniforms.uRayo.value *= Math.exp(-dt * 7); if (t > sig) { mt.uniforms.uRayo.value = 1; sig = t + 0.1 + Math.random() ** 2 * 7; I.userData.trueno = t; } }); esc.userData.rayo = mt.uniforms.uRayo;
  },
  escalera(m, l) {
    const P = [[-380, 430, -2080, 46], [-560, 620, -2290, 40], [-760, 800, -2130, 50], [-940, 985, -2330, 42], [-820, 1180 - 12, -2260, 78]];
    P.forEach(([x, y, z, r], i) => { const alto = r * 1.05; islaFlotante(m, x, y - sueloFlot(alto), z, r, alto, i + 11); const q = azar(i + 3); if (i < 4) for (let k = 0; k < 7; k++) { const a = q() * TAU, d = q() * r * 0.6; (k % 2 ? m.pino(x + Math.cos(a) * d, y - 1, z + Math.sin(a) * d, 9 + q() * 6, k) : m.cipres(x + Math.cos(a) * d, y - 1, z + Math.sin(a) * d, 12 + q() * 6, k)); }
      const g = new T.Vector3(x, y - alto * 0.9, z); for (let k = 0; k < 4; k++) m.roca(x + (q() - 0.5) * r * 2.4, y - 10 - q() * r, z + (q() - 0.5) * r * 2.4, 3 + q() * 5, 3 + q() * 4, 3 + q() * 5, '#d69a72', k, { s: 9, t: 7 }); void g; });
    const [x, y, z] = l.p; m.pista(x, y, z, 15); m.cil(x - 26, y - 4, z - 26, 15, 17, 18, '#e9c79a', 8); // mirador
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; m.cil(x - 26 + Math.cos(a) * 12, y + 13, z - 26 + Math.sin(a) * 12, 1, 1.2, 17, PARED, 8); } m.cil(x - 26, y + 22, z - 26, 14, 14, 2, PARED, 16).add(new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2), '#4f9c96', x - 26, y + 23, z - 26, 0, 0, 0, 13).bola(x - 26, y + 36.5, z - 26, 1, ORO); sCil(x - 26, y - 5, z - 26, y + 34, 15);
    for (let k = 0; k < 9; k++) m.cipres(x + 20 + k * 4.4, y - 1, z + 34 - k * 5, 12 + k % 3 * 4, k);
  },
  cirro(m, l) {
    const [x, y, z] = l.p, cz = z - 30; m.cil(x, y - 3, cz, 62, 54, 5, '#c98d5b', 28).cil(x, y - 0.6, cz, 62.5, 62.5, 1, CREMA, 28).cil(x, y - 9, cz, 30, 12, 9, MAD, 16);
    sCil(x, y - 9, cz, y - 0.2, 62); m.pista(x, y, z, 13);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3, bx = x + Math.cos(a) * 66, bz = cz + Math.sin(a) * 66; m.globo(bx, y - 62, bz, 33, ['#e4502f', '#2aa7a0', '#f0b64a'][k % 3], CREMA); sEsf(bx, y - 62, bz, 33); for (let j = 0; j < 4; j++) { const b = j / 4 * TAU; m.barra([bx + Math.cos(b) * 14, y - 32, bz + Math.sin(b) * 14], [x + Math.cos(a) * 52 + Math.cos(b) * 4, y - 3, cz + Math.sin(a) * 52 + Math.sin(b) * 4], 0.3, '#6b5444', 4); } }
    m.caja(x - 36, y + 7, cz + 4, 20, 14, 18, PARED, 0.5).caja(x - 36, y + 14.5, cz + 4, 23, 1.4, 21, ROJO, 0.5); sEsf(x - 36, y + 7, cz + 4, 13);
    for (let k = -1; k <= 1; k++) m.caja(x - 36 + k * 5 + 4.4, y + 8, cz + 4 + 8 - k * 2.6, 2.6, 4, 0.5, luz('#ffcf74'), 0.5);
    m.cil(x + 38, y + 10, cz - 8, 7, 7, 20, '#7fb3ae', 16).bola(x + 38, y + 20, cz - 8, 7, '#5c938f', 4).cil(x, y + 6.5, z - 60, 12, 15, 13, '#e9c79a', 10); sCil(x + 38, y, cz - 8, y + 24, 7.5); sCil(x, y, z - 60, y + 12.6, 14);
    m.cil(x - 46, y + 20, cz - 18, 0.4, 0.7, 40, MAD, 6).bola(x - 46, y + 41, cz - 18, 1.5, luz('#ff9b4a')); for (let k = 0; k < 3; k++) m.toro(x - 46, y + 26 + k * 5, cz - 18, 3.4 - k * 0.6, 0.2, CREMA, Math.PI / 2, 0, 0, 5, 16);
    for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; m.cil(x + Math.cos(a) * 61, y + 1.4, cz + Math.sin(a) * 61, 0.2, 0.2, 3, CREMA, 4); } m.toro(x, y + 2.9, cz, 61, 0.18, CREMA, Math.PI / 2, 0, 0, 4, 48);
  },
  vuelo801(m, l) {
    const [x, y, z] = l.p, a = x + 2, b = y + 2, c = z - 48; // fuselaje a lo largo de X
    m.add(new T.CapsuleGeometry(8, 74, 8, 20), (p, q, r) => r > 0 && r < 4 && Math.abs(p) > 5 && Math.abs(Math.sin(q * 1.1)) > 0.55 && Math.abs(q) < 34 ? luz('#ffdf9a') : p < -2.5 ? '#2f6f86' : Math.abs(p + 1.6) < 1 ? ROJO : CREMA, a, b, c, 0, 0, Math.PI / 2);
    m.caja(a - 4, b - 3, c, 17, 1.2, 104, '#dfe3d6').caja(a + 42, b + 1, c, 9, 0.8, 34, '#dfe3d6').caja(a + 43, b + 13, c, 10, 18, 1, AZUL, 0, 0, -0.25); for (const s of [-1, 1]) m.cil(a - 8, b - 7, c + s * 24, 3.4, 2.8, 13, ROJO, 16, 0, 0, Math.PI / 2);
    for (let k = -3; k <= 3; k++) sEsf(a + k * 12, b, c, 9); sCaja(a - 4, b - 3, c, 17, 2, 104); sCaja(a + 43, b + 12, c, 10, 20, 3);
    m.caja(x, y - 2.2, z, 34, 3.5, 34, '#c98d5b').pista(x, y, z, 13); sCaja(x, y - 2, z, 34, 4, 34);
    for (const [gx, gz, r, h, c1] of [[a - 34, c, 30, 96, '#e4502f'], [a + 2, c - 30, 33, 118, '#f0b64a'], [a + 4, c + 30, 32, 104, '#2aa7a0'], [a + 38, c, 29, 92, '#ef9a78'], [x, z + 6, 24, 74, '#4a7fa8']]) { m.globo(gx, b + h, gz, r, c1, CREMA, b + 3); sEsf(gx, b + h, gz, r); }
  },
  globos(m, l) {
    const [x, y, z] = l.p, r = azar(31), cs = ['#e4502f', '#2aa7a0', '#f0b64a', '#ef9a78', '#4a7fa8', '#8f5f9a', '#fff0d2']; m.cil(x, y - 2, z, 24, 18, 4, '#c98d5b', 18).pista(x, y, z, 14); sCil(x, y - 4, z, y, 23); m.globo(x, y + 78, z, 30, '#e4502f', CREMA, y); sEsf(x, y + 78, z, 30);
    for (let k = 0; k < 46; k++) { const a = r() * TAU, d = 75 + r() * 260, s = 7 + r() * r() * 30, gx = x + Math.cos(a) * d, gz = z + Math.sin(a) * d, gy = y + (r() - 0.35) * 240; m.globo(gx, gy, gz, s, cs[k % 7], cs[(k * 3 + 2) % 7], s > 14 ? gy - s * 2.3 : null, 6, s * 0.18); if (s > 14) m.caja(gx, gy - s * 2.45, gz, s * 0.45, s * 0.34, s * 0.45, MAD); else m.cil(gx, gy - s * 2, gz, 0.12, 0.12, s * 1.9, CREMA, 3); sEsf(gx, gy, gz, s); }
  },
  ciudad(m, l, { esc, mat }) {
    const [x, y, z] = l.p, r = azar(12), plat = (px, py, pz, R) => { m.cil(px, py - 3, pz, R, R * 0.9, 6, '#d6a878', 8).cil(px, py + 0.1, pz, R * 0.98, R * 0.98, 0.4, '#f1d9b0', 8).cil(px, py - 14, pz, R * 0.8, R * 0.2, 17, '#a8664f', 8); sCil(px, py - 10, pz, py, R * 0.95); };
    const Ps = [[0, 0, 0, 58], [120, 22, -30, 46], [-112, 34, -46, 48], [58, 46, 108, 42], [-66, -24, 104, 44], [16, 64, -126, 46]];
    Ps.forEach(([a, b, c, R], i) => { const px = x + a, py = y + b, pz = z + c; plat(px, py, pz, R);
      if (i) { const ang = Math.atan2(c, a), d = Math.hypot(a, c), A = [x + Math.cos(ang) * 54, y, z + Math.sin(ang) * 54], B = [x + Math.cos(ang) * (d - R * 0.9), py, z + Math.sin(ang) * (d - R * 0.9)]; for (const s of [-2.4, 2.4]) { const ox = -Math.sin(ang) * s, oz = Math.cos(ang) * s; m.barra([A[0] + ox, A[1], A[2] + oz], [B[0] + ox, B[1], B[2] + oz], 1.1, MAD); } for (let k = 0; k <= 10; k++) { const t = k / 10; m.caja(mezcla(A[0], B[0], t), mezcla(A[1], B[1], t) + 0.6, mezcla(A[2], B[2], t), 2, 0.8, 7, '#e9c79a', -ang); } }
      const n = i ? 10 : 9; for (let k = 0; k < n; k++) { const q = k / n * TAU + 0.35, d = R * 0.74, hx = px + Math.cos(q) * d, hz = pz + Math.sin(q) * d, h = 13 + r() * 24, w = 10 + r() * 3; if (!i && Math.sin(q) > 0.55) continue;
        m.casa(hx, py, hz, w, w * 0.9, h, -q + Math.PI / 2, ['#fff3dc', '#ffdcb8', '#f3c4a4', '#d9ecd9'][k % 4], ['#d9694a', '#4f9c96', '#c9583f'][(k + i) % 3], k + i * 9); for (let f = 0; f < h / 7 - 1; f++) for (const s of [-1, 1]) m.caja(hx - Math.cos(q) * w * 0.47 - Math.sin(q) * s * w * 0.26, py + 4 + f * 6.4, hz - Math.sin(q) * w * 0.47 + Math.cos(q) * s * w * 0.26, 1, 2.6, 1.7, r() < 0.6 ? luz('#ffcf74') : '#3d6f86', -q); sCil(hx, py, hz, py + h + 4, w * 0.62); }
      for (let g = 0; g < 3; g++) { const q = g / 3 * TAU + i, gr = 21 + r() * 6, gx = px + Math.cos(q) * R * 0.95, gz = pz + Math.sin(q) * R * 0.95, gy = py + 92 + r() * 44; m.globo(gx, gy, gz, gr, ['#e4502f', '#2aa7a0', '#f0b64a', '#ef9a78'][(g + i) % 4], CREMA); sEsf(gx, gy, gz, gr); m.barra([gx, gy - gr * 1.1, gz], [px + Math.cos(q) * R * 0.9, py, pz + Math.sin(q) * R * 0.9], 0.35, '#6b5444', 4); } });
    { const px = x + 16, py = y + 64, pz = z - 126; m.cil(px, py + 24, pz, 9, 11, 48, PARED, 8).cil(px, py + 55, pz, 7, 7, 14, '#ffdcb8', 8).cil(px, py + 70, pz, 0.3, 9.5, 18, '#4f9c96', 8).bola(px, py + 80, pz, 1.4, ORO); for (let k = 0; k < 4; k++) m.cil(px + Math.sin(k * 1.571) * 7.4, py + 54, pz + Math.cos(k * 1.571) * 7.4, 3.6, 3.6, 0.5, luz('#fff0c0'), 18, Math.PI / 2, k * 1.571, 0); sCil(px, py, pz, py + 74, 11); }
    m.pista(x, y, z, 14); const M = new Molde(); for (let k = 0; k < 60; k++) { const t = k / 60; M.caja(x - 50 + t * 100, y + 27 - Math.sin(t * Math.PI) * 7, z - 8 + Math.sin(t * 9) * 2, 1.5, 2, 0.1, ['#e4502f', CREMA, '#f0b64a', '#2aa7a0'][k % 4], 0.2, 0, 0); } esc.add(M.malla(mat, false));
  },
  hangar(m, l) {
    const [x, y, z] = l.p; m.caja(x, y - 2.5, z, 78, 5, 92, '#c98d5b').caja(x, y + 0.05, z, 75, 0.3, 89, '#e6d2ac'); for (let k = -4; k <= 4; k++) m.caja(x, y + 0.25, z + k * 10, 1.4, 0.2, 5, ROJO); sCaja(x, y - 2.5, z, 78, 5, 92);
    const g = new T.CylinderGeometry(27, 27, 44, 24, 1, true, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); g.rotateZ(Math.PI); // semicilindro
    for (const s of [1, 0.965]) { const h = new T.TorusGeometry(27 * s, 0.9, 6, 26, Math.PI); for (let k = 0; k < 6; k++) m.add(h, k % 2 ? '#2f6f86' : '#3f8a94', x, y, z - 40 + k * 8.8); }
    for (let k = 0; k < 14; k++) { const a = (k + 0.5) / 14 * Math.PI; m.caja(x + Math.cos(a) * 26.6, y + Math.sin(a) * 26.6, z - 18, 6.2, 0.8, 45, k % 3 ? '#4f9c96' : CREMA, 0, 0, a - Math.PI / 2); sCaja(x + Math.cos(a) * 27, y + Math.sin(a) * 27, z - 18, 5, 5, 45); } void g;
    for (let k = 0; k < 5; k++) m.caja(x - 16 + k * 8, y + 4 + k % 2 * 3, z - 38, 6, 8, 3, ['#c98d5b', '#d9a36a', AZUL][k % 3]); m.pista(x, y + 0.2, z + 22, 13);
    for (const [a, c] of [[-44, -40], [44, -40], [-44, 40], [44, 40]]) { m.globo(x + a, y + 84, z + c, 25, '#2f6f86', '#f0b64a', y); sEsf(x + a, y + 84, z + c, 25); }
  },
  hielo(_, l, c, m) {
    const [x, y, z] = l.p, cz = z - 26, w = '#d9f4ff'; _.cil(x, y - 2, cz, 52, 46, 4, '#8fb9d6', 9).cil(x, y + 0.05, cz, 50, 50, 0.3, '#e9fbff', 9); sCil(x, y - 6, cz, y, 51); const r = azar(8);
    m.roca(x, y - 26, cz, 56, 66, 56, (a, b) => b > 0 ? '#e6f9ff' : '#8fd0ee', 3, { plana: true, aspereza: 0.28, s: 15, t: 10 });
    for (let k = 0; k < 15; k++) { const a = k / 15 * TAU, d = 45 + r() * 9; if (Math.sin(a) < -0.86) continue; cristal(m, x + Math.cos(a) * d, y + 6 + r() * 8, cz + Math.sin(a) * d, 4 + r() * 4, 20 + r() * 26, Math.sin(a) * 0.35, -Math.cos(a) * 0.35, k % 2 ? w : '#a9def8'); }
    _.pista(x, y, z + 2, 13, '#eefbff', '#2a7fb8').cil(x, y + 6.5, z - 60, 11, 15, 13, '#b8dbee', 9); sCil(x, y, z - 60, y + 12.6, 14);
    _.cil(x - 30, y + 17, cz + 2, 4, 6, 34, '#f4fbff', 12).cil(x - 30, y + 37, cz + 2, 3, 3, 6, luz('#aef2ff'), 12).cil(x - 30, y + 42, cz + 2, 0.2, 4.6, 5, '#2a7fb8', 12).caja(x + 30, y + 6, cz + 2, 16, 12, 14, '#f4fbff', 0.4).caja(x + 30, y + 12.5, cz + 2, 18, 1.4, 16, '#2a7fb8', 0.4).caja(x + 28, y + 6, cz + 9.5, 6, 4, 0.4, luz('#ffdf9a'), 0.4); sCil(x - 30, y, cz + 2, y + 44, 6); sEsf(x + 30, y + 6, cz + 2, 11);
  },
  duendes(m, l, { esc }, h) {
    const [x, y, z] = l.p; h.roca(x, y - 9, z, 34, 40, 34, (a, b) => b > 0 ? '#eefbff' : '#8fb4e6', 6, { plana: true, aspereza: 0.25, s: 16, t: 11 }); sCil(x, y - 14, z, y, 30); m.pista(x, y, z, 14, '#ffeef0', '#c03a5a');
    for (let k = 0; k < 6; k++) cristal(h, x + Math.cos(k) * 29, y + 4, z + Math.sin(k) * 29, 3, 14 + k * 2, Math.sin(k) * 0.4, -Math.cos(k) * 0.4, '#ffd3e0');
    const r = azar(44); for (let k = 0; k < 11; k++) { // medusas de luz
      const g = new T.Group(), a = k / 11 * TAU, d = 190 + r() * 330, e = 0.8 + r() * 1.1, mt = materialLuz('#ff2f45', { fuerza: 0, eje: 1 }), mc = materialLuz('#ff8aa0', { fuerza: 0, eje: 0 });
      for (let j = 0; j < 26; j++) { const q = r() * TAU, w = 6 + r() * 18, t = new T.Mesh(hazGeo(1.5, 0.15, 90 + r() * 170), mt); t.position.set(Math.cos(q) * w, -4, Math.sin(q) * w); t.rotation.set(Math.PI - Math.sin(q) * 0.012 * w, 0, -Math.cos(q) * 0.012 * w); g.add(t); if (j % 2) { const s = new T.Mesh(hazGeo(1.3, 0.1, 40 + r() * 70), mt); s.position.set(Math.cos(q) * w * 0.8, 4, Math.sin(q) * w * 0.8); s.rotation.set(Math.sin(q) * 0.028 * w, 0, -Math.cos(q) * 0.028 * w); g.add(s); } }
      const c = new T.Mesh(new T.SphereGeometry(30, 18, 8, 0, TAU, 0, 1.5), mc); c.scale.y = 0.42; { const u = c.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } g.add(c); g.position.set(x + Math.cos(a) * d, y + 60 + (r() - 0.5) * 170, z + Math.sin(a) * d); g.scale.setScalar(e); g.traverse(o => o.frustumCulled = false); esc.add(g);
      let b = 0, sig = r() * 5; anim.push((t, dt) => { b *= Math.exp(-dt * 1.3); if (t > sig) { b = 1; sig = t + 1.5 + Math.random() * 5; } const p = 0.16 + b * (0.9 + 0.3 * Math.sin(t * 41)); mt.uniforms.uF.value = p * 0.6; mc.uniforms.uF.value = p * 0.4; g.visible = true; });
    }
  },
  helado(m, l, c, h) {
    const [x, y, z] = l.p; h.roca(x, y - 12, z - 10, 62, 58, 54, (a, b) => b > 0 ? '#e6f9ff' : '#86c4ea', 9, { plana: true, aspereza: 0.3, s: 18, t: 12 }); sCil(x, y - 26, z - 10, y, 52); m.pista(x + 8, y, z + 12, 13, '#eefbff', '#2a7fb8');
    const P = [[0, -46], [9, -42], [11, -24], [11.5, 0], [10.5, 22], [7, 40], [2.5, 52], [0.2, 57]]; const o = { x: x - 18, y: y + 24, z: z - 26 };
    m.perfil(o.x, o.y, o.z, P, (a, b, q) => b > 34 ? ROJO : b > 14 && b < 20 ? ROJO : Math.floor((Math.atan2(a, q) / Math.PI + 1) * 4) % 2 && b < -22 ? '#28495f' : '#f1ead8', 26, 0.25, 0, -0.5).cil(o.x - 22, o.y - 42, o.z - 11, 6, 9, 12, '#28384c', 18, 0.25, 0, -0.5);
    for (let k = -3; k <= 4; k++) sEsf(o.x + Math.sin(0.5) * k * 12, o.y + Math.cos(0.5) * k * 12, o.z + k * 2.6, 12.5); const r = azar(6); for (let k = 0; k < 20; k++) { const t = r() * 1.3 - 0.9; cristal(h, o.x + t * 24 + (r() - 0.5) * 22, o.y + t * 40 - 4, o.z + (r() - 0.5) * 20, 3 + r() * 4, 14 + r() * 20, (r() - 0.5) * 1.6, (r() - 0.5) * 1.8, k % 2 ? '#d9f4ff' : '#a9def8'); }
  },
  catedral(m, l, c, h) {
    const [x, y, z] = l.p; h.roca(x, y - 12, z, 104, 74, 104, (a, b) => b > 0 ? '#eafaff' : '#7fbde8', 13, { plana: true, aspereza: 0.24, s: 22, t: 14 }); sCil(x, y - 30, z, y, 90); m.pista(x, y, z, 15, '#eefbff', '#2a7fb8');
    for (let f = -3; f <= 3; f++) for (const s of [-1, 1]) { const pz = z + f * 24, alt = 92 - Math.abs(f) * 7; h.cil(x + s * 42, y + alt * 0.33, pz, 3.4, 5.4, alt * 0.7, '#cdefff', 6); sCil(x + s * 42, y, pz, y + alt * 0.66, 5); const N = 7; for (let k = 0; k < N; k++) { const q = t => [x + s * 42 * (1 - t) ** 0.72, y + alt * (0.66 + 0.5 * Math.sin(t * 1.571)), pz]; h.barra(q(k / N), q((k + 1) / N), 2.5 - k * 0.15, '#bfe8ff', 6); } cristal(h, x + s * 58, y + 15, pz, 6, 50 - Math.abs(f) * 4, 0, -s * 0.28, '#a9def8'); }
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; h.barra([x, y + 50, z - 82], [x + Math.cos(a) * 20, y + 50 + Math.sin(a) * 20, z - 82], 0.9, '#d9f4ff'); m.cil(x + Math.cos(a) * 13, y + 50 + Math.sin(a) * 13, z - 82, 4, 4, 0.5, luz(['#ff8aa0', '#ffd27a', '#8af0e0'][k % 3]), 6, Math.PI / 2); } h.toro(x, y + 50, z - 82, 21, 1.5, '#cdefff'); cristal(h, x - 22, y + 20, z - 82, 7, 74, 0, 0); cristal(h, x + 22, y + 20, z - 82, 7, 74, 0, 0);
  },
  sonda(m, l, c, h) {
    const [x, y, z] = l.p; h.roca(x, y - 8, z, 30, 34, 30, (a, b) => b > 0 ? '#eefbff' : '#86a8e0', 17, { plana: true, aspereza: 0.25, s: 15, t: 10 }); sCil(x, y - 12, z, y, 27); m.pista(x, y, z, 13, '#eefbff', '#40276b');
    const o = [x - 4, y + 46, z - 44]; m.cil(...o, 8, 8, 14, '#f0b64a', 8).caja(o[0] - 30, o[1], o[2], 36, 0.7, 13, '#274a86', 0, 0.3).caja(o[0] + 30, o[1], o[2], 36, 0.7, 13, '#274a86', 0, 0.3); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) m.caja(o[0] + s * (15 + k * 6), o[1] + 0.1, o[2], 0.5, 1, 13.4, CREMA, 0, 0.3);
    const g = new T.SphereGeometry(1, 20, 8, 0, TAU, 0, 1.1); m.add(g, CREMA, o[0], o[1] + 22, o[2], Math.PI, 0, 0, 14, 12, 14).cil(o[0], o[1] + 16, o[2], 0.5, 0.5, 20, CREMA, 6).bola(o[0], o[1] + 24, o[2], 1.3, luz('#ff6a5a')); sEsf(...o, 11); sCaja(o[0], o[1], o[2], 100, 4, 13);
  },
};

// ═════ Rampas ═════
function crearRampa(l, esc, mat) {
  const g = new T.Group(), m = new Molde(), a = 0.6, L = 40, c = Math.cos(a), s = Math.sin(a), hi = l.capa === 2, A = hi ? '#8fc3e6' : MAD, B = hi ? '#f4fbff' : ROJO;
  m.cil(0, 0.2, 0, 9, 9.6, 1.6, hi ? '#b8dbee' : '#b98e68', 22);
  for (const x of [-2.2, 2.2]) { m.barra([x, 1, 5], [x, 1 + (L) * s, 5 - L * c], 0.5, B); m.barra([x, 1, 5], [x, 1, -L * c * 0.55], 0.35, A); for (let k = 1; k <= 5; k++) { const t = k / 5, z = 5 - L * c * t, y = 1 + L * s * t; m.barra([x, y, z], [x * 1.3, 1, Math.max(z * 0.62, -8.4)], 0.28, A); } }
  for (let k = 0; k <= 13; k++) { const t = k / 13; m.caja(0, 1 + L * s * t, 5 - L * c * t, 5.4, 0.35, 0.7, k % 2 ? CREMA : A, 0, a); }
  for (const x of [-2.6, 2.6]) m.bola(x, 1 + L * s + 0.8, 5 - L * c, 0.8, luz('#ff9b4a'));
  const malla = m.malla(mat); g.add(malla); g.position.set(...l.rampa); esc.add(g);
  return { g, angulo: a, base: new T.Vector3(...l.rampa), rumbo: 0, pon(r) { this.rumbo = r; g.rotation.y = r; },
    /** Punto del carril: t = 0 abajo, 1 en la punta. */
    punto(t, o) { const z = 1.6 - (L - 2) * c * t, y = 1 + 2.3 + (1.6 * 0 + (L - 2) * s * t) + 2.0; o.set(0, y, z); return o.applyAxisAngle(new T.Vector3(0, 1, 0), this.rumbo).add(this.base); },
    giro(o) { return o.setFromEuler(new T.Euler(a, this.rumbo, 0, 'YXZ')); } };
}

// ═════ Nubes ═════
const cacheNube = {};
function nubeGeo(s) {
  if (cacheNube[s]) return cacheNube[s]; const r = azar(s * 13), m = new Molde(), n = 11;
  for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 1.05, R = (0.62 - d * 0.26) * (0.8 + r() * 0.5), y = (1 - d) * 0.42 * r() + R * 0.30; const g = soldar(new T.IcosahedronGeometry(1, 5)), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), yy = p.getY(k), z = p.getZ(k), w = 1 + (ruido3(x * 2.3 + i, yy * 2.3, z * 2.3, i) - 0.5) * 0.5 + (ruido3(x * 5 + i, yy * 5, z * 5, i + 4) - 0.5) * 0.26; p.setXYZ(k, x * w, yy * w * (yy < 0 ? 0.55 : 1), z * w); } g.computeVertexNormals(); m.add(g, '#fff', Math.cos(a) * d * 1.25, y, Math.sin(a) * d * 0.85, 0, 0, 0, R); }
  const g = m.malla(null).geometry; g.deleteAttribute('color'); return cacheNube[s] = g;
}
function nubes(esc, mt, def) {
  const r = azar(2026), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), listas = [[], [], [], []], V = new T.Vector3();
  const mete = (x, y, z, s, ach = 0.72) => listas[Math.floor(r() * 4)].push(M.compose(V.set(x, y, z), q.setFromEuler(e.set(0, r() * TAU, 0)), new T.Vector3(s * (1 + r() * 0.5), s * ach, s * (1 + r() * 0.3))).clone());
  const dens = def ? def.nubes : 1, sube = def ? def.nubesY || 0 : 0; if (!dens) return;
  const libre = (x, y, z, s) => LUGARES.every(l => Math.hypot(x - l.p[0], (y - l.p[1]) * 1.3, z - l.p[2]) > s * 1.6 + 130) && (!TORMENTA.on || Math.hypot(x - TORMENTA.x, z - TORMENTA.z) > 660);
  for (let i = 0; i < 74 * dens; i++) { const a = r() * TAU, d = 300 + Math.sqrt(r()) * 3500, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 430 + sube + r() * 560, s = 60 + r() * 95; if (!libre(x, y, z, s)) continue; mete(x, y, z, s); for (let k = 0; k < 2; k++) { const s2 = s * (0.35 + r() * 0.4); mete(x + (r() - 0.5) * s * 3.4, y - r() * 16, z + (r() - 0.5) * s * 3.4, s2); } }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * 0.3, d = 4600 + r() * 2200; mete(Math.cos(a) * d, 420 + r() * 240, Math.sin(a) * d, 330 + r() * 260, 1.05); } // torres lejanas
  if (!def) for (let i = 0; i < 15; i++) { const a = r() * TAU, d = r() * 3000, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 1680 + r() * 190, s = 70 + r() * 110; if (libre(x, y, z, s)) mete(x, y, z, s, 0.95); } // cúmulos que asoman
  listas.forEach((l, i) => { if (!l.length) return; const I = new T.InstancedMesh(nubeGeo(i), mt, l.length); l.forEach((m, k) => I.setMatrixAt(k, m)); I.frustumCulled = false; esc.add(I); });
}
function mallaCubierta() { const pos = [0, 0, 0], idx = [], R = 130, A = 150; for (let r = 1; r <= R; r++) for (let a = 0; a < A; a++) { const d = 15000 * Math.pow(r / R, 1.9), an = (a + (r % 2) * 0.5) / A * TAU; pos.push(Math.cos(an) * d, 0, Math.sin(an) * d); } for (let a = 0; a < A; a++) idx.push(0, 1 + (a + 1) % A, 1 + a); for (let r = 0; r < R - 1; r++) for (let a = 0; a < A; a++) { const i = 1 + r * A + a, j = 1 + r * A + (a + 1) % A; idx.push(i, j, i + A, j, j + A, i + A); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g; }

/** Cono de luz con uv.y de 0 (origen) a 1 (final). */
function hazGeo(r0, r1, h) { const g = new T.CylinderGeometry(r1, r0, h, 12, 1, true); g.translate(0, h / 2, 0); return g; }

// ═════ Fauna ═════
function fauna(esc, mat, matD, def) {
  const F = def ? def.fauna : { ballenas: 1, mantas: 1, pajaros: 1, lomo: '#2d5b7c', panza: '#ffeeda', mota: '#6fa6b8' };
  // Ballenas de nubes
  const rutas = [{ cx: 250, cz: -1250, r: 640, y: 720, v: 0.021, f: 0, e: 1 }, { cx: 250, cz: -1250, r: 700, y: 660, v: 0.021, f: -0.17, e: 0.55 }, { cx: -900, cz: 300, r: 800, y: 880, v: -0.016, f: 2, e: 1.25 }];
  if (def) { rutas.length = 0; for (let i = 0; i < (F.ballenas || 0); i++) { const r = azar(def.semilla + i * 7), a = r() * TAU; rutas.push({ cx: Math.cos(a) * 900, cz: Math.sin(a) * 900, r: 500 + r() * 500, y: 620 + r() * 700, v: (0.014 + r() * 0.01) * (r() < 0.5 ? -1 : 1), f: r() * 6, e: 0.6 + r() * 1.1 }); } }
  for (const o of rutas) {
    const g = new T.Group(), m = new Molde(), cu = soldar(new T.SphereGeometry(1, 40, 26)), p = cu.attributes.position;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), t = (z + 1) / 2, w = z > 0 ? Math.pow(1 - z * z, 0.30) * (1 - z * 0.72) / Math.max(0.12, Math.sqrt(1 - z * z)) : 1 + 0.1 * -z; p.setXYZ(k, x * w, y * w * (y < 0 && z < 0.1 ? 1.08 : 0.92) + z * z * 0.12 * (z > 0 ? 1 : 0), z); void t; } cu.computeVertexNormals();
    m.add(cu, (x, y, z) => y < -0.16 - z * 0.12 + Math.sin(x * 26) * 0.02 ? (Math.sin(x * 34) > 0.4 && z < 0.2 ? tono(F.panza, 0.8) : F.panza) : (ruido3(x * 7, y * 7, z * 7, 2) > 0.66 ? F.mota : F.lomo), 0, 0, 0, 0, 0, 0, 17, 15, 58);
    for (const s of [-1, 1]) m.bola(s * 14.6, -1.5, -34, 1.3, '#14202c', 1.3, 1.3).bola(s * 15.2, -1, -34.5, 0.45, luz('#ffffff'));
    m.caja(0, 15.5, 16, 1.2, 6, 9, F.lomo, 0, -0.4); g.add(m.malla(mat));
    const aleta = s => { const a = new Molde(); a.add(new T.SphereGeometry(1, 12, 8), (x, y) => y < -0.1 ? F.panza : F.lomo, s * 16, 0, 5, 0, -s * 0.35, 0, 18, 1.5, 6.5); const k = a.malla(mat); k.position.set(s * 13, -7, -16); g.add(k); return k; }, a1 = aleta(1), a2 = aleta(-1);
    const c = new Molde(); c.add(new T.SphereGeometry(1, 12, 8), F.lomo, 0, 0, 6, 0, 0, 0, 4, 3.2, 14); for (const s of [-1, 1]) c.add(new T.SphereGeometry(1, 12, 8), (x, y) => y < -0.1 ? F.panza : F.lomo, s * 12, 0, 20, 0, s * 0.5, 0, 14, 1.3, 6); const cola = c.malla(mat); cola.position.set(0, 2.2, 47); g.add(cola);
    g.scale.setScalar(o.e); g.traverse(x => x.frustumCulled = false); esc.add(g); const sol = [-38, -14, 10, 34].map(z => { const s = sEsf(0, -1e4, 0, (z > 20 ? 9 : 15) * o.e, { mov: 1 }); s.dz = z * o.e; return s; }); const b = { g, v: new T.Vector3(), r: 62 * o.e }; ballenas.push(b); fotos.push({ id: 'ballena', nombre: def ? 'Ballena de ' + def.nombre : 'Ballena de nubes', p: g.position, r: 55 * o.e }); const D = new T.Vector3();
    anim.push(t => { const a = t * o.v + o.f, s = Math.sign(o.v), y = o.y + Math.sin(t * 0.21 + o.f) * 45; g.position.set(o.cx + Math.cos(a) * o.r, y, o.cz + Math.sin(a) * o.r); D.set(-Math.sin(a) * s, Math.cos(t * 0.21 + o.f) * 0.16, Math.cos(a) * s).normalize(); b.v.copy(D).multiplyScalar(o.r * Math.abs(o.v)); g.rotation.set(Math.asin(D.y), Math.atan2(-D.x, -D.z), 0.08 * s * -1, 'YXZ'); const w = t * 0.9 + o.f; cola.rotation.x = Math.sin(w) * 0.34; a1.rotation.z = Math.sin(w * 0.7) * 0.3 - 0.15; a2.rotation.z = -a1.rotation.z; for (const q of sol) { q.x = g.position.x - D.x * q.dz; q.y = y - D.y * q.dz; q.z = g.position.z - D.z * q.dz; } });
  }
  // Mantas-cometa de la estratosfera
  for (let i = 0; i < (F.mantas ? 9 : 0); i++) { const g = new T.Group(), c = (F.colores || ['#ef9a78', '#f0b64a', '#2aa7a0'])[i % 3], ala = s => { const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -9, s * 20, 1, 3, 0, 0, 9, 0, 0.3, -9, s * 10, 1.4, -5, s * 20, 1, 3], 3)); gg.computeVertexNormals(); const m = new Molde(); m.add(gg, (x, y, z) => Math.abs(x) > 12 ? CREMA : c); const k = m.malla(matD); g.add(k); return k; }, a = ala(1), b = ala(-1), co = new Molde(); co.bola(0, 0, 0, 2.2, CREMA, 1.4, 9); for (let k = 0; k < 9; k++) co.caja(0, 0, 11 + k * 3.4, 2.2 - k * 0.1, 0.2, 1.8, k % 2 ? c : CREMA); g.add(co.malla(mat)); g.traverse(x => x.frustumCulled = false); esc.add(g); const f = i * 0.13, r = 900 + (i % 3) * 55, my = def ? 1250 : 2950; fotos.push({ id: 'manta', nombre: 'Manta cometa', p: g.position, r: 16 }); anim.push(t => { const q = t * 0.045 + f; g.position.set(Math.cos(q) * r - 100, my + Math.sin(t * 0.3 + i) * 30 + (i % 3) * 26, Math.sin(q) * r + 200); g.rotation.set(0, -q - Math.PI, 0.18); a.rotation.z = Math.sin(t * 1.7 + i) * 0.35; b.rotation.z = -a.rotation.z; }); }
  if (F.medusas) medusas(esc, def);
  // Pájaros: delatan las térmicas
  if (F.pajaros && TERMICAS.length) { const N = TERMICAS.length * 9, g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, -1, 4, 1.2, 0.8, 0, 0, 1, 0, 0, -1, 0, 0, 1, -4, 1.2, 0.8], 3)); g.setAttribute('color', new T.Float32BufferAttribute(new Array(18).fill(0.97), 3)); g.computeVertexNormals(); const I = new T.InstancedMesh(g, matD, N), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(); I.frustumCulled = false; esc.add(I);
    anim.push((t, dt, j, ojo) => { I.visible = ojo.y < 2600; if (!I.visible) return; for (let i = 0; i < N; i++) { const c = TERMICAS[Math.floor(i / 9)], k = i % 9, f = (k / 9 + t * 0.006) % 1, a = t * 0.34 + k * 1.9, r = c.r * (0.35 + 0.35 * Math.sin(k * 7)); P.set(c.x + Math.cos(a) * r, mezcla(c.y0 + 60, Math.min(c.y1 - 200, 900), f), c.z + Math.sin(a) * r); I.setMatrixAt(i, M.compose(P, q.setFromEuler(e.set(0, -a - Math.PI, 0.4, 'YXZ')), S.set(1, 0.3 + Math.max(0, Math.sin(t * 6 + k * 2)) * 1.6, 1))); } I.instanceMatrix.needsUpdate = true; }); }
}

// ═════ Corrientes visibles ═════
function corrientes(esc) {
  if (TERMICAS.length) {
  const v = [], uv = [], id = [], nn = []; const mt = materialLuz('#fff2cf', { fuerza: 0.24, eje: 0, trazo: 1 }); // hilos en espiral de las térmicas
  for (const c of TERMICAS) for (let h = 0; h < 3; h++) for (let k = 0; k <= 70; k++) { const t = k / 70, a = t * 9 + h * 2.1, y = mezcla(c.y0, c.y1, t), r = c.r * (0.55 + 0.2 * Math.sin(t * 5 + h)), b = v.length / 3; for (const s of [0, 1]) { v.push(c.x + Math.cos(a) * r, y + s * 20, c.z + Math.sin(a) * r); uv.push(t * 6, 0.08 + s * 0.5); nn.push(Math.cos(a), 0, Math.sin(a)); } if (k < 70) id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(id); const m = new T.Mesh(g, mt); m.frustumCulled = false; esc.add(m); anim.push((t, d, j, o) => m.visible = o.y < 2100);
  }
  // Corriente en chorro: río de cirros
  if (CHORRO.on) { const v = [], uv = [], id = [], nn = []; for (let h = 0; h < 9; h++) for (let k = 0; k <= 200; k++) { const a = k / 200 * TAU, r = CHORRO.r + Math.sin(h * 2.4) * 85 + Math.sin(a * 5 + h) * 14, y = CHORRO.y + Math.cos(h * 2.4) * 62 + Math.sin(a * 7 + h * 2) * 9, b = v.length / 3; for (const s of [0, 1]) { v.push(Math.cos(a) * (r + s * 26), y + s * 6, Math.sin(a) * (r + s * 26)); uv.push(a * 3 + h, 0.05 + s * 0.6); nn.push(0, 1, 0); } if (k < 200) id.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(id); const c = new T.Mesh(g, materialLuz('#d8f6ff', { fuerza: 0.5, eje: 0, trazo: 1 })); c.frustumCulled = false; esc.add(c); }
}

// ═════ Aros de ozono, mantos de hielo y meteoros ═════
function cieloAlto(esc, hielo, mat, def) {
  const g = new T.TorusGeometry(1, 0.055, 8, 40), mt = materialLuz('#58f0d6', { fuerza: 1.15, eje: 0 }); { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 0.1); }
  const cad = def ? def.cadenas : [[[-250, 2080, -500], [300, 2200, -150], [900, 2300, 250], [1300, 2390, 480]], [[1250, 2470, 850], [1000, 2700, 1350], [700, 2920, 1650]], [[100, 3080, 1900], [-500, 3000, 1650], [-1000, 2900, 1250]], [[-1150, 2850, 500], [-800, 3050, -100], [-350, 3250, -250], [50, 3430, 0], [180, 3600, 250]], [[-300, 2100, -1100], [300, 2170, -1400], [850, 2230, -1400]]];
  for (const c of cad) { const cv = new T.CatmullRomCurve3(c.map(p => new T.Vector3(...p))), n = Math.round(cv.getLength() / 170); for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n), d = cv.getTangentAt(i / n); aros.push({ p, d, r: 26, usado: -99 }); } }
  const I = new T.InstancedMesh(g, mt, aros.length), M = new T.Matrix4(), q = new T.Quaternion(), Z = new T.Vector3(0, 0, 1), S = new T.Vector3(); I.frustumCulled = false; esc.add(I);
  anim.push((t, dt, j, o) => { I.visible = !!def || (o.y > 1500 && o.y < 4300); if (!I.visible) return; aros.forEach((a, i) => { const u = t - a.usado, s = a.r * (u < 0.5 ? 1 + u * 1.6 : paso01(6, 8, u)) * (1 + 0.03 * Math.sin(t * 2 + i)); I.setMatrixAt(i, M.compose(a.p, q.setFromUnitVectors(Z, a.d), S.set(s, s, s))); }); I.instanceMatrix.needsUpdate = true; });
  // Mantos noctilucentes
  for (const o of OLAS) { const gg = new T.PlaneGeometry(2, 2, 60, 26), p = gg.attributes.position, u = gg.attributes.uv; gg.rotateX(-Math.PI / 2); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i); p.setXYZ(i, a * o.rx, alturaOla(a, b), b * o.rz); u.setXY(i, a * 3, Math.min(1, (a * a + b * b) * 0.9 + 0.05)); } gg.computeVertexNormals(); for (const [dy, f] of [[0, 0.62], [-9, 0.34]]) { const m = new T.Mesh(gg, materialLuz(dy ? '#3f7fe0' : '#9be4ff', { fuerza: f, eje: -0.35 })); m.position.set(o.x, o.y + dy, o.z); m.rotation.y = o.g; m.frustumCulled = false; esc.add(m); } }
  // Cristales a la deriva
  if (!def || def.cristales) { const m = new Molde(), r = azar(19 + (def ? def.semilla : 0)), cc = def ? def.cristales : ['#cdefff', '#a9def8', '#e6f9ff']; for (let i = 0; i < 90; i++) { const a = r() * TAU, d = 250 + r() * 2200, s = 4 + r() * r() * 26, x = Math.cos(a) * d, y = def ? 420 + r() * 1900 : 3750 + r() * 1700, z = Math.sin(a) * d; if (LUGARES.some(l => Math.hypot(l.p[0] - x, l.p[1] - y, l.p[2] - z) < 150)) continue; for (let k = 0; k < 3; k++) cristal(m, x + (r() - 0.5) * s, y + (r() - 0.5) * s, z + (r() - 0.5) * s, s * 0.35, s * (1.2 + r()), r() * 3, r() * 3, cc[k]); if (s > 9) sEsf(x, y, z, s * 0.8); } const k = m.malla(hielo, false); k.frustumCulled = false; esc.add(k); }
  if (def && !def.meteoros) return;
  // Meteoros
  const N = 26, pie = new Molde(); pie.roca(0, 0, 0, 1, 1, 1, '#7a4a48', 4, { s: 10, t: 8, aspereza: 0.5 }); const piedra = new T.InstancedMesh(pie.malla(null).geometry, mat, N), cg = new T.ConeGeometry(1, 1, 10, 1, true); cg.translate(0, 0.5, 0); const fu = cg.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setY(i, fu.getY(i) * 0.95); const cola = new T.InstancedMesh(cg, materialLuz('#ff9a4a', { fuerza: 1.5, eje: 0, llama: 1 }), N); piedra.frustumCulled = cola.frustumCulled = false; esc.add(piedra, cola);
  for (let i = 0; i < N; i++) meteoros.push({ p: new T.Vector3(0, -1e5, 0), v: new T.Vector3(), r: 3, vida: 0, paso: false });
  const Y = new T.Vector3(0, 1, 0), D = new T.Vector3(), q2 = new T.Quaternion();
  anim.push((t, dt, j) => { const dens = def ? def.meteoros : paso01(4300, 5350, j.y) * paso01(6350, 6000, j.y); piedra.visible = cola.visible = !!def || j.y > 3900; if (!piedra.visible) return; for (let i = 0; i < N; i++) { const m = meteoros[i]; m.vida -= dt; m.p.addScaledVector(m.v, dt); if (m.vida <= 0) { if (Math.random() < dens * dt * 2.2) { const a = Math.random() * TAU, d = Math.random() * 520; m.p.set(j.x + Math.cos(a) * d + 260, j.y + 430 + Math.random() * 120, j.z + Math.sin(a) * d + 300); m.v.set(-70 - Math.random() * 60, -135 - Math.random() * 90, -80 - Math.random() * 60); m.r = 2 + Math.random() * 5; m.vida = 6; m.paso = false; } else if (m.vida < -0.1) m.p.y = -1e5; }
    M.compose(m.p, q.setFromAxisAngle(Y, t * 3 + i), S.setScalar(m.r)); piedra.setMatrixAt(i, M); D.copy(m.v).multiplyScalar(-1).normalize(); M.compose(m.p, q2.setFromUnitVectors(Y, D.lengthSq() > 0.5 ? D : Y), S.set(m.r * 1.5, m.r * 24, m.r * 1.5)); cola.setMatrixAt(i, M); } piedra.instanceMatrix.needsUpdate = cola.instanceMatrix.needsUpdate = true; });
}

// ═════ Combustible y hallazgos ═════
function combustible(esc, mat) {
  const r = azar(505), mete = (x, y, z) => globitos.push({ p: new T.Vector3(x, y, z), usado: -999, f: r() * 6 });
  const R = (DEF ? DEF.rutas : [[0, 1], [1, 3], [1, 6], [3, 4], [6, 7], [5, 7], [2, 6], [7, 8], [8, 9], [8, 10], [9, 12], [12, 11], [11, 13], [13, 14], [14, 15], [13, 15], [15, 16], [16, 17]]).map(([a, b]) => [LUGARES[a], LUGARES[b]]);
  for (const [a, b] of R) { if (!a || !b) continue; const n = a.capa === 2 ? 3 : 2; for (let k = 1; k <= n; k++) { const t = k / (n + 1); let x = mezcla(a.p[0], b.p[0], t) + (r() - 0.5) * 140, z = mezcla(a.p[2], b.p[2], t) + (r() - 0.5) * 140, y = mezcla(a.p[1], b.p[1], t) + 60 + Math.sin(t * Math.PI) * 120; y = Math.max(y, altura(x, z) + 70); mete(x, y, z); } }
  const m = new Molde(); m.globo(0, 6, 0, 3.6, '#e4502f', CREMA, null, 4).cil(0, -2.4, 0, 1.7, 1.7, 3.8, '#2f6f86', 12).cil(0, -2.4, 0, 1.8, 1.8, 0.7, '#f0b64a', 12).barra([0, 2, 0], [0, -0.5, 0], 0.12, MAD);
  const I = new T.InstancedMesh(m.malla(null).geometry, mat, globitos.length), M = new T.Matrix4(), q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), S = new T.Vector3(), P = new T.Vector3(); I.frustumCulled = false; esc.add(I);
  anim.push((t, d, j, o) => { globitos.forEach((g, i) => { const s = g.usado > -900 ? 0 : 1.35, L = o.distanceTo(g.p); I.setMatrixAt(i, M.compose(P.copy(g.p).setY(g.p.y + Math.sin(t + g.f) * 2), q.setFromAxisAngle(Y, t * 0.4 + g.f), S.setScalar(L > 2600 ? 0 : s * (1 + Math.max(0, L - 300) / 900)))); }); I.instanceMatrix.needsUpdate = true; });
}
function cajas(esc, mat) {
  const m = new Molde(); m.caja(0, 0, 0, 3.4, 3.4, 3.4, '#f0b64a'); for (const a of [-1, 1]) for (const b of [-1, 1]) m.caja(a * 1.7, 0, b * 1.7, 0.6, 3.9, 0.6, ROJO).caja(0, a * 1.7, b * 1.7, 3.9, 0.6, 0.6, ROJO).caja(a * 1.7, b * 1.7, 0, 0.6, 0.6, 3.9, ROJO); const g = m.malla(null).geometry;
  const nuevo = (id, p, alto, da) => { if (!da) return; const o = new T.Group(), c = new T.Mesh(g, mat), col = da.pieza ? '#ffcf6a' : da.reliquia ? '#c79bff' : da.refuerzo ? '#7af0dc' : da.mat ? '#ffb25e' : '#ff9ab0', h = new T.Mesh(hazGeo(1.4, 7, 520), materialLuz(col, { fuerza: 0.85 })); c.castShadow = true; h.frustumCulled = false; o.add(c, h); o.position.set(p[0], p[1] + alto, p[2]); esc.add(o); hallazgos[id] = o; anim.push(t => { c.rotation.set(t * 0.5, t * 0.8, 0); }); };
  for (const l of LUGARES) nuevo(l.id, l.p, 9, l.da); for (const s of SUELTOS) nuevo(s.id, s.p, 0, s.da);
}
export { hazGeo, lugar };

// ═════ Vetas: materiales para mejorar piezas. Cambian de sitio en cada vuelo ═════
export const vetasLista = []; export const MATERIALES = [{ id: 'metal', nombre: 'Chatarra estelar', c: '#ff9a4e' }, { id: 'hielo', nombre: 'Hielo azul', c: '#7fe3ff' }, { id: 'luz', nombre: 'Luz fósil', c: '#d79bff' }];
let mueveVetas = () => {};
export const siembraVetas = (sem, yMax) => mueveVetas(sem, yMax);
function vetas(esc, mat, hielo) {
  const N = 90, g = new T.OctahedronGeometry(1, 0), m = new Molde(); for (const [x, y, z, s] of [[0, 0, 0, 1], [0.8, -0.3, 0.3, 0.6], [-0.7, 0.2, -0.4, 0.55], [0.1, 0.7, 0.6, 0.45]]) m.add(g, '#ffffff', x, y, z, x * 2, y * 3, z, s, s * 1.6, s);
  const I = new T.InstancedMesh(m.malla(null).geometry, hielo, N), mt = materialLuz('#ffffff', { fuerza: 0.75, eje: 2 }), H = new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), mt, N); { const u = H.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 0.1); } I.frustumCulled = H.frustumCulled = false; esc.add(I, H); renueva(vetasLista);
  for (let i = 0; i < N; i++) { vetasLista.push({ p: new T.Vector3(0, -1e5, 0), m: 0, n: 1, ida: true }); I.setColorAt(i, new T.Color('#fff')); H.setColorAt(i, new T.Color('#fff')); }
  mueveVetas = (sem, yMax) => { const r = azar(sem * 7919 + 13); vetasLista.forEach((v, i) => { const a = r() * TAU, d = 250 + Math.sqrt(r()) * 2700, tipo = r(); let x = Math.cos(a) * d, z = Math.sin(a) * d, y;
      if (tipo < 0.45 && (!DEF || SUELO)) { y = Math.max(altura(x, z), 0) + 10 + r() * 14; } // rasante: premia volar bajo
      else if (tipo < 0.7) { const l = LUGARES[Math.floor(r() * LUGARES.length)], q = 90 + r() * 190; x = l.p[0] + Math.cos(a) * q; z = l.p[2] + Math.sin(a) * q; y = l.p[1] + (r() - 0.25) * 130; }
      else if (DEF && DEF.cinturon && tipo > 0.8) { const q = DEF.cinturon, R = q.r + (r() - 0.5) * q.ancho; x = Math.cos(a) * R; z = Math.sin(a) * R; y = q.y + (r() - 0.5) * q.ancho * 0.4; } else y = 250 + r() * yMax; y = Math.max(y, altura(x, z) + 9); v.p.set(x, y, z); v.m = DEF ? Math.floor(r() * 3) : y < 1600 ? (r() < 0.8 ? 0 : 1) : y < 3600 ? (r() < 0.6 ? 1 : 0) : (r() < 0.6 ? 2 : 1); v.n = 1 + (r() < 0.25 ? 2 : 0); v.ida = false; const k = new T.Color(MATERIALES[v.m].c); I.setColorAt(i, k); H.setColorAt(i, k); }); I.instanceColor.needsUpdate = H.instanceColor.needsUpdate = true; };
  const M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), S = new T.Vector3(); anim.push((t, d, j, o) => { vetasLista.forEach((v, i) => { const L = o.distanceTo(v.p), s = v.ida || L > 2200 ? 0 : (v.n > 1 ? 4.2 : 2.8) * (1 + Math.max(0, L - 250) / 700); q.setFromEuler(e.set(t * 0.3 + i, t * 0.5 + i, 0)); I.setMatrixAt(i, M.compose(v.p, q, S.setScalar(s))); H.setMatrixAt(i, M.compose(v.p, q, S.setScalar(s * (2.5 + Math.sin(t * 2 + i) * 0.3)))); }); I.instanceMatrix.needsUpdate = H.instanceMatrix.needsUpdate = true; });
}

// ═════ Medusas de aire ═════
function medusas(esc, def) {
  const r = azar(def.semilla + 99), col = def.fauna.medusas; for (let i = 0; i < 10; i++) { const g = new T.Group(), mt = materialLuz(col[i % col.length], { fuerza: 0.8, eje: -0.2 }), c = new T.Mesh(new T.SphereGeometry(16, 20, 10, 0, TAU, 0, 1.7), mt); g.add(c); const hilos = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, h = new T.Mesh(hazGeo(1.1, 0.2, 44 + r() * 26), mt); h.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11); h.rotation.x = Math.PI; g.add(h); hilos.push(h); } g.traverse(o => o.frustumCulled = false); esc.add(g); const a = r() * TAU, d = 300 + r() * 1700, y = 380 + r() * 1100, x = Math.cos(a) * d, z = Math.sin(a) * d, e = 0.7 + r() * 1.6, f = r() * 6; fotos.push({ id: 'medusa', nombre: 'Medusa de aire', p: g.position, r: 22 * e });
    anim.push(t => { const p = Math.sin(t * 0.8 + f); g.position.set(x + Math.sin(t * 0.05 + f) * 90, y + p * 16, z + Math.cos(t * 0.06 + f) * 90); g.scale.set(e * (1 + p * 0.1), e * (1 - p * 0.14), e * (1 + p * 0.1)); hilos.forEach((h, k) => h.rotation.z = Math.sin(t * 0.9 + k + f) * 0.16); }); }
}

// ═════ Flora de otros mundos ═════
// Cada especie es una función: (m, x, y, z, e, r, c, L) con e = tamaño y L = aclarador de color para mundos que brillan.
const ESPECIES = {
  hongos(m, x, y, z, e, r, [c1, c2, c3], L) { const h = 16 * e; m.cil(x, y + h * 0.45, z, 1 * e, 1.9 * e, h, c3, 8).add(new T.SphereGeometry(1, 16, 8, 0, TAU, 0, 1.75), (q, b, w) => Math.sin(q * 9) * Math.sin(w * 9) > 0.45 ? luz(c2) : c1, x, y + h * 0.86, z, 0, r() * 6, 0, 8 * e, 5 * e, 8 * e).cil(x, y + h * 0.80, z, 6.6 * e, 1.2 * e, 1.4 * e, L(c2), 14); if (e > 1.6) sCil(x, y, z, y + h, 2.4 * e); },
  columnas(m, x, y, z, e, r, [c1, c2, c3]) { const h = 20 * e; m.cil(x, y + h / 2 - 1, z, 1.7 * e, 2.2 * e, h, (a, b, c) => Math.sin(Math.atan2(a, c) * 9) > 0 ? c1 : tono(c1, 0.82), 18).bola(x, y + h - 1, z, 1.75 * e, c1); for (let j = 0; j < 3; j++) { const q = r() * TAU, w = 0.3 + r() * 0.35, X = x + Math.cos(q) * 4 * e, Z = z + Math.sin(q) * 4 * e; m.barra([x, y + h * w, z], [X, y + h * w + e, Z], 0.9 * e, c2, 7).cil(X, y + h * (w + 0.16) + e, Z, 0.8 * e, 0.95 * e, h * 0.32, c2, 9).bola(X, y + h * (w + 0.33) + e, Z, 0.9 * e, luz(c3)); } },
  espirales(m, x, y, z, e, r, [c1, c2, c3]) { let u = [x, y - 1, z]; const b = r() * 6; for (let j = 1; j <= 7; j++) { const w = [x + Math.cos(b + j * 0.7) * j * 0.9 * e, y + j * 3.2 * e, z + Math.sin(b + j * 0.7) * j * 0.9 * e]; m.barra(u, w, (1.5 - j * 0.16) * e, c3, 7); u = w; } for (let j = 0; j < 7; j++) { const q = j / 7 * TAU; m.add(new T.SphereGeometry(1, 10, 6), j % 2 ? c1 : c2, u[0] + Math.cos(q) * 5 * e, u[1] - 0.5, u[2] + Math.sin(q) * 5 * e, 0, -q, -0.35, 6 * e, 0.7 * e, 2 * e); } m.bola(u[0], u[1], u[2], 1.3 * e, luz(c2)); },
  coral(m, x, y, z, e, r, [c1, c2, c3]) { const rama = (o, d, n, l, g) => { const t = [o[0] + d[0] * l, o[1] + d[1] * l, o[2] + d[2] * l]; m.barra(o, t, g, n % 2 ? c1 : c2, 6); if (!n) { m.bola(...t, g * 2, luz(c3), g * 2, g * 2, 7, 5); return; } for (let k = 0; k < 2; k++) rama(t, [d[0] + (r() - 0.5) * 1.3, Math.abs(d[1]) * 0.8 + 0.25, d[2] + (r() - 0.5) * 1.3], n - 1, l * 0.74, g * 0.7); }; for (let j = 0; j < 3; j++) { const q = j / 3 * TAU + r(); rama([x, y - 1, z], [Math.cos(q) * 0.5, 0.9, Math.sin(q) * 0.5], 2, 7 * e, 0.9 * e); } },
  // Globos vivos atados al suelo por una raíz
  globos(m, x, y, z, e, r, [c1, c2, c3], L) { const h = (26 + r() * 26) * e, R = 6.5 * e, X = x + (r() - 0.5) * 10 * e, Z = z + (r() - 0.5) * 10 * e; m.barra([x, y - 1, z], [X, y + h - R, Z], 0.22 * e, c3, 5).add(new T.SphereGeometry(1, 20, 14), (a, b, c) => Math.sin(Math.atan2(a, c) * 7) > 0.55 ? L(c2) : b < -0.6 ? c3 : c1, X, y + h, Z, 0, 0, 0, R, R * 1.15, R); for (let j = 0; j < 6; j++) { const q = j / 6 * TAU; m.barra([X + Math.cos(q) * R * 0.5, y + h - R * 0.95, Z + Math.sin(q) * R * 0.5], [X + Math.cos(q + 0.5) * R * 0.7, y + h - R * (1.9 + r()), Z + Math.sin(q + 0.5) * R * 0.7], 0.16 * e, luz(c2), 5); } if (e > 1.3) sEsf(X, y + h, Z, R); },
  // Ojos que miran al cielo
  ojos(m, x, y, z, e, r, [c1, c2, c3]) { const n = 2 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const q = r() * TAU, d = 4 * e * r(), h = (10 + r() * 16) * e, X = x + Math.cos(q) * d * 2, Z = z + Math.sin(q) * d * 2, M = [x + Math.cos(q) * d * 0.4, y + h * 0.6, z + Math.sin(q) * d * 0.4], R = (2 + r() * 1.6) * e, a = -0.7 - r() * 0.5; m.barra([x, y - 1, z], M, 0.8 * e, c1, 7).barra(M, [X, y + h, Z], 0.6 * e, c1, 7).bola(X, y + h, Z, R, '#fff6e6', R, R, 16, 12).add(new T.SphereGeometry(1, 14, 8, 0, TAU, 0, 0.62), luz(c2), X, y + h, Z, a, q, 0, R * 1.05).add(new T.SphereGeometry(1, 10, 6, 0, TAU, 0, 0.28), '#14202c', X, y + h, Z, a, q, 0, R * 1.10).toro(X, y + h - R * 0.5, Z, R * 0.85, 0.3 * e, c3, Math.PI / 2); } },
  // Arcos que salen del suelo y vuelven a entrar
  arcos(m, x, y, z, e, r, [c1, c2, c3], L) { const ry = r() * 3.14; for (let j = 0; j < 3; j++) { const R = (20 - j * 5) * e; m.toro(x + Math.cos(ry) * j * 3 * e, y - 1, z - Math.sin(ry) * j * 3 * e, R, (1.7 - j * 0.35) * e, [c1, c2, c1][j], 0, ry, 0, 8, 26, Math.PI); for (let k = 1; k < 8; k++) { const a = k / 8 * Math.PI; m.bola(x + Math.cos(ry) * (j * 3 * e + Math.cos(a) * R), y - 1 + Math.sin(a) * R - 2 * e, z - Math.sin(ry) * (j * 3 * e + Math.cos(a) * R), 0.7 * e, k % 2 ? luz(c3) : L(c2), 0.5 * e, 1.3 * e, 7, 5); } } },
  // Espuma de burbujas apiladas
  burbujas(m, x, y, z, e, r, [c1, c2, c3], L) { let h = y; for (let j = 0; j < 6; j++) { const R = (7 - j) * e * (0.7 + r() * 0.5); h += R * 0.8; m.bola(x + (r() - 0.5) * R, h, z + (r() - 0.5) * R, R, [c1, c3, L(c2)][j % 3], R, R, 16, 12); h += R * 0.55; } m.bola(x, h + e, z, 0.9 * e, luz(c2)); if (e > 1.3) sCil(x, y, z, h, 5 * e); },
  // Abanicos enormes y finos, orientados al mismo viento
  abanicos(m, x, y, z, e, r, [c1, c2, c3], L) { const n = 3 + Math.floor(r() * 3); for (let j = 0; j < n; j++) { const ry = 0.4 + (r() - 0.5) * 0.9, R = (9 + r() * 11) * e; m.add(new T.CylinderGeometry(1, 1, 0.05, 26, 1, false, -1.25, 2.5), (a, b, c) => { const q = Math.hypot(a, c); return q > 0.90 ? L(c2) : Math.sin(Math.atan2(a, c) * 26) > 0.5 ? tono(c1, 0.78) : q < 0.3 ? c3 : c1; }, x + (r() - 0.5) * 9 * e, y - 1.5, z + (r() - 0.5) * 9 * e, -Math.PI / 2 + (r() - 0.5) * 0.3, ry, 0, R, R * 1.1, R); } },
  // Tentáculos enroscados con la punta encendida
  tentaculos(m, x, y, z, e, r, [c1, c2, c3]) { for (let j = 0; j < 4; j++) { const q = j / 4 * TAU + r(), H = (13 + r() * 12) * e; let u = [x + Math.cos(q) * 2 * e, y - 1, z + Math.sin(q) * 2 * e], a = 1.35, g = 1.5 * e; for (let k = 0; k < 11; k++) { const l = H / 8 * (1 - k * 0.05), w = [u[0] + Math.cos(q) * Math.cos(a) * l, u[1] + Math.sin(a) * l, u[2] + Math.sin(q) * Math.cos(a) * l]; m.barra(u, w, g, k % 2 ? c1 : c2, 7); u = w; a -= 0.05 + k * 0.075; g *= 0.87; } m.bola(...u, 1.1 * e, luz(c3)); } },
  // Copas que recogen lluvia luminosa
  copas(m, x, y, z, e, r, [c1, c2, c3]) { const h = (15 + r() * 9) * e, R = 8 * e; m.cil(x, y + h * 0.45, z, 0.7 * e, 1.6 * e, h, c3, 9).perfil(x, y + h * 0.8, z, [[0.5 * e, 0], [R * 0.6, R * 0.25], [R * 0.95, R * 0.7], [R * 1.1, R * 0.8], [R * 0.9, R * 0.66], [0.05, R * 0.5]], (a, b) => b > R * 0.72 ? c2 : c1, 20).cil(x, y + h * 0.8 + R * 0.60, z, R * 0.82, R * 0.82, 0.3, luz(c2), 20); if (e > 1.5) sCil(x, y + h * 0.7, z, y + h * 0.8 + R * 0.8, R); },
};
function floraAjena(pon, def, hielo) {
  const r = azar(def.semilla + 5), F = def.flora, L = F.brilla ? luz : c => c, N = F.tipos.length;
  for (let parche = 0; parche < 30; parche++) { const m = new Molde(), h = new Molde(), a = r() * TAU, d = 120 + Math.sqrt(r()) * 2500, px = Math.cos(a) * d, pz = Math.sin(a) * d, tipo = F.tipos[parche % N];
    for (let k = 0; k < 20; k++) { const x = px + (r() + r() - 1) * 210, z = pz + (r() + r() - 1) * 210, y = altura(x, z), e = (0.7 + r() * r() * 2.2) * (F.e || 1) * (k === 0 && parche % 3 === 0 ? 2.4 : 1); if (y < 6 || Math.abs(altura(x + 5, z) - y) > 3.4 || def.planos.some(p => Math.hypot(x - p[0], z - p[1]) < p[2] * 1.25) || enVia(x, z)) continue;
      if (tipo === 'cristal') { for (let j = 0; j < 4; j++) cristal(h, x + (r() - 0.5) * 7 * e, y + 3 * e, z + (r() - 0.5) * 7 * e, 1.7 * e, (9 + r() * 15) * e, (r() - 0.5) * 0.9, (r() - 0.5) * 0.9, F.c[j % 3]); if (e > 1.7) sEsf(x, y + 6 * e, z, 5 * e); }
      else ESPECIES[tipo](m, x, y, z, e, r, F.c, L); }
    if (m.p.length) pon(m); if (h.p.length) pon(h, hielo); }
}

// ═════ Cinturón de asteroides: se puede volar dentro ═════
function cinturon(esc, mat, def) {
  const C0 = def.cinturon, r = azar(def.semilla + 71), N = 420, geos = [0, 1, 2].map(k => { const m = new Molde(); m.roca(0, 0, 0, 1, 0.75, 1, (x, y) => y > 0.35 ? tono(C0.c, 1.15) : C0.c, k + 3, { s: 14, t: 10, aspereza: 0.55 }); return m.malla(null).geometry; }), L = geos.map(() => []);
  for (let i = 0; i < N; i++) { const a = r() * TAU, R = C0.r + (r() + r() - 1) * C0.ancho, s = 3 + Math.pow(r(), 4) * 46, p = new T.Vector3(Math.cos(a) * R, C0.y + (r() + r() - 1) * C0.ancho * 0.32, Math.sin(a) * R); L[i % 3].push({ p, s, e: new T.Euler(r() * 6, r() * 6, r() * 6), w: (r() - 0.5) * 0.3 }); if (s > 6) sEsf(p.x, p.y, p.z, s * 0.86, { roca: 1 }); }
  const M = new T.Matrix4(), q = new T.Quaternion(), S = new T.Vector3(); const I = geos.map((g, k) => { const o = new T.InstancedMesh(g, mat, L[k].length); o.frustumCulled = false; o.castShadow = true; esc.add(o); return o; });
  const pon = t => I.forEach((o, k) => { L[k].forEach((b, i) => { b.e.y += b.w * 0.016; o.setMatrixAt(i, M.compose(b.p, q.setFromEuler(b.e), S.setScalar(b.s))); }); o.instanceMatrix.needsUpdate = true; void t; }); pon(0); let n = 0; anim.push(t => { if (n++ % 2 === 0) pon(t); });
  fotos.push({ id: 'cinturon', nombre: 'Cinturón de ' + def.nombre, p: new T.Vector3(C0.r, C0.y, 0), r: 120 });
}

// ═════ Lugares generados ═════
const anillo = (n, f) => { for (let k = 0; k < n; k++) f(k / n * TAU, k); };
Object.assign(CONSTRUYE, {
  // Una maravilla por planeta: algo que no has visto en ningún otro
  maravilla(m, l, { def, esc, mat }, h) {
    const [x, y, z] = l.p, r = azar(l.s), g = l.suelo + 3, S = def.suelo, c = def.acento, F = def.flora ? def.flora.c : [S[0], c, S[2]], luzM = (geo, col, o, X, Y, Z) => { const k = new T.Mesh(geo, materialLuz(col, o)); k.position.set(X, Y, Z); k.frustumCulled = false; esc.add(k); return k; };
    if (l.mar === 'arbol') { const H = 520, P = [[74, -14], [46, 20], [30, 90], [24, 220], [20, 360], [9, H]], X = x, Z = z - 54; m.perfil(X, g, Z, P, (a, b) => Math.sin(a * 7 + b * 0.02) > 0.3 ? F[2] : tono(F[2], 0.74), 26); sCil(X, g, Z, g + 90, 38); sCil(X, g + 90, Z, g + H - 30, 24); for (let k = 0; k < 9; k++) { const a = k * 2.4, hh = H * (0.52 + k * 0.055), R = 150 - k * 9, t = [X + Math.cos(a) * R, g + hh + 46, Z + Math.sin(a) * R]; m.barra([X, g + hh - 20, Z], t, 7 - k * 0.5, F[2], 9).copa(t[0], t[1] + 12, t[2], 84 - k * 4, 30, 84 - k * 4, k % 3 === 1 ? F[1] : F[0], 190, 24, r); sEsf(t[0], t[1] + 8, t[2], 40); for (let j = 0; j < 5; j++) { const q = r() * TAU, D = r() * 62; m.barra([t[0] + Math.cos(q) * D, t[1], t[2] + Math.sin(q) * D], [t[0] + Math.cos(q) * D, t[1] - 30 - r() * 60, t[2] + Math.sin(q) * D], 0.35, F[2], 5).bola(t[0] + Math.cos(q) * D, t[1] - 40 - r() * 50, t[2] + Math.sin(q) * D, 2.6, luz(c)); } } m.cil(x, y - 4, z, 30, 22, 8, F[2], 22).cil(x, y - 14, z, 20, 4, 14, tono(F[2], 0.8), 14); sCil(x, y - 9, z, y, 29); m.pista(x, y, z, 14); }
    else if (l.mar === 'lunacaida') { const R = 190, cy = y - R + 2; m.roca(x, cy, z, R, R, R, (a, b, d) => ruido3(a * 4, b * 4, d * 4, 3) > 0.60 ? tono('#d8d2c4', 0.66) : '#d8d2c4', 7, { s: 60, t: 40, aspereza: 0.07 }); sEsf(x, cy, z, R - 2); for (let k = 0; k < 26; k++) { const a = r() * TAU, d = 120 + r() * 210; m.roca(x + Math.cos(a) * d * 1.3, Math.max(altura(x + Math.cos(a) * d * 1.3, z + Math.sin(a) * d * 1.3), 0) + 2, z + Math.sin(a) * d * 1.3, 6 + r() * 22, 5 + r() * 16, 6 + r() * 22, '#bdb6a8', k, { s: 10, t: 8 }); } for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, b = 0.25 + r() * 0.5; m.barra([x + Math.cos(a) * Math.cos(b) * R, cy + Math.sin(b) * R, z + Math.sin(a) * Math.cos(b) * R], [x + Math.cos(a + 0.3) * Math.cos(b - 0.5) * R * 1.01, cy + Math.sin(b - 0.5) * R, z + Math.sin(a + 0.3) * Math.cos(b - 0.5) * R * 1.01], 4, luz(c), 7); } m.cil(x, y - 1.5, z, 20, 24, 3, '#c9c2b4', 20); sCil(x, y - 4, z, y, 20); m.pista(x, y, z, 14); }
    else if (l.mar === 'esqueleto') { m.pista(x, y, z, 14); const hue = '#f4ead6', ry = r() * 3; for (let k = -7; k <= 7; k++) { if (!k) continue; const t = k / 7, R = 84 * Math.sqrt(1 - t * t * 0.72), X = x + Math.sin(ry) * k * 42, Z = z + Math.cos(ry) * k * 42, gy = Math.max(altura(X, Z), 0) - 8; m.toro(X, gy, Z, R, 4.4, hue, 0, ry, 0, 9, 34, Math.PI).bola(X, gy + R, Z, 9, hue, 7, 15, 10, 8); for (let q = 1; q < 8; q++) { const a = q / 8 * Math.PI; sEsf(X + Math.cos(ry) * Math.cos(a) * R, gy + Math.sin(a) * R, Z - Math.sin(ry) * Math.cos(a) * R, 7); } } const X = x + Math.sin(ry) * 390, Z = z + Math.cos(ry) * 390, gy = Math.max(altura(X, Z), 0); m.add(new T.SphereGeometry(1, 30, 20), (a, b, d) => b < -0.35 ? tono(hue, 0.7) : hue, X, gy + 46, Z, 0.1, ry, 0, 62, 50, 96); for (const s of [-1, 1]) m.bola(X + Math.cos(ry) * s * 50 + Math.sin(ry) * 20, gy + 58, Z - Math.sin(ry) * s * 50 + Math.cos(ry) * 20, 17, '#2a2433').bola(X + Math.cos(ry) * s * 58 + Math.sin(ry) * 20, gy + 58, Z - Math.sin(ry) * s * 58 + Math.cos(ry) * 20, 7, luz(c)); sEsf(X, gy + 44, Z, 60); }
    else if (l.mar === 'esfera') { islaFlotante(m, x, y - 12, z, 46, 80, 5, colDe(S)); m.pista(x, y, z, 14); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, d = k ? 190 + r() * 120 : 0, R = k ? 20 + r() * 52 : 0, X = x + Math.cos(a) * d, Y = y + (r() - 0.4) * 260, Z = z + Math.sin(a) * d; if (!k) continue; h.bola(X, Y, Z, R, def.astro.bajo, R, R, 40, 28); for (let j = 0; j < 5; j++) m.bola(X + (r() - 0.5) * R * 2.6, Y - R - r() * 60, Z + (r() - 0.5) * R * 2.6, 1 + r() * 3, def.astro.bajo); luzM(new T.SphereGeometry(R * 1.08, 30, 20), def.astro.bajo, { fuerza: 0.25, eje: -0.6 }, X, Y, Z); } }
    else if (l.mar === 'monolitos') { m.pista(x, y, z, 14); for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { if (a === 0 && b > -2) continue; const X = x + a * 62, Z = z + b * 62, gy = Math.max(altura(X, Z), 0) - 10, H = 60 + Math.pow(r(), 2) * 260; m.caja(X, gy + H / 2, Z, 20, H, 8, '#1f2530', 0.3).caja(X, gy + H * 0.7, Z, 20.6, 1.4, 8.6, luz(c), 0.3); sCaja(X, gy + H / 2, Z, 20, H, 8, 0.3); } }
    else if (l.mar === 'geiseres') { m.pista(x, y, z, 14); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + 0.3, d = 120 + r() * 130, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, gy = Math.max(altura(X, Z), 0), e = 0.7 + r() * 0.9; m.perfil(X, gy - 4, Z, [[34 * e, 0], [22 * e, 12 * e], [13 * e, 34 * e], [10 * e, 40 * e], [7 * e, 30 * e]], (p, b) => b > 30 * e ? luz(c) : Math.sin(b * 0.9) > 0 ? S[2] : S[4], 20); sCil(X, gy, Z, gy + 32 * e, 15 * e); const col = luzM(hazGeo(7 * e, 30 * e, 330 * e), c, { fuerza: 0.55, eje: 0.4, llama: 0.35 }, X, gy + 30 * e, Z); anim.push(t => { const u = 0.55 + 0.45 * Math.sin(t * 0.7 + k * 2); col.scale.set(1, 0.3 + u, 1); }); } }
    else { islaFlotante(m, x, y - 12, z, 44, 74, 5, colDe(S)); m.pista(x, y, z, 14); for (let k = 0; k < 4; k++) { const R = 110 + k * 46, g0 = new T.Group(), q = new Molde(); q.toro(0, 0, 0, R, 2.4, ORO, Math.PI / 2, 0, 0, 8, 90).add(new T.SphereGeometry(1, 26, 18), (a, b) => Math.sin(b * 9 + k) > 0.2 ? def.fauna.colores[k % 3] : tono(def.fauna.colores[k % 3], 0.75), R, 0, 0, 0, 0, 0, 13 + k * 4); g0.add(q.malla(mat)); g0.position.set(x, y + 50, z); g0.rotation.set(0.25 * k, 0, 0.2 - k * 0.12); g0.traverse(o => o.frustumCulled = false); esc.add(g0); anim.push(t => g0.rotation.y = t * (0.16 - k * 0.03)); } }
  },
  campamento(m, l, { def }) {
    const [x, y, z] = l.p, [rx, ry, rz] = l.rampa, S = def.suelo; if (l.flota) islaFlotante(m, rx + 20, y - 12, rz + 15, 92, 84, 3, colDe(S)); else m.cil(rx, y - 8, rz, 34, 40, 15.6, S[2], 20);
    m.cil(rx, y + 6, rz, 12, 16, 13, CREMA, 12).cil(rx, y + 12.7, rz, 13, 13, 0.8, ROJO, 12); sCil(rx, y - 8, rz, y + 12.6, 14); m.pista(x, y, z, 13);
    for (const [a, b, e, c] of [[-34, 8, 1, CREMA], [-26, 27, 0.75, '#f0b64a'], [30, -18, 0.85, '#8fd0c6']]) { const q = l.flota ? y : Math.max(altura(rx + a, rz + b), y - 9); m.add(new T.SphereGeometry(1, 18, 9, 0, TAU, 0, 1.571), (i, j, k) => j < 0.16 ? ROJO : c, rx + a, q - 0.5, rz + b, 0, 0, 0, 10 * e, 9 * e, 10 * e).caja(rx + a, q + 2.4, rz + b + 9.2 * e, 3.4, 4.8, 2, luz('#ffcf74')); sEsf(rx + a, q, rz + b, 10 * e); }
    m.cil(rx - 15, y + 18, rz - 12, 0.3, 0.6, 36, MAD, 6).bola(rx - 15, y + 37, rz - 12, 1.3, luz('#ff9b4a')).banderin(x + 11, y, z + 8, 10, ROJO);
  },
  flotante(m, l, { def }) { const [x, y, z] = l.p, r = azar(l.s), R = 46 + r() * 38, al = R * (0.8 + r() * 0.5), S = def.suelo; islaFlotante(m, x, y - sueloFlot(al), z, R, al, l.s % 50, colDe(S)); m.pista(x, y, z, 14); for (let k = 0; k < 6; k++) m.roca(x + (r() - 0.5) * R * 3, y - r() * al * 1.2 - 12, z + (r() - 0.5) * R * 3, 3 + r() * 8, 3 + r() * 6, 3 + r() * 8, S[2], k, { s: 9, t: 7 });
    const n = 4 + Math.floor(r() * 4); anillo(n, a => { const d = R * 0.66, h = 10 + r() * 16; m.cil(x + Math.cos(a) * d, y + h / 2 - 2, z + Math.sin(a) * d, 2, 2.6, h, CREMA, 8).caja(x + Math.cos(a) * d, y + h - 1.6, z + Math.sin(a) * d, 6, 1.4, 6, S[3]); sCil(x + Math.cos(a) * d, y - 2, z + Math.sin(a) * d, y + h, 2.6); }); },
  torre(m, l, { def }) { const [x, y, z] = l.p, r = azar(l.s), g = l.suelo, H = y - g, S = def.suelo, c = def.acento; const P = [[30, 0], [24, H * 0.1], [15, H * 0.3], [12, H * 0.62], [17, H * 0.84], [25, H * 0.95], [25, H - 0.6]]; m.perfil(x, g, z, P, (a, b) => { const q = (b / H * 9) % 1; return q < 0.10 ? luz(c) : q < 0.55 ? S[2] : tono(S[2], 0.84); }, 12).cil(x, y - 1, z, 25, 25, 1.4, CREMA, 12); sCil(x, g, z, y - 0.4, 18); sCil(x, y - H * 0.13, z, y - 0.2, 25); m.pista(x, y, z, 14); anillo(5, a => { const h = 16 + r() * 12; m.add(new T.ConeGeometry(2.6, h, 5), S[3], x + Math.cos(a) * 22, y + h / 2, z + Math.sin(a) * 22, Math.sin(a) * -0.25, 0, Math.cos(a) * 0.25).bola(x + Math.cos(a) * 20, y + h + 1, z + Math.sin(a) * 20, 1.1, luz(c)); sCil(x + Math.cos(a) * 21.5, y, z + Math.sin(a) * 21.5, y + h, 1.8); }); for (let k = 0; k < 3; k++) m.toro(x, g + H * (0.34 + k * 0.17), z, 22 + k * 2, 0.9, c, Math.PI / 2 + (r() - 0.5) * 0.35, 0, 0, 6, 32); },
  portal(m, l, { def, esc }) { const [x, y, z] = l.p, r = azar(l.s), R = 62 + r() * 34, ry = (r() - 0.5) * 0.9, S = def.suelo; const g = soldar(new T.TorusGeometry(1, 0.13, 10, 44)), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const a = p.getX(k), b = p.getY(k), c = p.getZ(k), w = 1 + (ruido3(a * 5, b * 5, c * 5, l.s % 20) - 0.5) * 0.10; p.setXYZ(k, a * w, b * w, c * 1.5); } g.computeVertexNormals(); const cy = y + R * 0.72; m.add(g, (a, b) => Math.sin(Math.atan2(b, a) * 14) > 0.9 ? luz(def.acento) : Math.sin(Math.atan2(b, a) * 28) > 0 ? S[2] : tono(S[2], 0.86), x, cy, z - 46, 0, ry, 0, R); anillo(20, a => sEsf(x + Math.cos(a) * R * Math.cos(ry), cy + Math.sin(a) * R, z - 46 - Math.cos(a) * R * Math.sin(ry), R * 0.15)); m.pista(x, y, z, 14); const h = new T.Mesh(new T.CircleGeometry(R * 0.86, 40), materialLuz(def.acento, { fuerza: 0.30, eje: 0 })); { const u = h.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 2, Math.hypot(u.getX(i) - 0.5, u.getY(i) - 0.5) * 1.1 + 0.05); } h.position.set(x, cy, z - 46); h.rotation.y = ry; h.frustumCulled = false; esc.add(h); if (l.flota) islaFlotante(m, x, y - 12, z - 14, 84, 80, 6, colDe(S)); },
  cristales(m, l, { def }, h) { const [x, y, z] = l.p, r = azar(l.s), c = def.cristales || ['#ffd3e0', '#bfeaff', '#fff0c0']; if (l.flota) { h.roca(x, y - 10, z, 50, 52, 50, (a, b) => b > 0 ? c[0] : tono(c[1], 0.8), l.s % 30, { plana: true, aspereza: 0.25, s: 16, t: 11 }); sCil(x, y - 18, z, y, 44); } m.pista(x, y, z, 13); anillo(14, (a, k) => { const d = 26 + r() * 22, al = 16 + r() * 46; if (Math.sin(a) > 0.55) return; cristal(h, x + Math.cos(a) * d, y + al * 0.28, z + Math.sin(a) * d, 2.6 + r() * 4.5, al, Math.sin(a) * 0.38, -Math.cos(a) * 0.38, c[k % 3]); sEsf(x + Math.cos(a) * (d + 3), y + al * 0.3, z + Math.sin(a) * (d + 3), 6); }); },
  aldea(m, l, { def }) { const [x, y, z] = l.p, r = azar(l.s), col = def.fauna.colores || ['#e4502f', '#2aa7a0', '#f0b64a']; m.cil(x, y - 3, z, 50, 44, 6, '#d6a878', 10).cil(x, y + 0.06, z, 49, 49, 0.3, '#f1d9b0', 10).cil(x, y - 14, z, 40, 9, 17, '#a8664f', 10); sCil(x, y - 10, z, y, 48); m.pista(x, y, z, 14); anillo(8, (a, k) => { const w = 10 + r() * 3, h = 10 + r() * 18, hx = x + Math.cos(a) * 36, hz = z + Math.sin(a) * 36; if (k % 4 === 1) return; m.casa(hx, y, hz, w, w * 0.9, h, -a + 1.57, ['#fff3dc', '#ffdcb8', '#d9ecd9'][k % 3], col[k % 3], k + l.s); sCil(hx, y, hz, y + h + 4, w * 0.62); }); anillo(4, (a, k) => { const R = 22 + r() * 9, gy = y + 92 + r() * 36; m.globo(x + Math.cos(a + 0.4) * 42, gy, z + Math.sin(a + 0.4) * 42, R, col[k % 3], CREMA, y + 1, 8, 3); sEsf(x + Math.cos(a + 0.4) * 42, gy, z + Math.sin(a + 0.4) * 42, R); }); },
  pecio(m, l, { def }) { const [x, y, z] = l.p, r = azar(l.s), S = def.suelo, a = 0.9 + r() * 0.5, c = PAL_NAVE[l.s % PAL_NAVE.length]; if (l.flota) islaFlotante(m, x, y - 12, z - 12, 66, 70, 8, colDe(S)); m.pista(x, y, z, 13); const P = [[0, -46], [9, -42], [11, -24], [11.5, 0], [10.5, 22], [7, 40], [2.5, 52], [0.2, 57]], o = [x, y + 15, z - 40]; m.perfil(...o, P, (p, b, q) => b > 34 || (b > 12 && b < 18) ? c : Math.sin(p * 3 + b) > 0.86 ? S[2] : CREMA, 24, 0, 0, a).cil(o[0] + 46 * Math.sin(a), o[1] - 46 * Math.cos(a), o[2], 6, 10, 12, '#28384c', 16, 0, 0, a); for (const s of [-1, 1]) m.caja(o[0] + 30 * Math.sin(a), o[1] - 30 * Math.cos(a), o[2] + s * 14, 18, 1.2, 15, c, 0, 0, a + 1.57); for (let k = -3; k <= 4; k++) sEsf(o[0] - Math.sin(a) * k * 12, o[1] + Math.cos(a) * k * 12, o[2], 12); for (let k = 0; k < 9; k++) m.caja(x + (r() - 0.5) * 80, y + 0.6, z - 30 + (r() - 0.5) * 50, 2 + r() * 5, 1.4, 2 + r() * 4, k % 2 ? CREMA : c, r() * 3, r() * 0.5); },
  observatorio(m, l, { def, esc, mat }) { const [x, y, z] = l.p, S = def.suelo; if (l.flota) islaFlotante(m, x, y - 12, z - 16, 78, 80, 4, colDe(S)); m.pista(x, y, z, 13).cil(x, y + 9, z - 44, 20, 22, 20, CREMA, 20).toro(x, y + 19, z - 44, 20.4, 1, def.acento, Math.PI / 2); sCil(x, y, z - 44, y + 36, 21); const d = new Molde(); d.add(new T.SphereGeometry(20, 24, 12, 0.35, TAU - 0.7, 0, 1.571), S[3], 0, 0, 0).cil(0, 12, 12, 3.4, 4.6, 34, CREMA, 14, 0.85).cil(0, 23.5, 25, 5, 5, 3, ORO, 14, 0.85); const g = d.malla(mat); g.position.set(x, y + 19, z - 44); esc.add(g); anim.push(t => g.rotation.y = t * 0.06); anillo(7, a => m.caja(x + Math.cos(a) * 21.6, y + 9, z - 44 + Math.sin(a) * 21.6, 2.4, 5, 2.4, luz('#ffcf74'), -a)); },
  circulo(m, l, { def }) { const [x, y, z] = l.p, r = azar(l.s), S = def.suelo, n = 7 + Math.floor(r() * 5), R = 40 + r() * 12; if (l.flota) islaFlotante(m, x, y - 12, z, 74, 78, 2, colDe(S)); m.pista(x, y, z, 14); anillo(n, (a, k) => { const h = 22 + r() * 24; if (k === Math.round(n / 4)) return; const X = x + Math.cos(a) * R, Z = z + Math.sin(a) * R; m.roca(X, y + h * 0.42, Z, 5, h * 0.58, 4, (p, b) => Math.abs(Math.sin(b * 7 + k)) < 0.13 ? luz(def.acento) : S[2], k + l.s % 9, { s: 12, t: 16, aspereza: 0.22 }); sCil(X, y - 2, Z, y + h * 0.95, 5); }); },
  baliza(m, l, { def, esc }) { const [x, y, z] = l.p; islaFlotante(m, x, y - 12, z, 70, 84, 7, colDe(def.suelo)); m.pista(x, y, z + 26, 13).cil(x, y + 3, z - 18, 17, 20, 7, CREMA, 9); anillo(3, a => { m.barra([x + Math.cos(a) * 16, y + 4, z - 18 + Math.sin(a) * 16], [x + Math.cos(a) * 3, y + 84, z - 18 + Math.sin(a) * 3], 1.5, def.suelo[3], 6); }); for (let k = 1; k < 6; k++) m.toro(x, y + 4 + k * 13, z - 18, 16 - k * 2.3, 0.7, CREMA, Math.PI / 2, 0, 0, 5, 20); m.bola(x, y + 90, z - 18, 6, luz(def.acento)); sCil(x, y, z - 18, y + 96, 11); const h = new T.Mesh(hazGeo(3, 40, 2600), materialLuz(def.acento, { fuerza: 0.5 })); h.position.set(x, y + 90, z - 18); h.frustumCulled = false; esc.add(h); const i = l; anim.push(() => h.visible = !!i.encendida); l.p = [x, y, z + 26]; },
});
const PAL_NAVE = ['#e4502f', '#2f6f86', '#f0b64a', '#8f5f9a'];
const colDe = S => (a, b) => b > 0.05 ? S[1] : Math.sin(b * 16) > 0.2 ? S[2] : S[3];
