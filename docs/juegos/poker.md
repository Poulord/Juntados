# Póker

Texas Hold'em sin límite, de 2 a 8 personas, solo con fichas ficticias. Motor en `src/games/poker/engine.js`; cartas en `src/games/shared/Francesa.jsx`.

## Reglas aplicadas

- Ajustes del anfitrión: 500, 1000, 2000 o 5000 fichas; ciegas fijas o que suben cada 5, 8 o 12 manos; con o sin recompra.
- Cara a cara, el botón paga la pequeña, habla primero antes del flop y último después.
- Subida mínima: el tamaño de la última subida completa. Un all-in corto no permite volver a subir a quien ya habló, salvo que lo pendiente sume una subida completa.
- Botes laterales por niveles. Se devuelve lo que nadie iguala. En un empate, la ficha suelta va a quien está más cerca, a la izquierda del botón.
- Mejor jugada de cinco entre siete cartas. El as vale también como uno en A-2-3-4-5.
- Gana quien se queda con todo. El anfitrión puede anunciar la última mano; la clasificación ordena por fichas menos lo comprado.

## Decisiones

- La ciega grande avanza siempre a la siguiente persona con fichas, así nadie la paga dos veces seguidas. Cuando alguien cae, el botón o la pequeña pueden repetir (no hay «botón muerto»).
- Todas las manos que llegan al final se enseñan. Las de quien se retira, nunca. Quien gana sin que le igualen puede enseñar la suya.
- La recompra es por la cantidad inicial, sin límite de veces, y solo sin fichas. Con recompra activa, cuando queda una sola persona con fichas cierra el anfitrión, para dar tiempo a recomprar.
- El anfitrión puede resolver el turno de alguien sin conexión (pasa si es gratis; si no, se retira) o marcarlo ausente hasta que vuelva. Sigue pagando ciegas.

## Límites

- Si se desconecta el anfitrión en su turno, nadie puede actuar por él.
- No hay reloj por jugada.
