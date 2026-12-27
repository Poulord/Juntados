// Cluedo. El sobre y las manos solo existen en el servidor.
import {
  assert,
  azar,
  baraja,
  elige,
  motor,
  nombre,
  siguiente,
} from "../mesa/base.js";
import {
  ARMAS,
  CARTAS,
  GENTE,
  SALAS,
  SALIDAS,
  alcance,
  carta,
  salaDe,
} from "./caso.js";

const TIPOS = ["quien", "arma", "sala"];
const deTipo = (t) => CARTAS.filter((c) => c.tipo === t).map((c) => c.id);
const vivos = (s) => s.orden.filter((id) => !s.fallaron.includes(id));
const enSala = (s, id) => salaDe(s.sitio[s.ficha[id]]);
const suya = (s, id) =>
  assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
function pasa(s) {
  if (!vivos(s).length) {
    s.phase = "finished";
    s.ganador = null;
    return;
  }
  do s.turn = siguiente(s.orden, s.turn);
  while (s.fallaron.includes(s.turn));
  s.phase = "tira";
  s.dados = null;
  s.sospecho = false;
  // Si una sospecha ajena te ha llevado a otra sala, puedes sospechar sin tirar.
  s.arrastrado = !!s.movidos[s.turn];
  s.movidos[s.turn] = false;
}
export default motor({
  min: 3,
  max: 6,
  crear(ids) {
    const orden = baraja(ids),
      sobre = Object.fromEntries(TIPOS.map((t) => [t, elige(deTipo(t))])),
      resto = baraja(
        CARTAS.map((c) => c.id).filter(
          (c) => !Object.values(sobre).includes(c),
        ),
      ),
      fichas = baraja(GENTE.map((g) => g.id));
    return {
      phase: "tira",
      orden,
      turn: orden[0],
      sobre,
      manos: Object.fromEntries(
        orden.map((id, i) => [
          id,
          resto.filter((_, k) => k % orden.length === i),
        ]),
      ),
      ficha: Object.fromEntries(orden.map((id, i) => [id, fichas[i]])),
      sitio: Object.fromEntries(
        GENTE.map((g, i) => [g.id, SALIDAS[i].join(",")]),
      ),
      armas: (() => {
        const salas = baraja(SALAS.map((r) => r.id));
        return Object.fromEntries(ARMAS.map((a, i) => [a.id, salas[i]]));
      })(),
      dados: null,
      sospecho: false,
      arrastrado: false,
      movidos: {},
      sospecha: null,
      vistas: Object.fromEntries(orden.map((id) => [id, []])),
      notas: {},
      fallaron: [],
      diario: [],
      ganador: null,
    };
  },
  acciones: {
    tira(s, _a, id) {
      suya(s, id);
      assert(s.phase === "tira", "Ya has tirado.");
      s.dados = [1 + azar(6), 1 + azar(6)];
      s.phase = "mueve";
      s.last = { type: "tira", player: id, dados: s.dados };
    },
    pasadizo(s, _a, id) {
      suya(s, id);
      assert(s.phase === "tira", "El pasadizo se usa en vez de tirar.");
      const sala = enSala(s, id);
      assert(sala?.pasadizo, "Desde aquí no hay pasadizo.");
      s.sitio[s.ficha[id]] = sala.pasadizo;
      s.phase = "sala";
      s.last = {
        type: "entra",
        player: id,
        sala: sala.pasadizo,
        pasadizo: true,
      };
    },
    mueve(s, { a }, id) {
      suya(s, id);
      assert(s.phase === "mueve", "Primero tira los dados.");
      const va = alcance(s.sitio[s.ficha[id]], s.dados[0] + s.dados[1]),
        sala = va.salas.includes(a);
      assert(sala || va.casillas.includes(a), "Hasta ahí no llegas.");
      s.sitio[s.ficha[id]] = a;
      s.phase = sala ? "sala" : "fin";
      s.last = {
        type: sala ? "entra" : "mueve",
        player: id,
        sala: sala ? a : null,
      };
    },
    sospecha(s, { quien, arma }, id) {
      suya(s, id);
      assert(
        s.phase === "sala" || (s.phase === "tira" && s.arrastrado),
        "Para sospechar tienes que acabar de entrar en una habitación.",
      );
      assert(!s.sospecho, "Una sospecha por turno.");
      const sala = enSala(s, id);
      assert(sala, "Tienes que estar en una habitación.");
      assert(deTipo("quien").includes(quien), "Elige a una persona.");
      assert(deTipo("arma").includes(arma), "Elige un objeto.");
      if (s.sitio[quien] !== sala.id) {
        const dueno = s.orden.find((p) => s.ficha[p] === quien);
        if (dueno && dueno !== id) s.movidos[dueno] = true;
      }
      s.sitio[quien] = sala.id;
      s.armas[arma] = sala.id;
      s.sospecho = true;
      const trio = [quien, arma, sala.id],
        pasan = [];
      let p = siguiente(s.orden, id),
        responde = null;
      while (p !== id) {
        if (s.manos[p].some((c) => trio.includes(c))) {
          responde = p;
          break;
        }
        pasan.push(p);
        p = siguiente(s.orden, p);
      }
      s.sospecha = { por: id, trio, pasan, responde, carta: null };
      s.phase = responde ? "ensena" : "fin";
      s.last = { type: "sospecha", player: id, trio, responde };
      s.diario.push({ por: id, trio, pasan, responde });
    },
    ensena(s, { carta: c }, id) {
      assert(s.phase === "ensena", "Nadie ha pedido una carta.");
      assert(s.sospecha.responde === id, "No te toca enseñar.");
      assert(
        s.sospecha.trio.includes(c) && s.manos[id].includes(c),
        "Enseña una de las tuyas que estén en la sospecha.",
      );
      s.sospecha.carta = c;
      if (!s.vistas[s.turn].some((v) => v.carta === c))
        s.vistas[s.turn].push({ carta: c, de: id });
      s.phase = "fin";
      s.last = { type: "ensena", player: id, a: s.turn };
    },
    acusa(s, { quien, arma, sala }, id) {
      suya(s, id);
      assert(s.phase !== "ensena", "Antes tienen que contestarte.");
      const trio = { quien, arma, sala };
      for (const t of TIPOS)
        assert(deTipo(t).includes(trio[t]), "A la acusación le falta algo.");
      const acierta = TIPOS.every((t) => s.sobre[t] === trio[t]);
      s.last = {
        type: "acusa",
        player: id,
        trio: Object.values(trio),
        acierta,
      };
      s.diario.push({
        por: id,
        trio: Object.values(trio),
        acusa: true,
        acierta,
      });
      if (acierta) {
        s.phase = "finished";
        s.ganador = id;
        return;
      }
      s.fallaron.push(id);
      pasa(s);
    },
    fin(s, _a, id) {
      suya(s, id);
      assert(["fin", "sala"].includes(s.phase), "Antes tira y mueve.");
      s.last = { type: "fin", player: id };
      pasa(s);
    },
    // Libreta privada: { carta: { columna: marca } }.
    notas(s, { notas }, id) {
      assert(notas && typeof notas === "object", "Nota no válida.");
      const limpias = {};
      for (const c of CARTAS)
        for (const p of s.orden) {
          const m = notas[c.id]?.[p];
          if (m === "x" || m === "?" || m === "v")
            (limpias[c.id] ??= {})[p] = m;
        }
      s.notas[id] = limpias;
    },
  },
  auto(s, id) {
    if (s.phase === "ensena" && s.sospecha.responde === id)
      return {
        type: "ensena",
        carta: s.manos[id].find((c) => s.sospecha.trio.includes(c)),
      };
    if (s.turn !== id) return null;
    if (s.phase === "tira") return { type: "tira" };
    if (s.phase === "mueve") {
      const { casillas, salas } = alcance(
        s.sitio[s.ficha[id]],
        s.dados[0] + s.dados[1],
      );
      return { type: "mueve", a: elige(salas.length ? salas : casillas) };
    }
    return ["fin", "sala"].includes(s.phase) ? { type: "fin" } : null;
  },
  proyectar(s, id) {
    const fin = s.phase === "finished",
      { sobre, manos, vistas, notas, sospecha, ...resto } = s;
    return {
      ...resto,
      sobre: fin || s.fallaron.includes(id) ? sobre : null,
      mano: manos[id],
      cuantas: Object.fromEntries(s.orden.map((p) => [p, manos[p].length])),
      vistas: vistas[id],
      notas: notas[id] || {},
      sospecha: sospecha && {
        ...sospecha,
        carta: [sospecha.por, sospecha.responde].includes(id)
          ? sospecha.carta
          : null,
        ensenada: !!sospecha.carta,
      },
    };
  },
});
export { carta };
