# Arquitectura

- `server/index.js`: Express + Socket.IO. Salas, sesiones, guardado y reparto de estado. No conoce reglas de juegos.
- `server/store.js`: guardado atómico en `.data/rooms.json`.
- `src/games/registry-server.js`: motores disponibles. `src/games/registry-client.js`: vistas.
- `src/App.jsx`: portada, catálogo, sala de espera y marco. `src/Invite.jsx`: QR y enlace. `src/Wheel.jsx`: ruleta. `src/storage.js`: guardado del navegador.
- `src/table.css`: marco común a pantalla completa de una partida (`.table-shell.table-<id>`).

## Añadir un juego

1. `src/games/<id>/engine.js`, módulo puro sin dependencias de navegador ni de Node:

   ```js
   export default { min, max, create(players), reduce(state, action, playerId, players), project(state, playerId) }
   ```

   - `players` es `[{ id, name }]`. El estado debe ser JSON puro.
   - `reduce` devuelve un estado nuevo y no toca el original. Ante una acción inválida lanza `Error` con un mensaje en español para la persona.
   - `project` quita todo lo que esa persona no debe saber (manos ajenas, mazos, bolas por salir).
   - `state.phase === "finished"` cierra la partida: el resultado queda dos minutos y se borra, salvo que el anfitrión pida revancha (evento `start`).
   - El azar ocurre aquí, nunca en el cliente. No hay temporizadores en el servidor.

2. `src/games/<id>/View.jsx` exporta por defecto `({ room, act })`. `room = { code, game, host, me, started, players: [{ id, name, online }], state }`, donde `state` ya está proyectado. `act({ type, ... })` envía la acción.
3. `src/games/<id>/style.css` con todas las clases bajo un prefijo propio.
4. `tests/<id>.test.js` con `node --test`.
5. Entrada en `src/catalog.js` con `status: "play"`, y el identificador en la lista de `registry-server.js`.

El servidor limita a 80 mensajes cada 10 s por conexión y 16 KB por mensaje.
