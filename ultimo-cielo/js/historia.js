// La historia. Inés, la apuesta con el farero, la Ruta de las Balizas y quién contestó.
export const VOCES = {
  bruno: { nombre: 'Bruno', oficio: 'farero', c: '#f0b64a' },
  olmo: { nombre: 'Olmo', oficio: 'estación Cirro', c: '#7fd6e8' },
  vega: { nombre: 'Vega', oficio: 'piloto a la deriva', c: '#ff9a7a' },
  ines: { nombre: 'Inés', oficio: 'grabación', c: '#ffe3a6' },
  condesa: { nombre: 'La Condesa', oficio: 'rival', c: '#ff9ad6' },
  bazar: { nombre: 'El Bazar', oficio: 'compraventa', c: '#ffcf74' },
  eco: { nombre: '···—', oficio: 'sin identificar', c: '#c79bff' },
};
export const PROLOGO = [
  'Tu abuela Inés construía aviones en la azotea.',
  'Una noche apostó una cena con el farero: él decía que el cielo se acaba a doce kilómetros. Ella, que no.',
  'Despegó a la mañana siguiente. Dejó la mesa puesta.',
  'De eso hace treinta años. Anoche, el Faro Ciego recibió una señal desde muy arriba: tres cortas y una larga.',
  'Es la clave de Inés.',
];
/** Radio en la Tierra: se dispara una vez cada una. `si` recibe el estado del juego. */
export const RADIO = [
  { id: 'r1', v: 'bruno', si: c => c.mundo === 'tierra' && c.vuelos === 1 && c.t > 4, t: ['¿Inés? No… perdona. Esa nave. Creí que…', 'Soy Bruno, el del faro. Ven a verme: la columna de luz dorada es cosa mía.'] },
  { id: 'r2', v: 'bruno', si: c => c.vuelos === 1 && c.t > 24 && c.turbo < 0.5, t: ['Tu abuela volaba pegada al agua. Decía que el turbo se recarga con el susto.'] },
  { id: 'r3', v: 'bruno', si: c => c.visto.faro, t: ['Me debe una cena desde hace treinta años. O se la debo yo. Nunca quedó claro.', 'Sigue sus cartas. Las dejó donde solo llega alguien que vuela.'] },
  { id: 'r4', v: 'bruno', si: c => c.y > 1450 && c.mundo === 'tierra' && !c.presion, t: ['Baja, que a doce kilómetros el aire no alcanza para dos pulmones. Busca la cabina: la guarda la tormenta.'] },
  { id: 'r5', v: 'bruno', si: c => c.tormenta > 0.25 && !c.visto.ojo, t: ['¡No pelees con la tormenta! Crúzala en línea recta. En el centro no hay ni viento.'] },
  { id: 'r6', v: 'vega', si: c => c.visto.brasa, t: ['¿Alguien en esta frecuencia? Soy Vega. Mi nave es mitad nave, mitad cinta aislante.', 'Si llegas a la estratosfera, te paso trabajitos. Se paga en chatarra buena.'] },
  { id: 'r7', v: 'olmo', si: c => c.visto.cirro, t: ['ESTACIÓN CIRRO EN LÍNEA. Llevo 10.957 días diciéndolo a nadie.', 'Inés me enseñó a hacer chistes. ¿Qué le dice un globo a otro? … He olvidado el final. Búsquelo si puede.'] },
  { id: 'r8', v: 'olmo', si: c => c.visto.vuelo801, t: ['Los pasajeros del 801 aterrizaron bien, hace mucho. Volvieron solo para colgar el avión. Era un buen avión.'] },
  { id: 'r9', v: 'vega', si: c => c.visto.ciudad, t: ['¿Has visto la mesa puesta? Yo también. Nadie huye dejando el postre.', 'Creo que subieron. Todos. Siguiendo a alguien.'] },
  { id: 'r10', v: 'bruno', si: c => c.y > 3700 && c.mundo === 'tierra', t: ['Se te oye lejísimos. Desde aquí eres una chispa.', 'Oye… si el cielo no se acaba, no me lo digas muy alto. Aún tengo la cena pagada.'] },
  { id: 'r11', v: 'olmo', si: c => c.visto.hielo, t: ['Sin aire, la nave no gira: se convence. Use los propulsores a soplidos cortos.'] },
  { id: 'r12', v: 'vega', si: c => c.y > 4600 && c.mundo === 'tierra', t: ['¡Meteoros! Tonel cuando los tengas encima: la nave girando los escupe. Te lo juro.'] },
  { id: 'r13', v: 'ines', si: c => c.visto.sonda, t: ['…si alguien recibe esto: no estoy perdida. Repito: no estoy perdida. Estoy ocupada.'] },
  { id: 'r14', v: 'bruno', si: c => c.y > 5900 && c.mundo === 'tierra', t: ['Ya casi no… te oigo. Apunta a la Luna. Y vuelve a cenar. Los dos.'] },
];
/** Llegar arriba por primera vez. */
export const LUNA_TEXTO = [
  'Cien kilómetros. El motor se calla y nada cae.',
  'El cielo no se acaba. Solo se queda sin gente.',
  'En la Luna hay un campamento vacío, una tetera tibia y una última carta clavada en la puerta:',
  '«No es que no pudiera volver. Es que alguien contestó.»',
  'Detrás de la puerta hay una antena y un mapa. Doce balizas, cada una más lejos que la anterior. Todas apagadas.',
  'Alguien tiene que volver a encenderlas.',
];
/** Un fragmento por cada baliza encendida. La conversación entera, en orden. */
export const BALIZAS = [
  { v: 'ines', t: 'Baliza uno. Hola. Me llamo Inés. Si entiendes esto, repite: tres cortas, una larga.' },
  { v: 'ines', t: 'Baliza dos. Has repetido. ¡Has repetido! Me he puesto de pie y me he dado con el techo.' },
  { v: 'ines', t: 'Baliza tres. No sé si eres persona, planeta o radio estropeada. Me da igual. Te voy a contar mi día.' },
  { v: 'ines', t: 'Baliza cuatro. La gente de la Ciudad Colgante ha subido conmigo. Quieren saber quién eres. Han traído postre.' },
  { v: 'eco', t: '···—   ···—   «Te oigo. Sigue.»' },
  { v: 'ines', t: 'Baliza seis. Sabes cosas. Sabes cómo se llama mi calle. ¿Cómo sabes eso?' },
  { v: 'ines', t: 'Baliza siete. Las señales no viajan rectas aquí fuera. Hoy he recibido una respuesta antes de hacer la pregunta.' },
  { v: 'eco', t: '···—   «Gira la antena un poco más. Ahí. Siempre te quedas corta.»' },
  { v: 'ines', t: 'Baliza nueve. Eso me lo decía mi nieta, mi nieto… quien me sujetaba la antena en la azotea. Nadie más lo sabe.' },
  { v: 'ines', t: 'Baliza diez. He hecho las cuentas tres veces. La respuesta no viene de más lejos. Viene de después.' },
  { v: 'ines', t: 'Baliza once. Si eres quien creo, todavía no has nacido para esto. No importa. Te espero. Te he dejado las piezas por el camino.' },
  { v: 'eco', t: 'Baliza doce. La antena está lista. No hay ninguna respuesta grabada. Hace falta que alguien la envíe.' },
];
export const DESPUES_BALIZA = [
  ['bruno', 'He visto encenderse una estrella que no estaba. Dime que has sido tú.'], ['olmo', 'Dos balizas. Estadísticamente, ya es una costumbre.'],
  ['vega', 'Voy detrás de ti recogiendo lo que se te cae. No me lo agradezcas.'], ['olmo', 'He avisado a los de la Ciudad Colgante. Contestan desde muy lejos. Preguntan si llevas postre.'],
  ['bruno', 'Esa voz no es de Inés. Y sin embargo me suena. Me suena mucho.'], ['vega', '¿Sabe cómo se llama la calle? Vale. Eso da un poco de miedo. ¿Seguimos? Seguimos.'],
  ['olmo', 'He revisado la hora de la señal. Está fechada mañana. He decidido no preocuparme.'], ['bruno', '«Siempre te quedas corta.» ¿No lo decías tú, en la azotea? Tendrías seis años.'],
  ['vega', 'Un momento. Un momento. ¿Me estás diciendo que…?'], ['olmo', 'Del final de la frase depende el principio. Como el chiste de los globos. Ya me acuerdo: «Cuidado, que nos pinchan».'],
  ['bruno', 'Pongo la mesa. Para tres. Por si acaso.'], ['bruno', '…'],
];
/** Después de transmitir en la baliza doce. */
export const FINAL_TEXTO = [
  'Tres cortas. Una larga.',
  'Le dices que la oyes. Que siga. Que gire la antena un poco más.',
  'La señal se va hacia atrás, baliza a baliza, hasta una noche de hace treinta años en la que una mujer, sola en la Luna, está a punto de darse la vuelta.',
  'Y alguien contesta.',
  'Detrás de ti se abre una puerta. Huele a café.',
  '—Has tardado —dice Inés—. ¿Has cenado?',
];
export const EPILOGO = [
  'Bruno perdió la apuesta. Pagó él, y pidió postre para quince.',
  'Inés se ha quedado con el taller y tú con el mapa. Más allá de la baliza doce no hay nada dibujado.',
  'El cielo no se acaba. Alguien tiene que seguir comprobándolo.',
];
export const RESCATADOS = [
  'Me quedé sin combustible por perseguir una ballena. Lo volvería a hacer.', 'Estaba haciendo una foto y me di contra la foto.', 'Mi brújula apunta a casa de mi ex. Larga historia.',
  '¿Eres del seguro? ¿No? Mejor.', 'Llevo aquí dos días. Le he puesto nombre a todas las nubes.', 'Iba a encender una baliza y se me adelantó alguien. Ah, eres tú.',
  'Toma esto. Lo encontré cayéndome.', 'Mi copiloto era un cactus. Está bien. Está mejor que yo.',
];
export const RANGOS = ['Pasajero', 'Aprendiz de viento', 'Cometa', 'Golondrina', 'Cartógrafo', 'Cazanubes', 'Farero del aire', 'Navegante', 'Capitán de altura', 'Leyenda', 'Último Cielo'];
export const CONSEJOS = [
  'Vuela pegado al suelo o a las rocas: el turbo se recarga con el susto.', 'El gancho se agarra a ballenas y globos: cuélgate, toma impulso y suéltate abajo del todo.',
  'El tonel desvía meteoros. También queda muy bien.', 'Los pájaros que giran señalan aire que sube.', 'Sin aire, las alas no sirven: gira con propulsores y apunta antes de empujar.',
  'Un pulso revela lugares y materiales alrededor.', 'Las fotos bien encuadradas dan más asombro.', 'Encadena aros, rasantes y toneles sin chocar: el multiplicador sube.',
  'Cada visita a un planeta es distinta: otro tiempo, otros sucesos, otros tesoros.', 'Ir muy rápido de lado en la mesosfera te hace pesar menos.',
];
