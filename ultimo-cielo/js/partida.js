// Estado de la partida y progresión. Sin DOM, para poder probarlo.
import { INICIO, LIMITES, PIEZAS, RANURAS, pesoDe } from './piezas.js';
import { azar } from './ruido.js';
import { RANGOS } from './historia.js';
import { reliquia, EFECTOS } from './planetas.js';

const CLAVE = 'ultimo-cielo-1';
export const nueva = (universo = 1 + Math.floor(Math.random() * 9e5)) => ({
  v: 1, universo, mundo: 'tierra', base: 'taller', vuelos: 0, piezas: Object.values(INICIO), refuerzos: 0, pinturas: ['bermellon'], pintura: 'bermellon', mezclas: [], build: { ...INICIO },
  visto: {}, bases: { tierra: ['taller'] }, visitas: {}, mats: [0, 0, 0], nivel: {}, reliquias: [], puestas: [], fotos: {}, encargos: null, xp: 0, cartas: [], radios: [], balizas: [], dist: 0, luna: false, fin: false, nEncargo: 0,
  stats: { max: 0, dist: 0, tiempo: 0, ballenas: 0, rachas: 0, rescates: 0 }, opc: {},
});
export let S = nueva();
export const pon = s => { S = s; };
export function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(S)); return true; } catch { return false; } }
/** Une lo guardado con los valores por defecto, para que versiones futuras no rompan partidas. */
export const repara = o => { const n = nueva(o.universo || 1), s = { ...n, ...o, stats: { ...n.stats, ...(o.stats || {}) }, build: { ...INICIO, ...(o.build || {}) } }; for (const r in s.build) if (!PIEZAS[s.build[r]] || PIEZAS[s.build[r]].ranura !== r) s.build[r] = INICIO[r]; return s; };
export function carga() { try { const t = localStorage.getItem(CLAVE); if (!t) return false; const o = JSON.parse(t); if (o.v !== 1) return false; S = repara(o); return true; } catch { return false; } }

// ── Mejoras: sin tope, cada nivel aporta un poco menos y cuesta un poco más.
export const MEJORAS = {
  motor: { nombre: 'Motor', efecto: 'empuje', da: 'Empuje', mats: [2, 0, 1], paso: 0.07 },
  alas: { nombre: 'Alas', efecto: 'sustento', da: 'Sustentación', mats: [2, 1, 0], paso: 0.07 },
  deposito: { nombre: 'Depósito', efecto: 'litros', da: 'Combustible', mats: [1, 2, 0], paso: 0.10 },
  casco: { nombre: 'Casco', efecto: 'casco', da: 'Resistencia', mats: [3, 0, 0], paso: 0.12 },
  turbo: { nombre: 'Turbo', efecto: 'turbo', da: 'Recarga', mats: [0, 1, 2], paso: 0.10 },
  timon: { nombre: 'Timón', efecto: 'giro', da: 'Agilidad', mats: [1, 1, 1], paso: 0.05 },
  rampa: { nombre: 'Rampa', efecto: 'lanzadera', da: 'Impulso de salida', mats: [2, 0, 1], paso: 0.09 },
  chasis: { nombre: 'Chasis', efecto: 'chasis', da: 'Peso admitido', mats: [2, 2, 1], paso: 0 },
};
export const nivel = k => (S.nivel[k] || []).length;
/** Cada nivel guarda la calidad de la soldadura (0.6 a 1.4). */
export const valorMejora = (k, lista = S.nivel[k] || []) => lista.reduce((s, q, i) => s + MEJORAS[k].paso * q / Math.pow(1 + i, 0.35), 0);
export const costeMejora = k => MEJORAS[k].mats.map(m => m ? Math.round(m * (2 + nivel(k) * 1.5 + nivel(k) ** 1.6 * 0.5)) : 0);
export const puedePagar = c => c.every((n, i) => S.mats[i] >= n);
export function mejora(k, calidad) { const c = costeMejora(k); if (!puedePagar(c)) return false; c.forEach((n, i) => S.mats[i] -= n); (S.nivel[k] = S.nivel[k] || []).push(Math.round(calidad * 100) / 100); return true; }
export const limitePeso = () => LIMITES[Math.min(S.refuerzos, LIMITES.length - 1)] + nivel('chasis') * 3;
export function mods() {
  const m = {}; for (const k in MEJORAS) m[MEJORAS[k].efecto] = 1 + valorMejora(k);
  for (const id of S.puestas) { const r = S.reliquias.find(x => x.id === id); if (r) m[r.efecto] = (m[r.efecto] || 1) + r.valor / 100; } return m;
}
export const cabe = (build = S.build) => pesoDe(build) <= limitePeso();

// ── Reliquias
export function ganaReliquia(sem, nv) { const r = reliquia(sem, nv); if (S.reliquias.some(x => x.id === r.id)) return null; S.reliquias.push(r); if (S.puestas.length < 3) S.puestas.push(r.id); return r; }
export function alternaReliquia(id) { const i = S.puestas.indexOf(id); if (i >= 0) { S.puestas.splice(i, 1); return true; } if (S.puestas.length >= 3) return false; S.puestas.push(id); return true; }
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
  const tipos = ['recoge', 'altura', 'rasante', 'racha', 'toneles']; if (ctx.lugares.length > 1) tipos.push('entrega', 'entrega', 'foto'); if (ctx.aros) tipos.push('aros', 'aros'); if (ctx.ballenas) tipos.push('ballena');
  const t = el(tipos), e = { id: 'e' + n, tipo: t, quien: el(QUIEN), hecho: 0, paga: [0, 0, 0], xp: Math.round((60 + r() * 50) * k) }; e.paga[mat] = Math.round((4 + r() * 4) * k); e.paga[(mat + 1) % 3] = Math.round(r() * 3 * k);
  const cien = (v, q) => Math.round(v / q) * q;
  if (t === 'recoge') { e.meta = 6 + Math.floor(r() * 5 + Math.min(L, 10) * 0.6); e.txt = `Recoge ${e.meta} materiales en un solo vuelo`; }
  if (t === 'altura') { e.meta = cien((ctx.max || 900) * (0.75 + r() * 0.3), 50); e.txt = `Sube hasta ${ctx.km(e.meta)} km`; }
  if (t === 'rasante') { e.meta = 15 + Math.floor(r() * 20); e.txt = `Vuela rasante ${e.meta} segundos en un vuelo`; }
  if (t === 'racha') { e.meta = 4 + Math.floor(r() * 4) + Math.floor(Math.min(L, 10) / 3); e.txt = `Consigue una racha de ×${e.meta}`; }
  if (t === 'toneles') { e.meta = 5 + Math.floor(r() * 7); e.txt = `Haz ${e.meta} toneles en un vuelo`; }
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
