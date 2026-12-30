# Catan en Juntamos

La mesa admite **3–4 personas** y sigue las reglas del [juego base de Catan](https://www.catan.com/sites/default/files/2021-06/catan_base_rules_2020_200707.pdf). No incluye expansiones ni escenarios.

## Archivos

| Archivo                     | Qué contiene                                                                                                                       |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `src/games/catan-engine.js` | Reglas. Funciona en el servidor. `s.last` resume la última jugada para los avisos; `cover` deja al anfitrión jugar por un ausente. |
| `src/games/Catan.jsx`       | Mesa: jugadores, paneles de trato, descarte, robo, avisos y hojas.                                                                 |
| `src/games/Island.jsx`      | Tablero en SVG y cálculo de lugares legales. Un color suave y un objeto por terreno.                                               |
| `src/games/Cards.jsx`       | Mano, cartas de desarrollo, tarjeta de costes, dados, piezas y ayuda.                                                              |
| `src/games/drag.js`         | Arrastre con ratón o dedo.                                                                                                         |
| `src/games/catan-art/`      | Cartas recortadas de la foto del dueño (`docs/referencias/materias.png`), que ya no se descarga en la web.                         |

## Cómo se usa la mesa

- **Dados**: el botón de la esquina bota cuando te toca tirar.
- **Construir**: arrastra una pieza desde la madera hasta el tablero (cae en el sitio legal más cercano) o tócala y toca un lugar iluminado. Las piezas claras son las que puedes pagar. Si no puedes, un aviso dice qué falta.
- **Costes**: abre y guarda la tarjeta sobre el mar. Lo que te falta sale apagado. «¿Para qué sirve cada cosa?» lleva a la ayuda completa.
- **Comerciar**: arrastra una carta hasta un rival o hasta el banco. La mesa de tratos se abre con esa carta puesta.
- **Desarrollo**: las cartas compradas están en tu mano, junto a las materias. Tócalas o suéltalas en el tablero.
- **Atrás**: pide deshacer tu última jugada y las que hayan venido después. Tienen que aceptar todos; mientras se decide, la partida espera. Con un «no» no se puede insistir hasta la siguiente jugada. El motor guarda las 12 últimas jugadas (`s.history`, que nunca sale del servidor) y las olvida tras una tirada, un robo o la compra de una carta de desarrollo, para que nadie repita suerte ni vea el mazo.
- **Sin conexión**: si la partida espera a alguien desconectado, el anfitrión ve un botón para jugar lo mínimo por esa persona.

## Funcionalidades implementadas

- Isla variable de 19 terrenos, 54 intersecciones y 72 caminos posibles. Desierto con ladrón desde la preparación, 18 números de producción, distribución de recursos base y números 6/8 no adyacentes.
- Nueve puertos: cuatro genéricos 3:1 y uno 2:1 por recurso. Sus puntos de acceso no se solapan.
- Colocación inicial en serpiente: ida y vuelta, dos poblados y dos caminos por persona; recursos iniciales por el segundo poblado.
- Dos dados, producción simultánea, ciudades con doble producción y banco limitado a 19 cartas de cada recurso. Si falta un recurso para varias personas, no se distribuye; si solo lo reclama una persona, recibe las cartas disponibles.
- Siete: descarte privado y obligatorio de la mitad redondeada hacia abajo para manos superiores a siete. Tras los descartes, traslado del ladrón y robo aleatorio a una persona elegible junto al nuevo terreno. El ladrón bloquea producción.
- Caminos conectados, regla de distancia, poblados y mejoras a ciudad. Límites de 15 caminos, 5 poblados y 4 ciudades. Se impide atravesar edificios rivales.
- Comercio con banco y mejor puerto aplicable. Ofertas de cantidades múltiples entre personas, con aceptación expresa del destinatario y comprobación actualizada de ambas manos. No se permiten regalos ni intercambios del mismo recurso. Solo la persona en turno inicia intercambios; las contraofertas se negocian verbalmente y se reenvía la oferta desde su dispositivo.
- Mazo de 25 cartas: 14 caballeros, 5 puntos de victoria, 2 Monopolio, 2 Abundancia y 2 Construcción de caminos. Una carta activa por turno; compra y uso en turnos distintos, excepto los puntos de victoria. Se puede jugar antes de tirar los dados y regresar después a la fase de tirada.
- Construcción de caminos termina automáticamente al colocar los dos caminos, agotar las piezas o no quedar ninguna prolongación legal. No puede activarse si no hay ni una colocación posible. Si solo queda una pieza, coloca una. No hace falta un botón de pasar para esta acción.
- Abundancia comprueba existencias y obtiene dos cartas, o el total disponible si el banco ya no tiene dos. Monopolio recoge todo el recurso elegido de los rivales.
- Ruta más larga calculada como recorrido sin repetir aristas, incluyendo bucles y cortes por poblados rivales. Mínimo cinco; empates conservan el titular existente, salvo que haya dejado de cumplir el máximo. Mayor ejército desde tres caballeros y transferencia al superarlo.
- Diez puntos durante el propio turno producen victoria inmediata. Los puntos ocultos comprados ese mismo turno cuentan. Tras finalizar se revelan las manos.
- Seguir una partida acabada: cualquiera propone otra meta en el podio (`extend-ask`; metas en `longerGoals`) y tienen que aceptar los demás (`extend-vote`). Se retoma justo donde se quedó, sin poder deshacer lo anterior. Un «no» deja la partida acabada y esa persona ya no puede volver a proponer. El anfitrión puede contar como sí a quien esté desconectado. Al terminar se enseñan las manos: quien siga jugando ya las habrá visto.

## Privacidad, recuperación y controles

El motor funciona en el servidor. `projectCatan(state, viewerId)` elimina el orden del mazo, las manos rivales, los tipos de desarrollo rivales y sus puntos ocultos. Conserva únicamente el tamaño público de cada mano. Las ofertas son públicas como en la mesa y permanecen en el estado para recuperar la negociación al reconectar. Aceptar una oferta vuelve a comprobar los recursos: una oferta obsoleta no fuerza un intercambio ni gasta cartas parcialmente.

La recuperación de sesión y el borrado al terminar se integran en el servidor de salas de la aplicación.

## Adaptaciones y límites conocidos

- Los asientos siguen el orden de entrada a la sala. El servidor tira dos dados por persona para decidir quién empieza; los empates por la puntuación máxima se resuelven repitiendo solo las personas empatadas. Los resultados se muestran en el cuaderno. No existe un selector manual de asientos.
- Se utiliza el modo de comercio y construcción combinados descrito en el reglamento. No hay un modo separado para principiantes.
- El mapa es variable, no el mapa fijo de iniciación ni un editor de escenarios. Los números se reparten de forma aleatoria válida evitando 6/8 contiguos; no se presenta la secuencia de fichas con letras de la caja física.
- No hay bots rivales ni cronómetro de turnos en el producto. La simulación automatizada es exclusivamente una prueba del motor.
- Las pruebas y la revisión visual no equivalen a una certificación exhaustiva de todas las combinaciones posibles del juego. Conviene realizar partidas reales largas adicionales con varios móviles antes de abrir un servicio público.

## Pruebas del motor y revisión anterior

`node --test tests/catan.test.js`: 30 pruebas. Incluyen topología, puertos y distribución; preparación de 3 y 4 personas; transacciones inválidas e inmutabilidad; construcción y costes; producción y escasez; siete, descartes y robo; cartas de desarrollo y restricciones; límites de caminos; rutas interrumpidas; ejército y empates; puntos y privacidad.

La prueba final juega una partida completa legal con tres participantes automáticos desde la colocación inicial hasta una victoria. No inserta recursos ni puntos. Tras cada acción comprueba la conservación de las 95 cartas de recursos y que todas las proyecciones sigan ocultando las manos rivales y el mazo.

La interfaz se probó el 27 de diciembre de 2026 en la compilación de producción con Chromium y Firefox (1366 × 768) y WebKit, el motor de Safari (375 × 667): arrastrar una carretera, mejorar a ciudad, trato por arrastre aceptado por el rival, comprar y jugar desarrollo, siete con descarte, ladrón y robo, sustituir a un desconectado, recargar y ganar.
