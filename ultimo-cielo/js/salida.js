// Una salida: todo lo que pasa entre la rampa y el suelo. Racha, rasante, tonel, gancho, pulso, aros, ballenas y golpes.
import { T, U } from './pintura.js';
import * as P from './partida.js';
import { E, OPC, vibra, boton } from './entrada.js';
import { paso, pasoPosado, ejes, FIS, TECHO, km, densidad } from './vuelo.js';
import { choque, viento, nivelTormenta, sobreOla, TERMICAS, globitos, aros, ballenas, meteoros, hallazgos, fotos, vetasLista, MATERIALES, DEF } from './mundo.js';
import { LUGARES, SUELTOS } from './lugares.js';
import { PIEZAS, PINTURAS } from './piezas.js';
import { RADIO, RESCATADOS } from './historia.js';
import { aviso, cartel, radio } from './ui.js';
import { son } from './sonido.js';
import { acota, paso01, mezcla } from './ruido.js';
import { antesDePosar, toca, despuesDePosar, plaza } from './posado.js';
import { pasoVida, preparaVida, marcasVida, ganchosVida, finVida } from './vida.js';

/** Estado compartido con juego.js. */
export const G = { estado: 'carga', n: null, V: null, M: null, modelo: null, fx: null, cam: null, t: 0, tiembla: 0, dano: 0, flash: 0, fin: () => {}, aterriza: () => {}, bazar: () => {} };
const N = new T.Vector3(), W = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Quaternion(), m4 = new T.Matrix4(), CERO = new T.Vector3(), ctl = { x: 0, y: 0, gas: 0, freno: 0, turbo: 0 };
const curva = v => Math.sign(v) * Math.pow(Math.abs(v), 1.35), es = (v, d = 0) => v.toFixed(d).replace('.', ',');
export const clave = s => DEF ? `${s.id}@${DEF.visita}` : s.id;
export const ctxEncargo = () => { const alto = Math.max(900, DEF ? 1500 : P.S.stats.max); return { lugares: LUGARES.filter(l => !l.baliza && l.id !== P.S.base && (DEF || l.p[1] < alto + 500)), aros: !!DEF && aros.length > 0 || alto > 2300, ballenas: DEF ? ballenas.length > 0 : alto > 1500, max: DEF ? 2000 : Math.min(alto, TECHO), km: y => km(y).toFixed(km(y) < 10 ? 1 : 0).replace('.', ',') }; };

export function nuevaSalida() {
  for (const g of globitos) { g.usado = -999; if (g.casa) g.p.copy(g.casa); } for (const r of aros) r.usado = -99;
  const S = P.S; S.vuelos++;
  G.V = { t: 0, max: 0, dist: 0, mats: [0, 0, 0], xp: 0, hechos: [], toneles: 0, aros: 0, arosSeg: 0, tAro: -99, ballena: 0, raspado: 0, mejorRacha: 1, toco: 0, quieto: 0, inv: 0, marcas: new Map(), visto: new Set(), pulso: null, tPulso: 0, g: null, mira: null, tMira: 0, raspa: 0, tTonel: -9, golpes: 0, accion: null, cerca: null, tRadio: 0, tut: 0, term: 0, rayo: 3, record: S.stats.max, recDicho: false,
    racha: { bote: 0, mult: 1, t: 0, T: 6, golpe: 9, gestos: [] } }; preparaVida();
}
// ── Racha: cada gesto suma al bote; si paras, se cobra; si chocas, se pierde la mitad.
export function gesto(txt, v, m = 0.5) { const r = G.V.racha; r.bote += v * r.mult; r.mult = Math.min(10, r.mult + m); r.T = Math.max(3.4, 6.2 - r.mult * 0.26); r.t = r.T; r.golpe = 0; if (txt) { r.gestos.unshift({ txt, t: 1.6 }); if (r.gestos.length > 3) r.gestos.pop(); } G.V.mejorRacha = Math.max(G.V.mejorRacha, Math.floor(r.mult)); }
function cobra() { const V = G.V, r = V.racha; if (r.bote > 0.5) { V.xp += r.bote; if (r.bote > 30) { aviso(`+${Math.round(r.bote)} de asombro`, '#f0b64a'); son.nivel(); } } P.S.stats.rachas = Math.max(P.S.stats.rachas, V.mejorRacha); r.bote = 0; r.mult = 1; }
export const cierraRacha = cobra;
function pasoRacha(dt) { const r = G.V.racha; r.golpe += dt; r.gestos = r.gestos.filter(g => (g.t -= dt) > 0); if (r.bote > 0) { r.t -= dt; if (r.t <= 0) cobra(); } }
export function golpea(dano, motivo) {
  const { n, V } = G; G.motivo = `${motivo} ${Math.round(dano)}@${n.p.toArray().map(Math.round)}`; if (V.inv > 0 || dano <= 0.5) return; const d = Math.min(dano / n.resist, 65); n.casco -= d; // ningún golpe rompe de una vez una nave entera
  V.inv = 0.7; if (d > 14) V.golpes++; G.dano = Math.min(0.9, 0.25 + d / 50); G.tiembla = Math.min(1.4, 0.3 + d / 25); son.golpe(acota(d / 40, 0.1, 1)); vibra(acota(d / 30, 0.3, 1), 0.6, 160 + d * 6);
  if (d > 5 && V.racha.bote > 1) { V.racha.bote *= 0.5; cobra(); aviso('Racha rota', '#f0532d'); } if (n.casco <= 0) { n.casco = 0; G.fin(motivo || 'roto'); } else if (n.casco < 30 && !V.avisoCasco) { V.avisoCasco = true; son.aviso(); aviso('El casco está al límite', '#f0532d'); }
}
/** Entrega un hallazgo y devuelve {titulo, texto, c} para enseñarlo. */
export function premia(da, calidad = 0) {
  const S = P.S, out = { titulo: '', texto: '', c: '#f0b64a' }; if (!da) return null;
  if (da.pieza) { if (!S.piezas.includes(da.pieza)) S.piezas.push(da.pieza); out.titulo = PIEZAS[da.pieza].nombre; out.texto = PIEZAS[da.pieza].texto + ' Móntala en el taller.'; }
  if (da.refuerzo) { S.refuerzos++; out.titulo = 'Refuerzo de chasis'; out.texto = `La rampa ya aguanta ${P.limitePeso()} de peso.`; out.c = '#7af0dc'; }
  if (da.pintura) { if (!S.pinturas.includes(da.pintura)) S.pinturas.push(da.pintura); out.titulo = `Pintura: ${PINTURAS[da.pintura].nombre}`; out.texto = 'La tienes en el taller.'; out.c = PINTURAS[da.pintura].a; }
  if (da.reliquia !== undefined) { const r = P.ganaReliquia(da.reliquia, S.dist); if (r) { out.titulo = r.nombre; out.texto = `Reliquia. ${P.describe(r)}.`; out.c = '#c79bff'; } else { ganaMat(2, 5); out.titulo = '5 de luz fósil'; out.texto = 'Esa reliquia ya la tenías, así que se ha deshecho en luz.'; out.c = MATERIALES[2].c; } }
  if (da.mat) { const k = da.mat[1]; ganaMat(da.mat[0], k); out.titulo = `${k} de ${MATERIALES[da.mat[0]].nombre.toLowerCase()}`; out.texto = da.rescate ? '' : 'Sirve para soldar mejoras.'; out.c = MATERIALES[da.mat[0]].c; }
  const ex = Math.round(calidad * 4); if (ex) { const i = S.vuelos % 3; ganaMat(i, ex); out.texto += ` Por hacerlo bien, ${ex} más de ${MATERIALES[i].nombre.toLowerCase()}.`; } return out;
}
export function ganaMat(i, k) { P.S.mats[i] += k; if (G.V) G.V.mats[i] += k; }
// ── Encargos
function revisa() { const V = G.V, S = P.S; for (const e of S.encargos) { if (e.hecho) continue; const v = { recoge: V.mats[0] + V.mats[1] + V.mats[2], altura: G.n.p.y, rasante: V.raspado, racha: Math.floor(V.racha.mult), toneles: V.toneles, aros: V.arosSeg, ballena: V.ballena }[e.tipo]; if (v !== undefined && v >= e.meta) cumple(e); } }
export function cumple(e) { if (e.hecho) return; e.hecho = 1; e.paga.forEach((n, i) => n && ganaMat(i, n)); G.V.xp += e.xp; G.V.hechos.push(e.txt); son.nivel(); vibra(0.3, 0.7, 200); cartel('Encargo cumplido', e.txt, 3.2); }

// ── Cosas que se recogen
const alcance = () => 12 * (G.n.b.util.iman || 1) * ((G.n.mods.iman || 1));
function coge(tipo, o) {
  const { n, V } = G;
  if (tipo === 'veta') { if (o.ida) return; o.ida = true; const k = o.n + (Math.random() < (n.mods.suerte || 1) - 1 ? 1 : 0); ganaMat(o.m, k); son.coge(V.racha.mult | 0); vibra(0.1, 0.4, 50); G.fx.chispa(o.p, a.copy(n.v).multiplyScalar(0.6), { n: 10, abre: 30, c: o.m === 0 ? 1 : o.m === 1 ? 2 : 3, t: 0.5 }); gesto(`+${k} ${MATERIALES[o.m].nombre.toLowerCase()}`, 2, 0.2); }
  else if (tipo === 'globo') { if (o.usado > -900) return; o.usado = G.t; n.litros = Math.min(n.b.deposito.litros, n.litros + Math.max(20, n.b.deposito.litros * 0.35)); son.globo(); vibra(0.2, 0.5, 90); G.fx.chispa(o.p, a.copy(n.v).multiplyScalar(0.5), { n: 14, abre: 40, c: 0 }); aviso('Combustible', '#2f8ba0'); }
  else if (tipo === 'vida') o.coge();
  else if (tipo === 'suelto') { const id = clave(o); if (P.vistos()[id]) return; P.vistos()[id] = 1; if (hallazgos[o.id]) hallazgos[o.id].visible = false; const r = premia(o.da); son.caja(); vibra(0.5, 0.8, 200); cartel(r.titulo, o.nombre, 3); gesto(o.nombre, 30, 1); if (o.da.rescate) { P.S.stats.rescates++; radio('vega', [RESCATADOS[(P.S.stats.rescates * 3) % RESCATADOS.length]]); } }
}
// ── Gancho
const DIRS = [[0, 0], [0, 0.45], [0.4, 0.3], [-0.4, 0.3], [0, 0.95], [0.9, 0.35], [-0.9, 0.35]];
function buscaGancho(e) {
  const { n } = G; let m = null, pt = -9; const cand = (p, tipo, o, max, txt, plus = 0) => { a.copy(p).sub(n.p); const d = a.length(); if (d > max || d < 5) return; const k = a.dot(e.f) / d; if (k < 0.66) return; const s = k * 2 - d / max * 0.7 + plus; if (s > pt) { pt = s; m = { tipo, o, p, txt }; } }, R = 210 * (n.b.util.iman ? 1.5 : 1) * (n.mods.iman || 1);
  for (const v of vetasLista) if (!v.ida) cand(v.p, 'veta', v, R, 'Atraer'); for (const g of globitos) if (g.usado < -900) cand(g.p, 'globo', g, R, 'Atraer', n.litros < n.b.deposito.litros * 0.5 ? 0.6 : 0); for (const s of SUELTOS) if (!P.vistos()[clave(s)] && hallazgos[s.id]) cand(hallazgos[s.id].position, 'suelto', s, R, 'Atraer', 1); for (const w of ballenas) cand(w.g.position, 'ballena', w, 330 + w.r, 'Agarrarse', 0.3); for (const w of ganchosVida()) cand(w.p, 'vida', w, R * 0.75, 'Atrapar', 1.2);
  if (!m || pt < 1.0) { for (const [x, y] of DIRS) { b.copy(e.f).addScaledVector(e.r, x + E.x * 0.3).addScaledVector(e.u, y).normalize(); let t = 8; for (let i = 0; i < 16 && t < 230; i++) { a.copy(n.p).addScaledVector(b, t); const d = choque(a, N); if (d < 2) { if (N.y < 0.75 && a.y > 12 && t > 26) { m = { tipo: 'roca', p: a.clone(), txt: 'Columpiarse' }; } break; } t += Math.min(Math.max(d, 3), 45); } if (m && m.tipo === 'roca') break; } }
  return m;
}
function pasoGancho(dt, e) {
  const { n, V } = G; if (!V.g) { if ((V.tMira -= dt) <= 0) { V.tMira = 0.12; V.mira = buscaGancho(e); } if (E.pulsa.b) { if (!V.mira) { son.no(); return; } const m = V.mira, d = n.p.distanceTo(m.p); if (m.tipo === 'globo' && !m.o.casa) m.o.casa = m.o.p.clone(); son.gancho(); vibra(0.4, 0.6, 90); V.g = { ...m, L: d, giro: 0, t: 0, ant: new T.Vector3().copy(n.p).sub(m.p).normalize(), p0: m.p, pos: new T.Vector3().copy(m.p), vis: n.p.clone() }; if (m.tipo === 'ballena') { P.S.stats.ballenas++; son.ballena(); gesto('¡Ballena!', 20, 1); } } return; }
  const g = V.g; g.t += dt; const iman = g.tipo !== 'ballena' && g.tipo !== 'roca';
  if (iman) { g.pos.lerp(n.p, 1 - Math.exp(-dt * (4 + g.t * 18))); g.p0.copy(g.pos); if (g.pos.distanceTo(n.p) < 7 || g.t > 1.1) { coge(g.tipo, g.o); V.g = null; G.fx.ata(null); return; } G.fx.ata(n.p, g.pos); return; }
  if (g.tipo === 'ballena') g.pos.copy(g.o.g.position); const A = g.pos; a.copy(A).sub(n.p); let d = a.length(); a.divideScalar(d); const min = g.tipo === 'ballena' ? g.o.r + 26 : 24; g.L = Math.max(min, Math.min(g.L, d + 4) - 15 * dt);
  if (d > g.L) { const k = d - g.L; n.p.addScaledVector(a, Math.min(k, 70 * dt)); b.copy(n.v); if (g.tipo === 'ballena') b.sub(g.o.v); const rad = b.dot(a); if (rad < 0) n.v.addScaledVector(a, -rad); const s = n.v.length(); if (s < 165 && s > 5) n.v.multiplyScalar(1 + 15 * dt / s); n.v.y += FIS.g * 0.45 * dt; }
  b.copy(n.p).sub(A).normalize(); g.giro += Math.acos(acota(b.dot(g.ant), -1, 1)); g.ant.copy(b); G.fx.ata(n.p, A); if (g.tipo !== 'ballena') vibra(0.06 + n.v.length() * 0.0006, 0.1, 40);
  // el morro acompaña al columpio
  if (Math.hypot(E.x, E.y) < 0.3 && n.v.lengthSq() > 200) orienta(n.v, 1 - Math.exp(-dt * 1.6));
  if (!E.on.b || (g.tipo === 'roca' && g.t > 9) || d > 420) { son.suelta(); vibra(0.3, 0.7, 110); if (g.tipo === 'roca' && g.giro > 0.9) { n.v.multiplyScalar(1.14); n.turbo = Math.min(1, n.turbo + 0.18 * n.kTurbo); gesto(g.giro > 3 ? '¡Péndulo enorme!' : 'Péndulo', 10 + g.giro * 7, 1); orienta(n.v, 0.7); } V.g = null; V.mira = null; G.fx.ata(null); }
}
/** Gira la nave hacia una dirección, con suavidad k. */
export function orienta(dir, k) { const { n } = G; m4.lookAt(CERO, a.copy(dir).normalize(), b.set(0, 1, 0)); q.setFromRotationMatrix(m4); n.q.slerp(q, k); }
// ── Pulso: un sonar de luz que marca lo que toca
function pasoPulso(dt) { const { n, V } = G; V.tPulso = Math.max(0, V.tPulso - dt / 4.5); if (E.pulsa.y && V.tPulso <= 0) { V.tPulso = 1; V.pulso = { r: 0, p: n.p.clone() }; son.pulso(); vibra(0.15, 0.6, 180); V.hizoPulso = true; }
  const u = V.pulso; if (!u) { U.uPulF.value = 0; return; } const r0 = u.r; u.r += dt * (420 + u.r * 0.5); U.uPulso.value.set(u.p.x, u.p.y, u.p.z, u.r); U.uPulF.value = paso01(2100, 700, u.r); const toca = p => { const d = u.p.distanceTo(p); return d >= r0 && d < u.r; };
  for (const l of LUGARES) if (!P.vistos()[l.id] && !l.base && toca(hitoDe(l))) { V.marcas.set(l.id, { p: hitoDe(l), nombre: '¿?', c: '#fff4e0', hasta: V.t + 90, lejos: 3200 }); son.eco(u.r); } for (const s of SUELTOS) if (!P.vistos()[clave(s)] && hallazgos[s.id] && toca(hallazgos[s.id].position)) { V.marcas.set(s.id, { p: hallazgos[s.id].position, nombre: s.nombre, c: '#c79bff', hasta: V.t + 90, lejos: 3200 }); son.eco(u.r); }
  if (u.r < 1100) vetasLista.forEach((v, i) => { if (!v.ida && toca(v.p)) { V.marcas.set('v' + i, { p: v.p, veta: v, c: MATERIALES[v.m].c, hasta: V.t + 14, lejos: 900 }); } }); if (u.r > 2200) V.pulso = null; }
const hitos = new Map(); export const hitoDe = l => { let h = hitos.get(l); if (!h) hitos.set(l, h = new T.Vector3(l.p[0], l.p[1] + 14, l.p[2])); return h; };
/** El siguiente paso de la pista de Inés. */
export function objetivo() { const v = P.vistos(); if (DEF) { const l = LUGARES.find(x => x.baliza); return l && !v[l.id] ? l : null; } return LUGARES.filter(l => l.sig && !v[l.id]).sort((x, y) => x.sig - y.sig)[0] || null; }

const ctxRadio = () => ({ mundo: P.S.mundo, vuelos: P.S.vuelos, t: G.V.t, turbo: G.n.turbo, visto: P.vistos('tierra'), y: G.n.p.y, presion: G.n.b.cabina.aireMax > 1e6, tormenta: nivelTormenta(G.n.p) });

export function vuela(dt) {
  const { n, V, fx } = G, S = P.S; V.t += dt; V.inv = Math.max(0, V.inv - dt); let e = ejes(n); const mar = !DEF || (DEF.agua && DEF.mar !== null), lava = DEF && DEF.mar === 1;
  ctl.x = curva(E.x); ctl.y = curva(E.y) * (OPC.invertir ? -1 : 1); if (E.pulsa.l5 || E.pulsa.l3) { E.palanca = E.palanca > 0.05 ? 0 : 1; aviso(E.palanca ? 'Crucero: gas fijo' : 'Crucero apagado'); } ctl.gas = Math.max(E.gas, E.palanca); ctl.freno = E.freno; ctl.turbo = E.on.x ? 1 : 0;
  if (E.on.x && n.turbo > 0.02 && !V.turboAnt) { son.lanza(); vibra(0.7, 0.9, 200); } V.turboAnt = n.enTurbo; if (n.enTurbo) { V.usoTurbo = (V.usoTurbo || 0) + dt; vibra(0.12, 0.35, 50); }
  antesDePosar(ctl, dt);
  if ((E.pulsa.l1 || E.pulsa.r1) && n.roll <= 0.3 && !V.pos) { n.roll = Math.PI * 2; n.rollDir = E.pulsa.l1 ? -1 : 1; V.toneles++; son.tonel(); vibra(0.25, 0.5, 130); if (V.t - V.tTonel > 1.6) V.raspa > 0.25 ? gesto('Tonel rasante', 16, 0.7) : gesto('Tonel', 3, 0.15); V.tTonel = V.t; }
  // física en pasos cortos
  viento(n.p, W, G.t); const k = Math.max(1, Math.ceil(dt * 90)), ant = V.antP || (V.antP = n.p.clone()); ant.copy(n.p); for (let i = 0; i < k; i++) if (V.pos) { pasoPosado(n, ctl, dt / k, W, V.pos.alto, V.pos.rueda); toca(choque(n.p, N), N); } else paso(n, ctl, dt / k, W); V.dist += n.v.length() * dt; e = ejes(n); if (n.suelta) { n.suelta = false; son.suelta(); aviso('Acelerador suelto'); fx.chispa(n.p, n.v, { n: 20, abre: 30, c: 1 }); }
  const sp = n.v.length(), y = n.p.y;
  // suelo, rocas y mar
  const d = choque(n.p, N); let cerca = d;
  if (d < 2.5 && !(V.pos && N.y > 0.78)) { const vn = n.v.dot(N); n.p.addScaledVector(N, 2.5 - d); if (vn < 0) { n.v.addScaledVector(N, -vn * 1.4); n.v.multiplyScalar(0.93); golpea(Math.max(0, -vn - 8) * 1.1, 'roto'); fx.chispa(a.copy(n.p).addScaledVector(N, -2), n.v, { n: 8, abre: 22, c: 1, t: 0.4 }); if (n.v.lengthSq() > 64) orienta(b.copy(n.v).addScaledVector(N, 8), acota(-vn / 30, 0.08, 0.6)); } V.toco = 0.3; if (V.g && V.g.tipo === 'roca') V.g.L = Math.min(V.g.L, n.p.distanceTo(V.g.pos)); }
  if (mar && y < 400) { cerca = Math.min(cerca, y); if (y < 2.2) { const vy = n.v.y; n.p.y = 2.2; if (vy < 0) { n.v.y = Math.min(-vy * 0.45 + 2, 16); n.v.x *= 0.985; n.v.z *= 0.985; golpea(lava ? 12 : Math.max(0, -vy - 13) * 1.2, lava ? 'lava' : 'agua'); son.pase(); vibra(0.3, 0.4, 70); if (e.f.y < 0.05) orienta(b.set(n.v.x, Math.max(n.v.y, 6), n.v.z), 0.12); } V.toco = 0.3; } if (y < 9 && sp > 25) fx.chispa(a.set(n.p.x, 0.6, n.p.z), b.set(n.v.x * 0.25, 9, n.v.z * 0.25), { n: 2, abre: 14, dura: 0.7, t: 0.7, c: lava ? 1 : 0 }); }
  const ola = sobreOla(n.p); if (ola !== null && ola < 22 && ola > -24) { cerca = Math.min(cerca, Math.max(3, Math.abs(ola))); if (ola < 7) n.v.y += (7 - ola) * 3.2 * dt; if (!V.ola) { V.ola = true; gesto('Surf de hielo', 8, 0.5); } } else V.ola = false;
  V.toco = Math.max(0, V.toco - dt); V.quieto = V.toco > 0 && sp < 15 ? V.quieto + dt : Math.max(0, V.quieto - dt); if (V.quieto > (V.pos ? 4 : 1.5)) return G.fin(mar && y < 6 ? 'agua' : 'posado');
  // rasante: el susto carga el turbo
  const ra = sp > 38 && V.toco <= 0 && !V.pos ? paso01(20, 5, cerca) : 0; V.raspa = mezcla(V.raspa, ra, 1 - Math.exp(-dt * 9)); if (V.raspa > 0.08) { V.raspado += dt; n.turbo = Math.min(1, n.turbo + V.raspa * 0.27 * n.kTurbo * dt); const r = V.racha; if (V.raspado > 0.5) { r.bote += V.raspa * 7 * r.mult * dt; r.mult = Math.min(10, r.mult + V.raspa * 0.22 * dt); r.t = Math.max(r.t, r.T * 0.7); V.mejorRacha = Math.max(V.mejorRacha, Math.floor(r.mult)); } vibra(0, V.raspa * 0.35, 40); }
  n.turbo = Math.min(1, n.turbo + 0.012 * n.kTurbo * dt * (DEF && DEF.suceso === 'aurora' ? 8 : 1));
  pasoGancho(dt, e); pasoPulso(dt);
  // recoger al paso
  const R = alcance(); for (const v of vetasLista) if (!v.ida && v.p.distanceToSquared(n.p) < R * R) coge('veta', v); for (const g of globitos) if (g.usado < -900 && g.p.distanceToSquared(n.p) < (R + 4) ** 2) coge('globo', g); for (const s of SUELTOS) if (hallazgos[s.id] && hallazgos[s.id].visible && hallazgos[s.id].position.distanceToSquared(n.p) < (R + 8) ** 2) coge('suelto', s);
  // aros
  for (const o of aros) { if (G.t - o.usado < 8 || Math.abs(o.p.y - y) > 90) continue; const u = a.copy(n.p).sub(o.p).dot(o.d), w = b.copy(ant).sub(o.p).dot(o.d); if (u * w > 0) continue; a.copy(n.p).sub(o.p).addScaledVector(o.d, -u); if (a.length() > o.r * 1.15) continue; o.usado = G.t; V.arosSeg = V.t - V.tAro < 12 ? V.arosSeg + 1 : 1; V.tAro = V.t; V.aros++; n.turbo = Math.min(1, n.turbo + 0.2 * n.kTurbo); n.v.multiplyScalar(1 + 16 / Math.max(sp, 40)); son.aro(V.arosSeg); vibra(0.2, 0.7, 110); gesto(V.arosSeg > 1 ? `Aro, ${V.arosSeg} seguidos` : 'Aro', 6 + V.arosSeg, 0.5); G.flash = Math.max(G.flash, 0.08); }
  // ballenas
  V.conBallena = false; for (const w of ballenas) { const q2 = w.g.position.distanceTo(n.p) - w.r; if (q2 < 60) { V.conBallena = true; V.ballena += dt; n.turbo = Math.min(1, n.turbo + 0.09 * dt); const r = V.racha; r.bote += 3 * r.mult * dt; r.t = Math.max(r.t, 2); if (!w.dicho || V.t - w.dicho > 20) { w.dicho = V.t || 0.1; son.ballena(); vibra(0.8, 0.05, 700); gesto('Junto a la ballena', 12, 0.5); } } }
  // meteoros
  for (const m of meteoros) { if (m.vida <= 0) continue; const q2 = m.p.distanceTo(n.p) - m.r; if (q2 < 4.5) { if (n.roll > 0) { a.copy(m.p).sub(n.p).normalize(); m.v.reflect(a).multiplyScalar(1.3).addScaledVector(a, 60); m.p.addScaledVector(a, 8); gesto('¡Meteoro desviado!', 30, 1.2); son.golpe(0.5); vibra(0.9, 0.9, 200); if (Math.random() < 0.6) ganaMat(2, 1); } else { golpea(30 * n.b.cabina.escudo, 'meteoro'); m.vida = 0; m.p.y = -1e5; fx.chispa(n.p, n.v, { n: 24, abre: 50, c: 1 }); } } else if (q2 < 30 && !m.paso) { m.paso = true; gesto('Por los pelos', 9, 0.5); son.pase(); vibra(0.3, 0.2, 90); } }
  // tormenta y térmicas
  const to = nivelTormenta(n.p); if (to > 0.15 && (V.rayo -= dt * to) < 0) { V.rayo = 1.2 + Math.random() * 2.5; G.flash = 0.35; G.tiembla = 0.5; son.golpe(0.9); vibra(1, 0.4, 260); if (Math.random() < 0.25) golpea(9, 'rayo'); } const te = TERMICAS.some(c => Math.hypot(c.x - n.p.x, c.z - n.p.z) < c.r * 0.9 && y > c.y0 && y < c.y1); V.term = mezcla(V.term, te ? 1 : 0, dt * 3); if (te && !V.enT) { gesto('Térmica', 4, 0.2); vibra(0.3, 0.1, 200); } V.enT = te; if (te && Math.random() < dt * 14) fx.chispa(a.copy(n.p).add(b.set((Math.random() - 0.5) * 50, -20, (Math.random() - 0.5) * 50)), b.set(0, 42, 0), { dura: 1.4, t: 0.4 });
  // altura y récord
  if (y > V.max) { if (y > V.record) { V.xp += (y - Math.max(V.max, V.record)) / 16; if (!V.recDicho && V.record > 300) { V.recDicho = true; cartel('Nuevo récord', `Más arriba que nunca: ${es(km(y), km(y) < 10 ? 1 : 0)} km`, 2.6); son.nivel(); } } V.max = y; }
  const top = FIS.tierra ? TECHO : FIS.techo; if (y > top - 25) return G.fin('espacio');
  if (n.aire < 0.4 && !V.avisoAire) { V.avisoAire = true; son.aviso(); vibra(0.6, 0.2, 300); } if (n.aire > 0.9) V.avisoAire = false; if (n.aire <= 0) return G.fin('aire');
  if (n.litros <= 0 && !V.seco) { V.seco = true; son.aviso(); aviso('Sin combustible: planea y busca un globo', '#f0532d'); } if (n.litros > 0) V.seco = false;
  // lugares
  V.cerca = null; let D = 1e9; const fino = 1 - acota((densAire() - 0.1) / 0.3, 0, 1), alc = 340 + 40 * fino; for (const l of LUGARES) { const q2 = hitoDe(l).distanceTo(n.p); if (q2 > 420) continue; if (q2 < 300 && !V.visto.has(l.id)) { V.visto.add(l.id); if (!P.vistos()[l.id] && !l.base || l.base && !(S.bases[S.mundo] || []).includes(l.id)) { cartel(l.nombre, l.lema, 4.6); son.descubre(); gesto('Lugar nuevo', 25, 0.5); V.marcas.delete(l.id); } } if (q2 < alc && q2 < D && V.t > 4) { D = q2; V.cerca = l; } }
  if (V.pos) { despuesDePosar(dt); if (G.estado !== 'vuelo') return; } { const pl = V.cerca && plaza(V.cerca), dx = pl ? pl.x - n.p.x : 0, dz = pl ? pl.z - n.p.z : 0; V.accion = pl && !V.g && !V.pos && V.noPos <= 0 && e.f.x * dx + e.f.z * dz > 0.5 * Math.hypot(dx, dz) ? n.p.y < pl.y - 6 ? ['r2', 'Sube: la pista queda más arriba'] : ['l2', P.S.stats.posados < 3 || P.vistos()[V.cerca.id] || V.cerca.base ? `Mantén para reducir y posarte${P.vistos()[V.cerca.id] || V.cerca.base ? ' en ' + V.cerca.nombre : ''}` : 'Reduce para posarte'] : null; } pasoVida(dt); if (G.estado !== 'vuelo') return; if (V.enBazar && !V.pos && E.pulsa.a) return G.bazar();
  pasoRacha(dt); revisa();
  if ((V.tRadio -= dt) < 0) { V.tRadio = 0.5; const c = ctxRadio(); for (const r of RADIO) if (!S.radios.includes(r.id) && r.si(c)) { S.radios.push(r.id); radio(r.v, r.t); break; } }
  for (const [id, m] of V.marcas) if (V.t > m.hasta || (m.veta && m.veta.ida)) V.marcas.delete(id);
}
/** Lista de marcadores que se pintan en pantalla. */
export function marcas() {
  const { V, n } = G, L = [...V.marcas.values()], o = objetivo(), v = P.vistos(); if (o) L.push({ p: hitoDe(o), nombre: V.visto.has(o.id) || V.marcas.has(o.id) ? o.nombre : DEF ? 'Señal de Inés' : 'Luz dorada', c: '#ffcf74', fijo: true });
  if (o) { const i = L.findIndex(m => m.p === hitoDe(o) && !m.fijo); if (i >= 0) L.splice(i, 1); } for (const e of P.S.encargos) if (e.tipo === 'entrega' && !e.hecho && !V.golpes) { const l = LUGARES.find(x => x.id === e.lugar); if (l && l !== o) L.push({ p: hitoDe(l), nombre: 'Entrega', c: '#58d8c6', lejos: 5200 }); } for (const s of SUELTOS) if (s.id === 'rescate' && !v[clave(s)] && hallazgos[s.id]) L.push({ p: hallazgos[s.id].position, nombre: 'Bengala', c: '#ff9a7a', fijo: true });
  if (n.b.util.radar) for (const l of LUGARES) if (!v[l.id] && !l.base && l !== o && !V.marcas.has(l.id) && Math.abs(l.p[1] - n.p.y) < 1500) L.push({ p: hitoDe(l), nombre: '¿?', c: '#fff4e0', lejos: 3600 }); for (const id of P.S.bases[P.S.mundo] || []) { const l = LUGARES.find(x => x.id === id); if (l && V.t > 20 && l !== o) L.push({ p: hitoDe(l), nombre: l.nombre, c: '#9fd8e0', lejos: 2600, a: 0.8 }); } L.push(...marcasVida()); return L;
}
export const densAire = () => densidad(G.n.p.y);
/** Qué se ve en el visor de la cámara y cómo de buena saldría la foto. */
export function encuadre(cam) { let m = null, nota = 0; const tan = Math.tan(cam.fov * Math.PI / 360); for (const f of fotos) { const d = f.p.distanceTo(cam.position); if (d > 3200) continue; a.copy(f.p).project(cam); if (a.z > 1 || Math.abs(a.x) > 0.66 || Math.abs(a.y) > 0.66) continue; const t = f.r / d / tan, k = (t < 0.5 ? t / 0.5 : paso01(2.4, 1.1, t)) * (1 - Math.hypot(a.x, a.y) * 0.55); if (k > nota) { nota = k; m = f; } } return nota > 0.06 ? { obj: m, nota: acota(nota * 1.08, 0, 1) } : { obj: null, nota: 0 }; }
export { boton };
