import test from "node:test";
import assert from "node:assert/strict";
import {
  createImpostor,
  reduceImpostor,
  projectImpostor,
  maxImpostors,
  FILES,
} from "../src/games/impostor-engine.js";

const group = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: "p" + i, name: "P" + i }));
const table = (n, options) => {
  const players = group(n);
  let s = createImpostor(players);
  const act = (id, a) => (s = reduceImpostor(s, a, id, players));
  if (options) act("p0", { type: "options", options });
  act("p0", { type: "begin" });
  return {
    players,
    act,
    get s() {
      return s;
    },
    set s(v) {
      s = v;
    },
    view: (id) => projectImpostor(s, id),
    talk() {
      while (s.phase === "clues") act(s.turn, { type: "clue", text: "algo" });
    },
  };
};
const others = (t, bad) => t.s.order.filter((id) => !bad.includes(id));

test("ajustes: solo el anfitrión, con límites según el grupo", () => {
  const players = group(4);
  const s = createImpostor(players);
  const set = (options, id = "p0") =>
    reduceImpostor(s, { type: "options", options }, id, players);
  assert.equal(s.phase, "setup");
  assert.throws(() => set({ laps: 1 }, "p1"), /anfitrión/);
  assert.throws(() => set({ impostors: 2 }), /5 personas/);
  assert.throws(() => set({ laps: 9 }), /vueltas/);
  assert.throws(() => set({ files: [] }), /categoría/);
  assert.throws(() => set({ files: ["inventada"] }), /categoría/);
  assert.throws(
    () => reduceImpostor(s, { type: "begin" }, "p1", players),
    /anfitrión/,
  );
  assert.equal(set({ laps: 3 }).options.laps, 3);
  assert.deepEqual([3, 4, 5, 7, 10].map(maxImpostors), [1, 1, 2, 2, 2]);
  assert.ok(FILES.every((f) => f.entries.length >= 8));
});

test("la palabra solo la ve quien debe, en todas las fases", () => {
  for (const hint of ["nada", "categoria", "relacionada"]) {
    const t = table(5, { hint, laps: 1 });
    const [bad] = t.s.impostors;
    const secret = JSON.stringify(t.s.word);
    const check = () => {
      const v = t.view(bad);
      assert.equal(v.role, "impostor");
      assert.equal(v.secret, undefined);
      assert.equal(v.word, undefined);
      assert.equal("used" in v, false);
      assert.equal(!!v.category, hint !== "nada");
      assert.equal(!!v.related, hint === "relacionada");
      if (t.s.phase !== "guess") {
        assert.ok(!JSON.stringify(v).includes(secret));
        for (const id of t.s.order)
          assert.equal(t.view(id).impostors, undefined);
      }
      for (const id of others(t, [bad]))
        assert.equal(t.view(id).secret, t.s.word);
    };
    check();
    t.talk();
    check();
    // Los votos ajenos no se ven hasta el final.
    const first = others(t, [bad])[0];
    t.act(first, { type: "vote", targets: [bad] });
    assert.equal(t.view(bad).votes, undefined);
    assert.equal(t.view(bad).myVote, null);
    assert.deepEqual(t.view(bad).voted, [first]);
    check();
  }
});

test("turnos de pista visibles, varias vueltas y sin decir la palabra", () => {
  const t = table(3, { laps: 2, files: ["animales"] });
  const [a, b, c] = t.s.order;
  assert.throws(() => t.act(b, { type: "clue", text: "x" }), /toque/);
  assert.throws(() => t.act(a, { type: "clue", text: "  " }), /Escribe/);
  assert.throws(
    () => t.act(a, { type: "clue", text: "x".repeat(41) }),
    /40 letras/,
  );
  const honest = t.s.impostors.includes(a) ? b : a;
  if (honest === b) t.act(a, { type: "clue", text: "hola" });
  assert.throws(
    () =>
      t.act(honest, { type: "clue", text: `es un ${t.s.word.toUpperCase()}!` }),
    /palabra/,
  );
  if (honest === a) t.act(a, { type: "clue", aloud: true });
  t.act(b, { type: "clue", text: "dos" });
  t.act(c, { type: "clue", text: "tres" });
  assert.equal(t.s.lap, 2);
  assert.equal(t.s.turn, a);
  t.talk();
  assert.equal(t.s.clues.length, 6);
  assert.equal(t.s.phase, "vote");
});

test("pillado: última oportunidad fallada o acertada, con sus puntos", () => {
  for (const hit of [false, true]) {
    const t = table(4, { laps: 1 });
    const bad = t.s.impostors[0],
      good = others(t, [bad]);
    t.talk();
    assert.throws(
      () => t.act(bad, { type: "vote", targets: [bad] }),
      /no vale/,
    );
    for (const id of good) t.act(id, { type: "vote", targets: [bad] });
    assert.throws(
      () => t.act(good[0], { type: "vote", targets: [bad] }),
      /Ya has/,
    );
    t.act(bad, { type: "vote", targets: [good[0]] });
    assert.equal(t.s.phase, "guess");
    assert.equal(t.s.lineup.length, 8);
    assert.equal(new Set(t.s.lineup).size, 8);
    assert.ok(t.s.lineup.includes(t.s.word));
    assert.throws(
      () => t.act(good[0], { type: "guess", word: t.s.word }),
      /impostor/,
    );
    const word = hit ? t.s.word : t.s.lineup.find((w) => w !== t.s.word);
    t.act(bad, { type: "guess", word });
    assert.equal(t.s.phase, "reveal");
    assert.equal(t.s.outcome, hit ? "robo" : "pillado");
    assert.equal(t.s.scores[bad], hit ? 2 : 0);
    assert.equal(t.s.scores[good[0]], hit ? 0 : 2);
    assert.equal(t.view(good[0]).word, t.s.word);
  }
});

test("empate: segunda votación solo entre empatados y, si repite, fuga", () => {
  const t = table(4, { laps: 1 });
  const bad = t.s.impostors[0],
    [x, y, z] = others(t, [bad]);
  t.talk();
  t.act(x, { type: "vote", targets: [bad] });
  t.act(y, { type: "vote", targets: [bad] });
  t.act(bad, { type: "vote", targets: [x] });
  t.act(z, { type: "vote", targets: [x] });
  assert.equal(t.s.phase, "vote");
  assert.equal(t.s.ballot, 2);
  assert.deepEqual(new Set(t.s.suspects), new Set([bad, x]));
  assert.throws(() => t.act(y, { type: "vote", targets: [z] }), /no vale/);
  t.act(y, { type: "vote", targets: [bad] });
  t.act(z, { type: "vote", targets: [x] });
  t.act(x, { type: "vote", targets: [bad] });
  t.act(bad, { type: "vote", targets: [x] });
  assert.equal(t.s.outcome, "fuga");
  assert.equal(t.s.scores[bad], 3);
  assert.equal(t.s.scores[y], 1);
  assert.equal(t.s.scores[z], 0);
});

test("dos impostores: hay que señalar a dos y caer los dos", () => {
  const t = table(6, { impostors: 2, laps: 1 });
  assert.equal(new Set(t.s.impostors).size, 2);
  const bad = t.s.impostors,
    good = others(t, bad);
  t.talk();
  assert.throws(
    () => t.act(good[0], { type: "vote", targets: [bad[0]] }),
    /2 personas/,
  );
  for (const id of good) t.act(id, { type: "vote", targets: bad });
  t.act(bad[0], { type: "vote", targets: [good[0], good[1]] });
  t.act(bad[1], { type: "vote", targets: [good[0], good[1]] });
  assert.equal(t.s.phase, "guess");
  const one = table(6, { impostors: 2, laps: 1 });
  const [b1, b2] = one.s.impostors,
    ok = others(one, [b1, b2]);
  one.talk();
  for (const id of one.s.order) {
    const wanted = [b1, ok[0], ok[1]].filter((x) => x !== id).slice(0, 2);
    one.act(id, { type: "vote", targets: wanted });
  }
  assert.equal(one.s.outcome, "fuga", "pillar solo a uno no basta");
});

test("saltar a un desconectado desbloquea pistas, votos y adivinanza", () => {
  const t = table(5, { laps: 1, impostors: 1 });
  assert.throws(
    () => t.act("p1", { type: "skip-player", player: "p2" }),
    /anfitrión/,
  );
  assert.throws(
    () => t.act("p0", { type: "skip-player", player: "p0" }),
    /saltarte/,
  );
  const gone = t.s.order.find(
    (id) => id !== "p0" && !t.s.impostors.includes(id),
  );
  while (t.s.turn !== gone) t.act(t.s.turn, { type: "clue", text: "a" });
  t.act("p0", { type: "skip-player", player: gone });
  assert.notEqual(t.s.turn, gone);
  t.talk();
  const bad = t.s.impostors[0],
    rest = t.s.order.filter((id) => id !== gone);
  for (const id of rest)
    t.act(id, { type: "vote", targets: [id === bad ? gone : bad] });
  assert.equal(t.s.phase, "guess");
  if (bad !== "p0") {
    t.act("p0", { type: "skip-player", player: bad });
    assert.equal(t.s.outcome, "pillado");
  } else t.act(bad, { type: "guess", word: t.s.word });
  t.act(gone, { type: "back" });
  assert.ok(!t.s.away.includes(gone));
});

test("diez partidas de varias rondas sin repetir palabra hasta el marcador final", () => {
  for (let n = 3; n <= 10; n++) {
    const t = table(n, {
      laps: 1 + (n % 3),
      impostors: maxImpostors(n),
      files: ["chiles"],
    });
    const words = new Set();
    for (let round = 1; round <= 6; round++) {
      assert.equal(t.s.round, round);
      assert.ok(!words.has(t.s.word));
      words.add(t.s.word);
      let guard = 0;
      while (t.s.phase !== "reveal" && guard++ < 200) {
        if (t.s.phase === "clues") t.talk();
        else if (t.s.phase === "vote") {
          const id = t.s.order.find((x) => !t.s.votes[x]),
            { mustPick, suspects } = t.view(id);
          const targets = suspects
            .filter((x) => x !== id)
            .sort(() => Math.random() - 0.5)
            .slice(0, mustPick);
          t.act(id, { type: "vote", targets });
        } else
          t.act(t.s.impostors[0], {
            type: "guess",
            word: t.s.lineup[round % 8],
          });
      }
      assert.equal(t.s.phase, "reveal");
      if (round < 6) t.act("p0", { type: "begin" });
    }
    t.act("p0", { type: "settings" });
    assert.equal(t.s.phase, "setup");
    t.act("p0", { type: "finish" });
    assert.equal(t.s.phase, "finished");
    assert.ok(t.s.winners.length);
  }
});

test("un estado antiguo no rompe la vista y se puede repartir de nuevo", () => {
  const players = group(3);
  const old = { type: "impostor", phase: "clues", clues: {}, votes: {} };
  assert.equal(projectImpostor(old, "p1").stale, true);
  assert.throws(
    () => reduceImpostor(old, { type: "clue", text: "a" }, "p1", players),
    /versión anterior/,
  );
  assert.equal(
    reduceImpostor(old, { type: "restart" }, "p0", players).phase,
    "setup",
  );
});
