// Carrera de caballos con baraja española. Reglas aplicadas: docs/juegos/caballos.md
export const SUITS = ["oros", "copas", "espadas", "bastos"];
const RANKS = [1, 2, 3, 4, 5, 6, 7, 10, 12];
export const LENGTHS = [5, 6, 7, 8, 9];
export const RACES = [1, 3, 5];

const assert = (ok, msg) => {
  if (!ok) throw new Error(msg);
};
const shuffle = (list) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const suitOf = (card) => card.split("-")[0];

// Los cuatro caballos corren; las otras 36 cartas son los obstáculos y el mazo.
function newRace(s) {
  const cards = shuffle(SUITS.flatMap((p) => RANKS.map((r) => `${p}-${r}`)));
  s.side = cards
    .splice(0, s.settings.length)
    .map((card) => ({ card, open: false }));
  s.deck = cards;
  s.discard = [];
  s.position = Object.fromEntries(SUITS.map((p) => [p, 0]));
  s.last = null;
  s.drawn = 0;
  s.winner = null;
}
function create(players) {
  assert(
    players.length >= 2 && players.length <= 12,
    "Hacen falta entre 2 y 12 personas.",
  );
  const s = {
    phase: "bets",
    host: players[0].id,
    settings: { length: 7, mode: "sorbos", races: 3 },
    race: 1,
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      bet: null,
      toGive: 0,
      lost: 0,
      got: 0,
      given: null,
      gave: 0,
      took: 0,
      hits: 0,
    })),
    history: [],
  };
  newRace(s);
  return s;
}
function drawCard(s) {
  if (!s.deck.length) {
    s.deck = shuffle(s.discard);
    s.discard = [];
  }
  const card = s.deck.pop(),
    suit = suitOf(card),
    flips = [];
  s.discard.push(card);
  s.drawn++;
  s.position[suit]++;
  const goal = s.settings.length + 1;
  if (s.position[suit] < goal)
    for (let k = 0; k < s.side.length; k++) {
      if (s.side[k].open) continue;
      if (SUITS.some((p) => s.position[p] < k + 1)) break;
      const back = suitOf(s.side[k].card);
      s.side[k].open = true;
      s.position[back]--;
      flips.push({ at: k, card: s.side[k].card, suit: back });
    }
  s.last = { n: s.drawn, card, suit, flips };
  if (s.position[suit] >= goal) finishRace(s, suit);
}
function finishRace(s, suit) {
  s.winner = suit;
  s.phase = "give";
  for (const p of s.players) {
    Object.assign(p, { toGive: 0, lost: 0, got: 0, given: null });
    if (!p.bet) continue;
    if (p.bet.suit === suit) {
      p.toGive = p.bet.amount * 2;
      p.hits++;
    } else {
      p.lost = p.bet.amount;
      p.took += p.lost;
    }
  }
  settle(s);
}
function give(s, p, shares) {
  assert(s.phase === "give", "Ahora no hay nada que repartir.");
  assert(p.toGive > 0, "No tienes nada que repartir en esta carrera.");
  assert(!p.given, "Ya has repartido lo tuyo.");
  assert(
    shares && typeof shares === "object" && !Array.isArray(shares),
    "Reparto inválido.",
  );
  const list = Object.entries(shares);
  for (const [id, n] of list) {
    assert(
      s.players.some((x) => x.id === id),
      "Esa persona no está en la mesa.",
    );
    assert(id !== p.id, "No puedes repartirte a ti: es para los demás.");
    assert(Number.isSafeInteger(n) && n >= 0, "Cantidad inválida.");
  }
  assert(
    list.reduce((n, [, x]) => n + x, 0) === p.toGive,
    `Tienes que repartir justo ${p.toGive}.`,
  );
  p.given = Object.fromEntries(list.filter(([, n]) => n > 0));
  p.gave += p.toGive;
  for (const [id, n] of Object.entries(p.given)) {
    const to = s.players.find((x) => x.id === id);
    to.got += n;
    to.took += n;
  }
  settle(s);
}
function settle(s) {
  if (s.players.some((p) => p.toGive && !p.given)) return;
  s.phase = "results";
  s.history.push({
    winner: s.winner,
    cards: s.drawn,
    players: s.players.map(({ id, bet, lost, got, toGive }) => ({
      id,
      bet,
      lost,
      got,
      gave: toGive,
    })),
  });
}
export function ranking(players) {
  const saldo = (p) => p.gave - p.took,
    order = [...players].sort((a, b) => saldo(b) - saldo(a) || b.hits - a.hits);
  let place = 0;
  return order.map((p, i) => {
    const prev = order[i - 1];
    if (!prev || saldo(prev) !== saldo(p) || prev.hits !== p.hits)
      place = i + 1;
    return { id: p.id, name: p.name, place, saldo: saldo(p), hits: p.hits };
  });
}

function reduce(original, a, playerId) {
  const s = structuredClone(original),
    p = s.players.find((x) => x.id === playerId);
  assert(p, "No perteneces a esta partida.");
  assert(s.phase !== "finished", "La partida ha terminado.");
  assert(a && typeof a.type === "string", "Acción inválida.");
  const host = () =>
    assert(playerId === s.host, "Eso lo hace quien ha creado la sala.");
  switch (a.type) {
    case "settings":
      host();
      assert(
        s.phase === "bets" && s.race === 1,
        "Los ajustes se eligen antes de la primera carrera.",
      );
      if (a.length !== undefined) {
        assert(LENGTHS.includes(a.length), "La pista va de 5 a 9 tramos.");
        s.settings.length = a.length;
        newRace(s);
      }
      if (a.mode !== undefined) {
        assert(["sorbos", "puntos"].includes(a.mode), "Modo inválido.");
        s.settings.mode = a.mode;
      }
      if (a.races !== undefined) {
        assert(RACES.includes(a.races), "Elige 1, 3 o 5 carreras.");
        s.settings.races = a.races;
      }
      break;
    case "bet":
      assert(s.phase === "bets", "Las apuestas están cerradas.");
      assert(SUITS.includes(a.suit), "Elige uno de los cuatro caballos.");
      assert(
        Number.isSafeInteger(a.amount) && a.amount >= 1 && a.amount <= 10,
        "Apuesta entre 1 y 10.",
      );
      p.bet = { suit: a.suit, amount: a.amount };
      break;
    case "unbet":
      assert(s.phase === "bets" && p.bet, "No tienes ninguna apuesta puesta.");
      p.bet = null;
      break;
    case "start":
      host();
      assert(s.phase === "bets", "La carrera ya ha empezado.");
      assert(
        s.players.some((x) => x.bet),
        "Sin apuestas no hay carrera.",
      );
      assert(
        a.force === true || s.players.every((x) => x.bet),
        "Todavía hay gente sin apostar.",
      );
      s.phase = "race";
      break;
    case "card":
      host();
      assert(s.phase === "race", "Ahora no hay carrera en marcha.");
      drawCard(s);
      break;
    case "give":
      give(s, p, a.shares);
      break;
    case "cover": {
      host();
      const who = s.players.find((x) => x.id === a.player);
      assert(who, "Esa persona no está en la mesa.");
      const others = s.players.filter((x) => x.id !== who.id),
        shares = Object.fromEntries(others.map((x) => [x.id, 0]));
      for (let n = 0; n < who.toGive; n++)
        shares[others[n % others.length].id]++;
      give(s, who, shares);
      break;
    }
    case "next":
      host();
      assert(s.phase === "results", "Antes hay que terminar esta carrera.");
      if (s.race >= s.settings.races) {
        s.phase = "finished";
        break;
      }
      s.race++;
      s.phase = "bets";
      for (const x of s.players)
        Object.assign(x, {
          bet: null,
          toGive: 0,
          lost: 0,
          got: 0,
          given: null,
        });
      newRace(s);
      break;
    default:
      assert(false, "Acción desconocida.");
  }
  return s;
}
function project(s) {
  const { deck, discard, ...open } = s;
  return structuredClone({
    ...open,
    deck: deck.length,
    discard: discard.length,
    side: s.side.map((c) => ({ open: c.open, card: c.open ? c.card : null })),
    ranking: ranking(s.players),
  });
}
export default { min: 2, max: 12, create, reduce, project };
