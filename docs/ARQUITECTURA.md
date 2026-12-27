# Arquitectura

- `server/index.js`: Express + Socket.IO. Salas, sesiones, guardado y reparto de estado. No conoce reglas de juegos.
- `server/store.js`: guardado atómico en `.data/rooms.json`.
- `src/games/registry-server.js`: motores disponibles. `src/games/registry-client.js`: vistas.
- `src/App.jsx`: portada, catálogo, sala de espera y marco. `src/Invite.jsx`: QR y enlace. `src/Wheel.jsx`: ruleta. `src/storage.js`: guardado del navegador.
- `src/table.css`: marco común a pantalla completa de una partida (`.table-shell.table-<id>`).

## Añadir un juego

1. `src/games/<id>/engine.js`, módulo puro sin dependencias de navegador ni de Node:

   ```js
   export default { min, max, create(players, opciones, anfitrion), reduce(state, action, playerId, players), project(state, playerId) }
   ```

   - `players` es `[{ id, name }]`. El estado debe ser JSON puro.
   - `reduce` devuelve un estado nuevo y no toca el original. Ante una acción inválida lanza `Error` con un mensaje en español para la persona.
   - `project` quita todo lo que esa persona no debe saber (manos ajenas, mazos, bolas por salir).
   - `state.phase === "finished"` cierra la partida: el resultado queda dos minutos y se borra, salvo que el anfitrión pida revancha (evento `start`).
   - El azar ocurre aquí, nunca en el cliente.
   - **Relojes**: si el motor exporta `wakeAt(state)` y devuelve una hora (ms), el servidor le manda la acción `{ type: "@wake" }` en ese momento. Nadie desde fuera puede enviarla. Se proyecta el tiempo que queda (`quedan`), no la hora, porque el reloj de cada móvil va por libre.

2. `src/games/<id>/View.jsx` exporta por defecto `({ room, act })`. `room = { code, game, host, me, started, players: [{ id, name, online }], state }`, donde `state` ya está proyectado. `act({ type, ... })` envía la acción.
3. `src/games/<id>/style.css` con todas las clases bajo un prefijo propio.
4. `tests/<id>.test.js` con `node --test`.
5. Entrada en `src/catalog.js` con `status: "play"`, y el identificador en la lista de `registry-server.js`.

## Ajustes de la sala

`opciones` en `src/catalog.js`: `[{ id, nombre, defecto, valores: [[valor, texto]] }]`. El anfitrión los cambia en la sala de espera, el servidor comprueba que el valor está en la lista y llegan a `create` como segundo argumento.

## Kit de los juegos nuevos: `src/games/mesa/`

- `base.js`, para el motor: `motor({ min, max, crear, acciones, auto, wakeAt, despierta, proyectar })`. Se encarga de clonar, contar jugadas (`seq`), rechazar acciones desconocidas y de `cover` (el anfitrión juega por quien falta, con lo que devuelva `auto`).
- `Mesa.jsx`, para la vista: barra, asientos, avisos del centro (`avisar`), ayuda, final con podio (`final`), `Encaja` (tablero lo más grande que quepa), `Hoja` (panel), `useCuenta` (cuenta atrás) y `useBorrador` (lo que estabas preparando sobrevive a recargar).
- `sonido.js`: sonidos hechos con el navegador, sin archivos.

Los archivos que un navegador no debe poder pedir en `npm run dev` (respuestas, tarjetas) van en la lista `deny` de `vite.config.js`. Un archivo que la vista importe no puede guardar secretos.

El servidor limita a 80 mensajes cada 10 s por conexión y 16 KB por mensaje.
