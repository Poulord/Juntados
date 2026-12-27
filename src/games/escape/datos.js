// Lo que puede saber cualquiera: nombres, objetos y figuras. Las soluciones las sortea el motor.
export const SALAS = {
  cocina: "La cocina",
  cuarto: "El cuarto de Anselmo",
  maquinas: "La sala de máquinas",
  linterna: "La linterna del faro",
};
export const OBJETOS = {
  iman: {
    nombre: "Imán de nevera",
    texto: "Un pulpo muy feo, pero agarra que da gusto.",
  },
  cuerda: { nombre: "Cuerda fina", texto: "Tres metros de cuerda de pescar." },
  anzuelo: {
    nombre: "Imán con cuerda",
    texto: "Una caña de pescar para cosas de hierro.",
  },
  llave: {
    nombre: "Llave pequeña",
    texto: "Lleva una etiqueta: «Mi cuarto. No entrar».",
  },
  pila: { nombre: "Pila", texto: "Le queda algo de vida." },
  lata: {
    nombre: "Lata de sardinas",
    texto: "Cerrada. No tiene anilla, qué fastidio.",
  },
  abrelatas: { nombre: "Abrelatas", texto: "Oxidado, pero corta." },
  sardinas: { nombre: "Sardinas abiertas", texto: "Huele a puerto en agosto." },
  manivela: { nombre: "Manivela", texto: "De hierro, con un hueco cuadrado." },
  cerillas: { nombre: "Cerillas", texto: "De un bar que cerró hace años." },
  fusible: {
    nombre: "Fusible",
    texto: "Estaba debajo del gato. Está calentito.",
  },
  bombilla: {
    nombre: "Bombilla del faro",
    texto: "Enorme. Ni se te ocurra soltarla.",
  },
};
// Símbolos de los azulejos y de los anillos de la lente.
export const SIMBOLOS = [
  "ancla",
  "pez",
  "gaviota",
  "barco",
  "concha",
  "cangrejo",
];
export const COLORES = {
  roja: "#EE4B2B",
  azul: "#2E7DD1",
  verde: "#2FA36B",
  amarilla: "#FFC629",
};
export const CONSTELACIONES = {
  oso: "El Oso",
  corona: "La Corona",
  flecha: "La Flecha",
  cisne: "El Cisne",
  copa: "La Copa",
  serpiente: "La Serpiente",
};
// Dibujo de cada constelación en una caja de 100 × 80.
export const ESTRELLAS = {
  oso: [
    [8, 30],
    [28, 22],
    [44, 32],
    [58, 38],
    [62, 62],
    [88, 64],
    [90, 40],
    [58, 38],
  ],
  corona: [
    [10, 22],
    [20, 50],
    [40, 64],
    [62, 64],
    [80, 50],
    [90, 22],
  ],
  flecha: [
    [10, 40],
    [66, 40],
    [50, 18],
    [90, 40],
    [50, 62],
    [66, 40],
  ],
  cisne: [
    [50, 6],
    [50, 74],
    [50, 34],
    [12, 46],
    [50, 34],
    [88, 46],
  ],
  copa: [
    [14, 12],
    [30, 42],
    [50, 50],
    [70, 42],
    [86, 12],
    [50, 50],
    [50, 72],
    [30, 74],
    [70, 74],
  ],
  serpiente: [
    [8, 60],
    [24, 30],
    [40, 56],
    [56, 26],
    [72, 52],
    [90, 16],
  ],
};
// Qué lados abre cada tubo: 1 norte, 2 este, 4 sur, 8 oeste.
export const gira = (m) => ((m << 1) & 15) | (m >> 3);
export const LADO_TUBOS = 4;
// Casillas a las que llega el gasoil desde la entrada, arriba a la izquierda.
export function mojados(tubos) {
  const N = LADO_TUBOS;
  if (!(tubos[0] & 8)) return [];
  const visto = [0];
  for (const i of visto) {
    const x = i % N,
      y = Math.floor(i / N);
    for (const [bit, dx, dy, vuelta] of [
      [1, 0, -1, 4],
      [2, 1, 0, 8],
      [4, 0, 1, 1],
      [8, -1, 0, 2],
    ]) {
      const a = x + dx,
        b = y + dy,
        j = b * N + a;
      if (!(tubos[i] & bit) || a < 0 || b < 0 || a >= N || b >= N) continue;
      if (tubos[j] & vuelta && !visto.includes(j)) visto.push(j);
    }
  }
  return visto;
}
export const fluye = (tubos) =>
  mojados(tubos).includes(tubos.length - 1) && !!(tubos.at(-1) & 2);
