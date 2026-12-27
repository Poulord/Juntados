// Stratego. Fuerza: 10 el mariscal … 1 la espía. La numeración está en la ayuda.
import {
  assert,
  azar,
  baraja,
  elige,
  entero,
  motor,
  nombre,
} from "../mesa/base.js";

export const TIPOS = {
  10: { nombre: "Mariscal", n: 1 },
  9: { nombre: "General", n: 1 },
  8: { nombre: "Coronel", n: 2 },
  7: { nombre: "Comandante", n: 3 },
  6: { nombre: "Capitán", n: 4 },
  5: { nombre: "Teniente", n: 4 },
  4: { nombre: "Sargento", n: 4 },
  3: { nombre: "Minador", n: 5 },
  2: { nombre: "Explorador", n: 8 },
  1: { nombre: "Espía", n: 1 },
  B: { nombre: "Bomba", n: 6 },
  F: { nombre: "Bandera", n: 1 },
};
export const LAGOS = [42, 43, 52, 53, 46, 47, 56, 57];
const FIJAS = ["B", "F"];
const vecina = (at, d) => {
  const x = (at % 10) + d[0],
    y = Math.floor(at / 10) + d[1];
  return x < 0 || y < 0 || x > 9 || y > 9 ? -1 : y * 10 + x;
};
const RUMBOS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
// Una ficha no puede ir y volver entre las mismas dos casillas más de tres veces seguidas.
const oscila = (p, a) => {
  // `pasos` guarda las casillas de salida. A→B, B→A, A→B seguidos: el cuarto ya no.
  const [x, y, z] = (p.pasos || []).slice(-3);
  return z != null && z === a && x === a && y === p.at;
};
// `fichas`: [{ at, lado, tipo, pasos }]. Sirve al motor y a la vista (con las propias).
export function destinos(fichas, p) {
  if (!p || FIJAS.includes(p.tipo)) return [];
  const en = Object.fromEntries(fichas.map((f) => [f.at, f])),
    out = [];
  for (const d of RUMBOS) {
    let at = p.at;
    for (let n = 0; n < (p.tipo === "2" ? 9 : 1); n++) {
      at = vecina(at, d);
      if (at < 0 || LAGOS.includes(at)) break;
      const otra = en[at];
      if (otra?.lado === p.lado) break;
      if (otra || !oscila(p, at)) out.push(at);
      if (otra) break;
    }
  }
  return out;
}
// Bandera al fondo con bombas alrededor y exploradores delante: una defensa decente, nunca igual.
export function formacion() {
  const fila = Array(40).fill(null),
    col = azar(10),
    pon = (i, t) => {
      if (fila[i] == null) fila[i] = t;
      return fila[i] === t;
    },
    libres = (desde, hasta) =>
      baraja(
        fila
          .map((t, i) => (t == null && i >= desde && i < hasta ? i : -1))
          .filter((i) => i >= 0),
      );
  // 0-9 es la fila que da al enemigo; 30-39, el fondo.
  pon(30 + col, "F");
  let bombas = 6;
  for (const i of [20 + col, col > 0 ? 29 + col : -1, col < 9 ? 31 + col : -1])
    if (i >= 0) {
      pon(i, "B");
      bombas--;
    }
  for (const i of libres(10, 40).slice(0, bombas)) pon(i, "B");
  const mete = (t, n, a, b) => {
    let sitios = libres(a, b);
    if (sitios.length < n) sitios = libres(0, 40);
    sitios.slice(0, n).forEach((i) => pon(i, t));
  };
  mete("1", 1, 10, 30);
  mete("3", 5, 20, 40);
  mete("2", 8, 0, 20);
  for (const t of baraja(["10", "9", "8", "7", "6", "5", "4"]))
    mete(t, TIPOS[t].n, 0, 40);
  return fila;
}
function pelea(a, d) {
  if (d === "F") return "bandera";
  if (d === "B") return a === "3" ? "gana" : "pierde";
  if (a === "1" && d === "10") return "gana";
  return a === d ? "igual" : +a > +d ? "gana" : "pierde";
}
const puede = (s, lado) =>
  s.fichas.some((f) => f.lado === lado && destinos(s.fichas, f).length);
export default motor({
  min: 2,
  max: 2,
  crear: (ids, { memoria }) => ({
    phase: "colocar",
    memoria: memoria !== "no",
    lados: baraja(ids),
    fichas: [],
    listos: [],
    turn: null,
    caidas: [],
    choque: null,
    jugada: null,
  }),
  acciones: {
    // `orden`: 40 tipos, desde la fila que da al enemigo hasta el fondo.
    listo(s, { orden }, id) {
      assert(s.phase === "colocar", "La batalla ya ha empezado.");
      assert(!s.listos.includes(id), "Tu ejército ya está formado.");
      assert(
        Array.isArray(orden) && orden.length === 40,
        "Coloca las 40 piezas.",
      );
      for (const [t, { n }] of Object.entries(TIPOS))
        assert(
          orden.filter((x) => x === t).length === n,
          "El ejército no tiene las piezas que debe.",
        );
      const lado = s.lados.indexOf(id);
      // El rojo (0) ocupa las filas de abajo; el azul (1), las de arriba, visto del revés.
      const nuevas = orden.map((tipo, i) => ({
        at: lado === 0 ? 60 + i : 39 - i,
        lado,
        tipo,
      }));
      assert(
        nuevas.some((f) => destinos(nuevas, f).length),
        "Así no puede salir nadie: aparta alguna bomba de la primera fila.",
      );
      s.fichas.push(...nuevas);
      s.listos.push(id);
      s.last = { type: "listo", player: id };
      if (s.listos.length === 2) {
        // Identificadores al azar: el número no puede delatar la pieza.
        s.fichas = baraja(s.fichas).map((f, i) => ({ ...f, id: i }));
        s.phase = "batalla";
        s.turn = s.lados[0];
        s.last.empieza = true;
      }
    },
    mueve(s, { ficha, a }, id) {
      assert(s.phase === "batalla", "Aún se está formando el ejército.");
      assert(s.turn === id, `Mueve ${nombre(s, s.turn)}.`);
      const lado = s.lados.indexOf(id),
        p = s.fichas.find((f) => f.id === ficha);
      assert(p && p.lado === lado, "Esa pieza no es tuya.");
      assert(!FIJAS.includes(p.tipo), `${TIPOS[p.tipo].nombre}: no se mueve.`);
      assert(entero(a, 0, 99), "Elige una casilla.");
      if (!destinos(s.fichas, p).includes(a)) {
        assert(
          !oscila(p, a),
          "Llevas demasiadas veces entre esas dos casillas.",
        );
        assert(false, "Ahí no puede llegar.");
      }
      const de = p.at,
        otra = s.fichas.find((f) => f.at === a);
      s.choque = null;
      s.jugada = { de, a };
      // La cuenta es de jugadas seguidas: mover otra pieza la pone a cero.
      for (const f of s.fichas) if (f.lado === lado && f !== p) delete f.pasos;
      p.pasos = [...(p.pasos || []), de].slice(-5);
      p.movida = true;
      s.last = { type: "mueve", player: id };
      if (!otra) {
        // Más de una casilla: solo puede ser un explorador.
        if (
          Math.abs((a % 10) - (de % 10)) +
            Math.abs(Math.floor(a / 10) - Math.floor(de / 10)) >
          1
        )
          p.vista = true;
        p.at = a;
      } else {
        const r = pelea(p.tipo, otra.tipo);
        s.choque = { ataca: p.tipo, defiende: otra.tipo, lado, r, en: a };
        s.last = { type: "choque", player: id, r };
        p.vista = otra.vista = true;
        const cae = (f) => {
          s.fichas = s.fichas.filter((x) => x !== f);
          s.caidas.push({ lado: f.lado, tipo: f.tipo });
        };
        if (r !== "pierde") cae(otra);
        if (r === "pierde" || r === "igual") cae(p);
        else p.at = a;
        if (r === "bandera") {
          s.phase = "finished";
          s.ganador = id;
          s.motivo = "bandera";
          return;
        }
      }
      const yo = puede(s, lado),
        el = puede(s, 1 - lado);
      if (!el) {
        s.phase = "finished";
        s.ganador = yo ? id : null;
        s.motivo = "sitio";
        return;
      }
      s.turn = s.lados[1 - lado];
    },
  },
  auto(s, id) {
    if (s.phase === "colocar")
      return s.listos.includes(id)
        ? null
        : { type: "listo", orden: formacion() };
    if (s.turn !== id) return null;
    const lado = s.lados.indexOf(id),
      opciones = s.fichas
        .filter((f) => f.lado === lado)
        .flatMap((f) =>
          destinos(s.fichas, f).map((a) => ({ type: "mueve", ficha: f.id, a })),
        );
    return elige(opciones);
  },
  proyectar(s, id) {
    const lado = s.lados.indexOf(id),
      fin = s.phase === "finished";
    return {
      ...s,
      lado,
      // En la colocación del rival solo se sabe si ha terminado.
      fichas: s.fichas
        .filter((f) => s.phase !== "colocar" || f.lado === lado)
        .map((f) =>
          f.lado === lado || fin
            ? f
            : {
                id: f.id,
                at: f.at,
                lado: f.lado,
                movida: !!f.movida,
                ...(s.memoria && f.vista && { tipo: f.tipo }),
              },
        ),
    };
  },
});
