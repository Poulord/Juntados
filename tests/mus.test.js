import test from "node:test";
import assert from "node:assert/strict";
import engine, {
  bestHand,
  legalSigns,
  LANCES,
  pares,
  points,
  power,
  RANKS,
  SIGNS,
  SUITS,
} from "../src/games/mus/engine.js";
const players = ["Ana", "Beto", "Cris", "Dani"].map((name, i) => ({
  id: "abcd"[i],
  name,
}));
const act = (s, i, type, more = {}) =>
  engine.reduce(s, { type, ...more }, s.players[i].id, players);
// Cartas por número: h(12, 3, 1, 7) reparte palos distintos sin repetir.
const h = (...ranks) => ranks.map((r, i) => `${SUITS[i]}-${r}`);
function dealt(hands, { mano = 0, scores = [0, 0], games = 3 } = {}) {
  let s = engine.create(players);
  s = act(s, 0, "settings", { games });
  s = act(s, 0, "begin");
  s.mano = s.turn = mano;
  s.scores = scores;
  if (hands) {
    s.players.forEach((p, i) => (p.hand = hands[i]));
    const used = hands.flat();
    s.deck = SUITS.flatMap((p) => RANKS.map((r) => `${p}-${r}`)).filter(
      (c) => !used.includes(c),
    );
  }
  return s;
}
const cut = (hands, options) => {
  const s = dealt(hands, options);
  return act(s, s.turn, "cut");
};
const passLance = (s) => {
  const { lance } = s;
  while (s.phase === "bet" && s.lance === lance) s = act(s, s.turn, "pass");
  return s;
};
const illegal = (s, i, a, message) => {
  const before = structuredClone(s);
  assert.throws(() => engine.reduce(s, a, players[i].id, players), message);
  assert.deepEqual(s, before);
};
// Ana: duples. Beto: par y 31. Cris: nada. Dani: medias.
const MIXED = [h(12, 12, 1, 1), h(11, 11, 10, 2), h(4, 5, 6, 7), h(7, 7, 7, 5)];
const NO_PARES = [
  h(12, 11, 7, 4),
  h(12, 11, 6, 5),
  h(3, 10, 7, 1),
  h(3, 11, 6, 4),
];

test("exactamente cuatro, dos parejas alternas y baraja de 40 sin repetir", () => {
  for (const n of [3, 5])
    assert.throws(() =>
      engine.create(Array.from({ length: n }, () => players[0])),
    );
  const s = dealt();
  assert.ok(s.players.every((p) => p.hand.length === 4));
  assert.equal(
    new Set([...s.players.flatMap((p) => p.hand), ...s.deck]).size,
    40,
  );
});
test("solo el anfitrión ajusta, cambia parejas y reparte", () => {
  let s = engine.create(players);
  for (const type of ["settings", "partners", "begin"])
    illegal(s, 1, { type }, /quien ha creado/);
  illegal(s, 0, { type: "settings", games: 2 });
  s = act(s, 0, "partners");
  assert.deepEqual(
    s.players.map((p) => p.id),
    ["a", "c", "d", "b"],
  );
});
test("a ocho reyes: el tres vale rey y el dos vale as", () => {
  assert.equal(power("oros-3"), power("copas-12"));
  assert.equal(power("oros-2"), power("copas-1"));
  assert.equal(points(h(3, 12, 10, 2)), 31);
  assert.deepEqual(pares(h(3, 12, 5, 6)), {
    kind: "par",
    value: 1,
    ranks: [12],
  });
  assert.equal(pares(h(1, 2, 1, 6)).kind, "medias");
  assert.equal(pares(h(1, 2, 4, 4)).kind, "duples");
  assert.deepEqual(pares(h(3, 12, 3, 12)).ranks, [12, 12]);
  assert.equal(pares(h(12, 11, 10, 7)), null);
});
test("grande, chica, pares, juego y punto se comparan bien; empata la mano", () => {
  const rest = h(4, 5, 6, 7);
  const duel = (lance, x, y, mano = 0) =>
    bestHand(lance, [x, y, rest, rest], mano);
  assert.equal(duel("grande", h(12, 12, 5, 4), h(3, 11, 11, 11)), 0);
  assert.equal(duel("grande", h(12, 12, 5, 4), h(3, 3, 6, 1)), 1);
  assert.equal(duel("chica", h(1, 1, 12, 12), h(2, 1, 11, 11)), 1);
  assert.equal(duel("chica", h(1, 4, 4, 4), h(1, 1, 12, 12)), 1);
  assert.equal(duel("grande", h(12, 11, 5, 4), h(3, 11, 5, 4), 0), 0);
  assert.equal(duel("grande", h(12, 11, 5, 4), h(3, 11, 5, 4), 1), 1);
  assert.equal(duel("pares", h(12, 12, 5, 4), h(1, 1, 1, 4)), 1);
  assert.equal(duel("pares", h(12, 12, 12, 4), h(1, 1, 4, 4)), 1);
  assert.equal(duel("pares", h(12, 12, 4, 4), h(12, 12, 5, 5)), 1);
  assert.equal(duel("pares", h(12, 12, 12, 12), h(12, 12, 11, 11)), 0);
  assert.equal(duel("pares", h(12, 12, 5, 4), h(3, 3, 6, 7)), 0);
  const order = [
    h(12, 12, 10, 1), // 31
    h(12, 12, 7, 5), // 32
    h(12, 12, 11, 10), // 40
    h(12, 12, 11, 7), // 37
    h(12, 12, 11, 6),
    h(12, 12, 11, 5),
    h(12, 12, 11, 4),
    h(12, 12, 7, 6), // 33
  ];
  assert.deepEqual(order.map(points), [31, 32, 40, 37, 36, 35, 34, 33]);
  for (let i = 1; i < order.length; i++) {
    assert.equal(duel("juego", order[i], order[i - 1]), 1);
    assert.equal(duel("juego", order[i], order[i], 1), 1);
  }
  assert.equal(bestHand("juego", [rest, rest, rest, rest], 0), -1);
  assert.equal(duel("punto", h(12, 7, 7, 5), h(12, 12, 5, 5)), 1);
});
test("mus: hacen falta los cuatro, empieza la mano y uno solo puede cortar", () => {
  let s = dealt(null, { mano: 2 });
  illegal(s, 0, { type: "mus" }, /turno/);
  illegal(s, 2, { type: "bet", amount: 2 });
  for (const i of [2, 3, 0]) s = act(s, i, "mus");
  assert.equal(s.phase, "mus");
  assert.equal(act(s, 1, "cut").lance, "grande");
  s = act(s, 1, "mus");
  assert.equal(s.phase, "discard");
});
test("descarte de una a cuatro, simultáneo, y vuelta a hablar desde la mano", () => {
  let s = dealt(null, { mano: 1 });
  for (const i of [1, 2, 3, 0]) s = act(s, i, "mus");
  const old = s.players.map((p) => p.hand);
  illegal(s, 0, { type: "discard", cards: [] });
  illegal(s, 0, { type: "discard", cards: [old[1][0]] });
  illegal(s, 0, { type: "discard", cards: [old[0][0], old[0][0]] });
  illegal(s, 0, { type: "discard" });
  for (const i of [3, 0, 2])
    s = act(s, i, "discard", { cards: old[i].slice(0, i + 1) });
  illegal(s, 0, { type: "discard", cards: [old[0][3]] }, /Ya te has/);
  s = act(s, 1, "discard", { cards: old[1].slice(0, 2) });
  assert.equal(s.phase, "mus");
  assert.equal(s.turn, 1);
  assert.ok(s.players.every((p) => p.hand.length === 4));
  assert.ok(s.players[0].hand.includes(old[0][1]));
  assert.ok(!s.players[0].hand.includes(old[0][0]));
  assert.equal(s.pile.length, 10);
});
test("si se acaba el mazo se barajan los descartes y no se pierde ni repite carta", () => {
  let s = dealt();
  for (let round = 0; round < 12; round++) {
    for (let i = 0; i < 4; i++) s = act(s, s.turn, "mus");
    const thrown = s.players.map((p) => p.hand);
    for (let i = 0; i < 4; i++) s = act(s, i, "discard", { cards: thrown[i] });
    const all = [...s.players.flatMap((p) => p.hand), ...s.deck, ...s.pile];
    assert.equal(all.length, 40);
    assert.equal(new Set(all).size, 40);
    // Nadie recibe algo que se acaba de tirar en esta misma vuelta.
    for (const p of s.players)
      assert.ok(p.hand.every((c) => !thrown.flat().includes(c)));
  }
  assert.ok(s.events.some((e) => e.kind === "shuffle"));
});
test("habla la mano, luego por orden, y todo en paso vale uno al ganador", () => {
  let s = cut(NO_PARES, { mano: 3 });
  assert.equal(s.lance, "grande");
  for (const i of [3, 0, 1, 2]) {
    assert.equal(s.turn, i);
    s = act(s, i, "pass");
  }
  assert.equal(s.lances.grande.how, "pass");
  assert.equal(s.lance, "chica");
  assert.deepEqual(s.scores, [0, 0]);
});
test("envido, subida y quiero: se cobra lo que va al final", () => {
  let s = cut(NO_PARES);
  s = act(s, 0, "pass");
  illegal(s, 1, { type: "accept" });
  illegal(s, 1, { type: "bet", amount: 1 }, /2 tantos/);
  illegal(s, 1, { type: "bet", amount: 2.5 });
  illegal(s, 1, { type: "bet", amount: "2" });
  illegal(s, 1, { type: "bet", amount: 41 }, /órdago/);
  s = act(s, 1, "bet", { amount: 2 });
  assert.equal(s.turn, 2);
  s = act(s, 2, "pass"); // Cris no quiere, pero Ana aún puede hablar por la pareja.
  assert.equal(s.turn, 0);
  s = act(s, 0, "bet", { amount: 5 });
  assert.deepEqual([s.bet.total, s.bet.accepted, s.turn], [7, 2, 1]);
  s = act(s, 1, "accept");
  assert.deepEqual(s.lances.grande, {
    how: "accepted",
    amount: 7,
    punto: false,
  });
  assert.deepEqual(s.scores, [0, 0]);
});
test("deje: uno en el primer envite; lo ya aceptado si había subida; al momento", () => {
  let s = act(cut(NO_PARES), 0, "bet", { amount: 5 });
  s = act(act(s, 1, "pass"), 3, "pass");
  assert.deepEqual(s.scores, [1, 0]);
  s = act(s, 0, "bet", { amount: 2 }); // chica
  s = act(s, 1, "bet", { amount: 3 });
  s = act(act(s, 2, "pass"), 0, "pass");
  assert.deepEqual(s.scores, [1, 2]);
  // Órdago sobre una subida: se pierde lo que iba antes del órdago.
  s = act(cut(NO_PARES), 0, "bet", { amount: 2 });
  s = act(s, 1, "bet", { amount: 3 });
  s = act(s, 2, "ordago");
  assert.equal(s.bet.accepted, 5);
  illegal(s, 3, { type: "bet", amount: 2 }, /quiero o no quiero/);
  illegal(s, 3, { type: "ordago" });
  s = act(act(s, 3, "pass"), 1, "pass");
  assert.deepEqual(s.scores, [5, 0]);
  s = act(cut(NO_PARES), 0, "ordago");
  s = act(act(s, 1, "pass"), 3, "pass");
  assert.deepEqual(s.scores, [1, 0]);
});
test("órdago querido: se levantan las cartas y decide el juego entero", () => {
  let s = act(cut(MIXED, { scores: [0, 39] }), 0, "ordago");
  s = act(s, 1, "accept");
  assert.equal(s.phase, "count");
  assert.equal(s.count.winner, 0);
  assert.equal(s.count.reveal, true);
  assert.deepEqual(s.games, [1, 0]);
  s = act(cut(MIXED, { games: 1 }), 0, "ordago");
  s = act(s, 1, "accept");
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, 0);
});
test("pares: declaración, solo hablan quienes llevan y suma toda la pareja", () => {
  let s = passLance(passLance(cut(MIXED)));
  assert.equal(s.lance, "pares");
  assert.deepEqual(
    s.players.map((p) => p.said),
    ["Pares sí", "Pares sí", "Pares no", "Pares sí"],
  );
  s = act(s, 0, "bet", { amount: 2 });
  s = act(s, 1, "accept");
  // Solo Beto tiene juego: no se envida y se pasa a contar.
  assert.equal(s.phase, "count");
  assert.equal(s.lances.juego.how, "alone");
  assert.deepEqual(
    s.count.lines.map((l) => [l.lance, l.team, l.points]),
    [
      ["grande", 0, 1],
      ["chica", 0, 1],
      ["pares", 0, 5], // 2 del envite y 3 de los duples
      ["juego", 1, 3], // la 31
    ],
  );
  assert.deepEqual(s.scores, [7, 3]);
});
test("pares sin querer: deje al momento y sus pares al final aunque fueran peores", () => {
  let s = passLance(passLance(cut(MIXED)));
  s = act(s, 0, "pass");
  s = act(s, 1, "bet", { amount: 2 });
  s = act(s, 0, "pass"); // era el último lance con envites: se cuenta ya
  assert.equal(s.count.lines[2].fold, 1);
  assert.equal(s.count.lines[2].team, 1);
  assert.equal(s.count.lines[2].points, 3); // par de Beto y medias de Dani
  assert.deepEqual(s.scores, [2, 7]);
});
test("pares y juego en paso no dan tanto extra", () => {
  let s = cut([
    h(12, 12, 11, 10),
    h(12, 12, 7, 5),
    h(4, 5, 6, 7),
    h(11, 11, 11, 7),
  ]);
  while (s.phase === "bet") s = act(s, s.turn, "pass");
  assert.equal(s.count.lines[2].points, 3); // par (1) y medias (2)
  assert.equal(s.count.lines[2].team, 1);
  assert.equal(s.count.lines[3].team, 1); // 32 gana a 40 y a 37
  assert.equal(s.count.lines[3].points, 4);
});
test("sin pares se salta el lance; sin juego se juega al punto por uno", () => {
  let s = passLance(
    passLance(cut(NO_PARES.map((c, i) => (i ? c : h(12, 6, 5, 4))))),
  );
  assert.equal(s.lances.pares.how, "none");
  s = dealt([h(4, 5, 6, 7), h(12, 7, 6, 5), h(12, 6, 5, 4), h(12, 11, 5, 4)]);
  s = passLance(passLance(act(s, 0, "cut")));
  assert.equal(s.punto, true);
  assert.equal(s.lance, "juego");
  const passed = passLance(s);
  assert.deepEqual(
    [
      passed.count.lines[3].lance,
      passed.count.lines[3].team,
      passed.count.lines[3].points,
    ],
    ["punto", 1, 1],
  );
  let bet = act(act(s, 0, "bet", { amount: 2 }), 1, "accept");
  assert.equal(bet.count.lines[3].points, 3);
  bet = act(act(act(s, 0, "bet", { amount: 2 }), 1, "pass"), 3, "pass");
  assert.deepEqual(
    [bet.count.lines[3].team, bet.count.lines[3].points],
    [0, 1],
  );
});
test("quien llega a 40 en el recuento gana ahí, aunque el otro sumara más después", () => {
  let s = cut(MIXED, { scores: [39, 38] });
  while (s.phase === "bet") s = act(s, s.turn, "pass");
  assert.equal(s.count.winner, 0);
  assert.equal(s.count.lines.length, 1);
  assert.deepEqual(s.scores, [40, 38]);
});
test("un deje que llega a 40 gana al momento y no enseña las cartas", () => {
  let s = act(cut(MIXED, { scores: [39, 39] }), 0, "bet", { amount: 2 });
  s = act(act(s, 1, "pass"), 3, "pass");
  assert.equal(s.count.winner, 0);
  assert.equal(engine.project(s, "b").players[0].hand, null);
});
test("la mano rota, los cuatro confirman y las vacas van al mejor de tres", () => {
  let s = cut(MIXED, { mano: 3 });
  while (s.phase === "bet") s = act(s, s.turn, "pass");
  for (const i of [0, 1, 2]) s = act(s, i, "ready");
  illegal(s, 0, { type: "ready" });
  const kept = s.scores;
  s = act(s, 3, "ready");
  assert.equal(s.mano, 0);
  assert.equal(s.phase, "mus");
  assert.deepEqual(s.scores, kept);
  const ordago = () => {
    s.players.forEach((p, i) => (p.hand = MIXED[i]));
    s = act(s, s.turn, "cut");
    s = act(s, s.turn, "ordago");
    s = act(s, s.turn, "accept");
  };
  ordago();
  assert.deepEqual(s.games, [1, 0]);
  for (const i of [0, 1, 2, 3]) s = act(s, i, "ready");
  assert.deepEqual(s.scores, [0, 0]);
  assert.equal(s.game, 2);
  ordago();
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, 0);
  illegal(s, 0, { type: "ready" }, /terminado/);
});
test("la vista no filtra manos, mazo, descartes ni a quién vigilan", () => {
  let s = dealt(MIXED);
  s = act(s, 1, "watch", { player: "a" });
  for (const i of [0, 1, 2, 3]) s = act(s, i, "mus");
  s = act(s, 0, "discard", { cards: [MIXED[0][0]] });
  for (const viewer of ["b", "c", "d", "fuera"]) {
    const v = engine.project(s, viewer),
      text = JSON.stringify(v);
    assert.equal(v.players[0].hand, null);
    assert.equal(v.players[0].cards, 3);
    assert.equal(v.players[0].discarded, 1);
    assert.equal(typeof v.deck, "number");
    for (const c of [...MIXED[0], ...s.deck])
      assert.ok(!text.includes(`"${c}"`));
    if (viewer !== "b") assert.equal(v.players[1].watching, null);
  }
  assert.deepEqual(engine.project(s, "b").players[1].hand, MIXED[1]);
});
test("señas: solo verdaderas; las ve la pareja y el rival según lo que cace", () => {
  const s = dealt(MIXED),
    random = Math.random;
  assert.deepEqual(legalSigns(MIXED[0]).sort(), ["ases2", "duples", "reyes2"]);
  assert.deepEqual(legalSigns(h(4, 5, 6, 7)), ["ciego"]);
  illegal(s, 0, { type: "sign", sign: "reyes3" }, /falsas/);
  illegal(s, 0, { type: "sign", sign: "constructor" }, /no existe/);
  illegal(s, 0, { type: "watch", player: "c" }, /rival/);
  const watched = act(s, 1, "watch", { player: "a" });
  try {
    Math.random = () => 0.4; // caza quien vigila (60 %), no quien mira a otro lado (15 %)
    const t = act(watched, 0, "sign", { sign: "duples" });
    const sees = (id) => engine.project(t, id).signs[0].sign;
    assert.deepEqual(["a", "b", "c", "d"].map(sees), [
      "duples",
      "duples",
      "duples",
      null,
    ]);
    assert.ok(!JSON.stringify(engine.project(t, "d").signs).includes("caught"));
    illegal(t, 0, { type: "sign", sign: "duples" }, /ya la has/);
    assert.equal(engine.project(t, "b").legalSigns.includes("duples"), false);
  } finally {
    Math.random = random;
  }
  let off = engine.create(players);
  off = act(act(off, 0, "settings", { signs: false }), 0, "begin");
  const [k] = legalSigns(off.players[0].hand);
  if (k) illegal(off, 0, { type: "sign", sign: k }, /sin señas/);
});
test("el anfitrión, y solo él, actúa por quien se ha ido", () => {
  let s = dealt(MIXED, { mano: 1 });
  illegal(s, 2, { type: "cover", player: "b" }, /anfitrión/);
  illegal(s, 0, { type: "cover", player: "c" }, /no le toca/);
  let t = act(s, 0, "cover", { player: "b" });
  assert.equal(t.lance, "grande");
  t = act(t, 0, "cover", { player: "b" });
  assert.equal(t.turn, 2);
  for (const i of [1, 2, 3, 0]) s = act(s, i, "mus");
  s = act(s, 0, "cover", { player: "b" });
  assert.equal(s.players[1].discarded.length, 1);
});
test("acciones raras no rompen ni cambian la mesa", () => {
  const s = dealt();
  for (const a of [
    null,
    3,
    {},
    { type: "x" },
    { type: "constructor" },
    { type: "cover" },
  ])
    illegal(s, 0, a);
  assert.throws(() => engine.reduce(s, { type: "mus" }, "z", players));
});

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function randomMove(s) {
  if (s.phase === "count")
    return [s.players.findIndex((p) => !p.ready), { type: "ready" }];
  if (s.phase === "discard") {
    const i = s.players.findIndex((p) => !p.discarded),
      cards = s.players[i].hand.slice(0, 1 + Math.floor(Math.random() * 4));
    return [i, { type: "discard", cards }];
  }
  if (Math.random() < 0.1) {
    const i = Math.floor(Math.random() * 4),
      sign = pick(engine.project(s, s.players[i].id).legalSigns);
    if (sign) return [i, { type: "sign", sign }];
  }
  if (s.phase === "mus")
    return [s.turn, { type: Math.random() < 0.8 ? "mus" : "cut" }];
  const r = Math.random();
  if (r < 0.5 || (!s.bet && r < 0.7)) return [s.turn, { type: "pass" }];
  if (s.bet && r < 0.8) return [s.turn, { type: "accept" }];
  if (!s.bet?.ordago && r > 0.985) return [s.turn, { type: "ordago" }];
  const amount = 2 + Math.floor(Math.random() * 4);
  if (s.bet?.ordago || (s.bet?.total || 0) + amount > 40)
    return [s.turn, { type: "pass" }];
  return [s.turn, { type: "bet", amount }];
}
test("400 partidas completas al azar terminan y cuadran en cada paso", () => {
  const seen = new Set();
  for (let g = 0; g < 400; g++) {
    let s = engine.create(players);
    if (g % 2) s = act(s, 0, "settings", { games: 1 });
    s = act(s, 0, "begin");
    let steps = 0;
    while (s.phase !== "finished") {
      assert.ok(++steps < 5000);
      const [i, a] = randomMove(s),
        before = s.scores;
      const hands = s.hand;
      s = engine.reduce(s, a, s.players[i].id, players);
      if (s.count) for (const l of s.count.lines) seen.add(l.lance);
      if (s.hand === hands) assert.ok(s.scores.every((n, t) => n >= before[t]));
      assert.ok(s.scores.every((n) => n >= 0 && n <= 40));
      const all = [
        ...s.players.flatMap((p) => [...p.hand, ...(p.discarded || [])]),
        ...s.deck,
        ...s.pile,
      ];
      assert.equal(new Set(all).size, 40);
      if (s.phase === "bet") {
        const p = s.players[s.turn];
        if (s.lance === "pares") assert.ok(pares(p.hand));
        if (s.lance === "juego") assert.equal(points(p.hand) >= 31, !s.punto);
        if (s.bet) assert.notEqual(s.turn % 2, s.bet.team);
      }
    }
    assert.equal(Math.max(...s.games), g % 2 ? 1 : 2);
  }
  for (const l of [...LANCES, "punto"]) assert.ok(seen.has(l));
  assert.equal(Object.keys(SIGNS).length, 9);
});
