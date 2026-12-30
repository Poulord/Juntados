---
tipo: estado
tags: [proyecto, juegos, memoria]
actualizado: 2026-12-30
---

# Estado de Juntamos

Memoria del proyecto. **Léela antes que el código**: dice qué hay, qué falta y qué archivo abrir para cada cosa. Actualízala al terminar cualquier trabajo.

## En una frase

Web en español para jugar con amigos, cada uno con su móvil y sin registro. Veintitrés juegos con sala, una ruleta, siete guías, tres enlaces y cinco cajas precintadas (dos sin reglas y tres aplazadas).

## Rutas: qué abrir para cada tarea

No leas la carpeta entera. Abre la nota y, si hace falta, el archivo.

| Quiero tocar…                                               | Nota                                                              | Código                                                                                                                  |
| ----------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Añadir un juego nuevo                                       | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]                         | `src/games/registry-server.js`, `src/catalog.js`, copiar la forma de `quien/` (usa el kit de `mesa/`)                   |
| Aspecto general                                             | [[Personal/Kahoot_Pro/docs/DISEÑO]]                               | `src/styles.css`, `src/home/`                                                                                           |
| Portada, catálogo, sala de espera                           | [[Personal/Kahoot_Pro/docs/DISEÑO]]                               | `src/App.jsx`, `src/home/`, `src/catalog.js`                                                                            |
| Publicar en GitHub Pages                                    | README, «Publicar»                                                | `.github/workflows/pages.yml`, `src/servidor.js`                                                                        |
| QR y enlace para entrar                                     |                                                                   | `src/Invite.jsx`                                                                                                        |
| Salas, conexión, guardado                                   | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]                         | `server/index.js`, `server/store.js`                                                                                    |
| Barra superior durante la partida                           |                                                                   | `src/table.css`                                                                                                         |
| Catan                                                       | [[Personal/Kahoot_Pro/docs/CATAN]]                                | `src/games/catan-engine.js`, `Catan.jsx`, `Island.jsx`, `catan-pieces.jsx` (piezas y objetos), `Cards.jsx`, `catan.css` |
| Trivial                                                     | [[Personal/Kahoot_Pro/docs/PARTY]]                                | `src/games/party-engine.js`, `Trivial.jsx`, `trivial-questions.js`, `trivial-nuevas.js`, `trivial-texto.js`             |
| Cartas contra la humanidad                                  | [[Personal/Kahoot_Pro/docs/PARTY]]                                | `src/games/party-engine.js`, `Cartas.jsx`, `cartas-mazo.js`                                                             |
| El Impostor                                                 | [[Personal/Kahoot_Pro/docs/PARTY]]                                | `src/games/impostor-engine.js`, `Impostor.jsx`                                                                          |
| Uno                                                         | [[Personal/Kahoot_Pro/docs/juegos/uno]]                           | `src/games/uno/`                                                                                                        |
| Poker                                                       | [[Personal/Kahoot_Pro/docs/juegos/poker]]                         | `src/games/poker/`                                                                                                      |
| Bingo                                                       | [[Personal/Kahoot_Pro/docs/juegos/bingo]]                         | `src/games/bingo/`                                                                                                      |
| Mus                                                         | [[Personal/Kahoot_Pro/docs/juegos/mus]]                           | `src/games/mus/`                                                                                                        |
| Apuesta de caballos                                         | [[Personal/Kahoot_Pro/docs/juegos/caballos]]                      | `src/games/caballos/`                                                                                                   |
| Monopoly («El Casero»)                                      | [[Personal/Kahoot_Pro/docs/juegos/monopoly]]                      | `src/games/monopoly/`                                                                                                   |
| Marco común de los juegos nuevos                            | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]                         | `src/games/mesa/` (barra, asientos, avisos, ayuda, final, sonido)                                                       |
| Tres y cuatro en raya                                       | [[Personal/Kahoot_Pro/docs/juegos/nuevos]]                        | `src/games/raya/` (común), `tres/`, `cuatro/`                                                                           |
| Hundir la flota, Quién es quién, Stratego                   | [[Personal/Kahoot_Pro/docs/juegos/nuevos]]                        | `src/games/flota/`, `quien/`, `stratego/`                                                                               |
| Simon, Tabú, Patata, Verdad o reto                          | [[Personal/Kahoot_Pro/docs/juegos/nuevos]]                        | `src/games/simon/`, `tabu/`, `patata/`, `verdad/` (textos en `tarjetas.js`)                                             |
| Cluedo, Intelect, Aventureros al tren                       | [[Personal/Kahoot_Pro/docs/juegos/nuevos]]                        | `src/games/cluedo/` (`caso.js`), `intelect/` (`letras.js`), `trenes/` (`mapa.js`)                                       |
| Escape room                                                 | [[Personal/Kahoot_Pro/docs/ESCAPE_ROOM_SOLUCION]] (destripa todo) | `src/games/escape/`: `engine.js`, `guion.js` (secreto), `Escenas.jsx`, `Cerca.jsx`                                      |
| Tapas de las cajas                                          |                                                                   | `src/home/tapas.jsx`, `tapas-nuevas.jsx`                                                                                |
| Ajustes de la sala (puntos, tiempo…)                        | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]                         | `opciones` en `src/catalog.js`, `src/home/Sala.jsx`                                                                     |
| Ruleta                                                      | [[Personal/Kahoot_Pro/Ju8ego Ruleta Overwatch]]                   | `src/Wheel.jsx`                                                                                                         |
| El 40, Camavinga, cinquillo, tute, escalera, palmera, Furor | [[Personal/Kahoot_Pro/Explicación de los juegos]]                 | `src/games/Rules.jsx`                                                                                                   |
| Baraja española o francesa                                  |                                                                   | `src/games/shared/`                                                                                                     |
| Arrastrar cosas                                             |                                                                   | `src/games/drag.js` (lo usan Catan, Uno y Poker)                                                                        |

Cada juego tiene su prueba en `tests/<juego>.test.js`. Trivial y Cartas están en `tests/party.test.js`; los de la segunda tanda, en `tests/mesa.test.js`, y el escape room en `tests/escape.test.js`.

**No abrir**: `node_modules`, `node_modules-interrupted`, `dist`, `.data`, `.playwright-cli`, `output`, `package-lock.json`.

## Comandos

- `npm run jugar`: compila y arranca. **Es el que hay que usar para jugar con móviles.**
- `npm run dev`: para programar.
- `npm test`: todas las pruebas (unos 15 s).
- `node scripts/comprobar-preguntas.mjs`: abre en Wikipedia la fuente de las preguntas nuevas de Trivial.

## Git

Repositorio **público**: https://github.com/Poulord/Juntados. `main` es la versión original que el dueño quiere conservar; los cambios van en `develop`. Cada tanda de trabajo va en su propia rama, con commits pequeños: ahora mismo `nuevos-juegos`, salida de `develop` y **sin fusionar**. No fusionar en `main` ni en `develop` sin que lo pida. Los commits y los push se hacen desde el terminal del dueño, con su usuario. Los commits usan el correo privado de GitHub (`…@users.noreply.github.com`), configurado solo en esta carpeta. `docs/referencias/` (la foto original) no se sube.

## Decisiones del dueño

- Los juegos marcados «Exp» en [[Personal/Kahoot_Pro/MVP]] son **solo explicación con ejemplos**. Sin contadores ni partida.
- Los juegos con sala deben ser gráficos: cartas en la mano, arrastrar, dados que se pulsan, avisos en el centro, ayuda aparte.
- Que no parezca una interfaz hecha por una IA: original y divertida.
- Apodo y código de sala. Sin cuentas, sin historial, sin administración. La partida sobrevive a recargar y se borra al terminar.
- Todo en español y gratis. El Kahoot propio va en otro proyecto; no fusionarlo todavía.
- El 40: las normas antiguas mandan sobre las nuevas.

## Hecho (27 de diciembre de 2026)

- Portada nueva, guías, ruleta y sala de espera con QR.
- Catan con interfaz de mesa. Uno, Poker, Mus, Bingo, Caballos y Monopoly nuevos. Trivial, Cartas e Impostor rehechos.
- En `develop`: Catan con «Atrás» por votación, tablero de colores suaves con un objeto por terreno y piezas con volumen. Trivial con 443 preguntas de tres tipos (cuatro opciones, verdadero o falso, escribir), pistas que aprueban los demás y respuestas escritas que la mesa puede dar por buenas.
- En `nuevos-juegos`: Catan con las cartas de desarrollo usadas a la vista, puntos para ganar a elegir (5, 7, 9 o 10) y podio final. Tres categorías nuevas (En equipo, De campamento, De la tele). Trece juegos con sala: Stratego, Aventureros al tren, Cluedo, Intelect, Simon, Tabú, Quién es quién, Hundir la flota, Tres en raya, Cuatro en raya, Patata caliente, Verdad o reto y Escape room. Tres guías: La escalera, La palmera y Furor.
- 30-12-2026, en `develop`: una partida acabada de Catan puede seguir con más puntos si acepta toda la mesa, y en Aventureros al tren el panel de billetes se recoge («Ver el mapa») a una tira que no tapa nada y dibuja los destinos marcados.
- Acceso desde otros navegadores: ver abajo.
- Si el anfitrión se va 45 segundos, otra persona conectada toma el mando. El anfitrión puede jugar por quien se desconecte.

## Acceso desde otros navegadores

Al dueño solo le abrió en «el de Google», no en Chrome ni Safari. **La causa exacta no se pudo reproducir.** Lo que se cambió:

- `npm run jugar` sirve la versión compilada para Safari 14, Chrome 84 y Firefox 80 en adelante. `npm run dev` envía código moderno sin compilar y no sirve para jugar.
- QR y enlace con `http://` delante, para no depender de cómo interprete la dirección cada navegador.
- Un archivo antiguo da error 404 en vez de una página en blanco.

Funciona en Chromium, Firefox y WebKit entrando por la IP de la red. Si aún falla en un móvil real, mirar en este orden: misma Wi-Fi, la VPN del ordenador (ProtonVPN estaba activa), permiso «Red local» de Chrome en iPhone, redes públicas que aíslan los dispositivos.

## Pendiente

### Juegos sin desarrollar

| Juego            | Estado                                                  | Dónde están las reglas                                                             |
| ---------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Pasapalabra      | Aplazado por el dueño (los de la tele «consumen mucho») | [[Personal/Kahoot_Pro/Nuevos Juegos - Guia de normas y funcionamiento]], concursos |
| Cifras y letras  | Aplazado por el dueño                                   | La misma guía                                                                      |
| Party & Co.      | Aplazado por el dueño                                   | La misma guía                                                                      |
| Juego de los DNI | Faltan las reglas                                       | [[Personal/Kahoot_Pro/docs/REGLAS_PENDIENTES]]                                     |
| La Puta de Oros  | Faltan las reglas                                       | [[Personal/Kahoot_Pro/docs/REGLAS_PENDIENTES]]                                     |

Los cinco salen en la portada como cajas precintadas. Para abrir una: motor, vista, prueba, `status: "play"` en el catálogo y tapa propia en `tapas-nuevas.jsx`.

### Lo demás

1. Probar con móviles de verdad.
2. Publicado el 30-12-2026: web en GitHub Pages (`https://poulord.github.io/Juntados/`) y servidor de salas en Render Free (`https://juntados.onrender.com`), los dos desde `main`. La web sabe dónde está el servidor por la variable `SERVER_URL` de GitHub Actions. En GitHub, «Source» debe ser «GitHub Actions»: con «Deploy from a branch» sale el código sin compilar.
   - Decidido: un solo repositorio para web y servidor (comparten 18 archivos).
   - Hecho: límite de salas (`MAX_ROOMS`), avisos de «despertando las salas» y borrador de `render.yaml`. Probado con web y servidor en direcciones distintas.
   - Medido en el PC del dueño, con Uno de 4: 100 personas a la vez, 6 % de un núcleo, 77 MB y 5 ms de respuesta; 240 personas, 15 %, 104 MB y 6 ms.
   - Alojamientos comparados el 30-12-2026 (nadie los ha probado aún; las capacidades son estimaciones):
     - Render Free: Fráncfort, 0,1 CPU, 512 MB, 5 GB al mes. Listo con `render.yaml`. Se duerme a los 15 min y pierde las partidas al dormirse o reiniciarse. Unas 50 personas a la vez.
     - Railway Free: 5 $ de uso al mes sin tarjeta, 1 vCPU, 0,5 GB y disco de 0,5 GB que conserva las partidas. Unas 200 a la vez. No deja elegir región y su soporte dice que en Europa no despliega de 8 a 20 h. Habría que quitar `VOLUME` del `Dockerfile`.
     - Descartados: Fly.io y Northflank (piden tarjeta), Cloud Run (cobra por conexión abierta), Oracle (retira máquinas ociosas), Cloudflare (reescribir la conexión), Vercel y Netlify (sin conexiones largas).
     - Cambiar de uno a otro es cambiar `SERVER_URL`. A partir de unas 100 personas, guardar por sala en Redis o Postgres; varias copias del servidor, solo pasadas las 1.000.
   - Probado en la web publicada: dos navegadores juegan un Tres en raya entero. Uno de 4 contra Render: 60 jugadas, mediana 217 ms, máximo 599 ms (quizá con VPN).
   - Revisado el 30-12-2026: ni claves, ni `.env`, ni datos personales en el repositorio o su historial. Los secretos van en Render o en GitHub Secrets, nunca en el código ni en variables `VITE_`.
   - Falta: probar con móviles y con el servidor dormido.
   - Ojo: las salas se guardan en un archivo local. Donde el disco no sea permanente, un reinicio borra las partidas.
3. Nombre definitivo. «Juntamos» es provisional. Si se publica, revisar el uso de marcas (Catan, Uno, Monopoly, Trivial, Cluedo, Stratego, Tabú, Simon…) y el arte de las cartas de Catan, que sale de una foto del juego real y ya está en el repositorio público.
4. Más tarjetas de Verdad o reto: hay 18 por tipo y nivel, y en partidas largas se repiten.
5. La letra de los títulos se pide a Google. Para jugar sin internet habría que incluirla en la app.

Detalle de lo probado: [[Personal/Kahoot_Pro/docs/VALIDACION]].
