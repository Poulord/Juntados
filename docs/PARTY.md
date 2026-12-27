# Trivial, Cartas, Impostor y guías

## Integración

- Trivial y Cartas: `createParty`, `reduceParty` y `projectParty` en `src/games/party-engine.js`. Vista: `PartyGames.jsx`, que abre `Trivial.jsx` o `Cartas.jsx`.
- Impostor: `src/games/impostor-engine.js` e `Impostor.jsx`. Las palabras salen del catálogo de `public/impostor`.
- El banco de preguntas (`trivial-questions.js`) y el mazo (`cartas-mazo.js`) solo los importa el servidor. Están en `server.fs.deny` de `vite.config.js`. El navegador recibe la pregunta en curso, su propia mano y, de `party-public.js`, el tablero y las categorías.
- Los estados llevan `v: 2`. Uno anterior se muestra como partida antigua y el anfitrión puede repartir de nuevo.
- En los tres juegos el anfitrión puede saltar a quien se ha desconectado y bloquea la partida. Quien vuelve se reincorpora con un botón.
- Las guías de El 40 y Camavinga se leen en `src/games/Rules.jsx`. Abrir una guía no inicia una partida ni guarda turnos.

## Trivial

De 2 a 6 jugadores. Tablero propio de 73 casillas: anillo de 42, seis radios de cinco y centro. Se tira el dado, se toca una casilla encendida y se responde. Acertar da otra tirada; fallar pasa el turno. Las seis casillas grandes dan quesito. Con los seis, hay que llegar al centro con el número justo y acertar una pregunta cuyo tema elige el siguiente jugador.

El banco tiene **263 preguntas** (43 o 44 por categoría). Las respuestas se barajan en cada pregunta y la fuente se enlaza al responder. El 27 de diciembre de 2026 se abrió la fuente de cada una y se comprobó que contenía el dato. Casi todas usan un solo artículo de Wikipedia en español, sin segunda fuente independiente. Al ampliar el banco: una sola respuesta posible, nada que caduque y URL abierta de verdad.

## Cartas contra la humanidad

De 3 a 10 jugadores. El anfitrión elige la meta: 3, 5, 7 o 10 puntos. Mazo propio de 62 frases (16 con dos huecos) y 258 respuestas, para adultos. Cada mano tiene siete cartas, que se tocan o se arrastran a la carta negra. El juez voltea las respuestas una a una o todas de golpe, y toda la mesa las ve. Nadie sabe de quién es cada una hasta el fallo. Una vez por partida se puede cambiar la mano entera a cambio de un punto.

## Impostor

De 3 a 10 jugadores. El anfitrión elige uno o dos impostores (dos desde cinco personas), de una a tres pistas por cabeza, cuánto sabe el impostor y las categorías. La ficha solo se ve mientras se mantiene pulsada. Un empate lleva a una segunda votación entre los empatados; si se repite, el impostor escapa. Si le pillan, elige la palabra entre ocho.

| Resultado                        | Puntos                                  |
| -------------------------------- | --------------------------------------- |
| Pillado y no reconoce la palabra | 2 a cada inocente                       |
| Pillado, pero la reconoce        | 2 a cada impostor                       |
| Escapa                           | 3 a cada impostor y 1 a quien le señaló |

La versión de un solo móvil sigue en `public/impostor` y se enlaza al final de la ayuda.

## Guías

**El 40** explica las cinco rondas acumulativas con un ejemplo de cada una. En la última, las reglas anteriores siguen teniendo prioridad sobre los pares. En el 10 se señala y en el 40 se dice exactamente «¡Beben todos!». La guía propone que quien falle empiece de nuevo desde el uno sin perder las normas acumuladas.

**Camavinga** explica cómo contar hasta veinte, inventar una norma al terminar cada vuelta y aplicarla en las siguientes. Incluye una secuencia de ejemplo, ideas para gestos y frases y una variante opcional para los fallos.

## Validación

`node --test tests/party.test.js tests/impostor.test.js` cubre reglas, privacidad de respuestas, manos y roles, saltos por desconexión, estados antiguos y partidas automáticas completas. `tests/platform.test.js` prueba además el servidor real y que el banco y el mazo no se pueden descargar.
