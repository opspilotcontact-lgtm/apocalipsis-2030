// Generador de mundos: cada partida tiene su universo y cada planeta nace de un número.
import { Color } from '../vendor/three.module.min.js';
import { azar, acota, mezcla, fbm } from './ruido.js';
import { alturaRelieve } from './mundo.js';

const TAU = Math.PI * 2, k0 = new Color();
const hsl = (h, s, l) => '#' + k0.setHSL(((h % 1) + 1) % 1, acota(s, 0, 1), acota(l, 0, 1)).getHexString();
const elige = (r, a) => a[Math.floor(r() * a.length)];
const hash = (a, b, c = 0) => { let n = Math.imul(a ^ 0x9e3779b9, 374761393) + Math.imul(b + 77, 668265263) + Math.imul(c + 13, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; };

/** Familias de mundos. Se combinan con paletas, gravedad, flora, fauna, cielo y rarezas propias. */
export const FAMILIAS = {
  dunas:    { nombre: 'Mundo de dunas', desde: 1, relieve: 'dunas', h: [0.02, 0.10], sat: 0.62, aire: [0.35, 0.8], g: [6, 11], flora: ['columnas', 'ojos', 'tentaculos', 'arcos'], nubes: 0.35 },
  lagos:    { nombre: 'Mundo de islas y mares', desde: 1, relieve: 'lagos', h: [0.42, 0.62], sat: 0.5, aire: [0.8, 1.3], g: [8, 13], mares: [0, 2, 3], baja: [40, 170], flora: ['coral', 'burbujas', 'abanicos', 'copas'], nubes: 1 },
  cañones:  { nombre: 'Mundo de cañones', desde: 1, relieve: 'mesas', h: [0.95, 1.08], sat: 0.55, aire: [0.45, 1], g: [8, 14], mares: [null, 0, 1], baja: [18, 60], flora: ['columnas', 'abanicos', 'arcos', 'globos'], nubes: 0.6 },
  selva:    { nombre: 'Selva gigante', desde: 2, relieve: 'lagos', h: [0.22, 0.40], sat: 0.55, aire: [1, 1.5], g: [7, 12], mares: [0, 2], baja: [0, 30], flora: ['hongos', 'espirales', 'globos', 'ojos', 'tentaculos', 'copas'], e: 1.9, nubes: 1.2 },
  luna:     { nombre: 'Luna sin aire', desde: 1, relieve: 'crateres', h: [0.55, 0.72], sat: 0.12, aire: [0.004, 0.02], g: [2.4, 5], flora: ['cristal', 'ojos', 'burbujas'], raras: 1, nubes: 0, vacio: true },
  cristal:  { nombre: 'Mundo de cristal', desde: 2, relieve: 'agujas', h: [0.72, 0.92], sat: 0.45, aire: [0.3, 0.7], g: [5, 9], flora: ['cristal', 'abanicos', 'arcos'], primera: 'cristal', e: 1.5, nubes: 0.5, cristales: true },
  gaseoso:  { nombre: 'Gigante de nubes', desde: 2, relieve: null, h: [0.03, 0.14], sat: 0.5, aire: [1, 1.6], g: [9, 15], flora: [], nubes: 1.8 },
  ceniza:   { nombre: 'Mundo de ceniza', desde: 3, relieve: 'agujas', h: [0.97, 1.04], sat: 0.3, aire: [0.5, 1.1], g: [10, 17], mares: [1, 1, null], baja: [34, 60], flora: ['coral', 'tentaculos', 'ojos', 'copas'], nubes: 0.9, meteoros: 0.35 },
};
const SIL = ['ka', 'lu', 'mi', 'ro', 'ne', 'sa', 'vel', 'or', 'ta', 'ri', 'zu', 'bel', 'an', 'dor', 'is', 'mar', 'te', 'no', 'li', 'ur', 'pa', 'sol', 'en', 'qui', 'fa', 'lor'];
const nombre = r => { let s = ''; for (let i = 0, n = 2 + Math.floor(r() * 2); i < n; i++) s += elige(r, SIL); s = s[0].toUpperCase() + s.slice(1); return r() < 0.35 ? `${s} ${elige(r, ['Menor', 'Mayor', 'II', 'IV', 'VII', 'del Alba', 'la Honda', 'la Quieta', 'de Plata'])}` : s; };

const LUGAR = {
  torre: [['Aguja', 'Torre', 'Faro', 'Centinela'], ['Alguien la levantó mirando siempre al mismo punto del cielo.', 'Arriba hay una habitación con una sola silla.', 'Vibra un poco cuando pasas cerca, como un gato.']],
  portal: [['Puerta', 'Umbral', 'Arco'], ['Cruzarlo no lleva a ningún sitio. O eso parece.', 'El aire de dentro huele a otra estación del año.', 'Las marcas del borde son pasos, no letras.']],
  cristales: [['Jardín', 'Corona', 'Nido'], ['Crecen medio dedo cada vez que alguien los mira.', 'Suenan cuando sopla viento, y cuando no, también.', 'Dentro de cada uno hay una burbuja de aire muy viejo.']],
  aldea: [['Aldea', 'Mercado', 'Puerto'], ['Dejaron la cena servida y los globos atados.', 'Hay cometas colgadas a secar en todas las ventanas.', 'En la plaza, un tablero con una partida a medias.']],
  pecio: [['Pecio', 'Cohete', 'Casco'], ['Su cuaderno de a bordo acaba en mitad de una frase.', 'Todavía le funciona la luz del baño.', 'Llevaba semillas. Algunas prendieron.']],
  observatorio: [['Observatorio', 'Cúpula', 'Ojo'], ['El telescopio sigue una estrella que ya no está.', 'Hay notas en la pared: «otra vez, a la misma hora».', 'Gira sola cada noche, buscando.']],
  circulo: [['Círculo', 'Corro', 'Consejo'], ['Las piedras están calientes por el lado de dentro.', 'Hay una de menos. Siempre hay una de menos.', 'Si aterrizas en el centro, dejan de zumbar.']],
  flotante: [['Islote', 'Terraza', 'Peldaño'], ['Se soltó del suelo y nadie ha ido a reclamarlo.', 'Tiene su propia nube, pequeña y fiel.', 'Alguien plantó columnas para que no se aburriera.']],
};
const APELLIDO = ['de los Vientos', 'Roto', 'de Sal', 'Dormido', 'de la Sed', 'Cantor', 'de Nadie', 'del Revés', 'Hueco', 'de las Mareas', 'Ciego', 'del Regreso', 'de Cobre', 'Sin Nombre', 'del Último Turno', 'de la Espera', 'de Humo', 'Lento'];
const CARTA = [
  ['He dormido al lado de la nave.', 'Hoy no he visto a nadie, y aun así he saludado.', 'Aquí el día dura lo que una siesta.', 'He contado las lunas dos veces y no me sale el mismo número.', 'Se me ha acabado el café. Lo apunto como catástrofe.', 'He silbado y algo ha contestado afinando.', 'El suelo está tibio, como un animal tranquilo.'],
  ['La gravedad de {p} te cambia la forma de pensar.', 'En {p} las sombras llegan un poco tarde.', 'Le he puesto nombre a {p}, pero ya tenía otro y era mejor.', '{p} se parece a casa si cierras un ojo.', 'Nadie me creería {p}. Por eso te lo escribo.'],
  ['Sigo el pulso. Tres cortas y una larga.', 'Dejo combustible para quien venga detrás.', 'Mañana, más lejos.', 'Si lees esto, vas bien.', 'No tengas prisa. El cielo no se acaba, lo he comprobado.', 'He dejado la baliza limpia. Enciéndela tú.'],
];
/** Reliquias: cada una da una pequeña ventaja. Se pueden llevar tres a bordo. */
export const EFECTOS = {
  sustento: ['sustentación', 'alas'], empuje: ['empuje', 'motor'], litros: ['combustible', 'depósito'], casco: ['resistencia', 'casco'],
  turbo: ['recarga de turbo', 'impulso'], giro: ['agilidad', 'timón'], iman: ['alcance del gancho', 'gancho'], suerte: ['materiales', 'suerte'],
};
const OBJ = ['Brújula', 'Campanilla', 'Reloj', 'Caracola', 'Llave', 'Lámpara', 'Dedal', 'Semilla', 'Peonza', 'Lente', 'Diapasón', 'Moneda', 'Farolillo', 'Veleta', 'Tintero', 'Cometa'];
const DE = ['de cobre', 'de vidrio azul', 'que tararea', 'con arena dentro', 'de hueso de ballena', 'que siempre está tibia', 'sin sombra', 'de un solo uso', 'que apunta hacia atrás', 'con tu inicial', 'de madera de faro', 'que gotea luz', 'de meteorito', 'que no pesa', 'de la séptima hora', 'mordida'];
export function reliquia(sem, nivel) {
  const r = azar(sem), ef = elige(r, Object.keys(EFECTOS)), raro = r(), q = raro > 0.94 ? 3 : raro > 0.78 ? 2 : raro > 0.45 ? 1 : 0;
  return { id: 'r' + sem.toString(36), nombre: `${elige(r, OBJ)} ${elige(r, DE)}`, efecto: ef, valor: Math.round((6 + r() * 5 + Math.sqrt(nivel) * 3) * (1 + q * 0.55)), rareza: q };
}
export const RAREZA = ['Común', 'Curiosa', 'Rara', 'Legendaria'];

export const SUCESOS = {
  calma: 'Día tranquilo. El cielo es tuyo.',
  lluvia: 'Lluvia de meteoros: peligro y mucha luz fósil.',
  migracion: 'Las ballenas están migrando. Vuela sobre su estela.',
  aurora: 'Aurora de mediodía: el turbo se recarga solo.',
  caida: 'Ha caído algo del espacio. Busca la columna de luz violeta.',
  rescate: 'Alguien pide ayuda por radio. Sigue la bengala.',
  vendaval: 'Vendaval alto: las térmicas empujan el doble.',
};

/** Cielos: qué se ve al levantar la vista. luz = claridad general; est = estrellas a ras de suelo. */
export const CIELOS = {
  clasico:  { nombre: 'Un sol dorado', luz: 1, est: 0 },
  saturno:  { nombre: 'Anillos de horizonte a horizonte', luz: 0.95, est: 0.05 },
  lunas:    { nombre: 'Muchas lunas', luz: 0.92, est: 0.05 },
  gigante:  { nombre: 'Sol gigante y rojo', luz: 0.86, est: 0.05 },
  doble:    { nombre: 'Dos soles', luz: 1, est: 0 },
  azul:     { nombre: 'Estrella azul', luz: 1, est: 0.12 },
  galaxia:  { nombre: 'Galaxia cercana', luz: 0.34, est: 1 },
  negro:    { nombre: 'Agujero negro', luz: 0.52, est: 0.7 },
  eclipse:  { nombre: 'Eclipse perpetuo', luz: 0.46, est: 0.6 },
  oscuro:   { nombre: 'Sin sol ni estrellas', luz: 0.15, est: 0 },
};
/** Mapa estelar: en cada distancia hay tres destinos. */
export const destinos = (universo, d) => [0, 1, 2].map(i => resumen(universo, d, i));
export function resumen(universo, d, i) {
  const sem = hash(universo, d, i), r = azar(sem), pos = Object.keys(FAMILIAS).filter(k => FAMILIAS[k].desde <= d), prev = i ? resumen(universo, d, i - 1).familia : null; // vecinos distintos
  let familia = elige(r, pos); if (familia === prev) familia = pos[(pos.indexOf(familia) + 1 + Math.floor(r() * (pos.length - 1))) % pos.length];
  const F = FAMILIAS[familia], rareza = elige(r, [null, 'espejo', 'gigante', 'ligero', 'enjambre', null]), CC = Object.keys(CIELOS), bar = azar(hash(universo, Math.floor((d - 1) / 3), 777)); // en cada grupo de 9 destinos casi ningún cielo se repite
  for (let k = CC.length - 1; k > 0; k--) { const j = Math.floor(bar() * (k + 1)); [CC[k], CC[j]] = [CC[j], CC[k]]; } const cielo = CC[((d - 1) % 3) * 3 + i];
  let g = mezcla(...F.g, r()), aire = mezcla(...F.aire, r()); if (rareza === 'ligero') g *= 0.55; if (rareza === 'gigante') g *= 1.25;
  return { id: `${d}-${i}`, d, i, sem, familia, tipo: F.nombre, nombre: nombre(r), rareza, cielo, cieloTxt: CIELOS[cielo].nombre, g, aire, tono: mezcla(...F.h, r()) };
}
export const RAREZAS = { espejo: 'Cielo del color del suelo', gigante: 'Todo es enorme', ligero: 'Gravedad mínima', enjambre: 'Lleno de vida' };

const MARAVILLA = { arbol: ['El Árbol', 'Tarda un día entero en darse sombra a sí mismo.'], lunacaida: ['La Luna Caída', 'Bajó a ver el planeta de cerca. Se quedó.'], esqueleto: ['El Gran Durmiente', 'Nadie sabe si nadaba o volaba. Se puede pasar entre las costillas.'], esfera: ['El Mar Suelto', 'Cuando la gravedad se distrae, el mar sale de paseo.'], monolitos: ['El Archivo', 'Ochenta losas. Una por cada pregunta que nadie ha hecho.'], geiseres: ['La Respiración', 'El planeta suspira cada nueve segundos. Aprovecha.'], planetario: ['El Relojero', 'Da la hora de un sistema que no existe todavía.'] };
/** Lo que se ve al levantar la vista en cada tipo de cielo. */
function astros(t, r, h, compl) {
  const o = { sol: { clasico: 0, saturno: 0, lunas: 0, gigante: 1, doble: 2, azul: 3, negro: 4, eclipse: 5, galaxia: 6, oscuro: 6 }[t], solC: t === 'gigante' ? '#e8492a' : t === 'azul' ? '#9cc4ff' : t === 'negro' ? elige(r, ['#ff9a4a', '#8fb4ff', '#ff6a8a']) : t === 'doble' ? elige(r, ['#ff8a5a', '#7fb8ff', '#ffd27a']) : '#ffd9a0', solG: { oscuro: 0, galaxia: 0, negro: 0.5, eclipse: 0.45, gigante: 1.2 }[t] ?? 1, dens: t === 'galaxia' ? 1.9 : t === 'negro' || t === 'eclipse' ? 1.2 : 0.8 + r() * 0.5, lunas: [] };
  const n = t === 'lunas' ? 3 + Math.floor(r() * 3) : t === 'oscuro' ? 0 : r() < 0.4 ? 1 : 0; for (let k = 0; k < n; k++) { const a = 0.7 + k * 1.15 + r() * 0.5, e = 0.22 + r() * 0.6; o.lunas.push({ d: [Math.sin(a + 2.2) * Math.cos(e), Math.sin(e), -Math.cos(a + 2.2) * Math.cos(e)], r: 0.035 + r() * r() * 0.16, c: hsl(compl + r(), 0.35 + r() * 0.3, 0.72), t: Math.floor(r() * 3) }); }
  if (t === 'saturno') o.aro = { n: [-0.5 - r() * 0.3, 0.2 + r() * 0.14, 0.6 + r() * 0.3], a: hsl(h + 0.04, 0.45, 0.80), b: hsl(compl, 0.35, 0.62) };
  if (t === 'galaxia') o.galaxia = { d: [0.25 - r() * 0.5, 0.42 + r() * 0.2, -0.8], r: 0.62 + r() * 0.25, a: elige(r, ['#ffe2ad', '#ffd0c0', '#fff3d0']), b: elige(r, ['#6f8dff', '#b07cff', '#5fd0e8']) };
  return o;
}

/** Definición completa de un planeta para `crearMundo`. `visita` cambia sucesos y materiales. */
export function planeta(universo, id, visita = 0) {
  const [d, i] = id.split('-').map(Number), R = resumen(universo, d, i), F = FAMILIAS[R.familia], r = azar(R.sem ^ 0x5bd1e995), rv = azar(hash(R.sem, visita, 5));
  const h = R.tono, s = F.sat, Q = CIELOS[R.cielo], noche = Q.luz < 0.6, oscuro = R.cielo === 'oscuro', gig = R.cielo === 'gigante', azul = R.cielo === 'azul', compl = h + (r() < 0.5 ? 0.5 : 0.36 + r() * 0.3), cieloH = gig ? 0.98 : R.familia === 'luna' ? 0.64 : R.rareza === 'espejo' ? h : compl;
  const acento = hsl(compl + 0.08, 0.9, 0.62), calido = hsl(h + 0.04, 0.85, 0.78), N = Q.luz, ve = F.vacio ? 0 : 1;
  const suelo = R.familia === 'selva' ? [hsl(h, 0.45, 0.40), hsl(h + 0.07, 0.5, 0.5), hsl(h - 0.16, 0.3, 0.52), hsl(h - 0.2, 0.3, 0.4), hsl(h + 0.1, 0.35, 0.7), hsl(h + 0.5, 0.45, 0.6)]
    : [hsl(h, s, 0.60), hsl(h + 0.03, s * 0.9, 0.52), hsl(h - 0.03, s * 0.75, 0.62), hsl(h - 0.05, s * 0.7, 0.45), hsl(h + 0.05, s * 0.6, 0.84), R.familia === 'cristal' ? acento : hsl(h + 0.06, s, 0.74)];
  const cuadro = (y, t) => { // t: 0 suelo → 1 espacio
    const o = (v, k) => mezcla(v, k, t) * mezcla(N, 1, oscuro ? 0 : t * 0.5), hb = gig ? 0.04 : azul ? 0.57 : h + 0.05, q = Math.max(t, ve ? 0 : 0.9);
    return { y, banda: mezcla(0.46, 0.08, q), niebla: ve ? mezcla(0.95, 0.2, t) * (0.7 + R.aire * 0.4) : 0.05, estrellas: oscuro ? 0 : acota(Math.max(q * 1.25 - 0.25, Q.est), 0, 1),
      c: [hsl(cieloH, 0.62, o(ve ? 0.40 : 0.06, 0.04)), hsl(cieloH + 0.05, 0.46, o(ve ? 0.64 : 0.12, 0.14)), hsl(hb, 0.75, o(ve ? (gig ? 0.66 : 0.82) : 0.24, 0.62)), hsl(hb - 0.03, 0.95, o(0.74, 0.92)), oscuro ? hsl(cieloH, 0.35, 0.20) : hsl(azul ? 0.58 : gig ? 0.05 : h + 0.08, noche ? 0.35 : 0.75, noche ? 0.60 : gig ? 0.84 : 0.92), hsl(cieloH + 0.06, oscuro ? 0.5 : 0.34, oscuro ? 0.10 : o(0.44, 0.30) + (noche ? 0.06 : 0))] };
  };
  const techo = 2600, paletas = [cuadro(0, 0), cuadro(700, 0.12), cuadro(1500, 0.42), cuadro(2200, 0.78), cuadro(techo, 1)];
  // — Lugares repartidos por el mapa
  const mar = F.mares ? elige(r, F.mares) : null, agua = mar !== null, baja = agua ? mezcla(...F.baja, r()) : 0; // 0 agua, 1 lava, 2 espejo, 3 mar luminoso
  const relieve = F.relieve && { tipo: F.relieve, s: R.sem % 9973, baja, escala: R.rareza === 'gigante' ? 0.62 : 0.85 + r() * 0.4 }, planos = [], lugares = [], base = (x, z) => relieve ? Math.max(alturaRelieve(relieve, x, z), agua ? 9 : 4) : 0;
  const sitio = (min, dMin, dMax, rot) => { for (let t = 0; t < 60; t++) { const a = rot + (r() - 0.5) * 1.2 + t * 0.35, q = mezcla(dMin, dMax, r()), x = Math.cos(a) * q, z = Math.sin(a) * q; if (lugares.every(l => Math.hypot(l.p[0] - x, l.p[2] - z) > min)) return [x, z]; } return [Math.cos(rot) * dMax, Math.sin(rot) * dMax]; };
  const flotaTodo = !relieve;
  { const y = flotaTodo ? 620 : base(0, -40) + 14; if (!flotaTodo) planos.push([0, -40, 96, y - 7]); lugares.push({ id: 'base', capa: 0, tipo: 'campamento', flota: flotaTodo, nombre: `Campamento ${R.nombre.split(' ')[0]}`, lema: 'Tres cúpulas, una rampa y una tetera que alguien dejó limpia.', p: [0, y, 0], rampa: [0, y + 13.2, -60], base: true }); }
  const tipos = Object.keys(LUGAR), n = 7 + Math.floor(r() * 3) + (R.rareza === 'gigante' ? 2 : 0), rutas = [], geis = [], usados = new Set();
  const carta = () => CARTA.map(l => elige(r, l)).join(' ').replace('{p}', R.nombre);
  for (let k = 1; k <= n; k++) {
    const tipo = k <= tipos.length ? tipos[(k * 3 + R.sem) % tipos.length] : elige(r, tipos), rot = k / n * TAU * 1.618 * 2, [x, z] = sitio(520, 560 + k * 90, 1100 + k * 180, rot), g = base(x, z);
    const flota = flotaTodo || tipo === 'flotante' || tipo === 'aldea' || (agua && g < 12) || r() < 0.22; let y;
    if (tipo === 'torre' && !flotaTodo) { y = g + 120 + r() * 170; planos.push([x, z, 40, g]); } else if (flota || tipo === 'torre') y = (flotaTodo ? 300 : g + 150) + r() * 900; else { y = g + 2; planos.push([x, z, 72, y]); }
    let nom; do nom = `${elige(r, LUGAR[tipo][0])} ${elige(r, APELLIDO)}`; while (usados.has(nom)); usados.add(nom);
    const esTorreAire = tipo === 'torre' && flotaTodo, da = k % 3 === 0 ? { reliquia: hash(R.sem, k, 9) } : { mat: [Math.floor(r() * 3), 3 + Math.floor(r() * 4 + d * 0.5)] };
    lugares.push({ id: 'l' + k, s: hash(R.sem, k) % 9000, capa: 0, tipo: esTorreAire ? 'flotante' : tipo, flota, suelo: g - 3, nombre: nom, lema: elige(r, LUGAR[tipo][1]), p: [x, y, z], da, carta: r() < 0.45 ? carta() : null }); rutas.push([k === 1 ? 0 : k - 1, k]);
  }
  { const pos = ['lunacaida', 'esqueleto', 'esfera', 'monolitos', 'geiseres', 'planetario', 'arbol'].filter(k => flotaTodo ? k === 'esfera' || k === 'planetario' : F.vacio ? !['arbol', 'geiseres', 'esfera'].includes(k) : true), mk = pos[R.sem % pos.length], aire = mk === 'esfera' || mk === 'planetario'; let x, z, g = 0; for (let t = 0; t < 12; t++) { [x, z] = sitio(560, 900, 1700, r() * TAU); g = base(x, z); if (!agua || g > 16 || aire) break; }
    const T0 = MARAVILLA[mk], y = aire ? (flotaTodo ? 700 : g + 420) : mk === 'arbol' ? g + 250 : mk === 'lunacaida' ? g + 250 : g + 2; if (!aire) planos.push([x, z, mk === 'arbol' || mk === 'lunacaida' ? 90 : 72, mk === 'arbol' || mk === 'lunacaida' ? g : y]); if (mk === 'geiseres') geis.push([x, z, g]);
    lugares.push({ id: 'mar', s: hash(R.sem, 55) % 9000, capa: 0, tipo: 'maravilla', mar: mk, flota: aire, suelo: g - 3, nombre: `${T0[0]} de ${R.nombre.split(' ')[0]}`, lema: T0[1], p: [x, y, z], da: { reliquia: hash(R.sem, 55, 9) }, carta: carta(), maravilla: true }); rutas.push([n, n + 1]); }
  { const [x, z] = sitio(600, 1500, 2100, r() * TAU), g = base(x, z); lugares.push({ id: 'baliza', s: 7, capa: 0, tipo: 'baliza', nombre: `Baliza de ${R.nombre}`, lema: 'Inés la construyó. Espera a que alguien la encienda.', p: [x, Math.max(g + 420, 900) + r() * 400, z], da: null, baliza: true }); rutas.push([n + 1, n + 2]); }
  // — Aros: cadenas que se recorren a contrarreloj
  const cadenas = []; for (let c = 0; c < 2 + Math.floor(r() * 2); c++) { const a = lugares[1 + Math.floor(r() * n)], b = lugares[1 + Math.floor(r() * n)], L = []; for (let k = 0; k <= 4; k++) { const t = k / 4, x = mezcla(a.p[0], b.p[0], t) + Math.sin(t * Math.PI) * (r() - 0.5) * 900 + (a === b ? Math.cos(t * 5) * 600 : 0), z = mezcla(a.p[2], b.p[2], t) + Math.sin(t * Math.PI) * (r() - 0.5) * 900 + (a === b ? Math.sin(t * 5) * 600 : 0); L.push([x, Math.max(mezcla(a.p[1], b.p[1], t) + 60 + r() * 90, base(x, z) + 90), z]); } cadenas.push(L); }
  const sucesos = ['calma', 'lluvia', 'caida', 'rescate'].concat(F.vacio ? [] : ['vendaval', 'aurora', 'migracion']), suceso = visita === 0 ? elige(rv, ['calma', 'caida', F.vacio ? 'lluvia' : 'migracion']) : elige(rv, sucesos);
  const termicas = []; if (!F.vacio) for (let k = 0; k < 6; k++) { const l = lugares[1 + k % n], a = r() * TAU, x = l.p[0] + Math.cos(a) * 230, z = l.p[2] + Math.sin(a) * 230, y0 = flotaTodo ? 150 : Math.max(0, base(x, z)); termicas.push({ x, z, r: 100 + r() * 50, y0, y1: y0 + 800 + r() * 700, w: (suceso === 'vendaval' ? 42 : 21) + r() * 6 }); }
  for (const [x, z, y0] of geis) termicas.push({ x, z, r: 190, y0, y1: y0 + 1700, w: 46 });
  const vida = R.rareza === 'enjambre' ? 2 : 1, rf = r(), fauna = F.vacio ? {} : { ballenas: (suceso === 'migracion' ? 7 : 1 + Math.floor(rf * 3)) * vida, mantas: r() < 0.5 * vida, pajaros: R.aire > 0.4 && r() < 0.6 * vida, medusas: r() < 0.5 * vida ? [acento, hsl(h + 0.5, 0.8, 0.6), calido] : null };
  Object.assign(fauna, { lomo: hsl(compl, 0.45, 0.34), panza: hsl(h + 0.05, 0.6, 0.88), mota: acento, colores: [hsl(h, 0.75, 0.6), hsl(h + 0.33, 0.6, 0.55), hsl(h + 0.6, 0.65, 0.6)] });
  const disp = F.flora.slice(); for (let k = disp.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [disp[k], disp[j]] = [disp[j], disp[k]]; } const flora = disp.length && !(F.raras && r() < 0.4) ? [...new Set([F.primera || disp[0], ...disp])].slice(0, 2 + Math.floor(r() * 2)) : null, olas = []; if (F.vacio || R.familia === 'cristal') for (let k = 0; k < 3; k++) olas.push({ x: (r() - 0.5) * 2400, y: 900 + r() * 900, z: (r() - 0.5) * 2400, rx: 600 + r() * 250, rz: 240 + r() * 90, g: r() * 3 });
  const extra = []; { const a = rv() * TAU, q = 700 + rv() * 1500, x = Math.cos(a) * q, z = Math.sin(a) * q, y = Math.max(flotaTodo ? 400 : base(x, z) + 40, 60) + rv() * 200; if (suceso === 'caida') extra.push({ id: 'caido', p: [x, y, z], da: { reliquia: hash(R.sem, visita, 31) }, nombre: 'Lo que cayó del cielo' }); if (suceso === 'rescate') extra.push({ id: 'rescate', p: [x, y + 60, z], da: { rescate: 1, mat: [Math.floor(rv() * 3), 8 + d] }, nombre: 'Piloto a la deriva' }); }
  return { ...R, semilla: R.sem % 100000, visita, suceso, lugares, rutas, planos, relieve, agua, mar, suelo, paletas, acento, cadenas, termicas, fauna, olas, extra,
    flora: flora && { tipos: flora, brilla: noche, e: (F.e || 1) * (R.rareza === 'gigante' ? 1.8 : 1), c: [hsl(compl - 0.06, 0.6, 0.55), hsl(compl + 0.1, 0.7, 0.66), hsl(h + 0.05, 0.28, 0.72)] },
    cristales: F.cristales || r() < 0.2 ? [hsl(compl, 0.6, 0.8), hsl(compl + 0.12, 0.7, 0.72), hsl(h + 0.1, 0.7, 0.86)] : null, meteoros: suceso === 'lluvia' ? 0.9 : F.meteoros || 0,
    nubes: F.nubes, nubesY: flotaTodo ? -260 : agua ? 0 : 260, cubierta: flotaTodo ? 60 : 0, cubreNubes: 0.86,
    cinturon: R.cielo === 'saturno' || (R.cielo === 'negro') ? { y: 1750, r: 1500, ancho: 330, c: hsl(h + 0.05, 0.22, 0.55) } : null, oscuro, claridad: Q.luz,
    astro: { radio: F.vacio ? [16000, 9000] : [38000, 15000], cos: Math.cos(0.10 + r() * r() * 0.20), tinte: hsl(compl + r() * 0.3, 0.55, 0.78), siempre: R.cielo !== 'oscuro', anillo: R.cielo !== 'saturno' && r() < 0.3 ? 1 : 0, mar: agua ? [0, 1, 2, 1][mar] : 0,
      agua: mar === 1 ? '#3a1520' : mar === 3 ? hsl(compl, 0.7, 0.14) : hsl(compl, 0.6, noche ? 0.14 : 0.28), bajo: mar === 1 ? '#ff7a2e' : mar === 3 ? hsl(compl + 0.08, 0.85, 0.55) : hsl(compl + 0.06, 0.55, noche ? 0.3 : 0.55), aurora: suceso === 'aurora' || (noche && R.cielo !== 'negro' && !oscuro && r() < 0.5) ? 1 : 0, cielo: astros(R.cielo, r, h, compl) },
    fisica: { g: R.g, aire: R.aire, tierra: false, techo, vorb: 220, alto: 0.9 + r() * 0.8, respirable: 0, gasto: 0.4 } };
}
