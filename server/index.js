import express from "express";
import http from "node:http";
import { networkInterfaces } from "node:os";
import { Server } from "socket.io";
import { randomUUID, randomInt } from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { createStore, hueco } from "./store.js";
import { engines } from "../src/games/registry-server.js";
import { games } from "../src/catalog.js";
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const production =
  process.argv.includes("--production") ||
  process.env.NODE_ENV === "production";
const app = express(),
  server = http.createServer(app),
  io = new Server(server, {
    maxHttpBufferSize: 16384,
    cors: { origin: process.env.ALLOWED_ORIGIN || false },
    allowRequest: (req, done) => {
      const origin = req.headers.origin;
      let allowed = !origin;
      try {
        allowed ||=
          new URL(origin).host === req.headers.host ||
          origin === process.env.ALLOWED_ORIGIN;
      } catch {}
      done(null, allowed);
    },
  });
const store = createStore(process.env.DATA_DIR || path.join(root, ".data"));
const tokens = new Map();
const MAX_ROOMS = Number(process.env.MAX_ROOMS) || 200;
function debug(event) {
  if (production) return;
  const file = path.join(
    process.env.DATA_DIR || path.join(root, ".data"),
    "events.ndjson",
  );
  if (fs.existsSync(file) && fs.statSync(file).size > 2 * 1024 * 1024)
    fs.writeFileSync(file, "");
  fs.appendFileSync(
    file,
    JSON.stringify({ time: new Date().toISOString(), ...event }) + "\n",
  );
}
const name = (value) =>
  String(value || "")
    .trim()
    .slice(0, 24);
function identity(socket) {
  const i = socket.data.identity,
    r = i && store.rooms[i.code];
  if (!r || !r.players.some((p) => p.id === i.id && p.token === i.token))
    throw Error("Vuelve a entrar a la sala.");
  return [r, i];
}
const settings = (game) => games.find((g) => g.id === game)?.opciones || [];
const options = (r) =>
  Object.fromEntries(
    settings(r.game).map((o) => [o.id, r.options?.[o.id] ?? o.defecto]),
  );
function projection(r, id) {
  return {
    code: r.code,
    game: r.game,
    host: r.host,
    me: id,
    started: !!r.state,
    players: r.players.map(({ id, name }) => ({
      id,
      name,
      online: [...tokens.values()].some(
        (t) => t.code === r.code && t.id === id,
      ),
    })),
    options: options(r),
    state: r.state ? engines[r.game].project(r.state, id) : null,
  };
}
function emit(r) {
  for (const [socketId, i] of tokens) {
    if (i.code === r.code) io.to(socketId).emit("room", projection(r, i.id));
  }
}
function persist(r, event) {
  r.updated = Date.now();
  store.save();
  debug({ room: r.code, event, phase: r.state?.phase });
  arm(r);
  emit(r);
}
// Juegos con reloj: el motor dice cuándo hay que despertarlo (wakeAt) y recibe «@wake».
const alarms = new Map();
function arm(r) {
  clearTimeout(alarms.get(r.code));
  alarms.delete(r.code);
  const at = r.state && engines[r.game]?.wakeAt?.(r.state);
  if (!at) return;
  alarms.set(
    r.code,
    setTimeout(
      () => {
        alarms.delete(r.code);
        if (store.rooms[r.code] !== r || !r.state) return;
        try {
          play(r, { type: "@wake" }, null);
        } catch (e) {
          debug({ room: r.code, event: "@wake", error: e.message });
        }
      },
      Math.max(20, at - Date.now()),
    ).unref(),
  );
}
function play(r, action, id) {
  r.state = engines[r.game].reduce(
    r.state,
    action,
    id,
    r.players.map(({ id, name }) => ({ id, name })),
  );
  if (r.state.phase === "finished") r.finishedAt = Date.now();
  // Una partida acabada puede seguir: entonces ya no hay que borrarla.
  else delete r.finishedAt;
  persist(r, String(action.type).slice(0, 40));
  if (r.state.phase !== "finished") return;
  const finishedAt = r.finishedAt;
  setTimeout(() => {
    if (store.rooms[r.code] !== r || r.finishedAt !== finishedAt) return;
    for (const [sid, t] of tokens) {
      if (t.code === r.code) {
        io.to(sid).emit(
          "closed",
          "Partida terminada. Los datos se han borrado.",
        );
        tokens.delete(sid);
        const s = io.sockets.sockets.get(sid);
        if (s) s.data.identity = null;
      }
    }
    delete store.rooms[r.code];
    store.save();
  }, 120000).unref();
}
// Si el anfitrión lleva un rato fuera, otra persona conectada toma el mando.
const HOST_GRACE = Number(process.env.HOST_GRACE_MS) || 45000;
function passHost(code) {
  const r = store.rooms[code];
  if (!r) return;
  const online = new Set(
    [...tokens.values()].filter((t) => t.code === code).map((t) => t.id),
  );
  const next = r.players.find((p) => online.has(p.id));
  if (!next || online.has(r.host)) return;
  r.host = next.id;
  if (r.state?.host) r.state.host = next.id;
  persist(r, "host");
}
io.on("connection", (socket) => {
  let recent = [];
  function handle(event, fn) {
    socket.on(event, (payload = {}, reply = () => {}) => {
      if (typeof reply !== "function") reply = () => {};
      try {
        recent = recent.filter((t) => Date.now() - t < 10000);
        if (recent.length >= 80)
          throw Error("Espera unos segundos antes de continuar.");
        recent.push(Date.now());
        if (!payload || typeof payload !== "object")
          throw Error("Solicitud no válida.");
        reply({ ok: true, ...fn(payload) });
      } catch (e) {
        debug({
          event,
          room: socket.data.identity?.code,
          rejected: true,
          error: e.message,
        });
        reply({ ok: false, error: e.message });
      }
    });
  }
  function bind(r, p) {
    const i = { code: r.code, id: p.id, token: p.token };
    socket.data.identity = i;
    tokens.set(socket.id, i);
    socket.join(r.code);
    emit(r);
    // Tras un reinicio nadie se ha «desconectado»: el relevo se programa al volver.
    if (r.host !== p.id) setTimeout(() => passHost(r.code), HOST_GRACE).unref();
    return { session: i, room: projection(r, p.id) };
  }
  handle("create", (p) => {
    if (socket.data.identity)
      throw Error("Sal de tu sala antes de crear otra.");
    if (!Object.hasOwn(engines, String(p.game)) || !name(p.name))
      throw Error("Elige juego y apodo.");
    const conGente = (code) =>
      [...tokens.values()].some((t) => t.code === code);
    if (!hueco(store.rooms, MAX_ROOMS, conGente))
      throw Error("Ahora mismo no caben más salas. Prueba en un rato.");
    let code;
    do {
      code = String(randomInt(100000, 1000000));
    } while (store.rooms[code]);
    const player = {
      id: randomUUID(),
      token: randomUUID(),
      name: name(p.name),
    };
    const r = {
      code,
      game: p.game,
      host: player.id,
      players: [player],
      state: null,
      updated: Date.now(),
    };
    store.rooms[code] = r;
    store.save();
    return bind(r, player);
  });
  handle("join", (p) => {
    if (socket.data.identity)
      throw Error("Sal de tu sala antes de entrar en otra.");
    const r = store.rooms[String(p.code)];
    if (!r) throw Error("No encontramos esa sala.");
    if (Date.now() - r.updated > 24 * 3600000)
      throw Error("La sala ha caducado.");
    if (r.state)
      throw Error(
        "La partida ya ha empezado. Solo pueden volver sus participantes.",
      );
    if (r.players.length >= engines[r.game].max)
      throw Error("La sala está llena.");
    if (!name(p.name)) throw Error("Escribe tu apodo.");
    const player = {
      id: randomUUID(),
      token: randomUUID(),
      name: name(p.name),
    };
    r.players.push(player);
    persist(r, "join");
    return bind(r, player);
  });
  handle("resume", (p) => {
    const r = store.rooms[String(p.code)],
      player = r?.players.find((x) => x.id === p.id && x.token === p.token);
    if (!player) throw Error("La partida ya terminó o tu sesión ha caducado.");
    return bind(r, player);
  });
  handle("start", () => {
    const [r, i] = identity(socket);
    if (r.host !== i.id) throw Error("Solo el anfitrión puede empezar.");
    if (r.state && r.state.phase !== "finished")
      throw Error("La partida ya ha empezado.");
    if (r.players.length < engines[r.game].min)
      throw Error(`Se necesitan al menos ${engines[r.game].min} jugadores.`);
    r.state = engines[r.game].create(
      r.players.map(({ id, name }) => ({ id, name })),
      options(r),
    );
    delete r.finishedAt;
    persist(r, "start");
    return {};
  });
  // Ajustes de la partida: solo los que declara el catálogo y solo en la sala de espera.
  handle("option", (p) => {
    const [r, i] = identity(socket);
    if (r.host !== i.id) throw Error("Solo el anfitrión cambia los ajustes.");
    if (r.state && r.state.phase !== "finished")
      throw Error("La partida ya ha empezado.");
    const option = settings(r.game).find((o) => o.id === p.id);
    if (!option?.valores.some(([v]) => v === p.value))
      throw Error("Ese ajuste no existe.");
    r.options = { ...r.options, [option.id]: p.value };
    persist(r, "option");
    return {};
  });
  handle("action", (a) => {
    const [r, i] = identity(socket);
    if (!r.state) throw Error("La partida aún no ha empezado.");
    if (String(a.type).startsWith("@")) throw Error("Acción no válida.");
    play(r, a, i.id);
    return {};
  });
  handle("leave", () => {
    const [r, i] = identity(socket);
    if (r.state)
      throw Error(
        "Para conservar la partida, cierra la pestaña. El anfitrión puede finalizarla.",
      );
    r.players = r.players.filter((p) => p.id !== i.id);
    tokens.delete(socket.id);
    socket.data.identity = null;
    socket.leave(r.code);
    if (!r.players.length) delete store.rooms[r.code];
    else {
      if (r.host === i.id) r.host = r.players[0].id;
      emit(r);
    }
    store.save();
    return {};
  });
  handle("close", () => {
    const [r, i] = identity(socket);
    if (r.host !== i.id) throw Error("Solo el anfitrión puede finalizar.");
    for (const [sid, t] of tokens) {
      if (t.code === r.code) {
        io.to(sid).emit(
          "closed",
          "Sala finalizada. Hemos borrado los datos de la partida.",
        );
        tokens.delete(sid);
        const s = io.sockets.sockets.get(sid);
        if (s) s.data.identity = null;
      }
    }
    delete store.rooms[r.code];
    store.save();
    return {};
  });
  socket.on("disconnect", () => {
    const i = tokens.get(socket.id);
    tokens.delete(socket.id);
    if (i && store.rooms[i.code]) emit(store.rooms[i.code]);
    if (i) setTimeout(() => passHost(i.code), HOST_GRACE).unref();
  });
});
app.get("/api/health", (_req, res) => res.json({ ok: true, version: "0.1.0" }));
app.get("/api/lan", (req, res) => {
  if (
    !["::1", "127.0.0.1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress)
  )
    return res.json({});
  const candidates = Object.entries(networkInterfaces())
    .filter(([name]) => !/vpn|virtual|vethernet|docker|wsl|tun\d/i.test(name))
    .flatMap(([name, entries]) =>
      entries
        .filter(
          (ip) =>
            ip.family === "IPv4" &&
            !ip.internal &&
            /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip.address),
        )
        .map((ip) => ({
          address: ip.address,
          wifi: /wi-?fi|wlan/i.test(name),
        })),
    );
  const local = candidates.find((ip) => ip.wifi) || candidates[0];
  res.json({
    host: local ? "http://" + local.address + ":" + req.socket.localPort : null,
  });
});
if (production) {
  if (!fs.existsSync(path.join(root, "dist/index.html"))) {
    console.error("Falta la compilación. Ejecuta: npm run jugar");
    process.exit(1);
  }
  app.use(
    "/assets",
    express.static(path.join(root, "dist/assets"), {
      immutable: true,
      maxAge: "30d",
      // Un archivo antiguo debe dar 404, no la portada: si no, la página queda en blanco.
      fallthrough: false,
    }),
  );
  app.use(express.static(path.join(root, "dist")));
  app.use((_req, res) => res.sendFile(path.join(root, "dist/index.html")));
} else {
  const { createServer } = await import("vite");
  const vite = await createServer({
    // El aviso de cambios usa el mismo puerto: los móviles no llegan a otro.
    server: { middlewareMode: true, hmr: { server } },
    appType: "spa",
  });
  app.use(vite.middlewares);
}
setInterval(() => {
  const before = Object.keys(store.rooms);
  store.prune();
  for (const code of before)
    if (!store.rooms[code]) {
      io.to(code).emit(
        "closed",
        "La sala ha terminado o caducado. Sus datos se han borrado.",
      );
      for (const [sid, t] of tokens)
        if (t.code === code) {
          tokens.delete(sid);
          const s = io.sockets.sockets.get(sid);
          if (s) s.data.identity = null;
        }
    }
}, 60000).unref();
const port = Number(process.env.PORT) || 3000;
server.on("error", (e) => {
  console.error(
    e.code === "EADDRINUSE"
      ? `El puerto ${port} ya está ocupado: cierra la otra ventana de Juntamos o usa PORT=3001.`
      : e.message,
  );
  process.exit(1);
});
for (const r of Object.values(store.rooms)) arm(r);
server.listen(port, () => {
  console.log("Juntamos listo en http://localhost:" + port);
  if (!production)
    console.log("Modo desarrollo. Para jugar con móviles usa: npm run jugar");
});
