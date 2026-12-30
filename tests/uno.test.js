import test from "node:test";
import assert from "node:assert/strict";
import engine, {
  COLORS,
  fits,
  makeDeck,
  open,
  points,
  top,
} from "../src/games/uno/engine.js";

const people = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "P" + i }));
const card = (color, value, id) => ({ id, color, value });
const all = (s) => [
  ...s.deck,
  ...s.discard,
  ...s.players.flatMap((p) => p.hand),
];
function conserved(s) {
  const ids = all(s).map((c) => c.id);
  assert.equal(ids.length, 108);
  assert.equal(new Set(ids).size, 108);
}
// Mesa preparada a mano: turno de p0, rojo 5 en la mesa.
function table(hands, { color = "red", value = "5" } = {}) {
  const s = engine.reduce(
    engine.create(people(hands.length)),
    { type: "begin", target: 200 },
    "p0",
  );
  const deck = makeDeck();
  const pull = (c, v) =>
    deck.splice(
      deck.findIndex((x) => x.color === c && x.value === v),
      1,
    )[0];
  s.discard = [pull(color, value)];
  s.players.forEach((p, i) => {
    p.hand = hands[i].map((x) => pull(...x.split(" ")));
    p.said = false;
  });
  s.deck = deck;
  Object.assign(s, {
    color,
    turn: 0,
    dir: 1,
    phase: "play",
    drawn: null,
    pending: null,
    open: null,
  });
  return s;
}
const find = (s, i, text) => {
  const [c, v] = text.split(" ");
  return s.players[i].hand.find((x) => x.color === c && x.value === v).id;
};
const put = (s, i, text, color) =>
  engine.reduce(s, { type: "play", card: find(s, i, text), color }, "p" + i);
const go = (s, i, type, more) => engine.reduce(s, { type, ...more }, "p" + i);
function illegal(s, i, action, pattern) {
  const before = JSON.stringify(s);
  assert.throws(() => engine.reduce(s, action, "p" + i), pattern);
  assert.equal(JSON.stringify(s), before);
}

test("baraja oficial de 108 cartas", () => {
  const deck = makeDeck(),
    count = (f) => deck.filter(f).length;
  assert.equal(deck.length, 108);
  assert.equal(
    count((c) => c.value === "0"),
    4,
  );
  assert.equal(
    count((c) => /^[1-9]$/.test(c.value)),
    72,
  );
  for (const v of ["skip", "reverse", "draw2"])
    assert.equal(
      count((c) => c.value === v),
      8,
    );
  assert.equal(
    count((c) => c.value === "wild"),
    4,
  );
  assert.equal(
    count((c) => c.value === "wild4"),
    4,
  );
  assert.equal(
    deck.reduce((a, c) => a + points(c), 0),
    4 * (90 + 6 * 20) + 8 * 50,
  );
});
test("los ajustes son del anfitrión y repartir da 7 cartas", () => {
  let s = engine.create(people(4));
  illegal(s, 1, { type: "begin" }, /anfitrión/);
  illegal(s, 0, { type: "options", target: 7 }, /meta/);
  s = go(s, 0, "options", { target: 500 });
  assert.equal(s.target, 500);
  s = go(s, 0, "begin");
  conserved(s);
  assert.ok(s.players.every((p) => p.hand.length === 7 || p.hand.length === 9));
});
test("casan color, número y acción; fuera de turno y cartas ajenas no", () => {
  const s = table([
    ["blue 5", "red 9", "green 3", "wild wild"],
    ["red 1", "blue 1"],
  ]);
  assert.equal(put(s, 0, "blue 5").color, "blue");
  assert.equal(put(s, 0, "red 9").turn, 1);
  illegal(s, 0, { type: "play", card: find(s, 0, "green 3") }, /No pega/);
  illegal(s, 0, { type: "play", card: find(s, 1, "red 1") }, /tu mano/);
  illegal(s, 1, { type: "play", card: find(s, 1, "red 1") }, /toca/);
  illegal(s, 0, { type: "play", card: find(s, 0, "wild wild") }, /color/);
  illegal(s, 0, { type: "pass" }, /roba/);
  illegal(s, 0, { type: "nada" }, /no existe/);
  illegal(s, 0, null, /no existe/);
  assert.equal(put(s, 0, "wild wild", "green").color, "green");
});
test("+2, salta y cambio de sentido con varias personas", () => {
  const hand = ["red draw2", "red skip", "red reverse", "red 1"];
  const s = table([hand, ["blue 1"], ["blue 2"], ["blue 3"]]);
  let r = put(s, 0, "red draw2");
  assert.equal(r.players[1].hand.length, 3);
  assert.equal(r.turn, 2);
  assert.equal(put(s, 0, "red skip").turn, 2);
  r = put(s, 0, "red reverse");
  assert.equal(r.turn, 3);
  assert.equal(r.dir, -1);
});
test("con dos personas todas las acciones devuelven el turno", () => {
  const s = table([
    ["red draw2", "red skip", "red reverse", "red 1"],
    ["blue 1", "blue 2"],
  ]);
  for (const c of ["red draw2", "red skip", "red reverse"])
    assert.equal(put(s, 0, c).turn, 0);
});
test("un +2 no se acumula con otro +2", () => {
  const s = put(
    table([
      ["red draw2", "red 1", "red 2"],
      ["blue draw2", "blue 1"],
      ["blue 2"],
    ]),
    0,
    "red draw2",
  );
  assert.equal(s.turn, 2);
  assert.equal(s.players[1].hand.length, 4);
});
test("+4: aceptar, desafiar con razón y desafiar sin ella", () => {
  const honest = table([
    ["wild wild4", "blue 1", "green 2"],
    ["red 1"],
    ["red 2"],
  ]);
  let s = put(honest, 0, "wild wild4", "blue");
  assert.equal(s.phase, "challenge");
  illegal(s, 1, { type: "draw" }, /\+4/);
  illegal(s, 2, { type: "challenge" }, /toca/);
  let r = go(s, 1, "accept");
  assert.equal(r.players[1].hand.length, 5);
  assert.equal(r.turn, 2);
  r = go(s, 1, "challenge");
  assert.equal(r.players[1].hand.length, 7);
  assert.equal(r.turn, 2);
  // Tener el mismo número en otro color no hace ilegal el +4.
  const bluff = table([
    ["wild wild4", "red 1", "green 2"],
    ["red 3"],
    ["red 2"],
  ]);
  s = put(bluff, 0, "wild wild4", "blue");
  // Nadie puede saber por la proyección si era farol.
  assert.ok(!JSON.stringify(engine.project(s, "p1")).includes("bluff"));
  r = go(s, 1, "challenge");
  assert.equal(r.players[0].hand.length, 6);
  assert.equal(r.players[1].hand.length, 1);
  assert.equal(r.turn, 1);
  assert.equal(r.phase, "play");
  assert.equal(engine.project(r, "p1").reveal.cards.length, 2);
  assert.equal(engine.project(r, "p2").reveal, null);
  conserved(r);
});
test("robar: se puede jugar solo la robada, o pasar", () => {
  const s = table([["blue 1", "red 9"], ["red 1"]]);
  const i = s.deck.findIndex((c) => c.color === "red" && c.value === "7");
  s.deck.push(...s.deck.splice(i, 1));
  const r = go(s, 0, "draw");
  assert.equal(r.phase, "drawn");
  assert.equal(engine.project(r, "p1").drawn, null);
  illegal(r, 0, { type: "play", card: find(r, 0, "red 9") }, /robar/);
  illegal(r, 0, { type: "draw" }, /Ya has robado/);
  assert.equal(put(r, 0, "red 7").turn, 1);
  assert.equal(go(r, 0, "pass").turn, 1);
  // Si no pega, el turno pasa solo.
  const j = s.deck.findIndex((c) => c.color === "green" && c.value === "7");
  s.deck.push(...s.deck.splice(j, 1));
  assert.equal(go(s, 0, "draw").turn, 1);
});
test("cantar uno antes o después, y pillar hasta que actúe el siguiente", () => {
  const s = table([
    ["red 1", "red 2"],
    ["red 3", "blue 3"],
    ["red 4", "blue 4"],
  ]);
  let r = put(s, 0, "red 1");
  assert.equal(r.open, "p0");
  illegal(r, 0, { type: "catch", player: "p0" }, /quién/);
  assert.equal(go(r, 2, "catch", { player: "p0" }).players[0].hand.length, 3);
  const late = put(r, 1, "red 3");
  assert.equal(late.open, "p1");
  illegal(late, 2, { type: "catch", player: "p0" }, /Tarde/);
  const said = go(r, 0, "uno");
  illegal(said, 1, { type: "catch", player: "p0" }, /Tarde/);
  illegal(said, 0, { type: "uno" }, /Ya lo has/);
  // Avisar antes de echar la penúltima es secreto hasta echarla.
  r = go(s, 0, "uno");
  assert.equal(engine.project(r, "p1").players[0].said, false);
  r = put(r, 0, "red 1");
  assert.equal(r.open, null);
  assert.equal(engine.project(r, "p1").players[0].said, true);
  illegal(s, 1, { type: "uno" }, /una carta/);
});
test("primera carta especial", () => {
  const start = (value, color = "red", n = 4) => {
    const s = table(Array(n).fill([]));
    s.dealer = 0;
    open(s, card(color, value, 0));
    return s;
  };
  assert.equal(start("3").turn, 1);
  assert.equal(start("skip").turn, 2);
  let s = start("reverse");
  assert.deepEqual([s.turn, s.dir], [0, -1]);
  s = start("draw2");
  assert.deepEqual([s.turn, s.players[1].hand.length], [2, 2]);
  s = start("wild", "wild");
  assert.deepEqual([s.turn, s.phase], [1, "color"]);
  assert.equal(start("skip", "red", 2).turn, 0);
  assert.equal(start("reverse", "red", 2).turn, 0);
  for (let i = 0; i < 400; i++) {
    const r = go(engine.create(people(3)), 0, "begin");
    assert.notEqual(r.discard[0].value, "wild4");
  }
});
test("se rebaraja el descarte dejando la última carta", () => {
  const s = table([["blue 1"], ["red 1"]]);
  const last = s.discard[0];
  s.discard = [...s.deck.splice(0), last];
  const r = go(s, 0, "draw");
  assert.equal(top(r).id, last.id);
  assert.equal(r.discard.length, 1);
  conserved(r);
});
test("puntuación, última carta con castigo, siguiente ronda y final", () => {
  const s = table([["red draw2"], ["wild wild", "blue 7"], ["green skip"]]);
  let r = put(s, 0, "red draw2");
  const drawn = r.players[1].hand.slice(2).reduce((a, c) => a + points(c), 0);
  assert.equal(r.phase, "round-end");
  assert.equal(r.players[0].score, 50 + 7 + 20 + drawn);
  assert.equal(r.players[1].hand.length, 4);
  const next = go(r, 1, "next");
  assert.equal(next.round, 2);
  assert.equal(next.players[0].score, r.players[0].score);
  s.target = 0;
  r = put(s, 0, "red draw2");
  assert.equal(r.phase, "finished");
  illegal(r, 0, { type: "next" }, /terminado/);
});
test("ganar con un +4 hace robar cuatro al siguiente sin desafío", () => {
  const before = table([["wild wild4"], ["red 1"]]);
  before.target = 500;
  const s = put(before, 0, "wild wild4", "red");
  assert.equal(s.phase, "round-end");
  assert.equal(s.players[1].hand.length, 5);
});
test("la proyección no enseña manos, mazo ni cartas robadas", () => {
  const s = go(
    table([["blue 1", "red 9"], ["red 1", "red 2"], ["red 8"]]),
    0,
    "draw",
  );
  for (const id of ["p1", "p2"]) {
    const v = engine.project(s, id);
    assert.equal(typeof v.deck, "number");
    for (const p of v.players) assert.equal(!!p.hand, p.id === id);
    // Cada cual ve lo que ha robado (un +2 de salida, por ejemplo), nunca lo ajeno.
    assert.ok(v.events.every((e) => !e.cards || e.by === id));
  }
  assert.ok(engine.project(s, "p0").events.some((e) => e.cards));
});
test("el anfitrión salta a quien bloquea y quien vuelve se reincorpora", () => {
  const s = table([
    ["red 1", "red 2", "red 3"],
    ["blue 1"],
    ["red 8", "red 7"],
  ]);
  illegal(s, 1, { type: "host-skip", player: "p0" }, /anfitrión/);
  illegal(s, 0, { type: "host-skip", player: "p1" }, /turno/);
  let r = put(s, 0, "red 1");
  r = go(r, 0, "host-away", { player: "p1" });
  assert.equal(r.turn, 2);
  r = put(r, 2, "red 8");
  r = put(r, 0, "red 2");
  assert.equal(r.turn, 2);
  r = go(r, 1, "back");
  assert.equal(r.players[1].away, false);
  assert.equal(go(r, 0, "host-skip", { player: "p2" }).turn, 0);
  const w = table([["wild wild4", "blue 2", "blue 3"], ["red 1"], ["red 2"]]);
  w.players[1].away = true;
  const x = put(w, 0, "wild wild4", "blue");
  assert.equal(x.players[1].hand.length, 5);
  assert.equal(x.turn, 2);
});
test("partidas completas al azar de 2 a 8 personas", () => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  for (let game = 0; game < 42; game++) {
    const n = 2 + (game % 7);
    let s = go(engine.create(people(n)), 0, "begin", {
      target: pick([0, 100, 200]),
    });
    let moves = 0;
    while (s.phase !== "finished") {
      assert.ok(++moves < 20000, "la partida no termina");
      const p = s.players[s.turn],
        i = s.turn,
        previous = s;
      if (s.phase === "round-end") s = go(s, i, "next");
      else if (s.phase === "color")
        s = go(s, i, "color", { color: pick(COLORS) });
      else if (s.phase === "challenge")
        s = go(s, i, pick(["accept", "challenge"]));
      else {
        if (s.open && Math.random() < 0.3) {
          const hunter = s.players.findIndex((x) => x.id !== s.open);
          s = go(s, hunter, "catch", { player: s.open });
        }
        if (p.hand.length === 2 && !p.said && Math.random() < 0.6)
          s = go(s, i, "uno");
        const legal = engine.project(s, p.id).legal;
        assert.deepEqual(
          legal,
          s.players[i].hand
            .filter(
              (c) =>
                (s.phase === "play" || c.id === s.drawn) &&
                fits(c, s.color, top(s)),
            )
            .map((c) => c.id),
        );
        if (legal.length && Math.random() < 0.9)
          s = go(s, i, "play", { card: pick(legal), color: pick(COLORS) });
        else s = go(s, i, s.phase === "drawn" ? "pass" : "draw");
      }
      assert.notEqual(s, previous);
      conserved(s);
    }
    assert.ok(
      !s.target || Math.max(...s.players.map((p) => p.score)) >= s.target,
    );
  }
});
