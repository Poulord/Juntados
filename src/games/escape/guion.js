// Pistas y textos que dan soluciones. Solo servidor.
export const PALABRAS = ["MAREA", "PERLA", "BARCO", "CORAL", "RADAR", "ARPON"];
// Una entrada del cuaderno por letra. La primera letra es la que cuenta.
export const DIARIO = {
  A: [
    "Ayer volvió la gaviota coja. Ya come de mi mano.",
    "Arreglé la gotera. Ahora gotea al lado.",
  ],
  B: ["Buen día para no hacer nada. Lo aproveché entero."],
  C: ["Como siempre, el gato ha dormido más que yo."],
  E: ["El cartero dice que esto queda lejos. Lejos de qué."],
  L: ["Llovió hacia arriba. El viento, supongo."],
  M: ["Me he quedado sin café. Situación crítica."],
  N: ["Nadie en el muelle. Nadie en la radio. Qué gusto."],
  O: ["Otra vez sardinas. El gato, encantado."],
  P: ["Pinté la barandilla de blanco y a mí también."],
  R: [
    "Remendé las botas con una lata. Suenan al andar.",
    "Ruido raro en las máquinas. Le he subido el volumen a la radio.",
  ],
  D: ["Domingo. O martes. En el faro da igual."],
};
export const FAROS = [
  "Punta Perdida",
  "Cabo Bronca",
  "Isla Siesta",
  "Roca del Cura",
];
// Tres ayudas por acertijo: orientar, concretar y casi resolver.
export const PISTAS = {
  cajon: {
    nombre: "El cajón con candado",
    ayudas: () => [
      "El candado pide tres números. En la nevera hay algo con tres dibujos.",
      "Cada dibujo de la postal también está en los azulejos, con unos puntos debajo.",
      "Cuenta los puntos del azulejo de cada dibujo, en el orden de la postal, de izquierda a derecha.",
    ],
  },
  rejilla: {
    nombre: "La llave de la rejilla",
    ayudas: () => [
      "La llave es de hierro y no te cabe la mano. ¿Qué atrae el hierro?",
      "En la nevera hay un imán con forma de pulpo, y junto a la puerta, una cuerda.",
      "En el inventario, toca el imán y luego la cuerda para unirlos. Usa el resultado en la rejilla.",
    ],
  },
  gato: {
    nombre: "El gato que no se mueve",
    ayudas: () => [
      "Ese gato está tumbado encima de algo, y solo se levanta por comida.",
      "En la despensa hay una lata, pero hace falta un abrelatas. Mira en el escritorio de Anselmo.",
      "Une la lata y el abrelatas en el inventario y dale las sardinas al gato.",
    ],
  },
  radio: {
    nombre: "La radio",
    ayudas: () => [
      "Sin pila no suena. Hay algo parado en la cocina que ya no la necesita.",
      "Lee la nota pegada a la radio: la frecuencia tiene que ver con el reloj de la cocina.",
      "Pon la hora a la que se paró el reloj: si marca las 4:35, sintoniza 4.35.",
    ],
  },
  baul: {
    nombre: "El baúl de las cinco letras",
    ayudas: () => [
      "Grabado en la tapa pone «Lo primero de cada día». Anselmo escribía todos los días.",
      "Fíjate en la primera letra de cada página del cuaderno. Y en las fechas.",
      "Ordena las cinco páginas por fecha y lee la primera letra de cada una.",
    ],
  },
  farol: {
    nombre: "La sala a oscuras",
    ayudas: () => [
      "Con la linterna del móvil ves un poco, pero así no se trabaja.",
      "Hay un farol colgado en la pared de la izquierda.",
      "Las cerillas del cajón de la cocina encienden el farol.",
    ],
  },
  tubos: {
    nombre: "Las tuberías del gasoil",
    ayudas: () => [
      "El gasoil entra por arriba a la izquierda y tiene que salir por abajo a la derecha.",
      "Toca un tubo para girarlo. Se tiñe hasta donde llega el gasoil.",
      "Ve desde la entrada, tubo a tubo. No hace falta usarlos todos.",
    ],
  },
  valvulas: {
    nombre: "Las cuatro válvulas",
    ayudas: () => [
      "Hay que abrirlas en orden. Alguien que navega por aquí se lo sabe de memoria.",
      "El capitán del Santa Rita lo canta por la radio del cuarto.",
      "Sintoniza la radio, apunta los cuatro colores y toca las válvulas en ese orden.",
    ],
  },
  palancas: {
    nombre: "El cuadro de palancas",
    ayudas: () => [
      "Primero necesita un fusible. Luego, las palancas van como dice la nota: «Como el cuadro, pero en el espejo».",
      "El cuadro del cuarto tiene seis banderas, unas arriba y otras abajo. El espejo cambia izquierda por derecha.",
      "Lee las banderas del cuadro de derecha a izquierda y copia eso en las palancas de izquierda a derecha.",
    ],
  },
  lente: {
    nombre: "Los anillos de la lente",
    ayudas: () => [
      "Por el ventanal se ven tres constelaciones. En el cuarto hay un mapa del cielo.",
      "El mapa empareja cada constelación con un símbolo. Los anillos van de fuera a dentro.",
      "La de la izquierda es el anillo de fuera; la del centro, el de en medio; la de la derecha, el de dentro.",
    ],
  },
  bombilla: {
    nombre: "La lámpara vacía",
    ayudas: () => [
      "Falta la bombilla. Anselmo guardaba la de repuesto bajo llave.",
      "Está en el baúl del cuarto.",
      "Coge la bombilla del inventario y úsala en la lámpara.",
    ],
  },
  senal: {
    nombre: "La señal al barco",
    ayudas: () => [
      "Cada faro tiene su forma de parpadear. En la placa están las de la zona.",
      "Este es el faro de Punta Perdida. Busca su línea en la placa.",
      "Repite esa línea en el pulsador: punto es destello corto y raya es destello largo.",
    ],
  },
};
