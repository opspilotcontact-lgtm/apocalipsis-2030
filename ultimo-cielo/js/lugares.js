// Los lugares del viaje: qué son, dónde están, qué guardan y qué dejó escrito Inés.
// p = centro de la pista (x, y, z). `da` = hallazgo. `sig` = orden de la pista principal.
export const TIERRA = [
  // ── Troposfera
  { id: 'taller', capa: 0, nombre: 'Cala Taller', lema: 'La casa de tu abuela Inés. Su rampa todavía funciona.', p: [52, 92, 30], rampa: [0, 109.2, 0], base: true },
  { id: 'faro', capa: 0, nombre: 'El Faro Ciego', lema: 'Lleva cuarenta años encendido y nadie lo ha visto apagarse.', p: [905, 64, -640], da: { pieza: 'brujula' }, sig: 1,
    carta: 'Día 1. El farero dice que el cielo se acaba a doce kilómetros. Le he apostado una cena a que no.' },
  { id: 'molinos', capa: 0, nombre: 'Los Molinos', lema: 'Muelen viento. Del que sobra salen las térmicas.', p: [-780, 128, -960], da: { pieza: 'planeador' }, sig: 2,
    carta: 'Día 4. Las alas largas son para quien no tiene prisa. Busca los pájaros que giran: debajo hay aire que sube.' },
  { id: 'dedos', capa: 0, nombre: 'Los Dedos', lema: 'Cinco columnas de piedra y un arco por el que solo se pasa una vez con miedo.', p: [1560, 176, 560], da: { pieza: 'acelerador' }, sig: 3.5 },
  { id: 'brasa', capa: 0, nombre: 'Monte Brasa', lema: 'El mayor ascensor del archipiélago. Huele a cerilla.', p: [-1560, 262, 760], da: { refuerzo: 1 }, sig: 3,
    carta: 'Día 11. El volcán empuja hacia arriba a cualquiera que se atreva a cruzarlo por el centro. Me atreví dos veces.' },
  { id: 'naufragio', capa: 0, nombre: 'El Barco de la Cumbre', lema: 'Un carguero encallado a trescientos metros de altura.', p: [350, 246, -2120], da: { pieza: 'gemelos' }, sig: 5.5,
    carta: 'Día 9. He preguntado cómo llegó un barco a la cima. Me han dicho: «igual que tú, sin saber parar».' },
  { id: 'ojo', capa: 0, nombre: 'El Ojo de la Tormenta', lema: 'Fuera, todo grita. Dentro hay un silencio redondo.', p: [2120, 760, -1650], da: { pieza: 'presurizada' }, sig: 4,
    carta: 'Día 23. Dejo aquí la cabina. Quien llegue hasta ella ya sabe volar de verdad.' },
  { id: 'escalera', capa: 0, nombre: 'La Escalera', lema: 'Islas que se soltaron del mar y siguen subiendo, un palmo al año.', p: [-820, 1180, -2260], da: { pieza: 'turbina' }, sig: 5,
    carta: 'Día 30. Último escalón. Desde aquí el mundo parece un mapa que alguien dejó abierto. Me voy con la turbina de repuesto en la cabeza.' },
  // ── Estratosfera
  { id: 'cirro', capa: 1, nombre: 'Estación Cirro', lema: 'Una estación que flota sobre seis globos. Puedes volver a encenderla.', p: [-250, 2000, -760], rampa: [-250, 2013.2, -820], base: true, sig: 6,
    carta: 'Día 41. Aquí el azul tiene peso. Enciendo la estación por si alguien viene detrás.' },
  { id: 'vuelo801', capa: 1, nombre: 'El Vuelo 801', lema: 'Un avión de línea colgado de globos. Alguien ató los nudos con mucho cariño.', p: [1480, 2380, 620], da: { refuerzo: 1 }, sig: 7,
    carta: 'Día 55. Los asientos tienen mantas dobladas. No se cayó: lo subieron para que descansara.' },
  { id: 'globos', capa: 1, nombre: 'Cementerio de Globos', lema: 'Aquí vienen los globos que se escapan de las ferias.', p: [1250, 2260, -1250], da: { pintura: 'aurora' },
    carta: 'Día 49. He encontrado uno con mi nombre. Lo perdí a los seis años. Me he quedado un rato.' },
  { id: 'ciudad', capa: 1, nombre: 'Ciudad Colgante', lema: 'Calles, plazas y campanarios sin nada debajo.', p: [-1350, 2760, 860], da: { pieza: 'cohete' }, sig: 8,
    carta: 'Día 77. Se fueron todos en una tarde. No huían: dejaron la mesa puesta y las ventanas abiertas hacia arriba.' },
  { id: 'hangar', capa: 1, nombre: 'Hangar del Halcón', lema: 'Aquí se probaban alas que aún no tenían nombre.', p: [420, 3060, 1900], da: { pieza: 'delta' }, sig: 9,
    carta: 'Día 84. Con alas cortas hay que ir deprisa para no caerse. Conozco gente así.' },
  // ── Mesosfera
  { id: 'hielo', capa: 2, nombre: 'Faro de Hielo', lema: 'Una baliza clavada en un cristal del tamaño de una plaza.', p: [200, 3980, 420], rampa: [200, 3993.2, 360], base: true, da: { pieza: 'propulsores' }, sig: 10,
    carta: 'Día 96. Giro el timón y no pasa nada: ya no hay aire que empujar. Aquí se gira a soplidos.' },
  { id: 'duendes', capa: 2, nombre: 'Jardín de Duendes', lema: 'Relámpagos rojos que crecen hacia arriba, sin un solo ruido.', p: [1450, 4260, -520], da: { refuerzo: 1 }, sig: 11,
    carta: 'Día 102. He contado once duendes rojos y luego una luz que no era un relámpago.' },
  { id: 'helado', capa: 2, nombre: 'El Cohete Helado', lema: 'Se quedó a mitad de camino y el hielo lo adoptó.', p: [-1250, 4520, -560], da: { pieza: 'criogenico' }, sig: 12,
    carta: 'Día 118. Cuanto más rápido voy de lado, menos peso. Caerse sin llegar nunca al suelo: eso es volar aquí.' },
  { id: 'catedral', capa: 2, nombre: 'Catedral de Hielo', lema: 'Nadie la construyó. La luz entra como si sí.', p: [480, 4820, 1550], da: { pieza: 'escudo' }, sig: 13,
    carta: 'Día 124. Arriba hay un cinturón de piedras ardiendo. Me llevo un escudo y dejo otro, por si vienes.' },
  { id: 'sonda', capa: 2, nombre: 'Sonda Colibrí', lema: 'Sigue escuchando. Nadie le dijo que podía parar.', p: [-420, 5180, -1500], da: { pintura: 'golondrina' },
    carta: 'Día 130. La luz se repite: tres cortas, una larga. No viene de la Tierra. Viene de la Luna. Y usa mi clave.' },
];
export const FINAL = 'No es que no pudiera volver. Es que alguien contestó.';
/** Cosas sueltas que se recogen al pasar volando. */
export const SUELTOS_TIERRA = [
  { id: 's_arco', nombre: 'Rayas de faro', da: { pintura: 'faro' }, p: [1470, 118, 430] },
  { id: 's_crater', nombre: 'Limonero', da: { pintura: 'limon' }, p: [-1700, 900, 500] },
];
/** Lista viva: la del mundo en el que estás. */
export const LUGARES = [...TIERRA], SUELTOS = [...SUELTOS_TIERRA];
export const lugar = id => LUGARES.find(l => l.id === id);
