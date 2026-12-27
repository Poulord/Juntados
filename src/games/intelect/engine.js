// Intelect. Sin diccionario: la palabra la aprueba la mesa.
import {
  assert,
  baraja,
  entero,
  motor,
  nombre,
  siguiente,
} from "../mesa/base.js";
import { FICHAS, N, lee, valor } from "./letras.js";

const enTurno = (s, id) => {
  assert(s.phase === "juega", "Primero hay que decidir esa palabra.");
  assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
};
const roba = (s, id) => {
  while (s.atril[id].length < 7 && s.bolsa.length)
    s.atril[id].push(s.bolsa.pop());
};
function pasa(s) {
  // Vueltas enteras sin colocar nada: se acaba.
  if (s.nulos >= s.orden.length * 2) return acaba(s, null);
  s.turn = siguiente(s.orden, s.turn);
  s.phase = "juega";
}
function acaba(s, cierra) {
  s.resta = {};
  for (const p of s.orden) {
    s.resta[p] = s.atril[p].reduce((n, l) => n + valor(l), 0);
    s.puntos[p] -= s.resta[p];
    if (cierra && p !== cierra) s.puntos[cierra] += s.resta[p];
  }
  const max = Math.max(...Object.values(s.puntos));
  s.ganadores = s.orden.filter((p) => s.puntos[p] === max);
  s.phase = "finished";
}
function decide(s) {
  const { por, puestas, puntos, palabras, votos } = s.propuesta,
    rivales = s.orden.filter((p) => p !== por),
    no = rivales.filter((p) => votos[p] === false).length,
    si = rivales.filter((p) => votos[p] === true).length;
  // Hace falta más de la mitad para tumbarla; con empate, se queda.
  if (no * 2 > rivales.length) {
    s.phase = "juega";
    s.propuesta = null;
    s.rechazo = { por, palabras: palabras.map((p) => p.texto) };
    s.last = { type: "tumbada", player: por, palabra: palabras[0].texto };
  } else if (si * 2 >= rivales.length) {
    for (const f of puestas) {
      s.tablero[f.i] = { letra: f.letra, comodin: f.comodin };
      s.atril[por].splice(s.atril[por].indexOf(f.comodin ? "*" : f.letra), 1);
    }
    s.puntos[por] += puntos;
    s.nulos = 0;
    s.rechazo = null;
    s.propuesta = null;
    s.ultima = puestas.map((f) => f.i);
    s.historial.push({ por, palabras: palabras.map((p) => p.texto), puntos });
    s.last = { type: "vale", player: por, palabra: palabras[0].texto, puntos };
    roba(s, por);
    if (!s.atril[por].length) acaba(s, por);
    else pasa(s);
  }
}
export default motor({
  min: 2,
  max: 4,
  crear(ids) {
    const orden = baraja(ids),
      bolsa = baraja(
        Object.entries(FICHAS).flatMap(([l, [n]]) => Array(n).fill(l)),
      ),
      s = {
        phase: "juega",
        orden,
        turn: orden[0],
        bolsa,
        atril: Object.fromEntries(orden.map((p) => [p, []])),
        tablero: {},
        puntos: Object.fromEntries(orden.map((p) => [p, 0])),
        propuesta: null,
        rechazo: null,
        ultima: [],
        historial: [],
        nulos: 0,
        ganadores: [],
      };
    orden.forEach((p) => roba(s, p));
    return s;
  },
  acciones: {
    pon(s, { fichas }, id) {
      enTurno(s, id);
      assert(
        Array.isArray(fichas) && fichas.length && fichas.length <= 7,
        "Pon alguna ficha.",
      );
      const quedan = [...s.atril[id]],
        puestas = fichas.map((f) => {
          assert(entero(f?.i, 0, N * N - 1), "Esa casilla no existe.");
          const letra = String(f.letra),
            comodin = !!f.comodin;
          assert(
            letra !== "*" && Object.hasOwn(FICHAS, letra),
            "Elige la letra del comodín.",
          );
          const k = quedan.indexOf(comodin ? "*" : letra);
          assert(k >= 0, "Esa ficha no la tienes.");
          quedan.splice(k, 1);
          return { i: f.i, letra, comodin };
        }),
        r = lee(s.tablero, puestas);
      assert(!r.error, r.error);
      s.propuesta = { por: id, puestas, ...r, votos: {} };
      s.phase = "vota";
      s.last = { type: "propone", player: id, palabra: r.palabras[0].texto };
    },
    vota(s, { si }, id) {
      assert(s.phase === "vota", "No hay nada que votar.");
      assert(s.propuesta.por !== id, "Tu palabra la votan los demás.");
      s.propuesta.votos[id] = si === true;
      s.last = { type: "vota", player: id };
      decide(s);
    },
    retira(s, _a, id) {
      assert(
        s.phase === "vota" && s.propuesta.por === id,
        "No hay nada que retirar.",
      );
      s.propuesta = null;
      s.phase = "juega";
      s.last = { type: "retira", player: id };
    },
    cambia(s, { letras }, id) {
      enTurno(s, id);
      assert(
        Array.isArray(letras) && letras.length && letras.length <= 7,
        "Elige qué cambiar.",
      );
      assert(
        s.bolsa.length >= 7,
        "Quedan menos de siete en la bolsa: ya no se cambia.",
      );
      const vuelven = letras.map((l) => {
        const k = s.atril[id].indexOf(l);
        assert(k >= 0, "Esa ficha no la tienes.");
        return s.atril[id].splice(k, 1)[0];
      });
      roba(s, id);
      s.bolsa = baraja([...s.bolsa, ...vuelven]);
      s.nulos++;
      s.rechazo = null;
      s.last = { type: "cambia", player: id, n: vuelven.length };
      pasa(s);
    },
    pasa(s, _a, id) {
      enTurno(s, id);
      s.nulos++;
      s.rechazo = null;
      s.last = { type: "pasa", player: id };
      pasa(s);
    },
  },
  auto(s, id) {
    if (s.phase === "vota")
      return s.propuesta.por !== id && s.propuesta.votos[id] == null
        ? { type: "vota", si: true }
        : null;
    return s.turn === id ? { type: "pasa" } : null;
  },
  proyectar(s, id) {
    const { bolsa, atril, ...resto } = s,
      fin = s.phase === "finished";
    return {
      ...resto,
      bolsa: bolsa.length,
      atril: atril[id],
      cuantas: Object.fromEntries(s.orden.map((p) => [p, atril[p].length])),
      ...(fin && { atriles: atril }),
    };
  },
});
