# Juntamos

Una web en español para encontrar un plan y jugar con amigos, cada uno desde su móvil y sin registro.

El estado del proyecto y qué archivo abrir para cada cosa están en [ESTADO.md](ESTADO.md).

## Jugar

Hace falta Node.js 22 o superior.

```powershell
npm install
npm run jugar
```

1. Abre [http://localhost:3000](http://localhost:3000) en el ordenador, elige una caja y crea la sala.
2. Cada persona escanea el QR con la cámara de su móvil, conectada a la misma Wi-Fi.
3. Quien creó la sala pulsa «Empezar».

Si recargas, vuelves a tu sitio. La partida se borra dos minutos después de terminar, o tras un día sin moverse.

### Si un móvil no entra

- Escribe la dirección entera, con `http://` delante.
- Comprueba que está en la misma Wi-Fi, no con datos.
- Apaga la VPN del ordenador.
- En iPhone: Ajustes → Privacidad → Red local, y activa el navegador que uses.
- En Windows, Node debe tener permiso en el cortafuegos.
- Las Wi-Fi de hoteles, universidades y empresas suelen impedir que los dispositivos se vean. Usa la zona Wi-Fi de un móvil.

## Qué hay

| Tipo                    | Juegos                                                                                                         |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| Con sala                | Catan, Trivial, Monopoly, El Impostor, Cartas contra la humanidad, Uno, Poker, Mus, Bingo, Apuesta de caballos |
| En un solo dispositivo  | Ruleta del grupo, El Impostor original                                                                         |
| Guías                   | El 40, Camavinga, El cinquillo, Tute                                                                           |
| Enlaces con explicación | Pinturillo 2, Gartic Phone, Kahoot                                                                             |
| Esperando reglas        | La palmera, Juego de los DNI, La Puta de Oros ([qué falta](docs/REGLAS_PENDIENTES.md))                         |

Las apuestas son siempre con fichas ficticias.

## Desarrollo

```powershell
npm run dev
npm test
```

Cómo está montado y cómo añadir un juego: [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md). Aspecto: [docs/DISEÑO.md](docs/DISEÑO.md). Qué se ha probado: [docs/VALIDACION.md](docs/VALIDACION.md).

Variables opcionales: `PORT` (3000), `DATA_DIR` (`.data`), `ALLOWED_ORIGIN`, `MAX_ROOMS` (200) y, al compilar, `VITE_SERVER_URL` si el servidor vive en otro dominio. Una sola copia del servidor por carpeta de datos.

## Publicar

GitHub Pages sirve la web, pero no las salas: esas necesitan el servidor de Node. `.github/workflows/pages.yml` pasa las pruebas y compila en `develop` y `github-pages`, y publica al llegar a `main`.

1. En GitHub: Settings → Pages → Source → «GitHub Actions». La web saldrá en `https://poulord.github.io/Juntados/` con las guías, la ruleta, los enlaces y El Impostor de un solo móvil.
2. Salas: en [Render](https://dashboard.render.com), New → Blueprint, y elige este repositorio. `render.yaml` ya lo trae todo: servidor gratis en Fráncfort, web permitida y máximo de 40 salas. En otro alojamiento, usa el `Dockerfile` con `ALLOWED_ORIGIN=https://poulord.github.io`.
3. En GitHub: Settings → Secrets and variables → Actions → Variables, crea `SERVER_URL` con la dirección `https://` del servidor y vuelve a lanzar el flujo.

En el plan gratis de Render, el servidor se duerme tras 15 minutos sin nadie y tarda cerca de un minuto en despertar. Al dormirse, reiniciarse o actualizarse se pierden las partidas.

Ese mismo servidor también sirve la web entera por su cuenta, sin Pages.
