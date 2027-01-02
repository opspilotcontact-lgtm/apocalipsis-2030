// Posar la nave: reducir, alinearse, tocar suave y pararse en el centro. Nadie lo hace por ti.
import { T, gouache } from './pintura.js';
import { Molde, luz } from './molde.js';
import { G, golpea } from './salida.js';
import * as P from './partida.js';
import { E, OPC, vibra, boton } from './entrada.js';
import { ejes, POSADO, densidad } from './vuelo.js';
import { choque, plazas } from './mundo.js';
import { aviso } from './ui.js';
import { son } from './sonido.js';
import { acota, paso01, mezcla } from './ruido.js';

const a = new T.Vector3(), b = new T.Vector3(), N = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
export const PUERTAS = 7, PASO = 25, PEND = 0.165, BOTE = 7; // farolillos de la senda y su pendiente
export const plaza = l => plazas.get(l) || { x: l.p[0], y: l.p[1], z: l.p[2], r: 13 };
/** Centro de la pareja de farolillos i: 0 es la más cercana a la pista. */
const puerta = (o, i, v) => { const d = o.pl.r + 9 + i * PASO; return v.set(o.pl.x + o.ex * d, o.pl.y + 3 + d * PEND, o.pl.z + o.ez * d); };

// ── La entrada: de 24 rumbos, el más despejado; a igualdad, el que te pilla de cara
const libres = new WeakMap();
export function rumbos(l) { let R = libres.get(l); if (R) return R; const pl = plaza(l); R = []; for (let k = 0; k < 24; k++) { const g = k / 24 * Math.PI * 2, x = Math.sin(g), z = Math.cos(g); let p = 0; for (let d = 8; d < 200; d += 12) { const h = 3 + d * PEND; p += Math.min(1, choque(a.set(pl.x + x * d, pl.y + h, pl.z + z * d), N) / Math.min(h * 0.9, 11)) < 0.97 ? 1 + (200 - d) / 80 : 0; } for (let d = 8; d < 90; d += 14) if (choque(a.set(pl.x - x * d, pl.y + 5 + d * 0.3, pl.z - z * d), N) < 4) p += 0.35; R.push({ x, z, p }); } const m = Math.min(...R.map(r => r.p)); R = R.filter(r => r.p < m + 0.4); R.peor = m; libres.set(l, R); return R; }
export function senda(l, n = G.n) { const pl = plaza(l), dx = n.p.x - pl.x, dz = n.p.z - pl.z, d = Math.hypot(dx, dz) || 1, e = ejes(n).f; let m = null, v = -9; for (const r of rumbos(l)) { const c = (r.x * dx + r.z * dz) / d - 0.5 * (r.x * e.x + r.z * e.z); if (c > v) { v = c; m = r; } } return { l, pl, ex: m.x, ez: m.z }; }

// ── Farolillos, mira y plomada
let guia = null;
function crearGuia(esc) {
  const mat = gouache({ trazo: 3 }), farol = (c, o) => { const m = new Molde(); m.bola(0, 0, 0, 1.5, luz(c), 1.5, 1.25, 12, 8).cil(0, 1.5, 0, 0.5, 0.75, 0.5, o, 10).cil(0, -1.45, 0, 0.75, 0.45, 0.5, o, 10).cil(0, -2.6, 0, 0.07, 0.07, 1.9, o, 4).bola(0, -3.6, 0, 0.24, luz(c)); return m.malla(null).geometry; };
  const mira = c => { const m = new Molde(); m.toro(0, 0, 0, 3.1, 0.26, luz(c), Math.PI / 2, 0, 0, 6, 32); for (let k = 0; k < 4; k++) { const g = k * Math.PI / 2; m.caja(Math.cos(g) * 4.4, 0, Math.sin(g) * 4.4, 2.2, 0.35, 0.5, luz(c), -g); } return m.malla(null).geometry; }, aro = c => { const m = new Molde(); m.toro(0, 0, 0, 1, 0.035, luz(c), Math.PI / 2, 0, 0, 5, 44); return m.malla(null).geometry; };
  const inst = (g, k) => { const I = new T.InstancedMesh(g, mat, k); I.frustumCulled = false; I.castShadow = false; I.visible = false; esc.add(I); return I; }, C = ['#8df5b5', '#ffcf5a', '#ff6a4a'];
  return { farol: [farol('#ffd069', '#a8553a'), farol('#8df5b5', '#2f7f6a')].map(g => inst(g, PUERTAS * 2)), mira: C.map(c => inst(mira(c), 1)), aro: C.map(c => inst(aro(c), 1)), borde: inst(aro('#fff0c0'), 2), plomo: inst((() => { const m = new Molde(); m.cil(0, 0.5, 0, 0.09, 0.09, 1, luz('#fff4e0'), 5); return m.malla(null).geometry; })(), 1), mat, ver: 0 };
}
const pon = (I, i, p, q, x, y = x, z = x) => { I.setMatrixAt(i, M.compose(p, q, S.set(x, y, z))); I.instanceMatrix.needsUpdate = true; };
/** Pinta la ayuda en el mundo. Se llama en cada fotograma. */
export function pasoGuia(dt, esc) {
  const V = G.V, o = V && ['vuelo', 'pausa', 'foto'].includes(G.estado) ? V.pos || V.senda : null; if (!guia) { if (!o) return; guia = crearGuia(esc); } const g = guia; g.ver = mezcla(g.ver, o ? 1 : 0, 1 - Math.exp(-dt * 5)); const t = G.t, on = o && g.ver > 0.02, pos = V ? V.pos : null; Q.identity();
  for (const I of g.farol) I.visible = on; g.borde.visible = on; for (const I of [...g.mira, ...g.aro]) I.visible = false; g.plomo.visible = false; if (!on) return;
  for (let i = 0; i < PUERTAS; i++) { puerta(o, i, a); const w = 7.5 + i * 0.9, ola = 1 + 0.35 * Math.max(0, Math.sin(t * 5 + i * 0.9)) ** 6, ya = pos && pos.puertas[i]; for (const s of [-1, 1]) { b.copy(a); b.x += -o.ez * s * w; b.z += o.ex * s * w; b.y += Math.sin(t * 1.3 + i + s) * 0.35; const k = (1 + i * 0.07) * ola * g.ver, j = i * 2 + (s > 0 ? 1 : 0); pon(g.farol[0], j, b, Q, ya ? 0 : k); pon(g.farol[1], j, b, Q, ya ? k : 0); } }
  a.set(o.pl.x, o.pl.y + 0.55, o.pl.z); const la = (t * 0.55) % 1; pon(g.borde, 0, a, Q, o.pl.r * 0.97, 9); pon(g.borde, 1, a, Q, o.pl.r * (1.9 - la * 0.93) * g.ver, 5);
  if (!pos || pos.rueda || !pos.cae) return; const c = pos.col, h = Math.max(0, G.n.p.y - pos.cae.y - 2); Q.setFromUnitVectors(Y, pos.nor); a.copy(pos.cae).addScaledVector(pos.nor, 0.7); const e = 1 + pos.cae.distanceTo(G.n.p) * 0.004; g.mira[c].visible = g.aro[c].visible = true; pon(g.mira[c], 0, a, Q, e); pon(g.aro[c], 0, a, Q, 3.2 * e + h * 0.36, 5); // el aro se cierra según bajas: cuando toca la mira, tocas tú
  if (pos.h < 60) { g.plomo.visible = true; a.copy(G.n.p); a.y -= pos.h; pon(g.plomo, 0, a, Q.identity(), 1, Math.max(0.1, pos.h - 1.8), 1); }
}

// ── La maniobra
const AVISA = { lento: 'Muy lento: da un toque de gas', deprisa: 'Muy rápido: frena', hunde: 'Bajas muy deprisa: tira del stick', pasado: 'Te has pasado. Da gas y otra vuelta' };
function entra(l) { const V = G.V, n = G.n; V.pos = { ...(V.senda && V.senda.l === l ? V.senda : senda(l)), t: 0, k: 0, h: 99, alto: 99, puertas: [], rueda: false, toque: null, botes: 0, cae: null, nor: new T.Vector3(0, 1, 0), col: 1, bip: 0, quieto: 0, tB: 0, punto: new T.Vector3() }; V.raspa = 0; E.palanca = 0; n.roll = 0; son.tren(1); vibra(0.35, 0.5, 160); }
export function alAire(txt) { const V = G.V; if (!V || !V.pos) return; V.pos = null; V.senda = null; V.noPos = 1.4; son.tren(0); if (txt) aviso(txt, '#2f8ba0'); }
/** Antes de la física: entrar o salir de la maniobra y la ayuda opcional. */
export function antesDePosar(ctl, dt) {
  const { n, V } = G, sp = n.v.length(); V.noPos = Math.max(0, (V.noPos || 0) - dt); const fino = 1 - acota((densidad(n.p.y) - 0.1) / 0.3, 0, 1);
  if (!V.pos) { const l = V.cerca; if (!l || V.g || V.noPos > 0 || n.impulso > 0) { if (!l) V.senda = null; return; } const pl = plaza(l), D = Math.hypot(pl.x - n.p.x, pl.z - n.p.z); if (!V.senda || V.senda.l !== l || D > 150 && V.t > (V.tSenda || 0)) { V.senda = senda(l); V.tSenda = V.t + 0.7; } const f = ejes(n).f, de = (f.x * (pl.x - n.p.x) + f.z * (pl.z - n.p.z)) / (D * (Math.hypot(f.x, f.z) || 1)); if (ctl.freno > 0.25 && sp < POSADO.entra + 30 * fino && D < 390 && (de > 0.3 || D < 50) && n.p.y > pl.y - 8 && n.p.y < pl.y + 150) entra(l); return; }
  const o = V.pos, pl = o.pl; if (o.rueda && ctl.y > 0.3 && ctl.gas > 0.3 && sp > 18) { o.rueda = false; n.v.y = 4; n.p.y += 0.3; } o.t += dt; o.k = Math.min(1, o.k + dt * 1.6); const dx = pl.x - n.p.x, dz = pl.z - n.p.z, D = Math.hypot(dx, dz);
  if (E.pulsa.x && n.turbo > 0.02) return alAire('Al aire'); ctl.turbo = 0; if (ctl.gas > 0.5 && ctl.freno < 0.1 && sp > POSADO.vuelta && o.t > 1) return alAire('Al aire'); if (D > 420 || n.p.y < pl.y - 30 || n.p.y > pl.y + 190) return alAire();
  // ayuda: 0 ninguna, 1 poca, 2 mucha. Solo empuja hacia la pista si ya la tienes delante
  const ay = [0, 0.3, 1][OPC.posado ?? 1]; if (ay && !o.rueda && D > 4) { const f = ejes(n).f, q = Math.hypot(f.x, f.z) || 1, cr = (f.x * dz - f.z * dx) / q / D, de = (f.x * dx + f.z * dz) / q / D; if (de > 0.72) { ctl.x = acota(ctl.x + acota(cr * 2.6, -0.5, 0.5) * ay * (1 - Math.abs(ctl.x) * 0.7), -1, 1); if (ay === 1 && D > pl.r) { const ideal = pl.y + 3 + D * PEND; ctl.y = acota(ctl.y + acota((ideal - n.p.y) * 0.05, -0.5, 0.5) * (1 - Math.abs(ctl.y)), -1, 1); } } if (ay === 1 && o.h < 7 && n.v.y < -4) ctl.y = Math.max(ctl.y, 0.45); }
}
/** Contacto con el suelo en plena maniobra. Devuelve true si lo resuelve él. */
export function toca(d, nor) {
  const { n, V } = G, o = V.pos; if (!o || G.estado !== 'vuelo') return false; const c = POSADO.contacto;
  // el escalón de la pista: si llegas corto, las ruedas lo suben con un golpe en vez de dejarte clavado
  { const pl = o.pl, dx = pl.x - n.p.x, dz = pl.z - n.p.z, D = Math.hypot(dx, dz); if (d <= c + 0.3 && nor.y < 0.78 && D < pl.r + 5 && n.p.y > pl.y - 4 && n.p.y < pl.y + 2.4 && -n.v.y <= BOTE) { n.p.x += dx / D * 1.5; n.p.z += dz / D * 1.5; n.p.y = pl.y + 0.15 + c; o.toque = { baja: Math.max(5, -n.v.y, o.toque ? o.toque.baja : 0), s: Math.hypot(n.v.x, n.v.z) }; n.v.y = 0; if (!o.escalon) { o.escalon = true; son.golpe(0.25); vibra(0.7, 0.3, 140); G.tiembla = Math.max(G.tiembla, 0.35); } o.rueda = D < pl.r + 1; return true; } }
  if (o.rueda) { if (d > c + 1.1 || nor.y < 0.78) { o.rueda = false; return false; } n.p.addScaledVector(nor, c - d); n.v.y = 0; return true; }
  if (d > c || nor.y < 0.78) return false; if (n.v.dot(nor) > 0.5) { n.p.addScaledVector(nor, c - d); return true; } const baja = Math.max(0, -n.v.dot(nor)), s = Math.hypot(n.v.x, n.v.z); n.p.addScaledVector(nor, c - d); G.fx.chispa(a.copy(n.p).addScaledVector(nor, -1.8), b.copy(n.v).multiplyScalar(0.3), { n: 8 + baja * 2 | 0, abre: 8 + baja * 2, c: baja > 8 ? 1 : 0, t: 0.5 }); if (o.t < o.tB) { n.v.y = Math.max(n.v.y, 3); return true; } o.toque = { baja: Math.max(baja, o.toque ? o.toque.baja * 0.8 : 0), s };
  if (baja > BOTE || s > 42) { o.botes++; o.tB = o.t + 0.45; n.v.y = acota(baja * 0.42, 3, 7); golpea(Math.max(0, baja - BOTE) * 2.4 + Math.max(0, s - 42) * 0.5, 'roto'); son.golpe(0.35); vibra(0.9, 0.5, 200); G.tiembla = Math.max(G.tiembla, 0.5); if (G.estado === 'vuelo') aviso(baja > BOTE ? 'Bote: bajabas muy deprisa' : 'Bote: demasiado rápido', '#f0532d'); return true; }
  o.rueda = true; n.v.y = 0; son.toca(baja); vibra(acota(baja / 9, 0.15, 0.8), 0.4, 120); G.tiembla = Math.max(G.tiembla, baja * 0.05); return true;
}
/** Después de la física: dónde vas a caer, puertas, sensor de aparcar y parada. */
export function despuesDePosar(dt) {
  const { n, V } = G, o = V.pos; if (!o) return; const pl = o.pl, sp = n.v.length(), dx = n.p.x - pl.x, dz = n.p.z - pl.z, D = Math.hypot(dx, dz);
  // suelo bajo la nave y punto de caída
  let h = 0; for (let k = 0; k < 14; k++) { const q = choque(a.copy(n.p).addScaledVector(Y, -h), N); if (q < 0.3) break; h += Math.max(0.4, q * 0.95); if (h > 180) break; } o.h = h; o.alto = Math.max(0, h - 1.9); o.cae = null;
  if (!o.rueda && n.v.y < -0.4) { b.copy(n.v).normalize(); let t = 0; for (let k = 0; k < 40 && t < 320; k++) { const q = choque(a.copy(n.p).addScaledVector(b, t), N) - 1.6; if (q < 0.5) { o.punto.copy(a); o.punto.y -= 1.4; o.cae = o.punto; o.nor.copy(N.y > 0.5 ? N : Y); break; } t += Math.max(0.8, q * 0.9); } }
  const C = o.cae || n.p, e = Math.hypot(C.x - pl.x, C.z - pl.z), llano = Math.abs(C.y - pl.y) < 5; o.error = e; o.col = (o.cae || o.rueda) && llano ? e < pl.r ? 0 : e < pl.r + 20 ? 1 : 2 : 2;
  // puertas: se encienden al pasar entre los farolillos
  for (let i = 0; i < PUERTAS; i++) if (!o.puertas[i]) { puerta(o, i, a); if (Math.hypot(a.x - n.p.x, a.z - n.p.z) < 7 + i * 0.8 && Math.abs(a.y - n.p.y) < 8 + i) { o.puertas[i] = 1; son.gota(PUERTAS - i); vibra(0.05, 0.3, 40); } }
  // sensor de aparcar: pita más deprisa cuanto menos falta
  if (!o.rueda && o.col < 2 && (o.bip -= dt) < 0) { o.bip = acota(o.alto / 32, 0.10, 0.9); son.sensor(o.col); }
  const ba = -n.v.y, de = -(n.v.x * dx + n.v.z * dz); o.mal = o.rueda ? null : sp > 33 && D < 130 ? 'deprisa' : n.perdida ? 'lento' : ba > BOTE && o.alto < 30 ? 'hunde' : de < 0 && D > pl.r + 14 && D < 140 && o.alto > 4 ? 'pasado' : null;
  const nov = P.S.stats.posados < 5; o.txt = o.mal ? AVISA[o.mal] : o.rueda ? sp > 2 ? D > pl.r ? 'Rueda hasta el centro de la pista' : 'Frena y párate en el centro' : '' : !nov ? '' : sp > 29 ? 'Mantén el freno: reduce hasta la zona verde' : o.alto < 9 ? 'Tira un poco del stick para tocar suave' : o.col ? 'Pon la mira sobre la pista' : 'Así. Mantén la mira en el centro'; o.tecla = o.rueda && sp > 2 && D < pl.r || !o.mal && sp > 29 || o.mal === 'deprisa' ? 'l2' : o.mal === 'lento' || o.mal === 'pasado' ? 'r2' : '';
  if (o.rueda) { if (sp > 6 && Math.random() < 0.5) G.fx.chispa(a.copy(n.p).addScaledVector(Y, -1.8), b.copy(n.v).multiplyScalar(0.2), { n: 1, abre: 5, c: 0, t: 0.35 }); if (sp < 1.6 && E.gas < 0.1) { o.quieto += dt; if (o.quieto > (D < pl.r ? 0.35 : 2.2)) { if (D < pl.r + 34 && Math.abs(n.p.y - pl.y) < 9) return G.aterriza(o.l, puntua(o, D)); if (o.quieto > 6) { V.pos = null; return G.fin('posado'); } } } else o.quieto = 0; if (sp > 44) alAire('Al aire'); }
}
/** La nota: toque, entrada y centro. Tres estrellas si clavas las tres. */
export function puntua(o, D) {
  const pl = o.pl, toque = o.toque ? 1 - paso01(2.6, 8, o.toque.baja) : 0, centro = 1 - paso01(pl.r * 0.16, pl.r * 1.05, D), n = o.puertas.filter(Boolean).length, entrada = acota(n / 4, 0, 1) * (o.botes ? 0.5 : 1), t = o.botes ? toque * 0.4 : toque, v = t * 0.42 + centro * 0.38 + entrada * 0.20, est = v > 0.80 ? 3 : v > 0.5 ? 2 : 1;
  return { est, toque: t, centro, entrada, baja: o.toque ? o.toque.baja : 9, D, botes: o.botes, txt: est === 3 ? '¡Como una pluma!' : est === 2 ? 'Buen aterrizaje' : o.botes ? 'Aterrizaje a botes' : 'En tierra, que no es poco' };
}
/** Cobra el aterrizaje: la racha vale más y cada estrella nueva en una pista da materiales. */
export function pagaPosado(l, r, ganaMat) {
  const s = P.S, V = G.V, k = `${s.mundo}/${l.id}`, antes = s.posados[k] || 0, sube = Math.max(0, r.est - antes), ya = V.posados || (V.posados = new Set()); s.stats.posados++; if (r.est === 3) s.stats.plumas++; if (V.racha.bote > 1) V.racha.bote *= 1 + 0.25 * (r.est - 1); V.xp += (ya.has(l.id) ? 0 : 6 * r.est) + sube * 14; ya.add(l.id); r.mats = sube; if (sube) { s.posados[k] = r.est; for (let i = 0; i < sube; i++) ganaMat((s.vuelos + i) % 3, 1 + Math.floor(s.dist / 3)); } r.record = sube > 0 && antes > 0; return r;
}
export const pista = o => o && { txt: o.txt, tecla: o.tecla ? boton(o.tecla) : '', mal: !!o.mal };
