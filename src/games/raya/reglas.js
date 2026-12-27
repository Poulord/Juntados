// Tres y cuatro en raya: mismas reglas, distinto tablero. La gravedad y la serie van por parámetros.
import { assert, azar, entero, motor, nombre } from "../mesa/base.js";

export function linea(board, cols, rows, need, at) {
  const who = board[at];
  if (!who) return null;
  const x0 = at % cols,
    y0 = Math.floor(at / cols);
  for (const [dx, dy] of [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ]) {
    const run = [at];
    for (const dir of [1, -1])
      for (let n = 1; ; n++) {
        const x = x0 + dx * n * dir,
          y = y0 + dy * n * dir;
        if (x < 0 || y < 0 || x >= cols || y >= rows) break;
        if (board[y * cols + x] !== who) break;
        run.push(y * cols + x);
      }
    if (run.length >= need) return run;
  }
  return null;
}
// Casilla donde acaba una ficha soltada en esa columna, o -1 si está llena.
export function caida(board, cols, rows, x) {
  for (let y = rows - 1; y >= 0; y--)
    if (!board[y * cols + x]) return y * cols + x;
  return -1;
}

export function raya({ cols, rows, need, gravedad, terminada, puntos }) {
  const libre = (s) =>
    s.board.flatMap((c, i) =>
      c || (gravedad && caida(s.board, cols, rows, i % cols) !== i) ? [] : [i],
    );
  return motor({
    min: 2,
    max: 2,
    crear: (ids, { serie }, abre = ids[azar(2)]) => ({
      phase: "play",
      serie: serie ?? 1,
      board: Array(cols * rows).fill(null),
      turn: abre,
      abre,
      partida: 1,
      puntos: Object.fromEntries(ids.map((id) => [id, 0])),
      empates: 0,
      raya: null,
      ultima: null,
      ganador: null,
    }),
    acciones: {
      pon(s, { casilla, columna }, id) {
        assert(s.phase === "play", "Esta partida ya ha acabado.");
        assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
        let at = casilla;
        if (gravedad) {
          assert(entero(columna, 0, cols - 1), "Elige una columna.");
          at = caida(s.board, cols, rows, columna);
          assert(at >= 0, "Esa columna está llena.");
        }
        assert(entero(at, 0, s.board.length - 1), "Elige una casilla.");
        assert(!s.board[at], "Esa casilla ya está ocupada.");
        s.board[at] = id;
        s.ultima = at;
        s.last = { type: "pon", player: id, at };
        s.raya = linea(s.board, cols, rows, need, at);
        const lleno = s.board.every(Boolean);
        if (!s.raya && !lleno) {
          s.turn = s.players.find((p) => p.id !== id).id;
          return;
        }
        if (s.raya) s.puntos[id] += puntos.gana;
        else {
          s.empates++;
          for (const p of s.players) s.puntos[p.id] += puntos.empata;
        }
        s.ganador = s.raya ? id : null;
        s.last.type = s.raya ? "raya" : "tablas";
        s.phase = terminada(s) ? "finished" : "pausa";
      },
      otra(s, _a, id) {
        assert(s.phase === "pausa", "Todavía no ha acabado esta partida.");
        s.partida++;
        // Empieza cada vez una persona distinta.
        s.abre = s.players.find((p) => p.id !== s.abre).id;
        s.turn = s.abre;
        s.board = Array(cols * rows).fill(null);
        s.raya = s.ultima = s.ganador = null;
        s.phase = "play";
        s.last = { type: "otra", player: id };
      },
    },
    auto: (s, id) => {
      if (s.phase === "pausa") return { type: "otra" };
      if (s.turn !== id) return null;
      const list = libre(s),
        at = list[azar(list.length)];
      return { type: "pon", casilla: at, columna: at % cols };
    },
    proyectar: (s) => s,
  });
}
