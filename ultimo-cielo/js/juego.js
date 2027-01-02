// El juego: une mundo, nave, historia y menús. Montar, lanzar, explorar y otra vez.
import { T, U, preparaPintura, ajustaPaleta, Lienzo } from './pintura.js';
import { crearMundo, siembraVetas, hallazgos, rampas, choque, altura, nivelTormenta, DEF, solidos } from './mundo.js';
import { LUGARES, SUELTOS, FINAL } from './lugares.js';
import { techo, crearNave, ejes, FIS, TECHO, km, usaFisica } from './vuelo.js';
import { crearModelo, Efectos, foco } from './nave.js';
import { PIEZAS } from './piezas.js';
import * as M from './mejoras.js';
import { abreBazar } from './bazar.js';
import { finVida, suceso, empieza as sale, estadoVida } from './vida.js';
import { planeta, destinos, SUCESOS, RAREZAS } from './planetas.js';
import * as P from './partida.js';
import { E, OPC, iniciaEntrada, leeEntrada, vibra, boton, pideGiro, recibe } from './entrada.js';
import { iniciaSonido, son, musica, ambiente, calla } from './sonido.js';
import { preparaMini, juega, pasoMini, hayMini, minijuego } from './minijuegos.js';
import { PROLOGO, LUNA_TEXTO, BALIZAS, DESPUES_BALIZA, FINAL_TEXTO, EPILOGO, CONSEJOS } from './historia.js';
import { panel, cierra, abierto, pasoPanel, aviso, cartel, tuto, radio, callaRadio, pasoRadio, historia, hayHistoria, pasoHistoria, velo, tec, esc as h } from './ui.js';
import { abreTaller, aplicaOpc, cambiaOpc, opcionesHtml, mats, pinturaDe } from './taller.js';
import { pintaHud, medidaHud, limpiaHud, pintaMapa } from './hud.js';
import { G, nuevaSalida, vuela, marcas, objetivo, hitoDe, premia, ganaMat, cumple, cierraRacha, ctxEncargo, encuadre, clave, orienta } from './salida.js';
import { pasoGuia, pagaPosado, pista as guiaPista, plaza, rumbos } from './posado.js';
import { acota, paso01, mezcla } from './ruido.js';

const $ = id => document.getElementById(id), V3 = (x, y, z) => new T.Vector3(x, y, z), es = (v, d = 0) => v.toFixed(d).replace('.', ',');
const lienzo = $('lienzo'), R = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance' });
R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = true;
const escena = new T.Scene(), cam = G.cam = new T.PerspectiveCamera(60, 1.6, 0.5, 60000), L = new Lienzo(R); let jug = V3(0, 130, 0);

// ── Calidad: automática según lo que aguante la máquina
const NIV = [[2, 1], [2, 0.85], [1, 0.85], [1, 0.7], [0, 0.62]]; let niv = 0, lento = 0, rapido = 0;
function mide() { const w = innerWidth, a = innerHeight, d = Math.min(devicePixelRatio || 1, 1.5); R.setPixelRatio(1); const [q, k] = NIV[niv], W = Math.round(w * d * k), H = Math.round(a * d * k); R.setSize(W, H, false); L.medida(W, H); L.pon(q); medidaHud(w, a, Math.min(devicePixelRatio || 1, 2)); cam.aspect = w / a; cam.updateProjectionMatrix(); }
function calidad(c) { niv = c === 1 ? 4 : c === 2 ? 2 : 0; lento = rapido = 0; mide(); }
function vigila(dt) { if (P.S.opc.calidad || document.hidden) return; if (dt > 1 / 42) { lento += dt; rapido = 0; } else { lento = Math.max(0, lento - dt * 0.7); } if (lento > 2.2 && niv < NIV.length - 1) { niv++; lento = 0; mide(); } }

// Las pruebas automáticas pueden pilotar (juego.piloto) y dar por jugado un minijuego (juego.auto).
const mini = (t, o) => window.juego.auto ? Promise.resolve({ ok: true, q: 0.6, luces: [20, 20, 20], golpes: 0 }) : juega(t, o);

// ── Cámara
const cP = V3(0, 200, 200), cM = V3(0, 130, 0), cU = V3(0, 1, 0), t1 = V3(), t2 = V3(), t3 = V3(); let vista = { x: 0, y: 0 }, fov = 60, desvio = 0, mezclaPos = 0; const pos0 = V3();
function camara(pos, mira, k, dt, arriba) { const s = k > 50 ? 1 : 1 - Math.exp(-dt * k); cP.lerp(pos, s); cM.lerp(mira, k > 50 ? 1 : 1 - Math.exp(-dt * k * 1.6)); cU.lerp(arriba || t3.set(0, 1, 0), 1 - Math.exp(-dt * 4)).normalize(); }
function colocaCam(dt) {
  const suelo = altura(cP.x, cP.z); if (cP.y < Math.max(suelo, 0) + 2.5) cP.y = Math.max(suelo, 0) + 2.5; cam.position.copy(cP); G.tiembla = Math.max(0, G.tiembla - dt * 1.9); const q = G.tiembla * G.tiembla * 1.3; if (q > 0.001) cam.position.add(t1.set((Math.random() - 0.5) * q, (Math.random() - 0.5) * q, (Math.random() - 0.5) * q)); cam.up.copy(cU); cam.lookAt(cM);
  if (Math.abs(cam.fov - fov) > 0.05) { cam.fov = mezcla(cam.fov, fov, 1 - Math.exp(-dt * 5)); } const w = innerWidth, a = innerHeight, des = abierto() && (G.estado === 'taller') && w > a ? 0.24 : 0; desvio = mezcla(desvio, des, 1 - Math.exp(-dt * 6)); if (desvio > 0.002) cam.setViewOffset(w, a, w * desvio, 0, w, a); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function camaraVuelo(dt) {
  const { n, V } = G, e = ejes(n), sp = n.v.length(), k = E.modo === 'teclado' && !E.rx && !E.ry ? 0 : 1; vista.x = mezcla(vista.x, k * E.rx, 1 - Math.exp(-dt * 7)); vista.y = mezcla(vista.y, k * E.ry, 1 - Math.exp(-dt * 7));
  const d = 21 + Math.min(sp, 260) * 0.035 + (n.enTurbo ? 3 : 0) + (n.b.alas.sup > 1.5 ? 3 : 0); t1.copy(e.f); if (sp > 20) t1.multiplyScalar(0.62).addScaledVector(n.v, 0.38 / sp); t1.normalize();
  if (Math.abs(vista.x) + Math.abs(vista.y) > 0.03) { t1.applyAxisAngle(t3.set(0, 1, 0), -vista.x * 2.6); t1.y = acota(t1.y - vista.y * 0.9, -0.9, 0.9); t1.normalize(); }
  const vert = paso01(0.78, 0.97, Math.abs(e.f.y)), up = t3.set(0, 1, 0).lerp(e.u, n.roll > 0 ? vert : 0.22 + 0.7 * vert).normalize().clone(); t2.copy(n.p).addScaledVector(t1, -d).addScaledVector(up, 6.2); const mira = t3.copy(n.p).addScaledVector(t1, 22).addScaledVector(up, 3);
  // posándote: más atrás y más arriba, mirando hacia donde vas a caer
  const o = V.pos, k2 = mezclaPos = mezcla(mezclaPos, o ? 1 : 0, 1 - Math.exp(-dt * 2.6)); if (k2 > 0.01) { const fx = Math.hypot(e.f.x, e.f.z) || 1, hx = e.f.x / fx, hz = e.f.z / fx, giro = Math.atan2(-hx, -hz) - vista.x * 2.6, x = -Math.sin(giro), z = -Math.cos(giro), al = o ? acota(o.alto / 40, 0, 1) : 0.5, pl = o && o.pl, q = pl ? acota(1.3 - Math.hypot(pl.x - n.p.x, pl.z - n.p.z) / 130, 0, 0.45) * (Math.abs(vista.x) > 0.1 ? 0 : 1) : 0, c = t1.set(n.p.x - x * (20 + al * 5), n.p.y + 9.5 + al * 5 - vista.y * 8, n.p.z - z * (20 + al * 5)); t2.lerp(c, k2); c.set(n.p.x + x * 20, n.p.y - 5.5 - al * 4 - (innerHeight > innerWidth ? 12 : 0), n.p.z + z * 20); if (pl) c.lerp(pos0.set(pl.x, pl.y - 3, pl.z), q); mira.lerp(c, k2); }
  camara(t2, mira.clone(), 9, dt, up); cP.addScaledVector(n.v, dt * Math.exp(-dt * 9) * 0.93); cM.addScaledVector(n.v, dt * Math.exp(-dt * 14) * 0.95); fov = 58 + paso01(40, 260, sp) * 15 + (n.enTurbo ? 9 : 0); void V;
}

// ── Mundo y nave
async function cargaMundo(id) {
  const S = P.S; if (G.M) G.M.libera(); if (S.mundo !== id || !G.M) { if (S.mundo !== id) { S.mundo = id; if (id !== 'tierra') S.visitas[id] = (S.visitas[id] || 0) + 1; S.base = id === 'tierra' ? 'taller' : 'base'; S.bases[id] = S.bases[id] || [S.base]; } }
  const def = id === 'tierra' ? null : planeta(S.universo, id, Math.max(0, (S.visitas[id] || 1) - 1)); await velo.pon(def ? 'Dibujando ' + def.nombre : 'Mezclando pinturas', 0.02); G.M = await crearMundo(escena, def, (t, k) => velo.pon(t, k));
  for (const l of LUGARES) if (P.vistos()[l.id] && hallazgos[l.id]) hallazgos[l.id].visible = false; for (const s of SUELTOS) if (P.vistos()[clave(s)] && hallazgos[s.id]) hallazgos[s.id].visible = false; P.renuevaEncargos(ctxEncargo()); siembraVetas(S.universo + S.vuelos * 13, def ? 1900 : Math.max(1500, S.stats.max + 700)); await velo.pon('Secando', 1);
}
function ponNave(suelta = null) { const S = P.S; if (G.modelo) G.modelo.libera(); G.modelo = crearModelo(S.build, S.pintura, pinturaDe(), nivMapa(), suelta); escena.add(G.modelo.g); G.fx?.est.forEach(e => e.m.material.uniforms.uColor.value.set(G.modelo.estela)); G.n = crearNave(S.build, P.mods()); const r = rampas[S.base] || Object.values(rampas)[0]; r.punto(0.02, G.n.p); r.giro(G.n.q); G.fx?.limpia(); }

// ── Título
function titulo() {
  G.estado = 'titulo'; tuto(''); callaRadio(); const hay = P.S.vuelos > 0 || P.S.radios.length > 0; if (!G.modelo) ponNave();
  panel(`<div class="titulo"><h1><span>Último</span><span>Cielo</span></h1><p>Tu abuela apostó una cena a que el cielo no se acaba. Sigue arriba, así que ve a mirar.</p><div class="fila">${hay ? `<button class="btn r f" data-k="sigue">Continuar</button><button class="btn f" data-k="nueva">Empezar de cero</button>` : `<button class="btn r f" data-k="nueva">Despegar</button>`}<button class="btn t f" data-k="opc">Opciones</button>${window.deckHid?.salir ? '<button class="btn t f" data-k="salir">Salir</button>' : ''}</div></div>`, { acciones: { salir: () => window.deckHid.salir(),
    sigue: () => { son.ok(); taller(); }, opc: () => pausaOpc(titulo), nueva: () => { if (hay) return panel(`<div class="medio"><div class="hoja peq"><h2>¿Empezar de cero?</h2><p>Se borra la partida guardada, con sus piezas, fotos y estrellas.</p><div class="fila" style="margin-top:1em"><button class="btn t f" data-k="no">No, volver</button><button class="btn r f" data-k="si">Sí, empezar</button></div></div></div>`, { atras: titulo, acciones: { no: titulo, si: () => empieza(true) } }); empieza(false); } } });
}
async function empieza(recarga) { son.ok(); pideGiro(); cierra(); const opc = P.S.opc; P.pon(P.nueva()); P.S.opc = opc; if (recarga) { try { localStorage.removeItem(ALBUM); } catch { /* sin guardado */ } album = []; await velo.on(); P.S.mundo = '-'; await cargaMundo('tierra'); ponNave(); velo.off(); } P.renuevaEncargos(ctxEncargo()); P.guarda(); G.estado = 'quieto'; await historia(PROLOGO); aRampa(); }

// ── Estrenar una mejora: la cámara va a la pieza, se martillea, crece, y se ve lo que ganas.
let fiesta = null, mirando = null; const FOCO_R = { cabina: [0.3, 1.1, -0.3], lanzadera: [1.1, -1.5, 0.5], util: [0.3, 1.2, 1.2] };
const nivMapa = () => Object.fromEntries(Object.keys(P.MEJORAS).map(k => [k, P.nivel(k)]));
/** Cámara cerca de una pieza, desde fuera de la nave. */
function camaraPieza(k, d, dt, vel, gira = 0) { const f = foco(k, P.S.build) || FOCO_R[k] || [0, 0, 0], n = G.n; t1.set(...f); t2.set(Math.sign(f[0] || 1) * 0.9, 0.42, f[2] > 2.4 ? 0.8 : f[2] < -2 ? -0.75 : -0.25); if (k === 'rampa' || k === 'deposito' || k === 'lanzadera') t2.y = 0.12; if (k === 'alas') t2.set(0.35, 0.7, -0.8); t2.normalize().applyAxisAngle(t3.set(0, 1, 0), gira).multiplyScalar(d).add(t1).applyQuaternion(n.q).add(n.p); t1.applyQuaternion(n.q).add(n.p); camara(t2.clone(), t1.clone(), vel, dt); }
function ceremonia(k, o) { if (window.juego.auto) { ponNave(); return Promise.resolve(); } return new Promise(res => { cierra(); tuto(''); G.estado = 'mejora'; fiesta = { k, o, res, t: 0, ya: false, golpes: 0, dura: (o.grande ? 5.2 : 3.4) + (o.hitos ? o.hitos.length * 1.4 : 0) + Math.min(1.6, M.blancos(o.A[0].v, o.B[0].v).length * 0.8), demo: { gas: 0, emp: 0, turbo: false, y: 0, rz: 0, ry: 0, rx: 0 } }; }); }
$('fiesta').addEventListener('click', () => { if (fiesta) fiesta.salta = true; });
function pasoFiesta(dt) {
  const f = fiesta, n = G.n, k = f.k, T = f.o.corta ? 0.22 : 0.62; f.t += dt; const t = f.t, u = t - T, e = ejes(n), fo = foco(k, P.S.build) || FOCO_R[k] || [0, 0, 0], p = V3(...fo).applyQuaternion(n.q).add(n.p), d = f.demo;
  if (u < 0) { camaraPieza(k, 8.5, dt, 5.5); fov = 50; const i = Math.floor(t / 0.17); if (i > f.golpes && i < 4) { f.golpes = i; son.martillo(i); G.tiembla = 0.24; vibra(0.5, 0.7, 50); G.fx.chispa(p, V3(0, 2, 0), { n: 12, abre: 15, c: 1, t: 0.13, dura: 0.5 }); } return; }
  if (!f.ya) { f.ya = true; ponNave(f.o.pieza ? null : k); son.mejora(f.o.nota || 0, f.o.grande); vibra(1, 1, f.o.grande ? 420 : 240); G.flash = f.o.grande ? 0.42 : 0.2; G.tiembla = f.o.grande ? 0.7 : 0.4; for (let i = 0; i < (f.o.grande ? 46 : 26); i++) { const a = i * 2.4, r = 9 + (i % 5) * 2; G.fx.chispa(p, V3(Math.cos(a) * r, 3 + (i % 7), Math.sin(a) * r), { n: 1, abre: 5, c: f.o.grande ? i % 4 : i % 2 ? 1 : 0, t: 0.24, dura: 1.1 }); } M.estrena(f.o); }
  const s = u > 1.1 ? 1 : Math.max(0.02, 1 - Math.exp(-7 * u) * Math.cos(13 * u)), mo = G.modelo; if (mo.pieza) mo.pieza.scale.setScalar(s); else if (f.o.pieza) mo.g.scale.setScalar(0.86 + 0.14 * s); mo.mat.uniforms.uDestello.value = Math.max(0, 1 - u / 0.5) * 0.85;
  // la nave enseña lo que ha ganado
  const q = paso01(0.55, 1.1, u) * paso01(f.dura - T, f.dura - T - 0.7, u); d.gas = d.emp = 0; d.turbo = false; d.y = d.rx = d.ry = d.rz = 0;
  if (k === 'motor') { d.gas = q; d.emp = q; d.y = Math.sin(t * 52) * 0.03 * q; if (Math.random() < q * 0.5) G.fx.chispa(t1.copy(n.p).addScaledVector(e.f, -5.5), t2.copy(e.f).multiplyScalar(-26).clone(), { n: 1, abre: 6, c: 0, t: 0.5 }); G.tiembla = Math.max(G.tiembla, q * 0.16); } else if (k === 'turbo') { d.turbo = q > 0.3; d.gas = q * 0.4; G.tiembla = Math.max(G.tiembla, q * 0.2); } else if (k === 'alas') d.rz = Math.sin(u * 4.2) * 0.34 * q; else if (k === 'timon') { d.ry = Math.sin(u * 4.6) * 0.32 * q; d.rz = -d.ry * 0.7; } else if (k === 'rampa' || k === 'chasis' || k === 'lanzadera') d.y = Math.abs(Math.sin(u * 5)) * 1.3 * q * Math.exp(-u * 0.5); else if (k === 'casco') { if ((f.ping = (f.ping || 0) - dt) < 0 && q > 0.3) { f.ping = 0.26; const c = V3(1.2, (Math.random() - 0.6) * 1.2, (Math.random() - 0.5) * 5).applyQuaternion(n.q).add(n.p); G.fx.chispa(c, V3(0, 3, 0), { n: 7, abre: 16, c: 1, t: 0.12, dura: 0.4 }); son.martillo(1 + Math.floor(Math.random() * 4)); } } else if (k === 'deposito') { d.rz = Math.sin(u * 6) * 0.1 * q; if (Math.random() < q * 0.4) G.fx.chispa(p, V3(0, 5, 0), { n: 1, abre: 4, c: 2, t: 0.25 }); }
  if (u < 0.75) camaraPieza(k, 8.5 + u * 3, dt, 4, u * 0.5); else { camaraPieza(k, 15 + paso01(0.7, 2, u) * 5, dt, 2.4, 0.35 + (u - 0.75) * 0.42); cM.lerp(n.p, 1 - Math.exp(-dt * 3)); } fov = 52 - Math.max(0, 1 - u / 0.4) * 7;
  if (t > f.dura || u > 0.35 && (f.salta || E.pulsa.a || E.pulsa.b || E.pulsa.x || E.pulsa.y)) { mo.mat.uniforms.uDestello.value = 0; fiesta = null; M.guardaFiesta(); ponNave(); G.estado = 'taller'; son.ok(); f.res(); }
}
/** Dos ventajas, una elección. */
function eligeVentaja(k) { const v = P.evoPendiente(k); if (!v) return Promise.resolve(); if (window.juego.auto) { P.eligeEvo(k, 0); return Promise.resolve(); } return new Promise(res => { G.estado = 'taller'; mirando = k; panel(`<div class="ventaja"><h2>${h(v.nombre)}</h2><p>Elige una ventaja. La otra se queda en el cuaderno.</p><div class="dos">${v.op.map((o, i) => `<button class="vt f" data-k="ev:${i}"><span class="ic n${v.t + 1}">${M.ICONO[k]}</span><b>${h(o.n)}</b><span>${h(o.t)}</span></button>`).join('')}</div></div>`, { acciones: { ev: async i => { const A = M.cifras(); P.eligeEvo(k, +i); const hitos = P.revisaHitos(); P.guarda(); await ceremonia(k, { titulo: v.op[+i].n, sub: v.op[+i].t, A, B: M.cifras(), icono: M.ICONO[k], esc: v.t + 1, nota: v.t + 3, corta: true, hitos }); res(); } } }); }); }
async function mejora(k, mano) {
  if (P.evoPendiente(k)) return eligeVentaja(k); let q = P.calidadRapida(); if (mano) { const r = await mini('soldar', { sem: P.S.universo + P.nivel(k) * 7 + k.length, titulo: P.MEJORAS[k].nombre + ', nivel ' + (P.nivel(k) + 1) }); if (!r.ok) return; q = 0.8 + r.q * 0.6; }
  const A = M.cifras(); if (!P.mejora(k, q)) return; const n = P.nivel(k), evo = n % 3 === 0 && n <= 9 ? P.EVO[k][n / 3 - 1][0] : '', hitos = P.revisaHitos(); P.guarda();
  await ceremonia(k, { titulo: evo || `${P.MEJORAS[k].nombre} ${n}`, sub: evo ? `${P.MEJORAS[k].nombre}, nivel ${n}: cambia de forma` : mano ? `Soldadura al ${Math.round(q * 100)}%` : 'Recién montado', A, B: M.cifras(), icono: M.ICONO[k], esc: Math.min(3, Math.floor(n / 3)), nota: n, grande: !!evo, clave: M.CLAVE_DE[k], hitos }); await eligeVentaja(k);
}
/** Monta una pieza. La primera vez se celebra. */
async function monta(r, id) { const S = P.S, A = M.cifras(), nueva = !S.montadas.includes(id) && id !== 'nada'; S.build[r] = id; if (nueva) S.montadas.push(id); P.guarda(); if (!nueva) { ponNave(); son.caja(); G.modelo.mat.uniforms.uDestello.value = 0.5; G.tiembla = 0.2; G.fx.chispa(V3(...(foco(r, S.build) || FOCO_R[r])).applyQuaternion(G.n.q).add(G.n.p), V3(0, 3, 0), { n: 16, abre: 14, c: 1, t: 0.18, dura: 0.7 }); return; } await ceremonia(r, { titulo: PIEZAS[id].nombre, sub: PIEZAS[id].texto, A, B: M.cifras(), icono: M.ICONO[r] || '', esc: 2, nota: 4, grande: true, pieza: true }); }

// ── Taller
let ang = 0.6;
const api = { lanza: () => aRampa(), refresca: () => ponNave(), cambiaBase: id => { P.S.base = id; ponNave(); cP.copy(G.n.p).add(V3(20, 8, 20)); P.guarda(); }, viaja: id => viaja(id), ctxEncargo, calidad, km: y => es(km(y), km(y) < 10 ? 1 : 0), album: () => album, titulo: () => { cierra(); titulo(); }, mejora, monta, mira: k => { mirando = k; } };
function taller(pest) { mirando = null; G.estado = 'taller'; tuto(''); G.fx.limpia(); G.V = null; if (!LUGARES.some(l => l.id === P.S.base)) P.S.base = P.S.mundo === 'tierra' ? 'taller' : 'base'; P.renuevaEncargos(ctxEncargo()); ponNave(); P.guarda(); abreTaller(api, pest); }

// ── Rampa: tensar y soltar
let ten = 0, tensaba = false, clac = 0, carril = null; const ZONA = [0.80, 0.93];
function aRampa() { mirando = null; cierra(); G.estado = 'rampa'; ponNave(); nuevaSalida(); siembraVetas(P.S.universo + P.S.vuelos * 13, DEF ? 1900 : Math.max(1500, P.S.stats.max + 700)); ten = 0; tensaba = false; carril = null; E.palanca = 0; const o = objetivo(), r = rampas[P.S.base]; if (o) r.pon(Math.atan2(-(o.p[0] - r.base.x), -(o.p[2] - r.base.z))); G.n.p.copy(r.punto(0.02, t1)); r.giro(G.n.q); callaRadio(); const S = P.S; G.previsto = M.alcanceDe(); if (S.estreno.length) { const t = S.estreno; S.estreno = []; cartel('Hoy estrenas', `${nombres(t)}. ${G.previsto >= M.cima() - 60 ? 'Con esto sales al espacio' : 'Deberías llegar a ' + M.alturaTxt(G.previsto)}`, 4.5); } }
function pasoRampa(dt) {
  const r = rampas[P.S.base], n = G.n;
  if (carril) { const c = carril; c.v += dt * 150; c.s += Math.min(c.v, c.v1) * dt; r.punto(acota(c.s / 38, 0, 1), n.p); vibra(0.8, 0.5, 40); if (Math.random() < 0.7) G.fx.chispa(t1.copy(n.p).add(t2.set(0, -2, 0)), V3(0, 4, 0), { n: 2, abre: 12, c: 1, t: 0.4 }); if (c.s >= 38) { const e = ejes(n); n.v.copy(e.f).multiplyScalar(c.v1); n.turbo = c.bien ? 0.75 : 0.35; carril = null; G.estado = 'vuelo'; G.tiembla = 0.7; if (c.bien) { G.V.xp += 10; cartel('¡Salida perfecta!', 'Turbo casi lleno', 1.8); } } }
  else {
    r.pon(r.rumbo - E.x * dt * 0.9 - (E.modo === 'mando' ? 0 : E.rx * dt)); const gas = Math.max(E.gas, E.on.a ? 1 : 0, E.on.clic ? 1 : 0), man = E.modo === 'mando' ? Math.abs(E.dialD) * 0.035 : 0;
    if (gas > 0.08 || man > 0) { ten += (gas * 0.62 * (1 - ten * 0.35)) * dt + man; tensaba = true; if ((clac -= dt) < 0) { clac = 0.09; son.tensa(ten); vibra(ten * 0.3, 0.2 + ten * 0.5, 45); } if (ten >= 1) { ten = 0.52; son.no(); vibra(1, 0.4, 200); G.tiembla = 0.35; } } else if (ten > 0.22 && tensaba) { const bien = ten >= ZONA[0] && ten <= ZONA[1]; carril = { s: (0.02) * 38, v: 12, v1: n.b.lanzadera.v0 * (0.74 + 0.3 * ten) * (bien ? 1.1 : 1), bien }; son.lanza(); vibra(1, 1, 420); tuto(''); } else { ten = Math.max(0, ten - dt * 0.5); tensaba = false; if (E.pulsa.b) { son.atras(); P.S.vuelos--; return taller(); } }
    r.punto(0.02 - ten * 0.035, n.p);
  }
  r.giro(n.q); const e = ejes(n); camara(t1.copy(n.p).addScaledVector(t2.set(e.f.x, 0, e.f.z).normalize(), -19 - ten * 3).addScaledVector(e.r, 7.5).add(t3.set(0, 3.4, 0)).clone(), t2.copy(n.p).addScaledVector(e.f, 12).clone(), 7, dt); fov = 62 - ten * 9;
}

// ── En tierra: la nota del aterrizaje y abrir cajas
let pista = null;
G.aterriza = (l, nota) => { const n = G.n, V = G.V; finVida(); if (V.g) { V.g = null; G.fx.ata(null); } pagaPosado(l, nota, ganaMat); cierraRacha(); if (nota.est === 3) for (const e of P.S.encargos) if (e.tipo === 'pluma') cumple(e); V.pos = null; V.senda = null; V.accion = null; n.v.set(0, 0, 0); n.emp = 0; pista = { l, t: 0, dura: window.juego.auto ? 0.4 : 2.3, nota, son: 0 }; const e = ejes(n); ang = Math.atan2(-e.f.z, -e.f.x) + 0.5; G.estado = 'aterriza'; tuto(''); };
function pasoPista(dt) { const p = pista; p.t += dt; orbita(dt, 21, 8); while (p.son < p.nota.est && p.t > 0.25 + p.son * 0.28) { son.aro(p.son++); vibra(0.2, 0.5 + p.son * 0.15, 80); if (p.son === 3) { G.flash = Math.max(G.flash, 0.14); for (let k = 0; k < 3; k++) G.fx.chispa(t1.copy(G.n.p).add(t2.set(0, 1, 0)), V3(0, 13, 0), { n: 14, abre: 22, c: k, t: 0.7, dura: 1.3 }); } } if (p.t >= p.dura) { G.estado = 'quieto'; llega(p.l); } }
function orbita(dt, d, alto) { ang += dt * 0.11 + (abierto() ? 0 : E.rx * dt * 1.6); t1.copy(G.n.p).add(t2.set(Math.cos(ang) * d, alto, Math.sin(ang) * d)); camara(t1.clone(), t2.copy(G.n.p).add(t3.set(0, 1, 0)).clone(), 2.6, dt); fov = 52; }
const MINI = { torre: 'radio', cristales: 'eco', circulo: 'eco', observatorio: 'estrella', maravilla: 'estrella' }, MINI_T = { faro: 'radio', ojo: 'eco', catedral: 'eco', sonda: 'radio', escalera: 'estrella', duendes: 'estrella' }, CAJAS = ['Cofre de Inés', 'Caja de herramientas', 'Baúl atornillado', 'La caja del postre'];
async function llega(l) {
  const S = P.S, n = G.n, V = G.V, v = P.vistos(), nueva = !v[l.id], sem = [...(P.S.mundo + l.id)].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, S.universo); n.litros = Math.min(n.b.deposito.litros, n.litros + n.b.deposito.litros * (l.base ? 1 : 0.5)); n.casco = Math.min(100, n.casco + (l.base ? 100 : 35)); n.aire = 1; let premio = null;
  for (const e of S.encargos) if (e.tipo === 'entrega' && !e.hecho && e.lugar === l.id) { if (V.golpes) aviso(`Era ${e.carga}. Era. Otra vez será.`, '#f0532d'); else cumple(e); }
  if (l.base && !(S.bases[S.mundo] || (S.bases[S.mundo] = [])).includes(l.id)) { S.bases[S.mundo].push(l.id); aviso('Base nueva: ya puedes salir desde aquí', '#2aa7a0'); }
  if (l.baliza) return baliza(l, sem, nueva);
  if (nueva && l.da) { const tipo = DEF ? MINI[l.tipo] || 'tornillos' : MINI_T[l.id] || 'tornillos', r = await mini(tipo, { sem, dif: 1 + S.dist * 0.3, titulo: tipo === 'tornillos' ? CAJAS[sem % CAJAS.length] : undefined }); if (r.ok) { premio = premia(l.da, r.q); v[l.id] = 1; if (hallazgos[l.id]) hallazgos[l.id].visible = false; V.xp += 60 + Math.round(r.q * 40) + (l.maravilla ? 120 : 0); V.hechos.push(l.nombre); son.descubre(); } } else if (nueva) { v[l.id] = 1; V.xp += 40; }
  if (v[l.id] && l.carta && nueva) { if (DEF) S.cartas.push({ n: l.nombre, t: l.carta }); else S.cartas.push(l.id); if (S.cartas.length > 160) S.cartas.splice(40, 1); } P.guarda(); parada(l, premio, nueva && v[l.id]);
}
function parada(l, premio, nueva) {
  const S = P.S, pend = l.da && !P.vistos()[l.id], q = pista && pista.l === l ? pista.nota : null; G.estado = 'parada';
  panel(`<div class="llega"><div class="hoja"><h2>${h(l.nombre)}</h2><p class="gris">${h(l.lema)}</p>${q ? `<div class="toma"><span class="est" aria-label="${q.est} de 3 estrellas">${[1, 2, 3].map(i => `<i class="${i <= q.est ? 'on' : ''}"></i>`).join('')}</span><b>${q.txt}</b>${q.mats ? `<small>${q.record ? 'Mejor que la última vez: ' : ''}+${q.mats} ${q.mats === 1 ? 'material' : 'materiales'}</small>` : q.est < 3 ? '<small>Con más estrellas hay más materiales</small>' : ''}</div>` : ''}${premio ? `<div class="premio" style="--c:${premio.c}"><div><b>${h(premio.titulo)}</b>${h(premio.texto)}</div></div>` : ''}${l.carta && P.vistos()[l.id] ? `<div class="carta">${h(l.carta)}</div>` : ''}<div class="fila"><button class="btn r f" data-k="sale">Despegar</button>${pend ? '<button class="btn f" data-k="caja">Abrir la caja</button>' : ''}${l.base ? '<button class="btn t f" data-k="aqui">Entrar al taller</button>' : '<button class="btn t f" data-k="casa">Volver al taller</button>'}</div></div></div>`, {
    acciones: { sale: () => { son.ok(); despega(l); }, caja: () => { cierra(); llega(l); }, aqui: () => { S.base = l.id; G.fin('casa'); }, casa: () => G.fin('casa') }, foco: premio && l.da && l.da.pieza ? '[data-k=casa],[data-k=aqui]' : undefined }); void nueva;
}
/** Salto corto desde una pista: elige la dirección más despejada, mejor si va hacia el objetivo. */
function despega(l) { cierra(); const n = G.n, o = objetivo(), N = V3(); let m = -1e9, rumbo = 0; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, f = V3(Math.cos(a), 0, Math.sin(a)); let pts = o && o !== l ? f.dot(t1.set(o.p[0] - n.p.x, 0, o.p[2] - n.p.z).normalize()) * 1.2 : 0; for (let d = 12; d < 190; d += 14) { const k = choque(t1.copy(n.p).addScaledVector(f, d).add(t2.set(0, 4 + d * 0.3, 0)), N); if (k < 6) { pts -= (200 - d) / 18; break; } } if (pts > m) { m = pts; rumbo = a; } } const f = V3(Math.cos(rumbo), 0.36, Math.sin(rumbo)).normalize(); orienta(f, 1); n.v.copy(f).multiplyScalar(66); n.p.y += 2; n.turbo = Math.max(n.turbo, 0.5); G.V.t = Math.max(G.V.t, 5); G.V.toco = 0; G.V.pos = null; G.V.senda = null; G.V.noPos = 4; G.V.inv = 1.2; G.estado = 'vuelo'; E.palanca = 0; son.lanza(); vibra(0.9, 0.6, 320); G.tiembla = 0.5; }

// ── Balizas y final
async function baliza(l, sem, nueva) {
  const S = P.S, V = G.V, d = DEF.d, R1 = await mini('radio', { sem, dif: 1 + d * 0.1, titulo: nueva ? 'Orienta la baliza' : 'La baliza sigue encendida' }); if (!R1.ok) return parada(l, null, false); const r = await mini('clave', { texto: d === 12 && S.dist === 11 ? 'Esta vez no es para encender nada. Es para contestar.' : '', demo: S.dist < 2 }); if (!r.ok) return parada(l, null, false);
  G.flash = 0.6; son.descubre(); vibra(1, 1, 600); P.vistos()[l.id] = 1; if (!S.balizas.includes(S.mundo)) S.balizas.push(S.mundo); V.hechos.push('Baliza encendida'); V.xp += nueva ? 250 + d * 20 : 40; cartel('Baliza encendida', DEF.nombre, 4); const avanza = d > S.dist; let premio = null;
  if (nueva) { ganaMat(0, 4 + d); ganaMat(1, 4 + d); premio = premia({ mat: [2, 5 + d] }, (r.q + R1.q) / 2); } if (avanza) S.dist = d; P.guarda(); await new Promise(f => setTimeout(f, 2600));
  if (avanza && d <= 12) { const b = BALIZAS[d - 1]; await historia([{ t: b.t, v: b.v }], b.v); if (d === 12) { S.fin = true; P.guarda(); await historia(FINAL_TEXTO); await historia(EPILOGO); son.nivel(); cartel('Último Cielo', 'Gracias por seguir subiendo.', 6); } else radio(...DESPUES_BALIZA[d - 1]); aviso(`Ya llegas a la distancia ${d + 1}`, '#c79bff'); } else if (avanza) aviso(`Ya llegas a la distancia ${d + 1}`, '#c79bff'); parada(l, premio, nueva);
}

// ── Fin del vuelo y bitácora
const FINES = { roto: ['Se acabó la nave, no el viaje', 'Un paracaídas, una nube blanda y a casa.'], agua: ['Amerizaje', 'Bruno sale a buscarte con la barca.'], posado: ['En tierra', 'Alguien te remolca hasta la rampa.'], aire: ['Sin aire', 'La nave baja sola mientras duermes.'], lava: ['Demasiado calor', 'Por suerte, el asiento sale disparado.'], meteoro: ['Piedra, papel, meteoro', 'Ganó el meteoro. Esta vez.'], rayo: ['Un rayo', 'Te quedan los pelos de punta y un vuelo más.'], casa: ['De vuelta', 'Huele a barniz y a café.'], espacio: ['Arriba del todo', 'Ya no queda nada que te sujete.'] };
let finT = 0, finM = '';
G.fin = m => { if (G.estado === 'cae' || G.estado === 'flota') return; cierra(); tuto(''); cierraRacha(); if (G.V.g) { G.V.g = null; G.fx.ata(null); } finM = m; if (m === 'casa') return bitacora(m); if (m === 'espacio') { G.estado = 'flota'; finT = P.S.luna ? 2.4 : 5.5; cartel(DEF ? DEF.nombre : '100 kilómetros', DEF ? 'Visto desde fuera' : 'Línea de Kármán', 5); son.descubre(); return; } G.estado = 'cae'; finT = 1.7; if (m === 'roto' || m === 'meteoro' || m === 'lava') { son.roto(); G.tiembla = 1.5; G.flash = 0.4; vibra(1, 1, 700); G.fx.chispa(G.n.p, G.n.v.clone().multiplyScalar(0.3), { n: 60, abre: 60, c: 1, dura: 1.6, t: 1.2 }); G.fx.chispa(G.n.p, V3(0, 6, 0), { n: 30, abre: 30, c: 0, dura: 2, t: 1.6 }); G.modelo.g.visible = false; } };
async function pasoFin(dt) { finT -= dt; const n = G.n; if (G.estado === 'flota') { n.v.multiplyScalar(1 - dt * 0.3); n.p.addScaledVector(n.v, dt * 0.35); n.q.multiply(new T.Quaternion().setFromAxisAngle(t1.set(0.2, 0.3, 1).normalize(), dt * 0.16)); camaraVuelo(dt); } else if (finM === 'aire') { n.v.y -= 9 * dt; n.p.addScaledVector(n.v, dt); camaraVuelo(dt); } else orbita(dt, 30, 12); if (finT > 0) return; const f = finM, era = G.estado; G.estado = 'quieto'; if (era === 'flota') { ganaMat(2, 4 + P.S.dist); G.V.xp += 60; if (!P.S.luna && !DEF) { P.S.luna = true; G.V.xp += 400; P.guarda(); await historia(LUNA_TEXTO); } } bitacora(f); }
function bitacora(m) {
  callaRadio();   const S = P.S, V = G.V, a = P.rango(); S.xp += Math.round(V.xp); S.stats.max = DEF ? S.stats.max : Math.max(S.stats.max, V.max); S.stats.dist += V.dist; S.stats.tiempo += V.t; const b = P.rango(), sube = []; for (let i = a + 1; i <= b; i++) { const k = 3 + Math.floor(i * 0.8); S.mats = S.mats.map(x => x + k); sube.push(`${k} de cada material`); if (i % 3 === 2) { const r = P.ganaReliquia((S.universo * 97 + i * 1013) >>> 0, i); if (r) sube.push(r.nombre); } }
  const ya = S.encargos.filter(e => e.hecho).length; S.encargos = S.encargos.filter(e => !e.hecho); P.renuevaEncargos(ctxEncargo()); P.guarda(); const A = P.umbral(b), B = P.umbral(b + 1), x0 = b > a ? 0 : (S.xp - V.xp - A) / (B - A) * 100, [t, s] = FINES[m] || FINES.casa; G.estado = 'fin'; if (b > a) setTimeout(() => son.nivel(), 500); const o = objetivo(), rec = M.recomienda();
  panel(`<div class="medio"><div class="hoja"><h2>${t}</h2><p class="gris">${s}</p><div class="cifras"><div><b>${es(km(V.max), km(V.max) < 10 ? 1 : 0)}</b>km de altura</div><div><b>${Math.floor(V.t / 60)}:${String(Math.floor(V.t % 60)).padStart(2, '0')}</b>en el aire</div><div><b>×${V.mejorRacha}</b>mejor racha</div><div><b>${Math.round(V.xp)}</b>asombro</div></div>
    <div class="fila" style="justify-content:space-between"><b>${P.nombreRango(b)}</b>${V.mats.some(Boolean) ? `<span>Traes ${mats(V.mats)}</span>` : ''}</div><div class="rango"><i style="width:${Math.max(0, x0)}%"></i></div>${sube.length ? `<div class="premio"><div><b>Subes de rango</b>${h(sube.join(', '))}</div></div>` : ''}${V.hechos.length ? `<p><b>Hoy:</b> ${h(V.hechos.join(', '))}.</p>` : ''}${ya ? '<p class="gris">Hay encargos nuevos en el tablón.</p>' : ''}${rec ? `<button class="linea f puedes" data-k="mesa"><span class="ic">${M.ICONO[rec.k]}</span><span><b>Ya puedes mejorar: ${P.MEJORAS[rec.k].nombre}</b><small>${rec.d >= 8 ? `Llegarías a ${M.alturaTxt(rec.t)}${rec.n ? `, con ${rec.n === 1 ? 'un sitio nuevo' : rec.n + ' sitios nuevos'} a tiro` : ''}` : P.asequibles().length > 1 ? `Y ${P.asequibles().length - 1} más te esperan en la mesa` : 'Te espera en la mesa de trabajo'}</small></span></button>` : ''}<p class="gris">${h(o ? (DEF ? 'La señal de Inés sigue sonando: hay una baliza apagada.' : `La pista sigue: ${o.lema}`) : DEF || S.luna ? CONSEJOS[S.vuelos % CONSEJOS.length] : 'Ya tienes todas sus cartas. Solo queda subir.')}</p>
    <div class="fila" style="margin-top:1em"><button class="btn r f" data-k="otra">${tec('a')} Al taller</button><button class="btn f" data-k="ya">${tec('y')} Lanzar otra vez</button></div></div></div>`, { acciones: { mesa: () => { son.ok(); if (rec) M.elige(rec.k); taller('mejoras'); }, otra: () => { son.ok(); taller(m === 'espacio' && S.luna ? 'estrellas' : 'nave'); }, ya: () => relanza() }, teclas: { y: () => relanza() }, atras: () => taller() });
  setTimeout(() => { const i = document.querySelector('.rango i'); if (i && G.estado === 'fin') i.style.width = (S.xp - A) / (B - A) * 100 + '%'; }, 120);
}
function relanza() { if (!P.cabe()) return taller(); son.ok(); aRampa(); }

// ── Viajar entre mundos
async function viaja(id) {
  cierra(); limpiaHud(); G.estado = 'quieto'; const tierra = id === 'tierra', r = tierra ? null : destinos(P.S.universo, +id.split('-')[0])[+id.split('-')[1]], d = r ? r.d : 1, c = pinturaDe(), R2 = await mini('salto', { sem: Date.now() % 1e6, dist: d, dura: 24, nave: { a: c.a, b: c.b }, nombre: r ? r.nombre : 'La Tierra', obligado: true });
  await velo.on(r ? r.nombre : 'La Tierra'); const g = R2.luces.map(k => Math.floor(k / 5) + (R2.golpes ? 0 : 1)); g.forEach((k, i) => P.S.mats[i] += k); await cargaMundo(id); ponNave(); taller(); velo.off(); if (DEF) { const pri = P.S.visitas[id] === 1; cartel(DEF.nombre, `${DEF.tipo}. ${DEF.cieloTxt}${DEF.rareza ? '. ' + RAREZAS[DEF.rareza] : ''}`, 5); radio(pri ? 'vega' : 'olmo', SUCESOS[DEF.suceso]); } aviso(`La corriente te deja ${g[0]}, ${g[1]} y ${g[2]} materiales`, '#c79bff');
}

// ── Pausa y mapa
let antesPausa = 'vuelo'; G.bazar = () => { antesPausa = 'vuelo'; G.estado = 'pausa'; G.V.accion = null; son.ok(); callaRadio(); abreBazar(() => { G.V.inv = 2; sigue(); }); };
function pausa() { antesPausa = G.estado; G.estado = 'pausa'; son.atras(); calla(false); const o = objetivo();
  panel(`<div class="medio"><div class="hoja peq"><h2>En pausa</h2><p class="gris">${o ? h(o.lema) : ''}</p><div class="col">${[['sigue', 'Seguir volando'], ['mapa', 'Mapa'], ['controles', 'Controles'], ['opc', 'Opciones'], ['casa', 'Volver al taller']].map(([k, t]) => `<button class="linea f" data-k="${k}"><b>${t}</b></button>`).join('')}</div><h3 style="margin-top:1em">Encargos</h3>${P.S.encargos.map(e => `<p>${e.hecho ? '✓ ' : ''}${h(e.txt)}</p>`).join('')}</div></div>`, { atras: sigue, teclas: { menu: sigue }, acciones: { sigue, mapa, opc: () => pausaOpc(() => { G.estado = antesPausa; pausa(); }), casa: () => { G.estado = 'vuelo'; G.fin('casa'); }, controles } }); }
const sigue = () => { cierra(); G.estado = antesPausa; son.ok(); };
function pausaOpc(vuelve) { const pon = k => { panel(`<div class="medio"><div class="hoja peq"><h2>Opciones</h2><div class="col">${opcionesHtml()}<button class="linea f" data-k="ya"><b>Listo</b></button></div></div></div>`, { mantiene: k, atras: vuelve, acciones: { ya: vuelve, opc: q => { cambiaOpc(q, calidad); pon(true); } } }); }; pon(false); }
function controles() { const F = [['Dirigir la nave', E.modo === 'teclado' ? 'WASD o flechas' : 'Stick izquierdo y giroscopio'], ['Gas', tec('r2')], ['Gas fijo', E.modo === 'teclado' ? '<span class="tec">H</span>' : E.deck ? 'L5, L3 o pad izquierdo' : 'L3'], ['Freno', tec('l2')], ['Posarse', `Cerca de una pista, ${tec('l2')} hasta parar`], ['Turbo', tec('x')], ['Gancho (mantener)', tec('b')], ['Pulso', tec('y')], ['Tonel', tec('l1') + ' ' + tec('r1')], ['Cámara de fotos', tec('l4') + (E.modo === 'mando' ? ' o <span class="tec">✚↑</span>' : '')], ['Mirar alrededor', E.modo === 'teclado' ? 'IJKL' : E.deck ? 'Stick o pad derecho' : 'Stick derecho'], ['Mapa', tec('ver')]]; panel(`<div class="medio"><div class="hoja peq"><h2>Controles</h2><div class="col">${F.map(([a, b]) => `<div class="fila" style="justify-content:space-between"><span>${a}</span><b>${b}</b></div>`).join('')}</div><div class="fila" style="margin-top:1em"><button class="btn t f" data-k="ya">Entendido</button></div></div></div>`, { atras: () => { G.estado = antesPausa; pausa(); }, acciones: { ya: () => { G.estado = antesPausa; pausa(); } } }); }
function mapa() { if (G.estado !== 'pausa') { antesPausa = G.estado; G.estado = 'pausa'; } son.ok(); const v = P.vistos(), o = objetivo(); panel(`<div class="medio"><div class="hoja" style="width:min(94vw,calc(var(--u)*92));padding:1em 1.4em"><div class="fila" style="justify-content:space-between"><h2>${DEF ? h(DEF.nombre) : 'El archipiélago'}</h2><button class="btn t f" data-k="ya">${tec('b')} Cerrar</button></div><canvas id="mapa" style="position:static;width:100%;height:76vh"></canvas></div></div>`, { atras: sigue, teclas: { ver: sigue }, acciones: { ya: sigue } }); pintaMapa($('mapa'), { estado: l => v[l.id] || l.base && (P.S.bases[P.S.mundo] || []).includes(l.id) ? 1 : l === o || G.V?.visto.has(l.id) || G.V?.marcas.has(l.id) ? 2 : 0, nave: { p: G.n.p, f: ejes(G.n).f } }); }

// ── Fotos
const ALBUM = 'ultimo-cielo-album'; let album = [], foto = null, dispara = false; try { album = JSON.parse(localStorage.getItem(ALBUM) || '[]'); } catch { album = []; }
function abreFoto() { E.pulsa.l4 = false; const d = t1.copy(G.n.p).sub(cam.position).normalize(); foto = { yaw: Math.atan2(-d.x, -d.z), pit: Math.asin(d.y), z: 50, obj: null, nota: 0, p: cam.position.clone() }; G.estado = 'foto'; son.ok(); tuto(''); }
function pasoFoto(dt) {
  const f = foto, k = f.z / 50; f.yaw -= E.dx * 0.0019 * k + E.x * dt * 1.2 * k; f.pit = acota(f.pit - E.dy * 0.0019 * k - E.y * dt * 1.1 * k, -1.4, 1.4); f.z = acota(f.z + (E.freno - E.gas + (E.on.abajo ? 1 : 0) - (E.on.arriba ? 1 : 0)) * dt * 34, 9, 72); cP.copy(f.p); cM.copy(f.p).add(t1.set(-Math.sin(f.yaw) * Math.cos(f.pit), Math.sin(f.pit), -Math.cos(f.yaw) * Math.cos(f.pit)).multiplyScalar(50)); cU.set(0, 1, 0); fov = cam.fov = f.z; const q = encuadre(cam); f.obj = q.obj; f.nota = mezcla(f.nota, q.nota, 1 - Math.exp(-dt * 10)); if (q.nota > 0.8 && !f.bien) { f.bien = true; vibra(0, 0.5, 60); } if (q.nota < 0.7) f.bien = false;
  if (E.pulsa.a || E.pulsa.x || E.pulsa.clic) dispara = true; else if (E.pulsa.b || E.pulsa.l4 || E.pulsa.menu) { G.estado = 'vuelo'; foto = null; son.atras(); cP.copy(cam.position); }
}
function revela() {
  dispara = false; const f = foto, c = document.createElement('canvas'), w = lienzo.width, a = lienzo.height; c.width = 336; c.height = 210; c.getContext('2d').drawImage(lienzo, w * 0.11, a * 0.11, w * 0.78, a * 0.78, 0, 0, 336, 210); let i = ''; try { i = c.toDataURL('image/jpeg', 0.74); } catch { /* lienzo protegido */ } son.foto(); vibra(0.3, 0.9, 70); G.flash = 0.7; const S = P.S, nom = f.obj ? f.obj.nombre : DEF ? DEF.nombre : 'Cielo'; if (i) { album.push({ i, n: nom }); while (album.length > 30) album.shift(); try { localStorage.setItem(ALBUM, JSON.stringify(album)); } catch { album.splice(0, 10); } }
  if (f.obj) { const k = `${S.mundo}:${f.obj.id}`, an = S.fotos[k] || 0, nota = Math.round(f.nota * 100); if (nota > an + 4) { const g = Math.round((nota - an) * 0.6) + (an ? 0 : 15); S.fotos[k] = nota; G.V.xp += g; aviso(`${nota > 80 ? 'Foto de portada' : nota > 50 ? 'Buena foto' : 'Foto'}: +${g}`, '#f0b64a'); } else aviso('Ya tenías una mejor', '#49636b'); for (const e of S.encargos) if (e.tipo === 'foto' && !e.hecho && f.obj.lugar === e.lugar) { if (nota > 45) cumple(e); else aviso('Para el encargo tiene que verse más grande', '#f0532d'); } }
}

// ── Primeros pasos: una indicación cada vez, y solo hasta que la haces
const PASOS = [
  [() => E.modo === 'tactil' ? 'Mantén Gas para subir' : `Mantén ${tec('r2')} para dar gas`, V => (V.gasT = (V.gasT || 0) + (Math.max(E.gas, E.palanca) > 0.5 ? 0.016 : 0)) > 1],
  [() => E.modo === 'teclado' ? `${'<span class="tec">S</span>'} sube el morro, <span class="tec">W</span> lo baja` : 'Tira del stick hacia ti para subir', V => V.max > (G.n ? rampas[P.S.base].base.y + 150 : 300)],
  [() => `${tec('y')} lanza un pulso: marca lugares y materiales`, V => V.hizoPulso],
  [() => `${tec('x')} turbo. Se recarga volando pegado al suelo o al agua`, V => V.usoTurbo > 0.5],
  [() => `${tec('b')} mantén el gancho para atraer cosas o columpiarte de una roca`, V => V.g],
  [() => `${tec('l1')} o ${tec('r1')} hace un tonel`, V => V.toneles > 0],
  [() => 'Sigue la luz dorada', V => V.cerca && !V.cerca.base || P.vistos('tierra').faro || P.vistos('tierra').brasa],
];
function ensena() { const S = P.S; if (G.V?.pos && G.estado === 'vuelo') return tuto(''); if ((S.tut || 0) >= PASOS.length || G.estado !== 'vuelo') return tuto(G.estado === 'rampa' && S.vuelos < 3 && !carril ? '' : ''); const [t, ok] = PASOS[S.tut || 0]; if (ok(G.V)) { S.tut = (S.tut || 0) + 1; son.ok(); tuto(''); G.V.pausaT = 1.6; return; } if ((G.V.pausaT = (G.V.pausaT || 0) - 0.016) > 0) return tuto(''); tuto(t()); }

// ── Bucle
const nombres = L => L.map(k => P.MEJORAS[k].nombre.toLowerCase() + ' ' + P.nivel(k)).join(', ');
const activo = () => G.estado === 'vuelo' || G.estado === 'rampa' || G.estado === 'foto'; const pt = [V3(), V3()];
function paso(dt) {
  E.vuelo = activo() && !abierto() && !hayMini() && !hayHistoria(); leeEntrada(dt); if (window.juego.piloto) window.juego.piloto(E, dt); G.t += dt; let dv = dt; document.body.classList.toggle('vuelo', E.vuelo);
  const ocupado = hayMini() || hayHistoria(); if (hayMini()) pasoMini(dt); else if (hayHistoria()) pasoHistoria(dt); else if (abierto()) pasoPanel(dt); else if (G.estado === 'vuelo' || G.estado === 'rampa') { if (E.pulsa.menu && G.estado === 'vuelo') pausa(); else if (E.pulsa.ver && G.estado === 'vuelo') mapa(); else if ((E.pulsa.l4 || E.pulsa.arriba) && G.estado === 'vuelo' && G.V.t > 1) abreFoto(); }
  const n = G.n; if (!n || !G.M) return;
  if (!ocupado) switch (G.estado) {
    case 'titulo': { ang += dt * 0.035; camara(t1.set(Math.cos(ang) * 74, 24 + Math.sin(ang * 0.7) * 8, Math.sin(ang) * 74).add(n.p).clone(), t2.copy(n.p).add(t3.set(0, 12, 0)).clone(), 1.6, dt); fov = 54; break; }
    case 'taller': { const q = G.modelo.mat.uniforms.uDestello; q.value = Math.max(0, q.value - dt * 1.6); if (mirando) camaraPieza(mirando, 14, dt, 2.8, Math.sin(G.t * 0.4) * 0.25); else orbita(dt, n.b.alas.sup > 1.5 ? 27 : 22, 6.5); break; } case 'mejora': pasoFiesta(dt); break; case 'rampa': pasoRampa(dt); break; case 'vuelo': vuela(dt); if (G.estado === 'vuelo') camaraVuelo(dt); break; case 'aterriza': pasoPista(dt); break; case 'parada': case 'fin': orbita(dt, 25, 7); break; case 'foto': pasoFoto(dt); dv = dt * 0.05; break; case 'cae': case 'flota': pasoFin(dt); break; case 'pausa': dv = 0; break; }
  else if (G.estado === 'quieto') orbita(dt, 25, 7);
  ensena(); document.body.classList.toggle('foto', G.estado === 'foto'); document.body.classList.toggle('rampa', G.estado === 'rampa'); document.body.classList.toggle('posa', !!(G.V && G.V.pos) && G.estado === 'vuelo'); if (G.estado !== 'foto') pasoRadio(dt);
  // nave y efectos
  const g = G.modelo.g; if (G.estado !== 'cae') g.visible = true; g.position.copy(n.p); g.quaternion.copy(n.q); if (fiesta) { const d = fiesta.demo; g.position.y += d.y; g.rotateY(d.ry); g.rotateZ(d.rz); G.modelo.pon(G.t, dt, { gas: 0.12 + d.gas, emp: d.emp, turbo: d.turbo, aire: 0.3, impulso: 0, quieta: !!n.b.lanzadera.t }); } else G.modelo.pon(G.t, dt, { gas: G.estado === 'vuelo' ? Math.max(E.gas, E.palanca) : G.estado === 'rampa' ? 0.3 + ten * 0.7 : 0.12, emp: G.estado === 'vuelo' ? n.emp : 0, turbo: n.enTurbo && G.estado === 'vuelo', tren: G.V && (G.V.pos && G.estado === 'vuelo' || G.estado === 'aterriza' || G.estado === 'quieto' && pista || G.estado === 'parada') ? 1 : 0, aire: acota(n.v.length() / 100, 0, 1.5), impulso: G.estado === 'vuelo' ? n.impulso : 0, quieta: G.estado !== 'vuelo' && !!n.b.lanzadera.t });
  const env = n.b.alas.sup > 1.5 ? 9.2 : n.b.alas.giro > 1.1 ? 4.5 : 5.6; pt.forEach((p, i) => p.set(i ? env : -env, 0.8, 0).applyQuaternion(n.q).add(n.p)); G.fx.paso(dv, pt, G.estado === 'vuelo' ? acota((n.v.length() - 60) / 160 + Math.abs(E.x) * 0.3 + (n.roll > 0 ? 0.6 : 0), 0, 1) : 0);
  pasoGuia(dt, escena);
  // luz propia en mundos oscuros
  const osc = DEF && DEF.claridad < 0.6 ? 1 : 0; U.uFaro.value.set(n.p.x, n.p.y + 1, n.p.z, mezcla(U.uFaro.value.w, osc, 1 - Math.exp(-dt * 2))); U.uFaroD.value.copy(ejes(n).f);
  colocaCam(dt); jug.copy(n.p); G.M.actualiza(G.estado === 'pausa' ? U.uT.value : U.uT.value + dv, dv, cam.position, jug); const to = nivelTormenta(cam.position); ajustaPaleta(cam.position, to);
  G.flash = Math.max(0, G.flash - dt * 1.6); G.dano = Math.max(0, G.dano - dt * 1.3); const u = L.mat.uniforms; u.uFlash.value = G.flash; u.uDano.value = G.dano; u.uFrio.value = mezcla(u.uFrio.value, activo() ? paso01(0.7, 0, n.aire) : 0, 1 - Math.exp(-dt * 3));
  const top = FIS.tierra ? TECHO : FIS.techo, alt = acota(n.p.y / top, 0, 1); musica({ alt, tono: DEF ? DEF.semilla % 7 - 3 : 0, menor: !!(DEF && DEF.claridad < 0.7), tension: Math.max(to, n.casco < 30 ? 0.6 : 0), calma: !activo() }); ambiente({ v: n.v.length(), rho: FIS.tierra ? Math.exp(-n.p.y / 1500) : FIS.aire, raspa: G.V?.raspa || 0, turbo: n.enTurbo, emp: n.emp, gas: E.gas, motor: P.S.build.motor, activo: G.estado === 'vuelo' && !ocupado });
}
function pinta() {
  L.pinta(escena, cam); if (dispara && foto) revela(); const e = G.estado; if (!G.V || ocupadoHud() || !(e === 'vuelo' || e === 'rampa' || e === 'foto' || e === 'aterriza')) return limpiaHud();
  const V = G.V, o = objetivo(), v = P.vistos(); pintaHud({ n: G.n, t: G.t, cam, foto: e === 'foto' ? foto : null, marcas: e === 'vuelo' ? marcas() : [], gancho: V.g ? { p: V.g.pos, on: true } : V.mira && e === 'vuelo' ? { p: V.mira.p, txt: P.S.vuelos < 12 ? `${boton('b')} ${V.mira.txt}` : '' } : null, raspa: V.raspa, palanca: E.palanca, racha: V.racha, accion: V.accion && e === 'vuelo' ? V.accion[1] : null, boton: V.accion ? boton(V.accion[0]) : '', tension: e === 'rampa' && !carril ? ten : null, zona: ZONA, pista: e === 'foto' ? E.modo === 'teclado' ? `Ratón: encuadrar. ${boton('r2')} acerca. ${boton('a')} dispara. ${boton('b')} salir` : `Giroscopio, pad o sticks: encuadrar. ${boton('r2')} acerca. ${boton('a')} dispara. ${boton('b')} salir` : `Mantén ${boton('r2')} para tensar. Gira la rampa a los lados.`, nota: e === 'aterriza' ? pista : null, posado: e === 'vuelo' ? V.pos : null, guia: e === 'vuelo' ? guiaPista(V.pos) : null, pulsoT: V.tPulso, mats: V.mats, record: DEF ? 0 : P.S.stats.max, previsto: G.previsto, suceso: e === 'vuelo' ? suceso() : null, lugares: LUGARES.map(l => ({ p: l.p, visto: v[l.id] || l.base, obj: l === o, marca: V.marcas.has(l.id) })) });
}
const ocupadoHud = () => abierto() || hayMini() || hayHistoria();
let ult = 0, manual = false; function cuadro(ms) { requestAnimationFrame(cuadro); if (manual) return; const dt = Math.min(0.05, Math.max(0.001, (ms - ult) / 1000)); ult = ms; if (document.hidden) return; paso(dt); pinta(); if (G.estado === 'vuelo') vigila(dt); }

// ── Arranque
async function arranca() {
  await velo.pon('Mezclando pinturas', 0.02); await document.fonts.load('700 20px Jost').catch(() => {}); let hot = null; try { await window.claude?.hot?.ready; hot = window.claude?.hot?.data; } catch { /* fuera de un artefacto */ } const hay = P.carga(); if (!hay && hot && hot.v === 1) P.pon(P.repara(hot)); try { window.claude?.hot?.snapshot(() => P.S); } catch { /* fuera de un artefacto */ }
  preparaPintura(); calidad(P.S.opc.calidad || 0); aplicaOpc(); iniciaEntrada(lienzo); preparaMini($('mini')); G.fx = new Efectos(escena); await cargaMundo(P.S.mundo); ponNave(); cP.copy(G.n.p).add(V3(70, 26, 20)); cM.copy(G.n.p); titulo(); requestAnimationFrame(cuadro); velo.off();
}
addEventListener('resize', mide); addEventListener('pointerdown', iniciaSonido); addEventListener('keydown', iniciaSonido); addEventListener('visibilitychange', () => { calla(document.hidden); if (document.hidden) { P.guarda(); if (G.estado === 'vuelo' && !abierto()) pausa(); } });
lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); P.guarda(); });
// Acceso para las pruebas automáticas (pruebas/partida.cjs)
window.juego = { sale, vida: estadoVida, baliza, juega, cierra, hayMini, minijuego, recibe, FIS, nombre: () => DEF?.nombre, techo, ten: () => ten, choque, altura, objetivo, G, P, E, paso, pinta, cam, api, taller, viaja, cargaMundo, ponNave, aRampa, lugares: LUGARES, hitoDe, plaza, rumbos, manual: v => { manual = v; }, info: () => ({ estado: G.estado, niv, llamadas: R.info.render.calls, solidos: solidos.length }) }; void usaFisica; void FINAL;
arranca().catch(e => { console.error(e); velo.pon('No se ha podido abrir el juego: ' + e.message); });
