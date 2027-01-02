# Guion maestro: «Larga vida al Rey» / Apocalipsis 2030

Plan completo para terminar el juego: una sola historia de **unas 5 horas** (6 con lo opcional), con los actos unidos.
Es un plan. No se ha tocado código.

**Cómo leerlo.** Las partes 1 a 4 son la historia. Las partes 5 a 9 son cómo se juega. La 10 es el orden de trabajo.
Lo marcado con **[nuevo]** lo propongo yo; lo demás viene de tu historia o ya está hecho.

---

## 1. De dónde partimos

### Hay dos juegos con la misma historia

| | Larga vida al Rey | Apocalipsis 2030 (este repositorio) |
|---|---|---|
| Qué es | El que has jugado: bucle, laboratorio, cuartel, espacio, carguero, calle, La Corona | El Acto 1 en primera persona y VR |
| Lo mejor | Gráficos, combate, espacio, robots con personalidad | Casa, Sarah y Lucía, conducir, Hank en su tienda, John |
| Lo que le falta | Todo lo que te presenta a la gente y te explica por qué | El acabado |

**Decisión:** el juego final es **Larga vida al Rey**. De este repositorio se aprovechan escenas, diálogos y reglas, no los gráficos.

### Por qué no se entiende: tu queja, comprobada

El guion tenía diez capítulos. En Larga vida al Rey solo se juegan trozos de cinco, más el bucle. No están la noche normal, la mañana de los robots, la pedrada de Hank, su casa, la llegada de John, el plan ni el ejército. Por eso Hank y John aparecen de golpe por radio, hablándote como si los conocieras.

He arrancado el cuartel y lo he medido:

| Lo que notaste | Lo que pasa de verdad |
|---|---|
| «No ves que los robots se muevan» | Hay 14 robots. Con el toque de comedor **se va uno**. Los doce de la fila solo giran la cabeza |
| «Parece que te siguen viendo» | Es verdad. El que cuenta te detecta **igual** con el toque sonando: 0,93 sobre 1, frente a 0,89 sin toque |
| «Entras igualmente» | Crucé el patio andando recto, sin esconderme ni hablar con Varela. Me vieron a los 10,8 s, el juego tocó la corneta por mí y llegué a la reja en 14,5 s. Se abrió a mano en 1,8 s |

La prueba movía al jugador con un programa a paso normal, sin tener en cuenta los choques. El resto del juego lo he leído en código, no lo he jugado entero.

---

## 2. Tu historia original

### Qué he encontrado

**El texto original no aparece** en GitHub, en tu Drive, en los documentos publicados ni en las conversaciones que he podido abrir. De la conversación más larga del proyecto solo he leído la parte final.

Lo más fiel que queda es la **Biblia 0.1** (24 de octubre de 2026), que dice estar «basada en el cuaderno original de Apocalipsis». Si el cuaderno está digitalizado, lo más probable es que esté en la carpeta del proyecto de tu PC, que no está subida.

### Reproducida: lo que me contaste, completado con la Biblia

1. **El laboratorio.** Dave está con su hermano Mike, que se queda trabajando «con lo de los chips». Dave se despide hasta mañana y se va a casa.
2. **La mañana.** Se levanta y hay robots por la calle. No sabe qué ha pasado.
3. **Hank.** Un robot ataca al de la tienda de armas. Dave lo salva **con una piedra**. Hank le regala su mejor arma: «Toma, es la mejor que tengo. Te la regalo por salvarme».
4. **La casa.** Se van a casa. Tú no recordabas si era la de Hank. En la Biblia Hank «lo lleva a casa con su familia», y el sótano de Hank es el refugio.
5. **El falso militar.** Aparece John. Parece malo, pero acaba ayudando.
6. **El laboratorio, por detrás.** Un robot ha matado a Mike. Se descubren el casco robado y el localizador.
7. **El plan.** John ayuda a trazar cómo entrar en la base. «¿Tú crees que es tan fácil asaltar una base militar?»
8. **La nave.** La roban y despegan.
9. **Lluvia de asteroides.** El localizador se queda sin batería justo al salir.
10. **La nave equivocada.** Sigilo entre robots. Abres una habitación y hay **una persona de verdad**, cuando creías que no quedaban. Se une.
11. **El ejército.** Os detienen y **os devuelven al pueblo**.
12. **El pueblo otra vez.** La trama avanza sin prisa hasta ir a por El Rey, que lleva una copia de Mike.

### Original, hoy y propuesta

| Momento | Hoy en el juego | Propuesta |
|---|---|---|
| Laboratorio con Mike vivo | No se juega | Se juega (cap. 1) |
| Robots por la calle | No se juega | Se juega (cap. 2) |
| Hank y la piedra | No se juega; Hank sale por radio | Se juega (cap. 3) |
| La casa | No está | **La de Hank, con sótano.** Llevas allí a tu familia y pasa a ser tu base (cap. 4) |
| John | Sale por radio | Llama a la puerta y nadie se fía (cap. 4) |
| Laboratorio por detrás | Está, sin el camino | Se llega andando y por detrás (cap. 5) |
| Localizador | Una frase suelta | Un objeto que montas, llevas y miras (cap. 5 en adelante) |
| El plan | Tres frases | Una mesa, tres preparativos y una elección (cap. 6) |
| Asteroides y ganchos | Está y funciona | Se queda; se le da un motivo (cap. 8) |
| La persona real | Está (Lena) | Se queda y se le da más tiempo (cap. 9) |
| El ejército | No está | Se juega (cap. 10) |
| Vuelta al pueblo | Hay una calle y enseguida El Rey | Capítulo largo y abierto antes de El Rey (caps. 11 a 13) |

**El nombre.** Recordabas «Sara» para la persona de la nave. En los dos juegos Sarah es la mujer de Dave, así que dejo **Lena**.

**Lo que cambio de la Biblia.** Ponía el laboratorio antes que Hank. Sigo **tu orden**: llegas al laboratorio con arma, con gente y con miedo a lo que vas a encontrar.

---

## 3. La historia en una página

Dave hace repartos. La última noche normal le lleva la cena a su hermano Mike, que ha construido un casco capaz de mover máquinas con el pensamiento. A las 3:12 todas las máquinas del pueblo se levantan.

Dave cruza la calle buscando a Mike y por el camino recoge a la gente que queda: Hank, su familia, un militar que no es militar. Encuentra a Mike muriéndose. Alguien se ha llevado el casco. Un aparato que Mike dejó a medias señala dónde está: **hacia arriba**.

Roban una nave. El localizador los lleva a la nave equivocada, donde cuelgan etiquetas con los nombres de sus vecinos. También está la suya. El ejército los devuelve a casa, pero el viaje se tuerce.

Dave despierta en su calle. Han pasado cuarenta días. Su mujer no le abre. El localizador ahora **lo señala a él**.

**Las dos preguntas que tiran del juego:** *¿quién se llevó el casco?* y, desde la mitad, *¿quién soy yo?*

### Quién sabe qué, y cuándo

Nada se adelanta. Es la regla que arregla lo de «derrotar al jefe en el primer nivel».

| Secreto | Se siembra | Se sospecha | Se sabe |
|---|---|---|---|
| Alguien manda en las máquinas | Cap. 2: todas se paran a la vez | Cap. 3: una dice «Larga vida al Rey» | Cap. 5 |
| Existe un tal «Rey», sin más | Cap. 3 | Cap. 7, pintado en el cuartel | Cap. 9 |
| John no es militar | Cap. 4: la chaqueta le está grande | Cap. 7: «Tú no eres Ruiz» | Cap. 12 |
| Dave es una máquina | Cap. 9: una etiqueta con su nombre | Cap. 11: el localizador lo señala | Cap. 11: **el charco** |
| Lena trabajó para Lázaro | Cap. 9: conoce las puertas | Cap. 12 | Cap. 13 |
| El Rey es una copia de Mike | Cap. 1: «¿Has traído la cena?» | Cap. 12: silba la canción de Mike | Cap. 13 |
| El hombre sin rostro del bucle es Mike | Prólogo | En cada bucle | Final |

**Qué se quita de lo que ya hay:**
- En la calle, «El Rey se ha subido el desguace entero» pasa a «Alguien se ha llevado el desguace entero. Para arriba».
- «Sarah va a ver una máquina en la puerta. No a ti» se mueve a después del charco.
- «Las manda con el casco. A todas» se queda. Dave pregunta «¿Quién?» y Mike ya no contesta.
- De Apocalipsis 2030 no se traen las cuatro pistas que destapan a El Rey en el Acto 1.

---

## 4. El guion, capítulo a capítulo

Los minutos son **objetivos de diseño**, no medidas. «+» es lo opcional.

### El bucle: el hilo que lo cose todo

**Regla de oro [nuevo]: la pantalla solo se va a negro cuando Dave pierde el conocimiento. Y cuando se va a negro, hay bucle.** Así el negro deja de ser un corte y pasa a ser una pista.

Siempre son las 3:12, en la misma sala y con el mismo hombre sin rostro. Cada vuelta dura unos 3 minutos y te deja hacer **una cosa nueva**:

| Vuelta | Cuándo | Lo nuevo | Qué te hace pensar |
|---|---|---|---|
| 1 | Prólogo | Disparar, correr, esconderte | ¿Quién es ese? ¿Por qué se repite? |
| 2 | Fin del cap. 1 | Puedes **no** disparar | No me ataca. Me está señalando algo |
| 3 | Fin del cap. 5 | La pizarra tiene un dibujo más | Esa mesa es la del laboratorio |
| 4 | Fin del cap. 10 | Ves **tu mano**, y es de metal | Entonces el robot… ¿soy yo? |
| 5 | Final | Hablar, ayudar, decidir | Todo encaja |

Lo que haces en cada vuelta se guarda y cambia detalles de la siguiente: la bala sigue en la pared, la silla sigue caída. Es lo que permite que el bucle acabe de formas distintas.

---

### ACTO I · La Tierra cae

#### Prólogo · Otra vez · 8 min
Ya existe y funciona. Cambios: una sola frase al empezar, **«Son las 3:12. Otra vez.»**, y no se enseña la corona en la pizarra hasta la tercera vuelta. Acaba con el despertador de la noche normal.

#### 1 · La última noche normal · 15 min (+8)
**Encargo:** terminar el reparto y llevarle la cena a Mike.

Tu calle al anochecer, con luz y con gente. Tres recados cortos te presentan a los vecinos **antes de perderlos**:
- **Luis Mari, el cartero**, no lleva las gafas y te pide que le leas una dirección.
- **Benito, el del coche de línea**, cuenta a sus pasajeros y siempre le falta uno.
- **Rafa**, el del taller, debajo de un coche, te pide herramientas. Así aprendes a coger y usar.
- **Antonio**, el del bar, te da la cena. Hank está cerrando: «Mañana, Dave. Mañana».

Conduces al laboratorio. «¿Has traído la cena?» Mike te deja probar el casco: mueves un R-7 para que te acerque un vaso. Es un juego tonto y divertido, y es **exactamente lo que después da miedo**. Silba su canción de cinco notas.

Vuelves a casa: cena con Sarah y Lucía, y te quedas dormido. A las 2:40 suena el teléfono y no lo oyes.

**→ Negro. Bucle 2. Te despierta un golpe en la calle.**

#### 2 · Robots en la calle · 12 min
**Encargo:** entender qué pasa. Después, llegar hasta Mike.

La misma calle de anoche, de día y rota. El mensaje de las 2:40: «Dave, no vengas. Oigas lo que oigas, no vengas». No tienes arma. Te escondes tras lo que anoche era normal: el buzón, el coche de Benito, el carro del bar. A media calle **todas las máquinas se paran a la vez**, miran al cielo cuatro segundos y siguen. Nadie lo explica.

**→ Andando. Se oye un grito en la tienda de Hank.**

#### 3 · La piedra · 12 min (+4)
**Encargo:** ayudar a Hank.

Un R-7 lo tiene contra el mostrador. No hay nada a mano salvo el suelo. Coges una piedra, apuntas al ojo y fallas o aciertas. Hacen falta varias, y cada golpe se nota.
> HANK: ¿Me has salvado con una piedra?
> DAVE: Con cuatro.

Te regala la X-56D. Probarla en la trastienda es el tutorial de combate. Antes de apagarse, la máquina dice con voz de contestador: **«Larga vida al Rey»**. Ninguno sabe qué significa.

Hank tiene sótano. Tú tienes una familia al otro lado de la calle.

**→ Andando, los dos juntos, a por Sarah y Lucía.**

#### 4 · El sótano de Hank · 20 min (+5)
**Encargo:** que lleguen todos vivos al sótano y que aguante la noche.

Cruzas la calle con Sarah y Lucía: ellas paran cuando tú paras. En el sótano eliges qué tapas con lo que hay: la puerta, la ventana o el patio. Vienen tres asaltos y lo que no tapaste es por donde entran.

En el último, alguien desde fuera les dispara por la espalda. Llama a la puerta. Uniforme, chaqueta grande, demasiado tranquilo: **John**. Hank le apunta. Tú decides: le dejas el arma, se la quitas, o lo atas a una silla. Él lo acepta y te lo recordará.
> JOHN: Quieres ver a tu hermano. Por delante no entras. Por detrás, a lo mejor.

El sótano queda como **tu base**: mesa, banco de trabajo, tablón y gente con la que hablar.

**→ En el coche de Dave, con John al lado y Hank detrás. La conversación tapa la carga.**

#### 5 · El laboratorio, por detrás · 22 min (+5)
**Encargo:** encontrar a Mike.

Se entra por el canal y la rejilla, sin luz. John abre cuadros eléctricos y tú haces la conexión de cables. El sitio que anoche era acogedor está a oscuras, con un R-7 colgado, dormido, en medio del paso.

La escena de Mike **ya existe y es buena**: la cara en sombra, la mano, las cinco notas y la que falta. Lo mató una máquina: la suya. El casco no está. En su mesa hay un aparato a medias, **el localizador**. Lo montas tú: antena, pila y altavoz, las tres en la sala. Lo enciendes. La aguja gira, duda… y señala **al techo**.

**→ Negro: el R-7 despierta y te tumba. Bucle 3. Despiertas en el sótano; John y Hank te han sacado.**

#### 6 · El plan · 20 min (+12)
**Encargo:** conseguir lo que hace falta para robar la nave.

Mesa del sótano, maqueta del cuartel hecha con latas y cartuchos. Hank pone las objeciones, John las contesta, Sarah pregunta lo importante: «¿Y si no volvéis?». Aquí **ves el cuartel entero desde arriba** y entiendes qué vas a hacer. Tres preparativos, en el orden que quieras, por la calle:

| Preparativo | Con quién | Qué haces | Qué te da |
|---|---|---|---|
| Cómo entrar | Rafa | Le devuelves su nivel y arrancáis el camión | Camión de Lázaro |
| Cómo moverte | Varela, por radio | Aprendes los tres toques con robots **a lo lejos y sin peligro** | La corneta |
| Cómo salir | Hank | Buscas el lanzacabos entre Podencos | Cuerda y oreja de Podenco |

Después eliges la entrada: **en el camión** como carga, **por las sábanas** en silencio, o **por la verja** a tiros. Lo que hayas preparado de más hace más fácil la que elijas.

**→ En el camión, de noche, con la radio puesta. Se ve el cuartel crecer en el parabrisas.**

#### 7 · El cuartel · 22 min (+5)
**Encargo:** cruzar el patio, subir a la nave y arrancarla. Rediseño completo en la parte 5.

En las paredes, a brocha: «LARGA VIDA AL REY». Varela reconoce la chaqueta de John: «Tú no eres Ruiz». John no contesta.

**→ Despegas tú. Desde el patio hasta el negro del espacio, sin corte.**

#### 8 · Lluvia de piedras · 14 min
**Encargo:** seguir al localizador.

Ya existe: volar, los ganchos, Hank que se suelta y vas a por él. Añado el motivo: un golpe **parte la batería del localizador** y la aguja se queda clavada en lo primero que encuentra, un carguero enorme. Nadie está seguro. Van igual.

**→ Amarras a mano y entras por la esclusa.**

---

### ACTO II · La nave equivocada

#### 9 · La nave equivocada · 25 min (+3)
**Encargo:** encontrar el casco. Después, salir vivos.

Sigilo entre máquinas que pasan lista. De los ganchos cuelgan cápsulas con etiquetas, y **las conoces**: Pilar, Luis Mari, Rafa, Encarna. Son los que te saludaron en el capítulo 1. Hoy esa escena son nombres sueltos; con el capítulo 1 delante, duele. Una etiqueta pone **Dave**.

Una puerta cerrada por dentro. La abres esperando una máquina:
> LENA: Si tiras de eso, te arranco la mano.

Es **una persona de verdad**. Objeción: no se fía y no quiere salir. Le enseñas que no eres de los suyos ayudándola a soltar una fila. Os dice que el casco nunca estuvo aquí: cada cápsula **repite su señal**, y por eso el localizador se equivocó. También le pone nombre a quien manda: **«El Rey»**. Quién es, no lo sabe.

La decisión de Hank se queda como está: mano, escotilla o botella.

**→ La esclusa se abre desde fuera. Focos. «Las manos donde las vea.»**

#### 10 · El ejército · 12 min **[nuevo]**
**Encargo:** convencerlos.

Nave militar, la primera gente uniformada de verdad. La capitana **Okafor** interroga por separado: lo que respondas de John, de Lena y del casco cambia quién se sienta a tu lado al volver. No os creen, pero **os devuelven al pueblo**. Ves tu calle por la ventanilla. Entonces las máquinas atacan la nave. Llegas a sujetar a uno.

**→ Negro. Bucle 4: en la sala de las 3:12 miras tu mano, y es de metal.**

---

### ACTO III · Lo que queda de nosotros

#### 11 · Cuarenta días · 14 min
**Encargo:** volver a casa. Son treinta metros.

Despiertas en tu calle, y el juego **no te dice que eres una máquina**. Te deja notarlo: no hay hambre, los pasos pesan, un gato te bufa, el localizador te señala **a ti**. Sarah mira por la rendija y echa la llave. Ha llovido. En el primer **charco** de la calle hay un R-7. Levantas la mano y él también.

Lena sale del portal y te cuenta solo lo justo.

**→ Andando hasta el sótano de Hank. Lo que encuentras depende de lo que decidiste.**

#### 12 · Los que vuelven · 35 min (+20)
**Encargo:** despertar a tres vecinos. Hay seis; eliges a quién.

El tramo **abierto** del juego: la calle entera, los patios, el taller y el cuartel vacío. Aquí viven las escenas que te gustaron, **Luis Mari con sus cartas** y **Benito con la pierna que le da patadas**, y ahora los conoces. Cada uno es un episodio con su objeción, su prueba y su recompensa (parte 6).

Sarah te habla a través de la puerta, un poco más cada vez. John confiesa: Ruiz era su compañero, lo dejó encerrado y se puso su chaqueta.

Al tercero, uno silba **la canción de Mike, con la quinta nota**.

**→ En coche al laboratorio. Esta vez conduces tú solo.**

#### 13 · La verdad · 18 min
**Encargo:** escuchar lo que Mike grabó.

El laboratorio por tercera vez. Las grabaciones se montan en orden, como un puzle de cintas, y se ven sobre la sala real. Mike se grabó a sí mismo para probar el casco, y la copia salió **sin freno**. Una máquina se vuelve en la oscuridad:
> ¿Dave ha traído la cena?

El Rey es la copia de Mike. Lena reconoce que ella puso a Dave en ese cuerpo. Puedes perdonarla, callarte o echarla, y eso decide quién te guía en La Corona.

**→ Reparáis la última nave del cuartel con los vecinos despiertos mientras aguantáis un asalto. Despegue a la vista del pueblo.**

#### 14 · La Corona · 25 min (+3)
**Encargo:** llegar a la mesa de El Rey.

Una subida por plantas con lo que has aprendido: una con casco, otra de sigilo con toques, otra de combate. **Cada vecino despertado aparece una vez** y te resuelve un problema.

El Rey está sentado: «Siéntate. Se enfría». La pelea mantiene sus tres fases, pero cada una cambia el sitio y no solo la velocidad:
1. **Te conoce.** Repite tus trucos y te obliga a usar otros.
2. **Manda.** Levanta máquinas. Los nombres que leíste en el carguero las despiertan.
3. **Es Mike.** Se para a ratos y no ataca. Puedes seguir pegando o contestarle.

**→ Te pones el casco. Negro. Las 3:12.**

#### 15 · Las 3:12 · 12 min
La última vuelta, que ya existe: hablar, ayudarle, saber quién es y decidir.

### Finales

| Final | Cómo se llega | Qué pasa |
|---|---|---|
| **La mano** | Bajas el arma y sueltas los recuerdos | El reloj pasa a las 3:13. Las máquinas se apagan. Sarah abre |
| **Larga vida al Rey** | Disparas, o te quedas los recuerdos | Te sientas tú. El pueblo está a salvo y obedece |
| **Una noche más** | Te quedas con Mike | El bucle sigue. El menú se queda en las 3:12 |
| **Los que vuelven** [nuevo] | La mano, con los seis vecinos despiertos | Ellos sostienen la señal por ti: nadie se apaga |

Además cambian escenas según Hank, John, Lena y lo que hiciste en los bucles. Al terminar puedes volver a empezar con un detalle más en la pizarra.

### Duración

| | Principal | Opcional |
|---|---|---|
| Acto I (prólogo a cap. 8) | 2 h 25 | 39 min |
| Acto II (caps. 9 y 10) | 37 min | 3 min |
| Acto III (caps. 11 a 15) | 1 h 44 | 23 min |
| Bucles 2, 3 y 4 | 9 min | |
| **Total** | **4 h 55** | **1 h 05** |

---

## 5. El cuartel, rehecho

La idea se queda: **la corneta manda a los robots**. Cambia que lo veas, que sea cierto y que haga falta.

| Toque | Qué ves | Qué puedes hacer | El problema |
|---|---|---|---|
| **Fagina** (comedor) | Los catorce echan a andar en fila y entran. La puerta se cierra. 40 s | Cruzar el patio vacío | Hay uno más, el del brazo a medio montar, que **no obedece** y se queda |
| **Silencio** | Se apagan las luces y los ojos bajan. 25 s | Pasar a su lado | No ven, **pero oyen**: agachado y despacio |
| **Formación** | Todos vuelven a su plaza del patio | Vaciar barracones y hangar | El patio queda lleno |

**Reglas:**
1. **Un robot que obedece no te detecta.** Hoy no se cumple.
2. **Se lee de un vistazo.** Ojos cian: obedece. Ámbar: te busca. Rojo: te ha visto. Su luz en el suelo es exactamente lo que ve.
3. **Reaccionan en tres pasos.** Se para y gira; camina hasta donde te vio; da la alarma. Hay tiempo de arreglarlo.
4. **Si te pillan no hay negro.** Suena la sirena y huyes, te escondes o peleas. Nadie te salva gratis.
5. **No puedes abusar.** El mismo toque dos veces seguidas dura la mitad.
6. **La reja pide el plan.** Se abre con el camión, con la placa o con el lanzacabos. A mano se tarda 12 s y hace ruido.
7. **Primero lo ves, luego lo usas.** Varela te enseña los toques en el capítulo 6, desde lejos.

**Está terminado cuando:** los 14 se mueven con cada toque; quien obedece marca 0 de detección; cruzar andando recto falla siempre; las tres entradas funcionan; y alguien que no lo conozca explica qué hace cada toque después de oírlo una vez.

La misma regla se reutiliza en la lista del carguero y en una planta de La Corona.

---

## 6. Los personajes

Cada uno tiene **qué quiere, por qué te dice que no, qué haces y qué cambia**. Ninguno aparece solo por radio sin haberlo conocido antes.

| Quién | Qué quiere | Su objeción | Lo que juegas | Lo que te llevas |
|---|---|---|---|---|
| **Mike**, tu hermano | Que alguien vea lo que ha hecho | «No vengas» | Casco, cintas, la canción | La pregunta del juego |
| **Sarah**, tu mujer | Que Lucía esté a salvo | «Mi marido no andaba así» | Conversaciones a través de la puerta | El final cambia si te cree |
| **Lucía**, tu hija | Que vuelvas | Ninguna. Te reconoce la primera | Un dibujo que completas en tres visitas | El recuerdo más fuerte del bucle |
| **Hank**, la armería | Su hijo y su tienda | Bromea para no decir que tiene miedo | La piedra, el asedio, encontrar su foto | X-56D y sus mejoras |
| **John**, el de la chaqueta | Que no le preguntes | «Por delante no entras» | Cables, el plan, buscar a Ruiz | Rutas y distracciones |
| **Varela**, el de la corneta | Acabar su guardia | «Sin una orden no toco» | Aprender los toques | La corneta |
| **Lena**, la del carguero | No volver a Lázaro | «No salgo» | Soltar la fila, convencerla | El casco, mejorado |
| **Okafor**, la capitana | Una explicación que pueda creer | No te cree | Interrogatorio | Quién vuelve contigo |
| **Luis Mari**, el cartero | Entregar lo que falta | Su mano no le obedece | Sujetarle la mano y repartir | Abre portales |
| **Benito**, el del coche de línea | Que no falte nadie | «Sin todos no salgo» | Cargarlo a la espalda y quitarle la pierna | Transporte rápido por el pueblo |
| **Rafa**, el del taller | Sus herramientas | No abre la persiana | Devolver el nivel, montar piezas | Banco de trabajo |
| **Asun**, la lavandería | Salir a las seis | Cree que sigue en turno | Seguir su ficha por tres sitios | Paso oculto del cuartel |
| **Ovidio**, el Ortopeda | Estar entero | Se pone lo que le arrancas | Pelea rara, que se puede evitar hablando | Cambiar una pieza de tu cuerpo |

**Los seis vecinos** del capítulo 12 son Luis Mari, Benito, Rafa, Asun, Ruiz y Ovidio.

**Las caras.** La gente cercana (Sarah, Hank, John, Lena) lleva modelo completo. A los vecinos del capítulo 1 se les ve a contraluz, tras la ventanilla o debajo de un coche, como ya hace el juego con Mike. Así hay mucha más gente sin personajes de cartón.

---

## 7. Saber siempre qué haces

- **Dos estados que se distinguen.** *Explorando*: luz cálida, música suelta, sin flecha; el cuaderno dice «Puedes mirar por aquí». *Encargo*: sale el albarán, cambia la música y hay un objetivo.
- **El albarán**, que ya existe, lleva siempre tres líneas: **qué, por qué y para quién**. «Un casco. Porque con él las manda a todas. Para Mike.» Uno principal cada vez.
- **Nombre al aparecer.** La primera vez: «HANK · el de la armería».
- **Cuaderno «Quién es quién».** Solo lo que Dave sabe en ese momento, y se corrige cuando descubre algo.
- **«¿Por dónde iba?»** Al cargar partida, dos frases de Dave.
- **Ayuda en escalera.** Primero lo dice un compañero, luego se ilumina el camino y solo al final sale la flecha.
- **Prueba de claridad.** En cualquier momento un jugador nuevo responde a: dónde estoy, qué busco, para qué y con quién voy. Si falla una, se reescribe la escena.

---

## 8. Mecánicas y progresión

Cada capítulo trae algo nuevo y lo repite combinado más tarde.

| Mecánica | Aparece | Vuelve |
|---|---|---|
| Casco: mover una máquina | 1, como juego | 13 y 14, en serio |
| Lanzar lo que haya | 3 | Siempre |
| Tapar y defender | 4 | 13, al reparar la nave |
| Cables y cuadros eléctricos | 5 | 7 y 9 |
| Montar objetos | 5, el localizador | El banco de trabajo |
| Toques de corneta | 6, sin peligro | 7, 9 y 14 |
| Volar y engancharse | 8 | 14 |
| Despertar a alguien | 12 | 14, contra El Rey |

### Que pelear sirva para algo

**La pieza que arrancas es la que aprovechas.** El robot que te costó lleva a la vista lo que te vas a llevar.

| Te cuesta | Te da | Montas | Hace más fácil |
|---|---|---|---|
| Un Podenco | Oreja | Silenciador «La Oreja» | El cuartel en silencio |
| Un R-7 con brazo bueno | Muelle | «Dos por uno», cargador doble | El asalto por la verja |
| Un R-7 sin romperle el ojo | Ojo | Linterna en el arma, mejorada | Todo lo que está a oscuras |
| El nivel de Rafa | Banco de trabajo | El segundo nivel de todo | Todo lo que sigue |
| El encargo de Asun | Reloj de fichar | «El Descanso»: las máquinas paran | La lista del carguero |
| El correo de Luis Mari | Etiquetas | «Etiquetadora»: una máquina se lleva a otra | El guardia que no obedece |
| Las bombonas de la calle | Cuatro tubos | «Las cuatro notas» | La segunda fase de El Rey |

Las mejoras de arma y el banco ya funcionan. «El Descanso», la «Etiquetadora» y «Las cuatro notas» tienen ficha, icono y parte del código, pero no he visto que se consigan hoy en la partida: hay que engancharlos.

**Regla para lo opcional:** nada es relleno. Cada desvío da una herramienta, cuenta algo de alguien o cambia una escena.

---

## 9. Sin trozos sueltos

Hoy cada sitio es una página web distinta. Por eso se apaga y se enciende en otro lado.

**Propuesta:** una página principal que no se cierra nunca. Mientras viajas, el sitio siguiente se carga por detrás y la música y las voces siguen. Casi no toca los sitios ya hechos.

**Hay que probarlo primero**, sobre todo en el móvil, por la memoria. Si no aguanta, el plan B es que la cabina del coche, el camión o la nave siga en pantalla durante la carga.

### Imagen: solo extras

- **Charcos con reflejo** tras la lluvia del acto III. El del capítulo 11 es una escena, no un adorno.
- **Luz ambiente** algo más alta en interiores, para no perderse.
- **Metal con desgaste** según quién es cada uno: Benito, pintura de autobús; El Rey, pulido; tú, el R-7 más barato.
- **La misma calle con tres luces:** noche encendida, mañana con humo y cuarenta días después, mojada.

---

## 10. Cómo se hace, sin rehacer mucho

### Qué se aprovecha

| Se queda casi igual | Se corrige | Se hace nuevo |
|---|---|---|
| Combate y enemigos | Cuartel (parte 5) | La calle de noche y la mañana del desastre |
| Campo de rocas y ganchos | Textos que destapan secretos | Casa de Dave y sótano de Hank |
| Carguero, Lena y la decisión de Hank | La Corona: fases y plantas | Entrada trasera del laboratorio |
| Escena de Mike | Prólogo, para que se entienda | Viajes en coche y camión |
| Luis Mari, Benito y Ovidio | Los encargos, ya enlazados con la historia | Nave del ejército |
| Banco, inventario y albarán | | Modelos de Sarah, John y Lena |

La calle que ya existe contiene la casa de Dave, el bar, el taller y la tienda de Hank: **los capítulos 1, 2, 3, 6, 11 y 12 salen del mismo escenario** con distinta luz y distinta gente.

### Orden

Cada fase termina con algo que puedes jugar y aprobar.

| Fase | Qué se hace | Qué podrás jugar |
|---|---|---|
| **0 · Base** | Proyecto subido. Prueba de la página única | Ir de un sitio a otro sin corte |
| **1 · Cuartel y claridad** | Parte 5 entera, albarán, nombres y cuaderno | El cuartel bien hecho |
| **2 · Conocer a la gente** | Caps. 1 a 4 | La primera hora completa |
| **3 · El motivo** | Caps. 5 y 6, localizador, viajes | Todo el Acto I seguido |
| **4 · La nave equivocada** | Caps. 8 a 10, el ejército y los bucles 2 a 4 | Hasta la vuelta al pueblo |
| **5 · El pueblo** | Caps. 11 y 12, los seis vecinos | El tramo abierto |
| **6 · El final** | Caps. 13 a 15 y los cuatro finales | El juego entero |
| **7 · Pulido** | Charcos, metal, sonido, dificultad, duración | La versión final |

Empiezo por el cuartel porque es lo que peor te supo, no depende de nada y de ahí sale el sigilo de otros dos sitios.

### Para dar una fase por buena

1. Se completa de principio a fin en las tres dificultades, también con mando.
2. No hay ningún negro que no sea un bucle.
3. Una persona que no conoce el juego pasa la prueba de claridad.
4. La duración se mide jugando. Si un tramo se hace largo, se recorta: no se estira para llegar a las horas.

### Lo que puede torcerse

- **El proyecto de trabajo de Larga vida al Rey no está en GitHub**, solo la versión publicada. Sin los escenarios originales no se pueden hacer bien las luces nuevas de la calle. Es lo primero que hay que resolver.
- **Las caras humanas** son lo más caro y lo que peor envejece. Por eso solo cuatro personajes llevan modelo completo; a Okafor y a los soldados los tapa el visor.
- **El pueblo abierto** puede comerse el proyecto. Si hay que recortar, se baja de seis vecinos a cuatro antes de tocar la historia principal.
