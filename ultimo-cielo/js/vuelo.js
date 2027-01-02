// Física de vuelo. Sin pantalla ni DOM: se puede probar con `npm test`.
import { Vector3, Quaternion, Euler } from '../vendor/three.module.min.js';
import { PIEZAS, pesoDe } from './piezas.js';
import { acota, paso01, mezcla } from './ruido.js';

export const TECHO = 6400;
/** Física del mundo actual. Cada planeta la cambia. */
export const FIS = { g: 12, aire: 1, vorb: 300, techo: TECHO, tierra: true, respirable: 1600, gasto: 1 };
export function usaFisica(f) { Object.assign(FIS, { g: 12, aire: 1, vorb: 300, techo: TECHO, tierra: true, respirable: 1600, alto: 1, gasto: 1 }, f || {}); }
/** Capas: alturas del juego y su equivalente real en kilómetros. */
export const CAPAS = [
  { id: 'tropo', nombre: 'Troposfera', y0: 0, y1: 1600, k0: 0, k1: 12 },
  { id: 'estrato', nombre: 'Estratosfera', y0: 1600, y1: 3600, k0: 12, k1: 50 },
  { id: 'meso', nombre: 'Mesosfera', y0: 3600, y1: 5600, k0: 50, k1: 80 },
  { id: 'termo', nombre: 'Termosfera', y0: 5600, y1: TECHO, k0: 80, k1: 100 },
];
export const capaDe = y => !FIS.tierra ? 0 : y < 1600 ? 0 : y < 3600 ? 1 : y < 5600 ? 2 : 3;
export const km = y => { if (!FIS.tierra) return Math.max(0, y) / 64; const c = CAPAS[capaDe(y)]; return Math.max(0, c.k0 + (y - c.y0) / (c.y1 - c.y0) * (c.k1 - c.k0)); };
const AIRE = [[0, 1], [1600, 0.44], [3600, 0.12], [4600, 0.02], [5600, 0.003], [6400, 0.0003]];
/** Densidad del aire relativa (1 = nivel del mar). */
export function densidad(y) {
  if (!FIS.tierra) return FIS.aire * Math.exp(-Math.max(0, y) / (1500 * FIS.alto)) + 0.0001;
  if (y <= 0) return 1;
  for (let i = 1; i < AIRE.length; i++) if (y < AIRE[i][0]) {
    const [a, da] = AIRE[i - 1], [b, db] = AIRE[i], t = (y - a) / (b - a);
    return Math.exp(Math.log(da) * (1 - t) + Math.log(db) * t);
  }
  return 0.0001;
}
/** Fracción de peso que sientes: ir rápido en horizontal aligera, hasta flotar en órbita. */
export const pesoSentido = (y, vh) => 1 - Math.min(1, vh / FIS.vorb) ** 2 * (FIS.tierra ? paso01(3400, 4400, y) : paso01(0.5, 0.05, FIS.aire) * 0.7);

/** mods: multiplicadores que dan las mejoras y reliquias (1 = de serie). */
export function crearNave(build, mods = {}) {
  const b = Object.fromEntries(Object.entries(build).map(([r, id]) => [r, { ...PIEZAS[id] }])), k = q => mods[q] || 1;
  b.motor.empuje *= k('empuje'); if (b.motor.vmax) b.motor.vmax *= Math.sqrt(k('empuje')); b.alas.sup *= k('sustento'); b.alas.giro *= k('giro'); b.deposito.litros = Math.round(b.deposito.litros * k('litros')); b.lanzadera.v0 *= Math.sqrt(k('lanzadera')); b.motor.gasto *= k('gasto'); b.alas.arrastre *= k('arrastre'); if (b.cabina.aireMax < 1e8) b.cabina.aireMax *= 1 + (k('casco') - 1) * 0.3;
  return {
    build, b, masa: pesoDe(build), p: new Vector3(), v: new Vector3(), q: new Quaternion(),
    litros: b.deposito.litros, turbo: 0.35, casco: 100, aire: 1, impulso: b.lanzadera.t || 0,
    alfa: 0, emp: 0, mods, resist: k('casco'), pulmon: 24 * k('casco') ** 1.5, kTurbo: k('turbo'), fTurbo: k('fturbo'), dTurbo: k('dturbo'), roll: 0, rollDir: 0, enTurbo: false, perdida: false, autoridad: 1,
  };
}
const f = new Vector3(), u = new Vector3(), r = new Vector3(), va = new Vector3(), L = new Vector3(), t1 = new Vector3(), eje = new Vector3(), dq = new Quaternion();
const gira = (n, e, ang) => { dq.setFromAxisAngle(e, ang); n.q.premultiply(dq); };
export function ejes(n) { f.set(0, 0, -1).applyQuaternion(n.q); u.set(0, 1, 0).applyQuaternion(n.q); r.set(1, 0, 0).applyQuaternion(n.q); return { f, u, r }; }

/** Avanza un paso. ctl: {x, y, gas, freno, turbo}; viento: Vector3 opcional. */
export function paso(n, ctl, dt, viento) {
  const { b } = n, m = n.masa / 42, y = n.p.y, rho = densidad(y);
  ejes(n);
  va.copy(n.v); if (viento) va.sub(viento);
  const s = va.length(), cosE = Math.sqrt(Math.max(0, 1 - f.y * f.y));

  // — Mando: las superficies necesitan aire; los propulsores, no.
  const aero = acota(rho * s * s / 700, 0, 1), rcs = b.util.rcs || 0;
  const aut = n.autoridad = acota(Math.max(aero, 0.34) + rcs * (1 - aero), 0, 1);
  const ag = aut * b.alas.giro;
  gira(n, r, ctl.y * 1.35 * ag * dt);
  eje.set(0, u.y >= 0 ? 1 : -1, 0).multiplyScalar(cosE).addScaledVector(u, 1 - cosE).normalize();
  gira(n, eje, -ctl.x * Math.min(1.1, 25 / Math.max(s, 20) + 0.3 + rcs * (1 - aero)) * ag * dt);
  const bank = Math.atan2(-r.y, u.y), meta = n.roll > 0 ? bank : ctl.x * 1.05;
  const libre = u.y < 0 && Math.abs(ctl.y) > 0.3 ? 0 : 1;
  gira(n, f, acota(meta - bank, -1.2, 1.2) * 3.2 * aut * cosE * cosE * libre * dt);
  if (n.roll > 0) { const d = Math.min(n.roll, dt * 11); n.roll -= d; gira(n, f, n.rollDir * d); n.v.addScaledVector(r, n.rollDir * 30 * dt * (0.4 + aut)); } // tonel
  // Ayuda contra la pérdida: sin velocidad, el morro baja solo salvo que insistas.
  if (rho > 0.05 && f.y > 0.06 && s < 50 && !ctl.turbo && !(n.impulso > 0)) gira(n, r, -(50 - s) / 50 * 2.4 * f.y * (1 - 0.75 * Math.abs(ctl.y)) * dt);
  n.q.normalize(); ejes(n);
  // Asistente de vacío: los propulsores llevan la velocidad hacia el morro.
  if (rho < 0.12 && rcs && s > 4) { const a = (1 - rho / 0.12) * (ctl.gas > 0.1 || ctl.turbo ? 1.1 : 0.35) * dt; t1.copy(f).multiplyScalar(s).sub(n.v).multiplyScalar(Math.min(0.5, a)); n.v.add(t1); }

  // — Sustentación: el aire obliga a la velocidad a seguir al morro.
  L.set(0, 0, 0); n.alfa = 0;
  let arrastreInd = 0;
  if (s > 1) {
    const cosA = acota(f.dot(va) / s, -1, 1), alfa = Math.acos(cosA); n.alfa = alfa;
    const entra = alfa < 0.38 ? 1 : Math.max(0.22, 1 - (alfa - 0.38) * 1.7);
    t1.copy(f).multiplyScalar(s).addScaledVector(u, s * 0.045).sub(va);
    t1.addScaledVector(va, -t1.dot(va) / (s * s));
    const up = t1.dot(u), lat = t1.dot(r);
    const k = 0.1 * rho * b.alas.sup * s / m * entra;
    L.addScaledVector(u, up * k).addScaledVector(r, lat * k * 0.6);
    const a = L.length(), max = 46 + s * 0.22; if (a > max) L.multiplyScalar(max / a);
    arrastreInd = Math.min(a, max) * Math.min(alfa, 0.6) * 0.24;
    n.perdida = alfa > 0.5 && rho > 0.05 && y > 25;
    // En pérdida el morro cae hacia la velocidad.
    if (alfa > 0.38 && rho > 0.03) { t1.copy(f).cross(va).normalize(); if (t1.lengthSq() > 0.5) gira(n, t1, Math.min(alfa - 0.38, 0.8) * 1.5 * aero * dt); }
  } else n.perdida = false;
  n.v.addScaledVector(L, dt);

  // — Empuje
  const M = b.motor; n.emp = 0;
  if (ctl.gas > 0 && n.litros > 0) {
    const aire = M.aire ? Math.pow(rho, M.aire) * Math.max(0.05, 1 - (M.vmax ? Math.max(0, f.dot(n.v)) / M.vmax : 0)) : 1;
    n.emp = ctl.gas * aire; n.v.addScaledVector(f, M.empuje / n.masa * n.emp * dt);
    n.litros = Math.max(0, n.litros - M.gasto * FIS.gasto * ctl.gas * dt);
  }
  if (n.impulso > 0) {
    n.impulso -= dt; n.v.addScaledVector(f, b.lanzadera.a / Math.max(1, m * 0.7) * dt);
    if (n.impulso <= 0) { n.masa -= b.lanzadera.peso; n.suelta = true; }
  }
  n.enTurbo = !!ctl.turbo && n.turbo > 0;
  if (n.enTurbo) { n.turbo = Math.max(0, n.turbo - dt * 0.28 / n.dTurbo); n.v.addScaledVector(f, 34 * n.fTurbo / Math.sqrt(m) * dt); }

  // — Resistencia y freno (en el vacío, el freno es un retropropulsor que gasta).
  if (s > 0.1) {
    let d = 0.00062 * b.alas.arrastre * rho * s * s / m * (1 + ctl.freno * 4) + arrastreInd;
    n.v.addScaledVector(va, -Math.min(d * dt / s, 0.5));
  }
  if (ctl.freno > 0 && rho < 0.6 && n.litros > 0) {
    const sp = n.v.length(), a = Math.min(sp, 24 * ctl.freno * (1 - rho / 0.6) * dt);
    if (sp > 1) { n.v.multiplyScalar(1 - a / sp); n.litros = Math.max(0, n.litros - 0.9 * ctl.freno * (1 - rho / 0.6) * dt); }
  }

  { const sp = n.v.length(); if (sp > 300) n.v.multiplyScalar(1 - Math.min(0.5, (sp - 300) * 1.6 * dt / sp)); }

  // — Gravedad
  n.v.y -= FIS.g * pesoSentido(y, Math.hypot(n.v.x, n.v.z)) * dt;
  n.p.addScaledVector(n.v, dt);

  // — Aire para respirar
  respira(n, dt);
  return n;
}

/** Vuelo de posado: tren y flaps fuera. La nave va despacio, se hunde más cuanto menos corre y el stick decide la bajada.
 *  Sin aire responde tarde: hay que frenar y corregir antes. suelo: metros hasta lo que hay debajo; rueda: ya está tocando. */
export const POSADO = { entra: 120, vuelta: 58, ideal: [13, 27], tope: 60, pierde: 11.5, contacto: 2.05 };
const eu = new Euler();
export function pasoPosado(n, ctl, dt, viento, suelo = 99, rueda = false) {
  const { b } = n, m = Math.sqrt(n.masa / 42), fino = 1 - paso01(0.1, 0.4, densidad(n.p.y)), g = acota(FIS.g / 12, 0.8, 1.35); ejes(n); n.roll = 0; n.alfa = 0; n.enTurbo = false; n.autoridad = 1;
  const s0 = Math.hypot(n.v.x, n.v.z), suave = 1 - Math.exp(-dt * 3.4); let rumbo = Math.atan2(-f.x, -f.z), cab = Math.asin(acota(f.y, -1, 1)), lado = Math.atan2(-r.y, u.y);
  rumbo -= ctl.x * (rueda ? 1.1 * Math.min(1, s0 / 7) : 0.85) * dt; cab += ((rueda ? 0 : ctl.y * (ctl.y > 0 ? 0.30 : 0.42) - 0.02) - cab) * suave; lado += ((rueda ? 0 : ctl.x * 0.42) - lado) * suave; n.q.setFromEuler(eu.set(cab, rumbo, -lado, 'YXZ')); ejes(n);
  const gas = n.litros > 0 ? ctl.gas : 0; n.emp = gas; n.litros = Math.max(0, n.litros - (b.motor.gasto * FIS.gasto * gas * 0.6 + (fino > 0.5 && s0 > 2 ? 0.5 * ctl.freno : 0)) * dt);
  // velocidad: el freno manda; sin tocar nada, la nave pierde la prisa sola
  let a = gas * 20 / m - ctl.freno * (rueda ? 26 : s0 > 40 ? 26 : mezcla(7, 15, paso01(14, 24, s0))) - Math.sin(cab) * 11 * g - (rueda ? 3.5 : s0 > 26 ? Math.min(8, 1 + (s0 - 26) * 0.35) : 1); const s = Math.max(rueda ? 0 : mezcla(8, 2, fino), s0 + a * dt);
  // la marcha gira hacia el morro: enseguida con aire, tarde en el vacío
  let hx = -Math.sin(rumbo), hz = -Math.cos(rumbo); if (s0 > 2 && !rueda) { const k = 1 - Math.exp(-dt * mezcla(3.4, 1.15, fino)), x = mezcla(n.v.x / s0, hx, k), z = mezcla(n.v.z / s0, hz, k), l = Math.hypot(x, z) || 1; hx = x / l; hz = z / l; } n.v.x = hx * s; n.v.z = hz * s;
  const cojin = suelo < 7 ? 0.72 + 0.28 * Math.max(0, suelo) / 7 : 1, cae = mezcla(Math.min(15, 2.4 * (20 / Math.max(s, 8)) ** 2), 2.5, fino) * g * cojin; n.v.y += ((rueda ? -2 : s * Math.sin(cab) * (cab > 0 ? acota((s - 6) / 22, 0.25, 1) : 1.05) - cae) - n.v.y) * (1 - Math.exp(-dt * mezcla(3.0, 1.6, fino)));
  n.perdida = !rueda && fino < 0.5 && s < POSADO.pierde; n.p.addScaledVector(n.v, dt); if (viento && !rueda) { const w = viento.length(); if (w > 0.01) n.p.addScaledVector(viento, Math.min(1, 7 / w) * 0.4 * dt); }
  respira(n, dt * 0.5); return n; // posándote respiras con calma: el aire dura el doble
}
function respira(n, dt) { const { cabina } = n.b; n.aire = (FIS.tierra ? n.p.y > cabina.aireMax : cabina.aireMax < 1e8) ? Math.max(0, n.aire - dt / n.pulmon) : Math.min(1, n.aire + dt / 4); }

/** Vuelo simulado a pleno gas desde una rampa: estima hasta dónde llega el montaje. */
export function techo(build, yBase = 130, mods) {
  let mejor = 0;
  for (const rumbo of [0.25, 0.45, 0.8, 1.25]) {
    const n = crearNave(build, mods); n.p.set(0, yBase, 0);
    n.q.setFromAxisAngle(t1.set(1, 0, 0), 0.6);
    n.v.set(0, 0, -1).applyQuaternion(n.q).multiplyScalar(n.b.lanzadera.v0);
    let max = yBase;
    for (let t = 0; t < 400; t += 0.05) {
      ejes(n);
      const s = n.v.length(), pn = Math.asin(acota(f.y, -1, 1));
      const meta = s < 42 && densidad(n.p.y) > 0.03 && n.b.motor.aire ? 0.02 : rumbo;
      paso(n, { x: 0, y: acota((meta - pn) * 3, -1, 1), gas: 1, freno: 0, turbo: 0 }, 0.05);
      max = Math.max(max, n.p.y);
      if (n.p.y < 0 || n.p.y > TECHO + 200 || n.aire <= 0 || (n.litros <= 0 && n.v.y < -5)) break;
    }
    mejor = Math.max(mejor, max);
  }
  return mejor;
}
