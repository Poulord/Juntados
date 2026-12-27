import test from "node:test";
import assert from "node:assert/strict";
import engine, {
  PRICE,
  START,
  column,
  makeCard,
  winning,
} from "../src/games/bingo/engine.js";

const people = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "P" + i }));
const go = (s, i, type, more) => engine.reduce(s, { type, ...more }, "p" + i);
const total = (s) =>
  s.pot + s.carry + s.players.reduce((a, p) => a + p.chips, 0);
function illegal(s, i, action, pattern) {
  const before = JSON.stringify(s);
  assert.throws(() => engine.reduce(s, action, "p" + i), pattern);
  assert.equal(JSON.stringify(s), before);
}
const nums = (card) => card.rows.flat().filter(Boolean);
const row = (card, i) => card.rows[i].filter(Boolean);
const started = (n) => go(engine.create(people(n)), 0, "start");
// Dos personas con el mismo cartón: el empate queda garantizado.
function twins(n = 3) {
  const s = started(n);
  s.players[1].cards = JSON.parse(JSON.stringify(s.players[0].cards));
  return s;
}

test("cartones: 15 números, 5 por fila, decenas en su columna y ninguna vacía", () => {
  for (let i = 0; i < 3000; i++) {
    const rows = makeCard();
    assert.equal(new Set(rows.flat().filter(Boolean)).size, 15);
    for (const r of rows) {
      assert.equal(r.length, 9);
      assert.equal(r.filter(Boolean).length, 5);
    }
    for (let c = 0; c < 9; c++) {
      const col = rows.map((r) => r[c]).filter(Boolean);
      assert.ok(col.length >= 1 && col.length <= 2);
      assert.deepEqual(
        col,
        [...col].sort((a, b) => a - b),
      );
      for (const n of col) assert.equal(column(n), c);
    }
  }
  assert.deepEqual([1, 9, 10, 79, 80, 90].map(column), [0, 0, 1, 7, 8, 8]);
});
test("compra de cartones, premios y permisos del anfitrión", () => {
  let s = engine.create(people(3));
  for (const count of [0, 4, "2", 1.5, null])
    illegal(s, 1, { type: "want", count }, /1, 2 o 3/);
  s = go(s, 1, "want", { count: 3 });
  illegal(s, 1, { type: "start" }, /anfitrión/);
  illegal(s, 0, { type: "draw" }, /cartones/);
  s = go(s, 0, "start");
  assert.deepEqual(
    s.players.map((p) => p.cards.length),
    [1, 3, 1],
  );
  assert.equal(s.pot, 5 * PRICE);
  assert.equal(s.prizes.line + s.prizes.bingo, s.pot);
  assert.equal(total(s), 3 * START);
  illegal(s, 1, { type: "draw" }, /anfitrión/);
  illegal(s, 1, { type: "want", count: 1 }, /antes/);
});
test("salen las 90 bolas sin repetir y un doble toque no saca dos", () => {
  let s = started(2);
  for (let i = 0; i < 90; i++) s = go(s, 0, "draw", { after: i });
  assert.equal(new Set(s.balls).size, 90);
  illegal(s, 0, { type: "draw" }, /90/);
  illegal(
    go(started(2), 0, "draw"),
    0,
    { type: "draw", after: 0 },
    /ya ha salido/,
  );
  // Nadie canta: el bote pasa a la siguiente.
  s = go(s, 0, "settle");
  assert.equal(s.carry, 2 * PRICE);
  s = go(s, 0, "start");
  assert.equal(s.pot, 4 * PRICE);
  assert.equal(total(s), 2 * START);
});
test("se tacha a mano y solo lo que ha salido", () => {
  let s = started(2);
  const [a, b] = nums(s.players[1].cards[0]);
  s.balls = [a];
  s = go(s, 1, "mark", { card: 0, number: a, on: true });
  assert.deepEqual(s.players[1].cards[0].marks, [a]);
  illegal(s, 1, { type: "mark", card: 0, number: b, on: true }, /no ha salido/);
  illegal(s, 1, { type: "mark", card: 2, number: a, on: true }, /cartón/);
  illegal(s, 1, { type: "mark", card: "0", number: a, on: true }, /cartón/);
  illegal(s, 1, { type: "mark", card: 0, number: 0, on: true }, /cartón/);
  assert.deepEqual(
    go(s, 1, "mark", { card: 0, number: a, on: false }).players[1].cards[0]
      .marks,
    [],
  );
});
test("el servidor verifica con las bolas, no con las marcas", () => {
  let s = started(2);
  const card = s.players[1].cards[0];
  illegal(s, 1, { type: "line" }, /ninguna bola/);
  s.balls = row(card, 1).slice(0, 4);
  s = go(s, 1, "line");
  assert.equal(s.line, null);
  assert.equal(s.events[s.events.length - 1].kind, "false");
  illegal(s, 1, { type: "line" }, /en falso/);
  s.balls = row(card, 1);
  s = go(s, 1, "line");
  assert.deepEqual(s.line.ids, ["p1"]);
  assert.ok(!winning(card, s.balls, "bingo"));
});
test("empate de línea en la misma bola: se reparte sin perder fichas", () => {
  let s = twins();
  s.pot = 17;
  s.prizes = { line: 5, bingo: 12 };
  const before = total(s);
  s.balls = row(s.players[0].cards[0], 0);
  s = go(go(s, 0, "line"), 1, "line");
  illegal(s, 1, { type: "line" }, /Ya lo has/);
  const chips = s.players.map((p) => p.chips);
  s = go(s, 0, "draw");
  assert.deepEqual(
    s.players.map((p, i) => p.chips - chips[i]),
    [3, 2, 0],
  );
  assert.equal(total(s), before);
  s.balls.push(...row(s.players[2].cards[0], 0));
  illegal(s, 2, { type: "line" }, /otra bola/);
});
test("empate a bingo, cobro, partida siguiente y cierre", () => {
  let s = twins();
  s.balls = nums(s.players[0].cards[0]);
  illegal(s, 0, { type: "settle" }, /nadie/);
  s = go(s, 1, "bingo");
  assert.equal(s.phase, "bingo");
  illegal(s, 0, { type: "draw" }, /premios/);
  illegal(s, 0, { type: "line" }, /Ahora no/);
  s = go(s, 0, "bingo");
  illegal(s, 0, { type: "end" }, /curso/);
  s = go(s, 0, "settle");
  assert.equal(s.phase, "round-end");
  // Sin línea cantada, el bingo se lleva todo el bote.
  assert.equal(
    s.bingo.paid.reduce((a, p) => a + p.amount, 0),
    3 * PRICE,
  );
  assert.equal(total(s), 3 * START);
  assert.equal(go(s, 0, "start").round, 2);
  illegal(s, 1, { type: "end" }, /anfitrión/);
  s = go(s, 0, "end");
  assert.equal(s.phase, "finished");
  assert.equal(s.ranking.length, 3);
  illegal(s, 0, { type: "start" }, /cerrado/);
});
test("sin fichas, la casa invita a un cartón", () => {
  let s = engine.create(people(2));
  s.players[1].chips = 3;
  illegal(s, 1, { type: "want", count: 2 }, /No te llegan/);
  s = go(s, 0, "start");
  assert.equal(s.players[1].cards.length, 1);
  assert.equal(s.players[1].chips, 0);
  assert.equal(s.pot, PRICE + 3);
});
test("la proyección no enseña los cartones de los demás", () => {
  const s = started(4),
    v = engine.project(s, "p2");
  for (const p of v.players) assert.equal(!!p.cards, p.id === "p2");
  for (const p of s.players)
    if (p.id !== "p2")
      assert.ok(!JSON.stringify(v).includes(JSON.stringify(p.cards[0].rows)));
});
test("tardes de bingo completas al azar de 2 a 20 personas", () => {
  for (let game = 0; game < 38; game++) {
    const n = 2 + (game % 19);
    let s = engine.create(people(n));
    for (let round = 0; round < 4; round++) {
      for (let i = 0; i < n; i++) {
        const count = 1 + Math.floor(Math.random() * 3);
        if (count === 1 || count * PRICE <= s.players[i].chips)
          s = go(s, i, "want", { count });
      }
      s = go(s, 0, "start");
      while (s.phase === "play") {
        s = go(s, 0, "draw");
        for (let i = 0; i < n; i++) {
          const has = (kind) =>
            s.players[i].cards.some((c) => winning(c, s.balls, kind));
          const line = !s.line || s.line.ball === s.balls.length;
          if (
            s.phase === "play" &&
            line &&
            has("line") &&
            !s.line?.ids.includes("p" + i)
          )
            s = go(s, i, "line");
          if (has("bingo")) s = go(s, i, "bingo");
        }
        assert.equal(total(s), n * START);
      }
      s = go(s, 0, "settle");
      assert.equal(s.pot, 0);
      assert.equal(total(s), n * START);
      assert.ok(s.players.every((p) => p.chips >= 0));
    }
    assert.equal(go(s, 0, "end").phase, "finished");
  }
});
