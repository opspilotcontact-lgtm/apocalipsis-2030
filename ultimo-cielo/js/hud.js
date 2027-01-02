// Instrumentos de vuelo y mapa, pintados en un lienzo 2D sobre el mundo.
import { T, dobla } from './pintura.js';
import { CAPAS, POSADO, FIS, km, TECHO } from './vuelo.js';
import { altura, RADIO, MATERIALES, DEF } from './mundo.js';
import { LUGARES } from './lugares.js';
import { acota, paso01, mezcla } from './ruido.js';

const CREMA = '#fff4e0', TINTA = '#0f2f3a', ROJO = '#f0532d', TURQ = '#58d8c6', ORO = '#ffcf74', VIO = '#c79bff', TAU = Math.PI * 2;
const cv = document.getElementById('hud'), c = cv.getContext('2d'); let W = 1280, H = 800, e = 1, tac = false; // tac: con botones táctiles, los instrumentos suben
export function medidaHud(w, h, d) { cv.width = w * d; cv.height = h * d; e = Math.min(w / 1280, h / 800) * d; if (w < h) e = w / 820 * d; W = cv.width / e; H = cv.height / e; }
const sombra = () => { c.shadowColor = 'rgba(8,34,46,.75)'; c.shadowBlur = 5 * e; c.shadowOffsetY = 1.5 * e; }, nada = () => { c.shadowColor = 'transparent'; };
const txt = (s, x, y, t = 20, col = CREMA, p = 700, al = 'left') => { c.fillStyle = col; c.font = `${p} ${t}px Jost`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
const arco = (x, y, r, a, b, col, g) => { c.beginPath(); c.arc(x, y, r, a, b); c.strokeStyle = col; c.lineWidth = g; c.stroke(); };
const rec = (x, y, w, h, r, col) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); };
const rombo = (x, y, r, col, b = TINTA) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); c.fillStyle = col; c.fill(); if (b) { c.strokeStyle = b; c.lineWidth = 2.5; c.stroke(); } };
export const limpiaHud = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); };
const v = new T.Vector3(), v2 = new T.Vector3();
/** Lleva un punto del mundo a la pantalla; si queda fuera, lo pega al borde. */
function aPantalla(p, cam, borde = 70) {
  dobla(p, cam.position, v); v2.copy(v).applyMatrix4(cam.matrixWorldInverse); const det = v2.z > -1; v.project(cam); let x = v.x, y = v.y; if (det) { x = -x; y = -y; }
  const mx = 1 - borde / W * 2, my = 1 - borde * 1.3 / H * 2, k = Math.max(Math.abs(x) / mx, Math.abs(y) / my), fuera = det || k > 1; if (fuera) { const q = det && k < 1 ? 1 / Math.max(k, 0.001) : 1 / k; x *= q; y *= q; }
  return { x: (x + 1) / 2 * W, y: (1 - y) / 2 * H, fuera, a: Math.atan2(-y * H, x * W) };
}
const dist = d => d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1)} km`;
const COLS = ['#8fd3e8', '#5b9fdc', '#3f6fc0', '#2b3f86'];
export function pintaHud(o) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(e, 0, 0, e, 0, 0); c.lineCap = c.lineJoin = 'round'; const { n, t, cam } = o; tac = document.body.classList.contains('tactil');
  if (o.foto) return pintaFoto(o); if (o.nota) return pintaNota(o.nota);
  sombra();
  // — Marcadores del mundo
  for (const m of o.marcas) { const d = n.p.distanceTo(m.p), q = aPantalla(m.p, cam); if (q.fuera && !m.fijo) continue; if (!q.fuera && q.y > H - 170 && (q.x > W - 330 || q.x < 250)) q.y = H - 170; const al = m.fijo ? 1 : acota(1.6 - d / (m.lejos || 2400), 0.25, 1); c.globalAlpha = al * (m.a ?? 1);
    if (m.veta) { rombo(q.x, q.y, 7, m.c); c.globalAlpha = 1; continue; }
    if (q.fuera) { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.beginPath(); c.moveTo(20, 0); c.lineTo(2, -11); c.lineTo(2, 11); c.closePath(); c.fillStyle = m.c; c.fill(); c.restore(); rombo(q.x - Math.cos(q.a) * 12, q.y - Math.sin(q.a) * 12, 8, m.c); if (q.y > H - 190 && (q.x > W - 330 || q.x < 250)) q.y = H - 190; const izq = q.x > W / 2; txt(dist(d), q.x + (izq ? -34 : 34), q.y + 6, 17, CREMA, 700, izq ? 'right' : 'left'); }
    else { const yy = q.y - (m.fijo ? 34 : 26); rombo(q.x, yy, m.fijo ? 10 : 7, m.c); if (d > 90) { txt(m.nombre, q.x, yy - 18, m.fijo ? 20 : 17, CREMA, 700, 'center'); txt(dist(d), q.x, yy + 30, 15, CREMA, 600, 'center'); } } c.globalAlpha = 1; }
  // — Objetivo del gancho
  if (o.gancho) { const q = aPantalla(o.gancho.p, cam); if (!q.fuera) { const r = o.gancho.on ? 16 : 22 + Math.sin(t * 8) * 2; for (let k = 0; k < 3; k++) arco(q.x, q.y, r, k * TAU / 3 + t * 1.5, k * TAU / 3 + t * 1.5 + 1.3, o.gancho.on ? ORO : CREMA, 3.5); if (!o.gancho.on && o.gancho.txt) txt(o.gancho.txt, q.x, q.y + 46, 16, CREMA, 700, 'center'); } }
  altimetro(o);
  // — Combustible, turbo y casco: un solo reloj
  { const x = 128, y = tac ? 130 : H - 122, R = 62, a0 = Math.PI * 0.75, L = Math.PI * 1.5, lit = n.litros / n.b.deposito.litros; nada(); c.globalAlpha = 0.82; c.beginPath(); c.arc(x, y, R + 22, 0, TAU); c.fillStyle = TINTA; c.fill(); c.globalAlpha = 1;
    arco(x, y, R + 9, a0, a0 + L, 'rgba(255,244,224,.16)', 11); if (n.turbo > 0.005) arco(x, y, R + 9, a0, a0 + L * n.turbo, n.enTurbo ? '#b9fff2' : TURQ, 11); if (o.raspa > 0.05) arco(x, y, R + 19, a0, a0 + L, `rgba(255,207,116,${o.raspa})`, 3);
    for (let i = 0; i <= 8; i++) { const a = a0 + L * i / 8; c.beginPath(); c.moveTo(x + Math.cos(a) * (R - 6), y + Math.sin(a) * (R - 6)); c.lineTo(x + Math.cos(a) * (R - (i % 4 ? 11 : 17)), y + Math.sin(a) * (R - (i % 4 ? 11 : 17))); c.strokeStyle = i === 0 ? ROJO : CREMA; c.lineWidth = 3; c.stroke(); }
    const a = a0 + L * lit, baja = lit < 0.18 && Math.sin(t * 9) > 0; c.beginPath(); c.moveTo(x - Math.cos(a) * 9, y - Math.sin(a) * 9); c.lineTo(x + Math.cos(a) * (R - 16), y + Math.sin(a) * (R - 16)); c.strokeStyle = baja ? ORO : ROJO; c.lineWidth = 5; c.stroke(); c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fillStyle = CREMA; c.fill();
    txt(lit < 0.18 ? 'SECO' : 'DEPÓSITO', x, y + 32, 12, baja ? ORO : CREMA, 700, 'center'); txt('TURBO', x, y + R + 16, 13, TURQ, 800, 'center');
    const hx = x + 104; for (let i = 0; i < 5; i++) { const k = n.casco / 20 - i; rec(hx, y + 34 - i * 19, 30, 13, 4, 'rgba(15,47,58,.75)'); if (k > 0) rec(hx, y + 34 - i * 19, 30 * Math.min(1, k), 13, 4, n.casco < 40 ? ROJO : CREMA); } sombra(); txt('CASCO', hx + 15, y + 68, 13, CREMA, 700, 'center'); }
  // — Altura y velocidad
  { const x = tac ? 480 : W - 44, y = tac ? W < H ? 212 : 190 : H - 62, K = km(n.p.y); txt(K < 10 ? K.toFixed(1).replace('.', ',') : Math.round(K), x - 42, y, 74, CREMA, 800, 'right'); txt('km', x, y, 26, CREMA, 700, 'right'); if (!o.posado) txt(`${Math.round(n.v.length() * 3.6)} km/h`, x, y + 32, 22, CREMA, 600, 'right'); if (o.palanca > 0.02) { rec(x - 190, y + 17, 64, 9, 5, 'rgba(15,47,58,.7)'); rec(x - 190, y + 17, 64 * o.palanca, 9, 5, ORO); }
    if (n.aire < 0.98) { const r = 24; arco(x - 24, y - 110, r, 0, TAU, 'rgba(15,47,58,.7)', 8); arco(x - 24, y - 110, r, -Math.PI / 2, -Math.PI / 2 + TAU * n.aire, n.aire < 0.4 ? ROJO : '#9fe3ff', 8); txt('O₂', x - 24, y - 103, 18, CREMA, 800, 'center'); txt(n.aire < 0.5 ? 'Baja: no hay aire' : 'Poco aire', x - 62, y - 103, 19, CREMA, 700, 'right'); } }
  // — Racha
  if (o.racha.bote > 0.5) { const r = o.racha, x = W / 2, y = 62, s = 1 + paso01(0.25, 0, r.golpe) * 0.25; c.save(); c.translate(x, y); c.scale(s, s); txt(`${Math.round(r.bote)}`, -6, 0, 42, CREMA, 800, 'right'); txt(`×${r.mult.toFixed(1).replace('.0', '').replace('.', ',')}`, 8, 0, 42, r.mult >= 5 ? ORO : TURQ, 900); c.restore(); rec(x - 90, y + 12, 180, 7, 4, 'rgba(15,47,58,.55)'); rec(x - 90, y + 12, 180 * acota(r.t / r.T, 0, 1), 7, 4, r.mult >= 5 ? ORO : TURQ); r.gestos.forEach((g, i) => { c.globalAlpha = acota(g.t, 0, 1); txt(g.txt, x, y + 46 + i * 24, 20, CREMA, 700, 'center'); }); c.globalAlpha = 1; }
  // — Lo que está pasando
  if (o.suceso) { c.font = '700 22px Jost'; const s = o.suceso, w = Math.max(200, c.measureText(s.txt).width + 44), x = W / 2 - w / 2, y = H - (tac ? 300 : o.posado ? 300 : 172); nada(); c.globalAlpha = 0.88; rec(x, y, w, 46, 14, TINTA); c.globalAlpha = 1; rec(x + 14, y + 36, w - 28, 4, 2, 'rgba(255,244,224,.25)'); rec(x + 14, y + 36, (w - 28) * acota(s.k, 0, 1), 4, 2, s.k < 0.25 ? ROJO : '#ff9ad6'); txt(s.txt, W / 2, y + 27, 22, CREMA, 700, 'center'); sombra(); }
  // — Peticiones de botón
  if (o.accion) { c.font = '700 24px Jost'; const w = c.measureText(o.accion).width + 84, x = W / 2 - w / 2, y = H * 0.70; nada(); rec(x, y, w, 50, 25, CREMA); rec(x + 8, y + 8, 46, 34, 17, TINTA); txt(o.boton, x + 31, y + 33, o.boton.length > 2 ? 14 : 21, CREMA, 800, 'center'); txt(o.accion, x + 66, y + 33, 24, TINTA, 700); sombra(); }
  if (o.tension !== null && o.tension !== undefined) rampa(o);
  if (o.pulsoT > 0) arco(W - 66, tac ? 250 : 128, 19, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - o.pulsoT), TURQ, 5);
  o.mats.forEach((m, i) => { if (!m) return; const x = W - 48 - i * 78; const ym = tac ? 170 : 58; rombo(x - 30, ym, 9, MATERIALES[i].c); txt(m, x - 14, ym + 8, 23, CREMA, 800); });
  if (o.posado) posado(o);
  if (n.perdida && !o.posado && Math.sin(t * 14) > 0) txt('PÉRDIDA: BAJA EL MORRO', W / 2, H * 0.60, 26, '#ffb39a', 800, 'center'); nada();
}
/** La subida entera en una tira: capas, lugares vistos y récord. */
function altimetro(o) {
  const { n } = o, x = 40, y0 = tac ? 262 : 74, y1 = H - (tac ? W < H ? 620 : 335 : 250), L = y1 - y0, tt = FIS.tierra, top = tt ? TECHO : FIS.techo, Y = y => y1 - acota(y / top, 0, 1) * L; nada();
  c.globalAlpha = 0.9; rec(x - 9, y0 - 7, 18, L + 14, 9, TINTA); c.globalAlpha = 1; if (tt) CAPAS.forEach((k, i) => rec(x - 5, Y(k.y1) + 1, 10, Y(k.y0) - Y(k.y1) - 2, 4, COLS[i])); else { const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, DEF?.acento || COLS[0]); g.addColorStop(1, '#141c3c'); rec(x - 5, y0, 10, L, 5, g); }
  sombra(); for (const l of o.lugares) { const yy = Y(l.p[1]); c.beginPath(); c.arc(x + 15, yy, l.visto ? 3 : 4.5, 0, TAU); c.fillStyle = l.visto ? 'rgba(255,244,224,.6)' : l.obj ? ORO : CREMA; if (l.visto || l.obj || l.marca) c.fill(); }
  if (o.record > 60) { const yy = Y(o.record); c.beginPath(); c.moveTo(x - 9, yy); c.lineTo(x + 9, yy); c.strokeStyle = ORO; c.lineWidth = 3; c.stroke(); }
  if (o.previsto > 60 && o.previsto < top - 60) { const yy = Y(o.previsto); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(x - 14, yy); c.lineTo(x + 30, yy); c.strokeStyle = TURQ; c.lineWidth = 3; c.stroke(); c.setLineDash([]); if (Math.abs(yy - Y(n.p.y)) > 22) txt('Hoy', x + 34, yy + 5, 15, TURQ, 700); }
  const yy = Y(n.p.y); c.beginPath(); c.moveTo(x + 7, yy); c.lineTo(x + 25, yy - 9); c.lineTo(x + 25, yy + 9); c.closePath(); c.fillStyle = ROJO; c.fill(); if (tt) { const k = CAPAS.find(q => n.p.y < q.y1) || CAPAS[3]; txt(k.nombre, x + 32, yy + 6, 18, CREMA, 700); }
}
/** Reloj de posado: velocidad a la izquierda, caída a la derecha y la pista vista desde arriba, con el punto donde vas a tocar. */
function posado(o) {
  const q = o.posado, { n, t } = o, v = tac && W < H, x = W / 2, y = v ? H * 0.615 : H - 112, R = 66, s = n.v.length(), ba = Math.max(0, -n.v.y), A = Math.PI, arr = 0.86, k0 = acota(q.k, 0, 1), COL = ['#8df5b5', ORO, ROJO]; nada(); c.globalAlpha = k0 * 0.86; c.beginPath(); c.arc(x, y, R + 30, 0, TAU); c.fillStyle = TINTA; c.fill(); c.globalAlpha = k0;
  // velocidad: 0 a 60 m/s, franja buena en verde. Caída: 0 a 14 m/s, buena por debajo de 5
  const I = POSADO.ideal.map(k => k / POSADO.tope), g = (a, b, col, an) => arco(x, y, R + 14, Math.min(a, b), Math.max(a, b), col, an); g(A - arr, A + arr, 'rgba(255,244,224,.16)', 11); g(-arr, arr, 'rgba(255,244,224,.16)', 11); if (!q.rueda) g(velA(I[0], A, arr), velA(I[1], A, arr), COL[0], 11); g(arr - 5 / 14 * arr * 2, arr, COL[0], 11); g(-arr, -arr + 0.5 * arr * 2, 'rgba(240,83,45,.75)', 11);
  const aguja = (a, col) => { c.beginPath(); c.moveTo(x + Math.cos(a) * (R + 3), y + Math.sin(a) * (R + 3)); c.lineTo(x + Math.cos(a) * (R + 26), y + Math.sin(a) * (R + 26)); c.strokeStyle = TINTA; c.lineWidth = 10; c.stroke(); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); }; aguja(velA(s / POSADO.tope, A, arr), CREMA); aguja(arr - acota(ba / 14, 0, 1) * arr * 2, CREMA);
  // planta: la pista fija en el centro, girada con tu rumbo
  const f = ejesXZ(n), E = 46 / (q.pl.r * 3.4), P = (X, Z) => { const dx = X - q.pl.x, dz = Z - q.pl.z, a = (-dx * f.z + dz * f.x) * E, b = (dx * f.x + dz * f.z) * E, l = Math.hypot(a, b), k = l > R - 8 ? (R - 8) / l : 1; return [x + a * k, y - b * k, k]; };
  c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,244,224,.07)'; c.fillRect(x - R, y - R, R * 2, R * 2); { const a = P(q.pl.x + q.ex * 400, q.pl.z + q.ez * 400); c.setLineDash([4, 7]); c.beginPath(); c.moveTo(x, y); c.lineTo(a[0], a[1]); c.strokeStyle = 'rgba(255,207,116,.75)'; c.lineWidth = 4; c.stroke(); c.setLineDash([]); } arco(x, y, q.pl.r * E, 0, TAU, CREMA, 3.5); arco(x, y, q.pl.r * E * 0.3, 0, TAU, 'rgba(255,244,224,.6)', 2);
  const na = P(n.p.x, n.p.z); c.beginPath(); c.moveTo(na[0], na[1] - 9); c.lineTo(na[0] + 7, na[1] + 7); c.lineTo(na[0], na[1] + 3); c.lineTo(na[0] - 7, na[1] + 7); c.closePath(); c.fillStyle = CREMA; c.fill(); if (q.cae && !q.rueda) { const z = P(q.cae.x, q.cae.z), r = 7 + Math.sin(t * 9) * 1.2; arco(z[0], z[1], r, 0, TAU, TINTA, 7); arco(z[0], z[1], r, 0, TAU, COL[q.col], 3.5); } c.restore(); sombra();
  txt(Math.round(s * 3.6), x - R - 42, y + 2, 32, CREMA, 800, 'right'); txt('km/h', x - R - 42, y + 24, 16, CREMA, 600, 'right'); txt(q.rueda ? 'En el suelo' : `${Math.max(0, Math.round(n.p.y - q.pl.y - 2))} m`, x + R + 42, y + 2, q.rueda ? 22 : 32, CREMA, 800); if (!q.rueda) txt(ba > 7 ? 'caída fuerte' : ba > 5 ? 'cae rápido' : 'cae suave', x + R + 42, y + 24, 16, ba > 7 ? '#ffb39a' : ba > 5 ? ORO : '#bdf7d3', 700);
  const u = o.guia; if (u && u.txt) { const Y = y - R - 52, T1 = u.tecla; c.font = '700 22px Jost'; const w = c.measureText(u.txt).width + (T1 ? 74 : 36), X = x - w / 2; nada(); c.globalAlpha = k0; rec(X, Y - 30, w, 44, 22, u.mal ? ROJO : CREMA); if (T1) { rec(X + 7, Y - 24, 42, 32, 16, TINTA); txt(T1, X + 28, Y - 1, T1.length > 2 ? 13 : 19, CREMA, 800, 'center'); } txt(u.txt, X + (T1 ? 58 : 18), Y - 1, 22, u.mal ? '#fff' : TINTA, 700); sombra(); } c.globalAlpha = 1; nada();
}
const velA = (k, A, arr) => A - arr + acota(k, 0, 1) * arr * 2, fxz = { x: 0, z: -1 }; function ejesXZ(n) { v.set(0, 0, -1).applyQuaternion(n.q); const l = Math.hypot(v.x, v.z) || 1; fxz.x = v.x / l; fxz.z = v.z / l; return fxz; }
function estrella(x, y, r, col, borde) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); if (col) { c.fillStyle = col; c.fill(); } c.strokeStyle = borde; c.lineWidth = 4; c.stroke(); }
/** La nota al pararte: tres estrellas y qué ha contado en cada una. */
function pintaNota(p) {
  const q = p.nota, x = W / 2, y = H * (W < H ? 0.24 : 0.22), sal = paso01(0, 0.25, p.t) * paso01(p.dura, p.dura - 0.25, p.t); nada(); c.globalAlpha = sal * 0.82; rec(x - 262, y - 116, 524, 252, 34, TINTA); c.globalAlpha = sal; sombra(); txt(q.txt, x, y - 58, 42, CREMA, 900, 'center');
  for (let i = 0; i < 3; i++) { const k = paso01(0.25 + i * 0.28, 0.45 + i * 0.28, p.t), on = i < q.est, X = x + (i - 1) * 84, Y = y + (i === 1 ? -6 : 4); estrella(X, Y, 32, 'rgba(15,47,58,.6)', 'rgba(255,244,224,.55)'); if (on && k > 0) estrella(X, Y, 32 * (0.4 + 0.6 * k + Math.sin(k * Math.PI) * 0.45), ORO, '#fff4e0'); }
  const F = [['Toque', q.toque, q.botes ? 'con bote' : `${q.baja.toFixed(1).replace('.', ',')} m/s`], ['Centro', q.centro, `a ${Math.round(q.D)} m`], ['Entrada', q.entrada, q.entrada > 0.9 ? 'por la senda' : q.entrada > 0.3 ? 'casi' : 'a tu aire']]; F.forEach(([a, b, t], i) => { const X = x + (i - 1) * 150, Y = y + 74; txt(a, X, Y, 20, CREMA, 800, 'center'); nada(); rec(X - 50, Y + 10, 100, 9, 5, 'rgba(15,47,58,.75)'); rec(X - 50, Y + 10, Math.max(9, 100 * b * paso01(0.2, 0.9, p.t)), 9, 5, b > 0.75 ? '#8df5b5' : b > 0.4 ? ORO : ROJO); sombra(); txt(t, X, Y + 40, 17, CREMA, 600, 'center'); }); c.globalAlpha = 1; nada();
}
function rampa(o) { const x = W / 2, y = tac && W < H ? H * 0.22 : H - 58, w = 420, k = o.tension; nada(); rec(x - w / 2 - 8, y - 8, w + 16, 42, 21, TINTA); rec(x - w / 2, y, w, 26, 13, 'rgba(255,244,224,.16)'); rec(x - w / 2 + w * o.zona[0], y, w * (o.zona[1] - o.zona[0]), 26, 6, ORO); if (k > 0.01) rec(x - w / 2, y + 5, Math.max(16, w * k), 16, 8, k > o.zona[1] ? ROJO : TURQ); sombra(); txt(k > 0.05 ? 'Suelta en la franja dorada' : o.pista, x, y - 24, 24, CREMA, 700, 'center'); }
function pintaFoto(o) {
  const f = o.foto, w = W * 0.78, h = H * 0.78, x = (W - w) / 2, y = (H - h) / 2; c.fillStyle = 'rgba(8,26,36,.55)'; c.beginPath(); c.rect(0, 0, W, H); c.roundRect(x, y, w, h, 10); c.fill('evenodd'); c.strokeStyle = CREMA; c.lineWidth = 3; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { c.beginPath(); c.moveTo(a + (a > W / 2 ? -44 : 44), b); c.lineTo(a, b); c.lineTo(a, b + (b > H / 2 ? -44 : 44)); c.stroke(); } c.globalAlpha = 0.25; c.lineWidth = 1.5; for (const k of [1 / 3, 2 / 3]) { c.beginPath(); c.moveTo(x + w * k, y); c.lineTo(x + w * k, y + h); c.moveTo(x, y + h * k); c.lineTo(x + w, y + h * k); c.stroke(); } c.globalAlpha = 1; sombra();
  if (f.obj) { const q = aPantalla(f.obj.p, o.cam); arco(q.x, q.y, 26, 0, TAU, f.nota > 0.75 ? ORO : CREMA, 4); txt(f.obj.nombre, x + 18, y + h + 34, 26, CREMA, 800); for (let i = 0; i < 5; i++) rombo(x + w - 24 - (4 - i) * 30, y + h + 26, 10, i < Math.ceil(f.nota * 5) ? ORO : 'rgba(255,244,224,.25)', null); } else txt('Busca algo que merezca la foto', x + 18, y + h + 34, 24, CREMA, 600); txt(o.pista, W / 2, y - 24, 20, CREMA, 600, 'center'); nada();
}
// ── Mapa del mundo
let hecho = null, lam = null;
function lamina() { if (hecho === (DEF ? DEF.id : 'tierra') && lam) return lam; hecho = DEF ? DEF.id : 'tierra'; const N = 300; lam = document.createElement('canvas'); lam.width = lam.height = N; const q = lam.getContext('2d'), im = q.createImageData(N, N), h2 = s => { const a = parseInt(s.slice(1), 16); return [a >> 16, a >> 8 & 255, a & 255]; }, S = (DEF ? [DEF.suelo[2], DEF.suelo[0], DEF.suelo[4]] : ['#e9c98d', '#8fb35a', '#c48a6a']).map(h2), M = h2(DEF ? DEF.astro.bajo : '#3f9fb0'), al = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) al[y * N + x] = altura((x / N * 2 - 1) * RADIO, (y / N * 2 - 1) * RADIO);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, h = al[i], p = acota((h - (al[i - 1] ?? h)) / 26, -0.5, 0.5), d = Math.hypot(x - N / 2, y - N / 2) / (N / 2); let k = M; if (h > 2 && !(DEF && !DEF.relieve)) { const u = acota(h / 260, 0, 1); k = u < 0.12 ? S[0] : S[1].map((a, j) => mezcla(a, S[2][j], paso01(0.15, 1, u))); } for (let j = 0; j < 3; j++) im.data[i * 4 + j] = acota(k[j] * (1 + p) * (h > 2 && h % 60 < 4 ? 0.86 : 1), 0, 255); im.data[i * 4 + 3] = d > 1 ? 0 : 255; } q.putImageData(im, 0, 0); return lam; }
export function pintaMapa(lienzo, o) {
  const k = Math.min(devicePixelRatio || 1, 2), w = lienzo.clientWidth, h = lienzo.clientHeight; lienzo.width = w * k; lienzo.height = h * k; const q = lienzo.getContext('2d'); q.setTransform(k, 0, 0, k, 0, 0); const R = h / 2 - 6, X = w / 2, Y = h / 2, P = p => [X + p[0] / RADIO * R, Y + p[2] / RADIO * R]; q.imageSmoothingQuality = 'high'; q.drawImage(lamina(), X - R, Y - R, R * 2, R * 2); q.beginPath(); q.arc(X, Y, R, 0, TAU); q.strokeStyle = TINTA; q.lineWidth = 4; q.stroke(); q.textAlign = 'center'; q.lineJoin = 'round'; const puestos = [];
  for (const l of LUGARES) { const st = o.estado(l); if (!st) continue; const [x, y] = P(l.p), col = l.base ? '#fff4e0' : st === 1 ? '#f0532d' : '#ffcf74'; q.beginPath(); q.moveTo(x, y - 8); q.lineTo(x + 8, y); q.lineTo(x, y + 8); q.lineTo(x - 8, y); q.closePath(); q.fillStyle = col; q.fill(); q.strokeStyle = TINTA; q.lineWidth = 2.5; q.stroke(); q.font = '700 14px Jost'; const nom = `${st === 1 ? l.nombre : '¿?'} · ${Math.round(km(l.p[1]))} km`; let yy = y + 24; while (puestos.some(b => Math.abs(b[0] - x) < 105 && Math.abs(b[1] - yy) < 15)) yy += 15; puestos.push([x, yy]); q.strokeStyle = 'rgba(255,244,224,.85)'; q.lineWidth = 4; q.strokeText(nom, x, yy); q.fillStyle = TINTA; q.fillText(nom, x, yy); }
  if (o.nave) { const [x, y] = P([o.nave.p.x, 0, o.nave.p.z]); q.save(); q.translate(x, y); q.rotate(Math.atan2(o.nave.f.x, -o.nave.f.z)); q.beginPath(); q.moveTo(0, -14); q.lineTo(10, 10); q.lineTo(0, 5); q.lineTo(-10, 10); q.closePath(); q.fillStyle = ROJO; q.fill(); q.strokeStyle = CREMA; q.lineWidth = 3; q.stroke(); q.restore(); }
}
