import test from "node:test";
import assert from "node:assert/strict";
import game, {
  createMonopoly,
  reduceMonopoly as reduce,
  projectMonopoly,
  TOKENS,
} from "../src/games/monopoly/engine.js";
import {
  SQUARES,
  CARDS,
  DEEDS,
  GROUPS,
  HOUSES,
  HOTELS,
  groupOf,
  rentOf,
  stock,
  deedsOf,
  raisable,
  worth,
  whyNot,
  waitingFor,
} from "../src/games/monopoly/board.js";

const names = ["Ana", "Beto", "Cris", "Dani", "Eva", "Fran"],
  people = (n) =>
    names.slice(0, n).map((name, i) => ({ id: "abcdef"[i], name }));
// Cola de dados y resto del azar con semilla, para que nada dependa de la suerte.
let seed = 1,
  forced = [];
const real = Math.random;
Math.random = () => {
  if (forced.length) return (forced.shift() - 0.5) / 6;
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};
test.after(() => (Math.random = real));
const roll = (s, x, y, id = s.players[s.turn].id) => {
  forced = [x, y];
  const next = reduce(s, { type: "roll" }, id);
  forced = [];
  return next;
};
function table(n = 3, options) {
  let s = createMonopoly(people(n));
  if (options) s = reduce(s, { type: "options", options }, "a");
  forced = [6, 6, ...Array((n - 1) * 2).fill(1)];
  s = reduce(s, { type: "begin" }, "a");
  forced = [];
  return s;
}
const P = (s, id) => s.players.find((p) => p.id === id);
const give = (s, id, ...list) => list.forEach((x) => (s.deeds[x].owner = id));
const at = (name) => SQUARES.findIndex((q) => q.name === name);
const fails = (s, a, id, re) => {
  const before = JSON.stringify(s);
  assert.throws(() => reduce(s, a, id), re);
  assert.equal(
    JSON.stringify(s),
    before,
    "una jugada ilegal no toca el estado",
  );
};
const topCard = (s, deck, test) => {
  const i = CARDS[deck].findIndex(test);
  s.decks[deck] = [i, ...s.decks[deck].filter((x) => x !== i)];
};
function healthy(s) {
  for (const p of s.players) assert.ok(p.cash >= 0, "saldo negativo");
  const left = stock(s);
  assert.ok(left.houses >= 0 && left.houses <= HOUSES);
  assert.ok(left.hotels >= 0 && left.hotels <= HOTELS);
  assert.equal(Object.keys(s.deeds).length, 28);
  for (const x of DEEDS) {
    const d = s.deeds[x];
    if (d.owner) assert.ok(!P(s, d.owner).out, "título de alguien eliminado");
    else assert.ok(!d.level && !d.mortgaged);
    const g = groupOf(x).map((y) => s.deeds[y]);
    if (d.level) {
      assert.ok(g.every((y) => y.owner === d.owner && !y.mortgaged));
      assert.ok(
        Math.max(...g.map((y) => y.level)) -
          Math.min(...g.map((y) => y.level)) <=
          1,
      );
    }
  }
  for (const deck of ["suerte", "junta"]) {
    const held = s.players
      .flatMap((p) => p.cards)
      .filter((d) => d === deck).length;
    assert.ok(held <= 1);
    assert.equal(new Set(s.decks[deck]).size, 16 - held);
    assert.equal(s.decks[deck].length, 16 - held);
  }
}

test("tablero: 40 casillas, 22 calles, 4 estaciones, 2 servicios y 16 + 16 cartas", () => {
  assert.equal(SQUARES.length, 40);
  const count = (k) => SQUARES.filter((q) => q.kind === k).length;
  assert.deepEqual(
    ["street", "station", "utility", "tax", "card"].map(count),
    [22, 4, 2, 2, 6],
  );
  assert.deepEqual(
    [0, 10, 20, 30].map((i) => SQUARES[i].kind),
    ["go", "jail", "parking", "police"],
  );
  for (const g of Object.keys(GROUPS))
    assert.ok([2, 3].includes(SQUARES.filter((q) => q.group === g).length));
  for (const deck of Object.values(CARDS)) {
    assert.equal(deck.length, 16);
    assert.equal(deck.filter((c) => c.do === "free").length, 1);
  }
  for (const q of SQUARES.filter((q) => q.kind === "street"))
    assert.ok(
      q.rent.length === 6 && q.rent.every((r, i) => !i || r > q.rent[i - 1]),
    );
});
test("ajustes: solo el anfitrión, fichas únicas, tirada para empezar", () => {
  assert.throws(() => createMonopoly(people(1)));
  assert.throws(() =>
    createMonopoly([...people(6), { id: "g", name: "Gema" }]),
  );
  let s = createMonopoly(people(6));
  fails(s, { type: "begin" }, "b", /anfitrión/);
  fails(s, { type: "options", options: { rounds: 7 } }, "a");
  fails(s, { type: "options", options: { parking: 1 } }, "a");
  fails(s, { type: "token", token: TOKENS[0] }, "b", /dueño/);
  fails(s, { type: "roll" }, "a");
  fails(s, null, "a");
  fails(s, { type: "begin" }, "zz");
  s = reduce(s, { type: "token", token: TOKENS[7] }, "b");
  assert.equal(P(s, "b").token, TOKENS[7]);
  forced = [1, 1, 6, 5, 1, 1, 6, 5, 1, 1, 1, 1, 1, 2, 3, 4];
  s = reduce(s, { type: "begin" }, "a");
  assert.equal(forced.length, 0);
  assert.equal(s.players[s.turn].id, "d", "desempatan solo los empatados");
  assert.ok(s.players.every((p) => p.cash === 1500 && p.pos === 0));
});
test("comprar, no comprar, cobrar la salida", () => {
  let s = table();
  fails(s, { type: "roll" }, "b", /turno/);
  fails(s, { type: "end" }, "a", /tirar/);
  s = roll(s, 1, 2);
  assert.equal(s.phase, "buy");
  fails(s, { type: "buy" }, "b");
  fails(s, { type: "end" }, "a");
  s = reduce(s, { type: "buy" }, "a");
  assert.equal(P(s, "a").cash, 1420);
  assert.equal(s.deeds[3].owner, "a");
  assert.equal(s.phase, "main");
  fails(s, { type: "roll" }, "a");
  s = reduce(s, { type: "end" }, "a");
  assert.equal(s.players[s.turn].id, "b");
  P(s, "b").pos = 38;
  P(s, "b").cash = 5;
  s = roll(s, 1, 2);
  assert.equal(P(s, "b").cash, 205);
  P(s, "b").cash = 10;
  fails(s, { type: "buy" }, "b", /dinero/);
});
test("subasta: puja libre, retirada definitiva, sin dueño si nadie quiere", () => {
  let s = table();
  s = reduce(roll(s, 1, 2), { type: "decline" }, "a");
  assert.equal(s.phase, "auction");
  s = reduce(s, { type: "bid", amount: 10 }, "a");
  fails(s, { type: "bid", amount: 20 }, "a", /ganando/);
  fails(s, { type: "bid", amount: 10 }, "b", /pasar/);
  fails(s, { type: "bid", amount: 1501 }, "b", /dinero/);
  fails(s, { type: "bid", amount: 11.5 }, "b");
  fails(s, { type: "pass" }, "a");
  fails(s, { type: "unmortgage", pos: 1 }, "a");
  s = reduce(s, { type: "pass" }, "b");
  fails(s, { type: "bid", amount: 50 }, "b", /retirado/);
  s = reduce(s, { type: "bid", amount: 11 }, "c");
  s = reduce(s, { type: "pass" }, "a");
  assert.equal(s.deeds[3].owner, "c");
  assert.equal(P(s, "c").cash, 1489);
  assert.equal(s.phase, "main");
  let t = reduce(roll(table(), 1, 2), { type: "decline" }, "a");
  for (const id of "abc") t = reduce(t, { type: "pass" }, id);
  assert.equal(t.deeds[3].owner, null);
  assert.equal(t.phase, "main");
  // Quien no puede llegar ni vendiendo queda fuera solo.
  let u = reduce(roll(table(), 1, 2), { type: "decline" }, "a");
  P(u, "b").cash = 30;
  P(u, "c").cash = 40;
  u = reduce(u, { type: "bid", amount: 40 }, "a");
  assert.equal(u.deeds[3].owner, "a");
});
test("alquiler: solar, grupo completo, edificios, hipoteca", () => {
  const s = table();
  give(s, "b", 1);
  assert.equal(rentOf(s, 1), 3);
  give(s, "b", 3);
  assert.equal(rentOf(s, 1), 6);
  s.deeds[3].mortgaged = true;
  assert.equal(rentOf(s, 1), 6);
  assert.equal(rentOf(s, 3), 0);
  s.deeds[3].mortgaged = false;
  for (let n = 1; n < 6; n++) {
    s.deeds[1].level = n;
    assert.equal(rentOf(s, 1), SQUARES[1].rent[n]);
  }
  const paid = roll(s, 1, 2);
  assert.equal(P(paid, "a").cash, 1490);
  assert.equal(P(paid, "b").cash, 1510);
  s.deeds[3].mortgaged = true;
  assert.equal(P(roll(s, 1, 2), "a").cash, 1500);
  s.deeds[3] = { owner: "a", level: 0, mortgaged: false };
  assert.equal(roll(s, 1, 2).phase, "main");
});
test("estaciones 25/50/100/200 y servicios ×4/×10", () => {
  const s = table(),
    st = groupOf(4);
  st.forEach((x, i) => {
    give(s, "b", x);
    assert.equal(rentOf(s, st[0]), [25, 50, 100, 200][i]);
  });
  give(s, "b", 13);
  P(s, "a").pos = 6;
  assert.equal(P(roll(s, 3, 4), "a").cash, 1472);
  give(s, "b", 27);
  assert.equal(P(roll(s, 3, 4), "a").cash, 1430);
});
test("dobles repiten turno y el tercero lleva a la cárcel", () => {
  let s = table();
  give(s, "a", ...DEEDS);
  s = roll(s, 2, 2);
  assert.equal(s.phase, "roll");
  assert.equal(s.players[s.turn].id, "a");
  s = roll(s, 1, 1);
  s = roll(s, 5, 5);
  assert.equal(P(s, "a").pos, 10);
  assert.equal(P(s, "a").jail, 1);
  assert.equal(s.phase, "main");
  s = reduce(s, { type: "end" }, "a");
  assert.equal(s.players[s.turn].id, "b");
});
test("cárcel: multa, carta, dobles sin repetir y tercer intento obligatorio", () => {
  const jailed = () => {
    const s = table();
    Object.assign(P(s, "a"), { pos: 10, jail: 1 });
    give(s, "a", ...DEEDS);
    return s;
  };
  let s = reduce(jailed(), { type: "jail-pay" }, "a");
  assert.equal(P(s, "a").cash, 1450);
  assert.equal(P(s, "a").jail, 0);
  assert.equal(s.phase, "roll");
  s = roll(s, 2, 2);
  assert.equal(P(s, "a").pos, 14);
  assert.equal(s.phase, "roll", "tras pagar, los dobles repiten");
  s = jailed();
  fails(s, { type: "jail-card" }, "a", /carta/);
  P(s, "a").cards = ["suerte"];
  s.decks.suerte = s.decks.suerte.filter((i) => CARDS.suerte[i].do !== "free");
  s = reduce(s, { type: "jail-card" }, "a");
  assert.deepEqual(P(s, "a").cards, []);
  healthy(s);
  fails(s, { type: "jail-pay" }, "a");
  s = roll(jailed(), 3, 3);
  assert.equal(P(s, "a").pos, 16);
  assert.equal(s.phase, "main", "salir con dobles no da otra tirada");
  s = jailed();
  s = roll(s, 1, 3);
  assert.equal(P(s, "a").pos, 10);
  assert.equal(P(s, "a").jail, 2);
  P(s, "a").jail = 3;
  s.phase = s.base = "roll";
  s = roll(s, 1, 4);
  assert.equal(P(s, "a").cash, 1450);
  assert.equal(P(s, "a").pos, 15);
  // Sin dinero: primero la deuda y después el movimiento.
  s = jailed();
  Object.assign(P(s, "a"), { jail: 3, cash: 10 });
  s = roll(s, 1, 4);
  assert.equal(s.phase, "debt");
  assert.equal(P(s, "a").pos, 10);
  s = reduce(s, { type: "mortgage", pos: 39 }, "a");
  s = reduce(s, { type: "pay" }, "a");
  assert.equal(P(s, "a").pos, 15);
  assert.equal(P(s, "a").cash, 170);
});
test("casilla de policía, impuestos y bote del parking opcional", () => {
  let s = table();
  P(s, "a").pos = 27;
  s = roll(s, 1, 2);
  assert.equal(P(s, "a").pos, 10);
  assert.equal(P(s, "a").cash, 1500);
  assert.equal(P(roll(table(), 1, 4), "a").cash, 1300);
  assert.equal(roll(table(), 1, 4).pot, 0);
  s = table(3, { parking: true });
  s = roll(s, 1, 4);
  assert.equal(s.pot, 200);
  s = reduce(s, { type: "end" }, "a");
  P(s, "b").pos = 17;
  s = roll(s, 1, 2);
  assert.equal(s.pot, 0);
  assert.equal(P(s, "b").cash, 1700);
});
test("cada carta hace lo que dice", () => {
  for (const deck of ["suerte", "junta"])
    CARDS[deck].forEach((c, i) => {
      const s = table(),
        from = deck === "suerte" ? 17 : 7;
      P(s, "a").pos = from - 3;
      give(s, "a", 1, 3);
      s.deeds[1].level = 5;
      s.deeds[3].level = 4;
      topCard(s, deck, (x) => x === c);
      const n = roll(s, 1, 2),
        a = P(n, "a"),
        msg = c.text;
      healthy(n);
      if (c.do === "go") {
        assert.equal(a.pos, c.to, msg);
        if (c.to < from) assert.ok(a.cash >= 1700, msg);
      } else if (c.do === "near") {
        assert.equal(SQUARES[a.pos].kind, c.kind, msg);
        assert.equal(a.pos, c.kind === "station" ? 24 : 27, msg);
      } else if (c.do === "back") assert.equal(a.pos, 14);
      else if (c.do === "jail") {
        assert.equal(a.jail, 1);
        assert.equal(a.cash, 1500);
      } else if (c.do === "free") {
        assert.deepEqual(a.cards, [deck]);
        assert.equal(n.decks[deck].length, 15);
      } else if (c.do === "money") assert.equal(a.cash, 1500 + c.amount, msg);
      else if (c.do === "each") {
        assert.equal(a.cash, 1500 + 2 * c.amount, msg);
        assert.equal(P(n, "b").cash, 1500 - c.amount, msg);
      } else if (c.do === "repairs")
        assert.equal(a.cash, 1500 - c.hotel - 4 * c.house);
      else assert.fail("carta sin probar");
      if (c.do !== "free" && c.do !== "back")
        assert.equal(n.decks[deck].at(-1), i, "vuelve al fondo");
    });
});
test("cartas al más próximo: doble en estación, ×10 en servicio", () => {
  let s = table();
  P(s, "a").pos = 14;
  give(s, "b", 24, 27);
  topCard(s, "suerte", (c) => c.kind === "station");
  assert.equal(P(roll(s, 1, 2), "a").cash, 1450);
  topCard(s, "suerte", (c) => c.kind === "utility");
  forced = [1, 2, 5, 6];
  s = reduce(s, { type: "roll" }, "a");
  assert.equal(
    P(s, "a").cash,
    1390,
    "110 con la segunda tirada, no con la primera",
  );
});
test("edificar: grupo completo, uniforme, hotel, límites y venta a mitad", () => {
  let s = table();
  give(s, "a", 6, 8);
  fails(s, { type: "build", pos: 6 }, "a", /faltan/);
  give(s, "a", 9, 4);
  fails(s, { type: "build", pos: 4 }, "a");
  fails(s, { type: "build", pos: 6 }, "b");
  s.deeds[9].mortgaged = true;
  fails(s, { type: "build", pos: 6 }, "a", /hipotecada/);
  s.deeds[9].mortgaged = false;
  s = reduce(s, { type: "build", pos: 6 }, "a");
  assert.equal(P(s, "a").cash, 1450);
  fails(s, { type: "build", pos: 6 }, "a", /menos casas/);
  fails(s, { type: "mortgage", pos: 8 }, "a", /edificios/);
  for (let k = 0; k < 4; k++)
    for (const x of [8, 9, 6]) s = reduce(s, { type: "build", pos: x }, "a");
  assert.equal(s.deeds[6].level, 5);
  s = reduce(
    reduce(s, { type: "build", pos: 8 }, "a"),
    { type: "build", pos: 9 },
    "a",
  );
  assert.deepEqual(stock(s), { houses: 32, hotels: 9 });
  fails(s, { type: "build", pos: 9 }, "a", /hotel/);
  const cash = P(s, "a").cash;
  s = reduce(s, { type: "sell", pos: 9 }, "a");
  assert.equal(P(s, "a").cash, cash + 25);
  assert.equal(stock(s).houses, 28);
  s = reduce(s, { type: "sell", pos: 8 }, "a");
  fails(s, { type: "sell", pos: 8 }, "a", /más casas/);
  // Escasez: sin casas en el banco no se construye ni se parte un hotel.
  const t = table();
  give(t, "a", ...DEEDS);
  for (const g of ["zaragoza", "cadiz"])
    for (const x of DEEDS) if (SQUARES[x].group === g) t.deeds[x].level = 4;
  for (const x of [31, 32]) t.deeds[x].level = 3;
  t.deeds[35].level = 2;
  for (const x of [6, 8, 9]) t.deeds[x].level = 5;
  assert.equal(stock(t).houses, 0);
  fails(t, { type: "build", pos: 1 }, "a", /casas/);
  fails(t, { type: "sell", pos: 6 }, "a", /4 casas/);
  assert.equal(
    P(reduce(t, { type: "sell-group", pos: 6 }, "a"), "a").cash,
    1500 + 15 * 25,
  );
  for (const x of DEEDS) t.deeds[x].level = 0;
  for (const g of ["zaragoza", "cadiz", "valencia", "sevilla"])
    for (const x of DEEDS) if (SQUARES[x].group === g) t.deeds[x].level = 5;
  for (const x of [1, 3]) t.deeds[x].level = 4;
  fails(t, { type: "build", pos: 1 }, "a", /hoteles/);
});
test("hipotecar a mitad y levantar con el 10 %", () => {
  let s = table();
  give(s, "b", 9);
  s = reduce(s, { type: "mortgage", pos: 9 }, "b");
  assert.equal(P(s, "b").cash, 1565);
  fails(s, { type: "mortgage", pos: 9 }, "b");
  s = reduce(s, { type: "unmortgage", pos: 9 }, "b");
  assert.equal(P(s, "b").cash, 1493);
  fails(s, { type: "unmortgage", pos: 9 }, "b");
  fails(s, { type: "mortgage", pos: 9 }, "a", /tuyo/);
  fails(s, { type: "mortgage", pos: "9" }, "b");
  fails(s, { type: "mortgage", pos: 0 }, "b");
});
test("tratos: dinero, títulos y cartas, con interés y revalidación", () => {
  let s = table();
  give(s, "a", 1, 6);
  give(s, "b", 3, 39);
  P(s, "a").cards = ["junta"];
  s.decks.junta = s.decks.junta.filter((i) => CARDS.junta[i].do !== "free");
  s.deeds[39].mortgaged = true;
  const deal = {
    type: "offer",
    to: "b",
    give: { cash: 100, deeds: [1], cards: ["junta"] },
    want: { cash: 0, deeds: [39] },
  };
  fails(s, { type: "offer", to: "b", give: {}, want: {} }, "a", /vacío/);
  fails(s, { ...deal, to: "a" }, "a");
  fails(s, { ...deal, give: { deeds: [3] } }, "a");
  fails(s, { ...deal, give: { cash: -5 } }, "a");
  fails(s, { ...deal, give: { cash: 9999 } }, "a");
  fails(s, { ...deal, give: { deeds: [1, 1] } }, "a");
  fails(s, { ...deal, give: { cards: ["suerte"] } }, "a");
  s = reduce(s, deal, "a");
  const id = s.trades[0].id;
  fails(s, { type: "accept", id }, "a");
  fails(s, { type: "accept", id }, "c");
  fails(s, { type: "reject", id }, "c");
  assert.equal(reduce(s, { type: "reject", id }, "b").trades.length, 0);
  assert.equal(reduce(s, { type: "reject", id }, "a").trades.length, 0);
  const poor = structuredClone(s);
  P(poor, "a").cash = 99;
  fails(poor, { type: "accept", id }, "b", /dinero/);
  P(poor, "a").cash = 105;
  fails(poor, { type: "accept", id }, "b", /10 %/);
  const done = reduce(s, { type: "accept", id }, "b");
  assert.equal(done.deeds[1].owner, "b");
  assert.equal(done.deeds[39].owner, "a");
  assert.ok(done.deeds[39].mortgaged);
  assert.equal(P(done, "a").cash, 1379);
  assert.equal(P(done, "b").cash, 1600);
  assert.deepEqual(P(done, "b").cards, ["junta"]);
  assert.equal(done.trades.length, 0);
  healthy(done);
  // Si un título cambia de manos por otra vía, el trato desaparece solo.
  const s2 = reduce(
    reduce(
      s,
      { type: "offer", to: "c", give: { deeds: [39] }, want: { cash: 1 } },
      "b",
    ),
    { type: "accept", id: s.seq + 1 },
    "c",
  );
  assert.equal(s2.deeds[39].owner, "c");
  assert.equal(s2.trades.length, 0);
  give(s, "a", 3);
  s.deeds[1].level = 1;
  fails(s, { ...deal, give: { deeds: [3] } }, "a", /edificios/);
});
test("deuda: no se quiebra si se puede pagar; vender, hipotecar o tratar", () => {
  let s = table();
  give(s, "b", 39, 37);
  s.deeds[39].level = 1;
  s.deeds[37].level = 1;
  give(s, "a", 4, 14, 1, 3);
  s.deeds[1].level = 1;
  Object.assign(P(s, "a"), { pos: 36, cash: 20 });
  s = roll(s, 1, 2);
  assert.equal(s.phase, "debt");
  assert.equal(P(s, "a").cash, 20);
  assert.deepEqual(waitingFor(s), ["a"]);
  fails(s, { type: "pay" }, "a", /faltan/);
  fails(s, { type: "bankrupt" }, "a", /Todavía/);
  fails(s, { type: "end" }, "a");
  fails(s, { type: "build", pos: 3 }, "a");
  let t = reduce(s, { type: "sell", pos: 1 }, "a");
  t = reduce(t, { type: "mortgage", pos: 4 }, "a");
  t = reduce(
    t,
    { type: "offer", to: "c", give: { deeds: [14] }, want: { cash: 65 } },
    "a",
  );
  t = reduce(t, { type: "accept", id: t.trades[0].id }, "c");
  t = reduce(t, { type: "pay" }, "a");
  assert.equal(t.phase, "main");
  assert.equal(P(t, "a").cash, 0);
  assert.equal(P(t, "b").cash, 1710);
  const auto = reduce(s, { type: "raise" }, "a");
  assert.equal(auto.phase, "main");
  assert.equal(auto.deeds[1].level, 1, "primero hipoteca lo suelto");
  healthy(auto);
});
test("bancarrota a favor de un rival: pasa todo y paga intereses", () => {
  let s = table();
  give(s, "b", 39);
  s.deeds[39].level = 0;
  give(s, "a", 1, 3, 4);
  s.deeds[4].mortgaged = true;
  s.deeds[1].level = 1;
  Object.assign(P(s, "a"), { pos: 36, cash: 0, cards: ["junta"] });
  s.decks.junta = s.decks.junta.filter((i) => CARDS.junta[i].do !== "free");
  s.deeds[39].level = 5;
  s = roll(s, 1, 2);
  fails(s, { type: "raise" }, "a", /Ni vendiéndolo/);
  s = reduce(s, { type: "bankrupt" }, "a");
  assert.ok(P(s, "a").out);
  assert.equal(P(s, "b").cash, 1500 + 25 - 10);
  assert.deepEqual(deedsOf(s, "b"), [1, 3, 4, 39]);
  assert.equal(s.deeds[1].level, 0);
  assert.deepEqual(P(s, "b").cards, ["junta"]);
  assert.equal(s.players[s.turn].id, "b");
  assert.equal(s.phase, "roll");
  fails(s, { type: "roll" }, "a", /mirar/);
});
test("bancarrota con el banco: sus títulos salen a subasta uno a uno", () => {
  let s = table();
  give(s, "a", 1, 6);
  s.deeds[1].mortgaged = true;
  s.deeds[6].mortgaged = true;
  Object.assign(P(s, "a"), { pos: 2, cash: 10 });
  s = roll(s, 1, 2);
  assert.equal(s.phase, "debt");
  s = reduce(s, { type: "bankrupt" }, "a");
  assert.equal(s.phase, "auction");
  assert.deepEqual(s.auction.active, ["b", "c"]);
  assert.equal(s.deeds[1].mortgaged, false);
  s = reduce(reduce(s, { type: "bid", amount: 5 }, "b"), { type: "pass" }, "c");
  assert.equal(s.auction.pos, 6);
  s = reduce(reduce(s, { type: "pass" }, "b"), { type: "pass" }, "c");
  assert.equal(s.deeds[1].owner, "b");
  assert.equal(s.deeds[6].owner, null);
  assert.equal(s.players[s.turn].id, "b");
  assert.equal(s.phase, "roll");
});
test("anfitrión: actúa por quien falta y nadie más puede", () => {
  let s = table();
  s.turn = 1;
  fails(s, { type: "roll", as: "b" }, "c", /otra persona/);
  fails(s, { type: "mortgage", pos: 1, as: "b" }, "a", /otra persona/);
  fails(s, { type: "roll", as: "zz" }, "a");
  forced = [1, 2];
  s = reduce(s, { type: "roll", as: "b" }, "a");
  fails(s, { type: "buy", as: "b" }, "a", /otra persona/);
  s = reduce(s, { type: "decline", as: "b" }, "a");
  s = reduce(s, { type: "pass", as: "b" }, "a");
  s = reduce(s, { type: "bid", amount: 1 }, "a");
  s = reduce(s, { type: "pass" }, "c");
  s = reduce(s, { type: "end", as: "b" }, "a");
  s = reduce(s, { type: "offer", to: "b", give: { cash: 1 }, want: {} }, "c");
  s = reduce(s, { type: "reject", id: s.trades[0].id, as: "b" }, "a");
  s = reduce(s, { type: "retire", as: "c" }, "a");
  assert.ok(P(s, "c").out);
  assert.equal(s.players[s.turn].id, "a");
  s = reduce(s, { type: "retire", as: "b" }, "a");
  assert.equal(s.phase, "finished");
  assert.deepEqual(s.winners, ["a"]);
  fails(s, { type: "roll" }, "a", /terminado/);
});
test("retirarse en mitad de una subasta o antes de comprar no la rompe", () => {
  let s = reduce(roll(table(), 1, 2), { type: "retire" }, "a");
  assert.equal(s.phase, "auction");
  assert.equal(s.auction.pos, 3);
  s = reduce(s, { type: "bid", amount: 5 }, "b");
  let t = reduce(roll(table(4), 1, 2), { type: "decline" }, "a");
  t = reduce(t, { type: "bid", amount: 500 }, "c");
  t = reduce(t, { type: "retire" }, "c");
  assert.equal(t.auction.bid, 0);
  assert.deepEqual(t.auction.active, ["a", "b", "d"]);
});
test("rápida: acaba tras las rondas y gana el mayor patrimonio, con empates", () => {
  let s = table(3, { mode: "quick", rounds: 10 });
  give(s, "b", 1, 3);
  s.deeds[1].mortgaged = true;
  assert.equal(worth(s, P(s, "b")), 1615);
  s.round = 10;
  s.turn = 2;
  s.phase = s.base = "main";
  const end = reduce(s, { type: "end" }, "c");
  assert.equal(end.phase, "finished");
  assert.deepEqual(end.winners, ["b"]);
  P(s, "a").cash += 115;
  assert.deepEqual(reduce(s, { type: "end" }, "c").winners, ["a", "b"]);
});
test("la vista no revela el orden de los mazos", () => {
  const s = table(),
    v = projectMonopoly(s, "a");
  assert.equal(v.decks, undefined);
  assert.ok(!JSON.stringify(v).includes(JSON.stringify(s.decks.suerte)));
  assert.equal(v.players.length, 3);
  v.players[0].cash = 0;
  assert.equal(s.players[0].cash, 1500);
  assert.equal(game.min, 2);
  assert.equal(game.max, 6);
});

// Jugador al azar: solo propone jugadas que la mesa debería admitir.
const pick = (list) => list[Math.floor(Math.random() * list.length)];
function move(s) {
  const id = pick(waitingFor(s)),
    p = P(s, id),
    x = Math.random();
  if (s.phase === "auction") {
    const top = Math.min(p.cash, SQUARES[s.auction.pos].price * 1.2);
    return top > s.auction.bid && x < 0.7
      ? [
          {
            type: "bid",
            amount: Math.min(
              p.cash,
              s.auction.bid + 1 + Math.floor(Math.random() * 60),
            ),
          },
          id,
        ]
      : [{ type: "pass" }, id];
  }
  if (s.phase === "debt")
    return [
      { type: raisable(s, p) >= s.debts[0].amount ? "raise" : "bankrupt" },
      id,
    ];
  if (s.phase === "buy")
    return [
      { type: p.cash >= SQUARES[p.pos].price && x < 0.85 ? "buy" : "decline" },
      id,
    ];
  if (s.trades.length && x < 0.6) {
    const t = pick(s.trades);
    return [
      { type: Math.random() < 0.6 ? "accept" : "reject", id: t.id },
      t.to,
      true,
    ];
  }
  const own = deedsOf(s, id),
    can = (what) => own.filter((q) => !whyNot(s, id, what, q));
  if (x < 0.75 && can("build").length && p.cash > 250)
    return [{ type: "build", pos: pick(can("build")) }, id];
  if (x < 0.78 && can("unmortgage").length)
    return [{ type: "unmortgage", pos: pick(can("unmortgage")) }, id];
  if (x < 0.8 && can("mortgage").length)
    return [{ type: "mortgage", pos: pick(can("mortgage")) }, id];
  if (x < 0.81 && can("sell").length)
    return [{ type: "sell", pos: pick(can("sell")) }, id];
  if (x < 0.86 && own.length) {
    const rival = pick(s.players.filter((q) => !q.out && q !== p)),
      theirs = deedsOf(s, rival.id);
    if (theirs.length)
      return [
        {
          type: "offer",
          to: rival.id,
          give: { deeds: [pick(own)], cash: Math.floor(Math.random() * 60) },
          want: { deeds: [pick(theirs)] },
        },
        id,
        true,
      ];
  }
  if (p.jail && s.phase === "roll" && x < 0.97) {
    if (p.cards.length) return [{ type: "jail-card" }, id];
    if (p.cash >= 50 && x < 0.9) return [{ type: "jail-pay" }, id];
  }
  return [{ type: s.phase === "roll" ? "roll" : "end" }, id];
}
test("30 partidas automáticas acaban y conservan todo en cada jugada", () => {
  let full = 0,
    total = 0;
  const seen = {};
  for (let g = 0; g < 30; g++) {
    const n = 2 + (g % 5),
      quick = g % 3 === 0;
    let s = table(n, {
        mode: quick ? "quick" : "full",
        rounds: 30,
        parking: g % 4 === 0,
      }),
      steps = 0;
    while (s.phase !== "finished") {
      assert.ok(++steps < 20000, "partida sin fin");
      total++;
      const [a, id, may] = move(s);
      let next;
      try {
        next = reduce(s, a, id);
        seen[a.type] = (seen[a.type] || 0) + 1;
      } catch (e) {
        // Los tratos al azar pueden no cuadrar; el resto tiene que valer siempre.
        if (!may) throw e;
        if (a.type === "accept")
          s = reduce(s, { type: "reject", id: a.id }, id);
        continue;
      }
      s = next;
      healthy(s);
    }
    if (!quick) {
      full++;
      assert.equal(s.players.filter((p) => !p.out).length, 1);
    }
    assert.ok(s.winners.length);
  }
  if (process.env.PASOS) console.log(total);
  assert.equal(full, 20);
  for (const k of [
    "bid",
    "pass",
    "raise",
    "bankrupt",
    "build",
    "accept",
    "mortgage",
    "unmortgage",
    "jail-pay",
    "jail-card",
    "sell",
  ])
    assert.ok(seen[k] > 0, `sin probar: ${k}`);
});
