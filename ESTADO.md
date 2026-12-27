---
tipo: estado
tags: [proyecto, juegos, memoria]
actualizado: 2026-12-27
---

# Estado de Juntamos

Memoria del proyecto. **Léela antes que el código**: dice qué hay, qué falta y qué archivo abrir para cada cosa. Actualízala al terminar cualquier trabajo.

## En una frase

Web en español para jugar con amigos, cada uno con su móvil y sin registro. Diez juegos con sala, una ruleta, cuatro guías, tres enlaces y tres juegos a la espera de reglas.

## Rutas: qué abrir para cada tarea

No leas la carpeta entera. Abre la nota y, si hace falta, el archivo.

| Quiero tocar…                       | Nota                                               | Código                                                                          |
| ----------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------- |
| Añadir un juego nuevo               | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]          | `src/games/registry-server.js`, `src/catalog.js`, copiar la forma de `uno/`     |
| Aspecto general                     | [[Personal/Kahoot_Pro/docs/DISEÑO]]                | `src/styles.css`, `src/home/`                                                   |
| Portada, catálogo, sala de espera   | [[Personal/Kahoot_Pro/docs/DISEÑO]]                | `src/App.jsx`, `src/home/`, `src/catalog.js`                                    |
| QR y enlace para entrar             |                                                    | `src/Invite.jsx`                                                                |
| Salas, conexión, guardado           | [[Personal/Kahoot_Pro/docs/ARQUITECTURA]]          | `server/index.js`, `server/store.js`                                            |
| Barra superior durante la partida   |                                                    | `src/table.css`                                                                 |
| Catan                               | [[Personal/Kahoot_Pro/docs/CATAN]]                 | `src/games/catan-engine.js`, `Catan.jsx`, `Island.jsx`, `catan-pieces.jsx` (piezas y objetos), `Cards.jsx`, `catan.css` |
| Trivial                             | [[Personal/Kahoot_Pro/docs/PARTY]]                 | `src/games/party-engine.js`, `Trivial.jsx`, `trivial-questions.js`, `trivial-nuevas.js`, `trivial-texto.js`              |
| Cartas contra la humanidad          | [[Personal/Kahoot_Pro/docs/PARTY]]                 | `src/games/party-engine.js`, `Cartas.jsx`, `cartas-mazo.js`                     |
| El Impostor                         | [[Personal/Kahoot_Pro/docs/PARTY]]                 | `src/games/impostor-engine.js`, `Impostor.jsx`                                  |
| Uno                                 | [[Personal/Kahoot_Pro/docs/juegos/uno]]            | `src/games/uno/`                                                                |
| Poker                               | [[Personal/Kahoot_Pro/docs/juegos/poker]]          | `src/games/poker/`                                                              |
| Bingo                               | [[Personal/Kahoot_Pro/docs/juegos/bingo]]          | `src/games/bingo/`                                                              |
| Mus                                 | [[Personal/Kahoot_Pro/docs/juegos/mus]]            | `src/games/mus/`                                                                |
| Apuesta de caballos                 | [[Personal/Kahoot_Pro/docs/juegos/caballos]]       | `src/games/caballos/`                                                           |
| Monopoly («El Casero»)              | [[Personal/Kahoot_Pro/docs/juegos/monopoly]]       | `src/games/monopoly/`                                                           |
| Ruleta                              | [[Personal/Kahoot_Pro/Ju8ego Ruleta Overwatch]]    | `src/Wheel.jsx`                                                                 |
| El 40, Camavinga, cinquillo, tute   | [[Personal/Kahoot_Pro/Explicación de los juegos]]  | `src/games/Rules.jsx`                                                           |
| Baraja española o francesa          |                                                    | `src/games/shared/`                                                             |
| Arrastrar cosas                     |                                                    | `src/games/drag.js` (lo usan Catan, Uno y Poker)                                |

Cada juego tiene su prueba en `tests/<juego>.test.js`. Trivial y Cartas están en `tests/party.test.js`.

**No abrir**: `node_modules`, `node_modules-interrupted`, `dist`, `.data`, `.playwright-cli`, `output`, `package-lock.json`.

## Comandos

- `npm run jugar`: compila y arranca. **Es el que hay que usar para jugar con móviles.**
- `npm run dev`: para programar.
- `npm test`: todas las pruebas (unos 7 s).
- `node scripts/comprobar-preguntas.mjs`: abre en Wikipedia la fuente de las preguntas nuevas de Trivial.

## Git

Repositorio **público**: https://github.com/Poulord/Juntados. `main` es la versión original que el dueño quiere conservar; los cambios van en `develop`. No fusionar en `main` sin que lo pida. Los commits usan el correo privado de GitHub (`…@users.noreply.github.com`), configurado solo en esta carpeta. `docs/referencias/` (la foto original) no se sube.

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
- Acceso desde otros navegadores: ver abajo.
- Si el anfitrión se va 45 segundos, otra persona conectada toma el mando. El anfitrión puede jugar por quien se desconecte.

## Acceso desde otros navegadores

Al dueño solo le abrió en «el de Google», no en Chrome ni Safari. **La causa exacta no se pudo reproducir.** Lo que se cambió:

- `npm run jugar` sirve la versión compilada para Safari 14, Chrome 84 y Firefox 80 en adelante. `npm run dev` envía código moderno sin compilar y no sirve para jugar.
- QR y enlace con `http://` delante, para no depender de cómo interprete la dirección cada navegador.
- Un archivo antiguo da error 404 en vez de una página en blanco.

Funciona en Chromium, Firefox y WebKit entrando por la IP de la red. Si aún falla en un móvil real, mirar en este orden: misma Wi-Fi, la VPN del ordenador (ProtonVPN estaba activa), permiso «Red local» de Chrome en iPhone, redes públicas que aíslan los dispositivos.

## Pendiente

1. Probar con móviles de verdad.
2. Reglas de La palmera, Juego de los DNI y La Puta de Oros: [[Personal/Kahoot_Pro/docs/REGLAS_PENDIENTES]].
3. Publicarlo. GitHub Pages no puede tener las salas: hace falta un alojamiento con Node. Hay `Dockerfile`.
4. Nombre definitivo. «Juntamos» es provisional. Si se publica, revisar el uso de marcas (Catan, Uno, Monopoly, Trivial) y el arte de las cartas de Catan, que sale de una foto del juego real y ya está en el repositorio público.

Detalle de lo probado: [[Personal/Kahoot_Pro/docs/VALIDACION]].
