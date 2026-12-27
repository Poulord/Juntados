// Los juegos de la segunda tanda. Partidas enteras jugadas por la propia mesa
// (la acción «cover» del anfitrión), con el reloj simulado y sin mirar el DOM.
import test from "node:test";
import assert from "node:assert/strict";
import { engines } from "../src/games/registry-server.js";
import { games } from "../src/catalog.js";
import { ARMAS, GENTE, SALAS } from "../src/games/cluedo/caso.js";
import { RUTAS, pagos } from "../src/games/trenes/mapa.js";

const gente = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "Persona" + i }));
const relojReal = Date.now;
let ahora = 1_800_000_000_000;
test.before(() => (Date.now = () => ahora));
test.after(() => (Date.now = relojReal));

// Juega con lo que la mesa haría por cada persona, o adelanta el reloj si nadie puede mover.
function juega(id, n, opciones = {}, { tope = 20000 } = {}) {
  const m = engines[id],
    ps = gente(n);
  let s = m.create(ps, opciones, "p0");
  // La patata no sale del horno hasta que lo dice el anfitrión.
  if (id === "patata") s = m.reduce(s, { type: "empieza" }, "p0", ps);
  for (let k = 0; k < tope && s.phase !== "finished"; k++) {
    let movido = false;
    for (const p of ps) {
      const antes = JSON.stringify(s);
      try {
        const next = m.reduce(s, { type: "cover", player: p.id }, "p0", ps);
        assert.equal(
          JSON.stringify(s),
          antes,
          id + ": reduce toca el original",
        );
        s = next;
        movido = true;
        break;
      } catch (e) {
        assert.match(
          e.message,
          /no espera|Solo|\.$|…$|\?$/,
          id + ": error inesperado: " + e.stack,
        );
        assert.ok(!(e instanceof TypeError), id + ": " + e.stack);
      }
    }
    if (!movido) {
      const w = m.wakeAt?.(s);
      if (w) {
        ahora = Math.max(ahora + 1, w + 1);
        s = m.reduce(s, { type: "@wake" }, null, ps);
      } else assert.fail(`${id}: mesa parada en «${s.phase}»`);
    }
    ahora += 700;
  }
  assert.equal(s.phase, "finished", `${id}: no termina`);
  for (const p of ps) JSON.stringify(m.project(s, p.id));
  return s;
}
// Las series de dos personas paran entre partidas: aquí basta con el primer resultado.
const primeras = (id, veces, opciones) => {
  const m = engines[id],
    ps = gente(2);
  for (let v = 0; v < veces; v++) {
    let s = m.create(ps, opciones || {}, "p0");
    for (let k = 0; k < 9000; k++) {
      let ok = false;
      for (const p of ps)
        try {
          s = m.reduce(s, { type: "cover", player: p.id }, "p0", ps);
          ok = true;
          break;
        } catch (e) {
          assert.ok(!(e instanceof TypeError), id + ": " + e.stack);
        }
      if (!ok || s.phase === "finished" || s.phase === "pausa") break;
    }
    assert.ok(["finished", "pausa"].includes(s.phase), `${id}: ${s.phase}`);
  }
};
for (const id of ["tres", "cuatro", "quien", "flota", "stratego"])
  test(`${id}: la mesa sabe llevar una partida hasta el final`, () =>
    primeras(id, id === "stratego" ? 4 : 40));

for (const [id, n, veces, op] of [
  ["patata", 3, 60, { vidas: 3 }],
  ["patata", 12, 10, { vidas: 1 }],
  ["patata", 4, 10, { vidas: 0 }],
  ["simon", 1, 20, {}],
  ["simon", 8, 10, {}],
  ["verdad", 5, 20, {}],
  ["intelect", 3, 6, {}],
])
  test(`${id} con ${n}: partidas completas sin nadie atascado`, () => {
    for (let i = 0; i < veces; i++) juega(id, n, op);
  });

// La mesa solo pasa por quien falta: para acabar hacen falta jugadores que acusen o construyan.
const azar = (l) => l[Math.floor(Math.random() * l.length)];
function conCabeza(id, n, jugada) {
  const m = engines[id],
    ps = gente(n);
  let s = m.create(ps, {}, "p0");
  for (let k = 0; k < 15000 && s.phase !== "finished"; k++) {
    const a = s.turn && jugada(s, k);
    if (a)
      try {
        s = m.reduce(s, a, s.turn, ps);
        continue;
      } catch (e) {
        assert.ok(!(e instanceof TypeError), e.stack);
      }
    const antes = s.seq;
    for (const p of ps)
      try {
        s = m.reduce(s, { type: "cover", player: p.id }, "p0", ps);
        break;
      } catch (e) {
        assert.ok(!(e instanceof TypeError), e.stack);
      }
    assert.ok(s.seq > antes, `${id}: mesa parada en «${s.phase}»`);
  }
  assert.equal(s.phase, "finished", id + " no termina");
  return s;
}
const cluedo = (s) => {
  if (s.phase === "sala" && !s.sospecho)
    return { type: "sospecha", quien: azar(GENTE).id, arma: azar(ARMAS).id };
  if (["tira", "sala"].includes(s.phase) && Math.random() < 0.03)
    return {
      type: "acusa",
      quien: azar(GENTE).id,
      arma: azar(ARMAS).id,
      sala: azar(SALAS).id,
    };
};
const trenes = (s) => {
  if (s.phase !== "juega" || s.robada) return;
  for (const r of RUTAS) {
    const pago = !s.rutas[r.id] && pagos(r, s.manos[s.turn])[0];
    if (pago && r.n <= s.vagones[s.turn] && Math.random() < 0.3)
      return { type: "ocupa", ruta: r.id, color: pago.color };
  }
};
// Palabras inventadas pegadas a lo que haya: la mesa las da todas por buenas.
const intelect = (s) => {
  if (s.phase !== "juega") return;
  const N = 13,
    letras = s.atril[s.turn].filter((l) => l !== "*"),
    vacio = !Object.values(s.tablero).some(Boolean);
  if (vacio && letras.length > 1) {
    const c = (N * N - 1) / 2;
    return {
      type: "pon",
      fichas: [0, 1].map((k) => ({ i: c + k, letra: letras[k] })),
    };
  }
  const libres = Array.from({ length: N * N }, (_, i) => i).filter(
    (i) =>
      !s.tablero[i] &&
      (s.tablero[i - 1] || s.tablero[i + 1] || s.tablero[i - N]),
  );
  if (letras.length)
    return { type: "pon", fichas: [{ i: azar(libres), letra: azar(letras) }] };
};
for (const [id, n, veces, f] of [
  ["intelect", 2, 10, intelect],
  ["intelect", 4, 10, intelect],
  ["cluedo", 3, 12, cluedo],
  ["cluedo", 6, 8, cluedo],
  ["trenes", 2, 8, trenes],
  ["trenes", 5, 8, trenes],
])
  test(`${id} con ${n}: partidas completas, ganadas o perdidas`, () => {
    for (let i = 0; i < veces; i++) conCabeza(id, n, f);
  });

const sinSecreto = (m, s, id, secreto, que) =>
  assert.ok(!JSON.stringify(m.project(s, id)).includes(secreto), que);

test("patata: ni la hora ni la respuesta viajan, y un ausente la suelta sin castigo", () => {
  const m = engines.patata,
    ps = gente(3);
  let s = m.reduce(m.create(ps, {}, "p0"), { type: "empieza" }, "p0", ps);
  for (const p of ps) {
    const v = m.project(s, p.id);
    assert.equal(v.explota, undefined);
    assert.equal(v.pregunta.buena, undefined);
    sinSecreto(m, s, p.id, String(s.explota), "hora de la explosión");
  }
  const tenia = s.tiene;
  assert.throws(() => m.reduce(s, { type: "suelta" }, tenia, ps));
  s = m.reduce(s, { type: "cover", player: tenia }, "p0", ps);
  assert.notEqual(s.tiene, tenia);
});

test("simon: cada partida empieza con otra tanda y el desempate enseña las dos marcas", () => {
  const m = engines.simon,
    ps = gente(2);
  let s = m.create(ps, { intentos: 1 }, "p0");
  let tandas = new Set();
  while (s.phase !== "finished") {
    if (s.phase === "listo") {
      s = m.reduce(s, { type: "empieza" }, s.turn, ps);
      assert.ok(!tandas.has(s.tanda));
      tandas.add(s.tanda);
    } else {
      ahora = s.hasta + 1;
      s = m.reduce(s, { type: "@wake" }, null, ps);
    }
  }
  assert.equal(s.final.p0.marca, 0);
  assert.equal(s.final.p0.extra, 0);
  assert.equal(s.ganadores.length, 2);
});

test("tabú: solo ven la tarjeta quien explica y el equipo contrario", () => {
  const m = engines.tabu,
    ps = gente(6);
  let s = m.create(ps, {}, "p0");
  s = m.reduce(s, { type: "empieza" }, "p0", ps);
  s = m.reduce(s, { type: "dale" }, s.explica, ps);
  const suyos = s.equipos[s.turno].filter((p) => p !== s.explica);
  assert.ok(m.project(s, s.explica).carta);
  for (const p of s.equipos[1 - s.turno]) assert.ok(m.project(s, p).carta);
  for (const p of suyos) assert.ok(!m.project(s, p).carta);
});

test("verdad o reto: manda el nivel más bajo, y picante y hot piden mayoría de edad", () => {
  const m = engines.verdad,
    ps = gente(2);
  let s = m.create(ps, {}, "p0");
  assert.throws(
    () => m.reduce(s, { type: "limite", nivel: "hot", vetos: [] }, "p0", ps),
    /18/,
  );
  s = m.reduce(
    s,
    { type: "limite", nivel: "hot", vetos: ["c"], adulto: true },
    "p0",
    ps,
  );
  const ajeno = m.project(s, "p1");
  assert.equal(ajeno.limites, undefined);
  assert.equal(ajeno.vetos, undefined);
  s = m.reduce(s, { type: "limite", nivel: "suave", vetos: [] }, "p1", ps);
  assert.equal(s.nivel, "suave");
});

test("cluedo: el sobre y las manos ajenas no viajan", () => {
  const m = engines.cluedo,
    ps = gente(3),
    s = m.create(ps, {}, "p0"),
    v = m.project(s, "p0");
  assert.ok(!v.sobre);
  assert.ok(!v.manos || Object.keys(v.manos).every((k) => k === "p0"));
});

test("intelect: el atril ajeno y la bolsa no viajan", () => {
  const m = engines.intelect,
    ps = gente(2),
    s = m.create(ps, {}, "p0"),
    v = m.project(s, "p0");
  assert.deepEqual(v.atril, s.atril.p0);
  assert.ok(!Array.isArray(v.bolsa));
});

test("trenes: ni manos, ni billetes ni mazo ajenos", () => {
  const m = engines.trenes,
    ps = gente(3),
    s = m.create(ps, {}, "p0"),
    v = m.project(s, "p0");
  assert.ok(!Array.isArray(v.mazo));
  for (const k of ["manos", "billetes", "oferta"])
    assert.ok(
      !v[k] || !v[k].p1 || typeof v[k].p1 === "number",
      k + " a la vista",
    );
});

test("stratego y flota: lo escondido llega tapado", () => {
  for (const id of ["stratego", "flota"]) {
    const m = engines[id],
      ps = gente(2);
    let s = m.create(ps, {}, "p0");
    for (const p of ["p0", "p1"])
      s = m.reduce(s, { type: "cover", player: p }, "p0", ps);
    if (id === "flota") {
      const v = m.project(s, "p0");
      assert.notDeepEqual(v.flotas?.p1, s.flotas.p1);
    } else {
      const v = m.project(s, "p0"),
        ajenas = Object.values(v.fichas).filter((f) => f && f.de === "p1");
      for (const f of ajenas) assert.ok(!f.tipo, "se ve una ficha rival");
    }
  }
});

test("catan: puntos para ganar a elegir", () => {
  const m = engines.catan,
    ps = gente(3);
  for (const goal of [5, 7, 9, 10]) {
    const s = m.create(ps, { goal }, "p0");
    assert.equal(m.project(s, "p1").goal, goal);
  }
});

test("todas las opciones del catálogo crean una partida válida", () => {
  for (const g of games.filter((g) => g.opciones)) {
    const m = engines[g.id];
    for (const o of g.opciones)
      for (const [valor] of o.valores.map((v) => (Array.isArray(v) ? v : [v])))
        assert.ok(m.create(gente(m.min), { [o.id]: valor }, "p0").phase, g.id);
  }
});
