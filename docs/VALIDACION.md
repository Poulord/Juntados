# Qué se ha probado

27 de diciembre de 2026. Windows, Node 24. Motores: Chromium, Firefox y WebKit (el de Safari).

| Prueba                                                                                                      | Resultado                    |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `npm test`: reglas, jugadas ilegales, secretos, guardado y cientos de partidas automáticas                  | 158 de 158                   |
| Los diez juegos con sala, compilados, en los tres motores a 375×667: abrir, desbordes, errores y recargar   | 30 de 30                     |
| Entrar por la IP de la red con `?sala=` en los tres motores                                                 | Correcto                     |
| Leer el QR de la sala con un decodificador                                                                  | Da la dirección y el código  |
| Se va el anfitrión: otra persona toma el mando                                                              | Correcto (probado con Catan) |
| Catan: construir arrastrando, tratos, banco, desarrollo, siete, ladrón, recarga y victoria en los 3 motores | Correcto                     |
| Trivial (`develop`): los 3 tipos, pista votada y respuesta reclamada, en los 3 motores                      | Correcto                     |
| Catan (`develop`): pedir atrás, aceptar, rechazar y no insistir, en los 3 motores                           | Correcto                     |
| Las 180 preguntas nuevas de Trivial contienen su prueba en la fuente                                        | 180 de 180                   |

El resto de juegos se jugó con clics y toques reales en Chromium y WebKit; el detalle está en la nota de cada uno.

## Segunda tanda (rama `nuevos-juegos`)

| Prueba                                                                                                           | Resultado                     |
| ---------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| `npm test`, con partidas completas automáticas de los trece juegos nuevos                                        | 189 de 189                    |
| Escape room: 300 partidas resueltas con lo que ve el equipo, y 3000 tableros de tuberías                         | Todas tienen solución         |
| Escape room jugado entero con clics, 2 personas, a 1366×768 y 375×667 (Chromium)                                 | Completado en los dos         |
| Tres, cuatro, flota, quién es quién, Stratego, Simon, Tabú, Patata, Verdad y Catan en Chromium, en los 2 tamaños | Sin errores ni desbordes      |
| Escape, Cluedo, Intelect, Trenes, Quién es quién y Stratego: abrir y recargar en WebKit y Firefox a 375×667      | Sin errores ni desbordes      |
| Simon: recargar a media ronda y pedir revancha tras perder                                                       | Correcto (antes hacía perder) |

Tres probadores jugaron Catan y la portada, los juegos de dos y los de grupo. Lo grave que encontraron está corregido: la patata fallaba al elegir pregunta, Simon perdía la partida al recargar y en la revancha, y algunas mesas no cabían en pantalla.

## Lo que no se ha probado

- **Teléfonos físicos.** Todo lo anterior son motores de escritorio con tamaño de móvil.
- Las versiones mínimas reales de cada navegador (Safari 14, Chrome 84, Firefox 80).
- Monopoly completo hasta la bancarrota desde la interfaz: ese final solo lo cubren las pruebas automáticas.
- Bingo con más de seis personas desde la interfaz.
- Cluedo, Intelect y Aventureros al tren jugados hasta el final desde la interfaz: su final solo lo cubren las pruebas automáticas.
- Si el escape room resulta fácil o difícil para quien no conoce la solución.
- El sonido, y jugar con mala conexión.
- Si el humor de las cartas hace gracia.
