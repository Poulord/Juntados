// Texas Hold'em sin límite con fichas ficticias. Reglas y decisiones: docs/juegos/poker.md
// Una carta es valor + palo: "As", "Td", "7h", "2c" (s picas, h corazones, d diamantes, c tréboles).
const RANKS = "23456789TJQKA";
export const STACKS = [500, 1000, 2000, 5000];
export const PACES = [0, 5, 8, 12];
const LEVELS = [
  [10, 20],
  [15, 30],
  [25, 50],
  [50, 100],
  [75, 150],
  [100, 200],
  [150, 300],
  [200, 400],
  [300, 600],
  [500, 1000],
];
export const STREETS = ["preflop", "flop", "turn", "river"];

const clone = (value) => JSON.parse(JSON.stringify(value));
const check = (ok, message) => {
  if (!ok) throw new Error(message);
};
function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export const makeDeck = () =>
  [..."shdc"].flatMap((suit) => [...RANKS].map((rank) => rank + suit));
const rankOf = (card) => RANKS.indexOf(card[0]) + 2;

// ---- Valor de las manos -------------------------------------------------
function scoreFive(cards) {
  const ranks = cards.map(rankOf).sort((a, b) => b - a),
    count = {};
  for (const r of ranks) count[r] = (count[r] || 0) + 1;
  const groups = Object.entries(count)
      .map(([r, n]) => [n, +r])
      .sort((a, b) => b[0] - a[0] || b[1] - a[1]),
    shape = groups.map((g) => g[0]).join(""),
    order = groups.map((g) => g[1]),
    flush = cards.every((c) => c[1] === cards[0][1]);
  let straight = 0;
  if (shape === "11111") {
    if (ranks[0] - ranks[4] === 4) straight = ranks[0];
    // A-2-3-4-5: el as vale uno.
    else if (ranks.join() === "14,5,4,3,2") straight = 5;
  }
  if (straight && flush) return [8, straight];
  if (shape === "41") return [7, ...order];
  if (shape === "32") return [6, ...order];
  if (flush) return [5, ...ranks];
  if (straight) return [4, straight];
  if (shape === "311") return [3, ...order];
  if (shape === "221") return [2, ...order];
  if (shape === "2111") return [1, ...order];
  return [0, ...ranks];
}
export function compare(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0);
  return 0;
}
// Mejor jugada de cinco cartas entre las que haya (de cinco a siete).
export function best(cards) {
  let winner = null;
  const pick = (from, chosen) => {
    if (chosen.length === 5) {
      const score = scoreFive(chosen);
      if (!winner || compare(score, winner.score) > 0)
        winner = { score, cards: chosen };
      return;
    }
    for (let i = from; i <= cards.length - (5 - chosen.length); i++)
      pick(i + 1, [...chosen, cards[i]]);
  };
  pick(0, []);
  return winner;
}
const ONE = { 11: "jota", 12: "reina", 13: "rey", 14: "as" },
  MANY =
    "doses treses cuatros cincos seises sietes ochos nueves dieces jotas reinas reyes ases".split(
      " ",
    );
const one = (r) => ONE[r] || String(r),
  many = (r) => MANY[r - 2];
export function handName(score) {
  const [kind, a, b] = score;
  return [
    () => "Carta alta: " + one(a),
    () => "Pareja de " + many(a),
    () => `Dobles parejas: ${many(a)} y ${many(b)}`,
    () => "Trío de " + many(a),
    () => "Escalera al " + one(a),
    () => "Color al " + one(a),
    () => `Full de ${many(a)} y ${many(b)}`,
    () => "Póker de " + many(a),
    () => (a === 14 ? "Escalera real" : "Escalera de color al " + one(a)),
  ][kind]();
}

// ---- Botes --------------------------------------------------------------
// Un bote por cada nivel de apuesta de quien sigue en la mano.
export function splitPots(players) {
  const levels = [
      ...new Set(players.filter((p) => !p.folded).map((p) => p.total)),
    ]
      .filter(Boolean)
      .sort((a, b) => a - b),
    pots = [];
  let floor = 0;
  for (const level of levels) {
    const share = (p) => Math.max(0, Math.min(p.total, level) - floor);
    pots.push({
      amount: players.reduce((a, p) => a + share(p), 0),
      ids: players
        .filter((p) => !p.folded && p.total >= level)
        .map((p) => p.id),
    });
    floor = level;
  }
  const extra = players.reduce((a, p) => a + Math.max(0, p.total - floor), 0);
  if (extra && pots.length) pots[pots.length - 1].amount += extra;
  return pots;
}

// ---- Mesa ---------------------------------------------------------------
function tell(s, event) {
  s.events.push({ n: ++s.count, ...event });
  s.events = s.events.slice(-24);
}
const inHand = (p) => p.cards.length > 0 && !p.folded;
const canAct = (p) => inHand(p) && p.stack > 0;
function seatAfter(s, from, ok) {
  const n = s.players.length;
  for (let i = 1; i <= n; i++)
    if (ok(s.players[(from + i) % n])) return (from + i) % n;
  return -1;
}
export function blindsFor(s, hand) {
  const level = s.pace ? Math.floor((hand - 1) / s.pace) : 0;
  if (level < LEVELS.length) return LEVELS[level];
  const factor = 2 ** (level - LEVELS.length + 1);
  return LEVELS[LEVELS.length - 1].map((x) => x * factor);
}
function pay(s, p, amount) {
  const paid = Math.min(amount, p.stack);
  p.stack -= paid;
  p.bet += paid;
  p.total += paid;
  return paid;
}
function deal(s) {
  s.hand++;
  s.street = 0;
  s.board = [];
  s.burn = [];
  s.result = null;
  s.phase = "bet";
  s.deck = shuffle(makeDeck());
  const [small, big] = blindsFor(s, s.hand);
  if (s.hand > 1 && big !== s.big) tell(s, { kind: "level", small, big });
  s.small = small;
  s.big = big;
  for (const p of s.players) {
    Object.assign(p, {
      cards: [],
      bet: 0,
      total: 0,
      folded: false,
      acted: false,
      shown: false,
      last: null,
    });
  }
  const alive = (p) => p.stack > 0,
    count = s.players.filter(alive).length;
  // La ciega grande avanza siempre: nadie la paga dos veces seguidas.
  if (s.bigSeat < 0) {
    const first = Math.floor(Math.random() * s.players.length);
    s.bigSeat = seatAfter(s, first, alive);
  } else s.bigSeat = seatAfter(s, s.bigSeat, alive);
  const before = (seat) => {
    const n = s.players.length;
    for (let i = 1; i <= n; i++)
      if (alive(s.players[(seat - i + n) % n])) return (seat - i + n) % n;
  };
  s.smallSeat = before(s.bigSeat);
  // Cara a cara, el botón paga la pequeña.
  s.button = count === 2 ? s.smallSeat : before(s.smallSeat);
  for (let round = 0; round < 2; round++) {
    let seat = s.button;
    for (let i = 0; i < count; i++) {
      seat = seatAfter(s, seat, alive);
      s.players[seat].dealt = true;
      s.players[seat].cards.push(s.deck.pop());
    }
  }
  tell(s, { kind: "deal", hand: s.hand });
  const sb = s.players[s.smallSeat],
    bb = s.players[s.bigSeat];
  tell(s, { kind: "blind", by: sb.id, amount: pay(s, sb, small) });
  tell(s, { kind: "blind", by: bb.id, amount: pay(s, bb, big), big: true });
  s.current = big;
  s.raise = big;
  s.turn = s.bigSeat;
  advance(s);
}
const matched = (s, p) =>
  p.bet >= s.current ||
  // Si nadie más puede apostar basta con cubrir la apuesta real más alta.
  (s.players.filter(canAct).length === 1 &&
    p.bet >=
      Math.max(
        ...s.players.filter((x) => inHand(x) && x !== p).map((x) => x.bet),
      ));
// Pasa a quien toque; si la calle está cerrada, abre la siguiente.
function advance(s) {
  for (;;) {
    const live = s.players.filter(inHand);
    if (live.length === 1) return finishHand(s, null);
    const able = s.players.filter(canAct);
    const closed =
      able.every((p) => p.acted && matched(s, p)) ||
      (able.length === 1 && matched(s, able[0]));
    if (!closed) {
      s.turn = seatAfter(
        s,
        s.turn,
        (p) => canAct(p) && !(p.acted && matched(s, p)),
      );
      const p = s.players[s.turn];
      if (!p.away) return;
      act(s, p, p.bet >= s.current ? "check" : "fold");
      continue;
    }
    if (s.street === 3) return showdown(s);
    s.street++;
    s.burn.push(s.deck.pop());
    const cards = s.deck.splice(-(s.street === 1 ? 3 : 1)).reverse();
    s.board.push(...cards);
    s.current = 0;
    s.raise = s.big;
    for (const p of s.players) {
      p.bet = 0;
      p.acted = false;
      if (inHand(p) && p.stack) p.last = null;
    }
    s.turn = s.button;
    tell(s, { kind: "street", street: s.street, cards });
  }
}
// Quien ya habló solo puede volver a subir si le ha llegado una subida completa.
const mayRaise = (s, p) =>
  s.players.some((x) => x !== p && canAct(x)) &&
  p.stack > s.current - p.bet &&
  (!p.acted || s.current - p.bet >= s.raise);
export function options(s, p) {
  const owed = Math.max(0, s.current - p.bet),
    top = p.bet + p.stack;
  return {
    call: Math.min(owed, p.stack),
    check: owed === 0,
    raise: mayRaise(s, p),
    min: Math.min(top, s.current + s.raise),
    max: top,
  };
}
function act(s, p, type, to) {
  const can = options(s, p);
  if (type === "fold") {
    p.folded = true;
    p.last = "fold";
    tell(s, { kind: "fold", by: p.id });
  } else if (type === "check") {
    check(can.check, `No puedes pasar: hay que igualar ${can.call}.`);
    p.last = "check";
    tell(s, { kind: "check", by: p.id });
  } else if (type === "call") {
    check(!can.check, "No hay nada que igualar: puedes pasar.");
    const amount = pay(s, p, can.call);
    p.last = p.stack ? "call" : "allin";
    tell(s, { kind: "call", by: p.id, amount, allin: !p.stack });
  } else {
    check(Number.isInteger(to) && to > 0, "Di cuántas fichas quieres apostar.");
    check(to <= can.max, "No tienes tantas fichas.");
    check(
      can.raise,
      p.stack <= s.current - p.bet
        ? "No te llega para subir: iguala o retírate."
        : p.acted
          ? "No puedes volver a subir: la última subida no fue completa."
          : "Nadie más puede apostar: iguala o retírate.",
    );
    check(
      to >= can.min,
      `${s.current ? "La subida mínima es hasta" : "La apuesta mínima es"} ${can.min}.`,
    );
    const size = to - s.current,
      opening = s.current === 0;
    pay(s, p, to - p.bet);
    if (size >= s.raise) s.raise = size;
    s.current = to;
    p.last = p.stack ? (opening ? "bet" : "raise") : "allin";
    tell(s, {
      kind: opening ? "bet" : "raise",
      by: p.id,
      to,
      allin: !p.stack,
    });
  }
  p.acted = true;
}
function finishHand(s, showdownHands) {
  // Vuelve a su dueño la parte de la apuesta que nadie llegó a igualar.
  const totals = s.players.map((p) => p.total).sort((a, b) => b - a),
    over = totals[0] - totals[1],
    owner = over && s.players.find((p) => p.total === totals[0]);
  if (over && !owner.folded) {
    owner.total -= over;
    owner.stack += over;
    tell(s, { kind: "refund", by: owner.id, amount: over });
  }
  const wins = {};
  const seats = s.players.map(
    (_, i) => s.players[(s.button + 1 + i) % s.players.length],
  );
  const shown = [];
  for (const pot of splitPots(s.players)) {
    let ids = pot.ids;
    if (showdownHands && ids.length > 1) {
      let high = null;
      for (const id of ids)
        if (!high || compare(showdownHands[id].score, high) > 0)
          high = showdownHands[id].score;
      ids = ids.filter((id) => compare(showdownHands[id].score, high) === 0);
    }
    // Las fichas que no se pueden repartir van a quien está más cerca del botón.
    const winners = seats.filter((p) => ids.includes(p.id)),
      each = Math.floor(pot.amount / winners.length);
    let rest = pot.amount - each * winners.length;
    const parts = winners.map((p) => {
      const amount = each + (rest-- > 0 ? 1 : 0);
      p.stack += amount;
      wins[p.id] = (wins[p.id] || 0) + amount;
      return { id: p.id, amount };
    });
    shown.push({ amount: pot.amount, winners: parts, ids: pot.ids });
  }
  s.phase = "hand-end";
  s.turn = -1;
  s.result = {
    showdown: !!showdownHands,
    pots: shown,
    wins,
    hands: showdownHands
      ? Object.fromEntries(
          Object.entries(showdownHands).map(([id, h]) => [
            id,
            { name: handName(h.score), cards: h.cards },
          ]),
        )
      : {},
  };
  for (const p of s.players) {
    p.bet = 0;
    p.total = 0;
  }
  tell(s, { kind: "win", wins, showdown: !!showdownHands });
  for (const p of s.players)
    if (p.dealt && !p.stack && p.out === null) {
      p.out = s.hand;
      tell(s, { kind: "bust", by: p.id });
    }
  for (const p of s.players) p.dealt = false;
}
function showdown(s) {
  const hands = {};
  for (const p of s.players)
    if (inHand(p)) {
      hands[p.id] = best([...p.cards, ...s.board]);
      p.shown = true;
    }
  finishHand(s, hands);
}
function finish(s) {
  s.phase = "finished";
  s.ranking = [...s.players]
    .sort(
      (a, b) =>
        b.stack - b.bought - (a.stack - a.bought) ||
        (b.out ?? Infinity) - (a.out ?? Infinity),
    )
    .map((p) => ({ id: p.id, stack: p.stack, net: p.stack - p.bought }));
  tell(s, { kind: "end" });
}

export function createPoker(players) {
  check(
    players.length >= 2 && players.length <= 8,
    "Al póker se juega entre 2 y 8 personas.",
  );
  return {
    phase: "setup",
    host: players[0].id,
    initial: 1000,
    pace: 8,
    rebuy: true,
    hand: 0,
    street: 0,
    button: 0,
    smallSeat: 0,
    bigSeat: -1,
    small: 10,
    big: 20,
    turn: -1,
    current: 0,
    raise: 20,
    ending: false,
    deck: [],
    burn: [],
    board: [],
    result: null,
    ranking: null,
    count: 0,
    events: [],
    players: players.map(({ id, name }) => ({
      id,
      name,
      stack: 0,
      bought: 0,
      bet: 0,
      total: 0,
      cards: [],
      folded: false,
      acted: false,
      shown: false,
      last: null,
      dealt: false,
      out: null,
      away: false,
    })),
  };
}
const moves = ["fold", "check", "call", "raise"];
export function reducePoker(state, action, playerId) {
  const s = clone(state),
    me = s.players.find((p) => p.id === playerId),
    type = action?.type,
    host = () => check(playerId === s.host, "Solo puede hacerlo el anfitrión.");
  check(me, "No estás en esta partida.");
  check(s.phase !== "finished", "La timba ya ha terminado.");
  if (moves.includes(type)) {
    check(s.phase === "bet", "Ahora no se apuesta.");
    check(s.players[s.turn] === me, `Espera: habla ${s.players[s.turn].name}.`);
    act(s, me, type, action.to);
    advance(s);
    return s;
  }
  switch (type) {
    case "options":
    case "begin":
      check(s.phase === "setup", "La timba ya está en marcha.");
      host();
      if (action.initial !== undefined) {
        check(STACKS.includes(action.initial), "Esa cantidad no vale.");
        s.initial = action.initial;
      }
      if (action.pace !== undefined) {
        check(PACES.includes(action.pace), "Ese ritmo no vale.");
        s.pace = action.pace;
      }
      if (action.rebuy !== undefined) {
        check(typeof action.rebuy === "boolean", "Elige sí o no.");
        s.rebuy = action.rebuy;
      }
      if (type === "begin") {
        for (const p of s.players) p.stack = p.bought = s.initial;
        deal(s);
      }
      break;
    case "next": {
      check(s.phase === "hand-end", "La mano no ha terminado.");
      const alive = s.players.filter((p) => p.stack > 0);
      if (s.ending) finish(s);
      else if (alive.length < 2) {
        // Que quien gana no pueda cerrar antes de que los demás recompren.
        if (s.rebuy)
          check(
            playerId === s.host,
            "Falta gente con fichas: que recompren o que el anfitrión cierre la timba.",
          );
        finish(s);
      } else deal(s);
      break;
    }
    case "rebuy":
      check(s.rebuy, "En esta timba no se recompra.");
      check(s.hand > 0 && me.out !== null, "Todavía te quedan fichas.");
      me.stack = s.initial;
      me.bought += s.initial;
      me.out = null;
      // Lo recomprado entra en juego en la mano siguiente.
      tell(s, { kind: "rebuy", by: playerId, amount: s.initial });
      break;
    case "show":
      check(
        s.phase === "hand-end" && !s.result.showdown && s.result.wins[playerId],
        "Solo puede enseñar quien se lleva el bote sin que le igualen.",
      );
      check(!me.shown, "Ya las has enseñado.");
      me.shown = true;
      tell(s, { kind: "show", by: playerId });
      break;
    case "end":
      host();
      check(s.phase !== "setup", "La timba todavía no ha empezado.");
      if (s.phase === "hand-end") finish(s);
      else {
        s.ending = !s.ending;
        tell(s, { kind: "ending", on: s.ending });
      }
      break;
    case "back":
      check(me.away, "Ya estás en la mesa.");
      me.away = false;
      tell(s, { kind: "back", by: playerId });
      break;
    case "host-fold":
    case "host-away": {
      host();
      check(
        ["bet", "hand-end"].includes(s.phase),
        "La mano no está en marcha.",
      );
      const target = s.players.find((p) => p.id === action.player);
      check(target && target !== me, "Elige a otra persona.");
      const blocking = s.phase === "bet" && s.players[s.turn] === target;
      if (type === "host-fold") check(blocking, "No es su turno.");
      else {
        check(!target.away, "Ya está fuera.");
        target.away = true;
      }
      if (blocking) {
        act(s, target, target.bet >= s.current ? "check" : "fold");
        advance(s);
      }
      break;
    }
    default:
      throw new Error("Esa jugada no existe.");
  }
  return s;
}
export function projectPoker(s, playerId) {
  const me = s.players.find((p) => p.id === playerId),
    turn = s.phase === "bet" && s.players[s.turn] === me,
    known = me && me.cards.length ? [...me.cards, ...s.board] : [];
  let hint = null;
  if (known.length >= 5) hint = handName(best(known).score);
  else if (known.length === 2)
    hint =
      known[0][0] === known[1][0]
        ? handName([1, rankOf(known[0])])
        : handName([0, Math.max(rankOf(known[0]), rankOf(known[1]))]);
  return clone({
    phase: s.phase,
    host: s.host,
    initial: s.initial,
    pace: s.pace,
    rebuy: s.rebuy,
    hand: s.hand,
    street: s.street,
    button: s.button,
    smallSeat: s.smallSeat,
    bigSeat: s.bigSeat,
    small: s.small,
    big: s.big,
    nextBlinds: blindsFor(s, s.hand + 1),
    turn: s.turn,
    current: s.current,
    ending: s.ending,
    board: s.board,
    result: s.result,
    ranking: s.ranking,
    // Lo que ya está en el centro, sin las apuestas de la calle en curso.
    pot: s.players.reduce((a, p) => a + p.total - p.bet, 0),
    pots: s.phase === "bet" && s.street ? centerPots(s) : [],
    options: turn ? options(s, me) : null,
    hint,
    events: s.events,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      stack: p.stack,
      bought: p.bought,
      bet: p.bet,
      folded: p.folded,
      playing: p.cards.length > 0,
      last: p.last,
      out: p.out,
      away: p.away,
      shown: p.shown,
      cards: p.id === playerId || p.shown ? p.cards : null,
    })),
  });
}
function centerPots(s) {
  const settled = s.players.map((p) => ({ ...p, total: p.total - p.bet }));
  const pots = [];
  for (const pot of splitPots(
    settled.map((p) => ({ ...p, folded: p.folded || !p.cards.length })),
  )) {
    const last = pots[pots.length - 1];
    // Solo hay bote lateral si cambia quién puede ganarlo.
    if (last && last.count === pot.ids.length) last.amount += pot.amount;
    else pots.push({ amount: pot.amount, count: pot.ids.length });
  }
  return pots.map((p) => p.amount);
}
export default {
  min: 2,
  max: 8,
  create: createPoker,
  reduce: reducePoker,
  project: projectPoker,
};
