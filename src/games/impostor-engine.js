// Motor de El Impostor. Solo se ejecuta en el servidor: conoce la palabra y los roles.
import { categories } from "../../public/impostor/catalogo.js";

const VERSION = 2;
const terms = (id) => categories.find((c) => c.id === id)?.entries ?? [];
const unique = (words, hint) =>
  [...new Set(words)].map((word) => ({ word, hint }));
// El catálogo original mezcla objetos con colores y oficios con lugares.
// Para dar pistas entre varios funciona mejor la palabra a secas.
export const FILES = [
  ...categories
    .filter((c) => !["personajes", "objetos"].includes(c.id))
    .map(({ id, name, entries }) => ({ id, name, entries })),
  {
    id: "objetos",
    name: "Objetos",
    entries: unique(
      terms("objetos").map((e) => e.word.split(" (color")[0]),
      "Se puede tocar",
    ),
  },
  {
    id: "oficios",
    name: "Oficios",
    entries: unique(
      terms("personajes").map((e) => e.word.split(" en un")[0]),
      "Es un trabajo o una afición",
    ),
  },
];
const DEFAULT_FILES = [
  "animales",
  "comidas",
  "ciudades",
  "peliculas",
  "dibujos",
  "marcas",
  "objetos",
];
export const HINTS = ["nada", "categoria", "relacionada"];
const LINEUP = 8;

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const must = (ok, message) => {
  if (!ok) throw Error(message);
};
const flat = (text) =>
  String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9ñ]+/g, " ")
    .trim();
export const maxImpostors = (n) => Math.min(2, Math.max(1, (n - 1) >> 1));

export function createImpostor(players) {
  must(
    players.length >= 3 && players.length <= 10,
    "El Impostor necesita de 3 a 10 personas.",
  );
  const all = players.map((p) => p.id);
  return {
    type: "impostor",
    v: VERSION,
    host: all[0],
    all,
    away: [],
    phase: "setup",
    options: {
      impostors: all.length >= 7 ? 2 : 1,
      laps: 2,
      hint: "categoria",
      files: DEFAULT_FILES,
    },
    round: 0,
    scores: Object.fromEntries(all.map((id) => [id, 0])),
    used: [],
    order: [],
    clues: [],
    votes: {},
    accused: [],
  };
}
function newRound(s) {
  const order = s.all.filter((id) => !s.away.includes(id));
  must(order.length >= 3, "Hacen falta al menos 3 personas conectadas.");
  s.round++;
  // La ronda empieza cada vez por una persona distinta.
  const start = (s.round - 1) % order.length;
  s.order = [...order.slice(start), ...order.slice(0, start)];
  const file = pick(FILES.filter((f) => s.options.files.includes(f.id)));
  let pool = file.entries.filter((e) => !s.used.includes(e.word));
  if (!pool.length) {
    s.used = s.used.filter((w) => !file.entries.some((e) => e.word === w));
    pool = file.entries;
  }
  const entry = pick(pool);
  s.used.push(entry.word);
  s.word = entry.word;
  s.related = entry.hint;
  s.category = file.name;
  s.file = file.id;
  s.impostors = shuffle(order).slice(
    0,
    Math.min(s.options.impostors, maxImpostors(order.length)),
  );
  Object.assign(s, {
    phase: "clues",
    lap: 1,
    turn: s.order[0],
    clues: [],
    votes: {},
    ballot: 1,
    seats: s.impostors.length,
    suspects: s.order,
    accused: [],
    lineup: [],
    guess: null,
    outcome: null,
    gains: {},
  });
}
const active = (s) => s.order.filter((id) => !s.away.includes(id));
// Busca a quién le toca hablar; al acabar la última vuelta se vota.
function advance(s) {
  const spoke = (id) => s.clues.some((c) => c.player === id && c.lap === s.lap);
  for (;;) {
    const next = active(s).find((id) => !spoke(id));
    if (next) {
      s.turn = next;
      return;
    }
    if (s.lap >= s.options.laps) break;
    s.lap++;
  }
  s.turn = null;
  s.phase = "vote";
}
// Cuántas personas tiene que señalar alguien en esta votación.
const needed = (s, id) =>
  Math.min(s.seats, s.suspects.filter((x) => x !== id).length);
function count(s) {
  if (active(s).some((id) => !s.votes[id])) return;
  const tally = Object.fromEntries(s.suspects.map((id) => [id, 0]));
  for (const targets of Object.values(s.votes))
    for (const id of targets) tally[id]++;
  s.tally = tally;
  const ranked = [...s.suspects].sort((a, b) => tally[b] - tally[a]);
  const last = tally[ranked[s.seats - 1]],
    out = ranked.slice(s.seats).some((id) => tally[id] === last);
  if (!out) {
    s.accused.push(...ranked.slice(0, s.seats));
    return verdict(s);
  }
  const clear = ranked.filter((id) => tally[id] > last),
    tied = ranked.filter((id) => tally[id] === last);
  s.accused.push(...clear);
  if (s.ballot === 2) return verdict(s);
  s.ballot = 2;
  s.firstVotes = s.votes;
  s.votes = {};
  s.seats -= clear.length;
  s.suspects = s.order.filter((id) => tied.includes(id));
}
function verdict(s) {
  if (!s.impostors.every((id) => s.accused.includes(id)))
    return settle(s, "fuga");
  // Última oportunidad: la palabra entre otras siete de la misma categoría.
  const { entries } = FILES.find((f) => f.id === s.file);
  const near = shuffle(entries.filter((e) => e.word !== s.word)).sort(
    (a, b) => (b.hint === s.related) - (a.hint === s.related),
  );
  s.lineup = shuffle([s.word, ...near.slice(0, LINEUP - 1).map((e) => e.word)]);
  s.phase = "guess";
}
function settle(s, outcome) {
  s.outcome = outcome;
  s.phase = "reveal";
  const gains = {};
  for (const id of s.order) {
    const bad = s.impostors.includes(id);
    if (outcome === "pillado") gains[id] = bad ? 0 : 2;
    else if (outcome === "robo") gains[id] = bad ? 2 : 0;
    else {
      const eye = (s.votes[id] ?? []).some((x) => s.impostors.includes(x));
      gains[id] = bad ? 3 : eye ? 1 : 0;
    }
    s.scores[id] += gains[id];
  }
  s.gains = gains;
}

export function reduceImpostor(state, action, id, players) {
  const a = action ?? {};
  must(
    players.some((p) => p.id === id),
    "Jugador desconocido.",
  );
  if (state.v !== VERSION) {
    must(
      a.type === "restart" && players[0].id === id,
      "Esta partida es de una versión anterior. El anfitrión puede repartir de nuevo.",
    );
    return createImpostor(players);
  }
  const s = JSON.parse(JSON.stringify(state)),
    host = s.host === id;
  must(s.phase !== "finished", "La partida ha terminado.");
  must(s.all.includes(id), "No estás en esta partida.");
  const hostOnly = () => must(host, "Eso lo decide el anfitrión.");

  if (a.type === "options") {
    hostOnly();
    must(s.phase === "setup", "Los ajustes se cambian entre rondas.");
    const o = { ...s.options, ...a.options };
    must(
      [1, 2].includes(o.impostors) && o.impostors <= maxImpostors(s.all.length),
      "Con dos impostores hacen falta al menos 5 personas.",
    );
    must([1, 2, 3].includes(o.laps), "Elige 1, 2 o 3 vueltas de pistas.");
    must(HINTS.includes(o.hint), "Esa ayuda no existe.");
    must(
      Array.isArray(o.files) &&
        o.files.length > 0 &&
        o.files.every((f) => FILES.some((x) => x.id === f)),
      "Deja al menos una categoría.",
    );
    s.options = {
      impostors: o.impostors,
      laps: o.laps,
      hint: o.hint,
      files: [...new Set(o.files)],
    };
  } else if (a.type === "begin") {
    hostOnly();
    must(["setup", "reveal"].includes(s.phase), "La ronda ya está en marcha.");
    newRound(s);
  } else if (a.type === "settings") {
    hostOnly();
    must(s.phase === "reveal", "Termina la ronda antes de cambiar ajustes.");
    s.phase = "setup";
  } else if (a.type === "finish") {
    hostOnly();
    must(
      s.round > 0 && ["setup", "reveal"].includes(s.phase),
      "Termina la ronda antes de cerrar la partida.",
    );
    const top = Math.max(...Object.values(s.scores));
    s.winners = s.all.filter((x) => s.scores[x] === top);
    s.phase = "finished";
  } else if (a.type === "back") {
    must(s.away.includes(id), "Ya estás en la mesa.");
    s.away = s.away.filter((x) => x !== id);
  } else if (a.type === "skip-player") {
    hostOnly();
    must(
      s.all.includes(a.player) && !s.away.includes(a.player),
      "Esa persona no está en la mesa.",
    );
    must(a.player !== id, "No puedes saltarte a ti.");
    s.away.push(a.player);
    if (s.phase === "clues") advance(s);
    else if (s.phase === "vote") count(s);
    else if (
      s.phase === "guess" &&
      s.impostors.every((x) => s.away.includes(x))
    )
      settle(s, "pillado");
  } else if (a.type === "clue") {
    must(s.phase === "clues", "Ahora no se dan pistas.");
    must(s.turn === id, "Espera a que te toque hablar.");
    const text = a.aloud ? "" : String(a.text ?? "").trim();
    must(a.aloud || text, "Escribe tu pista.");
    must(text.length <= 40, "La pista, en 40 letras como mucho.");
    // Al impostor no se le avisa: sabría que ha acertado la palabra.
    must(
      s.impostors.includes(id) ||
        !` ${flat(text)} `.includes(` ${flat(s.word)} `),
      "Eso es la palabra tal cual. Disimula un poco.",
    );
    s.clues.push({ player: id, lap: s.lap, text, aloud: !!a.aloud });
    advance(s);
  } else if (a.type === "vote") {
    must(s.phase === "vote", "Ahora no se vota.");
    must(s.order.includes(id), "Entras en la próxima ronda.");
    must(!s.votes[id], "Ya has votado.");
    const targets = a.targets;
    must(
      Array.isArray(targets) &&
        new Set(targets).size === targets.length &&
        targets.every((t) => t !== id && s.suspects.includes(t)),
      "Ese voto no vale.",
    );
    const n = needed(s, id);
    must(
      targets.length === n,
      n === 1 ? "Señala a una persona." : `Señala a ${n} personas.`,
    );
    s.away = s.away.filter((x) => x !== id);
    s.votes[id] = targets;
    count(s);
  } else if (a.type === "guess") {
    must(s.phase === "guess", "Ahora no se adivina.");
    must(s.impostors.includes(id), "Esto le toca al impostor.");
    must(s.lineup.includes(a.word), "Esa palabra no está en la lista.");
    s.guess = a.word;
    settle(s, a.word === s.word ? "robo" : "pillado");
  } else throw Error("Esa jugada no existe en El Impostor.");
  return s;
}

export function projectImpostor(original, id) {
  if (original.v !== VERSION)
    return { type: "impostor", phase: "stale", stale: true };
  const s = JSON.parse(JSON.stringify(original));
  const playing = s.phase !== "setup" && s.phase !== "finished",
    open = s.phase === "reveal";
  const view = {
    type: s.type,
    phase: s.phase,
    host: s.host,
    all: s.all,
    away: s.away,
    options: s.options,
    maxImpostors: maxImpostors(s.all.length),
    files: FILES.map((f) => ({ id: f.id, name: f.name, n: f.entries.length })),
    round: s.round,
    scores: s.scores,
    winners: s.winners,
  };
  if (!playing) return view;
  Object.assign(view, {
    order: s.order,
    lap: s.lap,
    turn: s.turn,
    clues: s.clues,
    ballot: s.ballot,
    seats: s.seats,
    suspects: s.suspects,
    accused: s.accused,
    impostorCount: s.impostors.length,
    voted: Object.keys(s.votes),
    myVote: s.votes[id] ?? null,
    mustPick: s.order.includes(id) ? needed(s, id) : 0,
    tally: s.ballot === 2 || open ? s.tally : undefined,
  });
  const role = !s.order.includes(id)
    ? "fuera"
    : s.impostors.includes(id)
      ? "impostor"
      : "grupo";
  view.role = role;
  if (role === "grupo") {
    view.secret = s.word;
    view.category = s.category;
  } else if (role === "impostor" && s.options.hint !== "nada") {
    view.category = s.category;
    if (s.options.hint === "relacionada") view.related = s.related;
  }
  // En la última oportunidad ya han caído todos: no hay nada que ocultar salvo la palabra.
  if (s.phase === "guess" || open) {
    view.impostors = s.impostors;
    view.lineup = s.lineup;
  }
  if (open)
    Object.assign(view, {
      word: s.word,
      category: s.category,
      votes: s.votes,
      firstVotes: s.firstVotes,
      guess: s.guess,
      outcome: s.outcome,
      gains: s.gains,
    });
  return view;
}
