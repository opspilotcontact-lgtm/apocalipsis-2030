// Catálogo de piezas. Ninguna se compra: todas están en algún sitio del cielo.
export const RANURAS = [
  { id: 'motor', nombre: 'Motor' }, { id: 'alas', nombre: 'Alas' }, { id: 'deposito', nombre: 'Depósito' },
  { id: 'cabina', nombre: 'Cabina' }, { id: 'lanzadera', nombre: 'Lanzamiento' }, { id: 'util', nombre: 'Herramienta' },
];
export const PIEZAS = {
  helice:   { ranura: 'motor', nombre: 'Hélice Abejorro', peso: 14, empuje: 215, aire: 1, gasto: 0.32, vmax: 135, texto: 'Fiable y sobria. Necesita aire que morder: por encima de las nubes se ahoga.' },
  turbina:  { ranura: 'motor', nombre: 'Turbina Vencejo', peso: 22, empuje: 560, aire: 0.6, gasto: 0.75, vmax: 300, texto: 'Aspira aire fino y lo convierte en velocidad. Abre la estratosfera.' },
  cohete:   { ranura: 'motor', nombre: 'Cohete Farol', peso: 30, empuje: 1480, aire: 0, gasto: 8, vmax: 0, texto: 'Lleva su propio oxígeno: empuja igual donde no hay nada. Bebe muchísimo.' },

  lona:     { ranura: 'alas', nombre: 'Alas de lona', peso: 10, sup: 1, arrastre: 1, giro: 1, texto: 'Las que cosió tu abuela. Nobles y equilibradas.' },
  planeador:{ ranura: 'alas', nombre: 'Alas de albatros', peso: 16, sup: 1.9, arrastre: 0.82, giro: 0.78, texto: 'Larguísimas. Planean sin motor y exprimen cada térmica, pero giran con calma.' },
  delta:    { ranura: 'alas', nombre: 'Alas delta', peso: 14, sup: 1.05, arrastre: 0.5, giro: 1.25, texto: 'Cortan el aire rápido. A poca velocidad se caen.' },

  bidon:    { ranura: 'deposito', nombre: 'Bidón', peso: 8, litros: 60, texto: 'Sesenta litros y un remache flojo.' },
  gemelos:  { ranura: 'deposito', nombre: 'Tanques gemelos', peso: 16, litros: 125, texto: 'El doble de viaje. También el doble de barriga.' },
  criogenico:{ ranura: 'deposito', nombre: 'Tanque criogénico', peso: 26, litros: 240, texto: 'Hielo por fuera, fuego por dentro. Pensado para cohetes.' },

  abierta:  { ranura: 'cabina', nombre: 'Cabina abierta', peso: 4, aireMax: 1600, escudo: 1, texto: 'El viento en la cara. Por encima de 12 km no se puede respirar.' },
  presurizada:{ ranura: 'cabina', nombre: 'Cabina presurizada', peso: 12, aireMax: 1e9, escudo: 1, texto: 'Aire propio. Permite vivir en la estratosfera.' },
  escudo:   { ranura: 'cabina', nombre: 'Cabina blindada', peso: 20, aireMax: 1e9, escudo: 0.15, texto: 'Presurizada y con escudo cerámico. Aguanta el cinturón de meteoros.' },

  catapulta:{ ranura: 'lanzadera', nombre: 'Catapulta', peso: 0, v0: 62, texto: 'Un muelle, una rampa y fe.' },
  acelerador:{ ranura: 'lanzadera', nombre: 'Acelerador desechable', peso: 12, v0: 66, t: 5, a: 26, texto: 'Cinco segundos de furia. Al agotarse se suelta y cae con paracaídas.' },

  nada:     { ranura: 'util', nombre: 'Hueco libre', peso: 0, texto: 'Menos peso, más cielo.' },
  brujula:  { ranura: 'util', nombre: 'Brújula de señales', peso: 4, radar: true, texto: 'Marca en pantalla lo que aún no has descubierto en tu capa.' },
  iman:     { ranura: 'util', nombre: 'Gancho magnético', peso: 5, iman: 3, texto: 'Recoge globos y cajas desde tres veces más lejos.' },
  propulsores:{ ranura: 'util', nombre: 'Propulsores de giro', peso: 9, rcs: 0.95, texto: 'Chorros de gas en morro y cola. Sin ellos, girar en el vacío es casi imposible.' },
};
export const INICIO = { motor: 'helice', alas: 'lona', deposito: 'bidon', cabina: 'abierta', lanzadera: 'catapulta', util: 'nada' };
export const LIMITES = [45, 64, 84, 110]; // peso máximo según refuerzos encontrados
export const PINTURAS = {
  bermellon: { nombre: 'Bermellón', a: '#e4502f', b: '#fff0d2', c: '#1f3f54' },
  faro:      { nombre: 'Rayas de faro', a: '#fbf3df', b: '#d8392c', c: '#22344c' },
  golondrina:{ nombre: 'Golondrina', a: '#21416b', b: '#fff0d8', c: '#e0593a' },
  limon:     { nombre: 'Limonero', a: '#f3bd3a', b: '#fdf4d8', c: '#3c5a3c' },
  aurora:    { nombre: 'Aurora', a: '#1b8f86', b: '#d9fff0', c: '#40276b' },
};
export const pesoDe = b => Object.values(b).reduce((s, id) => s + PIEZAS[id].peso, 0);
