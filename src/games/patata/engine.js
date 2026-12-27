// La patata caliente. La hora de la explosión solo la sabe el servidor.
import {
  assert,
  azar,
  baraja,
  elige,
  entero,
  motor,
  nombre,
} from "../mesa/base.js";
import { QUESTIONS } from "../trivial-questions.js";

// Del banco del Trivial, las que se leen de un vistazo.
export const RAPIDAS = QUESTIONS.filter(
  (q) =>
    ["choice", "tf"].includes(q.kind || "choice") &&
    q.text.length <= 95 &&
    (q.options || []).every((o) => o.length <= 32),
);
const CASTIGO = 1500;
const vivos = (s) =>
  s.orden.filter((id) => s.modo === "rondas" || s.vidas[id] > 0);
function pregunta(s) {
  if (!s.mazo.length) s.mazo = baraja(RAPIDAS.map((q) => q.id));
  const toca = s.mazo.pop(),
    q = RAPIDAS.find((x) => x.id === toca),
    tf = q.kind === "tf",
    orden = tf ? [0, 1] : baraja(q.options.map((_, i) => i));
  s.pregunta = {
    n: (s.pregunta?.n || 0) + 1,
    texto: q.text,
    opciones: tf ? ["Verdadero", "Falso"] : orden.map((i) => q.options[i]),
    buena: orden.indexOf(q.correct),
    tf,
  };
}
function siguienteVivo(s, id) {
  const list = vivos(s);
  let i = s.orden.indexOf(id);
  do i = (i + 1) % s.orden.length;
  while (!list.includes(s.orden[i]));
  return s.orden[i];
}
function enciende(s, id) {
  const ahora = Date.now();
  s.phase = "corre";
  s.tiene = id;
  s.desde = ahora;
  s.explota = ahora + 30000 + azar(30001);
  s.frena = 0;
  s.pases = 0;
  pregunta(s);
}
export default motor({
  min: 3,
  max: 12,
  crear: (ids, { vidas }) => {
    const rondas = vidas === 0;
    return {
      phase: "listo",
      modo: rondas ? "rondas" : "vidas",
      orden: baraja(ids),
      vidas: Object.fromEntries(ids.map((id) => [id, rondas ? 0 : vidas || 3])),
      ronda: 1,
      tiene: null,
      mazo: baraja(RAPIDAS.map((q) => q.id)),
      pregunta: null,
      hasta: null,
    };
  },
  acciones: {
    // Por alguien ausente: la patata pasa sin castigo ni pregunta.
    suelta(s, _a, id) {
      assert(s.phase === "corre" && s.tiene === id, "No tienes la patata.");
      assert(s.ausente === id, "Tendrás que contestar.");
      s.ausente = null;
      if (Date.now() >= s.explota) return explota(s);
      s.tiene = siguienteVivo(s, id);
      s.frena = 0;
      s.last = { type: "pasa", player: id, a: s.tiene };
      pregunta(s);
    },
    empieza(s, _a, id) {
      assert(s.phase === "listo", "La patata ya está en marcha.");
      assert(s.host === id, "La enciende el anfitrión.");
      enciende(s, elige(s.orden));
      s.last = { type: "enciende", player: s.tiene };
    },
    responde(s, { n, opcion }, id) {
      assert(s.phase === "corre", "Ahora no hay patata.");
      assert(s.tiene === id, `La patata la tiene ${nombre(s, s.tiene)}.`);
      assert(n === s.pregunta.n, "Esa pregunta ya ha pasado.");
      // Un fallo quema: así no compensa contestar a lo loco.
      assert(Date.now() >= s.frena, "¡Quema! Un segundo…");
      assert(
        opcion === null || entero(opcion, 0, s.pregunta.opciones.length - 1),
        "Elige una respuesta.",
      );
      // Si ya tocaba explotar, explota: el acierto llega tarde.
      if (Date.now() >= s.explota) return explota(s);
      const buena = s.pregunta.opciones[s.pregunta.buena];
      if (opcion === s.pregunta.buena) {
        s.tiene = siguienteVivo(s, id);
        s.pases++;
        s.frena = 0;
        s.last = { type: "pasa", player: id, a: s.tiene };
      } else {
        s.frena = Date.now() + CASTIGO;
        s.last = { type: "falla", player: id, buena, paso: opcion === null };
      }
      pregunta(s);
    },
  },
  auto(s, id) {
    if (s.phase !== "corre" || s.tiene !== id) return null;
    s.ausente = id;
    return { type: "suelta" };
  },
  wakeAt: (s) =>
    s.phase === "corre" ? s.explota : s.phase === "boom" ? s.hasta : null,
  despierta(s) {
    if (s.phase === "corre" && Date.now() >= s.explota - 30) explota(s);
    else if (s.phase === "boom" && Date.now() >= s.hasta - 30) {
      s.ronda++;
      enciende(s, siguienteVivo(s, s.quemado));
      s.last = { type: "enciende", player: s.tiene };
    }
  },
  proyectar(s, id) {
    const { explota, mazo, hasta, desde, frena, pregunta: p, ...resto } = s;
    return {
      ...resto,
      // La respuesta buena no viaja nunca, y la hora de la explosión tampoco.
      pregunta:
        p && s.phase === "corre"
          ? { n: p.n, texto: p.texto, opciones: p.opciones, tf: p.tf }
          : null,
      caliente: s.phase === "corre" ? Date.now() - desde : 0,
      quema: s.tiene === id ? Math.max(0, frena - Date.now()) : 0,
    };
  },
});
function explota(s) {
  const id = s.tiene;
  s.quemado = id;
  s.last = { type: "boom", player: id };
  if (s.modo === "rondas") {
    s.vidas[id]++;
    if (s.ronda >= 10) {
      const min = Math.min(...Object.values(s.vidas));
      s.ganadores = s.orden.filter((p) => s.vidas[p] === min);
      s.phase = "finished";
      return;
    }
  } else {
    s.vidas[id]--;
    if (!s.vidas[id]) {
      s.last.fuera = true;
      (s.caidos ??= []).unshift(id);
    }
    if (vivos(s).length === 1) {
      s.ganadores = vivos(s);
      s.phase = "finished";
      return;
    }
  }
  s.phase = "boom";
  s.hasta = Date.now() + 4500;
}
