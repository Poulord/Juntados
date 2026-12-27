// El caso: personas, objetos, mansión y tablero. Datos públicos con personajes propios.
export const GENTE = [
  { id: "perla", nombre: "Doña Perla", color: "#F4F1EA" },
  { id: "azafran", nombre: "Marqués de Azafrán", color: "#FFC629" },
  { id: "indigo", nombre: "Profesora Índigo", color: "#2E7DD1" },
  { id: "pistacho", nombre: "Señor Pistacho", color: "#7CC36A" },
  { id: "carmin", nombre: "Madame Carmín", color: "#EE4B2B" },
  { id: "mora", nombre: "Comandante Mora", color: "#8E5BC0" },
];
export const ARMAS = [
  { id: "sarten", nombre: "Sartén" },
  { id: "botijo", nombre: "Botijo" },
  { id: "jamon", nombre: "Pata de jamón" },
  { id: "tijeras", nombre: "Tijeras de podar" },
  { id: "cuerda", nombre: "Cuerda de tender" },
  { id: "veneno", nombre: "Anís con veneno" },
];
// Nueve habitaciones en una cuadrícula de 19 × 19 con pasillos de dos casillas.
export const ANCHO = 19;
const R = (id, nombre, col, fila, puertas, pasadizo) => ({
  id,
  nombre,
  x: col * 7,
  y: fila * 7,
  w: 5,
  h: 5,
  puertas,
  pasadizo,
});
// Cada puerta es la casilla de pasillo que da a ella: [x, y].
export const SALAS = [
  R(
    "cocina",
    "Cocina",
    0,
    0,
    [
      [5, 3],
      [2, 5],
    ],
    "despacho",
  ),
  R("comedor", "Comedor", 1, 0, [
    [6, 2],
    [9, 5],
    [12, 3],
  ]),
  R(
    "invernadero",
    "Invernadero",
    2,
    0,
    [
      [13, 1],
      [16, 5],
    ],
    "bodega",
  ),
  R("biblioteca", "Biblioteca", 0, 1, [
    [2, 6],
    [5, 9],
    [2, 12],
  ]),
  R("patio", "Patio", 1, 1, [
    [9, 6],
    [6, 9],
    [12, 9],
    [9, 12],
  ]),
  R("musica", "Sala de música", 2, 1, [
    [16, 6],
    [13, 9],
    [16, 12],
  ]),
  R(
    "bodega",
    "Bodega",
    0,
    2,
    [
      [2, 13],
      [5, 16],
    ],
    "invernadero",
  ),
  R("salon", "Salón", 1, 2, [
    [9, 13],
    [6, 16],
    [12, 15],
  ]),
  R(
    "despacho",
    "Despacho",
    2,
    2,
    [
      [16, 13],
      [13, 16],
    ],
    "cocina",
  ),
];
export const salaDe = (id) => SALAS.find((s) => s.id === id);
export const esPasillo = (x, y) =>
  x >= 0 && y >= 0 && x < ANCHO && y < ANCHO && (x % 7 >= 5 || y % 7 >= 5);
export const SALIDAS = [
  [5, 0],
  [13, 0],
  [18, 5],
  [18, 13],
  [6, 18],
  [0, 13],
];
export const CARTAS = [
  ...GENTE.map((g) => ({ id: g.id, tipo: "quien", nombre: g.nombre })),
  ...ARMAS.map((a) => ({ id: a.id, tipo: "arma", nombre: a.nombre })),
  ...SALAS.map((s) => ({ id: s.id, tipo: "sala", nombre: s.nombre })),
];
export const carta = (id) => CARTAS.find((c) => c.id === id);
// Adónde se llega con esos pasos. `desde`: "x,y" o el id de una sala. Entrar en una sala gasta un paso.
export function alcance(desde, pasos) {
  const sala = salaDe(desde),
    visto = {},
    salas = new Set();
  let borde = [];
  const pisa = (x, y, n) => {
    const k = x + "," + y;
    if (!esPasillo(x, y) || visto[k] != null) return;
    visto[k] = n;
    borde.push([x, y]);
  };
  if (sala) sala.puertas.forEach(([x, y]) => pisa(x, y, 1));
  else {
    const [x, y] = desde.split(",").map(Number);
    visto[desde] = 0;
    borde = [[x, y]];
  }
  for (let n = sala ? 1 : 0; n < pasos; n++) {
    const ahora = borde;
    borde = [];
    for (const [x, y] of ahora) {
      for (const s of SALAS)
        if (s.id !== desde && s.puertas.some((p) => p[0] === x && p[1] === y))
          salas.add(s.id);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        pisa(x + dx, y + dy, n + 1);
    }
  }
  delete visto[desde];
  return { casillas: Object.keys(visto), salas: [...salas] };
}
