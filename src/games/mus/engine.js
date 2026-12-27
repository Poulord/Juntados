// Mus a cuatro, por parejas y a ocho reyes. Reglas aplicadas: docs/juegos/mus.md
export const SUITS = ["oros", "copas", "espadas", "bastos"];
export const RANKS = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
export const TARGET = 40;
export const LANCES = ["grande", "chica", "pares", "juego"];
const JUEGO_ORDER = [33, 34, 35, 36, 37, 40, 32, 31];
const CAUGHT_WATCHING = 0.6;
const CAUGHT_BY_CHANCE = 0.15;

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
const team = (i) => i % 2;

export const cardOf = (id) => {
  const [suit, rank] = id.split("-");
  return { suit, rank: Number(rank) };
};
// A ocho reyes: el 3 es rey y el 2 es as.
export const power = (id) => {
  const { rank } = cardOf(id);
  return rank === 3 ? 12 : rank === 2 ? 1 : rank;
};
export const points = (hand) =>
  hand.reduce((n, c) => n + Math.min(10, power(c)), 0);
export const hasJuego = (hand) => points(hand) >= 31;

export function pares(hand) {
  const groups = {};
  for (const c of hand) groups[power(c)] = (groups[power(c)] || 0) + 1;
  const ranks = Object.keys(groups)
    .map(Number)
    .filter((r) => groups[r] > 1)
    .sort((a, b) => b - a);
  if (!ranks.length) return null;
  if (ranks.length === 2) return { kind: "duples", value: 3, ranks };
  if (groups[ranks[0]] === 4)
    return { kind: "duples", value: 3, ranks: [ranks[0], ranks[0]] };
  if (groups[ranks[0]] === 3) return { kind: "medias", value: 2, ranks };
  return { kind: "par", value: 1, ranks };
}
const juegoValue = (hand) =>
  hasJuego(hand) ? (points(hand) === 31 ? 3 : 2) : 0;

// Lista de números que se compara de izquierda a derecha: gana la mayor.
function strength(lance, hand) {
  const cards = hand.map(power);
  if (lance === "grande") return cards.sort((a, b) => b - a);
  if (lance === "chica") return cards.sort((a, b) => a - b).map((n) => -n);
  if (lance === "pares") {
    const p = pares(hand);
    return p ? [p.value, ...p.ranks] : null;
  }
  if (lance === "juego")
    return hasJuego(hand) ? [JUEGO_ORDER.indexOf(points(hand))] : null;
  return hasJuego(hand) ? null : [points(hand)];
}
// Índice de quien gana el lance. A igualdad, quien esté más cerca de la mano.
export function bestHand(lance, hands, mano) {
  let best = -1,
    top = null;
  for (let k = 0; k < 4; k++) {
    const i = (mano + k) % 4,
      value = strength(lance, hands[i]);
    if (!value) continue;
    const at = top ? value.findIndex((v, n) => v !== top[n]) : 0;
    if (!top || (at >= 0 && value[at] > top[at])) {
      best = i;
      top = value;
    }
  }
  return best;
}

const count = (hand, r) => hand.filter((c) => power(c) === r).length;
// Solo señas de verdad: en el mus no se puede engañar con ellas.
export const SIGNS = {
  reyes2: {
    name: "Dos reyes",
    gesture: "Se muerde el labio",
    is: (h) => count(h, 12) === 2,
  },
  reyes3: {
    name: "Tres reyes",
    gesture: "Se muerde el labio de lado",
    is: (h) => count(h, 12) >= 3,
  },
  ases2: {
    name: "Dos ases",
    gesture: "Saca la punta de la lengua",
    is: (h) => count(h, 1) === 2,
  },
  ases3: {
    name: "Tres ases",
    gesture: "Saca la lengua de lado",
    is: (h) => count(h, 1) >= 3,
  },
  medias: {
    name: "Medias",
    gesture: "Tuerce la boca",
    is: (h) => pares(h)?.kind === "medias",
  },
  duples: {
    name: "Duples",
    gesture: "Levanta las cejas",
    is: (h) => pares(h)?.kind === "duples",
  },
  juego31: {
    name: "Treinta y una",
    gesture: "Guiña un ojo",
    is: (h) => points(h) === 31,
  },
  punto30: {
    name: "Treinta al punto",
    gesture: "Encoge los hombros",
    is: (h) => points(h) === 30,
  },
  ciego: {
    name: "Ciego",
    gesture: "Cierra los ojos",
    is: (h) => !pares(h) && !hasJuego(h),
  },
};
export const legalSigns = (hand) =>
  Object.keys(SIGNS).filter((k) => SIGNS[k].is(hand));

function tell(s, kind, text, by = null) {
  s.seq++;
  s.events.push({ n: s.seq, kind, text, by });
  if (s.events.length > 40) s.events.shift();
}
const pairName = (s, t) => `${s.players[t].name} y ${s.players[t + 2].name}`;
const say = (s, i, text) => (s.players[i].said = text);
const hush = (s) => s.players.forEach((p) => (p.said = null));

function create(players) {
  assert(players.length === 4, "Al mus se juega exactamente entre cuatro.");
  return {
    phase: "settings",
    host: players[0].id,
    settings: { games: 3, signs: true },
    players: players.map((p) => ({
      id: p.id,
      name: p.name,
      hand: [],
      said: null,
      discarded: null,
      ready: false,
      watching: null,
    })),
    scores: [0, 0],
    games: [0, 0],
    game: 0,
    hand: 0,
    mano: 0,
    turn: null,
    deck: [],
    pile: [],
    lance: null,
    lances: {},
    bet: null,
    signs: [],
    count: null,
    winner: null,
    events: [],
    seq: 0,
  };
}

function deal(s) {
  s.hand++;
  s.deck = shuffle(SUITS.flatMap((p) => RANKS.map((r) => `${p}-${r}`)));
  s.pile = [];
  for (const p of s.players)
    Object.assign(p, { hand: [], discarded: null, ready: false });
  for (let round = 0; round < 4; round++)
    for (let k = 0; k < 4; k++)
      s.players[(s.mano + k) % 4].hand.push(s.deck.pop());
  s.count = null;
  s.lances = {};
  s.lance = null;
  s.bet = null;
  s.signs = [];
  askMus(s);
  tell(s, "deal", `Cartas repartidas. ${s.players[s.mano].name} es mano.`);
}
function askMus(s) {
  hush(s);
  s.phase = "mus";
  s.turn = s.mano;
}
function drawCards(s) {
  for (let k = 0; k < 4; k++) {
    const p = s.players[(s.mano + k) % 4];
    for (let n = p.discarded.length; n > 0; n--) {
      // Se barajan solo los descartes de vueltas anteriores: siempre bastan
      // (16 en las manos y 24 fuera) y nadie recupera lo que acaba de tirar.
      if (!s.deck.length) {
        s.deck = shuffle(s.pile);
        s.pile = [];
        tell(s, "shuffle", "Se acabó el mazo: se barajan los descartes.");
      }
      p.hand.push(s.deck.pop());
    }
  }
  for (const p of s.players) {
    s.pile.push(...p.discarded);
    p.discarded = null;
  }
  s.signs = [];
  askMus(s);
  tell(s, "deal", "Cartas nuevas. ¿Otra vez mus?");
}

// Quién puede hablar en un lance, desde la mano.
const speakers = (s, lance) =>
  [0, 1, 2, 3]
    .map((k) => (s.mano + k) % 4)
    .filter((i) => {
      const { hand } = s.players[i];
      if (lance === "pares") return !!pares(hand);
      if (lance === "juego" && !s.punto) return hasJuego(hand);
      return true;
    });
const title = (s, lance) =>
  lance === "juego" && s.punto
    ? "Punto"
    : lance[0].toUpperCase() + lance.slice(1);

function openLance(s, lance) {
  s.lance = lance;
  s.bet = null;
  s.passed = [];
  s.phase = "bet";
  hush(s);
  if (lance === "juego") s.punto = !s.players.some((p) => hasJuego(p.hand));
  const able = speakers(s, lance);
  if (lance === "pares" || lance === "juego") {
    const has = (i) =>
      lance === "pares"
        ? !!pares(s.players[i].hand)
        : hasJuego(s.players[i].hand);
    const yes = [];
    s.players.forEach((p, i) => {
      say(s, i, has(i) ? `${title(s, lance)} sí` : `${title(s, lance)} no`);
      if (s.punto && lance === "juego") say(s, i, "Juego no");
      if (has(i)) yes.push(p.name);
    });
    tell(
      s,
      "declare",
      yes.length
        ? `${lance === "pares" ? "Pares" : "Juego"}: ${yes.join(", ")}.`
        : lance === "pares"
          ? "Nadie tiene pares."
          : "Nadie tiene juego: se juega al punto.",
    );
    if (!able.length) return closeLance(s, { how: "none" });
    if (new Set(able.map(team)).size === 1) {
      tell(
        s,
        "info",
        `${title(s, lance)} solo en la pareja de ${pairName(s, team(able[0]))}: no se envida.`,
      );
      return closeLance(s, { how: "alone", team: team(able[0]) });
    }
  }
  tell(s, "lance", `¡${title(s, lance)}!`);
  s.turn = able[0];
}
function closeLance(s, result) {
  s.lances[s.lance] = { ...result, punto: s.lance === "juego" && s.punto };
  s.bet = null;
  s.turn = null;
  const next = LANCES[LANCES.indexOf(s.lance) + 1];
  if (next) openLance(s, next);
  else recount(s);
}
function score(s, t, n) {
  s.scores[t] = Math.min(TARGET, s.scores[t] + n);
  return s.scores[t] >= TARGET;
}
function winGame(s, t, why) {
  s.games[t]++;
  s.turn = null;
  s.bet = null;
  s.count ||= { lines: [], reveal: false };
  s.count.winner = t;
  s.count.why = why;
  s.players.forEach((p) => (p.ready = false));
  const needed = Math.ceil(s.settings.games / 2);
  s.phase = s.games[t] >= needed ? "finished" : "count";
  if (s.phase === "finished") s.winner = t;
  tell(
    s,
    "win",
    s.phase === "finished"
      ? `¡${pairName(s, t)} ganan la partida!`
      : `¡Juego para ${pairName(s, t)}!`,
  );
}

const PAR_TEXT = { par: "un par", medias: "medias", duples: "duples" };
function recount(s) {
  s.lance = null;
  s.phase = "count";
  s.turn = null;
  hush(s);
  s.players.forEach((p) => (p.ready = false));
  const hands = s.players.map((p) => p.hand);
  s.count = { reveal: true, lines: [], winner: null };
  for (const lance of LANCES) {
    const r = s.lances[lance],
      kind = lance === "juego" && r.punto ? "punto" : lance;
    if (r.how === "none") {
      s.count.lines.push({ lance: kind, team: null, points: 0, parts: [] });
      continue;
    }
    const best = bestHand(kind, hands, s.mano),
      // Si no se quiso el envite, el lance es de quien envidó, tenga lo que tenga.
      t = r.how === "fold" ? r.team : team(best),
      parts = [];
    if (r.how === "accepted") parts.push({ n: r.amount, text: "envite" });
    if (r.how === "pass" && (kind === "grande" || kind === "chica"))
      parts.push({ n: 1, text: "en paso" });
    if (kind === "pares" || kind === "juego")
      for (const i of [t, t + 2]) {
        const p = pares(hands[i]),
          n = kind === "pares" ? p?.value : juegoValue(hands[i]);
        if (n)
          parts.push({
            n,
            by: i,
            text: kind === "pares" ? PAR_TEXT[p.kind] : `${points(hands[i])}`,
          });
      }
    if (kind === "punto") parts.push({ n: 1, text: "punto" });
    const total = parts.reduce((n, p) => n + p.n, 0),
      line = {
        lance: kind,
        team: t,
        by: r.how === "fold" ? null : best,
        points: total,
        parts,
        fold: r.how === "fold" ? r.amount : 0,
      },
      won = score(s, t, total);
    s.count.lines.push({ ...line, scores: [...s.scores] });
    if (won) return winGame(s, t, "count");
  }
  tell(s, "count", "Cartas arriba: a contar.");
}

function talk(s, i, a) {
  const p = s.players[i],
    bet = s.bet;
  if (a.type === "pass") {
    if (!bet) {
      say(s, i, "Paso");
      s.passed.push(i);
      const next = speakers(s, s.lance).find((k) => !s.passed.includes(k));
      if (next !== undefined) {
        s.turn = next;
        return;
      }
      tell(s, "pass", `${title(s, s.lance)} en paso.`);
      return closeLance(s, { how: "pass" });
    }
    say(s, i, "No quiero");
    bet.waiting.shift();
    if (bet.waiting.length) {
      s.turn = bet.waiting[0];
      return;
    }
    const amount = bet.accepted || 1;
    tell(
      s,
      "fold",
      `No quieren. ${pairName(s, bet.team)} cobran ${amount} de deje.`,
    );
    s.lances[s.lance] = { how: "fold", team: bet.team, amount };
    if (score(s, bet.team, amount)) return winGame(s, bet.team, "fold");
    return closeLance(s, { how: "fold", team: bet.team, amount });
  }
  if (a.type === "accept") {
    assert(bet, "No hay ningún envite que querer.");
    say(s, i, "¡Quiero!");
    if (!bet.ordago) {
      tell(s, "accept", `${p.name} quiere: van ${bet.total}.`, i);
      return closeLance(s, { how: "accepted", amount: bet.total });
    }
    const kind = s.lance === "juego" && s.punto ? "punto" : s.lance,
      best = bestHand(
        kind,
        s.players.map((x) => x.hand),
        s.mano,
      ),
      t = team(best);
    s.lances[s.lance] = { how: "ordago", team: t, punto: kind === "punto" };
    s.count = {
      reveal: true,
      lines: [{ lance: kind, team: t, by: best, ordago: true, parts: [] }],
    };
    s.scores[t] = TARGET;
    return winGame(s, t, "ordago");
  }
  if (a.type === "bet") {
    assert(!bet?.ordago, "A un órdago solo se le dice quiero o no quiero.");
    const n = a.amount;
    assert(
      Number.isSafeInteger(n) && n >= 2,
      "Lo mínimo para envidar o subir son 2 tantos.",
    );
    const total = (bet?.total || 0) + n;
    assert(
      total <= TARGET,
      `No se puede pasar de ${TARGET}: para eso está el órdago.`,
    );
    say(s, i, bet ? `¡${n} más!` : n === 2 ? "Envido" : `Envido ${n}`);
    tell(
      s,
      "bet",
      bet
        ? `${p.name} sube ${n}: van ${total}.`
        : `${p.name} envida ${n} a ${title(s, s.lance).toLowerCase()}.`,
      i,
    );
    return raise(s, i, { total });
  }
  assert(!bet?.ordago, "Ya hay un órdago en la mesa.");
  say(s, i, "¡ÓRDAGO!");
  tell(s, "ordago", `¡Órdago de ${p.name}!`, i);
  raise(s, i, { total: bet?.total || 0, ordago: true });
}
function raise(s, i, bet) {
  const waiting = speakers(s, s.lance)
    .filter((k) => team(k) !== team(i))
    .sort((a, b) => ((a - i + 4) % 4) - ((b - i + 4) % 4));
  s.bet = {
    ordago: false,
    ...bet,
    accepted: s.bet?.total || 0,
    by: i,
    team: team(i),
    waiting,
  };
  s.turn = waiting[0];
}
function sign(s, i, key) {
  const p = s.players[i];
  assert(s.settings.signs, "En esta mesa se juega sin señas.");
  assert(
    s.phase === "mus" || s.phase === "bet",
    "Ahora no hay nada que contar con señas.",
  );
  assert(Object.hasOwn(SIGNS, key), "Esa seña no existe.");
  assert(
    SIGNS[key].is(p.hand),
    "Las señas falsas están prohibidas: no llevas eso.",
  );
  assert(
    !s.signs.some((x) => x.from === i && x.sign === key),
    "Esa seña ya la has pasado con estas cartas.",
  );
  const caught = [1, 3]
    .map((k) => (i + k) % 4)
    .filter(
      (k) =>
        Math.random() <
        (s.players[k].watching === i ? CAUGHT_WATCHING : CAUGHT_BY_CHANCE),
    );
  s.seq++;
  s.signs.push({ n: s.seq, from: i, sign: key, caught });
}

function discard(s, i, cards) {
  const p = s.players[i];
  assert(!p.discarded, "Ya te has descartado.");
  assert(
    Array.isArray(cards) &&
      cards.length >= 1 &&
      cards.length <= 4 &&
      new Set(cards).size === cards.length &&
      cards.every((c) => p.hand.includes(c)),
    "Elige entre una y cuatro de tus cartas.",
  );
  p.hand = p.hand.filter((c) => !cards.includes(c));
  p.discarded = [...cards];
  say(
    s,
    i,
    cards.length === 1
      ? "Una"
      : ["", "", "Dos", "Tres", "Las cuatro"][cards.length],
  );
  if (s.players.every((x) => x.discarded)) drawCards(s);
}
function ready(s, i) {
  s.players[i].ready = true;
  if (!s.players.every((p) => p.ready)) return;
  if (s.count.winner !== null) {
    s.scores = [0, 0];
    s.game++;
  }
  s.mano = (s.mano + 1) % 4;
  deal(s);
}
function mus(s, i, wants) {
  if (!wants) {
    say(s, i, "No hay mus");
    tell(s, "cut", `${s.players[i].name} corta: no hay mus.`, i);
    return openLance(s, "grande");
  }
  say(s, i, "Mus");
  s.turn = (i + 1) % 4;
  if (s.turn !== s.mano) return;
  s.phase = "discard";
  s.turn = null;
  hush(s);
  tell(s, "mus", "¡Mus! Cada cual tira las que no quiera.");
}
// El anfitrión actúa por alguien que se ha ido, siempre con lo más prudente.
function cover(s, a) {
  const i = s.players.findIndex((p) => p.id === a.player),
    p = s.players[i];
  assert(p, "Esa persona no está en la mesa.");
  if (s.phase === "mus" || s.phase === "bet") {
    assert(s.turn === i, `Ahora no le toca a ${p.name}.`);
    if (s.phase === "mus") mus(s, i, false);
    else talk(s, i, { type: "pass" });
  } else if (s.phase === "discard") {
    const worst = [...p.hand].sort((x, y) => power(x) - power(y));
    discard(s, i, [worst.find((c) => power(c) > 1) || worst[0]]);
  } else {
    assert(
      s.phase === "count" && !p.ready,
      `No hace falta esperar a ${p.name}.`,
    );
    ready(s, i);
  }
}

function reduce(original, a, playerId) {
  const s = structuredClone(original),
    i = s.players.findIndex((p) => p.id === playerId);
  assert(i >= 0, "No perteneces a esta partida.");
  assert(s.phase !== "finished", "La partida ha terminado.");
  assert(a && typeof a.type === "string", "Acción inválida.");
  const p = s.players[i],
    host = playerId === s.host;
  switch (a.type) {
    case "settings":
      assert(host, "Los ajustes los elige quien ha creado la sala.");
      assert(s.phase === "settings", "Los ajustes ya no se pueden cambiar.");
      if (a.games !== undefined) {
        assert(
          a.games === 1 || a.games === 3,
          "Elige un juego o al mejor de tres.",
        );
        s.settings.games = a.games;
      }
      if (a.signs !== undefined) {
        assert(typeof a.signs === "boolean", "Ajuste inválido.");
        s.settings.signs = a.signs;
      }
      break;
    case "partners": {
      assert(host, "Las parejas las cambia quien ha creado la sala.");
      assert(s.phase === "settings", "La partida ya ha empezado.");
      const [first, ...rest] = s.players;
      s.players = [first, rest[1], rest[2], rest[0]];
      break;
    }
    case "begin":
      assert(host, "Reparte quien ha creado la sala.");
      assert(s.phase === "settings", "La partida ya ha empezado.");
      s.game = 1;
      s.mano = Math.floor(Math.random() * 4);
      deal(s);
      break;
    case "mus":
    case "cut":
      assert(s.phase === "mus", "Ahora no se habla de mus.");
      assert(s.turn === i, "Espera tu turno para hablar.");
      mus(s, i, a.type === "mus");
      break;
    case "discard":
      assert(s.phase === "discard", "Ahora no toca descartarse.");
      discard(s, i, a.cards);
      break;
    case "pass":
    case "accept":
    case "bet":
    case "ordago":
      assert(s.phase === "bet", "Ahora no se puede envidar.");
      assert(s.turn === i, "Espera tu turno para hablar.");
      talk(s, i, a);
      break;
    case "sign":
      sign(s, i, a.sign);
      break;
    case "watch": {
      const k = s.players.findIndex((x) => x.id === a.player);
      assert(
        a.player === null || (k >= 0 && team(k) !== team(i)),
        "Solo puedes vigilar a un rival.",
      );
      assert(s.settings.signs, "En esta mesa se juega sin señas.");
      p.watching = k < 0 ? null : k;
      break;
    }
    case "ready":
      assert(s.phase === "count", "Todavía no se ha terminado la mano.");
      assert(!p.ready, "Ya has dicho que sigues. Faltan los demás.");
      ready(s, i);
      break;
    case "cover":
      assert(host, "Solo el anfitrión puede hablar por alguien ausente.");
      cover(s, a);
      break;
    default:
      assert(false, "Acción desconocida.");
  }
  return s;
}

function project(s, playerId) {
  const me = s.players.findIndex((p) => p.id === playerId),
    { deck, pile, ...open } = s,
    reveal = !!s.count?.reveal;
  return structuredClone({
    ...open,
    me,
    deck: deck.length,
    pile: pile.length,
    players: s.players.map((p, i) => ({
      ...p,
      hand: i === me || reveal ? p.hand : null,
      cards: p.hand.length,
      discarded: p.discarded ? p.discarded.length : 0,
      watching: i === me ? p.watching : null,
    })),
    // Los rivales saben que ha habido un gesto; cuál, solo si lo han cazado.
    signs: s.signs.map(({ n, from, sign, caught }) => ({
      n,
      from,
      sign:
        me >= 0 && (team(me) === team(from) || caught.includes(me))
          ? sign
          : null,
    })),
    legalSigns:
      me >= 0 && s.settings.signs && (s.phase === "mus" || s.phase === "bet")
        ? legalSigns(s.players[me].hand).filter(
            (k) => !s.signs.some((x) => x.from === me && x.sign === k),
          )
        : [],
  });
}
export default { min: 4, max: 4, create, reduce, project };
