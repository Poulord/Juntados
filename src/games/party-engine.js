// Motor de Trivial y de Cartas. Solo se ejecuta en el servidor: conoce las
// respuestas y las manos. Lo que ve cada persona sale de projectParty.
import { triviaNode, triviaPaths } from "./party-public.js";
import { QUESTIONS } from "./trivial-questions.js";
import { matches, shapeOf } from "./trivial-texto.js";
import { CARD_PROMPTS, CARD_RESPONSES } from "./cartas-mazo.js";
export { CATEGORIES, TRIVIA_BOARD, reachableTrivia } from "./party-public.js";
export { QUESTIONS, CARD_PROMPTS, CARD_RESPONSES };

const VERSION = 2;
export const HAND = 7;
export const GOALS = [3, 5, 7, 10];
export const blanks = (prompt) => prompt.split("___").length - 1;

const clone = (v) => JSON.parse(JSON.stringify(v));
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
const zeros = (order) => Object.fromEntries(order.map((id) => [id, 0]));
// La siguiente persona que no esté apartada. Si no queda nadie más, repite.
function after(s, id) {
  const from = s.order.indexOf(id);
  for (let k = 1; k <= s.order.length; k++) {
    const other = s.order[(from + k) % s.order.length];
    if (!s.away.includes(other)) return other;
  }
  return id;
}
const present = (s) => s.order.filter((id) => !s.away.includes(id));

/* ---------- Trivial ---------- */
const KIND_WEIGHT = { choice: 4, tf: 2, open: 3 };
function createTrivial(order) {
  assert(
    order.length >= 2 && order.length <= 6,
    "Trivial necesita de 2 a 6 jugadores.",
  );
  return {
    type: "trivial",
    v: VERSION,
    host: order[0],
    order,
    away: [],
    turn: order[0],
    phase: "roll",
    positions: Object.fromEntries(order.map((id) => [id, "center"])),
    wedges: Object.fromEntries(order.map((id) => [id, []])),
    scores: zeros(order),
    used: [],
    question: null,
    dice: null,
    rolls: 0,
    targets: [],
    step: null,
    final: false,
    result: null,
    winner: null,
  };
}
function ask(s, category) {
  assert(
    Number.isInteger(category) && category >= 0 && category < 6,
    "Elige una de las seis categorías.",
  );
  const all = QUESTIONS.filter((q) => q.category === category);
  let pool = all.filter((q) => !s.used.includes(q.id));
  if (!pool.length) {
    s.used = s.used.filter((id) => !all.some((q) => q.id === id));
    pool = all;
  }
  // Primero se sortea el tipo, para que se alternen aunque haya más de uno.
  const kinds = Object.entries(KIND_WEIGHT).flatMap(([kind, n]) =>
      pool.some((q) => q.kind === kind) ? Array(n).fill(kind) : [],
    ),
    kind = kinds[Math.floor(Math.random() * kinds.length)];
  pool = pool.filter((q) => q.kind === kind);
  const q = pool[Math.floor(Math.random() * pool.length)];
  s.used.push(q.id);
  const options =
    kind === "choice"
      ? shuffle(q.options.map((text, index) => ({ text, index })))
      : (q.options ?? []).map((text, index) => ({ text, index }));
  s.question = {
    id: q.id,
    kind,
    hard: q.hard,
    text: q.text,
    category,
    options: options.map((x) => x.text),
    answer:
      kind === "open"
        ? q.answer
        : options.findIndex((x) => x.index === q.correct),
    source: q.source,
  };
  s.help = null;
  s.phase = "answer";
}
const others = (s) => present(s).filter((id) => id !== s.turn);
// La pista: dos opciones menos, la forma de la palabra o una frase escrita.
function hintFor(question) {
  const { hint } = QUESTIONS.find((q) => q.id === question.id);
  if (question.kind === "open")
    return { text: hint, shape: shapeOf(question.answer) };
  if (question.kind === "tf") return { text: hint };
  const wrong = shuffle(
    question.options.map((_, i) => i).filter((i) => i !== question.answer),
  );
  return { text: hint, gone: wrong.slice(0, 2) };
}
// Votación en marcha: se resuelve cuando ha contestado toda la gente presente.
function countVotes(s) {
  const box = s.phase === "answer" ? s.help : s.result?.appeal;
  if (!box || box.hint || box.denied) return;
  if (!others(s).every((id) => box.yes.includes(id))) return;
  if (s.phase === "answer") s.help = { ...box, hint: hintFor(s.question) };
  else {
    s.result.appeal = null;
    s.result.pardoned = true;
    score(s, true);
  }
}
function score(s, correct) {
  const id = s.turn,
    n = triviaNode(s.positions[id]),
    wedge = correct && n.kind === "wedge" && !s.wedges[id].includes(n.category);
  Object.assign(s.result, { correct, wedge });
  if (correct) s.scores[id]++;
  if (wedge) s.wedges[id].push(n.category);
  if (correct && s.final) {
    s.winner = id;
    s.phase = "finished";
  }
}
function passTurn(s) {
  s.turn = after(s, s.turn);
  s.phase = "roll";
  s.final = false;
  s.result = null;
  s.question = null;
  s.help = null;
  s.targets = [];
}
function trivial(s, a, id) {
  if (a.type === "back") {
    s.away = s.away.filter((x) => x !== id);
    return s;
  }
  if (a.type === "skip-player") {
    assert(s.host === id, "Solo el anfitrión puede saltar a alguien.");
    assert(s.order.includes(a.player), "Esa persona no está en la mesa.");
    assert(!s.away.includes(a.player), "Ya está fuera de la mesa.");
    assert(a.player !== id, "No puedes saltarte a ti.");
    const chooser = s.phase === "final-category" && after(s, s.turn);
    s.away.push(a.player);
    if (a.player === s.turn) passTurn(s);
    // Quien iba a elegir la categoría final no está: elige el siguiente o el azar.
    else if (chooser === a.player && after(s, s.turn) === s.turn)
      ask(s, Math.floor(Math.random() * 6));
    // Quizá solo faltaba el voto de quien se ha ido.
    else if (s.phase === "answer" || others(s).length) countVotes(s);
    return s;
  }
  if (a.type === "vote") {
    assert(others(s).includes(id), "Aquí votan los demás.");
    const box = s.phase === "answer" ? s.help : s.result?.appeal;
    assert(box && !box.hint && !box.denied, "No hay nada que votar.");
    assert(!box.yes.includes(id), "Ya has votado.");
    if (a.ok === true) box.yes.push(id);
    else box.denied = id;
    countVotes(s);
    return s;
  }
  if (a.type === "final-category") {
    assert(
      s.phase === "final-category" && id === after(s, s.turn),
      "La categoría final la elige el siguiente jugador.",
    );
    ask(s, a.category);
    return s;
  }
  assert(s.turn === id, "Espera tu turno.");
  if (a.type === "roll") {
    assert(s.phase === "roll", "Ahora no toca tirar.");
    s.dice = 1 + Math.floor(Math.random() * 6);
    s.rolls++;
    s.targets = Object.keys(triviaPaths(s.positions[id], s.dice));
    s.phase = "move";
    s.step = null;
    return s;
  }
  if (a.type === "move") {
    assert(s.phase === "move", "Primero tira el dado.");
    assert(
      s.targets.includes(a.node),
      "Con ese número no se llega a esa casilla.",
    );
    s.step = { player: id, path: triviaPaths(s.positions[id], s.dice)[a.node] };
    s.positions[id] = a.node;
    s.targets = [];
    const n = triviaNode(a.node);
    s.final = n.kind === "center" && s.wedges[id].length === 6;
    if (n.kind === "reroll") s.phase = "roll";
    else if (s.final) {
      s.phase = "final-category";
      if (after(s, id) === id) ask(s, Math.floor(Math.random() * 6));
    } else if (n.kind === "center") s.phase = "category";
    else ask(s, n.category);
    return s;
  }
  if (a.type === "category") {
    assert(s.phase === "category", "Ahora no se elige categoría.");
    ask(s, a.category);
    return s;
  }
  if (a.type === "answer") {
    assert(s.phase === "answer", "Ahora no hay pregunta.");
    const { question } = s,
      open = question.kind === "open";
    let correct;
    if (open) {
      const text = typeof a.answer === "string" ? a.answer.trim() : "";
      assert(text && text.length <= 60, "Escribe una respuesta corta.");
      const { accept } = QUESTIONS.find((q) => q.id === question.id);
      correct = matches(text, [question.answer, ...accept]);
      a.answer = text;
    } else {
      assert(
        Number.isInteger(a.answer) && question.options[a.answer] !== undefined,
        "Esa respuesta no existe.",
      );
      assert(
        !s.help?.hint?.gone?.includes(a.answer),
        "La pista ya ha descartado esa respuesta.",
      );
      correct = a.answer === question.answer;
    }
    s.result = {
      kind: question.kind,
      hard: question.hard,
      picked: a.answer,
      answer: question.answer,
      note: QUESTIONS.find((q) => q.id === question.id)?.note,
      text: question.text,
      options: question.options,
      category: question.category,
      source: question.source,
      hinted: !!s.help?.hint,
      appeal: null,
    };
    s.question = null;
    s.help = null;
    s.phase = "result";
    score(s, correct);
    return s;
  }
  if (a.type === "hint") {
    assert(s.phase === "answer", "Ahora no hay pregunta.");
    assert(!s.help, "Solo se puede pedir una vez por pregunta.");
    s.help = { yes: [], hint: null, denied: null };
    countVotes(s);
    return s;
  }
  // Lo escrito puede valer aunque el juego no lo reconozca: decide la mesa.
  if (a.type === "appeal") {
    assert(
      s.phase === "result" &&
        s.result.kind === "open" &&
        !s.result.correct &&
        s.result.appeal === null,
      "Esto no se puede reclamar.",
    );
    assert(others(s).length, "No queda nadie que pueda decidirlo.");
    s.result.appeal = { yes: [], denied: null };
    return s;
  }
  if (a.type === "continue") {
    assert(s.phase === "result", "Primero hay que responder.");
    if (s.result.correct) {
      s.phase = "roll";
      s.final = false;
      s.result = null;
    } else passTurn(s);
    return s;
  }
  throw new Error("Esa jugada no existe en Trivial.");
}

/* ---------- Cartas ---------- */
function createCards(order) {
  assert(
    order.length >= 3 && order.length <= 10,
    "Cartas necesita de 3 a 10 jugadores.",
  );
  return {
    type: "cartas",
    v: VERSION,
    host: order[0],
    order,
    away: [],
    phase: "setup",
    goal: 5,
    judge: order[0],
    round: 0,
    prompt: null,
    pick: 1,
    scores: zeros(order),
    swapped: [],
    hands: Object.fromEntries(order.map((id) => [id, []])),
    deck: shuffle(CARD_RESPONSES.map((_, i) => i)),
    discard: [],
    promptDeck: shuffle(CARD_PROMPTS.map((_, i) => i)),
    submissions: [],
    open: [],
    spot: null,
    roundWinner: null,
    winner: null,
  };
}
function deal(s, id) {
  while (s.hands[id].length < HAND) {
    if (!s.deck.length) {
      s.deck = shuffle(s.discard);
      s.discard = [];
    }
    assert(s.deck.length, "No quedan cartas para repartir.");
    s.hands[id].push(s.deck.pop());
  }
}
function newRound(s) {
  s.round++;
  s.phase = "submit";
  s.submissions = [];
  s.open = [];
  s.spot = null;
  s.roundWinner = null;
  if (!s.promptDeck.length)
    s.promptDeck = shuffle(CARD_PROMPTS.map((_, i) => i));
  s.prompt = CARD_PROMPTS[s.promptDeck.pop()];
  s.pick = blanks(s.prompt);
  for (const id of present(s)) deal(s, id);
}
// Cuando ya no falta nadie, se barajan las respuestas y pierden a su autor.
function closeSubmissions(s) {
  const waiting = present(s).filter(
    (id) => id !== s.judge && !s.submissions.some((x) => x.player === id),
  );
  if (waiting.length || !s.submissions.length) return;
  s.submissions = shuffle(s.submissions).map((x, i) => ({
    ...x,
    id: `${s.round}-${i}`,
  }));
  s.phase = "reveal";
}
function award(s, picked) {
  s.scores[picked.player]++;
  s.roundWinner = picked.player;
  s.spot = picked.id;
  s.open = s.submissions.map((x) => x.id);
  s.phase = "result";
  if (s.scores[picked.player] >= s.goal) {
    s.winner = picked.player;
    s.phase = "finished";
  }
}
function cards(s, a, id) {
  const host = s.host === id;
  if (a.type === "goal" || a.type === "begin") {
    assert(host, "Los ajustes los toca el anfitrión.");
    assert(s.phase === "setup", "La partida ya está en marcha.");
    if (a.goal !== undefined) {
      assert(GOALS.includes(a.goal), "Elige 3, 5, 7 o 10 puntos.");
      s.goal = a.goal;
    }
    if (a.type === "begin") newRound(s);
    return s;
  }
  if (a.type === "back") {
    assert(s.away.includes(id), "Ya estás en la mesa.");
    s.away = s.away.filter((x) => x !== id);
    if (s.phase === "submit") deal(s, id);
    return s;
  }
  if (a.type === "skip-player") {
    assert(host, "Solo el anfitrión puede saltar a alguien.");
    assert(s.phase !== "setup", "Empezad primero.");
    assert(
      s.order.includes(a.player) && !s.away.includes(a.player),
      "Esa persona no está en la mesa.",
    );
    assert(a.player !== id, "No puedes saltarte a ti.");
    assert(present(s).length > 2, "Sin esa persona no queda partida.");
    s.away.push(a.player);
    if (a.player === s.judge) {
      if (s.phase === "submit") {
        // Ronda anulada: cada carta vuelve a su mano y juzga la siguiente persona.
        for (const x of s.submissions) s.hands[x.player].push(...x.cards);
        s.judge = after(s, s.judge);
        newRound(s);
      } else if (s.phase === "reveal" || s.phase === "judge")
        award(
          s,
          s.submissions[Math.floor(Math.random() * s.submissions.length)],
        );
    } else if (s.phase === "submit") closeSubmissions(s);
    return s;
  }
  if (a.type === "submit") {
    assert(s.phase === "submit", "Ahora no se echan cartas.");
    assert(id !== s.judge, "En esta ronda juzgas: no echas carta.");
    assert(
      !s.submissions.some((x) => x.player === id),
      "Ya has echado tu respuesta.",
    );
    const picked = a.cards;
    assert(
      Array.isArray(picked) &&
        picked.length === s.pick &&
        new Set(picked).size === s.pick,
      s.pick === 1 ? "Elige una carta." : "Esta frase pide dos cartas.",
    );
    assert(
      picked.every((c) => s.hands[id].includes(c)),
      "Esa carta no está en tu mano.",
    );
    s.away = s.away.filter((x) => x !== id);
    s.hands[id] = s.hands[id].filter((c) => !picked.includes(c));
    s.submissions.push({ player: id, cards: [...picked] });
    closeSubmissions(s);
    return s;
  }
  if (a.type === "swap") {
    assert(s.phase === "submit", "La mano se cambia al empezar la ronda.");
    assert(id !== s.judge, "Mientras juzgas no se cambia la mano.");
    assert(
      !s.submissions.some((x) => x.player === id),
      "Ya has echado carta en esta ronda.",
    );
    assert(
      !s.swapped.includes(id),
      "Solo se puede cambiar la mano una vez por partida.",
    );
    assert(s.scores[id] > 0, "Cambiar la mano cuesta un punto y no tienes.");
    s.scores[id]--;
    s.swapped.push(id);
    const old = s.hands[id];
    s.hands[id] = [];
    deal(s, id);
    s.discard.push(...old);
    return s;
  }
  if (a.type === "next") {
    assert(s.phase === "result", "Termina la ronda antes de seguir.");
    assert(
      id === s.judge || host,
      "Pasa de ronda el juez, o el anfitrión si se despista.",
    );
    s.discard.push(...s.submissions.flatMap((x) => x.cards));
    s.judge = after(s, s.judge);
    newRound(s);
    return s;
  }
  assert(id === s.judge, "Eso le toca al juez.");
  if (a.type === "reveal") {
    assert(s.phase === "reveal", "No quedan cartas por voltear.");
    const card = a.id
      ? s.submissions.find((x) => x.id === a.id)
      : s.submissions.find((x) => !s.open.includes(x.id));
    assert(card, "Esa carta no está en la mesa.");
    if (!s.open.includes(card.id)) s.open.push(card.id);
    s.spot = card.id;
    if (s.open.length === s.submissions.length) s.phase = "judge";
    return s;
  }
  if (a.type === "skip") {
    assert(s.phase === "reveal", "No quedan cartas por voltear.");
    s.open = s.submissions.map((x) => x.id);
    s.phase = "judge";
    return s;
  }
  if (a.type === "spot") {
    assert(
      ["reveal", "judge"].includes(s.phase) && s.open.includes(a.id),
      "Primero voltea esa carta.",
    );
    s.spot = a.id;
    return s;
  }
  if (a.type === "choose") {
    assert(s.phase === "judge", "Primero voltea todas las respuestas.");
    const picked = s.submissions.find((x) => x.id === a.id);
    assert(picked, "Esa respuesta no está en la mesa.");
    award(s, picked);
    return s;
  }
  throw new Error("Esa jugada no existe en Cartas.");
}

/* ---------- Puerta común ---------- */
export function createParty(game, players) {
  const order = players.map((p) => p.id);
  assert(order.length, "Hace falta al menos un jugador.");
  if (game === "trivial") return createTrivial(order);
  if (game === "cartas") return createCards(order);
  throw new Error("Juego desconocido.");
}
export function reduceParty(original, action, playerId, players) {
  const a = action ?? {};
  assert(
    players.some((p) => p.id === playerId),
    "No perteneces a esta partida.",
  );
  if (original.v !== VERSION) {
    // Partida guardada con el formato antiguo: solo se puede repartir de nuevo.
    assert(
      a.type === "restart" && players[0].id === playerId,
      "Esta partida es de una versión anterior. El anfitrión puede repartir de nuevo.",
    );
    return createParty(original.type, players);
  }
  const s = clone(original);
  assert(s.order.includes(playerId), "No perteneces a esta partida.");
  assert(!s.winner, "La partida ha terminado.");
  return s.type === "trivial" ? trivial(s, a, playerId) : cards(s, a, playerId);
}
export function projectParty(original, playerId) {
  if (original.v !== VERSION)
    return { type: original.type, phase: "stale", stale: true };
  const s = clone(original);
  if (s.type === "trivial") {
    if (s.question)
      s.question = {
        text: s.question.text,
        kind: s.question.kind ?? "choice",
        hard: s.question.hard,
        category: s.question.category,
        options: s.question.options,
      };
    delete s.used;
    s.voters = others(s);
    s.chooser = s.phase === "final-category" ? after(s, s.turn) : null;
    return s;
  }
  const { hands, submissions, open } = s,
    texts = (list) => list.map((c) => CARD_RESPONSES[c]),
    named = s.phase === "result" || s.phase === "finished";
  s.hand = (hands[playerId] ?? []).map((id) => ({
    id,
    text: CARD_RESPONSES[id],
  }));
  s.submitted = submissions.map((x) => x.player);
  // Se ordena como la mesa para no contar en qué orden respondió cada cual.
  s.submitted = s.order.filter((id) => s.submitted.includes(id));
  s.mine = submissions
    .filter((x) => x.player === playerId)
    .flatMap((x) => texts(x.cards));
  s.responses =
    s.phase === "submit"
      ? []
      : submissions.map((x) => ({
          id: x.id,
          cards: open.includes(x.id) ? texts(x.cards) : null,
          ...(named ? { player: x.player } : {}),
        }));
  for (const key of ["hands", "deck", "discard", "promptDeck", "submissions"])
    delete s[key];
  return s;
}
