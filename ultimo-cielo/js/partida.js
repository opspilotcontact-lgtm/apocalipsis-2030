// Estado de la partida y progresión. Sin DOM, para poder probarlo.
import { INICIO, LIMITES, PIEZAS, RANURAS, pesoDe } from './piezas.js';
import { azar } from './ruido.js';
import { RANGOS } from './historia.js';
import { reliquia, EFECTOS } from './planetas.js';

const CLAVE = 'ultimo-cielo-1';
export const nueva = (universo = 1 + Math.floor(Math.random() * 9e5)) => ({
  v: 1, universo, mundo: 'tierra', base: 'taller', vuelos: 0, piezas: Object.values(INICIO), refuerzos: 0, pinturas: ['bermellon'], pintura: 'bermellon', mezclas: [], build: { ...INICIO },
  visto: {}, bases: { tierra: ['taller'] }, visitas: {}, mats: [0, 0, 0], nivel: {}, reliquias: [], puestas: [], fotos: {}, encargos: null, xp: 0, cartas: [], radios: [], balizas: [], dist: 0, luna: false, fin: false, nEncargo: 0,
  evo: {}, hito: 0, estreno: [], sucesos: {}, rival: 0, tesoro: null, nTesoro: 0, montadas: Object.values(INICIO), posados: {},
  stats: { max: 0, dist: 0, tiempo: 0, ballenas: 0, rachas: 0, rescates: 0, posados: 0, plumas: 0 }, opc: {},
});
export let S = nueva();
export const pon = s => { S = s; };
export function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; } catch { return false; } }
/** Une lo guardado con los valores por defecto, para que versiones futuras no rompan partidas. */
export const repara = o => { const n = nueva(o.universo || 1), s = { ...n, ...o, stats: { ...n.stats, ...(o.stats || {}) }, build: { ...INICIO, ...(o.build || {}) } }; for (const r in s.build) if (!PIEZAS[s.build[r]] || PIEZAS[s.build[r]].ranura !== r) s.build[r] = INICIO[r]; return s; };
export function carga() { try { const t = localStorage.getItem(CLAVE); if (!t) return false; const o = JSON.parse(t); if (o.v !== 1) return false; S = repara(o); return true; } catch { return false; } }

// ── Mejoras: sin tope, cada nivel aporta un poco menos y cuesta un poco más.
export const MEJORAS = {
  motor: { nombre: 'Motor', efecto: 'empuje', da: 'Empuje', mats: [2, 0, 1], paso: 0.13 },
  alas: { nombre: 'Alas', efecto: 'sustento', da: 'Sustentación', mats: [2, 1, 0], paso: 0.11 },
  deposito: { nombre: 'Depósito', efecto: 'litros', da: 'Combustible', mats: [1, 2, 0], paso: 0.12 },
  casco: { nombre: 'Casco', efecto: 'casco', da: 'Resistencia y aire', mats: [3, 0, 0], paso: 0.14 },
  turbo: { nombre: 'Turbo', efecto: 'turbo', da: 'Recarga', mats: [0, 1, 2], paso: 0.10 },
  timon: { nombre: 'Timón', efecto: 'giro', da: 'Agilidad', mats: [1, 1, 1], paso: 0.06 },
  rampa: { nombre: 'Rampa', efecto: 'lanzadera', da: 'Impulso de salida', mats: [2, 0, 1], paso: 0.09 },
  chasis: { nombre: 'Chasis', efecto: 'chasis', da: 'Peso admitido', mats: [2, 2, 1], paso: 0 },
};
export const nivel = k => (S.nivel[k] || []).length;
/** Cada nivel guarda la calidad de la soldadura (0.6 a 1.4). */
export const valorMejora = (k, lista = S.nivel[k] || []) => lista.reduce((s, q, i) => s + MEJORAS[k].paso * q / Math.pow(1 + i, 0.35), 0);
export const costeMejora = k => MEJORAS[k].mats.map(m => m ? Math.round(m * (1.5 + nivel(k) * 1.25 + nivel(k) ** 1.7 * 0.45)) : 0);
export const puedePagar = c => c.every((n, i) => S.mats[i] >= n);
export function mejora(k, calidad) { const c = costeMejora(k); if (!puedePagar(c)) return false; c.forEach((n, i) => S.mats[i] -= n); (S.nivel[k] = S.nivel[k] || []).push(Math.round(calidad * 100) / 100); if (!S.estreno.includes(k)) S.estreno.push(k); return true; }
export const asequibles = () => Object.keys(MEJORAS).filter(k => puedePagar(costeMejora(k)));
export const limitePeso = () => LIMITES[Math.min(S.refuerzos, LIMITES.length - 1)] + nivel('chasis') * 3 + perks().reduce((s, o) => s + (o.m.peso || 0), 0);
/** Todo lo que multiplica a la nave. `mas` = {k, q}: como quedaría con un nivel más de esa mejora. */
export function mods(mas = null) {
  const m = {}, suma = o => { for (const e in o) if (e !== 'peso') m[e] = (m[e] || 1) + o[e]; }; for (const k in MEJORAS) m[MEJORAS[k].efecto] = 1 + valorMejora(k, mas && mas.k === k ? [...(S.nivel[k] || []), mas.q] : undefined);
  for (const o of perks()) suma(o.m); HITOS.forEach((h, i) => { if (S.hito > i && h.m) suma(h.m); });
  for (const id of S.puestas) { const r = S.reliquias.find(x => x.id === id); if (r) m[r.efecto] = (m[r.efecto] || 1) + r.valor / 100; } if (m.gasto) m.gasto = Math.max(0.35, m.gasto); if (m.arrastre) m.arrastre = Math.max(0.4, m.arrastre); return m;
}
export const cabe = (build = S.build) => pesoDe(build) <= limitePeso();

// ── Evoluciones: cada tres niveles la pieza cambia de forma y eliges una de dos ventajas.
const o2 = (n, t, m) => ({ n, t, m });
export const EVO = {
  motor: [['Escapes dobles', o2('Escape corto', '12% más de empuje', { empuje: 0.12 }), o2('Mezcla pobre', 'Gasta un 22% menos', { gasto: -0.22 })], ['Corazón de latón', o2('Poscombustión', 'El turbo empuja un 35% más', { fturbo: 0.35 }), o2('Compresor', '16% más de empuje', { empuje: 0.16 })], ['Motor Inés', o2('A fondo', '24% más de empuje', { empuje: 0.24 }), o2('Eterno', 'Gasta un 30% menos', { gasto: -0.3 })]],
  alas: [['Puntas vivas', o2('Más tela', '14% más de sustentación', { sustento: 0.14 }), o2('Filo limpio', '18% menos de resistencia', { arrastre: -0.18 })], ['Borde de ataque', o2('Alerones largos', '14% más de agilidad', { giro: 0.14 }), o2('Doble curva', '18% más de sustentación', { sustento: 0.18 })], ['Alas de luz', o2('Cuchilla', '25% menos de resistencia', { arrastre: -0.25 }), o2('Albatros', '28% más de sustentación', { sustento: 0.28 })]],
  deposito: [['Bombonas gemelas', o2('Más litros', '20% más de combustible', { litros: 0.2 }), o2('Bomba fina', 'Gasta un 15% menos', { gasto: -0.15 })], ['Tanque dorsal', o2('Joroba', '30% más de combustible', { litros: 0.3 }), o2('Derivación', 'El turbo carga un 25% más', { turbo: 0.25 })], ['Depósito de estrellas', o2('Sin fondo', '50% más de combustible', { litros: 0.5 }), o2('Gota a gota', 'Gasta un 25% menos', { gasto: -0.25 })]],
  casco: [['Coraza de cobre', o2('Plancha doble', '25% más de resistencia', { casco: 0.25 }), o2('Casco imantado', 'Recoges desde un 30% más lejos', { iman: 0.3 })], ['Coraza cerámica', o2('Caparazón', '40% más de resistencia', { casco: 0.4 }), o2('Cazafortunas', '25% de sacar material extra', { suerte: 0.25 })], ['Coraza de oro', o2('Irrompible', '70% más de resistencia', { casco: 0.7 }), o2('Rey Midas', '40% de sacar material extra', { suerte: 0.4 })]],
  turbo: [['Toberas', o2('Largo', 'Dura un 30% más', { dturbo: 0.3 }), o2('Glotón', 'Carga un 30% más', { turbo: 0.3 })], ['Anillo violeta', o2('Patada', 'Empuja un 35% más', { fturbo: 0.35 }), o2('Insaciable', 'Carga un 40% más', { turbo: 0.4 })], ['Cometa', o2('Maratón', 'Dura un 60% más', { dturbo: 0.6 }), o2('Trueno', 'Empuja un 60% más', { fturbo: 0.6 })]],
  timon: [['Doble cola', o2('Colibrí', '10% más de agilidad', { giro: 0.1 }), o2('Cola lisa', '10% menos de resistencia', { arrastre: -0.1 })], ['Canard', o2('Vencejo', '15% más de agilidad', { giro: 0.15 }), o2('Apoyo', '10% más de sustentación', { sustento: 0.1 })], ['Cola de cometa', o2('Libélula', '22% más de agilidad', { giro: 0.22 }), o2('Remolino', 'El turbo carga un 40% más', { turbo: 0.4 })]],
  rampa: [['Muelles gemelos', o2('Tirachinas', '20% más de impulso', { lanzadera: 0.2 }), o2('Dinamo', 'El turbo carga un 20% más', { turbo: 0.2 })], ['Cohetes de salida', o2('Petardazo', '30% más de impulso', { lanzadera: 0.3 }), o2('Motor tibio', '10% más de empuje', { empuje: 0.1 })], ['Catapulta real', o2('Bala', '50% más de impulso', { lanzadera: 0.5 }), o2('Amuleto', '30% de sacar material extra', { suerte: 0.3 })]],
  chasis: [['Costillas', o2('Hombros anchos', 'Aguanta 6 más de peso', { peso: 6 }), o2('Jaula', '20% más de resistencia', { casco: 0.2 })], ['Quilla de acero', o2('Mula', 'Aguanta 10 más de peso', { peso: 10 }), o2('Bancada', '10% más de empuje', { empuje: 0.1 })], ['Espinazo', o2('Ballena', 'Aguanta 16 más de peso', { peso: 16 }), o2('Bodega', '30% más de combustible', { litros: 0.3 })]],
};
export const perks = () => Object.entries(S.evo || {}).flatMap(([k, L]) => L.map((i, t) => EVO[k]?.[t]?.[1 + i]).filter(Boolean));
/** Evolución ganada y sin elegir: {k, t, nombre, op} o null. */
export const evoPendiente = k => { const t = (S.evo[k] || []).length, e = EVO[k][t]; return e && nivel(k) >= (t + 1) * 3 ? { k, t, nombre: e[0], op: [e[1], e[2]] } : null; };
export function eligeEvo(k, i) { if (!evoPendiente(k)) return false; (S.evo[k] = S.evo[k] || []).push(i ? 1 : 0); return true; }

// ── Potencia: un solo número para saber a qué te puedes atrever.
const PUNTOS = { helice: 10, turbina: 35, cohete: 60, lona: 10, planeador: 24, delta: 28, bidon: 6, gemelos: 14, criogenico: 26, abierta: 4, presurizada: 14, escudo: 24, catapulta: 6, acelerador: 16, nada: 0, brujula: 8, iman: 10, propulsores: 16 };
/** Cuenta lo mejor que tienes, no lo montado: cambiar de alas no quita potencia. */
export const potencia = () => Math.round(RANURAS.reduce((s, r) => s + Math.max(0, ...S.piezas.filter(id => PIEZAS[id]?.ranura === r.id).map(id => PUNTOS[id] || 0)), 0) + Object.values(S.nivel).reduce((s, L) => s + L.reduce((a, q) => a + 5 * q, 0), 0) + perks().length * 8 + S.refuerzos * 5 + S.puestas.reduce((s, id) => s + (S.reliquias.find(x => x.id === id)?.valor || 0) / 2, 0));
export const HITOS = [
  { p: 50, n: 'Bolsa de remaches', t: '8 de cada material', mats: 8 }, { p: 70, n: 'Cliente de la casa', t: 'El Bazar te rebaja los precios' }, { p: 95, n: 'Gancho largo', t: 'Recoges y enganchas desde un 30% más lejos', m: { iman: 0.3 } }, { p: 120, n: 'Liga de carreras', t: 'La Condesa apuesta el doble en las carreras' }, { p: 150, n: 'Cuarta vitrina', t: 'Cabe una reliquia más a bordo', ranura: 1 },
  { p: 185, n: 'Manos finas', t: 'El montaje rápido sale al 100%' }, { p: 220, n: 'Turbo doble', t: 'El turbo dura un 35% más', m: { dturbo: 0.35 } }, { p: 260, n: 'Ojo de chatarrero', t: '30% de sacar material extra', m: { suerte: 0.3 } }, { p: 310, n: 'Quinta vitrina', t: 'Cabe otra reliquia a bordo', ranura: 1 }, { p: 370, n: 'Leyenda del archipiélago', t: '10% más de empuje', m: { empuje: 0.1 } },
];
export const hitoN = i => HITOS[i] || { p: 370 + (i - HITOS.length + 1) * 60, n: 'Botín de leyenda', t: '14 de cada material', mats: 14 };
/** Cobra los hitos de potencia alcanzados y los devuelve. */
export function revisaHitos() { const L = [], p = potencia(); while (p >= hitoN(S.hito).p && L.length < 12) { const h = hitoN(S.hito++); if (h.mats) S.mats = S.mats.map(x => x + h.mats); L.push(h); } return L; }
export const ranurasReliquia = () => 3 + HITOS.filter((h, i) => h.ranura && S.hito > i).length;
export const calidadRapida = () => S.hito > 5 ? 1 : 0.85;
/** Fundir: tres de uno por uno de otro. */
export function funde(de, a) { if (S.mats[de] < 3 || de === a) return false; S.mats[de] -= 3; S.mats[a]++; return true; }

// ── Reliquias
export function ganaReliquia(sem, nv) { const r = reliquia(sem, nv); if (S.reliquias.some(x => x.id === r.id)) return null; S.reliquias.push(r); if (S.puestas.length < ranurasReliquia()) S.puestas.push(r.id); return r; }
export function alternaReliquia(id) { const i = S.puestas.indexOf(id); if (i >= 0) { S.puestas.splice(i, 1); return true; } if (S.puestas.length >= ranurasReliquia()) return false; S.puestas.push(id); return true; }
export const describe = r => `+${r.valor}% ${EFECTOS[r.efecto][0]}`;

// ── Asombro (experiencia) y rango
export const umbral = n => Math.round(120 * n * n + 180 * n);
export const rango = (xp = S.xp) => { let n = 0; while (xp >= umbral(n + 1)) n++; return n; };
export const nombreRango = n => n < RANGOS.length ? RANGOS[n] : `${RANGOS[RANGOS.length - 1]} ${n - RANGOS.length + 2}`;

// ── Encargos: tres a la vez, generados según el mundo y tu nivel.
const QUIEN = ['Vega', 'Bruno', 'Olmo', 'Doña Remedios', 'El Club de Cometas', 'Una niña con prismáticos', 'El Servicio Postal', 'Alguien que no firma'];
const PAQUETE = ['una tarta de tres pisos', 'un acordeón', 'dos pollitos dormidos', 'un reloj que no debe pararse', 'una carta de amor', 'un jarrón ya pegado una vez', 'una maqueta de faro', 'sopa', 'un gato que no quería venir'];
export function generaEncargo(ctx, n = S.nEncargo++) {
  const r = azar((S.universo * 31 + n * 7919) >>> 0), L = rango(), el = a => a[Math.floor(r() * a.length)], k = 1 + L * 0.18 + S.dist * 0.15, mat = Math.floor(r() * 3);
  const tipos = ['recoge', 'altura', 'rasante', 'racha', 'toneles']; if (ctx.lugares.length > 1) tipos.push('entrega', 'entrega', 'foto'); if (ctx.aros) tipos.push('aros', 'aros'); if (ctx.ballenas) tipos.push('ballena'); if (S.stats.posados > 2) tipos.push('pluma');
  const t = el(tipos), e = { id: 'e' + n, tipo: t, quien: el(QUIEN), hecho: 0, paga: [0, 0, 0], xp: Math.round((60 + r() * 50) * k) }; e.paga[mat] = Math.round((4 + r() * 4) * k); e.paga[(mat + 1) % 3] = Math.round(r() * 3 * k);
  const cien = (v, q) => Math.round(v / q) * q;
  if (t === 'recoge') { e.meta = 6 + Math.floor(r() * 5 + Math.min(L, 10) * 0.6); e.txt = `Recoge ${e.meta} materiales en un solo vuelo`; }
  if (t === 'altura') { e.meta = cien((ctx.max || 900) * (0.75 + r() * 0.3), 50); e.txt = `Sube hasta ${ctx.km(e.meta)} km`; }
  if (t === 'rasante') { e.meta = 15 + Math.floor(r() * 20); e.txt = `Vuela rasante ${e.meta} segundos en un vuelo`; }
  if (t === 'racha') { e.meta = 4 + Math.floor(r() * 4) + Math.floor(Math.min(L, 10) / 3); e.txt = `Consigue una racha de ×${e.meta}`; }
  if (t === 'toneles') { e.meta = 5 + Math.floor(r() * 7); e.txt = `Haz ${e.meta} toneles en un vuelo`; }
  if (t === 'pluma') { e.meta = 1; e.txt = 'Posa la nave como una pluma: tres estrellas en cualquier pista'; }
  if (t === 'aros') { e.meta = 6 + Math.floor(r() * 7); e.txt = `Cruza ${e.meta} aros seguidos sin dejar pasar 12 segundos`; }
  if (t === 'ballena') { e.meta = 20 + Math.floor(r() * 20); e.txt = `Viaja ${e.meta} segundos con una ballena (cerca o con el gancho)`; }
  if (t === 'foto') { const l = el(ctx.lugares); e.lugar = l.id; e.meta = 1; e.txt = `Fotografía de cerca: ${l.nombre}`; }
  if (t === 'entrega') { const l = el(ctx.lugares); e.lugar = l.id; e.meta = 1; e.carga = el(PAQUETE); e.fragil = true; e.txt = `Lleva ${e.carga} a ${l.nombre} sin golpes fuertes`; }
  e.mundo = S.mundo; return e;
}
export function renuevaEncargos(ctx) { S.encargos = (S.encargos || []).filter(e => e.mundo === S.mundo && (!e.lugar || ctx.lugares.some(l => l.id === e.lugar))); while (S.encargos.length < 3) S.encargos.push(generaEncargo(ctx)); return S.encargos; }
/** Cambia un encargo que no te apetece. */
export function cambiaEncargo(id, ctx) { const i = S.encargos.findIndex(e => e.id === id); if (i >= 0) S.encargos[i] = generaEncargo(ctx); }

export const vistos = (m = S.mundo) => S.visto[m] || (S.visto[m] = {});
export const cartografia = (m, total) => total ? Math.round(Object.keys(S.visto[m] || {}).length / total * 100) : 0;
export const ranuraDe = id => RANURAS.find(r => r.id === PIEZAS[id].ranura);
