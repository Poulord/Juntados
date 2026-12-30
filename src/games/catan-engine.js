// Base-game rules: https://www.catan.com/sites/default/files/2021-06/catan_base_rules_2020_200707.pdf
export const RESOURCES = ["wood", "brick", "sheep", "wheat", "ore"];
export const RESOURCE_NAMES = {
  wood: "Madera",
  brick: "Arcilla",
  sheep: "Lana",
  wheat: "Trigo",
  ore: "Mineral",
  desert: "Desierto",
};
export const COSTS = {
  road: { wood: 1, brick: 1 },
  settlement: { wood: 1, brick: 1, sheep: 1, wheat: 1 },
  city: { ore: 3, wheat: 2 },
  development: { ore: 1, sheep: 1, wheat: 1 },
};
const empty = () => Object.fromEntries(RESOURCES.map((r) => [r, 0]));
const sum = (obj) => Object.values(obj).reduce((a, b) => a + b, 0);
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const assert = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
export function makeBoard() {
  const tiles = [],
    vertices = [],
    edges = [],
    vm = new Map(),
    em = new Map();
  for (let q = -2; q <= 2; q++)
    for (let r = -2; r <= 2; r++)
      if (Math.abs(q + r) <= 2) {
        const x = Math.sqrt(3) * (q + r / 2) * 50,
          y = r * 75,
          t = { id: tiles.length, q, r, x, y, vertices: [], edges: [] };
        for (let i = 0; i < 6; i++) {
          const a = ((60 * i - 30) * Math.PI) / 180,
            vx = x + 50 * Math.cos(a),
            vy = y + 50 * Math.sin(a),
            key = `${Math.round(vx * 100)},${Math.round(vy * 100)}`;
          let id = vm.get(key);
          if (id === undefined) {
            id = vertices.length;
            vm.set(key, id);
            vertices.push({ id, x: vx, y: vy, tiles: [], edges: [] });
          }
          t.vertices.push(id);
          vertices[id].tiles.push(t.id);
        }
        for (let i = 0; i < 6; i++) {
          const ends = [t.vertices[i], t.vertices[(i + 1) % 6]].sort(
              (a, b) => a - b,
            ),
            key = ends.join("-");
          let id = em.get(key);
          if (id === undefined) {
            id = edges.length;
            em.set(key, id);
            edges.push({ id, vertices: ends, tiles: [] });
            ends.forEach((v) => vertices[v].edges.push(id));
          }
          t.edges.push(id);
          edges[id].tiles.push(t.id);
        }
        tiles.push(t);
      }
  const types = shuffle([
    "desert",
    ...Array(4).fill("wood"),
    ...Array(4).fill("sheep"),
    ...Array(4).fill("wheat"),
    ...Array(3).fill("brick"),
    ...Array(3).fill("ore"),
  ]);
  tiles.forEach((t, i) => (t.resource = types[i]));
  let nums,
    valid = false;
  for (let tries = 0; tries < 10000 && !valid; tries++) {
    nums = shuffle([2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12]);
    let n = 0;
    tiles.forEach((t) => (t.number = t.resource === "desert" ? 0 : nums[n++]));
    valid = tiles.every(
      (t) =>
        ![6, 8].includes(t.number) ||
        t.edges.every((e) =>
          edges[e].tiles.every(
            (id) => id === t.id || ![6, 8].includes(tiles[id].number),
          ),
        ),
    );
  }
  const coast = edges
    .filter((e) => e.tiles.length === 1)
    .sort((a, b) => {
      const mid = (e) => ({
        x: (vertices[e.vertices[0]].x + vertices[e.vertices[1]].x) / 2,
        y: (vertices[e.vertices[0]].y + vertices[e.vertices[1]].y) / 2,
      });
      const p = mid(a),
        q = mid(b);
      return Math.atan2(p.y, p.x) - Math.atan2(q.y, q.x);
    });
  const kinds = shuffle(["any", "any", "any", "any", ...RESOURCES]),
    ports = kinds.map((kind, i) => ({
      kind,
      vertices: coast[Math.floor((i * coast.length) / 9)].vertices,
    }));
  return { tiles, vertices, edges, ports };
}
export function createCatan(players, options = {}) {
  assert(
    players.length >= 3 && players.length <= 4,
    "CATAN necesita entre 3 y 4 jugadores.",
  );
  const host = players[0].id,
    openingLog = [];
  let starter = players.findIndex((p) => p.id === options.firstPlayer);
  if (starter < 0) {
    let candidates = players.map((_, i) => i);
    while (candidates.length > 1) {
      const rolls = candidates.map((i) => ({
        i,
        dice: [
          1 + Math.floor(Math.random() * 6),
          1 + Math.floor(Math.random() * 6),
        ],
      }));
      for (const roll of rolls)
        openingLog.push(
          `${players[roll.i].name} tira para empezar: ${roll.dice[0]} + ${roll.dice[1]}.`,
        );
      const high = Math.max(...rolls.map((r) => sum(r.dice)));
      candidates = rolls.filter((r) => sum(r.dice) === high).map((r) => r.i);
      if (candidates.length > 1)
        openingLog.push(
          "Empate en la tirada más alta: vuelven a tirar las personas empatadas.",
        );
    }
    starter = candidates[0];
  }
  players = [...players.slice(starter), ...players.slice(0, starter)];
  openingLog.push(
    `${players[0].name} empieza. Colocad los poblados en orden de ida y vuelta.`,
  );
  const board = makeBoard();
  return {
    host,
    goal: options.goal || 10,
    seq: 0,
    last: null,
    board,
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      resources: empty(),
      development: [],
      played: [],
      knights: 0,
      roadLength: 0,
      points: 0,
    })),
    roads: {},
    buildings: {},
    bank: Object.fromEntries(RESOURCES.map((r) => [r, 19])),
    deck: shuffle([
      ...Array(14).fill("knight"),
      ...Array(5).fill("vp"),
      "roads",
      "roads",
      "plenty",
      "plenty",
      "monopoly",
      "monopoly",
    ]),
    phase: "setup-settlement",
    turn: 0,
    setupStep: 0,
    setupVertex: null,
    round: 0,
    robber: board.tiles.find((t) => t.resource === "desert").id,
    dice: null,
    discard: {},
    victims: [],
    longest: null,
    army: null,
    offer: null,
    playedDevelopment: false,
    freeRoads: 0,
    log: openingLog,
  };
}
function current(s) {
  return s.players[s.turn];
}
function adjacent(s, v) {
  return s.board.vertices[v].edges.map((e) =>
    s.board.edges[e].vertices.find((i) => i !== v),
  );
}
function availableSettlement(s, v) {
  return (
    !!s.board.vertices[v] &&
    !s.buildings[v] &&
    adjacent(s, v).every((i) => !s.buildings[i])
  );
}
function roadConnected(s, e, id) {
  return e.vertices.some(
    (v) =>
      s.buildings[v]?.owner === id ||
      (!s.buildings[v] &&
        s.board.vertices[v].edges.some((i) => s.roads[i] === id)),
  );
}
function countBuildings(s, id, type) {
  return Object.values(s.buildings).filter(
    (b) => b.owner === id && b.type === type,
  ).length;
}
function pay(s, p, cost) {
  for (const [r, n] of Object.entries(cost))
    assert(p.resources[r] >= n, "No tienes recursos suficientes.");
  for (const [r, n] of Object.entries(cost)) {
    p.resources[r] -= n;
    s.bank[r] += n;
  }
}
function resourceBundle(bundle) {
  assert(
    bundle && typeof bundle === "object" && !Array.isArray(bundle),
    "Recursos inválidos.",
  );
  for (const [r, n] of Object.entries(bundle))
    assert(
      RESOURCES.includes(r) && Number.isSafeInteger(n) && n >= 0 && n <= 95,
      "Cantidad de recursos inválida.",
    );
  return { ...empty(), ...bundle };
}
function transfer(from, to, bundle) {
  for (const [r, n] of Object.entries(bundle))
    assert(from[r] >= n, "No hay suficientes recursos para este intercambio.");
  for (const [r, n] of Object.entries(bundle)) {
    from[r] -= n;
    to[r] += n;
  }
}
function take(s, p, r, n) {
  assert(
    RESOURCES.includes(r) && s.bank[r] >= n,
    "El banco no tiene esos recursos.",
  );
  s.bank[r] -= n;
  p.resources[r] += n;
}
export function longestRoad(s, id) {
  const walk = (v, used) => {
    if (used.size && s.buildings[v] && s.buildings[v].owner !== id)
      return used.size;
    let best = used.size;
    for (const e of s.board.vertices[v].edges)
      if (s.roads[e] === id && !used.has(e)) {
        const next = new Set(used);
        next.add(e);
        best = Math.max(
          best,
          walk(
            s.board.edges[e].vertices.find((i) => i !== v),
            next,
          ),
        );
      }
    return best;
  };
  return Math.max(0, ...s.board.vertices.map((v) => walk(v.id, new Set())));
}
function updateAwards(s) {
  for (const p of s.players) p.roadLength = longestRoad(s, p.id);
  for (const [field, metric, min] of [
    ["longest", "roadLength", 5],
    ["army", "knights", 3],
  ]) {
    const best = Math.max(...s.players.map((p) => p[metric]));
    const tied = s.players.filter((p) => p[metric] === best);
    if (best < min) s[field] = null;
    else if (!tied.some((p) => p.id === s[field]))
      s[field] = tied.length === 1 ? tied[0].id : null;
  }
  for (const p of s.players) {
    p.points =
      Object.values(s.buildings)
        .filter((b) => b.owner === p.id)
        .reduce((n, b) => n + (b.type === "city" ? 2 : 1), 0) +
      (s.longest === p.id ? 2 : 0) +
      (s.army === p.id ? 2 : 0) +
      p.development.filter((c) => c.kind === "vp").length;
  }
  if (!s.phase.startsWith("setup") && current(s).points >= (s.goal || 10)) {
    s.winner = current(s).id;
    // Por si la mesa decide seguir: se retoma justo donde se quedó.
    s.resume = s.phase;
    s.phase = "finished";
    s.log.push(
      `${current(s).name} alcanza ${s.goal || 10} puntos y gana la partida.`,
    );
  }
}
function resumeRobber(s) {
  s.phase = s.returnPhase || "main";
  delete s.returnPhase;
  s.victims = [];
}
function finishRoads(s) {
  s.freeRoads = 0;
  s.phase = s.returnPhase || "main";
  delete s.returnPhase;
}
// Resumen público de lo que acaba de pasar, para anunciarlo en la mesa.
// `secret` solo llega a quienes intervienen (ver projectCatan).
function describe(before, s, a, playerId) {
  const gains = {};
  for (const p of s.players) {
    const old = before.players.find((q) => q.id === p.id).resources,
      won = Object.fromEntries(
        RESOURCES.filter((r) => p.resources[r] > old[r]).map((r) => [
          r,
          p.resources[r] - old[r],
        ]),
      );
    if (Object.keys(won).length) gains[p.id] = won;
  }
  const event = { type: a.type, player: playerId };
  if (a.type === "roll") return { ...event, dice: s.dice, gains };
  if (a.type === "settlement") return { ...event, gains };
  if (a.type === "bank")
    return {
      ...event,
      want: a.want,
      give: a.give,
      n: tradeRatio(before, playerId, a.give),
    };
  if (["offer", "accept-trade", "reject-trade"].includes(a.type))
    return {
      ...event,
      offer: before.offer && a.type !== "offer" ? before.offer : s.offer,
    };
  if (a.type === "discard") return { ...event, n: sum(a.resources) };
  if (a.type === "steal")
    return {
      ...event,
      victim: a.player,
      secret: Object.keys(gains[playerId])[0],
    };
  if (a.type === "buy-development") {
    const hand = s.players.find((p) => p.id === playerId).development;
    return { ...event, secret: hand[hand.length - 1].kind };
  }
  if (a.type === "development") {
    const extra =
      a.kind === "monopoly"
        ? { resource: a.resource, gains }
        : a.kind === "plenty"
          ? { gains }
          : {};
    return { ...event, kind: a.kind, ...extra };
  }
  return event;
}
export function tradeRatio(s, id, resource) {
  return s.board.ports.reduce(
    (best, port) =>
      port.vertices.some((v) => s.buildings[v]?.owner === id)
        ? Math.min(
            best,
            port.kind === resource ? 2 : port.kind === "any" ? 3 : 4,
          )
        : best,
    4,
  );
}
/* ---------- Volver atrás ---------- */
// Se guarda la mesa antes de cada jugada, salvo el tablero, que nunca cambia.
const MEMORY = 12;
// Enseñan algo al azar o secreto: no se vuelve más atrás de ellas.
const SEALED = ["roll", "steal", "buy-development"];
// No mueven nada en la mesa: no cuentan como jugada.
const TALK = ["offer", "reject-trade"];
function snapshot(s) {
  const { board, history, undo, undoDenied, ...rest } = s;
  return structuredClone(rest);
}
// Jugadas que se desharían para volver a antes de la última de esta persona.
function undoSteps(s, id) {
  const history = s.history || [],
    from = history.findLastIndex((h) => h.who.includes(id));
  return from < 0 ? [] : history.slice(from);
}
function undoAction(original, a, id) {
  const s = structuredClone(original);
  assert(
    s.players.some((p) => p.id === id),
    "No perteneces a esta partida.",
  );
  assert(s.phase !== "finished", "La partida ha terminado.");
  s.seq = (original.seq || 0) + 1;
  if (a.type === "undo-ask") {
    assert(!s.undo, "Ya hay una petición para volver atrás.");
    const steps = undoSteps(s, id);
    assert(steps.length, "No tienes ninguna jugada que se pueda deshacer.");
    assert(
      !(s.undoDenied || []).includes(id),
      "Ya os han dicho que no. Espera a la siguiente jugada.",
    );
    s.undo = { by: id, yes: [], count: steps.length };
    s.last = { type: a.type, player: id };
    return s;
  }
  assert(s.undo, "Nadie ha pedido volver atrás.");
  if (a.type === "undo-cancel") {
    assert(s.undo.by === id, "Solo puede retirarla quien la pidió.");
    s.undo = null;
    s.last = { type: a.type, player: id };
    return s;
  }
  assert(
    s.undo.by !== id && !s.undo.yes.includes(id),
    "Ya has respondido a esta petición.",
  );
  if (a.ok !== true) {
    s.undoDenied = [...(s.undoDenied || []), s.undo.by];
    s.last = { type: "undo-no", player: id, by: s.undo.by };
    s.undo = null;
    return s;
  }
  s.undo.yes.push(id);
  s.last = { type: "undo-yes", player: id };
  if (s.undo.yes.length < s.players.length - 1) return s;
  const at = s.history.length - s.undo.count,
    back = s.history[at].state,
    asker = s.players.find((p) => p.id === s.undo.by);
  return {
    ...back,
    board: s.board,
    host: s.host,
    seq: s.seq,
    history: s.history.slice(0, at),
    undo: null,
    undoDenied: [],
    last: { type: "undo", player: asker.id },
    log: [
      ...back.log,
      `Todos de acuerdo: se vuelve a antes de la jugada de ${asker.name}.`,
    ].slice(-40),
  };
}
// Metas para alargar una partida acabada: por encima de lo que ya tiene cualquiera.
export function longerGoals(s) {
  const top = Math.max(s.goal || 10, ...s.players.map((p) => p.points));
  return [7, 9, 10, 12, 15].filter((n) => n > top);
}
// Alargar la partida: alguien propone otra meta y tienen que aceptar los demás.
function extendAction(original, a, id) {
  const s = structuredClone(original),
    p = s.players.find((p) => p.id === id);
  assert(p, "No perteneces a esta partida.");
  assert(s.phase === "finished", "La partida todavía no ha terminado.");
  s.seq = (original.seq || 0) + 1;
  s.last = { type: a.type, player: id };
  if (a.type === "extend-ask") {
    assert(!s.extend, "Ya hay una propuesta para seguir.");
    assert(longerGoals(s).includes(a.goal), "Esa meta no vale.");
    assert(
      !(s.extendDenied || []).includes(id),
      "Ya os han dicho que no. Que lo proponga otra persona.",
    );
    s.extend = { by: id, goal: a.goal, yes: [] };
    return s;
  }
  assert(s.extend, "Nadie ha propuesto seguir.");
  if (a.type === "extend-cancel") {
    assert(s.extend.by === id, "Solo puede retirarla quien la propuso.");
    s.extend = null;
    return s;
  }
  assert(
    s.extend.by !== id && !s.extend.yes.includes(id),
    "Ya has respondido a esta propuesta.",
  );
  if (a.ok !== true) {
    s.extendDenied = [...(s.extendDenied || []), s.extend.by];
    s.extend = null;
    s.last.type = "extend-no";
    return s;
  }
  s.extend.yes.push(id);
  s.last.type = "extend-yes";
  if (s.extend.yes.length < s.players.length - 1) return s;
  s.goal = s.extend.goal;
  s.phase = s.resume || "main";
  s.history = [];
  s.undoDenied = [];
  s.last = { type: "extend", player: current(s).id };
  s.log = [
    ...s.log,
    `Todos de acuerdo: la partida sigue hasta ${s.goal} puntos.`,
  ].slice(-40);
  delete s.winner;
  delete s.resume;
  delete s.extend;
  delete s.extendDenied;
  return s;
}
// Si alguien se desconecta, el anfitrión puede resolver lo imprescindible de su turno.
function autoAction(s, id) {
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  if (s.discard[id]) {
    const p = s.players.find((p) => p.id === id),
      cards = shuffle(RESOURCES.flatMap((r) => Array(p.resources[r]).fill(r))),
      resources = empty();
    cards.slice(0, s.discard[id]).forEach((r) => resources[r]++);
    return { type: "discard", resources };
  }
  if (current(s).id !== id) return null;
  if (s.phase === "setup-settlement") {
    const value = (v) =>
      v.tiles.reduce((n, t) => {
        const number = s.board.tiles[t].number;
        return n + (number ? 6 - Math.abs(7 - number) : 0);
      }, 0);
    const best = s.board.vertices
      .filter((v) => availableSettlement(s, v.id))
      .sort((a, b) => value(b) - value(a));
    return { type: "settlement", vertex: pick(best.slice(0, 5)).id };
  }
  if (s.phase === "setup-road" || s.phase === "free-roads") {
    const free = s.board.edges.filter(
      (e) =>
        !s.roads[e.id] &&
        (s.phase === "setup-road"
          ? e.vertices.includes(s.setupVertex)
          : roadConnected(s, e, id)),
    );
    return { type: "road", edge: pick(free).id };
  }
  if (s.phase === "roll") return { type: "roll" };
  if (s.phase === "robber") {
    const others = s.board.tiles.filter((t) => t.id !== s.robber),
      clean = others.filter((t) =>
        t.vertices.every((v) => s.buildings[v]?.owner !== id),
      );
    return { type: "robber", tile: pick(clean.length ? clean : others).id };
  }
  if (s.phase === "steal") return { type: "steal", player: pick(s.victims) };
  if (s.phase === "main") return { type: "end" };
  return null;
}
export function reduceCatan(original, action, playerId) {
  if (action?.type === "cover") {
    assert(original.host === playerId, "Solo el anfitrión puede hacer esto.");
    if (original.undo) {
      const s = undoAction(
        original,
        original.undo.by === action.player
          ? { type: "undo-cancel" }
          : { type: "undo-vote", ok: true },
        action.player,
      );
      if (s.last.type === "undo-yes")
        s.last = { type: "cover", player: action.player };
      return s;
    }
    if (original.extend)
      return extendAction(
        original,
        original.extend.by === action.player
          ? { type: "extend-cancel" }
          : { type: "extend-vote", ok: true },
        action.player,
      );
    let s = original;
    const start = s.turn,
      setup = s.phase.startsWith("setup");
    for (let i = 0; i < 12; i++) {
      const next = autoAction(s, action.player);
      if (!next) break;
      s = reduceCatan(s, next, action.player);
      if (s.phase === "finished" || (s.turn !== start && !setup)) break;
      if (setup && s.phase !== "setup-road") break;
    }
    assert(s !== original, "Ahora mismo la partida no espera a esa persona.");
    s.last = { type: "cover", player: action.player };
    return s;
  }
  if (["undo-ask", "undo-vote", "undo-cancel"].includes(action?.type))
    return undoAction(original, action, playerId);
  if (["extend-ask", "extend-vote", "extend-cancel"].includes(action?.type))
    return extendAction(original, action, playerId);
  assert(
    !original.undo,
    "Primero hay que responder a la petición de volver atrás.",
  );
  const s = structuredClone(original),
    p = s.players.find((p) => p.id === playerId);
  assert(p, "No perteneces a esta partida.");
  assert(s.phase !== "finished", "La partida ha terminado.");
  assert(action && typeof action.type === "string", "Acción inválida.");
  const a = action,
    turn = current(s).id === playerId;
  if (a.type === "discard") {
    assert(
      s.phase === "discard" && s.discard[playerId] > 0,
      "No debes descartar ahora.",
    );
    const bundle = resourceBundle(a.resources);
    assert(
      sum(bundle) === s.discard[playerId],
      "Debes descartar exactamente la mitad de tus recursos.",
    );
    transfer(p.resources, s.bank, bundle);
    delete s.discard[playerId];
    if (!Object.keys(s.discard).length) s.phase = "robber";
  } else if (a.type === "accept-trade") {
    assert(
      s.phase === "main" && s.offer && s.offer.to === playerId,
      "No tienes una oferta pendiente.",
    );
    const from = s.players.find((p) => p.id === s.offer.from);
    transfer(from.resources, p.resources, s.offer.give);
    transfer(p.resources, from.resources, s.offer.want);
    s.offer = null;
    s.log.push("Intercambio entre jugadores completado.");
  } else if (a.type === "reject-trade") {
    assert(
      s.offer && (s.offer.to === playerId || s.offer.from === playerId),
      "No puedes retirar esta oferta.",
    );
    s.offer = null;
  } else {
    assert(turn, "Es el turno de otra persona.");
    if (a.type === "settlement") {
      const setup = s.phase === "setup-settlement";
      assert(
        setup || s.phase === "main",
        "Ahora no puedes construir un poblado.",
      );
      const v = Number(a.vertex);
      assert(
        availableSettlement(s, v),
        "Respeta la distancia entre poblados: deja una intersección libre.",
      );
      assert(
        countBuildings(s, playerId, "settlement") < 5,
        "Ya has colocado tus cinco poblados.",
      );
      if (!setup) {
        assert(
          s.board.vertices[v].edges.some((e) => s.roads[e] === playerId),
          "El poblado debe conectar con tu carretera.",
        );
        pay(s, p, COSTS.settlement);
      }
      s.buildings[v] = { owner: playerId, type: "settlement" };
      if (setup) {
        s.setupVertex = v;
        s.phase = "setup-road";
        if (s.setupStep >= s.players.length)
          for (const t of s.board.vertices[v].tiles) {
            const r = s.board.tiles[t].resource;
            if (r !== "desert") take(s, p, r, 1);
          }
      }
      s.log.push(`${p.name} construye un poblado.`);
    } else if (a.type === "road") {
      const setup = s.phase === "setup-road",
        free = s.phase === "free-roads";
      assert(
        setup || free || s.phase === "main",
        "Ahora no puedes construir carreteras.",
      );
      const e = s.board.edges[Number(a.edge)];
      assert(e && !s.roads[e.id], "Esa carretera no está disponible.");
      assert(
        Object.values(s.roads).filter((id) => id === playerId).length < 15,
        "Ya has construido tus quince carreteras.",
      );
      assert(
        setup
          ? e.vertices.includes(s.setupVertex)
          : roadConnected(s, e, playerId),
        "La carretera debe conectar con tu red sin atravesar edificios rivales.",
      );
      if (!setup && !free) pay(s, p, COSTS.road);
      s.roads[e.id] = playerId;
      s.log.push(`${p.name} construye una carretera.`);
      if (setup) {
        s.setupStep++;
        if (s.setupStep === s.players.length * 2) {
          s.turn = 0;
          s.phase = "roll";
          s.robber = s.board.tiles.find((t) => t.resource === "desert").id;
        } else {
          s.turn =
            s.setupStep < s.players.length
              ? s.setupStep
              : s.players.length * 2 - s.setupStep - 1;
          s.phase = "setup-settlement";
        }
      }
      if (free) {
        s.freeRoads--;
        if (
          !s.freeRoads ||
          Object.values(s.roads).filter((id) => id === playerId).length >= 15 ||
          !s.board.edges.some(
            (e) => !s.roads[e.id] && roadConnected(s, e, playerId),
          )
        )
          finishRoads(s);
      }
    } else if (a.type === "city") {
      assert(s.phase === "main", "Ahora no puedes construir una ciudad.");
      const b = s.buildings[a.vertex];
      assert(
        b?.owner === playerId && b.type === "settlement",
        "Solo puedes mejorar un poblado tuyo.",
      );
      assert(
        countBuildings(s, playerId, "city") < 4,
        "Ya tienes cuatro ciudades.",
      );
      pay(s, p, COSTS.city);
      b.type = "city";
      s.log.push(`${p.name} mejora un poblado a ciudad.`);
    } else if (a.type === "roll") {
      assert(s.phase === "roll", "Ya has tirado los dados.");
      s.dice = [
        1 + Math.floor(Math.random() * 6),
        1 + Math.floor(Math.random() * 6),
      ];
      const total = sum(s.dice);
      s.log.push(`${p.name} obtiene ${total}.`);
      s.phase = "main";
      if (total === 7) {
        s.discard = {};
        for (const other of s.players) {
          const n = sum(other.resources);
          if (n > 7) s.discard[other.id] = Math.floor(n / 2);
        }
        s.phase = Object.keys(s.discard).length ? "discard" : "robber";
      } else {
        const demand = Object.fromEntries(RESOURCES.map((r) => [r, {}]));
        for (const t of s.board.tiles)
          if (t.number === total && t.id !== s.robber)
            for (const v of t.vertices) {
              const b = s.buildings[v];
              if (b)
                demand[t.resource][b.owner] =
                  (demand[t.resource][b.owner] || 0) +
                  (b.type === "city" ? 2 : 1);
            }
        for (const r of RESOURCES) {
          const entries = Object.entries(demand[r]),
            needed = sum(demand[r]);
          if (needed <= s.bank[r])
            for (const [id, n] of entries)
              take(
                s,
                s.players.find((p) => p.id === id),
                r,
                n,
              );
          else if (entries.length === 1 && s.bank[r])
            take(
              s,
              s.players.find((p) => p.id === entries[0][0]),
              r,
              s.bank[r],
            );
        }
      }
    } else if (a.type === "robber") {
      assert(s.phase === "robber", "No toca mover el ladrón.");
      const tile = s.board.tiles[Number(a.tile)];
      assert(tile && tile.id !== s.robber, "Mueve el ladrón a otra casilla.");
      s.robber = tile.id;
      s.victims = [
        ...new Set(
          tile.vertices
            .map((v) => s.buildings[v]?.owner)
            .filter(
              (id) =>
                id &&
                id !== playerId &&
                sum(s.players.find((p) => p.id === id).resources) > 0,
            ),
        ),
      ];
      if (s.victims.length) s.phase = "steal";
      else resumeRobber(s);
    } else if (a.type === "steal") {
      assert(
        s.phase === "steal" && s.victims.includes(a.player),
        "Elige una víctima junto al ladrón.",
      );
      const victim = s.players.find((p) => p.id === a.player),
        cards = RESOURCES.flatMap((r) => Array(victim.resources[r]).fill(r)),
        r = cards[Math.floor(Math.random() * cards.length)];
      victim.resources[r]--;
      p.resources[r]++;
      resumeRobber(s);
      s.log.push(`${p.name} roba una carta de recurso.`);
    } else if (a.type === "bank") {
      assert(s.phase === "main", "Solo puedes comerciar después de tirar.");
      assert(
        RESOURCES.includes(a.give) &&
          RESOURCES.includes(a.want) &&
          a.give !== a.want,
        "Elige recursos distintos.",
      );
      const ratio = tradeRatio(s, playerId, a.give);
      assert(s.bank[a.want] > 0, "Ese recurso está agotado en el banco.");
      pay(s, p, { [a.give]: ratio });
      take(s, p, a.want, 1);
      s.log.push(
        `${p.name} cambia ${ratio} de ${RESOURCE_NAMES[a.give]} por 1 de ${RESOURCE_NAMES[a.want]}.`,
      );
    } else if (a.type === "offer") {
      assert(
        s.phase === "main" &&
          a.to !== playerId &&
          s.players.some((p) => p.id === a.to),
        "Elige otro jugador.",
      );
      const give = resourceBundle(a.give),
        want = resourceBundle(a.want);
      assert(
        sum(give) > 0 && sum(want) > 0,
        "Ambas partes deben entregar recursos.",
      );
      assert(
        RESOURCES.every((r) => !(give[r] && want[r])),
        "No puedes intercambiar un recurso por el mismo recurso.",
      );
      assert(
        RESOURCES.every((r) => p.resources[r] >= give[r]),
        "No tienes los recursos ofrecidos.",
      );
      s.offer = { from: playerId, to: a.to, give, want };
    } else if (a.type === "buy-development") {
      assert(
        s.phase === "main" && s.deck.length,
        "No puedes comprar una carta ahora.",
      );
      pay(s, p, COSTS.development);
      p.development.push({ kind: s.deck.pop(), bought: s.round });
      s.log.push(`${p.name} compra una carta de desarrollo.`);
    } else if (a.type === "development") {
      assert(
        ["roll", "main"].includes(s.phase) && !s.playedDevelopment,
        "Solo puedes jugar una carta de desarrollo por turno.",
      );
      const i = p.development.findIndex(
        (c) => c.kind === a.kind && c.kind !== "vp" && c.bought < s.round,
      );
      assert(i >= 0, "Necesitas una carta comprada en un turno anterior.");
      if (a.kind === "plenty") {
        const bundle = resourceBundle(a.resources);
        assert(
          sum(bundle) === Math.min(2, sum(s.bank)),
          "Elige dos recursos (o los que queden si el banco está agotado).",
        );
        for (const [r, n] of Object.entries(bundle))
          assert(s.bank[r] >= n, "El banco no tiene esos recursos.");
        for (const [r, n] of Object.entries(bundle)) if (n) take(s, p, r, n);
      } else if (a.kind === "monopoly") {
        assert(RESOURCES.includes(a.resource), "Elige un recurso.");
        for (const other of s.players)
          if (other.id !== playerId) {
            p.resources[a.resource] += other.resources[a.resource];
            other.resources[a.resource] = 0;
          }
      } else if (a.kind === "knight") {
        p.knights++;
        s.returnPhase = s.phase;
        s.phase = "robber";
      } else if (a.kind === "roads") {
        assert(
          Object.values(s.roads).filter((id) => id === playerId).length < 15 &&
            s.board.edges.some(
              (e) => !s.roads[e.id] && roadConnected(s, e, playerId),
            ),
          "No puedes colocar ninguna carretera.",
        );
        s.returnPhase = s.phase;
        s.phase = "free-roads";
        s.freeRoads = 2;
      } else throw new Error("Carta de desarrollo desconocida.");
      p.development.splice(i, 1);
      // Quedan a la vista de todos, como en la mesa.
      (p.played ??= []).push({ kind: a.kind, round: s.round });
      s.playedDevelopment = true;
      s.log.push(
        `${p.name} juega ${{ knight: "un Caballero", roads: "Construcción de carreteras", plenty: "Año de abundancia", monopoly: `Monopolio de ${RESOURCE_NAMES[a.resource]}` }[a.kind]}.`,
      );
    } else if (a.type === "end") {
      assert(s.phase === "main", "Debes terminar las acciones pendientes.");
      s.turn = (s.turn + 1) % s.players.length;
      s.round++;
      s.phase = "roll";
      s.offer = null;
      s.playedDevelopment = false;
    } else throw new Error("Acción de CATAN desconocida.");
  }
  const held = { longest: s.longest, army: s.army };
  updateAwards(s);
  for (const [field, label] of [
    ["longest", "la gran ruta comercial"],
    ["army", "el mayor ejército"],
  ])
    if (s[field] && s[field] !== held[field])
      s.log.push(
        `${s.players.find((q) => q.id === s[field]).name} consigue ${label}.`,
      );
  s.seq = (original.seq || 0) + 1;
  s.last = describe(original, s, a, playerId);
  s.log = s.log.slice(-40);
  s.undoDenied = [];
  if (SEALED.includes(a.type)) s.history = [];
  else if (!TALK.includes(a.type))
    s.history = [
      ...(s.history || []),
      {
        type: a.type,
        // Un trato es jugada de los dos.
        who:
          a.type === "accept-trade"
            ? [original.offer.from, playerId]
            : [playerId],
        state: snapshot(original),
      },
    ].slice(-MEMORY);
  return s;
}
export function projectCatan(original, viewerId) {
  const { history, ...visible } = original,
    s = structuredClone(visible),
    list = (steps) =>
      steps.map((h) => ({ type: h.type, player: h.who.at(-1) }));
  // De las jugadas guardadas solo se cuenta cuáles son, nunca su contenido.
  s.undoable = list(undoSteps(original, viewerId));
  if (s.undo) s.undo.steps = list(history.slice(-s.undo.count));
  s.deckCount = s.deck.length;
  delete s.deck;
  if (s.last?.secret && ![s.last.player, s.last.victim].includes(viewerId))
    delete s.last.secret;
  s.players = s.players.map((p) => {
    p.resourceCount = sum(p.resources);
    p.developmentCount = p.development.length;
    if (p.id !== viewerId && s.phase !== "finished") {
      p.points -= p.development.filter((c) => c.kind === "vp").length;
      delete p.resources;
      delete p.development;
    }
    return p;
  });
  return s;
}
