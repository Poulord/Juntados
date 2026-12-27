import test from "node:test";
import assert from "node:assert/strict";
import engine, {
  best,
  blindsFor,
  compare,
  handName,
  makeDeck,
  splitPots,
} from "../src/games/poker/engine.js";

const people = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "P" + i }));
const go = (s, i, type, more) => engine.reduce(s, { type, ...more }, "p" + i);
const raise = (s, i, to) => go(s, i, "raise", { to });
const begin = (n, more) => go(engine.create(people(n)), 0, "begin", more);
// Reparte con fichas y asiento del botón fijados.
function table(stacks, button = 0) {
  const s = begin(stacks.length, { pace: 0 });
  const n = stacks.length;
  s.phase = "hand-end";
  s.hand = 1;
  s.players.forEach((p, i) => {
    Object.assign(p, {
      stack: stacks[i],
      bought: stacks[i],
      bet: 0,
      total: 0,
      out: null,
    });
  });
  // La grande de la mano anterior es quien ahora paga la pequeña.
  s.bigSeat = n === 2 ? button : (button + 1) % n;
  return go(s, 0, "next");
}
// Fija las cartas de mano y las comunes sin tocar nada más.
function rig(s, hands, board) {
  s.players.forEach((p, i) => hands[i] && (p.cards = hands[i].split(" ")));
  const used = new Set([
    ...s.players.flatMap((p) => p.cards),
    ...board.split(" "),
  ]);
  const rest = makeDeck().filter((c) => !used.has(c));
  const b = board.split(" "),
    burn = () => rest.pop();
  // Se roba desde el final: quemada, tres, quemada, una, quemada, una.
  const order = [burn(), b[0], b[1], b[2], burn(), b[3], burn(), b[4]];
  s.deck = [...rest, ...order.reverse()];
  return s;
}
const stacks = (s) => s.players.map((p) => p.stack);
const money = (s) => s.players.reduce((a, p) => a + p.stack + p.total, 0);
const bought = (s) => s.players.reduce((a, p) => a + p.bought, 0);
function illegal(s, i, action, pattern) {
  const before = JSON.stringify(s);
  assert.throws(() => engine.reduce(s, action, "p" + i), pattern);
  assert.equal(JSON.stringify(s), before);
}
const score = (t) => best(t.split(" ")).score;

test("orden de las jugadas con siete cartas", () => {
  const order = [
    ["2s 4h 6d 8c Ts Qh Ad", 0],
    ["2s 2h 6d 8c Ts Qh Ad", 1],
    ["2s 2h 6d 6c Ts Th Ad", 2],
    ["2s 2h 2d 8c Ts Qh Ad", 3],
    ["As 2h 3d 4c 5s Kh Kd", 4],
    ["2s 7s 9s Js Ks Kh Kd", 5],
    ["2s 2h 2d Kc Ks Qh Qd", 6],
    ["2s 2h 2d 2c Ks Kh Kd", 7],
    ["4s 5s 6s 7s 8s Ah Ad", 8],
  ];
  order.forEach(([cards, kind], i) => {
    assert.equal(score(cards)[0], kind, cards);
    if (i) assert.ok(compare(score(cards), score(order[i - 1][0])) > 0);
  });
});
test("casos finos del evaluador", () => {
  assert.deepEqual(score("As 2h 3d 4c 5s 9h Jd"), [4, 5]);
  assert.deepEqual(score("As 2h 3d 4c 5s 6h Jd"), [4, 6]);
  assert.deepEqual(score("As 2s 3s 4s 5s 6h 7d"), [8, 5]);
  assert.notEqual(score("Qs Kh Ad 2c 3s 7h 8d")[0], 4);
  assert.deepEqual(score("Ks Kh Kd 9c 9s 9h 2d"), [6, 13, 9]);
  assert.deepEqual(score("As Ah Kd Kc Qs Qh 2d"), [2, 14, 13, 12]);
  assert.equal(
    compare(score("As Kh Qd Jc 9s 3h 2d"), score("Ah Kd Qc Js 9h 4d 2c")),
    0,
  );
  assert.ok(
    compare(score("As Ah Kd 7c 5s 3h 2d"), score("Ad Ac Qd 7h 5h 3s 2c")) > 0,
  );
  assert.equal(handName(score("Ts Js Qs Ks As 2h 3d")), "Escalera real");
  assert.equal(
    handName(score("6s 6h 6d 2c 2s 9h Kd")),
    "Full de seises y doses",
  );
});
test("ajustes del anfitrión, reparto y ciegas crecientes", () => {
  const s = engine.create(people(3));
  illegal(s, 1, { type: "begin" }, /anfitrión/);
  illegal(s, 0, { type: "options", initial: 3 }, /cantidad/);
  illegal(s, 0, { type: "options", rebuy: "x" }, /sí o no/);
  const r = go(s, 0, "begin", { initial: 2000, pace: 5, rebuy: false });
  assert.equal(money(r), 6000);
  assert.ok(r.players.every((p) => p.cards.length === 2));
  assert.deepEqual(blindsFor(r, 5), [10, 20]);
  assert.deepEqual(blindsFor(r, 6), [15, 30]);
  assert.deepEqual(blindsFor(r, 51), [1000, 2000]);
  assert.deepEqual(blindsFor({ pace: 0 }, 900), [10, 20]);
});
test("cara a cara: el botón paga la pequeña, abre antes del flop y cierra después", () => {
  let s = table([1000, 1000]);
  assert.deepEqual([s.button, s.smallSeat, s.bigSeat, s.turn], [0, 0, 1, 0]);
  assert.deepEqual(
    s.players.map((p) => p.bet),
    [10, 20],
  );
  s = go(s, 0, "call");
  assert.equal(s.street, 0, "la ciega grande tiene opción de subir");
  assert.ok(engine.project(s, "p1").options.raise);
  s = go(s, 1, "check");
  assert.deepEqual([s.street, s.board.length, s.turn], [1, 3, 1]);
});
test("con tres o más habla primero quien sigue a la grande y luego la pequeña", () => {
  let s = table([1000, 1000, 1000, 1000]);
  assert.deepEqual([s.button, s.smallSeat, s.bigSeat, s.turn], [0, 1, 2, 3]);
  for (const i of [3, 0, 1]) s = go(s, i, "call");
  s = go(s, 2, "check");
  assert.equal(s.turn, 1);
});
test("subida mínima y jugadas ilegales", () => {
  let s = table([1000, 1000, 1000]);
  illegal(s, 1, { type: "fold" }, /habla/);
  illegal(s, 0, { type: "check" }, /igualar 20/);
  illegal(s, 0, { type: "raise", to: 39 }, /mínima es hasta 40/);
  for (const to of [undefined, "60", 40.5, -40, NaN, null])
    illegal(s, 0, { type: "raise", to }, /cuántas/);
  illegal(s, 0, { type: "raise", to: 1001 }, /tantas/);
  s = raise(s, 0, 100); // sube 80
  illegal(s, 1, { type: "raise", to: 179 }, /180/);
  s = raise(s, 1, 180);
  assert.equal(engine.project(s, "p2").options.min, 260);
  s = go(go(s, 2, "fold"), 0, "call");
  assert.equal(s.street, 1);
  illegal(s, 1, { type: "raise", to: 10 }, /apuesta mínima es 20/);
  illegal(s, 1, { type: "call" }, /pasar/);
});
test("un all-in corto no reabre la subida; varios que suman una completa, sí", () => {
  let s = table([1000, 1000, 1000, 150]);
  s = go(s, 3, "call");
  s = raise(s, 0, 100);
  s = go(go(s, 1, "call"), 2, "fold");
  s = raise(s, 3, 150); // solo 50 más: incompleta
  assert.equal(s.raise, 80);
  illegal(s, 0, { type: "raise", to: 400 }, /no fue completa/);
  assert.equal(engine.project(s, "p0").options.raise, false);
  s = go(go(s, 0, "call"), 1, "call");
  assert.equal(s.street, 1);
  // 50 y 40 son dos all-in cortos, pero juntos superan la subida de 80.
  let r = table([1000, 150, 190, 1000]);
  r = raise(go(r, 3, "call"), 0, 100);
  r = raise(raise(r, 1, 150), 2, 190);
  assert.equal(r.raise, 80);
  r = go(r, 3, "call");
  assert.equal(engine.project(r, "p0").options.raise, true);
  assert.equal(engine.project(r, "p0").options.min, 270);
  let t = table([1000, 1000, 190, 150]);
  t = raise(t, 3, 120); // completa: 100
  t = raise(t, 0, 220);
  t = go(go(t, 1, "fold"), 2, "call");
  assert.equal(t.players[2].stack, 0);
  assert.equal(engine.project(t, "p3").options.max, 150);
  illegal(t, 3, { type: "raise", to: 150 }, /No te llega/);
});
test("botes laterales y fichas no igualadas", () => {
  const P = (id, total, folded = false) => ({ id, total, folded });
  assert.deepEqual(
    splitPots([P("a", 100), P("b", 300), P("c", 300), P("d", 50, true)]),
    [
      { amount: 350, ids: ["a", "b", "c"] },
      { amount: 400, ids: ["b", "c"] },
    ],
  );
  let s = rig(
    table([200, 500, 1000]),
    ["As Ah", "Ks Kh", "Qs Qh"],
    "2d 7c 9h Jd 3s",
  );
  s = raise(s, 0, 200);
  s = raise(s, 1, 500);
  illegal(s, 2, { type: "raise", to: 1000 }, /Nadie más/);
  s = go(s, 2, "call");
  assert.equal(s.phase, "hand-end");
  assert.equal(s.board.length, 5);
  assert.deepEqual(stacks(s), [600, 600, 500]);
  assert.deepEqual(
    s.result.pots.map((p) => p.amount),
    [600, 600],
  );
});
test("a quien le igualan menos se le devuelve lo que sobra", () => {
  let s = rig(table([1000, 300]), ["2s 7h", "As Ah"], "Kd Qc 9h 4d 3s");
  s = go(raise(s, 0, 1000), 1, "call");
  assert.deepEqual(stacks(s), [700, 600]);
  assert.ok(s.events.some((e) => e.kind === "refund" && e.amount === 700));
  s = table([1000, 1000]);
  s = go(raise(s, 0, 500), 1, "fold");
  assert.deepEqual(stacks(s), [1020, 980]);
  assert.equal(s.result.wins.p0, 40);
});
test("empate: se reparte y la ficha suelta va a la izquierda del botón", () => {
  let s = rig(
    table([25, 25, 15]),
    ["2s 3h", "2d 3c", "2h 3d"],
    "Ts Js Qd Kc Ah",
  );
  s = raise(s, 0, 25);
  s = go(s, 1, "call");
  // p2 ya está all-in con la ciega: 15 + 15 + 15 y 10 + 10.
  assert.equal(s.phase, "hand-end");
  assert.deepEqual(stacks(s), [25, 25, 15]);
  let r = rig(
    table([1000, 1000, 1000]),
    ["2s 3h", "2d 3c", "9h 9d"],
    "Ts Js Qd Kc Ah",
  );
  r.players[2].cards = ["2h", "4d"];
  r = raise(r, 0, 41);
  r = go(r, 1, "call");
  r = go(r, 2, "fold");
  for (const i of [1, 0, 1, 0, 1, 0]) r = go(r, i, "check");
  assert.deepEqual(stacks(r), [1010, 1010, 980]);
  let o = rig(
    table([1000, 1000, 1000]),
    ["2s 3h", "2d 3c", "2h 4d"],
    "Ts Js Qd Kc Ah",
  );
  o.players[2].total = o.players[2].bet = 21;
  o.players[2].stack = 979;
  o = go(o, 0, "raise", { to: 40 });
  o = go(go(o, 1, "call"), 2, "fold");
  for (const i of [1, 0, 1, 0, 1, 0]) o = go(o, i, "check");
  assert.deepEqual(stacks(o), [1010, 1011, 979]);
});
test("la ciega grande avanza aunque alguien se quede fuera", () => {
  let s = rig(
    table([1000, 20, 1000]),
    ["As Ah", "2c 7d", "Ks Kh"],
    "3s 4d 9h Jc Td",
  );
  s = go(go(raise(s, 0, 100), 1, "call"), 2, "fold");
  assert.equal(s.players[1].out, 2);
  const big = s.bigSeat;
  s = go(s, 2, "next");
  assert.notEqual(s.bigSeat, big);
  assert.equal(s.button, s.smallSeat);
  assert.equal(s.players[1].cards.length, 0);
  assert.equal(money(s), 2020);
});
test("recompra, cierre y clasificación por lo ganado de verdad", () => {
  let s = rig(table([1000, 1000]), ["As Ah", "2c 7d"], "3s 4d 9h Jc Td");
  s = go(raise(s, 0, 1000), 1, "call");
  assert.deepEqual(stacks(s), [2000, 0]);
  illegal(s, 0, { type: "rebuy" }, /quedan/);
  const closed = go(s, 0, "next");
  assert.equal(closed.phase, "finished");
  assert.deepEqual(
    closed.ranking.map((r) => r.net),
    [1000, -1000],
  );
  illegal(s, 1, { type: "next" }, /anfitrión/);
  s = go(s, 1, "rebuy");
  assert.equal(s.players[1].stack, 1000);
  s = go(s, 1, "next");
  assert.equal(s.phase, "bet");
  assert.equal(money(s), bought(s));
  s.rebuy = false;
  illegal(s, 0, { type: "rebuy" }, /no se recompra/);
  illegal(s, 1, { type: "end" }, /anfitrión/);
  s = go(s, 0, "end");
  assert.equal(s.phase, "bet", "la mano en curso se termina de jugar");
  s = go(go(s, s.turn, "fold"), 0, "next");
  assert.equal(s.phase, "finished");
  assert.equal(s.ranking[0].id, "p0");
  illegal(s, 0, { type: "next" }, /terminado/);
});
test("privacidad: ni manos ajenas, ni mazo, ni cartas de quien se retira", () => {
  let s = table([1000, 1000, 1000]);
  const hidden = (v, i, cards) =>
    assert.ok(
      !cards.some((c) => JSON.stringify(v).includes(`"${c}"`)),
      "fuga " + i,
    );
  for (let i = 0; i < 3; i++) {
    const v = engine.project(s, "p" + i);
    assert.ok(!("deck" in v) && !("burn" in v));
    hidden(v, i, [
      ...s.deck,
      ...s.players.filter((_, j) => j !== i).flatMap((p) => p.cards),
    ]);
  }
  s = go(s, 0, "fold");
  s = go(go(s, 1, "call"), 2, "check");
  for (const i of [1, 2, 1, 2, 1, 2]) s = go(s, i, "check");
  assert.equal(s.phase, "hand-end");
  const v = engine.project(s, "p1");
  assert.equal(v.players[0].cards, null);
  assert.equal(v.players[2].cards.length, 2);
  // Ganar sin que te igualen tampoco enseña nada, salvo que quieras.
  let w = go(go(table([1000, 1000, 1000]), 0, "fold"), 1, "fold");
  assert.equal(engine.project(w, "p0").players[2].cards, null);
  illegal(w, 0, { type: "show" }, /Solo puede enseñar/);
  w = go(w, 2, "show");
  assert.equal(engine.project(w, "p0").players[2].cards.length, 2);
});
test("el anfitrión desbloquea la mesa y quien vuelve sigue jugando", () => {
  let s = go(table([1000, 1000, 1000]), 0, "call");
  illegal(s, 2, { type: "host-fold", player: "p1" }, /anfitrión/);
  illegal(s, 0, { type: "host-fold", player: "p2" }, /turno/);
  assert.equal(go(s, 0, "host-fold", { player: "p1" }).players[1].folded, true);
  s = go(s, 0, "host-away", { player: "p1" });
  s = go(s, 2, "check");
  s = go(s, 2, "check");
  s = go(s, 0, "fold");
  s = go(s, 0, "next");
  while (s.phase === "bet" && s.turn !== 1) s = go(s, s.turn, "fold");
  assert.notEqual(s.turn, 1);
  s = go(s, 1, "back");
  assert.equal(s.players[1].away, false);
});
test("timbas completas al azar de 2 a 8 personas", () => {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  for (let game = 0; game < 49; game++) {
    const n = 2 + (game % 7);
    let s = begin(n, { initial: 500, pace: 5, rebuy: game % 2 === 0 }),
      steps = 0,
      lastBig = null;
    while (s.phase !== "finished") {
      assert.ok(++steps < 20000, "la timba no termina");
      if (s.phase === "hand-end") {
        const busted = s.players.findIndex((p) => p.out !== null);
        if (s.rebuy && busted >= 0 && s.hand < 30 && Math.random() < 0.5)
          s = go(s, busted, "rebuy");
        else {
          lastBig = s.bigSeat;
          s = go(s, 0, "next");
          if (s.phase === "bet") assert.notEqual(s.bigSeat, lastBig);
        }
      } else {
        const p = s.players[s.turn],
          o = engine.project(s, p.id).options,
          choices = [o.check ? "check" : "call"];
        if (o.raise) choices.push("raise");
        if (Math.random() < 0.3) choices.push("fold");
        const type = pick(choices);
        s = go(s, s.turn, type, {
          to: pick([o.min, o.max, Math.floor((o.min + o.max) / 2)]),
        });
        const cards = [
          ...s.deck,
          ...s.burn,
          ...s.board,
          ...s.players.flatMap((x) => x.cards),
        ];
        assert.equal(new Set(cards).size, 52);
        assert.equal(cards.length, 52);
      }
      assert.equal(money(s), bought(s));
      assert.ok(
        s.players.every((p) => Number.isInteger(p.stack) && p.stack >= 0),
      );
    }
    assert.equal(s.players.filter((p) => p.stack > 0).length, 1);
  }
});
