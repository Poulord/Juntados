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

Variables opcionales: `PORT` (3000), `DATA_DIR` (`.data`), `ALLOWED_ORIGIN` y, al compilar, `VITE_SERVER_URL` si el servidor vive en otro dominio. Una sola copia del servidor por carpeta de datos.

## Publicar

GitHub Pages solo sirve páginas estáticas: valdría para el catálogo, pero no para las salas. Lo más sencillo es un alojamiento con Node o Docker que sirva todo junto. Hay un `Dockerfile` listo, con los datos en `/app/.data`. Todavía no está publicado en ningún sitio.
