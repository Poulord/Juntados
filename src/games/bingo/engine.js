// Bingo español de 90 bolas con fichas ficticias. Reglas y decisiones: docs/juegos/bingo.md
export const PRICE = 5;
export const START = 100;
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
export const column = (n) => Math.min(8, Math.floor(n / 10));
// Cartón de 3×9: 15 números, cinco por fila y uno o dos por columna. 0 es hueco.
export function makeCard() {
  for (;;) {
    const double = shuffle([1, 1, 1, 1, 1, 1, 0, 0, 0]);
    const rows = [0, 1, 2].map(() => Array(9).fill(0)),
      left = [5, 5, 5];
    let ok = true;
    for (let c = 0; c < 9 && ok; c++) {
      const from = c ? c * 10 : 1,
        to = c === 8 ? 90 : c * 10 + 9,
        pool = shuffle(
          Array.from({ length: to - from + 1 }, (_, i) => from + i),
        ).slice(0, 1 + double[c]);
      // Se llenan antes las filas a las que más números les faltan.
      const places = shuffle([0, 1, 2])
        .sort((a, b) => left[b] - left[a])
        .slice(0, pool.length)
        .sort();
      pool.sort((a, b) => a - b);
      places.forEach((r, i) => {
        rows[r][c] = pool[i];
        if (--left[r] < 0) ok = false;
      });
    }
    if (ok) return rows;
  }
}
const numbers = (card) => card.rows.flat().filter(Boolean);
function tell(s, event) {
  s.events.push({ n: ++s.count, ...event });
  s.events = s.events.slice(-16);
}
const full = (row, out) => row.every((n) => !n || out.includes(n));
// Qué se puede cantar con las bolas salidas, sin mirar lo tachado.
export function winning(card, balls, kind) {
  return kind === "line"
    ? card.rows.some((row) => full(row, balls))
    : card.rows.every((row) => full(row, balls));
}
function share(s, ids, amount) {
  const each = Math.floor(amount / ids.length);
  let rest = amount - each * ids.length;
  const parts = ids.map((id) => {
    const won = each + (rest-- > 0 ? 1 : 0);
    s.players.find((p) => p.id === id).chips += won;
    return { id, amount: won };
  });
  s.pot -= amount;
  return parts;
}
// El premio de la línea se paga al salir la bola siguiente, por si hay empate.
function payLine(s) {
  if (!s.line || s.line.paid) return;
  s.line.paid = share(s, s.line.ids, s.prizes.line);
  tell(s, { kind: "paid", what: "line", parts: s.line.paid });
}
function start(s) {
  s.round++;
  s.balls = [];
  s.line = null;
  s.bingo = null;
  s.pot = s.carry;
  s.carry = 0;
  for (const p of s.players) {
    // Sin fichas para pagar, la casa invita a un cartón.
    const count = Math.max(1, Math.min(p.want, Math.floor(p.chips / PRICE)));
    p.paid = Math.min(p.chips, count * PRICE);
    p.chips -= p.paid;
    s.pot += p.paid;
    p.cards = Array.from({ length: count }, () => ({
      rows: makeCard(),
      marks: [],
    }));
    p.warned = -1;
  }
  const line = Math.floor(s.pot * 0.3);
  s.prizes = { line, bingo: s.pot - line };
  s.phase = "play";
  tell(s, { kind: "start", round: s.round });
}
function claim(s, me, kind) {
  check(
    s.phase === "play" || (s.phase === "bingo" && kind === "bingo"),
    "Ahora no se puede cantar.",
  );
  check(s.balls.length, "Todavía no ha salido ninguna bola.");
  const now = s.balls.length,
    open = s[kind];
  check(!open || !open.ids.includes(me.id), "Ya lo has cantado.");
  if (kind === "line")
    check(!open || open.ball === now, "La línea ya se cantó en otra bola.");
  check(
    me.warned !== now,
    "Ya has cantado en falso con esta bola. Espera a la siguiente.",
  );
  const card = me.cards.findIndex((c) => winning(c, s.balls, kind));
  if (card < 0) {
    me.warned = now;
    tell(s, { kind: "false", what: kind, by: me.id });
    return;
  }
  if (open) open.ids.push(me.id);
  else s[kind] = { ball: now, ids: [me.id], paid: null };
  s[kind].cards = [
    ...(s[kind].cards || []),
    { id: me.id, rows: me.cards[card].rows },
  ];
  if (kind === "bingo") s.phase = "bingo";
  tell(s, { kind, by: me.id, tie: !!open });
}

export function createBingo(players) {
  check(
    players.length >= 2 && players.length <= 20,
    "El bingo es para entre 2 y 20 personas.",
  );
  return {
    phase: "setup",
    host: players[0].id,
    round: 0,
    balls: [],
    pot: 0,
    // Bote que pasa a la partida siguiente si nadie canta.
    carry: 0,
    prizes: { line: 0, bingo: 0 },
    line: null,
    bingo: null,
    count: 0,
    events: [],
    ranking: null,
    players: players.map(({ id, name }) => ({
      id,
      name,
      chips: START,
      want: 1,
      ready: false,
      paid: 0,
      cards: [],
      warned: -1,
    })),
  };
}
export function reduceBingo(state, action, playerId) {
  const s = clone(state),
    me = s.players.find((p) => p.id === playerId),
    type = action?.type,
    host = () => check(playerId === s.host, "Eso lo lleva el anfitrión."),
    between = ["setup", "round-end"].includes(s.phase);
  check(me, "No estás en esta partida.");
  check(s.phase !== "finished", "El salón ya ha cerrado.");
  switch (type) {
    case "want":
      check(between, "Los cartones se compran antes de empezar.");
      check(
        [1, 2, 3].includes(action.count),
        "Puedes llevar 1, 2 o 3 cartones.",
      );
      check(
        action.count === 1 || action.count * PRICE <= me.chips,
        "No te llegan las fichas para tantos cartones.",
      );
      me.want = action.count;
      me.ready = true;
      break;
    case "start":
      host();
      check(between, "La partida ya está en marcha.");
      start(s);
      break;
    case "draw": {
      host();
      check(
        s.phase === "play",
        s.phase === "bingo"
          ? "Han cantado bingo: reparte los premios."
          : "Primero hay que repartir los cartones.",
      );
      check(
        action.after === undefined || action.after === s.balls.length,
        "Esa bola ya ha salido.",
      );
      check(s.balls.length < 90, "Ya han salido las 90 bolas.");
      payLine(s);
      const rest = [];
      for (let n = 1; n <= 90; n++) if (!s.balls.includes(n)) rest.push(n);
      const ball = rest[Math.floor(Math.random() * rest.length)];
      s.balls.push(ball);
      tell(s, { kind: "ball", ball });
      break;
    }
    case "mark": {
      check(["play", "bingo"].includes(s.phase), "Ahora no se tacha.");
      const card = Number.isInteger(action.card) && me.cards[action.card],
        n = action.number;
      check(
        card && numbers(card).includes(n),
        "Ese número no está en tu cartón.",
      );
      check(typeof action.on === "boolean", "No se entiende la marca.");
      if (action.on) {
        check(s.balls.includes(n), `El ${n} no ha salido todavía.`);
        if (!card.marks.includes(n)) card.marks.push(n);
      } else card.marks = card.marks.filter((x) => x !== n);
      break;
    }
    case "line":
    case "bingo":
      claim(s, me, type);
      break;
    case "settle":
      host();
      check(
        s.phase === "bingo" || (s.phase === "play" && s.balls.length === 90),
        "Todavía nadie ha cantado bingo.",
      );
      payLine(s);
      if (s.bingo) {
        // Si nadie cantó la línea, su premio se suma al bingo.
        s.bingo.paid = share(s, s.bingo.ids, s.pot);
        tell(s, { kind: "paid", what: "bingo", parts: s.bingo.paid });
      } else {
        s.carry = s.pot;
        s.pot = 0;
      }
      s.phase = "round-end";
      for (const p of s.players) {
        p.ready = false;
        p.want = Math.max(1, Math.min(p.want, Math.floor(p.chips / PRICE)));
      }
      break;
    case "end":
      host();
      check(between && s.round > 0, "Termina antes la partida en curso.");
      s.phase = "finished";
      s.ranking = [...s.players]
        .sort((a, b) => b.chips - a.chips)
        .map((p) => ({ id: p.id, chips: p.chips }));
      break;
    default:
      throw new Error("Eso no se puede hacer.");
  }
  return s;
}
export function projectBingo(s, playerId) {
  return clone({
    ...s,
    players: s.players.map((p) => ({
      id: p.id,
      name: p.name,
      chips: p.chips,
      want: p.want,
      ready: p.ready,
      count: p.cards.length,
      paid: p.paid,
      // Los cartones de los demás no se ven; los premiados salen en line y bingo.
      cards: p.id === playerId ? p.cards : null,
      warned: p.id === playerId ? p.warned : -1,
    })),
  });
}
export default {
  min: 2,
  max: 20,
  create: createBingo,
  reduce: reduceBingo,
  project: projectBingo,
};
