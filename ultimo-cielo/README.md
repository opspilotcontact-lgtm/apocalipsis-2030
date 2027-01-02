# Último Cielo

Tu abuela Inés apostó una cena a que el cielo no se acaba. Subió a comprobarlo y no ha vuelto. Queda su taller, una rampa en la azotea y una nave a medio montar.

Montas la nave, la lanzas, exploras hasta donde llegue y vuelves con piezas que te dejan subir un poco más. Primero la Tierra, capa a capa; después la Luna, y a partir de ahí mundos generados sin límite.

## Jugar

**En el navegador:** desde esta carpeta, `npm start` (o `python3 -m http.server 8740`) y abre `http://localhost:8740`. Funciona con teclado y ratón, mando o pantalla táctil.

**En la Steam Deck:** en modo Escritorio, desde una terminal en esta carpeta:

```
bash steamdeck/instalar.sh
```

Descarga Electron (unos 120 MB), comprueba su huella y crea el acceso «Último Cielo». Luego, en Steam: *Juegos → Añadir un juego que no es de Steam → Último Cielo*. Desde el modo Juego aparece en *Biblioteca → No de Steam*. No pide contraseña ni toca el sistema.

Si el giroscopio no responde, asígnalo a «ratón» en los ajustes de mando de Steam para este juego: también se lee así.

## Mandos en la Deck

| | En vuelo | En minijuegos |
|---|---|---|
| Stick izquierdo | Dirigir | Dial izquierdo |
| Stick derecho | Mirar alrededor | Dial derecho, apuntar |
| Giroscopio | Afinar el rumbo y encuadrar fotos | Apuntar el telescopio, soldar, inclinar la antena |
| Touchpad izquierdo | Palanca de gas: se queda donde la dejas | Girar tornillos y dial |
| Touchpad derecho | Mirar alrededor | Girar tornillos y dial, puntero fino |
| R2 / L2 | Gas / freno, graduales; cerca de una pista, el freno empieza la maniobra de posarse | Soltar tornillos atascados |
| X / B / Y | Turbo / gancho / pulso | Notas de las piedras |
| L1 / R1 | Tonel | |
| L4 / L5 | Cámara de fotos / gas fijo | |
| Vibración | Golpes, térmicas, rachas | Pistas que se notan en las manos |

La lista completa está en *Opciones → Controles* y cambia sola según lo que uses.

## Qué hay

- **Tierra:** 15 lugares en cuatro capas con física, arte y mapa propios. Las piezas se encuentran, nunca se compran.
- **Estrellas:** mundos generados a partir de la semilla de tu partida, con mares o sin ellos, anillos, varias lunas, soles raros, agujeros negros, mundos a oscuras, galaxias cercanas y vegetación distinta.
- **Un cielo habitado:** bandadas, barcos, aviones de correo, gente con cometas, rebaños y delfines que reaccionan a tu paso. En vuelo saltan nueve encuentros (persecuciones, rescates, incendios, lluvias de estrellas, un mapa del tesoro, carreras contra la Condesa…) y el Bazar, un dirigible donde comerciar sin aterrizar.
- **Posarse a mano:** no hay botón de aterrizar. Cerca de una pista frenas, entras por la senda de farolillos, pones la mira en el centro, tiras un poco del stick para tocar suave y frenas hasta pararte. Si bajas muy deprisa, la nave bota; si no lo ves claro, gas y otra vuelta. Cada toma se puntúa con tres estrellas y paga más cuanto mejor sale. En el aire fino y en planetas pesados se siente distinto. La ayuda se gradúa en *Opciones*.
- **Siete minijuegos**, pensados para los controles de la Deck.
- **Mejoras que se ven:** ocho sistemas que cambian la forma de la nave cada tres niveles, con una ventaja a elegir en cada cambio. La mesa de trabajo enseña hasta dónde llegarás y qué lugares quedan a tiro antes de gastar nada.
- **Progreso sin techo:** hitos de potencia, reliquias, encargos, rangos, cuaderno, álbum de fotos.
- **Historia:** la conversación de Inés, baliza a baliza, con final. Después se sigue explorando.

Los mundos no se acaban, pero sus ingredientes sí son limitados: con muchas horas empezarás a reconocer familias. Añadir familias nuevas en `js/planetas.js` y `js/mundo.js` es la forma más directa de alargarlo.

## Por dentro

JavaScript en módulos y three.js, sin compilación. La simulación (`vuelo.js`, `partida.js`, `planetas.js`) no depende de la pantalla.

| Archivo | Qué hace |
|---|---|
| `js/juego.js` | Estados, cámara, panel de control general |
| `js/vuelo.js`, `js/piezas.js` | Física y piezas de la nave |
| `js/salida.js` | Un vuelo: choques, rachas, gancho |
| `js/posado.js` | La maniobra de posarse: senda, mira, toque, rodaje y nota |
| `js/mundo.js`, `js/planetas.js` | Terreno, vida, cielo y generación de mundos |
| `js/vida.js`, `js/bazar.js` | Animales, gente, encuentros y el dirigible mercader |
| `js/mejoras.js`, `js/taller.js` | Mesa de mejoras, torre de altura y taller |
| `js/pintura.js` | El acabado de gouache |
| `js/minijuegos.js` | Los siete minijuegos |
| `js/entrada.js` | Teclado, mando, táctil y Deck en un solo estado |
| `js/historia.js`, `js/lugares.js` | Textos y lugares |
| `steamdeck/` | Ventana de Electron y lectura directa del mando |

### Pruebas

`npm test` comprueba física, progreso, generación de mundos y lectura del mando en unos segundos. Las demás necesitan Playwright y el juego servido en el puerto 8740:

```
node pruebas/partida.cjs capturas pruebas/guion1.cjs   # primer vuelo
node pruebas/partida.cjs capturas pruebas/guion2.cjs   # un piloto juega la campaña de la Tierra
UNI=11 DESDE=3 node pruebas/partida.cjs capturas pruebas/guion3.cjs   # mundos lejanos
node pruebas/partida.cjs capturas pruebas/guion6.cjs   # gana los siete minijuegos
node pruebas/partida.cjs capturas pruebas/guion8.cjs   # los nueve encuentros y la fauna
PARTE=a node pruebas/partida.cjs capturas pruebas/guion9.cjs   # posarse bien, a botes y abortando (a Tierra, b planeta, c aire fino)
node pruebas/movil.cjs capturas v                      # móvil con toques (v vertical, h horizontal)
node pruebas/deck.cjs                                  # versión de Deck con un mando simulado
```

### Sin comprobar

Todo se ha probado sin tarjeta gráfica y con un mando simulado. Los fotogramas por segundo, la dirección real del giroscopio y el tacto de los touchpads hay que verlos en una Deck.

three.js (MIT) y la letra Jost (OFL) van en `vendor/` con sus licencias.
