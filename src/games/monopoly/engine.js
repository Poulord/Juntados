// Motor de «El Casero»: compraventa de calles para 2–6. Estado JSON puro.
import {
  SQUARES,
  CARDS,
  DEEDS,
  JAIL,
  FINE,
  SALARY,
  ROUNDS,
  groupOf,
  mortgageOf,
  interestOf,
  houseCost,
  groupBuilt,
  rentOf,
  stock,
  deedsOf,
  raisable,
  worth,
  whyNot,
} from "./board.js";

export const TOKENS = [
  "botijo",
  "sardina",
  "paloma",
  "pimiento",
  "sifon",
  "gato",
  "paraguas",
  "guitarra",
];
const assert = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const die = () => 1 + Math.floor(Math.random() * 6);
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const amountOf = (n) => {
  assert(
    Number.isSafeInteger(n) && n >= 0 && n <= 100000,
    "Esa cantidad no vale.",
  );
  return n;
};
const get = (s, id) => s.players.find((p) => p.id === id);
const alive = (s) => s.players.filter((p) => !p.out);
const eur = (n) => `${n} €`;

export function createMonopoly(players) {
  assert(
    players.length >= 2 && players.length <= 6,
    "Hacen falta entre 2 y 6 personas.",
  );
  return {
    phase: "settings",
    host: players[0].id,
    options: { mode: "full", rounds: 20, parking: false },
    players: players.map((p, i) => ({
      id: p.id,
      name: p.name,
      token: TOKENS[i],
      cash: 1500,
      pos: 0,
      jail: 0, // 0 libre; 1–3, intento de salida que le toca
      cards: [], // mazos de los que guarda la carta de salir de la cárcel
      out: 0, // orden en que cayó
    })),
    turn: 0,
    round: 1,
    dice: null,
    doubles: 0,
    base: "roll", // a qué fase se vuelve cuando no queda nada pendiente
    walk: 0, // pasos pendientes tras una multa obligatoria
    deeds: Object.fromEntries(
      DEEDS.map((p) => [p, { owner: null, level: 0, mortgaged: false }]),
    ),
    decks: {
      suerte: shuffle(CARDS.suerte.map((_, i) => i)),
      junta: shuffle(CARDS.junta.map((_, i) => i)),
    },
    debts: [],
    auction: null,
    queue: [],
    trades: [],
    pot: 0,
    winners: [],
    seq: 0,
    events: [],
    log: [],
  };
}

function emit(s, k, data = {}, text) {
  s.seq++;
  s.events.push({ n: s.seq, k, ...data });
  if (s.events.length > 40) s.events = s.events.slice(-40);
  if (text) {
    s.log.push({ n: s.seq, text });
    if (s.log.length > 80) s.log = s.log.slice(-80);
  }
}
function charge(s, from, to, amount, why, pot = false) {
  if (amount > 0) s.debts.push({ from, to, amount, why, pot });
}
function payFirst(s) {
  s.asked = false;
  const d = s.debts.shift(),
    p = get(s, d.from),
    to = d.to && get(s, d.to);
  p.cash -= d.amount;
  if (to) to.cash += d.amount;
  else if (d.pot && s.options.parking) s.pot += d.amount;
  emit(
    s,
    "pay",
    { from: d.from, to: d.to, amount: d.amount, why: d.why },
    `${p.name} paga ${eur(d.amount)} ${to ? "a " + to.name : "al banco"} (${d.why}).`,
  );
}
function gain(s, p, amount, why) {
  p.cash += amount;
  emit(
    s,
    "gain",
    { p: p.id, amount, why },
    `${p.name} cobra ${eur(amount)} (${why}).`,
  );
}
function toJail(s, p) {
  p.pos = JAIL;
  p.jail = 1;
  s.doubles = 0;
  s.base = "main";
  emit(s, "jail", { p: p.id }, `${p.name} va a la cárcel.`);
}
function goTo(s, p, to, special) {
  const from = p.pos;
  p.pos = to;
  emit(s, "walk", { p: p.id, from, to });
  if (to < from) gain(s, p, SALARY, "pasar por la Salida");
  land(s, p, special);
}
function draw(s, p, deck) {
  const id = s.decks[deck].shift(),
    c = CARDS[deck][id];
  emit(s, "card", { p: p.id, deck, id }, `${p.name} saca carta: ${c.text}`);
  if (c.do === "free") {
    p.cards.push(deck);
    return;
  }
  s.decks[deck].push(id);
  if (c.do === "go") goTo(s, p, c.to);
  else if (c.do === "near") {
    let to = p.pos;
    do to = (to + 1) % 40;
    while (SQUARES[to].kind !== c.kind);
    goTo(s, p, to, true);
  } else if (c.do === "back") {
    const from = p.pos;
    p.pos = (p.pos - c.steps + 40) % 40;
    emit(s, "walk", { p: p.id, from, to: p.pos, back: true });
    land(s, p);
  } else if (c.do === "jail") toJail(s, p);
  else if (c.do === "money") {
    if (c.amount > 0) gain(s, p, c.amount, "carta");
    else charge(s, p.id, null, -c.amount, "carta", true);
  } else if (c.do === "repairs") {
    let n = 0;
    for (const pos of deedsOf(s, p.id)) {
      const { level } = s.deeds[pos];
      n += level === 5 ? c.hotel : level * c.house;
    }
    charge(s, p.id, null, n, "obras", true);
  } else if (c.do === "each")
    for (const o of alive(s))
      if (o !== p)
        c.amount > 0
          ? charge(s, o.id, p.id, c.amount, "carta")
          : charge(s, p.id, o.id, -c.amount, "carta");
}
function land(s, p, special = false) {
  const q = SQUARES[p.pos];
  s.base = s.doubles ? "roll" : "main";
  if (q.kind === "card") draw(s, p, q.deck);
  else if (q.kind === "police") toJail(s, p);
  else if (q.kind === "tax") charge(s, p.id, null, q.amount, q.name, true);
  else if (q.kind === "parking" && s.pot) {
    const n = s.pot;
    s.pot = 0;
    gain(s, p, n, "bote del parking");
  } else if (q.price) {
    const d = s.deeds[p.pos];
    if (!d.owner) s.base = "buy";
    else if (d.owner !== p.id && !d.mortgaged) {
      let sum = s.dice[0] + s.dice[1];
      if (special && q.kind === "utility") {
        // La carta manda tirar otra vez para calcular el recibo.
        s.dice = [die(), die()];
        sum = s.dice[0] + s.dice[1];
        emit(s, "dice", { p: p.id, dice: s.dice, bill: true });
      }
      charge(
        s,
        p.id,
        d.owner,
        rentOf(s, p.pos, sum, special),
        `alquiler de ${q.name}`,
      );
    }
  }
}
function moveBy(s, p, n) {
  goTo(s, p, (p.pos + n) % 40);
}
function startAuction(s, pos) {
  s.auction = { pos, bid: 0, leader: null, active: alive(s).map((p) => p.id) };
  emit(s, "auction", { pos }, `Sale a subasta ${SQUARES[pos].name}.`);
}
function checkAuction(s) {
  const a = s.auction;
  if (!a) return;
  // Quien no puede superar la puja ni vendiéndolo todo queda fuera.
  a.active = a.active.filter(
    (id) => id === a.leader || raisable(s, get(s, id)) > a.bid,
  );
  if (a.active.length > 1 || (a.active.length === 1 && !a.leader)) return;
  const p = a.leader && get(s, a.leader),
    q = SQUARES[a.pos];
  s.auction = null;
  if (p) {
    p.cash -= a.bid;
    s.deeds[a.pos].owner = p.id;
    emit(
      s,
      "sold",
      { p: p.id, pos: a.pos, amount: a.bid },
      `${p.name} se lleva ${q.name} por ${eur(a.bid)}.`,
    );
  } else emit(s, "unsold", { pos: a.pos }, `Nadie puja por ${q.name}.`);
}
function finish(s, winners) {
  s.phase = "finished";
  s.winners = winners.map((p) => p.id);
  s.debts = [];
  s.queue = [];
  s.auction = null;
  s.trades = [];
  s.walk = 0;
  emit(
    s,
    "end",
    {},
    winners.length > 1
      ? `Empatan ${winners.map((p) => p.name).join(" y ")}.`
      : `Gana ${winners[0].name}.`,
  );
}
function nextTurn(s) {
  let i = s.turn;
  do {
    i = (i + 1) % s.players.length;
    if (i === s.first) s.round++;
  } while (s.players[i].out);
  s.turn = i;
  s.doubles = 0;
  s.walk = 0;
  s.dice = null;
  s.base = "roll";
  if (s.options.mode === "quick" && s.round > s.options.rounds) {
    s.round = s.options.rounds;
    const best = Math.max(...alive(s).map((p) => worth(s, p)));
    return finish(
      s,
      alive(s).filter((p) => worth(s, p) === best),
    );
  }
  emit(s, "turn", { p: s.players[i].id });
}
// Resuelve lo pendiente y deja la fase correcta: deudas → subastas → pasos → turno.
function settle(s) {
  for (;;) {
    if (s.phase === "finished") return;
    if (s.debts.length) {
      const d = s.debts[0];
      // Una vez reclamada, la deuda la paga la persona cuando quiera (acción "pay").
      if (s.phase === "debt" && s.asked) return;
      if (get(s, d.from).cash < d.amount) {
        emit(
          s,
          "debt",
          { ...d },
          `${get(s, d.from).name} no tiene ${eur(d.amount)} (${d.why}).`,
        );
        s.asked = true;
        s.phase = "debt";
        return;
      }
      payFirst(s);
    } else if (s.auction) {
      checkAuction(s);
      if (s.auction) {
        s.phase = "auction";
        return;
      }
    } else if (s.queue.length) startAuction(s, s.queue.shift());
    else if (s.players[s.turn].out) nextTurn(s);
    else if (s.walk) {
      const n = s.walk;
      s.walk = 0;
      moveBy(s, s.players[s.turn], n);
    } else {
      s.phase = s.base;
      return;
    }
  }
}
function sellGroup(s, p, pos) {
  let total = 0;
  for (const x of groupOf(pos)) {
    total += (s.deeds[x].level * houseCost(x)) / 2;
    s.deeds[x].level = 0;
  }
  p.cash += total;
  return total;
}
function raise(s, p, amount) {
  const list = deedsOf(s, p.id).filter((x) => !s.deeds[x].mortgaged),
    // Primero lo que menos duele: suelto, luego grupos completos, al final edificados.
    pain = (x) =>
      groupBuilt(s, x)
        ? 2
        : groupOf(x).every((y) => s.deeds[y].owner === p.id)
          ? 1
          : 0;
  list.sort((a, b) => pain(a) - pain(b) || mortgageOf(a) - mortgageOf(b));
  for (const x of list) {
    if (p.cash >= amount) break;
    while (p.cash < amount && groupBuilt(s, x)) {
      const y = groupOf(x).find((g) => !whyNot(s, p.id, "sell", g));
      if (y === undefined) sellGroup(s, p, x);
      else {
        s.deeds[y].level--;
        p.cash += houseCost(y) / 2;
      }
    }
    if (p.cash >= amount) break;
    s.deeds[x].mortgaged = true;
    p.cash += mortgageOf(x);
  }
}
function eliminate(s, p, creditorId) {
  const to = creditorId && get(s, creditorId);
  const deeds = deedsOf(s, p.id);
  for (const x of deeds) sellGroup(s, p, x);
  p.out = s.players.filter((x) => x.out).length + 1;
  emit(
    s,
    "out",
    { p: p.id, to: to?.id || null },
    to
      ? `${p.name} quiebra. Todo pasa a ${to.name}.`
      : `${p.name} deja la partida. Lo suyo vuelve al banco.`,
  );
  const head = s.debts[0];
  s.debts = s.debts.filter((d) => d.from !== p.id && d.to !== p.id);
  s.trades = s.trades.filter((t) => t.from !== p.id && t.to !== p.id);
  if (s.debts[0] !== head) s.asked = false;
  if (to) {
    to.cash += p.cash;
    to.cards.push(...p.cards);
    let interest = 0;
    for (const x of deeds) {
      s.deeds[x].owner = to.id;
      if (s.deeds[x].mortgaged) interest += interestOf(x);
    }
    charge(s, to.id, null, interest, "interés de hipotecas");
  } else {
    for (const deck of p.cards) returnCard(s, deck);
    for (const x of deeds)
      s.deeds[x] = { owner: null, level: 0, mortgaged: false };
    s.queue.push(...deeds);
  }
  p.cash = 0;
  p.cards = [];
  p.jail = 0;
  const me = s.players[s.turn] === p;
  if (me && s.base === "buy" && !s.deeds[p.pos].owner && !s.auction)
    s.queue.unshift(p.pos);
  if (me) s.base = "main";
  if (s.auction) {
    s.auction.active = s.auction.active.filter((id) => id !== p.id);
    if (s.auction.leader === p.id)
      Object.assign(s.auction, {
        bid: 0,
        leader: null,
        active: alive(s).map((x) => x.id),
      });
  }
  if (alive(s).length === 1) finish(s, alive(s));
}
function returnCard(s, deck) {
  s.decks[deck].push(CARDS[deck].findIndex((c) => c.do === "free"));
}

function side(raw) {
  assert(
    raw && typeof raw === "object" && !Array.isArray(raw),
    "El trato no está bien escrito.",
  );
  const deeds = raw.deeds || [],
    cards = raw.cards || [];
  assert(
    Array.isArray(deeds) &&
      Array.isArray(cards) &&
      deeds.length <= 28 &&
      cards.length <= 2,
    "El trato no está bien escrito.",
  );
  assert(
    new Set(deeds).size === deeds.length &&
      deeds.every((x) => DEEDS.includes(x)) &&
      new Set(cards).size === cards.length &&
      cards.every((d) => d === "suerte" || d === "junta"),
    "Hay algo repetido o que no existe en el trato.",
  );
  return {
    cash: amountOf(raw.cash || 0),
    deeds: [...deeds],
    cards: [...cards],
  };
}
// Lo que hace imposible un trato aunque cambie el dinero.
function brokenTrade(s, t) {
  for (const [id, part] of [
    [t.from, t.give],
    [t.to, t.want],
  ]) {
    const p = get(s, id);
    if (!p || p.out) return "Esa persona ya no juega.";
    if (part.deeds.some((x) => s.deeds[x].owner !== id))
      return `${p.name} ya no tiene uno de esos títulos.`;
    if (part.deeds.some((x) => groupBuilt(s, x)))
      return "No se cambian calles de un grupo con edificios.";
    if (part.cards.some((d) => !p.cards.includes(d)))
      return `${p.name} no tiene esa carta.`;
  }
  return "";
}
function checkTrade(s, t) {
  const broken = brokenTrade(s, t);
  assert(!broken, broken);
  for (const [id, gives, gets] of [
    [t.from, t.give, t.want],
    [t.to, t.want, t.give],
  ]) {
    const p = get(s, id),
      interest = gets.deeds
        .filter((x) => s.deeds[x].mortgaged)
        .reduce((n, x) => n + interestOf(x), 0);
    assert(p.cash >= gives.cash, `A ${p.name} no le llega el dinero.`);
    assert(
      p.cash - gives.cash + gets.cash >= interest,
      `${p.name} no puede pagar el 10 % de las hipotecas que recibe.`,
    );
  }
}
function applyTrade(s, t) {
  const from = get(s, t.from),
    to = get(s, t.to);
  for (const [a, b, part] of [
    [from, to, t.give],
    [to, from, t.want],
  ]) {
    a.cash -= part.cash;
    b.cash += part.cash;
    for (const x of part.deeds) s.deeds[x].owner = b.id;
    for (const d of part.cards) {
      a.cards.splice(a.cards.indexOf(d), 1);
      b.cards.push(d);
    }
  }
  emit(
    s,
    "deal",
    { from: from.id, to: to.id },
    `${from.name} y ${to.name} cierran un trato.`,
  );
  // El interés se cobra ya: checkTrade garantiza que llega.
  const owed = s.debts;
  s.debts = [];
  for (const [p, part] of [
    [to, t.give],
    [from, t.want],
  ]) {
    const n = part.deeds
      .filter((x) => s.deeds[x].mortgaged)
      .reduce((sum, x) => sum + interestOf(x), 0);
    if (n) {
      charge(s, p.id, null, n, "interés de hipotecas");
      payFirst(s);
    }
  }
  s.debts = owed;
}

// Lo que el anfitrión puede hacer por alguien que se ha ido.
const PROXY = [
  "roll",
  "end",
  "decline",
  "pass",
  "reject",
  "raise",
  "pay",
  "retire",
];
export function reduceMonopoly(original, action, playerId) {
  assert(
    action && typeof action === "object" && typeof action.type === "string",
    "Jugada no válida.",
  );
  const s = JSON.parse(JSON.stringify(original)),
    a = action;
  let id = playerId;
  assert(get(s, playerId), "No estás en esta partida.");
  if (a.as !== undefined && a.as !== playerId) {
    assert(
      playerId === s.host && PROXY.includes(a.type) && get(s, a.as),
      "No puedes jugar por otra persona.",
    );
    id = a.as;
  }
  const p = get(s, id);
  assert(s.phase !== "finished", "La partida ha terminado.");

  if (s.phase === "settings") {
    if (a.type === "token") {
      assert(TOKENS.includes(a.token), "Esa ficha no existe.");
      assert(
        !s.players.some((x) => x !== p && x.token === a.token),
        "Esa ficha ya tiene dueño.",
      );
      p.token = a.token;
      return s;
    }
    assert(playerId === s.host, "Los ajustes los pone el anfitrión.");
    if (a.type === "options") {
      const o = { ...s.options, ...a.options };
      assert(
        (o.mode === "full" || o.mode === "quick") &&
          ROUNDS.includes(o.rounds) &&
          typeof o.parking === "boolean",
        "Ese ajuste no existe.",
      );
      s.options = { mode: o.mode, rounds: o.rounds, parking: o.parking };
      return s;
    }
    assert(a.type === "begin", "Primero hay que repartir.");
    let tied = s.players.map((_, i) => i);
    const rolls = [];
    while (tied.length > 1) {
      const now = tied.map((i) => ({ i, dice: [die(), die()] }));
      for (const r of now) rolls.push({ p: s.players[r.i].id, dice: r.dice });
      const high = Math.max(...now.map((r) => r.dice[0] + r.dice[1]));
      tied = now.filter((r) => r.dice[0] + r.dice[1] === high).map((r) => r.i);
    }
    s.turn = s.first = tied[0];
    s.phase = s.base = "roll";
    emit(
      s,
      "begin",
      { p: s.players[s.turn].id, rolls },
      `${s.players[s.turn].name} saca la tirada más alta y empieza.`,
    );
    return s;
  }

  assert(!p.out, "Ya no estás en juego, pero puedes mirar.");
  const mine = s.players[s.turn] === p,
    myTurn = () => assert(mine, "Es el turno de otra persona."),
    calm = () =>
      assert(
        s.phase === "roll" || s.phase === "main",
        "Espera a que se resuelva lo que hay en la mesa.",
      );
  if (a.type === "roll") {
    myTurn();
    assert(s.phase === "roll", "Ahora no toca tirar.");
    const dice = [die(), die()],
      double = dice[0] === dice[1];
    s.dice = dice;
    emit(s, "dice", { p: id, dice }, `${p.name} tira ${dice[0]} y ${dice[1]}.`);
    if (p.jail) {
      s.doubles = 0;
      if (double) {
        p.jail = 0;
        emit(s, "free", { p: id }, `${p.name} saca dobles y sale.`);
        s.walk = dice[0] + dice[1];
      } else if (p.jail === 3) {
        p.jail = 0;
        charge(s, id, null, FINE, "multa de la cárcel", true);
        s.walk = dice[0] + dice[1];
      } else {
        p.jail++;
        s.base = "main";
      }
    } else {
      s.doubles = double ? s.doubles + 1 : 0;
      if (s.doubles === 3) toJail(s, p);
      else s.walk = dice[0] + dice[1];
    }
  } else if (a.type === "jail-pay" || a.type === "jail-card") {
    myTurn();
    assert(s.phase === "roll" && p.jail, "No estás en la cárcel.");
    if (a.type === "jail-pay") {
      assert(p.cash >= FINE, "No te llega para la multa.");
      charge(s, id, null, FINE, "multa de la cárcel", true);
    } else {
      assert(p.cards.length, "No tienes carta para salir.");
      returnCard(s, p.cards.shift());
    }
    p.jail = 0;
    emit(s, "free", { p: id }, `${p.name} sale de la cárcel.`);
  } else if (a.type === "buy") {
    myTurn();
    assert(s.phase === "buy", "Aquí no hay nada que comprar.");
    const q = SQUARES[p.pos];
    assert(p.cash >= q.price, "No te llega el dinero.");
    p.cash -= q.price;
    s.deeds[p.pos].owner = id;
    s.base = s.doubles ? "roll" : "main";
    emit(
      s,
      "buy",
      { p: id, pos: p.pos, amount: q.price },
      `${p.name} compra ${q.name} por ${eur(q.price)}.`,
    );
  } else if (a.type === "decline") {
    myTurn();
    assert(s.phase === "buy", "Aquí no hay nada que rechazar.");
    s.base = s.doubles ? "roll" : "main";
    s.queue.unshift(p.pos);
  } else if (a.type === "bid" || a.type === "pass") {
    const au = s.auction;
    assert(s.phase === "auction" && au, "No hay ninguna subasta.");
    assert(au.active.includes(id), "Ya te has retirado de esta subasta.");
    if (a.type === "bid") {
      const n = amountOf(a.amount);
      assert(au.leader !== id, "Ya vas ganando.");
      assert(n > au.bid, `Hay que pasar de ${eur(au.bid)}.`);
      assert(n <= p.cash, "No tienes tanto dinero.");
      au.bid = n;
      au.leader = id;
      emit(
        s,
        "bid",
        { p: id, amount: n, pos: au.pos },
        `${p.name} puja ${eur(n)}.`,
      );
    } else {
      assert(au.leader !== id, "Vas ganando: no puedes retirarte.");
      au.active = au.active.filter((x) => x !== id);
      emit(s, "pass", { p: id }, `${p.name} se retira de la subasta.`);
    }
  } else if (["build", "sell", "mortgage", "unmortgage"].includes(a.type)) {
    if (a.type === "build") myTurn();
    if (a.type === "build" || a.type === "unmortgage") calm();
    const pos = a.pos;
    assert(DEEDS.includes(pos), "Ese título no existe.");
    const why = whyNot(s, id, a.type, pos);
    assert(!why, why);
    const d = s.deeds[pos],
      name = SQUARES[pos].name;
    if (a.type === "build") {
      p.cash -= houseCost(pos);
      d.level++;
      emit(
        s,
        "build",
        { p: id, pos, level: d.level },
        `${p.name} levanta ${d.level === 5 ? "un hotel" : "una casa"} en ${name}.`,
      );
    } else if (a.type === "sell") {
      d.level--;
      p.cash += houseCost(pos) / 2;
      emit(
        s,
        "sell",
        { p: id, pos },
        `${p.name} vende un edificio de ${name}.`,
      );
    } else if (a.type === "mortgage") {
      d.mortgaged = true;
      p.cash += mortgageOf(pos);
      emit(s, "mortgage", { p: id, pos }, `${p.name} hipoteca ${name}.`);
    } else {
      d.mortgaged = false;
      p.cash -= mortgageOf(pos) + interestOf(pos);
      emit(
        s,
        "unmortgage",
        { p: id, pos },
        `${p.name} levanta la hipoteca de ${name}.`,
      );
    }
  } else if (a.type === "sell-group") {
    assert(DEEDS.includes(a.pos), "Ese título no existe.");
    assert(
      s.deeds[a.pos].owner === id && groupBuilt(s, a.pos),
      "Ahí no tienes edificios.",
    );
    const n = sellGroup(s, p, a.pos);
    emit(
      s,
      "sell",
      { p: id, pos: a.pos },
      `${p.name} vende todos los edificios del grupo por ${eur(n)}.`,
    );
  } else if (a.type === "offer") {
    assert(
      ["roll", "main", "debt"].includes(s.phase),
      "Espera a que se resuelva lo que hay en la mesa.",
    );
    assert(a.to !== id && get(s, a.to), "Elige con quién quieres tratar.");
    const t = { from: id, to: a.to, give: side(a.give), want: side(a.want) };
    assert(
      [t.give, t.want].some((x) => x.cash || x.deeds.length || x.cards.length),
      "El trato está vacío.",
    );
    checkTrade(s, t);
    s.trades = s.trades.filter((x) => x.from !== id);
    emit(
      s,
      "offer",
      { from: id, to: a.to },
      `${p.name} propone un trato a ${get(s, a.to).name}.`,
    );
    t.id = s.seq;
    s.trades.push(t);
  } else if (a.type === "accept" || a.type === "reject") {
    const t = s.trades.find((x) => x.id === a.id);
    assert(t, "Ese trato ya no está en la mesa.");
    if (a.type === "accept") {
      assert(t.to === id, "Ese trato no es para ti.");
      assert(
        ["roll", "main", "debt"].includes(s.phase),
        "Espera a que se resuelva lo que hay en la mesa.",
      );
      checkTrade(s, t);
      s.trades = s.trades.filter((x) => x !== t);
      applyTrade(s, t);
    } else {
      assert(t.to === id || t.from === id, "Ese trato no es tuyo.");
      s.trades = s.trades.filter((x) => x !== t);
      emit(
        s,
        "nodeal",
        { p: id, from: t.from, to: t.to },
        t.from === id
          ? `${p.name} retira su trato.`
          : `${p.name} rechaza el trato.`,
      );
    }
  } else if (["pay", "raise", "bankrupt"].includes(a.type)) {
    const d = s.debts[0];
    assert(s.phase === "debt" && d.from === id, "No debes nada ahora.");
    if (a.type === "bankrupt") {
      assert(
        raisable(s, p) < d.amount,
        "Todavía puedes pagar vendiendo o hipotecando.",
      );
      eliminate(s, p, d.to);
    } else {
      if (a.type === "raise") {
        assert(
          raisable(s, p) >= d.amount,
          "Ni vendiéndolo todo llega. Toca trato o quiebra.",
        );
        if (p.cash < d.amount) {
          raise(s, p, d.amount);
          emit(s, "raise", { p: id }, `${p.name} vende e hipoteca para pagar.`);
        }
      }
      assert(p.cash >= d.amount, `Te faltan ${eur(d.amount - p.cash)}.`);
      payFirst(s);
    }
  } else if (a.type === "end") {
    myTurn();
    assert(
      s.phase === "main",
      s.phase === "roll"
        ? "Antes te toca tirar."
        : "Resuelve antes lo que tienes pendiente.",
    );
    nextTurn(s);
  } else if (a.type === "retire") {
    const d = s.debts.find((x) => x.from === id);
    eliminate(s, p, d?.to || null);
  } else throw new Error("Esa jugada no existe.");
  settle(s);
  s.trades = s.trades.filter((t) => !brokenTrade(s, t));
  return s;
}

export function projectMonopoly(s) {
  // Todo está sobre la mesa salvo el orden de los mazos.
  const { decks, asked, ...open } = s;
  return structuredClone({ ...open, stock: stock(s) });
}
export default {
  min: 2,
  max: 6,
  create: createMonopoly,
  reduce: reduceMonopoly,
  project: projectMonopoly,
};
