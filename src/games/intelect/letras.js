// Fichas y tablero propios. Público: cliente y servidor.
export const N = 13;
export const CENTRO = 84;
// letra: [cuántas hay, cuánto vale]. «*» es el comodín.
export const FICHAS = {
  A: [11, 1],
  E: [11, 1],
  O: [8, 1],
  I: [6, 1],
  S: [6, 1],
  N: [5, 1],
  R: [6, 1],
  U: [4, 1],
  L: [5, 1],
  T: [4, 1],
  D: [4, 2],
  C: [4, 2],
  G: [2, 2],
  M: [2, 3],
  B: [2, 3],
  P: [2, 3],
  F: [1, 4],
  H: [2, 4],
  V: [1, 4],
  Y: [1, 5],
  Q: [1, 6],
  J: [1, 8],
  Ñ: [1, 8],
  X: [1, 9],
  Z: [1, 9],
  "*": [2, 0],
};
export const valor = (l, comodin) => (comodin ? 0 : (FICHAS[l]?.[1] ?? 0));
// Casillas especiales de un cuadrante; se reflejan a los cuatro.
const CUARTO = {
  p3: [
    [0, 0],
    [0, 6],
  ],
  p2: [
    [1, 1],
    [2, 2],
    [3, 3],
  ],
  l3: [
    [1, 4],
    [4, 1],
    [4, 4],
  ],
  l2: [
    [0, 3],
    [3, 0],
    [2, 5],
    [5, 2],
    [5, 5],
    [3, 6],
  ],
};
export const PREMIO = {};
for (const [t, lista] of Object.entries(CUARTO))
  for (const [f, c] of lista)
    for (const [a, b] of [
      [f, c],
      [c, f],
    ])
      for (const y of [a, N - 1 - a])
        for (const x of [b, N - 1 - b]) PREMIO[y * N + x] = t;
PREMIO[CENTRO] = "p2";
export const NOMBRE_PREMIO = {
  p3: "Palabra triple",
  p2: "Palabra doble",
  l3: "Letra triple",
  l2: "Letra doble",
};
/* Lee una jugada: `puestas` = [{ i, letra, comodin }] sobre `tablero` (casilla → { letra, comodin }).
   Devuelve { palabras: [{ texto, casillas, puntos }], puntos } o { error }. */
export function lee(tablero, puestas) {
  if (!puestas.length) return { error: "Pon alguna ficha." };
  const nuevas = new Map(puestas.map((p) => [p.i, p])),
    en = (i) => nuevas.get(i) || tablero[i],
    fila = (i) => Math.floor(i / N),
    col = (i) => i % N;
  if (nuevas.size < puestas.length || puestas.some((p) => tablero[p.i]))
    return { error: "Ahí ya hay una ficha." };
  const is = [...nuevas.keys()].sort((a, b) => a - b),
    enFila = is.every((i) => fila(i) === fila(is[0])),
    enCol = is.every((i) => col(i) === col(is[0]));
  if (!enFila && !enCol) return { error: "Todas en la misma línea." };
  const vecino = (i, paso) => {
    const j = i + paso;
    if (j < 0 || j >= N * N || (Math.abs(paso) === 1 && fila(j) !== fila(i)))
      return null;
    return en(j) ? j : null;
  };
  const tira = (i, paso) => {
    let a = i;
    while (vecino(a, -paso) != null) a = vecino(a, -paso);
    const casillas = [a];
    while (vecino(a, paso) != null) casillas.push((a = vecino(a, paso)));
    return casillas;
  };
  const paso =
      is.length > 1 ? (enFila ? 1 : N) : tira(is[0], 1).length > 1 ? 1 : N,
    larga = tira(is[0], paso);
  if (!is.every((i) => larga.includes(i)))
    return { error: "No dejes huecos en medio." };
  const listas = [larga, ...is.map((i) => tira(i, paso === 1 ? N : 1))].filter(
    (l) => l.length > 1,
  );
  if (!listas.length)
    return { error: "La palabra necesita al menos dos letras." };
  if (!Object.keys(tablero).length) {
    if (!nuevas.has(CENTRO))
      return { error: "La primera palabra pasa por el centro." };
  } else if (!listas.some((l) => l.some((i) => tablero[i])))
    return { error: "Tiene que tocar alguna palabra de la mesa." };
  const palabras = listas.map((casillas) => {
    let suma = 0,
      por = 1;
    for (const i of casillas) {
      const f = en(i),
        premio = nuevas.has(i) && PREMIO[i],
        v = valor(f.letra, f.comodin);
      suma += v * (premio === "l2" ? 2 : premio === "l3" ? 3 : 1);
      if (premio === "p2") por *= 2;
      if (premio === "p3") por *= 3;
    }
    return {
      texto: casillas.map((i) => en(i).letra).join(""),
      casillas,
      puntos: suma * por,
    };
  });
  return { palabras, puntos: palabras.reduce((n, p) => n + p.puntos, 0) };
}
