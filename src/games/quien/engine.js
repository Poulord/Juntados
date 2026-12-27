// ¿Quién es quién? El motor contesta por el rival: nadie puede equivocarse ni mentir.
import { assert, azar, entero, motor, nombre } from "../mesa/base.js";
import { GENTE, PREGUNTAS } from "./gente.js";

const otro = (s, id) => s.players.find((p) => p.id !== id).id;
function reparte(s) {
  s.phase = "elegir";
  s.secreto = {};
  s.bajados = Object.fromEntries(s.players.map((p) => [p.id, []]));
  s.preguntas = Object.fromEntries(s.players.map((p) => [p.id, []]));
  s.resultado = null;
}
export default motor({
  min: 2,
  max: 2,
  crear(ids, { serie }) {
    const s = {
      players: ids.map((id) => ({ id })),
      serie: serie || 2,
      turn: ids[azar(2)],
      partida: 1,
      puntos: Object.fromEntries(ids.map((id) => [id, 0])),
    };
    s.abre = s.turn;
    reparte(s);
    const { players, ...resto } = s;
    return resto;
  },
  acciones: {
    secreto(s, { quien }, id) {
      assert(s.phase === "elegir", "La partida ya ha empezado.");
      assert(s.secreto[id] == null, "Ya has elegido y no se cambia.");
      assert(entero(quien, 0, GENTE.length - 1), "Elige un personaje.");
      s.secreto[id] = quien;
      s.last = { type: "secreto", player: id };
      if (Object.keys(s.secreto).length === 2) {
        s.phase = "play";
        s.last.empieza = true;
      }
    },
    pregunta(s, { cual }, id) {
      assert(s.phase === "play", "Todavía no se puede preguntar.");
      assert(s.turn === id, `Pregunta ${nombre(s, s.turn)}.`);
      const q = PREGUNTAS.find((p) => p.id === cual);
      assert(q, "Elige una pregunta.");
      const si = q.si(GENTE[s.secreto[otro(s, id)]]);
      s.preguntas[id].push({ cual, si });
      s.last = { type: "pregunta", player: id, cual, si };
      s.turn = otro(s, id);
    },
    // Bajar y subir fichas es cosa de cada cual, en cualquier momento.
    baja(s, { quienes }, id) {
      assert(s.phase === "play", "Todavía no se pueden bajar fichas.");
      assert(
        Array.isArray(quienes) &&
          quienes.length <= GENTE.length &&
          quienes.every((q) => entero(q, 0, GENTE.length - 1)),
        "Ficha no válida.",
      );
      s.bajados[id] = [...new Set(quienes)];
    },
    adivina(s, { quien }, id) {
      assert(s.phase === "play", "Todavía no se puede adivinar.");
      assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
      assert(entero(quien, 0, GENTE.length - 1), "Elige un personaje.");
      const acierta = s.secreto[otro(s, id)] === quien,
        gana = acierta ? id : otro(s, id);
      s.puntos[gana]++;
      s.resultado = { player: id, quien, acierta, gana };
      s.last = { type: "adivina", player: id, quien, acierta };
      s.phase = s.puntos[gana] >= s.serie ? "finished" : "pausa";
      s.ganador = gana;
    },
    otra(s, _a, id) {
      assert(s.phase === "pausa", "Todavía no ha acabado esta partida.");
      s.partida++;
      s.abre = s.turn = otro(s, s.abre);
      reparte(s);
      s.last = { type: "otra", player: id };
    },
  },
  auto(s, id) {
    if (s.phase === "elegir" && s.secreto[id] == null)
      return { type: "secreto", quien: azar(GENTE.length) };
    if (s.phase === "play" && s.turn === id) {
      const hechas = s.preguntas[id].map((p) => p.cual),
        libres = PREGUNTAS.filter((q) => !hechas.includes(q.id));
      // Con todo preguntado solo queda arriesgarse.
      if (!libres.length)
        return {
          type: "adivina",
          quien: GENTE.findIndex((p) =>
            s.preguntas[id].every(
              (h) => PREGUNTAS.find((q) => q.id === h.cual).si(p) === h.si,
            ),
          ),
        };
      return { type: "pregunta", cual: libres[azar(libres.length)].id };
    }
    return null;
  },
  proyectar(s, id) {
    const abierto = ["pausa", "finished"].includes(s.phase),
      rival = otro(s, id);
    return {
      ...s,
      secreto: undefined,
      elegidos: Object.keys(s.secreto),
      mio: s.secreto[id] ?? null,
      suyo: abierto ? s.secreto[rival] : null,
      bajados: s.bajados[id],
      quedan: Object.fromEntries(
        s.players.map((p) => [p.id, GENTE.length - s.bajados[p.id].length]),
      ),
    };
  },
});
