# Bingo

Bingo español de 90 bolas, de 2 a 20 personas, con fichas ficticias. Motor en `src/games/bingo/engine.js`.

## Reglas aplicadas

- Cartón de 3×9 con 15 números: cinco por fila y uno o dos por columna, cada uno en su decena (el 90, con los ochenta).
- Se empieza con 100 fichas. Cada cartón cuesta 5 y se llevan de 1 a 3. Sin fichas, la casa invita a uno.
- La línea se lleva el 30 % del bote y el bingo el resto. Solo hay premio para la primera línea.
- Se tacha a mano. El servidor rechaza tachar un número que no ha salido, pero no avisa de los que faltan.
- Al cantar, el servidor comprueba los cartones con las bolas salidas, no con lo tachado. Cantar en falso se anuncia y obliga a esperar otra bola.
- Empate: quien lo tenga puede cantar hasta que salga la bola siguiente (o hasta que se repartan los premios, en el bingo). Se divide por personas; las fichas sueltas van por orden de canto.

## Decisiones

- Si se te pasa una línea y nadie la ha cantado, puedes cantarla más tarde.
- Si alguien canta bingo sin que hubiera línea, se lleva todo el bote. Si salen las 90 bolas y nadie canta, el bote pasa a la partida siguiente.
- El ritmo automático (3, 5 u 8 segundos) lo lleva el dispositivo del anfitrión. Tras una línea espera al menos 7 segundos.
- La voz se activa en cada dispositivo y solo aparece si el navegador la tiene.
- Una persona sin conexión no bloquea la sala: el juego sigue y conserva sus cartones.

## Límites

- Solo el anfitrión saca bolas. Si bloquea el móvil o cambia de aplicación, el automático se frena; si recarga, vuelve a «A mano».
