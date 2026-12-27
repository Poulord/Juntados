// Hundir la flota. Cuadrícula de 10 × 10 y barcos de 5, 4, 3, 3 y 2 que pueden tocarse.
import { assert, azar, elige, entero, motor, nombre } from "../mesa/base.js";

export const LADO = 10;
export const BARCOS = [
  { nombre: "Portaaviones", largo: 5 },
  { nombre: "Acorazado", largo: 4 },
  { nombre: "Submarino", largo: 3 },
  { nombre: "Crucero", largo: 3 },
  { nombre: "Lancha", largo: 2 },
];
// { x, y, v } → casillas. `v` es vertical.
export const casillas = (b, largo) =>
  Array.from({ length: largo }, (_, i) =>
    b.v ? (b.y + i) * LADO + b.x : b.y * LADO + b.x + i,
  );
export function cabe(flota, i, b) {
  const largo = BARCOS[i].largo;
  if (!entero(b?.x, 0, LADO - (b?.v ? 1 : largo))) return false;
  if (!entero(b.y, 0, LADO - (b.v ? largo : 1))) return false;
  const mias = casillas(b, largo);
  return flota.every(
    (o, j) =>
      j === i ||
      !o ||
      casillas(o, BARCOS[j].largo).every((c) => !mias.includes(c)),
  );
}
export function flotaAzar() {
  const flota = [];
  BARCOS.forEach(({ largo }, i) => {
    let b;
    do {
      const v = azar(2) === 1;
      b = {
        x: azar(v ? LADO : LADO - largo + 1),
        y: azar(v ? LADO - largo + 1 : LADO),
        v,
      };
    } while (!cabe(flota, i, b));
    flota.push(b);
  });
  return flota;
}
const rival = (s, id) => s.players.find((p) => p.id !== id).id;
const hundido = (s, dueno, i) =>
  casillas(s.flotas[dueno][i], BARCOS[i].largo).every((c) =>
    s.tiros[dueno].includes(c),
  );
const aFlote = (s, id) => BARCOS.filter((_, i) => !hundido(s, id, i)).length;

export default motor({
  min: 2,
  max: 2,
  crear: (ids, { modo }) => ({
    phase: "colocar",
    modo: modo || "uno",
    flotas: {},
    // tiros[x]: casillas disparadas contra x.
    tiros: Object.fromEntries(ids.map((id) => [id, []])),
    turn: ids[azar(2)],
    quedan: 1,
  }),
  acciones: {
    listo(s, { flota }, id) {
      assert(s.phase === "colocar", "La batalla ya ha empezado.");
      assert(!s.flotas[id], "Ya has zarpado.");
      assert(
        Array.isArray(flota) && flota.length === BARCOS.length,
        "Coloca los cinco barcos.",
      );
      const limpia = flota.map((b) => ({ x: b?.x, y: b?.y, v: b?.v === true }));
      limpia.forEach((b, i) =>
        assert(cabe(limpia, i, b), `${BARCOS[i].nombre}: ahí no cabe.`),
      );
      s.flotas[id] = limpia;
      s.last = { type: "listo", player: id };
      if (s.players.every((p) => s.flotas[p.id])) {
        s.phase = "batalla";
        s.quedan = s.modo === "rafaga" ? BARCOS.length : 1;
        s.last.empieza = true;
      }
    },
    disparo(s, { casilla }, id) {
      assert(s.phase === "batalla", "Aún faltan barcos por colocar.");
      assert(s.turn === id, `Dispara ${nombre(s, s.turn)}.`);
      assert(entero(casilla, 0, LADO * LADO - 1), "Elige una casilla.");
      const otro = rival(s, id);
      assert(!s.tiros[otro].includes(casilla), "Ahí ya has disparado.");
      s.tiros[otro].push(casilla);
      const barco = s.flotas[otro].findIndex((b, i) =>
        casillas(b, BARCOS[i].largo).includes(casilla),
      );
      s.last = {
        type: barco < 0 ? "agua" : "tocado",
        player: id,
        casilla,
      };
      if (barco >= 0 && hundido(s, otro, barco)) {
        s.last = { ...s.last, type: "hundido", barco };
        if (!aFlote(s, otro)) {
          s.phase = "finished";
          s.ganador = id;
          return;
        }
      }
      if (--s.quedan <= 0) {
        s.turn = otro;
        s.quedan = s.modo === "rafaga" ? aFlote(s, otro) : 1;
      }
    },
  },
  auto(s, id) {
    if (s.phase === "colocar")
      return s.flotas[id] ? null : { type: "listo", flota: flotaAzar() };
    if (s.turn !== id) return null;
    const usados = s.tiros[rival(s, id)];
    return {
      type: "disparo",
      casilla: elige(
        Array.from({ length: LADO * LADO }, (_, i) => i).filter(
          (i) => !usados.includes(i),
        ),
      ),
    };
  },
  proyectar(s, id) {
    // Del rival solo se ve lo tocado y los barcos ya hundidos.
    const mapa = (dueno) => ({
      listo: !!s.flotas[dueno],
      tiros: s.tiros[dueno].map((c) => ({
        c,
        da: !!s.flotas[dueno]?.some((b, i) =>
          casillas(b, BARCOS[i].largo).includes(c),
        ),
      })),
      barcos: BARCOS.map((_, i) => {
        if (!s.flotas[dueno]) return null;
        const caido = hundido(s, dueno, i);
        return dueno === id || caido || s.phase === "finished"
          ? { ...s.flotas[dueno][i], hundido: caido }
          : null;
      }),
    });
    const { flotas, tiros, ...resto } = s;
    return {
      ...resto,
      mapas: Object.fromEntries(s.players.map((p) => [p.id, mapa(p.id)])),
    };
  },
});
