// Mandos: Steam Deck completa (giroscopio, dos touchpads, botones traseros), mando normal, teclado, ratón y táctil.
// Todo acaba en el mismo objeto `E`, así que el juego y los minijuegos no distinguen de dónde viene.
import { acota } from './ruido.js';

const BOTONES = ['a', 'b', 'x', 'y', 'l1', 'r1', 'l2', 'r2', 'ver', 'menu', 'l3', 'r3', 'arriba', 'abajo', 'izq', 'der', 'l4', 'r4', 'l5', 'r5'];
export const E = {
  x: 0, y: 0, rx: 0, ry: 0, gas: 0, freno: 0,
  dx: 0, dy: 0,          // puntero relativo de este fotograma (giro + pad derecho + ratón + stick derecho)
  dialI: 0, dialD: 0,    // giro acumulado este fotograma en el dial izquierdo y derecho (radianes)
  incl: 0, cab: 0,       // inclinación de la consola: lateral y adelante/atrás (-1..1)
  on: {}, pulsa: {}, suelta: {}, modo: 'teclado', deck: false, hayGiro: false, palanca: 0, puntero: null, toque: false,
};
export const OPC = { giro: 1, sensGiro: 1, invertir: false, vibra: true, sens: 1, posado: 1 };
const tecla = {}, raton = { dx: 0, dy: 0, rueda: 0, b: 0 }, tactil = { x: 0, y: 0, gas: 0, on: {}, dx: 0, dy: 0 }; export const recibe = s => { deckEst = s; E.deck = true; E.hayGiro = true; }; let pend = { dx: 0, dy: 0 }, ultGiro = { x: 0, y: 0, z: 0 }, volX = 0, volY = 0, deckEst = null, orient = null, antes = {}, ang = { i: null, d: null }, padA = { i: null, d: null }, tacA = { i: null, d: null };
const MAPA = { KeyE: 'a', Enter: 'a', Escape: 'menu', Backspace: 'b', KeyG: 'b', Space: 'x', KeyR: 'y', KeyQ: 'l1', KeyZ: 'l1', KeyX: 'r1', KeyM: 'ver', KeyF: 'l4', KeyC: 'l2', ShiftLeft: 'r2', ShiftRight: 'r2', ArrowUp: 'arriba', ArrowDown: 'abajo', ArrowLeft: 'izq', ArrowRight: 'der', KeyT: 'r4', KeyH: 'l5' };
export function iniciaEntrada(lienzo) {
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey) return; tecla[e.code] = true; E.modo = 'teclado'; if (/^(Arrow|Space|Tab)/.test(e.code)) e.preventDefault(); });
  addEventListener('keyup', e => tecla[e.code] = false); addEventListener('blur', () => { for (const k in tecla) tecla[k] = false; tactil.on = {}; tactil.x = tactil.y = 0; });
  lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; raton.dx += e.movementX || 0; raton.dy += e.movementY || 0; E.puntero = [e.clientX / innerWidth, e.clientY / innerHeight]; });
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { E.modo = 'tactil'; document.body.classList.add('tactil'); } else if (e.target === lienzo) { raton.b |= 1 << e.button; } }); addEventListener('pointerup', e => { raton.b &= ~(1 << e.button); });
  addEventListener('wheel', e => raton.rueda += e.deltaY, { passive: true }); lienzo.addEventListener('contextmenu', e => e.preventDefault());
  // Electron en la Deck: informe completo del mando (ver steamdeck/).
  if (window.deckHid) window.deckHid.alRecibir(recibe);
  addEventListener('deviceorientation', e => { if (e.gamma === null) return; const o = { x: e.gamma, y: e.beta }; if (orient) { pend.dx += (o.x - orient.x) * 9; pend.dy += (o.y - orient.y) * 9; } orient = o; E.hayGiro = true; });
  zonaTactil();
}
/** iOS pide permiso para el giroscopio desde un toque. */
export async function pideGiro() { try { if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch { /* sin giroscopio */ } }
function zonaTactil() {
  const z = document.getElementById('tactil'); if (!z) return; const st = z.querySelector('.stick'), bola = st.firstElementChild; let id = null, c = null;
  const mueve = e => { const r = st.getBoundingClientRect(), R = r.width / 2, x = (e.clientX - c[0]) / R, y = (e.clientY - c[1]) / R, l = Math.max(1, Math.hypot(x, y)); tactil.x = x / l; tactil.y = y / l; bola.style.transform = `translate(${tactil.x * R * 0.6}px,${tactil.y * R * 0.6}px)`; };
  st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); const r = st.getBoundingClientRect(); c = [r.left + r.width / 2, r.top + r.height / 2]; mueve(e); }); st.addEventListener('pointermove', e => e.pointerId === id && mueve(e)); const fin = () => { id = null; tactil.x = tactil.y = 0; bola.style.transform = ''; }; st.addEventListener('pointerup', fin); st.addEventListener('pointercancel', fin);
  for (const b of z.querySelectorAll('[data-b]')) { const k = b.dataset.b; b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); tactil.on[k] = true; b.classList.add('on'); e.preventDefault(); }); const f = () => { tactil.on[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerup', f); b.addEventListener('pointercancel', f); }
  const cv = document.getElementById('lienzo'); let ult = null; cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { ult = [e.clientX, e.clientY]; E.toque = true; E.puntero = [e.clientX / innerWidth, e.clientY / innerHeight]; } }); cv.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && ult) { tactil.dx += e.clientX - ult[0]; tactil.dy += e.clientY - ult[1]; ult = [e.clientX, e.clientY]; E.puntero = [e.clientX / innerWidth, e.clientY / innerHeight]; } }); const f = () => { ult = null; E.toque = false; }; cv.addEventListener('pointerup', f); cv.addEventListener('pointercancel', f);
}
const zm = (v, z = 0.13) => Math.abs(v) < z ? 0 : Math.sign(v) * (Math.abs(v) - z) / (1 - z);
const dAng = (a, b) => { let d = a - b; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
/** Giro de un dial con un stick o un pad: se hace girar el pulgar en círculo. */
function dial(k, x, y, min, mem) { if (Math.hypot(x, y) < min) { mem[k] = null; return 0; } const a = Math.atan2(y, x), d = mem[k] === null ? 0 : dAng(a, mem[k]); mem[k] = a; return Math.abs(d) < 1.2 ? d : 0; }
function mando() { try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (const g of l) if (g && g.connected && g.mapping === 'standard') return g; for (const g of l) if (g && g.connected) return g; } catch { /* el marco no lo permite */ } return null; }

export function leeEntrada(dt) {
  const on = {}; let x = 0, y = 0, rx = 0, ry = 0, gas = 0, freno = 0, dx = 0, dy = 0, dI = 0, dD = 0; const k = tecla, g = mando();
  for (const c in MAPA) if (k[c]) on[MAPA[c]] = true;
  x += (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0); y += (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0); if (E.vuelo) { x += (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0); y += (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0); for (const q of ['arriba', 'abajo', 'izq', 'der']) on[q] = false; }
  if (k.ShiftLeft || k.ShiftRight) gas = 1; if (k.KeyC) freno = 1; rx += (k.KeyL ? 1 : 0) - (k.KeyJ ? 1 : 0); ry += (k.KeyK ? 1 : 0) - (k.KeyI ? 1 : 0);
  dI += ((k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0)) * dt * 2.6; dD += ((k.KeyL || k.ArrowRight ? 1 : 0) - (k.KeyJ || k.ArrowLeft ? 1 : 0)) * dt * 2.6;
  if (raton.b & 1) on.clic = true; if (raton.b & 2) on.clic2 = true; if (!deckEst?.pd) { dx += raton.dx; dy += raton.dy; } E.rueda = raton.rueda; if (raton.rueda) { E.palanca = acota(E.palanca - raton.rueda * 0.0012, 0, 1); dI += raton.rueda * 0.0022; }
  if (g) { const a = g.axes, lx = zm(a[0] || 0), ly = zm(a[1] || 0), qx = zm(a[2] || 0), qy = zm(a[3] || 0); g.buttons.forEach((b, i) => { if (b.pressed && BOTONES[i]) { on[BOTONES[i]] = true; E.modo = 'mando'; } }); if (lx || ly || qx || qy) E.modo = 'mando'; x += lx; y += ly; rx += qx; ry += qy; freno = Math.max(freno, g.buttons[6]?.value || 0); gas = Math.max(gas, g.buttons[7]?.value || 0); if (!deckEst) { dI += dial('i', a[0], a[1], 0.55, ang); dD += dial('d', a[2], a[3], 0.55, ang); } }
  if (deckEst) { const s = deckEst; E.modo = 'mando'; // ejes -1..1, giroscopio en rad/s
    for (const b in s.b) if (s.b[b]) on[b] = true; if (!g) { x += zm(s.lx); y += zm(s.ly); rx += zm(s.rx); ry += zm(s.ry); gas = Math.max(gas, s.rt); freno = Math.max(freno, s.lt); }
    dI += dial('i', s.lx, s.ly, 0.55, ang) + (s.pi ? dial('i', s.pix, s.piy, 0.35, padA) : (padA.i = null, 0)); dD += dial('d', s.rx, s.ry, 0.55, ang) + (s.pd ? dial('d', s.pdx, s.pdy, 0.35, padA) : (padA.d = null, 0));
    if (s.pd && E.vuelo) { rx += s.pdx; ry += s.pdy; } // en vuelo, el pad derecho mira alrededor
    if (s.pd && E.pdAnt) { dx += (s.pdx - E.pdAnt[0]) * 330; dy += (s.pdy - E.pdAnt[1]) * 330; } E.pdAnt = s.pd ? [s.pdx, s.pdy] : null; E.padI = s.pi ? [s.pix, s.piy] : null;
    if (s.pi && E.piAnt !== null && E.piAnt !== undefined) E.palanca = acota(E.palanca - (s.piy - E.piAnt) * 0.75, 0, 1); E.piAnt = s.pi ? s.piy : null; // pad izquierdo = palanca de gas
    ultGiro = { x: s.gx, y: s.gy, z: s.gz }; E.incl = acota(-s.ax * 1.4, -1, 1); E.cab = acota((s.az - 0.55) * 1.4, -1, 1); }
  else if (orient) { E.incl = acota((orient.x || 0) / 40, -1, 1); E.cab = acota(((orient.y || 45) - 45) / 40, -1, 1); } else { E.incl = acota(rx, -1, 1); E.cab = acota(ry, -1, 1); }
  // Giroscopio: puntero fino y volante con muelle
  const gyx = -(ultGiro.y + ultGiro.z), gyy = -ultGiro.x; if (deckEst && OPC.giro) { dx += gyx * dt * 620 * OPC.sensGiro; dy += gyy * dt * 620 * OPC.sensGiro; volX = acota(volX + gyx * dt * 1.9 * OPC.sensGiro, -1, 1) * Math.exp(-dt * 0.9); volY = acota(volY - gyy * dt * 1.9 * OPC.sensGiro, -1, 1) * Math.exp(-dt * 0.9); } else if (OPC.giro && (pend.dx || pend.dy)) { volX = acota(volX + pend.dx * 0.004, -1, 1); volY = acota(volY + pend.dy * 0.004, -1, 1); dx += pend.dx; dy -= pend.dy; } if (!deckEst) { volX *= Math.exp(-dt * 0.9); volY *= Math.exp(-dt * 0.9); } pend.dx = pend.dy = 0;
  // Táctil
  x += tactil.x; y += tactil.y; for (const b in tactil.on) if (tactil.on[b]) { on[b] = true; if (b === 'r2') gas = 1; if (b === 'l2') freno = 1; } dx += tactil.dx * 1.4; dy += tactil.dy * 1.4; if (!deckEst) dI += dial('i', tactil.x, tactil.y, 0.5, tacA);
  if (E.modo === 'tactil' && E.toque && E.puntero) dD += tactil.dx * 0.012;
  dx += rx * dt * 760; dy += ry * dt * 760; raton.dx = raton.dy = raton.rueda = tactil.dx = tactil.dy = 0;
  E.x = acota(x + (E.vuelo ? volX : 0), -1, 1); E.y = acota(y + (E.vuelo ? volY * (OPC.invertir ? -1 : 1) : 0), -1, 1); E.rx = acota(rx, -1, 1); E.ry = acota(ry, -1, 1); E.gas = gas; E.freno = freno; E.dx = dx * OPC.sens; E.dy = dy * OPC.sens; E.dialI = dI; E.dialD = dD;
  for (const b of [...BOTONES, 'clic', 'clic2']) { E.pulsa[b] = !!on[b] && !antes[b]; E.suelta[b] = !on[b] && !!antes[b]; } antes = on; E.on = on;
}
/** Vibración: grave y aguda de 0 a 1. */
export function vibra(grave, aguda = grave, ms = 120) { if (!OPC.vibra) return; try { const a = mando()?.vibrationActuator; if (a) { const p = a.playEffect('dual-rumble', { duration: ms, strongMagnitude: acota(grave, 0, 1), weakMagnitude: acota(aguda, 0, 1) }); if (p && p.catch) p.catch(() => {}); } else if (E.modo === 'tactil' && navigator.vibrate) navigator.vibrate(ms * 0.5); } catch { /* sin vibración */ } }
/** Nombre del botón según lo que tienes en las manos. */
const ROT = { a: ['A', 'E'], b: ['B', 'G'], x: ['X', 'Espacio'], y: ['Y', 'R'], l1: ['L1', 'Z'], r1: ['R1', 'X'], l2: ['L2', 'C'], r2: ['R2', 'Mayús'], ver: ['⧉', 'M'], menu: ['☰', 'Esc'], l4: ['L4', 'F'], r4: ['R4', 'T'], arriba: ['✚↑', '↑'] };
const TAC = { a: 'Acción', b: 'Gancho', x: 'Turbo', y: 'Pulso', l4: 'Foto', r2: 'Gas', l2: 'Freno', l1: 'Tonel', r1: 'Tonel', ver: 'Mapa', menu: 'Pausa' };
export const boton = k => E.modo === 'tactil' ? TAC[k] || k : (ROT[k] || [k, k])[E.modo === 'mando' ? 0 : 1];
