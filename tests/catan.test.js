import test from "node:test";
import assert from "node:assert/strict";
import {
  createCatan,
  reduceCatan,
  makeBoard,
  longestRoad,
  projectCatan,
  longerGoals,
  RESOURCES,
  COSTS,
} from "../src/games/catan-engine.js";
const players = [
  { id: "a", name: "Ana" },
  { id: "b", name: "Beto" },
  { id: "c", name: "Cris" },
];
const state = () => createCatan(players, { firstPlayer: "a" });
const act = (s, a, id = s.players[s.turn].id) => reduceCatan(s, a, id);
function initialized() {
  let s = state();
  while (s.phase.startsWith("setup")) {
    if (s.phase === "setup-settlement") {
      let next;
      for (const v of s.board.vertices) {
        try {
          next = act(s, { type: "settlement", vertex: v.id });
          break;
        } catch {}
      }
      assert.ok(next);
      s = next;
    } else {
      s = act(s, {
        type: "road",
        edge: s.board.vertices[s.setupVertex].edges.find((e) => !s.roads[e]),
      });
    }
  }
  return s;
}
function rich() {
  const s = initialized();
  s.phase = "main";
  for (const r of RESOURCES) {
    s.players[0].resources[r] = 10;
    s.bank[r] = 9;
  }
  return s;
}
test("real island topology: 19 hexes, 54 vertices, 72 edges and nine non-overlapping ports", () => {
  for (let i = 0; i < 20; i++) {
    const b = makeBoard();
    assert.equal(b.tiles.length, 19);
    assert.equal(b.vertices.length, 54);
    assert.equal(b.edges.length, 72);
    assert.equal(b.ports.length, 9);
    assert.equal(new Set(b.ports.flatMap((p) => p.vertices)).size, 18);
    for (const t of b.tiles)
      if ([6, 8].includes(t.number))
        for (const e of t.edges)
          for (const id of b.edges[e].tiles)
            if (id !== t.id) assert.ok(![6, 8].includes(b.tiles[id].number));
  }
});
test("only base game player counts accepted", () => {
  assert.throws(() => createCatan(players.slice(0, 2)));
  assert.throws(() => createCatan([...players, ...players]));
  assert.equal(
    createCatan([...players, { id: "d", name: "Dani" }]).players.length,
    4,
  );
});
test("opening dice select highest roller, reroll only top ties, preserve clockwise order", () => {
  const previous = Math.random,
    values = [0.99, 0.99, 0.99, 0.99, 0, 0, 0, 0, 0.2, 0.2];
  let i = 0;
  Math.random = () => (i < values.length ? values[i++] : previous());
  try {
    const s = createCatan(players);
    assert.deepEqual(
      s.players.map((p) => p.id),
      ["b", "c", "a"],
    );
    assert.equal(s.players[s.turn].id, "b");
    assert.equal(
      s.log.filter((line) => line.includes("tira para empezar")).length,
      5,
    );
    assert.ok(s.log.some((line) => line.includes("Empate")));
    assert.equal(s.board.tiles[s.robber].resource, "desert");
  } finally {
    Math.random = previous;
  }
});
test("snake placement grants two buildings and roads per player and preserves resource bank totals", () => {
  const s = initialized();
  assert.equal(s.phase, "roll");
  assert.equal(s.turn, 0);
  assert.equal(Object.keys(s.buildings).length, 6);
  assert.equal(Object.keys(s.roads).length, 6);
  for (const p of s.players) {
    assert.equal(p.points, 2);
    assert.equal(
      Object.values(s.buildings).filter((b) => b.owner === p.id).length,
      2,
    );
  }
  for (const r of RESOURCES)
    assert.equal(
      s.bank[r] + s.players.reduce((n, p) => n + p.resources[r], 0),
      19,
    );
  assert.equal(s.board.tiles[s.robber].resource, "desert");
});
test("illegal actions never mutate the original state", () => {
  const s = state(),
    before = JSON.stringify(s);
  assert.throws(() => act(s, { type: "roll" }));
  assert.equal(JSON.stringify(s), before);
  assert.throws(() => act(s, { type: "settlement", vertex: 0 }, "b"));
  assert.equal(JSON.stringify(s), before);
});
test("distance rule applies even during initial placement", () => {
  let s = state();
  s = act(s, { type: "settlement", vertex: 0 });
  s = act(s, { type: "road", edge: s.board.vertices[0].edges[0] });
  const adjacent = s.board.edges[s.board.vertices[0].edges[0]].vertices.find(
    (v) => v !== 0,
  );
  assert.throws(
    () => act(s, { type: "settlement", vertex: adjacent }),
    /distancia/,
  );
});
test("city upgrade pays correct cost and replaces settlement", () => {
  let s = rich();
  const v = Object.keys(s.buildings).find((v) => s.buildings[v].owner === "a");
  s = act(s, { type: "city", vertex: v });
  assert.equal(s.buildings[v].type, "city");
  assert.equal(s.players[0].resources.ore, 7);
  assert.equal(s.players[0].resources.wheat, 8);
  assert.equal(s.players[0].points, 3);
});
test("bank trading honors specific and generic harbors", () => {
  let s = rich();
  const port = s.board.ports.find((p) => p.kind === "wood");
  s.buildings[port.vertices[0]] = { owner: "a", type: "settlement" };
  s = act(s, { type: "bank", give: "wood", want: "ore" });
  assert.equal(s.players[0].resources.wood, 8);
  assert.equal(s.players[0].resources.ore, 11);
  assert.throws(() => act(s, { type: "bank", give: "ore", want: "ore" }));
});
test("player trade requires acceptance and exchanges only with active player", () => {
  let s = rich();
  s.players[1].resources.brick = 3;
  const old = s.players[1].resources.wood;
  s = act(s, { type: "offer", to: "b", give: { wood: 2 }, want: { brick: 1 } });
  assert.equal(s.players[1].resources.wood, old);
  assert.throws(() => act(s, { type: "accept-trade" }, "c"));
  s = act(s, { type: "accept-trade" }, "b");
  assert.equal(s.players[1].resources.wood, old + 2);
  assert.equal(s.players[1].resources.brick, 2);
  assert.equal(s.offer, null);
});
test("trade rejects freebies, overlapping resources and negative amounts", () => {
  const s = rich();
  for (const [give, want] of [
    [{}, { wood: 1 }],
    [{ wood: 1 }, { wood: 1 }],
    [{ wood: -1 }, { brick: 1 }],
  ])
    assert.throws(() => act(s, { type: "offer", to: "b", give, want }));
});
test("seven discards exactly half, then robber steals only from adjacent eligible players", () => {
  let s = rich();
  s.phase = "discard";
  s.discard = { a: 25 };
  assert.throws(() => act(s, { type: "discard", resources: { wood: 10 } }));
  s = act(s, { type: "discard", resources: { wood: 10, brick: 10, sheep: 5 } });
  assert.equal(s.phase, "robber");
  const bVertex = Number(
    Object.keys(s.buildings).find((v) => s.buildings[v].owner === "b"),
  );
  const tile = s.board.vertices[bVertex].tiles.find((t) => t !== s.robber);
  s.players[1].resources.ore = 1;
  s = act(s, { type: "robber", tile });
  assert.equal(s.phase, "steal");
  assert.ok(s.victims.includes("b"));
  const before = Object.values(s.players[0].resources).reduce(
    (a, b) => a + b,
    0,
  );
  s = act(s, { type: "steal", player: "b" });
  assert.equal(s.phase, "main");
  assert.equal(
    Object.values(s.players[0].resources).reduce((a, b) => a + b, 0),
    before + 1,
  );
});
test("new development cards cannot be played until a later turn; only one card per turn", () => {
  let s = rich();
  s.deck = ["knight"];
  s = act(s, { type: "buy-development" });
  assert.throws(
    () => act(s, { type: "development", kind: "knight" }),
    /anterior/,
  );
  s.players[0].development[0].bought = -1;
  s = act(s, { type: "development", kind: "knight" });
  assert.equal(s.phase, "robber");
  assert.equal(s.players[0].knights, 1);
  s.phase = "main";
  s.players[0].development.push({ kind: "plenty", bought: -1 });
  assert.throws(() =>
    act(s, { type: "development", kind: "plenty", resources: { wood: 2 } }),
  );
});
test("knight can be played before rolling and returns to roll phase", () => {
  let s = initialized();
  s.players[0].development = [{ kind: "knight", bought: -1 }];
  s = act(s, { type: "development", kind: "knight" });
  const tile = s.board.tiles.find(
    (t) =>
      t.id !== s.robber &&
      !t.vertices.some(
        (v) => s.buildings[v]?.owner && s.buildings[v].owner !== "a",
      ),
  );
  s = act(s, { type: "robber", tile: tile.id });
  assert.equal(s.phase, "roll");
});
test("Monopoly takes all chosen resources, Plenty takes exactly two", () => {
  let s = rich();
  s.players[0].development = [{ kind: "monopoly", bought: -1 }];
  s.players[1].resources.ore = 2;
  s.players[2].resources.ore = 3;
  s = act(s, { type: "development", kind: "monopoly", resource: "ore" });
  assert.equal(s.players[0].resources.ore, 15);
  assert.equal(s.players[1].resources.ore, 0);
  assert.equal(s.players[2].resources.ore, 0);
  s.playedDevelopment = false;
  s.players[0].development = [{ kind: "plenty", bought: -1 }];
  s = act(s, {
    type: "development",
    kind: "plenty",
    resources: { wood: 1, wheat: 1 },
  });
  assert.equal(s.players[0].resources.wood, 11);
  assert.equal(s.players[0].resources.wheat, 11);
});
test("Road Building places two roads without resource costs", () => {
  let s = rich();
  s.players[0].development = [{ kind: "roads", bought: -1 }];
  s = act(s, { type: "development", kind: "roads" });
  const old = s.players[0].resources.wood;
  for (let i = 0; i < 2; i++) {
    let next;
    for (const e of s.board.edges) {
      try {
        next = act(s, { type: "road", edge: e.id });
        break;
      } catch {}
    }
    assert.ok(next);
    s = next;
  }
  assert.equal(s.phase, "main");
  assert.equal(s.players[0].resources.wood, old);
});
test("longest road traverses a loop, and opponent settlement interrupts paths", () => {
  const s = state();
  const t = s.board.tiles[0];
  for (const e of t.edges) s.roads[e] = "a";
  assert.equal(longestRoad(s, "a"), 6);
  s.buildings[t.vertices[0]] = { owner: "b", type: "settlement" };
  s.buildings[t.vertices[3]] = { owner: "b", type: "settlement" };
  assert.equal(longestRoad(s, "a"), 3);
});
test("victory points from newly purchased card count immediately", () => {
  let s = rich();
  s.players[0].development = Array.from({ length: 7 }, () => ({
    kind: "vp",
    bought: -1,
  }));
  s.deck = ["vp"];
  s = act(s, { type: "buy-development" });
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, "a");
});
test("projection hides opponents hands, hidden points and development deck order", () => {
  const s = rich();
  s.players[1].development = [{ kind: "vp", bought: 0 }];
  s.players[1].points = 3;
  const projected = projectCatan(s, "a");
  assert.equal(projected.deck, undefined);
  assert.equal(projected.deckCount, 25);
  assert.equal(projected.players[1].resources, undefined);
  assert.equal(projected.players[1].development, undefined);
  assert.equal(projected.players[1].points, 2);
  assert.ok(projected.players[0].resources);
  assert.ok(s.players[1].resources);
});
function rollWith(s, a, b) {
  const prev = Math.random;
  let i = 0;
  Math.random = () => [a, b][i++] / 6;
  try {
    return act(s, { type: "roll" });
  } finally {
    Math.random = prev;
  }
}
test("dice produce one resource per settlement and two per city, robber blocks production", () => {
  let s = initialized();
  s.buildings = {};
  s.players.forEach(
    (p) => (p.resources = Object.fromEntries(RESOURCES.map((r) => [r, 0]))),
  );
  s.bank = Object.fromEntries(RESOURCES.map((r) => [r, 19]));
  const t = s.board.tiles.find((t) => t.number === 6);
  s.robber = s.board.tiles.find((t) => t.resource === "desert").id;
  s.buildings[t.vertices[0]] = { owner: "a", type: "settlement" };
  s.buildings[t.vertices[2]] = { owner: "b", type: "city" };
  s = rollWith(s, 2, 2);
  assert.equal(s.players[0].resources[t.resource], 1);
  assert.equal(s.players[1].resources[t.resource], 2);
  s.phase = "roll";
  s.robber = t.id;
  const before = s.players[0].resources[t.resource];
  s = rollWith(s, 2, 2);
  assert.equal(s.players[0].resources[t.resource], before);
  assert.throws(() => act(s, { type: "roll" }), /tirado/);
});
test("production shortage gives no resource if multiple players need that resource", () => {
  let s = initialized();
  s.buildings = {};
  s.players.forEach(
    (p) => (p.resources = Object.fromEntries(RESOURCES.map((r) => [r, 0]))),
  );
  const t = s.board.tiles.find((t) => t.number === 6);
  s.bank[t.resource] = 1;
  s.buildings[t.vertices[0]] = { owner: "a", type: "settlement" };
  s.buildings[t.vertices[2]] = { owner: "b", type: "settlement" };
  s = rollWith(s, 2, 2);
  assert.equal(s.players[0].resources[t.resource], 0);
  assert.equal(s.players[1].resources[t.resource], 0);
});
test("seven sets each player discard count and no production", () => {
  let s = initialized();
  s.players[0].resources = { wood: 8, brick: 0, sheep: 0, wheat: 0, ore: 0 };
  s.players[1].resources = { wood: 0, brick: 7, sheep: 0, wheat: 0, ore: 0 };
  s = rollWith(s, 0, 5);
  assert.equal(s.phase, "discard");
  assert.deepEqual(s.discard, { a: 4 });
  assert.equal(s.players[1].resources.brick, 7);
  assert.throws(() => act(s, { type: "robber", tile: 0 }));
});
test("largest army transfers only when surpassed; ties retain holder", () => {
  let s = rich();
  s.players[0].knights = 3;
  s.players[0].development = [{ kind: "plenty", bought: -1 }];
  s = act(s, { type: "development", kind: "plenty", resources: { wood: 2 } });
  assert.equal(s.army, "a");
  s.players[1].knights = 3;
  s.phase = "main";
  s = act(s, { type: "end" });
  assert.equal(s.army, "a");
  s.phase = "main";
  s.players[1].development = [{ kind: "knight", bought: -1 }];
  s = act(s, { type: "development", kind: "knight" });
  assert.equal(s.army, "b");
  assert.equal(s.players[1].knights, 4);
});
test("Road Building uses one remaining road piece and resumes turn", () => {
  let s = rich();
  const own = s.board.edges.filter((e) => !s.roads[e.id]).slice(0, 12);
  for (const e of own) s.roads[e.id] = "a";
  assert.equal(Object.values(s.roads).filter((id) => id === "a").length, 14);
  s.players[0].development = [{ kind: "roads", bought: -1 }];
  s = act(s, { type: "development", kind: "roads" });
  let next;
  for (const e of s.board.edges) {
    try {
      next = act(s, { type: "road", edge: e.id });
      break;
    } catch {}
  }
  assert.ok(next);
  assert.equal(next.phase, "main");
  assert.equal(Object.values(next.roads).filter((id) => id === "a").length, 15);
});
test("four-person snake order gives last player two consecutive placements", () => {
  let s = createCatan([...players, { id: "d", name: "Dani" }], {
    firstPlayer: "a",
  });
  const order = [];
  while (s.phase.startsWith("setup")) {
    if (s.phase === "setup-settlement") {
      order.push(s.players[s.turn].id);
      let next;
      for (const v of s.board.vertices) {
        try {
          next = act(s, { type: "settlement", vertex: v.id });
          break;
        } catch {}
      }
      s = next;
    } else {
      s = act(s, {
        type: "road",
        edge: s.board.vertices[s.setupVertex].edges.find((e) => !s.roads[e]),
      });
    }
  }
  assert.deepEqual(order, ["a", "b", "c", "d", "d", "c", "b", "a"]);
});
test("complete legal autonomous game reaches a winner with conservation and privacy throughout", () => {
  const previous = Math.random;
  let seed = 94323;
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  try {
    let s = state(),
      actions = 0;
    const send = (a, id = s.players[s.turn].id) => {
      s = reduceCatan(s, a, id);
      actions++;
      for (const r of RESOURCES)
        assert.equal(
          s.bank[r] + s.players.reduce((n, p) => n + p.resources[r], 0),
          19,
          `Resource conservation ${r}`,
        );
      for (const viewer of s.players) {
        const projection = projectCatan(s, viewer.id);
        assert.equal(projection.deck, undefined);
        for (const p of projection.players)
          if (p.id !== viewer.id && s.phase !== "finished") {
            assert.equal(p.resources, undefined);
            assert.equal(p.development, undefined);
          }
      }
    };
    const neighbors = (v) =>
      s.board.vertices[v].edges.map((e) =>
        s.board.edges[e].vertices.find((i) => i !== v),
      );
    const vacant = (v) =>
      !s.buildings[v] && neighbors(v).every((n) => !s.buildings[n]);
    const score = (v) =>
      s.board.vertices[v].tiles.reduce(
        (n, t) =>
          n +
          (s.board.tiles[t].number
            ? 6 - Math.abs(7 - s.board.tiles[t].number)
            : 0),
        0,
      );
    const pathToSettlement = (id) => {
      const sources = s.board.vertices
        .filter(
          (v) =>
            s.buildings[v.id]?.owner === id ||
            (!s.buildings[v.id] && v.edges.some((e) => s.roads[e] === id)),
        )
        .map((v) => ({ v: v.id, path: [] }));
      const queue = [...sources],
        seen = new Set(sources.map((x) => x.v));
      while (queue.length) {
        const node = queue.shift();
        if (vacant(node.v)) return node;
        for (const e of s.board.vertices[node.v].edges) {
          if (s.roads[e] && s.roads[e] !== id) continue;
          const v = s.board.edges[e].vertices.find((v) => v !== node.v);
          if (seen.has(v) || (s.buildings[v] && s.buildings[v].owner !== id))
            continue;
          seen.add(v);
          queue.push({ v, path: [...node.path, e] });
        }
      }
      return null;
    };
    const acquire = (cost) => {
      for (let tries = 0; tries < 40; tries++) {
        const p = s.players[s.turn],
          missing = RESOURCES.find((r) => p.resources[r] < (cost[r] || 0));
        if (!missing) return true;
        let changed = false;
        for (const r of RESOURCES)
          if (r !== missing && p.resources[r] - (cost[r] || 0) >= 2) {
            try {
              send({ type: "bank", give: r, want: missing });
              changed = true;
              break;
            } catch {}
          }
        if (!changed) return false;
      }
      return false;
    };
    while (s.phase.startsWith("setup")) {
      if (s.phase === "setup-settlement") {
        const v = s.board.vertices
          .filter((v) => vacant(v.id))
          .sort((a, b) => score(b.id) - score(a.id))[0];
        send({ type: "settlement", vertex: v.id });
      } else {
        send({
          type: "road",
          edge: s.board.vertices[s.setupVertex].edges.find((e) => !s.roads[e]),
        });
      }
    }
    let turns = 0;
    while (s.phase !== "finished" && turns < 2500) {
      if (s.phase === "roll") send({ type: "roll" });
      if (s.phase === "discard") {
        for (const [id, n] of Object.entries({ ...s.discard })) {
          const p = s.players.find((p) => p.id === id),
            bundle = {};
          let remaining = n;
          for (const r of [...RESOURCES].sort(
            (a, b) => p.resources[b] - p.resources[a],
          )) {
            bundle[r] = Math.min(p.resources[r], remaining);
            remaining -= bundle[r];
          }
          send({ type: "discard", resources: bundle }, id);
        }
      }
      if (s.phase === "robber") {
        const t = s.board.tiles
          .filter((t) => t.id !== s.robber)
          .sort(
            (a, b) =>
              b.vertices.filter(
                (v) =>
                  s.buildings[v]?.owner &&
                  s.buildings[v].owner !== s.players[s.turn].id,
              ).length -
              a.vertices.filter(
                (v) =>
                  s.buildings[v]?.owner &&
                  s.buildings[v].owner !== s.players[s.turn].id,
              ).length,
          )[0];
        send({ type: "robber", tile: t.id });
      }
      if (s.phase === "steal") send({ type: "steal", player: s.victims[0] });
      if (s.phase === "main") {
        const id = s.players[s.turn].id,
          owned = Object.entries(s.buildings).filter(([, b]) => b.owner === id),
          cityCount = owned.filter(([, b]) => b.type === "city").length,
          pop = owned.find(([, b]) => b.type === "settlement");
        if (pop && cityCount < 4 && acquire(COSTS.city))
          send({ type: "city", vertex: Number(pop[0]) });
        else {
          const path = pathToSettlement(id);
          if (path) {
            const kind = path.path.length ? "road" : "settlement";
            if (acquire(COSTS[kind]))
              send(
                path.path.length
                  ? { type: "road", edge: path.path[0] }
                  : { type: "settlement", vertex: path.v },
              );
          }
        }
        if (s.phase === "main") {
          send({ type: "end" });
          turns++;
        }
      }
    }
    assert.equal(s.phase, "finished", `No winner after ${turns} turns`);
    assert.ok(s.players.find((p) => p.id === s.winner).points >= 10);
    assert.ok(actions > 50);
    assert.throws(() => act(s, { type: "roll" }), /terminado/);
  } finally {
    Math.random = previous;
  }
});

test("host can cover a disconnected player until the turn passes, others cannot", () => {
  const people = ["a", "b", "c"].map((id) => ({ id, name: id }));
  let s = createCatan(people, { firstPlayer: "b" });
  assert.equal(s.host, "a");
  assert.throws(() => reduceCatan(s, { type: "cover", player: "b" }, "c"));
  while (s.phase.startsWith("setup"))
    s = reduceCatan(s, { type: "cover", player: s.players[s.turn].id }, "a");
  assert.equal(Object.keys(s.roads).length, 6);
  for (let i = 0; i < 60 && s.phase !== "finished"; i++) {
    const waiting = Object.keys(s.discard)[0] || s.players[s.turn].id;
    s = reduceCatan(s, { type: "cover", player: waiting }, "a");
    for (const p of s.players)
      assert.ok(Object.values(p.resources).every((n) => n >= 0));
  }
});

test("public events hide the stolen card and the purchased development card", () => {
  const people = ["a", "b", "c"].map((id) => ({ id, name: id }));
  let s = createCatan(people, { firstPlayer: "a" });
  while (s.phase.startsWith("setup"))
    s = reduceCatan(s, { type: "cover", player: s.players[s.turn].id }, "a");
  s.phase = "main";
  s.turn = 0;
  Object.assign(s.players[0].resources, { ore: 1, sheep: 1, wheat: 1 });
  s = reduceCatan(s, { type: "buy-development" }, "a");
  assert.ok(projectCatan(s, "a").last.secret);
  assert.equal(projectCatan(s, "b").last.secret, undefined);
  s.phase = "steal";
  s.victims = ["b"];
  s.players[1].resources.wood = 1;
  s = reduceCatan(s, { type: "steal", player: "b" }, "a");
  assert.ok(
    projectCatan(s, "a").last.secret && projectCatan(s, "b").last.secret,
  );
  assert.equal(projectCatan(s, "c").last.secret, undefined);
});
const place = (s, type) =>
  type === "settlement"
    ? s.board.vertices.find(
        (v) =>
          !s.buildings[v.id] &&
          v.edges.every((e) =>
            s.board.edges[e].vertices.every((n) => !s.buildings[n]),
          ),
      ).id
    : s.board.vertices[s.setupVertex].edges.find((e) => !s.roads[e]);
const turnOf = (s) => {
  s = act(s, { type: "settlement", vertex: place(s, "settlement") });
  return act(s, { type: "road", edge: place(s, "road") });
};
test("volver atrás: deshace mi última jugada y las posteriores si todos aceptan", () => {
  let s = state();
  s = act(s, { type: "settlement", vertex: place(s, "settlement") });
  const before = structuredClone(s);
  s = act(s, { type: "road", edge: place(s, "road") });
  s = act(s, { type: "settlement", vertex: place(s, "settlement") });
  const later = structuredClone(s);
  assert.deepEqual(projectCatan(s, "a").undoable, [
    { type: "road", player: "a" },
    { type: "settlement", player: "b" },
  ]);
  assert.deepEqual(projectCatan(s, "c").undoable, []);
  assert.throws(() => act(s, { type: "undo-ask" }, "c"), /ninguna jugada/);
  s = act(s, { type: "undo-ask" }, "a");
  assert.equal(projectCatan(s, "b").undo.steps.length, 2);
  // Mientras se decide, la partida espera.
  assert.throws(
    () => act(s, { type: "road", edge: place(s, "road") }, "b"),
    /responder a la petición/,
  );
  assert.throws(
    () => act(s, { type: "undo-vote", ok: true }, "a"),
    /respondido/,
  );
  s = act(s, { type: "undo-vote", ok: true }, "b");
  assert.deepEqual(s.buildings, later.buildings);
  assert.throws(
    () => act(s, { type: "undo-vote", ok: true }, "b"),
    /respondido/,
  );
  const seq = s.seq;
  s = act(s, { type: "undo-vote", ok: true }, "c");
  assert.ok(s.seq > seq);
  for (const key of ["buildings", "roads", "players", "phase", "turn", "bank"])
    assert.deepEqual(s[key], before[key], key);
  // Y se puede seguir hacia atrás hasta el poblado.
  s = act(s, { type: "undo-ask" }, "a");
  s = act(s, { type: "undo-vote", ok: true }, "b");
  s = act(s, { type: "undo-vote", ok: true }, "c");
  assert.deepEqual(s.buildings, {});
  assert.equal(s.phase, "setup-settlement");
  assert.throws(() => act(s, { type: "undo-ask" }, "a"), /ninguna jugada/);
});
test("volver atrás: un no basta, no se insiste y se puede retirar", () => {
  let s = turnOf(state());
  s = act(s, { type: "undo-ask" }, "a");
  assert.throws(() => act(s, { type: "undo-cancel" }, "b"), /quien la pidió/);
  s = act(s, { type: "undo-cancel" }, "a");
  s = act(s, { type: "undo-ask" }, "a");
  s = act(s, { type: "undo-vote", ok: false }, "b");
  assert.equal(s.undo, null);
  assert.throws(() => act(s, { type: "undo-ask" }, "a"), /dicho que no/);
  s = turnOf(s);
  s = act(s, { type: "undo-ask" }, "a");
  // El anfitrión contesta por quien se ha desconectado.
  s = act(s, { type: "cover", player: "b" }, "a");
  s = act(s, { type: "cover", player: "c" }, "a");
  assert.equal(s.phase, "setup-road");
  assert.equal(s.players[s.turn].id, "a");
});
test("volver atrás: nunca cruza una tirada, un robo ni una carta comprada", () => {
  let s = initialized();
  assert.ok(projectCatan(s, "a").undoable.length);
  s = act(s, { type: "roll" });
  assert.deepEqual(projectCatan(s, "a").undoable, []);
  s = rich();
  s.history = [];
  s = act(s, { type: "bank", give: "wood", want: "ore" });
  const hand = { ...s.players[0].resources },
    bank = { ...s.bank };
  s = act(s, { type: "bank", give: "wood", want: "ore" });
  s = act(s, { type: "end" });
  s = act(s, { type: "undo-ask" }, "a");
  s = act(s, { type: "undo-vote", ok: true }, "b");
  s = act(s, { type: "undo-vote", ok: true }, "c");
  assert.equal(s.players[s.turn].id, "a");
  s = act(s, { type: "undo-ask" }, "a");
  s = act(s, { type: "undo-vote", ok: true }, "b");
  s = act(s, { type: "undo-vote", ok: true }, "c");
  assert.deepEqual(s.players[0].resources, hand);
  assert.deepEqual(s.bank, bank);
  s = act(s, { type: "buy-development" });
  assert.deepEqual(projectCatan(s, "a").undoable, []);
  // Un guardado antiguo, sin memoria de jugadas, sigue valiendo.
  delete s.history;
  assert.deepEqual(projectCatan(s, "a").undoable, []);
  s = act(s, { type: "end" });
  assert.equal(projectCatan(s, "a").undoable.length, 1);
  assert.ok(!JSON.stringify(projectCatan(s, "b")).includes('"history"'));
});
function wonGame() {
  const s = rich();
  s.goal = 7;
  s.deck = ["knight"];
  s.players[0].development = Array.from({ length: 7 }, () => ({
    kind: "vp",
    bought: -1,
  }));
  return s;
}
test("una partida acabada sigue con más puntos si acepta toda la mesa", () => {
  let s = act(wonGame(), { type: "buy-development" });
  assert.equal(s.phase, "finished");
  const top = s.players[0].points;
  assert.ok(longerGoals(s).every((n) => n > top && n > 7));
  assert.throws(() => act(s, { type: "extend-ask", goal: 7 }, "b"), /meta/);
  assert.throws(() => act(s, { type: "extend-vote", ok: true }, "b"), /Nadie/);
  s = act(s, { type: "extend-ask", goal: 10 }, "b");
  assert.throws(
    () => act(s, { type: "extend-vote", ok: true }, "b"),
    /respondido/,
  );
  s = act(s, { type: "extend-vote", ok: true }, "a");
  assert.equal(s.phase, "finished");
  s = act(s, { type: "extend-vote", ok: true }, "c");
  assert.equal(s.phase, "main");
  assert.equal(s.goal, 10);
  assert.equal(s.winner, undefined);
  assert.equal(s.extend, undefined);
  assert.equal(s.players[s.turn].id, "a");
  // Vuelven a taparse las manos ajenas y no se puede deshacer lo de antes.
  const seen = projectCatan(s, "b").players.find((p) => p.id === "a");
  assert.equal(seen.development, undefined);
  assert.equal(seen.resources, undefined);
  assert.deepEqual(projectCatan(s, "a").undoable, []);
  s = act(s, { type: "end" });
  assert.equal(s.players[s.turn].id, "b");
  assert.equal(s.phase, "roll");
});
test("si alguien no quiere seguir la partida se queda acabada", () => {
  let s = act(wonGame(), { type: "buy-development" });
  s = act(s, { type: "extend-ask", goal: 10 }, "b");
  s = act(s, { type: "extend-vote", ok: false }, "c");
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, "a");
  assert.throws(() => act(s, { type: "extend-ask", goal: 10 }, "b"), /que no/);
  s = act(s, { type: "extend-ask", goal: 12 }, "a");
  s = act(s, { type: "extend-cancel" }, "a");
  assert.equal(s.extend, null);
  assert.throws(
    () => act(wonGame(), { type: "extend-ask", goal: 10 }, "a"),
    /no ha terminado/,
  );
});
test("al seguir se retoma lo pendiente, y se puede volver a ganar", () => {
  let s = wonGame();
  s.players[0].development.push({ kind: "knight", bought: -1 });
  s.players[0].knights = 2;
  s = act(s, { type: "development", kind: "knight" });
  assert.equal(s.phase, "finished");
  s = act(s, { type: "extend-ask", goal: 12 }, "a");
  s = act(s, { type: "extend-vote", ok: true }, "b");
  s = act(s, { type: "cover", player: "c" }, s.host);
  assert.equal(s.phase, "robber");
  s.players[0].development.push(
    ...Array.from({ length: 5 }, () => ({ kind: "vp", bought: -1 })),
  );
  s = act(s, {
    type: "robber",
    tile: s.board.tiles.find((t) => t.id !== s.robber).id,
  });
  assert.equal(s.phase, "finished");
  assert.equal(s.winner, "a");
});
