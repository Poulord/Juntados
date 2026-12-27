// Tabú por equipos. El servidor lleva el reloj y decide quién puede ver la tarjeta.
import { assert, baraja, entero, motor, nombre } from "../mesa/base.js";
import { TARJETAS } from "./tarjetas.js";

const equipoDe = (s, id) => s.equipos.findIndex((e) => e.includes(id));
function roba(s) {
  if (!s.mazo.length) s.mazo = baraja(TARJETAS.map((_, i) => i));
  s.carta = s.mazo.pop();
}
// Turnos alternos. El equipo corto repite explicadores para que ambos jueguen lo mismo.
function siguienteTurno(s) {
  s.numero++;
  const total = 2 * s.vueltas * Math.max(...s.equipos.map((e) => e.length));
  if (s.numero > total && s.numero % 2 === 1 && s.puntos[0] !== s.puntos[1]) {
    s.phase = "finished";
    s.carta = null;
    s.ganador = s.puntos[0] > s.puntos[1] ? 0 : 1;
    return;
  }
  s.prorroga = s.numero > total;
  s.turno = (s.numero - 1) % 2;
  const equipo = s.equipos[s.turno];
  s.explica = equipo[Math.floor((s.numero - 1) / 2) % equipo.length];
  s.phase = "listo";
  s.carta = null;
  s.hasta = null;
}
function resuelve(s, como) {
  s.jugadas.push({ carta: s.carta, como });
  if (como === "acierto") s.puntos[s.turno]++;
  else if (como === "tabu" || !s.suave) s.puntos[1 - s.turno]++;
  s.last = { type: como, player: s.explica, carta: s.carta };
  roba(s);
}
export default motor({
  min: 4,
  max: 16,
  crear: (ids, { modo, vueltas, segundos }) => {
    const orden = baraja(ids);
    return {
      phase: "equipos",
      suave: modo === "suave",
      vueltas: vueltas || 1,
      segundos: segundos || 60,
      equipos: [
        orden.filter((_, i) => i % 2 === 0),
        orden.filter((_, i) => i % 2),
      ],
      puntos: [0, 0],
      numero: 0,
      turno: 0,
      explica: null,
      carta: null,
      mazo: baraja(TARJETAS.map((_, i) => i)),
      jugadas: [],
      hasta: null,
    };
  },
  acciones: {
    cambia(s, { equipo }, id) {
      assert(s.phase === "equipos", "Los equipos ya están hechos.");
      assert(entero(equipo, 0, 1), "Elige equipo.");
      s.equipos = s.equipos.map((e) => e.filter((x) => x !== id));
      s.equipos[equipo].push(id);
      s.last = { type: "cambia", player: id };
    },
    empieza(s, _a, id) {
      assert(s.phase === "equipos", "La partida ya ha empezado.");
      assert(s.host === id, "Da la salida el anfitrión.");
      assert(
        s.equipos.every((e) => e.length >= 2),
        "Hacen falta al menos dos personas en cada equipo.",
      );
      siguienteTurno(s);
      s.last = { type: "empieza", player: id };
    },
    dale(s, _a, id) {
      assert(s.phase === "listo", "El reloj ya corre.");
      assert(s.explica === id, `Explica ${nombre(s, s.explica)}.`);
      s.phase = "corre";
      s.jugadas = [];
      s.hasta = Date.now() + s.segundos * 1000;
      roba(s);
      s.last = { type: "dale", player: id };
    },
    acierto(s, { carta }, id) {
      assert(s.phase === "corre", "El reloj está parado.");
      assert(s.explica === id, "Lo marca quien explica.");
      assert(carta === s.carta, "Esa tarjeta ya ha pasado.");
      resuelve(s, "acierto");
    },
    paso(s, { carta }, id) {
      assert(s.phase === "corre", "El reloj está parado.");
      assert(s.explica === id, "Lo decide quien explica.");
      assert(carta === s.carta, "Esa tarjeta ya ha pasado.");
      resuelve(s, "paso");
    },
    tabu(s, { carta }, id) {
      assert(s.phase === "corre", "El reloj está parado.");
      assert(equipoDe(s, id) !== s.turno, "Eso lo vigila el otro equipo.");
      assert(carta === s.carta, "Esa tarjeta ya ha pasado.");
      resuelve(s, "tabu");
    },
    sigue(s, _a, id) {
      assert(s.phase === "resumen", "Aún no ha acabado el turno.");
      siguienteTurno(s);
      s.last = { type: "sigue", player: id };
    },
  },
  auto(s, id) {
    if (s.phase === "listo" && s.explica === id) return { type: "dale" };
    return null;
  },
  wakeAt: (s) => (s.phase === "corre" ? s.hasta : null),
  despierta(s) {
    if (s.phase !== "corre" || Date.now() < s.hasta - 30) return;
    s.phase = "resumen";
    s.carta = null;
    s.last = { type: "tiempo" };
  },
  proyectar(s, id) {
    const { mazo, hasta, carta, ...resto } = s,
      n = s.suave ? 3 : 5,
      ficha = (i) => ({
        id: i,
        palabra: TARJETAS[i].palabra,
        tabu: TARJETAS[i].tabu.slice(0, n),
      }),
      ve = id === s.explica || equipoDe(s, id) !== s.turno;
    if (resto.last?.carta != null) {
      const { palabra } = TARJETAS[resto.last.carta];
      resto.last = { ...resto.last, palabra };
    }
    return {
      ...resto,
      miEquipo: equipoDe(s, id),
      carta: carta != null && ve ? ficha(carta) : null,
      jugadas: s.jugadas.map((j) => ({
        como: j.como,
        palabra: TARJETAS[j.carta].palabra,
      })),
      quedan: s.phase === "corre" ? Math.max(0, hasta - Date.now()) : null,
    };
  },
});
