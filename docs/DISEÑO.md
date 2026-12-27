# Dirección de diseño

Juntamos es un armario lleno de juegos de mesa, no un panel de control. Tiene que dar ganas de tocarlo.

## La web (portada, catálogo, sala de espera, guías)

- **Idea**: cartel de verbena impreso a pocas tintas. Colores planos, contorno negro grueso, sombras duras, figuras recortadas ligeramente torcidas. Cada juego es la **tapa de su caja**, con ilustración propia en SVG, no un emoji en un cuadro.
- **Tintas**: amarillo `#FFC629` (fondo principal), tomate `#EE4B2B`, azul piscina `#2E7DD1`, verde botella `#0F5B45`, rosa chicle `#FF9EC4`, tinta `#17130F`, blanco `#FFFFFF`.
- **Letra**: `Bagel Fat One` para títulos, `Rubik` para el resto. Con alternativa local.
- **Voz**: como habla un colega en un bar. Frases cortas y concretas. Tuteo.

## Los juegos

Cada mesa tiene su mundo (el Catan es mar y madera; el póker, tapete; el bingo, sala de barrio). Comparten comportamiento, no aspecto:

- La mesa cabe en la pantalla sin desplazar la página, en móvil (375×667) y en escritorio.
- Se juega tocando o arrastrando el objeto (carta, ficha, dado), no rellenando formularios. Nada de `<select>`.
- Siempre se ve de quién es el turno y qué puedes hacer ahora. Si algo no se puede, se explica por qué.
- Lo que pasa se anuncia en el centro, breve, sin bloquear el toque.
- Botón de ayuda con reglas y ejemplos dentro de la propia mesa.
- Zonas táctiles de 44 px, foco de teclado visible, `prefers-reduced-motion` respetado y nada que dependa solo del color.

## Lo que delata a una IA y aquí no se usa

- Degradados morados, cristal esmerilado, tarjetas iguales con esquinas redondas y sombra suave.
- Etiquetas pequeñas en mayúsculas espaciadas encima de cada título.
- Emojis o símbolos (✦ ✳ ◈) haciendo de iconos o de adorno.
- Fondo crema con serifa elegante y terracota.
- Frases tipo «Menos X. Más Y», «Sin complicaciones», o tríos de adjetivos.
- Datos de relleno («20 planes disponibles») y pastillas decorativas.
