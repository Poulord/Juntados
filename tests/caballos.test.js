import test from "node:test";
import assert from "node:assert/strict";
import engine, { ranking, SUITS } from "../src/games/caballos/engine.js";
const people = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `Jugador ${i}` }));
const four = people(4);
const act = (s, i, type, more = {}) =>
  engine.reduce(s, { type, ...more }, `p${i}`, four);
const illegal = (s, i, a, message) => {
  const before = structuredClone(s);
  assert.throws(() => engine.reduce(s, a, `p${i}`, four), message);
  assert.deepEqual(s, before);
};
function betting() {
  let s = engine.create(four);
  s = act(s, 0, "bet", { suit: "oros", amount: 5 });
  s = act(s, 1, "bet", { suit: "copas", amount: 3 });
  s = act(s, 2, "bet", { suit: "copas", amount: 1 });
  return act(s, 3, "bet", { suit: "bastos", amount: 10 });
}
// El mazo se roba por el final.
const rig = (s, draws, side) => {
  s.deck = draws.map((suit, i) => `${suit}-${(i % 7) + 1}`).reverse();
  if (side) s.side = side.map((suit) => ({ card: `${suit}-12`, open: false }));
  return s;
};
const draw = (s, n = 1) => {
  while (n--) s = act(s, 0, "card");
  return s;
};

test("de 2 a 12 personas; corren los caballos y quedan 36 cartas entre pista y mazo", () => {
  for (const n of [1, 13]) assert.throws(() => engine.create(people(n)));
  for (const n of [2, 12])
    assert.equal(engine.create(people(n)).players.length, n);
  const s = engine.create(four),
    all = [...s.deck, ...s.side.map((c) => c.card)];
  assert.equal(s.side.length, 7);
  assert.equal(new Set(all).size, 36);
  assert.ok(all.every((c) => !c.endsWith("-11")));
});
test("apuestas de 1 a 10, se pueden cambiar hasta la salida", () => {
  let s = engine.create(four);
  for (const amount of [0, 11, 1.5, "3", undefined])
    illegal(s, 1, { type: "bet", suit: "oros", amount });
  illegal(s, 1, { type: "bet", suit: "picas", amount: 2 });
  s = act(s, 1, "bet", { suit: "oros", amount: 2 });
  s = act(s, 1, "bet", { suit: "bastos", amount: 10 });
  assert.deepEqual(s.players[1].bet, { suit: "bastos", amount: 10 });
  illegal(s, 0, { type: "start" }, /sin apostar/);
  illegal(s, 1, { type: "start", force: true }, /quien ha creado/);
  const none = act(s, 1, "unbet");
  illegal(none, 0, { type: "start", force: true }, /Sin apuestas/);
  s = act(s, 0, "start", { force: true });
  assert.equal(s.phase, "race");
  illegal(s, 1, { type: "bet", suit: "oros", amount: 1 }, /cerradas/);
});
test("ajustes: longitud, modo y carreras, solo el anfitrión y antes de empezar", () => {
  let s = engine.create(four);
  illegal(s, 1, { type: "settings", length: 5 });
  for (const bad of [{ length: 4 }, { mode: "x" }, { races: 2 }])
    illegal(s, 0, { type: "settings", ...bad });
  s = act(s, 0, "settings", { length: 9, mode: "puntos", races: 5 });
  assert.equal(s.side.length, 9);
  assert.equal(s.deck.length, 27);
  s = act(s, 0, "bet", { suit: "oros", amount: 1 });
  s = act(s, 0, "start", { force: true });
  illegal(s, 0, { type: "settings", length: 5 });
});
test("cada carta avanza el caballo de su palo; solo el anfitrión destapa", () => {
  let s = rig(act(betting(), 0, "start"), ["oros", "oros", "copas"]);
  illegal(s, 1, { type: "card" });
  s = draw(s, 3);
  assert.deepEqual(s.position, { oros: 2, copas: 1, espadas: 0, bastos: 0 });
  assert.equal(s.last.card, "copas-3");
  assert.ok(s.side.every((c) => !c.open));
});
test("al pasar los cuatro por un tramo se destapa su carta y ese palo retrocede uno", () => {
  let s = act(betting(), 0, "start");
  s = rig(
    s,
    [
      "oros",
      "copas",
      "espadas",
      "bastos",
      "bastos",
      "copas",
      "espadas",
      "oros",
    ],
    ["bastos", "oros", "oros", "oros", "oros", "oros", "oros"],
  );
  s = draw(s, 3);
  assert.equal(s.side[0].open, false);
  s = draw(s);
  assert.deepEqual(s.last.flips, [
    { at: 0, card: "bastos-12", suit: "bastos" },
  ]);
  assert.equal(s.position.bastos, 0);
  s = draw(s); // bastos vuelve al tramo 1: esa carta ya no se repite
  assert.deepEqual(s.last.flips, []);
  assert.equal(s.position.bastos, 1);
  s = draw(s, 3);
  assert.equal(s.side[1].open, false);
  assert.deepEqual(s.position, { oros: 2, copas: 2, espadas: 2, bastos: 1 });
});
test("gana quien cruza la meta; quien acierta reparte el doble y quien falla lo suyo", () => {
  let s = rig(act(betting(), 0, "start"), Array(8).fill("copas"));
  s = draw(s, 7);
  assert.equal(s.phase, "race");
  s = draw(s);
  assert.equal(s.winner, "copas");
  assert.equal(s.phase, "give");
  assert.deepEqual(
    s.players.map((p) => [p.lost, p.toGive]),
    [
      [5, 0],
      [0, 6],
      [0, 2],
      [10, 0],
    ],
  );
  illegal(s, 0, { type: "give", shares: { p1: 1 } }, /nada que repartir/);
  illegal(s, 1, { type: "give", shares: { p0: 5 } }, /justo 6/);
  illegal(s, 1, { type: "give", shares: { p1: 6 } }, /para los demás/);
  illegal(s, 1, { type: "give", shares: { p0: 7, p2: -1 } });
  illegal(s, 1, { type: "give", shares: { z: 6 } });
  illegal(s, 1, { type: "give" });
  s = act(s, 1, "give", { shares: { p0: 4, p2: 2 } });
  illegal(s, 1, { type: "give", shares: { p0: 6 } }, /Ya has/);
  illegal(s, 0, { type: "next" });
  s = act(s, 2, "give", { shares: { p3: 2, p0: 0 } });
  assert.equal(s.phase, "results");
  assert.deepEqual(
    s.players.map((p) => [p.took, p.gave, p.got]),
    [
      [9, 0, 4],
      [0, 6, 0],
      [2, 2, 2],
      [12, 0, 2],
    ],
  );
  assert.deepEqual(
    ranking(s.players).map((r) => [r.id, r.place, r.saldo]),
    [
      ["p1", 1, 6],
      ["p2", 2, 0],
      ["p0", 3, -9],
      ["p3", 4, -12],
    ],
  );
});
test("si nadie acertó se pasa directo a los resultados", () => {
  const s = draw(rig(act(betting(), 0, "start"), Array(8).fill("espadas")), 8);
  assert.equal(s.phase, "results");
});
test("cuando se acaba el mazo se vuelven a barajar los descartes", () => {
  let s = act(betting(), 0, "start");
  s = draw(rig(s, ["oros", "copas"]), 2);
  s = draw(s);
  assert.equal(s.deck.length + s.discard.length, 2);
  assert.equal(s.discard.length, 1);
});
test("el anfitrión reparte a partes iguales por quien se ha ido", () => {
  let s = draw(rig(act(betting(), 0, "start"), Array(8).fill("bastos")), 8);
  illegal(s, 1, { type: "cover", player: "p3" });
  illegal(s, 0, { type: "cover", player: "nadie" });
  s = act(s, 0, "cover", { player: "p3" });
  assert.deepEqual(s.players[3].given, { p0: 7, p1: 7, p2: 6 });
});
test("varias carreras acumulan clasificación y luego termina", () => {
  let s = betting();
  for (let race = 1; race <= 3; race++) {
    if (race > 1) {
      assert.equal(s.race, race);
      assert.ok(s.players.every((p) => p.bet === null));
      s = act(s, 0, "bet", { suit: "oros", amount: 1 });
    }
    s = draw(
      rig(act(s, 0, "start", { force: true }), Array(8).fill("espadas")),
      8,
    );
    s = act(s, 0, "next");
  }
  assert.equal(s.phase, "finished");
  assert.equal(s.history.length, 3);
  assert.equal(s.players[0].took, 7);
  illegal(s, 0, { type: "next" });
});
test("la vista esconde el mazo y las cartas tapadas", () => {
  const s = act(betting(), 0, "start"),
    text = JSON.stringify(engine.project(s, "p0"));
  for (const c of [...s.deck, ...s.side.map((x) => x.card)])
    assert.ok(!text.includes(`"${c}"`));
});
test("400 veladas completas al azar terminan y cuadran", () => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wins = Object.fromEntries(SUITS.map((p) => [p, 0]));
  for (let g = 0; g < 400; g++) {
    const n = 2 + (g % 11),
      who = people(n),
      go = (i, a) => (s = engine.reduce(s, a, `p${i}`, who));
    let s = engine.create(who),
      steps = 0;
    go(0, {
      type: "settings",
      length: 5 + (g % 5),
      races: pick([1, 3, 5]),
      mode: pick(["sorbos", "puntos"]),
    });
    while (s.phase !== "finished") {
      assert.ok(++steps < 3000);
      if (s.phase === "bets") {
        for (let i = 0; i < n; i++)
          if (!i || Math.random() < 0.9)
            go(i, {
              type: "bet",
              suit: pick(SUITS),
              amount: 1 + Math.floor(Math.random() * 10),
            });
        go(0, { type: "start", force: true });
      } else if (s.phase === "race") {
        go(0, { type: "card" });
        const { position } = s;
        assert.ok(SUITS.every((p) => position[p] >= 0));
        assert.equal(s.deck.length + s.discard.length + s.side.length, 36);
        const cleared = Math.min(...Object.values(position));
        s.side.forEach((c, k) => k < cleared && assert.ok(c.open));
        if (s.winner) wins[s.winner]++;
      } else if (s.phase === "give") {
        const i = s.players.findIndex((p) => p.toGive && !p.given),
          shares = {};
        for (let k = 0; k < s.players[i].toGive; k++) {
          const to = `p${(i + 1 + Math.floor(Math.random() * (n - 1))) % n}`;
          shares[to] = (shares[to] || 0) + 1;
        }
        go(i, { type: "give", shares });
      } else go(0, { type: "next" });
    }
    assert.equal(s.history.length, s.settings.races);
    const lost = s.history
      .flatMap((r) => r.players)
      .reduce((x, p) => x + p.lost, 0);
    const total = (key) => s.players.reduce((x, p) => x + p[key], 0);
    assert.equal(total("took"), total("gave") + lost);
  }
  assert.ok(Object.values(wins).every((n) => n > 100));
});
