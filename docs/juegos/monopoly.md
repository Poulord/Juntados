# El Casero (`monopoly`)

Juego de comprar, alquilar y arruinar para 2–6. Usa las reglas conocidas del género, pero el nombre en la mesa, el recorrido, los precios, las cartas, las fichas y los dibujos son propios.

## Reglas aplicadas

- 40 casillas: 22 calles en 8 ciudades, 4 estaciones, 2 servicios, 2 impuestos, 6 de carta y 4 esquinas. 1500 € iniciales y 200 € por la Salida.
- Dobles repiten; el tercero lleva a la cárcel. Se sale con 50 €, carta o dobles (sin repetir turno). Al tercer fallo se paga y se mueve.
- Calle libre: compra o subasta abierta desde 1 €. Quien pasa no vuelve; quien no puede superar la puja ni vendiéndolo todo queda fuera solo.
- Alquiler doble con la ciudad completa sin edificar; estaciones 25/50/100/200; servicios ×4/×10.
- Edificar por igual, 32 casas y 12 hoteles, venta a mitad. Hipoteca a mitad y 10 % al levantarla.
- Tratos con dinero, títulos y cartas de cárcel. Se vuelven a comprobar al aceptar. Lo hipotecado paga el 10 % al cambiar de manos. Sin calles de grupos con edificios.
- Deuda: se vende, hipoteca o trata antes de pagar. Solo se quiebra si ni vendiéndolo todo llega. Todo pasa al acreedor o, si es el banco, a subasta.
- Opciones: hasta la ruina o 10/20/30 rondas (gana el mayor patrimonio, con empates); bote del parking, apagado de inicio.

## Decisiones

- La tabla de precios y alquileres es propia, en la escala habitual del género: `board.js`.
- Se edifica solo en el propio turno; hipotecar, vender y tratar, en cualquiera. Si faltan casas, las toma quien construye antes: no hay subasta de edificios.
- Quien hereda hipotecas paga el 10 % al recibirlas y otro 10 % al levantarlas.
- Si una carta obliga a pagar a varias personas y no llega, se liquida en orden de mesa.
- El anfitrión puede tirar, pasar, subastar, rechazar, pagar o retirar a otra persona. El motor no sabe quién está conectado: la vista solo lo ofrece con gente sin conexión.

## Límites

- Si se va el anfitrión, nadie actúa por él.
- Sin temporizadores: una subasta espera a que todos pujen o pasen.
