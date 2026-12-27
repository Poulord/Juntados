import test from "node:test";
import assert from "node:assert/strict";
import {
  createParty,
  reduceParty,
  projectParty,
  QUESTIONS,
  CARD_RESPONSES,
  CARD_PROMPTS,
  blanks,
} from "../src/games/party-engine.js";
import { TRIVIA_BOARD, reachableTrivia } from "../src/games/party-public.js";
import { matches, shapeOf } from "../src/games/trivial-texto.js";
import { ABIERTAS } from "../src/games/trivial-nuevas.js";
const players = ["a", "b", "c"].map((id) => ({ id, name: id.toUpperCase() }));
const wrong = (s) =>
  s.question.kind === "open"
    ? "ni idea"
    : s.question.options.findIndex((_, i) => i !== s.question.answer);
const act = (s, a, id = s.turn ?? s.judge) => reduceParty(s, a, id, players);
test("tablero conectado, seis quesitos y movimientos exactos sin retroceso", () => {
  assert.equal(TRIVIA_BOARD.nodes.length, 73);
  assert.equal(TRIVIA_BOARD.nodes.filter((n) => n.kind === "wedge").length, 6);
  assert.deepEqual(
    new Set(reachableTrivia("center", 6)),
    new Set([0, 7, 14, 21, 28, 35].map((i) => "r" + i)),
  );
  assert.equal(reachableTrivia("center", 2).includes("center"), false);
  const visited = new Set(["center"]);
  let q = ["center"];
  while (q.length) {
    for (const id of TRIVIA_BOARD.edges[q.shift()])
      if (!visited.has(id)) {
        visited.add(id);
        q.push(id);
      }
  }
  assert.equal(visited.size, 73);
});
test("trivial valida turno y destino; no modifica el estado al rechazar", () => {
  let s = createParty("trivial", players);
  const copy = JSON.stringify(s);
  assert.throws(() => act(s, { type: "roll" }, "b"), /turno/);
  assert.equal(JSON.stringify(s), copy);
  s = act(s, { type: "roll" });
  assert.ok(s.dice >= 1 && s.dice <= 6);
  assert.throws(
    () => act(s, { type: "move", node: "inexistente" }),
    /no se llega/,
  );
  s = act(s, { type: "move", node: s.targets[0] });
  assert.equal(s.phase, "answer");
  const p = projectParty(s, "a");
  assert.equal(p.question.answer, undefined);
  assert.equal(p.question.id, undefined);
  assert.equal(p.question.source, undefined);
  assert.equal(p.used, undefined);
  const answer = s.question.answer;
  s = act(s, { type: "answer", answer });
  assert.equal(s.result.correct, true);
  const asked = QUESTIONS.find((q) => q.text === s.result.text);
  assert.equal(
    asked.kind === "open" ? s.result.answer : s.result.options[s.result.answer],
    asked.kind === "open" ? asked.answer : asked.options[asked.correct],
  );
  assert.match(s.result.source, /^https:/);
  assert.equal(s.scores.a, 1);
  s = act(s, { type: "continue" });
  assert.equal(s.turn, "a");
});
test("quesito se gana una vez; fallo pasa el turno; seis quesitos habilitan victoria central", () => {
  let s = createParty("trivial", players);
  s.phase = "move";
  s.targets = ["r0"];
  s = act(s, { type: "move", node: "r0" });
  s = act(s, { type: "answer", answer: s.question.answer });
  assert.deepEqual(s.wedges.a, [0]);
  s = act(s, { type: "continue" });
  s.phase = "move";
  s.targets = ["r0"];
  s = act(s, { type: "move", node: "r0" });
  s = act(s, { type: "answer", answer: s.question.answer });
  assert.deepEqual(s.wedges.a, [0]);
  s = act(s, { type: "continue" });
  s.wedges.a = [0, 1, 2, 3, 4, 5];
  s.phase = "move";
  s.targets = ["center"];
  s = act(s, { type: "move", node: "center" });
  assert.equal(s.phase, "final-category");
  assert.throws(
    () => act(s, { type: "final-category", category: 2 }, "a"),
    /siguiente/,
  );
  s = act(s, { type: "final-category", category: 2 }, "b");
  s = act(s, { type: "answer", answer: s.question.answer });
  assert.equal(s.winner, "a");
  assert.equal(s.phase, "finished");
  assert.throws(() => act(s, { type: "roll" }), /terminado/);
  let fail = createParty("trivial", players);
  fail.phase = "move";
  fail.targets = ["r0"];
  fail = act(fail, { type: "move", node: "r0" });
  fail = act(fail, { type: "answer", answer: wrong(fail) });
  fail = act(fail, { type: "continue" });
  assert.equal(fail.turn, "b");
});
test("banco: tres tipos de pregunta en cada categoría, con fuente y respuestas que se reconocen", () => {
  assert.ok(QUESTIONS.length >= 440);
  assert.equal(new Set(QUESTIONS.map((q) => q.text)).size, QUESTIONS.length);
  for (const q of QUESTIONS) {
    if (q.kind === "open") {
      assert.ok(q.answer.length <= 40, q.text);
      // Ni mayúsculas ni tildes deberían importar al escribirla.
      for (const said of [q.answer.toUpperCase(), ...q.accept])
        assert.ok(matches(said, [q.answer, ...q.accept]), q.text);
    } else {
      const n = q.kind === "tf" ? 2 : 4;
      assert.equal(q.options.length, n);
      assert.equal(new Set(q.options).size, n);
      assert.ok(q.options.every((o) => o.length <= 40));
      assert.ok(q.options[q.correct]);
    }
    if (q.kind === "tf") assert.ok(q.note && q.hint, q.text);
    assert.match(q.source, /^https:\/\//);
    assert.match(q.checked, /^2026-12-/);
    assert.ok(q.text.length <= 100, q.text);
  }
  for (const text of Object.keys(ABIERTAS))
    assert.ok(
      QUESTIONS.some((q) => q.text === text && q.kind === "open"),
      `No existe: ${text}`,
    );
  for (let c = 0; c < 6; c++)
    for (const [kind, least] of [
      ["choice", 30],
      ["tf", 10],
      ["open", 17],
    ])
      assert.ok(
        QUESTIONS.filter((q) => q.category === c && q.kind === kind).length >=
          least,
        `${c} ${kind}`,
      );
  for (let c = 0; c < 6; c++)
    assert.ok(QUESTIONS.filter((q) => q.category === c).length >= 40);
});
test("partida completa de Trivial por movimientos legales hasta reunir seis quesitos y ganar", () => {
  let s = createParty("trivial", players),
    actions = 0;
  const distances = (target) => {
    const distances = { [target]: 0 },
      queue = [target];
    while (queue.length) {
      const node = queue.shift();
      for (const id of TRIVIA_BOARD.edges[node])
        if (distances[id] === undefined) {
          distances[id] = distances[node] + 1;
          queue.push(id);
        }
    }
    return distances;
  };
  while (!s.winner && actions++ < 3000) {
    if (s.phase === "roll") s = act(s, { type: "roll" });
    else if (s.phase === "move") {
      const missing = [0, 1, 2, 3, 4, 5].filter(
        (c) => !s.wedges[s.turn].includes(c),
      );
      const goals = missing.length
        ? missing.map((c) => "r" + c * 7)
        : ["center"];
      const goalDistances = goals.map(distances);
      const options = [...s.targets].sort(
        (a, b) =>
          Math.min(...goalDistances.map((d) => d[a])) -
          Math.min(...goalDistances.map((d) => d[b])),
      );
      s = act(s, { type: "move", node: options[0] });
    } else if (s.phase === "category")
      s = act(s, { type: "category", category: 0 });
    else if (s.phase === "final-category")
      s = act(
        s,
        { type: "final-category", category: 4 },
        s.order[(s.order.indexOf(s.turn) + 1) % s.order.length],
      );
    else if (s.phase === "answer")
      s = act(s, { type: "answer", answer: s.question.answer });
    else if (s.phase === "result") s = act(s, { type: "continue" });
    else assert.fail(`Fase inesperada ${s.phase}`);
  }
  assert.ok(s.winner, `La partida no terminó tras ${actions} acciones`);
  assert.equal(s.wedges[s.winner].length, 6);
  assert.equal(s.positions[s.winner], "center");
  assert.equal(s.phase, "finished");
});
test("cada categoría agota su banco sin repetir y luego vuelve a barajar", () => {
  for (let c = 0; c < 6; c++) {
    let s = createParty("trivial", players);
    const seen = new Set(),
      size = QUESTIONS.filter((q) => q.category === c).length;
    for (let i = 0; i < size + 1; i++) {
      s.phase = "category";
      s = act(s, { type: "category", category: c });
      if (i < size) {
        assert.ok(!seen.has(s.question.id));
        seen.add(s.question.id);
      } else assert.ok(seen.has(s.question.id));
    }
    assert.equal(seen.size, size);
  }
});
test("saltar a un desconectado en Trivial, también cuando elige la pregunta final", () => {
  let s = createParty("trivial", players);
  assert.throws(
    () => act(s, { type: "skip-player", player: "c" }, "b"),
    /anfitrión/,
  );
  s.turn = "b";
  s = act(s, { type: "skip-player", player: "b" }, "a");
  assert.equal(s.turn, "c");
  assert.equal(s.phase, "roll");
  s = act(s, { type: "back" }, "b");
  assert.deepEqual(s.away, []);
  s.turn = "a";
  s.wedges.a = [0, 1, 2, 3, 4, 5];
  s.phase = "move";
  s.dice = 5;
  s.targets = ["center"];
  s = act(s, { type: "move", node: "center" });
  assert.equal(projectParty(s, "a").chooser, "b");
  s = act(s, { type: "skip-player", player: "b" }, "a");
  assert.equal(projectParty(s, "a").chooser, "c");
  s = act(s, { type: "skip-player", player: "c" }, "a");
  assert.equal(s.phase, "answer");
});

// Coloca sobre la mesa una pregunta concreta, en una casilla de quesito.
function asking(kind, group = players) {
  for (;;) {
    let s = createParty("trivial", group);
    s.phase = "move";
    s.targets = ["r0"];
    s = reduceParty(s, { type: "move", node: "r0" }, "a", group);
    if (s.question.kind === kind) return s;
  }
}
test("Trivial: la pista exige el sí de todos los demás y no adelanta la respuesta", () => {
  let s = asking("choice");
  assert.throws(() => act(s, { type: "vote", ok: true }, "b"), /nada que/);
  assert.throws(() => act(s, { type: "hint" }, "b"), /turno/);
  s = act(s, { type: "hint" });
  assert.throws(() => act(s, { type: "hint" }), /una vez/);
  assert.throws(() => act(s, { type: "vote", ok: true }, "a"), /los demás/);
  s = act(s, { type: "vote", ok: true }, "b");
  assert.equal(projectParty(s, "a").help.hint, null);
  assert.throws(() => act(s, { type: "vote", ok: true }, "b"), /Ya has/);
  s = act(s, { type: "vote", ok: true }, "c");
  const { gone } = projectParty(s, "a").help.hint;
  assert.equal(gone.length, 2);
  assert.ok(!gone.includes(s.question.answer));
  assert.throws(
    () => act(s, { type: "answer", answer: gone[0] }),
    /descartado/,
  );
  s = act(s, { type: "answer", answer: s.question.answer });
  assert.equal(s.result.hinted, true);
  assert.equal(s.help, null);

  s = act(asking("open"), { type: "hint" });
  assert.equal(projectParty(s, "b").question.answer, undefined);
  s = act(s, { type: "vote", ok: false }, "b");
  assert.equal(s.help.denied, "b");
  assert.throws(() => act(s, { type: "vote", ok: true }, "c"), /nada que/);

  // Si quien falta por votar se ha ido, no bloquea la pista.
  s = act(asking("tf"), { type: "hint" });
  s = act(s, { type: "vote", ok: true }, "b");
  s = act(s, { type: "skip-player", player: "c" }, "a");
  assert.ok(s.help.hint.text);
});
test("Trivial: respuesta escrita, tolerante pero no regalada", () => {
  const good = ["Diego Velázquez", "Velázquez"];
  for (const said of ["velazquez", " VELÁZQUEZ ", "Diego Velasquez"])
    assert.ok(matches(said, good), said);
  for (const said of ["Goya", "", "Goya o Velázquez", "vel"])
    assert.ok(!matches(said, good), said);
  assert.ok(matches("la guitarra", ["Guitarra"]));
  assert.ok(!matches("1988", ["1989"]));
  assert.ok(!matches("Irak", ["Irán"]));
  assert.ok(!matches("Austria", ["Australia"]));
  assert.equal(shapeOf("Marie Curie"), "M____ C____");
  let s = asking("open");
  for (const answer of ["", "   ", 2, "x".repeat(61), null])
    assert.throws(() => act(s, { type: "answer", answer }), /corta/);
  s = act(s, { type: "answer", answer: s.question.answer.toLowerCase() });
  assert.equal(s.result.correct, true);
  assert.deepEqual(s.wedges.a, [0]);
});
test("Trivial: la mesa puede dar por buena una respuesta escrita", () => {
  let s = act(asking("open"), { type: "answer", answer: "algo parecido" });
  assert.equal(s.result.correct, false);
  s = act(s, { type: "appeal" });
  s = act(s, { type: "vote", ok: true }, "b");
  assert.deepEqual(s.wedges.a, []);
  s = act(s, { type: "vote", ok: true }, "c");
  assert.equal(s.result.correct, true);
  assert.deepEqual(s.wedges.a, [0]);
  assert.equal(s.scores.a, 1);
  assert.throws(() => act(s, { type: "appeal" }), /reclamar/);
  s = act(s, { type: "continue" });
  assert.equal(s.turn, "a");

  s = act(asking("open"), { type: "answer", answer: "ni idea" });
  s = act(s, { type: "appeal" });
  s = act(s, { type: "vote", ok: false }, "c");
  assert.throws(() => act(s, { type: "appeal" }), /reclamar/);
  s = act(s, { type: "continue" });
  assert.equal(s.turn, "b");
  const tf = asking("tf");
  const lost = act(tf, { type: "answer", answer: wrong(tf) });
  assert.throws(() => act(lost, { type: "appeal" }), /reclamar/);
});

/* ---------- Cartas ---------- */
const begin = (group, goal = 5) =>
  reduceParty(
    createParty("cartas", group),
    { type: "begin", goal },
    group[0].id,
    group,
  );
const send = (s, id, group = players) =>
  reduceParty(
    s,
    { type: "submit", cards: s.hands[id].slice(0, s.pick) },
    id,
    group,
  );
test("mazo: tamaño, sin repetidos y frases de uno o dos huecos", () => {
  assert.ok(CARD_PROMPTS.length >= 60);
  assert.ok(CARD_RESPONSES.length >= 250);
  assert.equal(new Set(CARD_PROMPTS).size, CARD_PROMPTS.length);
  assert.equal(new Set(CARD_RESPONSES).size, CARD_RESPONSES.length);
  assert.ok(CARD_PROMPTS.every((p) => [1, 2].includes(blanks(p))));
  assert.ok(CARD_PROMPTS.filter((p) => blanks(p) === 2).length >= 12);
  assert.ok(CARD_RESPONSES.every((r) => r.length <= 70 && !r.endsWith(".")));
});
test("ajustes de Cartas: el anfitrión elige los puntos antes de repartir", () => {
  let s = createParty("cartas", players);
  assert.equal(s.phase, "setup");
  assert.equal(projectParty(s, "b").hand.length, 0);
  assert.throws(() => act(s, { type: "goal", goal: 3 }, "b"), /anfitrión/);
  assert.throws(() => act(s, { type: "goal", goal: 4 }, "a"), /3, 5, 7/);
  s = act(s, { type: "goal", goal: 3 }, "a");
  assert.equal(projectParty(s, "b").goal, 3);
  s = act(s, { type: "begin" }, "a");
  assert.equal(s.phase, "submit");
  assert.throws(() => act(s, { type: "goal", goal: 7 }, "a"), /en marcha/);
});
test("cartas privadas, juez sin envío, anonimato hasta el fallo y rotación", () => {
  let s = begin(players);
  const a = projectParty(s, "a"),
    b = projectParty(s, "b");
  assert.equal(a.hand.length, 7);
  assert.equal(b.hand.length, 7);
  for (const key of ["hands", "deck", "discard", "promptDeck", "submissions"])
    assert.equal(a[key], undefined);
  assert.equal(new Set(Object.values(s.hands).flat()).size, 21);
  assert.throws(() => send(s, "a"), /juzgas/);
  s = send(s, "b");
  assert.throws(() => send(s, "b"), /Ya has/);
  assert.deepEqual(projectParty(s, "a").responses, []);
  assert.deepEqual(projectParty(s, "a").submitted, ["b"]);
  s = send(s, "c");
  assert.equal(s.phase, "reveal");
  // Boca abajo no viaja ni el texto ni el autor.
  assert.ok(
    projectParty(s, "a").responses.every(
      (r) => r.cards === null && r.player === undefined,
    ),
  );
  assert.throws(() => act(s, { type: "skip" }, "b"), /juez/);
  const second = s.submissions[1].id;
  s = act(s, { type: "reveal", id: second }, "a");
  const seen = projectParty(s, "c");
  assert.equal(seen.spot, second);
  assert.equal(seen.responses[0].cards, null);
  assert.equal(seen.responses[1].cards.length, s.pick);
  assert.throws(() => act(s, { type: "choose", id: second }, "a"), /voltea/);
  s = act(s, { type: "skip" }, "a");
  assert.equal(s.phase, "judge");
  assert.equal(projectParty(s, "a").responses[0].player, undefined);
  const picked = s.submissions[0];
  s = act(s, { type: "spot", id: picked.id }, "a");
  s = act(s, { type: "choose", id: picked.id }, "a");
  assert.equal(s.scores[picked.player], 1);
  assert.equal(projectParty(s, "a").responses[0].player, picked.player);
  assert.throws(() => act(s, { type: "next" }, "c"), /juez/);
  s = act(s, { type: "next" }, "a");
  assert.equal(s.judge, "b");
  assert.equal(s.round, 2);
  assert.ok(Object.values(s.hands).every((hand) => hand.length === 7));
});
test("dos huecos piden dos cartas distintas y respetan el orden", () => {
  let s = begin(players);
  s.prompt = "___ y ___.";
  s.pick = 2;
  const [x, y] = s.hands.b;
  const put = (cards) => act(s, { type: "submit", cards }, "b");
  assert.throws(() => put([x]), /dos cartas/);
  assert.throws(() => put([x, x]), /dos cartas/);
  assert.throws(() => put([x, s.hands.c[0]]), /tu mano/);
  s = put([y, x]);
  assert.deepEqual(projectParty(s, "b").mine, [
    CARD_RESPONSES[y],
    CARD_RESPONSES[x],
  ]);
});
test("cambiar la mano cuesta un punto y solo vale una vez", () => {
  let s = begin(players);
  assert.throws(() => act(s, { type: "swap" }, "b"), /punto/);
  s.scores.b = 2;
  const old = s.hands.b;
  s = act(s, { type: "swap" }, "b");
  assert.equal(s.scores.b, 1);
  assert.equal(s.hands.b.length, 7);
  assert.ok(s.hands.b.every((c) => !old.includes(c)));
  assert.throws(() => act(s, { type: "swap" }, "b"), /una vez/);
  s.scores.a = 1;
  assert.throws(() => act(s, { type: "swap" }, "a"), /juzgas/);
});
test("saltar a un desconectado en Cartas: quien no responde y el propio juez", () => {
  const four = ["a", "b", "c", "d"].map((id) => ({ id, name: id }));
  const go = (s, a, id) => reduceParty(s, a, id, four);
  let s = begin(four);
  assert.throws(
    () => go(s, { type: "skip-player", player: "c" }, "b"),
    /anfitrión/,
  );
  s = send(s, "b", four);
  s = send(s, "c", four);
  s = go(s, { type: "skip-player", player: "d" }, "a");
  assert.equal(s.phase, "reveal", "ya no se espera a d");
  s = go(s, { type: "skip" }, "a");
  s = go(s, { type: "choose", id: s.submissions[0].id }, "a");
  s = go(s, { type: "next" }, "a");
  assert.equal(s.judge, "b");
  s = go(s, { type: "back" }, "d");
  s = send(s, "a", four);
  const held = s.hands.a.length + s.pick;
  assert.equal(held, 7);
  s = go(s, { type: "skip-player", player: "b" }, "a");
  assert.equal(s.judge, "c", "sin juez se anula la ronda");
  assert.equal(s.hands.a.length, 7, "las cartas vuelven a la mano");
  s = send(s, "a", four);
  s = send(s, "d", four);
  assert.equal(s.phase, "reveal");
  s = go(s, { type: "skip-player", player: "c" }, "a");
  assert.equal(s.phase, "result", "sin juez, el punto se sortea");
  assert.ok(["a", "d"].includes(s.roundWinner));
  assert.throws(
    () => go(s, { type: "skip-player", player: "d" }, "a"),
    /no queda partida/,
  );
});
test("diez jugadores, reposición de cartas y victoria con cada meta", () => {
  const group = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    name: String(i),
  }));
  for (const goal of [3, 5, 7, 10]) {
    let s = begin(group, goal);
    assert.equal(new Set(Object.values(s.hands).flat()).size, 70);
    for (let rounds = 0; rounds < 120 && !s.winner; rounds++) {
      for (const id of s.order.filter((id) => id !== s.judge))
        s = send(s, id, group);
      s = reduceParty(s, { type: "skip" }, s.judge, group);
      const any = Math.floor(Math.random() * s.submissions.length);
      s = reduceParty(
        s,
        { type: "choose", id: s.submissions[any].id },
        s.judge,
        group,
      );
      if (!s.winner) s = reduceParty(s, { type: "next" }, s.judge, group);
      const live = [
        ...Object.values(s.hands).flat(),
        ...s.deck,
        ...s.discard,
        ...s.submissions.flatMap((x) => x.cards),
      ];
      assert.equal(live.length, CARD_RESPONSES.length);
      assert.equal(new Set(live).size, live.length);
    }
    assert.ok(s.winner);
    assert.equal(s.scores[s.winner], goal);
    assert.equal(s.phase, "finished");
  }
});
test("un estado antiguo no rompe la vista y se puede repartir de nuevo", () => {
  for (const type of ["trivial", "cartas"]) {
    const old = { type, phase: "submit", order: ["a"], hands: {} };
    assert.equal(projectParty(old, "a").stale, true);
    assert.throws(() => act(old, { type: "roll" }, "a"), /versión anterior/);
    assert.equal(act(old, { type: "restart" }, "a").v, 2);
  }
});
