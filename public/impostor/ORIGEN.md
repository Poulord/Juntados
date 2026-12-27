# El Impostor

Juego de deducción en español para 3–10 personas que se pasan un móvil. Incluye reparto privado de roles, pistas configurables, debate cronometrado y votación secreta. Todo el estado se guarda en memoria durante la sesión.

## Ejecutar

Desde la raíz, ejecuta `python3 -m http.server 8000 --directory dist` y abre http://localhost:8000. Vercel sirve el directorio `dist` con la configuración incluida. No hay dependencias ni variables de entorno.

## Ampliar el catálogo
 
Las listas de cultura general viven en `dist/clasicas.js` y se agrupan por una pista común. Comidas contiene platos y alimentos reconocibles. Las categorías de cultura general tienen un catálogo más corto y seleccionado.

`dist/catalogo.js` exporta un array de categorías con identificador único, nombre, icono y entradas `{word, hint}`. Añade entradas directamente o modifica las listas combinables. Las expresiones de varias palabras cuentan como entradas individuales. La selección aleatoria elige primero una categoría con la misma probabilidad para todas y luego una entrada sin repetir dentro de esa sesión hasta agotar su categoría. Mantén las palabras únicas dentro de cada categoría.

## Votación

Cada participante marca tantas personas como impostores haya, excluyéndose a sí mismo. Al cerrar la votación, los puestos con más votos definen la acusación. Un empate en el último puesto necesario deja la ronda empatada.
