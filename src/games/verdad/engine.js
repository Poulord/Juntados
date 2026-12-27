// Verdad o reto. Cada persona marca en secreto hasta dónde llega: manda el límite más bajo.
import { assert, baraja, motor, nombre } from "../mesa/base.js";
import { TARJETAS } from "./tarjetas.js";

export const NIVELES = ["suave", "normal", "fiesta", "picante", "hot"];
export const TEMAS = ["c", "x", "m"];
const ADULTO = 3;
const MINUTO = 60000;
function prepara(s) {
  const nivel = Math.min(...s.orden.map((id) => s.limites[id].nivel));
  s.nivel = NIVELES[nivel];
  // Basta con que una persona vete un tema. Nadie sabe quién ha sido.
  s.vetos = [...new Set(s.orden.flatMap((id) => s.limites[id].vetos))];
  s.mazos = {};
  s.phase = "elige";
}
function roba(s, tipo) {
  if (!s.mazos[tipo]?.length)
    s.mazos[tipo] = baraja(
      TARJETAS[s.nivel][tipo].filter(
        (t) => !t.marcas.some((m) => s.vetos.includes(m)),
      ),
    ).map((t) => t.texto);
  return s.mazos[tipo].pop();
}
function pasa(s) {
  const list = s.orden;
  s.turno++;
  s.carta = null;
  if (s.turno >= list.length * s.vueltas) {
    s.phase = "finished";
    return;
  }
  s.turn = list[s.turno % list.length];
  s.phase = "elige";
}
export default motor({
  min: 2,
  max: 12,
  crear: (ids, { vueltas }) => ({
    phase: "limites",
    vueltas: vueltas || 3,
    orden: baraja(ids),
    limites: {},
    nivel: null,
    vetos: [],
    mazos: {},
    turno: 0,
    turn: null,
    carta: null,
    hechas: Object.fromEntries(ids.map((id) => [id, { verdad: 0, reto: 0 }])),
  }),
  acciones: {
    limite(s, { nivel, vetos, adulto }, id) {
      assert(s.phase === "limites", "El nivel ya está decidido.");
      const n = NIVELES.indexOf(nivel);
      assert(n >= 0, "Elige hasta dónde llegas.");
      assert(
        n < ADULTO || adulto === true,
        "Ese nivel es solo para mayores de 18 años.",
      );
      assert(
        Array.isArray(vetos) && vetos.every((v) => TEMAS.includes(v)),
        "Tema desconocido.",
      );
      s.limites[id] = { nivel: n, vetos: [...new Set(vetos)] };
      s.last = { type: "limite", player: id };
      if (s.orden.every((p) => s.limites[p])) {
        prepara(s);
        s.turn = s.orden[0];
        s.last = { type: "nivel" };
      }
    },
    elige(s, { tipo }, id) {
      assert(s.phase === "elige", "Ya hay una tarjeta en la mesa.");
      assert(s.turn === id, `Elige ${nombre(s, s.turn)}.`);
      assert(["verdad", "reto"].includes(tipo), "¿Verdad o reto?");
      s.carta = { tipo, texto: roba(s, tipo), n: (s.carta?.n || 0) + 1 };
      s.phase = "carta";
      s.desde = Date.now();
      s.last = { type: "elige", player: id, tipo };
    },
    // Cambiar o pasar no cuesta nada ni pide explicaciones.
    cambia(s, _a, id) {
      assert(s.phase === "carta" && s.turn === id, "No es tu tarjeta.");
      s.carta = { ...s.carta, texto: roba(s, s.carta.tipo), n: s.carta.n + 1 };
      s.desde = Date.now();
      s.last = { type: "cambia", player: id };
    },
    hecho(s, _a, id) {
      assert(s.phase === "carta" && s.turn === id, "No es tu tarjeta.");
      s.hechas[id][s.carta.tipo]++;
      s.last = { type: "hecho", player: id, tipo: s.carta.tipo };
      pasa(s);
    },
    paso(s, _a, id) {
      assert(
        ["elige", "carta"].includes(s.phase) && s.turn === id,
        "No es tu turno.",
      );
      s.last = { type: "paso", player: id };
      pasa(s);
    },
    // Cualquiera puede bajar el nivel a media partida, sin decir quién.
    baja(s) {
      assert(["elige", "carta"].includes(s.phase), "Aún no hay nivel.");
      const n = NIVELES.indexOf(s.nivel);
      assert(n > 0, "Ya estáis en el nivel más tranquilo.");
      s.nivel = NIVELES[n - 1];
      s.mazos = {};
      s.carta = null;
      s.phase = "elige";
      s.last = { type: "baja" };
    },
    basta(s, _a, id) {
      assert(s.host === id, "Lo cierra el anfitrión.");
      assert(["elige", "carta"].includes(s.phase), "Aún no habéis empezado.");
      s.phase = "finished";
      s.carta = null;
      s.last = { type: "basta" };
    },
  },
  auto(s, id) {
    // Por alguien ausente solo se puede elegir lo más tranquilo.
    if (s.phase === "limites")
      return s.limites[id]
        ? null
        : { type: "limite", nivel: "suave", vetos: [] };
    return s.turn === id ? { type: "paso" } : null;
  },
  proyectar(s, id) {
    const { limites, mazos, vetos, desde, ...resto } = s;
    return {
      ...resto,
      listos: s.orden.filter((p) => limites[p]),
      mio: limites[id] || null,
      // Solo orienta: al llegar a cero no pasa nada.
      quedan:
        s.phase === "carta" ? Math.max(0, desde + MINUTO - Date.now()) : null,
    };
  },
});
