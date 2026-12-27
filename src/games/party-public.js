// Datos del tablero de Trivial que pueden conocer los navegadores. Sin preguntas ni respuestas.
export const CATEGORIES = [
  { name: "Historia", color: "#f6b91a" },
  { name: "Geografía", color: "#2f86dc" },
  { name: "Ciencia", color: "#1f9d5b" },
  { name: "Arte y espectáculos", short: "Arte", color: "#e0489a" },
  { name: "Literatura", color: "#8a5a34" },
  { name: "Deporte", color: "#f0662a" },
];

const node = (id, category, kind) => ({ id, category, kind });
export function triviaBoard() {
  const nodes = [node("center", null, "center")],
    edges = { center: [] };
  const connect = (a, b) => {
    (edges[a] ??= []).push(b);
    (edges[b] ??= []).push(a);
  };
  for (let i = 0; i < 42; i++) {
    const section = Math.floor(i / 7),
      off = i % 7;
    nodes.push(
      node(
        "r" + i,
        (section + off) % 6,
        off === 0 ? "wedge" : off === 3 ? "reroll" : "question",
      ),
    );
  }
  for (let i = 0; i < 42; i++) connect("r" + i, "r" + ((i + 1) % 42));
  for (let c = 0; c < 6; c++) {
    let prev = "center";
    for (let j = 1; j <= 5; j++) {
      const id = `s${c}-${j}`;
      nodes.push(node(id, (c + j) % 6, "question"));
      connect(prev, id);
      prev = id;
    }
    connect(prev, "r" + c * 7);
  }
  return { nodes, edges };
}
export const TRIVIA_BOARD = triviaBoard();
export const triviaNode = (id) => TRIVIA_BOARD.nodes.find((n) => n.id === id);
// Destinos con un número exacto de pasos, sin pisar dos veces la misma casilla.
// Devuelve { destino: [casillas del camino] }.
export function triviaPaths(position, steps) {
  const found = {};
  const walk = (n, left, path) => {
    if (left === 0) {
      found[n] ??= path;
      return;
    }
    for (const m of TRIVIA_BOARD.edges[n] ?? [])
      if (!path.includes(m)) walk(m, left - 1, [...path, m]);
  };
  walk(position, steps, [position]);
  return found;
}
export const reachableTrivia = (position, steps) =>
  Object.keys(triviaPaths(position, steps));
