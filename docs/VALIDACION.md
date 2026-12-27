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

## Lo que no se ha probado

- **Teléfonos físicos.** Todo lo anterior son motores de escritorio con tamaño de móvil.
- Las versiones mínimas reales de cada navegador (Safari 14, Chrome 84, Firefox 80).
- Monopoly completo hasta la bancarrota desde la interfaz: ese final solo lo cubren las pruebas automáticas.
- Bingo con más de seis personas desde la interfaz.
- Si el humor de las cartas hace gracia.
