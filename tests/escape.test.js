// El faro de Punta Perdida, resuelto de principio a fin solo con lo que ve el equipo.
import test from "node:test";
import assert from "node:assert/strict";
import motor from "../src/games/escape/engine.js";
import {
  LADO_TUBOS as N,
  SIMBOLOS,
  fluye,
  gira,
} from "../src/games/escape/datos.js";

const ps = [
  { id: "a", name: "Ana" },
  { id: "b", name: "Beto" },
];
// Giros que hay que dar a cada tubo, buscando un camino de la entrada a la salida.
function tuberia(t) {
  const op = { 1: 4, 4: 1, 2: 8, 8: 2 },
    paso = { 1: [0, -1], 2: [1, 0], 4: [0, 1], 8: [-1, 0] },
    giros = {};
  const anda = (x, y, entra, visto) => {
    const i = y * N + x;
    if (x < 0 || y < 0 || x >= N || y >= N || visto.has(i)) return false;
    let v = t[i];
    for (let n = 0; n < 4; n++, v = gira(v)) {
      if (!(v & entra)) continue;
      if (i === N * N - 1 && v & 2) return ((giros[i] = n), true);
      visto.add(i);
      for (const s of [1, 2, 4, 8])
        if (
          s !== entra &&
          v & s &&
          anda(x + paso[s][0], y + paso[s][1], op[s], visto)
        )
          return ((giros[i] = n), true);
      visto.delete(i);
    }
    return false;
  };
  return anda(0, 0, 8, new Set()) ? giros : null;
}
function partida() {
  let s = motor.create(ps, { minutos: 45 }, "a");
  const haz = (a, id = "a") => (s = motor.reduce(s, a, id, ps)),
    ve = () => motor.project(s, "a").ver;
  return { haz, ve, s: () => s };
}
function resuelve() {
  const { haz, ve, s } = partida(),
    coge = (objeto) => haz({ type: "coge", objeto }),
    une = (a, b) => haz({ type: "combina", a, b }),
    usa = (objeto, en) => haz({ type: "usa", objeto, en }),
    clave = (cierre, valor) => haz({ type: "clave", cierre, valor }),
    ir = (sala) => haz({ type: "ir", sala });
  haz({ type: "empieza" });
  let v = ve();
  clave(
    "cajon",
    v.postal.map((p) => v.azulejos.find((a) => a.id === p).n).join(""),
  );
  ["iman", "cuerda", "lata", "pila"].forEach(coge);
  une("iman", "cuerda");
  usa("anzuelo", "rejilla");
  usa("llave", "puerta");
  usa("manivela", "trampilla");
  ir("cuarto");
  coge("abrelatas");
  usa("pila", "radio");
  v = ve();
  clave("radio", v.reloj.hora + String(v.reloj.minuto).padStart(2, "0"));
  clave(
    "baul",
    [...v.diario]
      .sort((a, b) => a.dia - b.dia)
      .map((d) => d.texto[0])
      .join(""),
  );
  une("lata", "abrelatas");
  ir("cocina");
  usa("sardinas", "gato");
  ir("maquinas");
  assert.throws(() => haz({ type: "tubo", i: 0 }), /oscuro/);
  usa("cerillas", "farol");
  usa("fusible", "palancas");
  const giros = tuberia(s().tubos);
  assert.ok(giros, "tuberías sin solución");
  for (const [i, n] of Object.entries(giros))
    for (let k = 0; k < n; k++)
      if (!s().hecho.tubos) haz({ type: "tubo", i: +i });
  assert.ok(s().hecho.tubos && fluye(s().tubos));
  v = ve();
  [...v.banderas].reverse().forEach((b, i) => {
    if (!s().hecho.palancas && !!s().palancas[i] !== !!b)
      haz({ type: "palanca", i });
  });
  assert.ok(s().hecho.palancas);
  for (const color of v.cancion) haz({ type: "valvula", color });
  haz({ type: "arranca" });
  ir("linterna");
  usa("bombilla", "lampara");
  v = ve();
  v.cielo.forEach((c, i) => {
    const meta = SIMBOLOS.indexOf(
      v.mapa.find((m) => m.constelacion === c).signo,
    );
    while (!s().hecho.lente && s().anillos[i] !== meta)
      haz({ type: "anillo", i, n: 1 });
  });
  assert.ok(s().hecho.lente);
  clave("senal", v.placa.find((p) => p.faro === "Punta Perdida").luz);
  return s();
}
test("se resuelve siempre con la guía, sea cual sea el sorteo", () => {
  for (let i = 0; i < 300; i++) {
    const s = resuelve();
    assert.equal(s.phase, "finished");
    assert.equal(s.gana, true);
  }
});
test("la clave no viaja y no se puede ir a una sala cerrada", () => {
  const { haz, s } = partida();
  haz({ type: "empieza" });
  assert.equal(motor.project(s(), "a").clave, undefined);
  assert.throws(() => haz({ type: "ir", sala: "linterna" }));
  assert.throws(() => haz({ type: "coge", objeto: "bombilla" }));
  assert.throws(() => haz({ type: "usa", objeto: "llave", en: "puerta" }));
});
test("al acabarse el tiempo se puede seguir sin reloj", () => {
  const real = Date.now;
  const { haz, s } = partida();
  haz({ type: "empieza" });
  try {
    const w = motor.wakeAt(s());
    Date.now = () => w + 1;
    haz({ type: "@wake" }, null);
    assert.equal(s().phase, "tarde");
    haz({ type: "libre" }, "b");
    assert.equal(s().phase, "juego");
    assert.equal(motor.wakeAt(s()), null);
  } finally {
    Date.now = real;
  }
});
