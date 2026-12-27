// Reglas aplicadas y decisiones: docs/juegos/uno.md
export const COLORS = ["red", "yellow", "green", "blue"];
export const COLOR_NAMES = {
  red: "rojo",
  yellow: "amarillo",
  green: "verde",
  blue: "azul",
};
export const TARGETS = [0, 100, 200, 300, 500];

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
export function makeDeck() {
  const deck = [],
    add = (color, value) => deck.push({ id: deck.length, color, value });
  for (const color of COLORS) {
    add(color, "0");
    for (const value of "123456789") {
      add(color, value);
      add(color, value);
    }
    for (const value of ["skip", "reverse", "draw2"]) {
      add(color, value);
      add(color, value);
    }
  }
  for (let i = 0; i < 4; i++) {
    add("wild", "wild");
    add("wild", "wild4");
  }
  return deck;
}
export const points = (card) =>
  card.color === "wild" ? 50 : /^\d$/.test(card.value) ? +card.value : 20;
export const top = (s) => s.discard[s.discard.length - 1];
export const fits = (card, color, pile) =>
  card.color === "wild" || card.color === color || card.value === pile.value;

function tell(s, event) {
  s.events.push({ n: ++s.count, ...event });
  s.events = s.events.slice(-16);
}
const step = (s, from, times = 1) => {
  const n = s.players.length;
  return (((from + s.dir * times) % n) + n) % n;
};
function take(s, player, amount) {
  const cards = [];
  while (cards.length < amount) {
    if (!s.deck.length) {
      if (s.discard.length < 2) break;
      const last = s.discard.pop();
      s.deck = shuffle(s.discard);
      s.discard = [last];
      tell(s, { kind: "reshuffle" });
    }
    cards.push(s.deck.pop());
  }
  player.hand.push(...cards);
  return cards;
}
function draw(s, player, amount, why) {
  const cards = take(s, player, amount);
  tell(s, { kind: "draw", by: player.id, amount: cards.length, why, cards });
  return cards;
}
// Pone el turno en `index`, saltando a quien esté fuera de la mesa.
function turnTo(s, index) {
  s.phase = "play";
  s.drawn = null;
  s.turn = index;
  for (let i = 0; i < s.players.length && s.players[s.turn].away; i++) {
    tell(s, { kind: "absent", by: s.players[s.turn].id });
    s.turn = step(s, s.turn);
  }
}
function deal(s) {
  s.round++;
  s.dealer =
    s.dealer === null
      ? Math.floor(Math.random() * s.players.length)
      : (s.dealer + 1) % s.players.length;
  s.deck = shuffle(makeDeck());
  s.dir = 1;
  s.open = s.pending = s.reveal = s.drawn = s.result = null;
  for (const p of s.players) {
    p.hand = s.deck.splice(-7);
    p.said = false;
  }
  // Un +4 no puede abrir la ronda: vuelve al mazo y se baraja.
  while (s.deck[s.deck.length - 1].value === "wild4") shuffle(s.deck);
  s.discard = [s.deck.pop()];
  const first = top(s);
  tell(s, { kind: "deal", by: s.players[s.dealer].id, card: first });
  open(s, first);
}
// Efecto de la carta que abre la ronda.
export function open(s, first) {
  s.color = first.color;
  let turn = step(s, s.dealer);
  if (first.value === "skip") {
    tell(s, { kind: "skip", by: s.players[turn].id });
    turn = step(s, turn);
  } else if (first.value === "reverse") {
    s.dir = -1;
    tell(s, { kind: "reverse" });
    turn = s.dealer;
  } else if (first.value === "draw2") {
    draw(s, s.players[turn], 2, "draw2");
    turn = step(s, turn);
  }
  turnTo(s, turn);
  if (first.color === "wild") {
    s.color = null;
    s.phase = "color";
  }
}
function win(s, winner) {
  const gained = s.players.reduce(
    (sum, p) => sum + p.hand.reduce((a, c) => a + points(c), 0),
    0,
  );
  winner.score += gained;
  s.open = s.pending = s.drawn = null;
  s.result = {
    winner: winner.id,
    gained,
    hands: s.players.map((p) => ({
      id: p.id,
      points: p.hand.reduce((a, c) => a + points(c), 0),
    })),
  };
  s.phase = !s.target || winner.score >= s.target ? "finished" : "round-end";
  tell(s, { kind: "win", by: winner.id, gained });
}
function play(s, me, action) {
  check(["play", "drawn"].includes(s.phase), "Ahora no se puede echar carta.");
  const card = me.hand.find((c) => c.id === action.card);
  check(card, "Esa carta no está en tu mano.");
  check(
    s.phase !== "drawn" || card.id === s.drawn,
    "Solo puedes echar la carta que acabas de robar.",
  );
  check(
    fits(card, s.color, top(s)),
    "No pega: tiene que coincidir el color o el dibujo.",
  );
  if (card.color === "wild")
    check(COLORS.includes(action.color), "Elige un color para el comodín.");
  me.hand = me.hand.filter((c) => c !== card);
  const previous = s.color,
    bluff = me.hand.some((c) => c.color === previous);
  s.discard.push(card);
  s.color = card.color === "wild" ? action.color : card.color;
  s.reveal = null;
  s.open = null;
  tell(s, { kind: "play", by: me.id, card, color: s.color });
  if (me.hand.length === 1) {
    if (me.said) tell(s, { kind: "uno", by: me.id });
    else s.open = me.id;
  }
  const at = s.turn,
    next = step(s, at),
    victim = s.players[next];
  if (card.value === "draw2" || (card.value === "wild4" && !me.hand.length))
    draw(s, victim, card.value === "draw2" ? 2 : 4, card.value);
  if (!me.hand.length) return win(s, me);
  if (card.value === "wild4") {
    s.pending = { by: me.id, bluff, color: previous };
    s.turn = next;
    s.phase = "challenge";
    s.drawn = null;
    if (victim.away) accept(s);
  } else if (card.value === "draw2") turnTo(s, step(s, at, 2));
  else if (card.value === "skip") {
    tell(s, { kind: "skip", by: victim.id });
    turnTo(s, step(s, at, 2));
  } else if (card.value === "reverse") {
    s.dir *= -1;
    tell(s, { kind: "reverse" });
    // Con dos personas el cambio de sentido salta a la otra.
    turnTo(s, s.players.length === 2 ? at : step(s, at));
  } else turnTo(s, next);
}
function drawOne(s, me) {
  check(s.phase === "play", "Ya has robado: échala o pasa.");
  s.open = s.reveal = null;
  const [card] = draw(s, me, 1, "turn");
  if (card && fits(card, s.color, top(s))) {
    s.phase = "drawn";
    s.drawn = card.id;
  } else turnTo(s, step(s, s.turn));
}
function pass(s, me) {
  check(s.phase === "drawn", "Para pasar, primero roba una carta.");
  tell(s, { kind: "pass", by: me.id });
  turnTo(s, step(s, s.turn));
}
function accept(s) {
  draw(s, s.players[s.turn], 4, "wild4");
  s.pending = s.open = null;
  turnTo(s, step(s, s.turn));
}
function challenge(s, me) {
  const { by, bluff, color } = s.pending,
    rival = s.players.find((p) => p.id === by);
  s.pending = s.open = null;
  s.reveal = { to: me.id, of: by, color, cards: clone(rival.hand) };
  tell(s, { kind: "challenge", by: me.id, target: by, guilty: bluff, color });
  if (bluff) {
    draw(s, rival, 4, "guilty");
    turnTo(s, s.turn);
  } else {
    draw(s, me, 6, "failed");
    turnTo(s, step(s, s.turn));
  }
}
function pickColor(s, color, by) {
  check(COLORS.includes(color), "Elige uno de los cuatro colores.");
  s.color = color;
  s.phase = "play";
  tell(s, { kind: "color", by, color });
}
// Resuelve lo mínimo por quien bloquea la mesa.
function skipTurn(s) {
  const p = s.players[s.turn];
  if (s.phase === "color")
    pickColor(s, COLORS[Math.floor(Math.random() * 4)], p.id);
  if (s.phase === "challenge") accept(s);
  else {
    s.open = null;
    tell(s, { kind: "absent", by: p.id });
    turnTo(s, step(s, s.turn));
  }
}

export function createUno(players) {
  check(
    players.length >= 2 && players.length <= 8,
    "Uno es para entre 2 y 8 personas.",
  );
  return {
    phase: "setup",
    host: players[0].id,
    target: 200,
    round: 0,
    dealer: null,
    dir: 1,
    turn: 0,
    color: null,
    deck: [],
    discard: [],
    drawn: null,
    pending: null,
    open: null,
    reveal: null,
    result: null,
    count: 0,
    events: [],
    players: players.map(({ id, name }) => ({
      id,
      name,
      score: 0,
      hand: [],
      said: false,
      away: false,
    })),
  };
}
const turnActions = ["play", "draw", "pass", "color", "accept", "challenge"];
export function reduceUno(state, action, playerId) {
  const s = clone(state),
    me = s.players.find((p) => p.id === playerId),
    type = action?.type;
  check(me, "No estás en esta partida.");
  check(s.phase !== "finished", "La partida ya ha terminado.");
  const live = ["play", "drawn", "color", "challenge"].includes(s.phase);
  if (turnActions.includes(type)) {
    check(live, "La ronda no está en marcha.");
    check(
      s.players[s.turn].id === playerId,
      `Espera: le toca a ${s.players[s.turn].name}.`,
    );
    if (s.phase === "color")
      check(type === "color", "Primero elige el color con el que se empieza.");
    if (s.phase === "challenge")
      check(
        ["accept", "challenge"].includes(type),
        "Te han echado un +4: róbalas o desafía.",
      );
  }
  switch (type) {
    case "options":
    case "begin":
      check(s.phase === "setup", "La partida ya está en marcha.");
      check(playerId === s.host, "Los ajustes los elige el anfitrión.");
      if (action.target !== undefined) {
        check(TARGETS.includes(action.target), "Esa meta no existe.");
        s.target = action.target;
      }
      if (type === "begin") deal(s);
      break;
    case "play":
      play(s, me, action);
      break;
    case "draw":
      drawOne(s, me);
      break;
    case "pass":
      pass(s, me);
      break;
    case "color":
      check(s.phase === "color", "Ahora no toca elegir color.");
      pickColor(s, action.color, playerId);
      break;
    case "accept":
    case "challenge":
      check(s.phase === "challenge", "No hay ningún +4 pendiente.");
      type === "accept" ? accept(s) : challenge(s, me);
      break;
    case "uno": {
      check(live, "La ronda no está en marcha.");
      check(!me.said, "Ya lo has cantado.");
      const before = me.hand.length === 2 && s.players[s.turn] === me;
      check(
        before || (me.hand.length === 1 && s.open === playerId),
        "«¡Uno!» se canta al quedarte con una carta.",
      );
      me.said = true;
      if (!before) {
        s.open = null;
        tell(s, { kind: "uno", by: playerId });
      }
      break;
    }
    case "catch": {
      check(live, "La ronda no está en marcha.");
      const target = s.players.find((p) => p.id === action.player);
      check(target && target !== me, "Elige a quién pillar.");
      check(s.open === target.id, "Tarde: ya no se le puede pillar.");
      s.open = null;
      tell(s, { kind: "caught", by: playerId, target: target.id });
      draw(s, target, 2, "caught");
      break;
    }
    case "next":
      check(s.phase === "round-end", "La ronda no ha terminado.");
      deal(s);
      break;
    case "back":
      check(me.away, "Ya estás en la mesa.");
      me.away = false;
      tell(s, { kind: "back", by: playerId });
      break;
    case "host-skip":
    case "host-away": {
      check(playerId === s.host, "Solo puede hacerlo el anfitrión.");
      check(live, "La ronda no está en marcha.");
      const target = s.players.find((p) => p.id === action.player);
      check(target && target !== me, "Elige a otra persona.");
      const blocking = s.players[s.turn] === target;
      if (type === "host-skip")
        check(blocking, "No es su turno: no hay nada que saltar.");
      else {
        check(!target.away, "Ya está fuera.");
        target.away = true;
      }
      if (blocking) skipTurn(s);
      break;
    }
    default:
      throw new Error("Esa jugada no existe.");
  }
  for (const p of s.players)
    if (
      p.hand.length !== 1 &&
      !(p.hand.length === 2 && s.players[s.turn] === p)
    )
      p.said = false;
  return s;
}
export function projectUno(s, playerId) {
  const over = ["round-end", "finished"].includes(s.phase),
    mine = s.players[s.turn].id === playerId,
    me = s.players.find((p) => p.id === playerId);
  return clone({
    phase: s.phase,
    host: s.host,
    target: s.target,
    round: s.round,
    dir: s.dir,
    turn: s.turn,
    dealer: s.dealer,
    color: s.color,
    deck: s.deck.length,
    // Las últimas cartas del descarte están a la vista en la mesa.
    discard: s.discard.slice(-4),
    drawn: mine ? s.drawn : null,
    pending: s.pending && { by: s.pending.by, color: s.pending.color },
    open: s.open,
    reveal: s.reveal?.to === playerId ? s.reveal : null,
    result: s.result,
    legal:
      me && mine && ["play", "drawn"].includes(s.phase)
        ? me.hand
            .filter(
              (c) =>
                (s.phase === "play" || c.id === s.drawn) &&
                fits(c, s.color, top(s)),
            )
            .map((c) => c.id)
        : [],
    events: s.events.map(({ cards, ...e }) =>
      cards && e.by === playerId ? { ...e, cards } : e,
    ),
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      away: p.away,
      // Haberlo cantado antes de echar la penúltima es cosa suya hasta que la eche.
      said: p.said && (p.hand.length === 1 || p.id === playerId),
      cards: p.hand.length,
      hand: over || p.id === playerId ? p.hand : null,
    })),
  });
}
export default {
  min: 2,
  max: 8,
  create: createUno,
  reduce: reduceUno,
  project: projectUno,
};
