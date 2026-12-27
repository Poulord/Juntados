// Simon. La secuencia crece de una en una. El servidor lleva el reloj de cada pulsación.
import {
  assert,
  azar,
  entero,
  motor,
  nombre,
  siguiente,
} from "../mesa/base.js";

export const RITMOS = {
  tranquilo: { paso: 850, resta: 0, limite: 9000 },
  normal: { paso: 650, resta: 18, limite: 5000 },
  loco: { paso: 480, resta: 26, limite: 4000 },
};
export const pasoDe = (ritmo, n) =>
  Math.max(230, RITMOS[ritmo].paso - RITMOS[ritmo].resta * n);
// El viaje hasta el servidor no debe contar en contra de quien juega.
const MARGEN = 1200;
function ensena(s) {
  s.serie.push(azar(4));
  s.pulsadas = 0;
  s.phase = "mira";
  s.hasta = Date.now() + 900 + s.serie.length * pasoDe(s.ritmo, s.serie.length);
}
const mejor = (s, id) => Math.max(0, ...s.marcas[id]);
function acaba(s, motivo) {
  const id = s.turn,
    marca = s.serie.length - 1;
  s.marcas[id].push(marca);
  s.last = {
    type: "fallo",
    player: id,
    marca,
    motivo,
    tocaba: s.serie[s.pulsadas],
  };
  s.hasta = null;
  // Una vuelta entera por intento, para que nadie espere tres seguidos.
  s.turn = siguiente(s.orden, id);
  s.phase = "listo";
  const falta = s.orden.find((p) => s.marcas[p].length < s.intentos);
  if (falta) {
    while (s.marcas[s.turn].length >= s.intentos)
      s.turn = siguiente(s.orden, s.turn);
    return;
  }
  const top = Math.max(...s.orden.map((p) => mejor(s, p))),
    empatados = s.orden.filter((p) => mejor(s, p) === top);
  // Un único desempate; si sigue igual, victoria compartida.
  if (empatados.length > 1 && !s.desempate && s.players.length > 1) {
    s.desempate = true;
    s.orden = empatados;
    s.intentos++;
    s.turn = empatados[0];
    s.last.desempate = true;
    // En el desempate solo cuenta el intento nuevo.
    s.previas = s.marcas;
    s.marcas = Object.fromEntries(
      Object.entries(s.marcas).map(([p, m]) => [
        p,
        empatados.includes(p) ? Array(m.length).fill(0) : m,
      ]),
    );
    return;
  }
  // Tras un desempate, la marca que se enseña es la de antes más la nueva.
  s.final = Object.fromEntries(
    Object.entries(s.previas || s.marcas).map(([p, m]) => [
      p,
      {
        marca: Math.max(0, ...m),
        extra: s.previas && s.orden.includes(p) ? mejor(s, p) : null,
      },
    ]),
  );
  s.ganadores = empatados;
  s.phase = "finished";
}
export default motor({
  min: 1,
  max: 8,
  crear: (ids, { ritmo, intentos }) => ({
    phase: "listo",
    ritmo: ritmo || "normal",
    intentos: intentos || 3,
    orden: ids,
    turn: ids[0],
    serie: [],
    pulsadas: 0,
    hasta: null,
    marcas: Object.fromEntries(ids.map((id) => [id, []])),
    desempate: false,
  }),
  acciones: {
    empieza(s, _a, id) {
      assert(s.phase === "listo", "Ya está en marcha.");
      assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
      s.serie = [];
      s.tanda = (s.tanda || 0) + 1;
      ensena(s);
      s.last = { type: "empieza", player: id };
    },
    // Llega toda la lista pulsada hasta ahora: si un mensaje se pierde, el siguiente lo arregla.
    pulsa(s, { lista, ronda }, id) {
      assert(s.turn === id, `Le toca a ${nombre(s, s.turn)}.`);
      assert(s.phase === "repite", "Espera a que acabe la secuencia.");
      assert(ronda === s.serie.length, "Esa ronda ya ha pasado.");
      assert(
        Array.isArray(lista) &&
          lista.length <= s.serie.length &&
          lista.every((c) => entero(c, 0, 3)),
        "Pulsación no válida.",
      );
      for (let i = s.pulsadas; i < lista.length; i++) {
        if (lista[i] !== s.serie[i]) return acaba(s, "color");
        s.pulsadas++;
        s.last = { type: "pulsa", player: id, color: lista[i] };
      }
      s.hasta = Date.now() + RITMOS[s.ritmo].limite + MARGEN;
      if (s.pulsadas === s.serie.length) {
        s.last = { type: "ronda", player: id, color: lista.at(-1) };
        ensena(s);
      }
    },
  },
  auto: (s, id) =>
    s.turn === id && s.phase === "listo" ? { type: "empieza" } : null,
  wakeAt: (s) => s.hasta,
  despierta(s) {
    if (!s.hasta || Date.now() < s.hasta - 30) return;
    if (s.phase === "mira") {
      s.phase = "repite";
      s.hasta = Date.now() + RITMOS[s.ritmo].limite + MARGEN;
      s.last = { type: "ya" };
    } else if (s.phase === "repite") acaba(s, "tiempo");
  },
  proyectar: ({ hasta, previas, ...s }) => ({
    ...s,
    quedan: hasta ? Math.max(0, hasta - Date.now()) : null,
    paso: pasoDe(s.ritmo, s.serie.length),
    limite: RITMOS[s.ritmo].limite,
  }),
});
