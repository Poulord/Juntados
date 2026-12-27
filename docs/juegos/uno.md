# Uno

De 2 a 8 personas, baraja de 108 cartas con dibujo propio. Motor en `src/games/uno/engine.js`.

## Reglas aplicadas

- Siete cartas por persona. Se echa una que coincida en color, número o dibujo; los comodines valen siempre.
- **+2, salta, cambio de sentido**: los habituales. Con dos personas, el cambio de sentido salta a la otra. Los +2 y +4 no se acumulan.
- **+4**: solo es legal si no tienes el color vigente (tener el mismo número no lo impide). Se puede echar de farol. Quien lo recibe acepta (roba 4 y pierde el turno) o desafía: si era farol, roba 4 quien lo echó y el desafiante juega; si no, roba 6 y pierde el turno. El desafiante ve la mano del otro hasta la jugada siguiente.
- **Robar**: una carta, aunque se pudiera jugar. Si pega, se echa esa o se pasa; si no pega, el turno pasa solo.
- **¡Uno!**: se canta con dos cartas en tu turno o al quedarte con una. Hasta que actúe el siguiente, cualquiera puede pillar a quien no lo cantó: roba 2.
- **Primera carta**: salta, cambio y +2 se aplican a quien empezaba; con comodín, elige color; un +4 vuelve al mazo.
- **Puntos**: números por su valor, acciones 20, comodines 50. Meta de 100, 200 (por defecto), 300 o 500, o una sola ronda.
- Si se acaba el mazo se baraja el descarte, salvo la última carta.

## Decisiones

- Si la última carta es +2 o +4, el siguiente roba antes de contar puntos. Ese +4 no se puede desafiar: sin más cartas, siempre es legal.
- Cualquiera puede pulsar «Otra ronda».
- El anfitrión puede saltar el turno de alguien sin conexión o marcarlo como ausente: se le salta sin robar, aunque le siguen afectando los +2 y +4. Al volver pulsa «Ya he vuelto».

## Límites

- Si quien se desconecta es el anfitrión y le toca, nadie puede saltarlo.
- No hay variantes caseras (acumular, intercambiar manos con el 7 y el 0).
