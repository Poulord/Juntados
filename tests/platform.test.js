import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { io } from "socket.io-client";
import { createStore, MAX_AGE } from "../server/store.js";
import {
  createImpostor,
  reduceImpostor,
  projectImpostor,
} from "../src/games/impostor-engine.js";
const players = ["Ana", "Beto", "Cris"].map((name, i) => ({
  name,
  id: String(i),
}));
test("Impostor: secret projection, turns, single vote and full round", () => {
  let s = createImpostor(players);
  s = reduceImpostor(s, { type: "begin" }, "0", players);
  while (s.phase === "clues") {
    for (const p of players) {
      const v = projectImpostor(s, p.id);
      assert.equal(v.word, undefined);
      assert.equal(v.impostors, undefined);
      assert.equal(v.role, s.impostors.includes(p.id) ? "impostor" : "grupo");
    }
    s = reduceImpostor(s, { type: "clue", text: "pista" }, s.turn, players);
  }
  assert.equal(s.phase, "vote");
  assert.throws(() =>
    reduceImpostor(s, { type: "vote", targets: ["0"] }, "0", players),
  );
  for (let ballot = 1; ballot <= 2; ballot++)
    for (let i = 0; i < 3; i++)
      s = reduceImpostor(
        s,
        { type: "vote", targets: [String((i + 1) % 3)] },
        String(i),
        players,
      );
  assert.equal(s.phase, "reveal");
  assert.equal(s.outcome, "fuga");
  assert.ok(projectImpostor(s, "0").word);
});
test("Atomic room storage survives reload and expires inactive rooms", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "juntamos-store-"));
  try {
    const a = createStore(dir);
    a.rooms["123456"] = { updated: Date.now(), state: { score: 4 } };
    a.save();
    const b = createStore(dir);
    assert.equal(b.rooms["123456"].state.score, 4);
    b.rooms["654321"] = {
      updated: Date.now(),
      finishedAt: Date.now() - 121000,
      state: { phase: "finished" },
    };
    b.save();
    assert.equal(createStore(dir).rooms["654321"], undefined);
    b.prune(Date.now() + MAX_AGE + 1000);
    assert.deepEqual(createStore(dir).rooms, {});
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
test(
  "Real server: room permissions, synchronized game, invalid resume, reload and restart persistence, deletion",
  { timeout: 30000 },
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "juntamos-network-"));
    const port = 32000 + Math.floor(Math.random() * 10000);
    const clients = [];
    let child;
    async function start(development = false) {
      child = spawn(
        process.execPath,
        ["server/index.js", ...(development ? [] : ["--production"])],
        {
          env: { ...process.env, PORT: String(port), DATA_DIR: dir },
          stdio: "pipe",
        },
      );
      let logs = "";
      child.stderr.on("data", (d) => (logs += d));
      for (let n = 0; n < 100; n++) {
        try {
          const res = await fetch(`http://localhost:${port}/api/health`);
          if (res.ok) return;
        } catch {}
        await new Promise((r) => setTimeout(r, 60));
      }
      throw Error("Server not ready " + logs);
    }
    async function stop() {
      if (!child) return;
      await new Promise((resolve) => {
        child.once("exit", resolve);
        child.kill();
      });
      child = null;
    }
    async function connect(transport = "websocket") {
      const socket = io(`http://localhost:${port}`, {
        transports: [transport],
        upgrade: false,
        extraHeaders: { Origin: "http://localhost:" + port },
        reconnection: false,
      });
      clients.push(socket);
      await new Promise((resolve, reject) => {
        socket.on("connect", resolve);
        socket.on("connect_error", reject);
      });
      return socket;
    }
    const call = (socket, event, payload = {}) =>
      new Promise((resolve, reject) => {
        socket
          .timeout(4000)
          .emit(event, payload, (err, res) =>
            err ? reject(err) : resolve(res),
          );
      });
    try {
      await start();
      const a = await connect(),
        b = await connect("polling"),
        c = await connect();
      const created = await call(a, "create", {
        game: "impostor",
        name: "Ana",
      });
      assert.equal(created.ok, true);
      const code = created.room.code;
      assert.match(code, /^\d{6}$/);
      assert.equal("token" in created.room.players[0], false);
      const rb = await call(b, "join", { code, name: "Beto" }),
        rc = await call(c, "join", { code, name: "Cris" });
      assert.equal(rb.ok, true);
      assert.equal(rc.ok, true);
      assert.equal((await call(b, "start")).ok, false);
      assert.equal((await call(a, "start")).ok, true);
      assert.equal((await call(a, "start")).ok, false);
      assert.equal((await call(b, "action", { type: "begin" })).ok, false);
      assert.equal((await call(a, "action", { type: "begin" })).ok, true);
      const d = await connect();
      assert.equal(
        (await call(d, "resume", { ...created.session, token: "fake" })).ok,
        false,
      );
      assert.equal((await call(d, "join", { code, name: "Dani" })).ok, false);
      assert.equal(
        (await call(a, "action", { type: "clue", text: "primera pista" })).ok,
        true,
      );
      assert.equal(
        (await call(a, "action", { type: "clue", text: "segunda pista" })).ok,
        false,
      );
      a.disconnect();
      const reconnected = await connect("polling");
      const resumed = await call(reconnected, "resume", created.session);
      assert.equal(resumed.ok, true);
      assert.equal(resumed.room.state.clues[0].text, "primera pista");
      assert.equal(resumed.room.state.word, undefined);
      for (const x of clients) x.disconnect();
      await stop();
      await start();
      const after = await connect();
      const recovered = await call(after, "resume", created.session);
      assert.equal(recovered.ok, true);
      assert.equal(recovered.room.state.clues[0].text, "primera pista");
      assert.equal((await call(after, "close")).ok, true);
      assert.deepEqual(
        JSON.parse(fs.readFileSync(path.join(dir, "rooms.json"), "utf8")),
        {},
      );
      assert.equal((await call(after, "resume", created.session)).ok, false);
      // Exercise the same socket transport and projections for every other engine.
      for (const game of ["trivial", "cartas", "catan"]) {
        const host = await connect();
        const first = await call(host, "create", { game, name: "Ana" });
        const members = [{ socket: host, session: first.session }];
        for (const name of ["Beto", "Cris"]) {
          const socket = await connect();
          const joined = await call(socket, "join", {
            code: first.room.code,
            name,
          });
          assert.equal(joined.ok, true);
          members.push({ socket, session: joined.session });
        }
        assert.equal((await call(host, "start")).ok, true);
        const view = async (member) =>
          (await call(member.socket, "resume", member.session)).room.state;
        let state = await view(members[0]);
        if (game === "trivial") {
          assert.equal(
            (await call(members[1].socket, "action", { type: "roll" })).ok,
            false,
          );
          assert.equal((await call(host, "action", { type: "roll" })).ok, true);
          state = await view(members[0]);
          assert.equal(
            (
              await call(host, "action", {
                type: "move",
                node: state.targets[0],
              })
            ).ok,
            true,
          );
          state = await view(members[0]);
          assert.equal(state.phase, "answer");
          assert.equal(state.question.answer, undefined);
          assert.equal(state.question.source, undefined);
          assert.equal(
            (
              await call(host, "action", {
                type: "answer",
                answer: state.question.kind === "open" ? "x" : 0,
              })
            ).ok,
            true,
          );
          assert.equal((await view(members[0])).phase, "result");
        } else if (game === "cartas") {
          assert.equal(state.phase, "setup");
          assert.equal(
            (await call(host, "action", { type: "begin", goal: 3 })).ok,
            true,
          );
          assert.equal(state.hands, undefined);
          assert.equal(state.deck, undefined);
          for (const member of members.slice(1)) {
            const privateView = await view(member);
            assert.equal(privateView.hand.length, 7);
            assert.equal(
              (
                await call(member.socket, "action", {
                  type: "submit",
                  cards: privateView.hand
                    .slice(0, privateView.pick)
                    .map((c) => c.id),
                })
              ).ok,
              true,
            );
          }
          state = await view(members[0]);
          assert.equal(state.phase, "reveal");
          assert.ok(state.responses.every((r) => r.cards === null));
          assert.equal((await call(host, "action", { type: "skip" })).ok, true);
          state = await view(members[0]);
          assert.equal(state.responses.length, 2);
          assert.equal(state.responses[0].player, undefined);
          assert.equal(
            (
              await call(host, "action", {
                type: "choose",
                id: state.responses[0].id,
              })
            ).ok,
            true,
          );
          assert.equal(
            Object.values((await view(members[0])).scores).reduce(
              (a, b) => a + b,
              0,
            ),
            1,
          );
          assert.equal((await call(host, "action", { type: "next" })).ok, true);
          assert.equal((await view(members[0])).judge, members[1].session.id);
        } else {
          assert.equal(state.deck, undefined);
          const active = members.find(
            (m) => m.session.id === state.players[state.turn].id,
          );
          const inactive = members.find((m) => m !== active);
          assert.equal(
            (
              await call(inactive.socket, "action", {
                type: "settlement",
                vertex: 0,
              })
            ).ok,
            false,
          );
          assert.equal(
            (
              await call(active.socket, "action", {
                type: "settlement",
                vertex: 0,
              })
            ).ok,
            true,
          );
          state = await view(active);
          assert.equal(state.phase, "setup-road");
          assert.equal(state.buildings[0].owner, active.session.id);
          assert.equal(
            state.players.find((p) => p.id === inactive.session.id).resources,
            undefined,
          );
        }
        assert.equal((await call(host, "close")).ok, true);
      }
      await stop();
      await start(true);
      for (const route of [
        "/.data/rooms.json",
        "/src/games/party-engine.js",
        "/src/games/trivial-questions.js",
        "/src/games/cartas-mazo.js",
        "/src/games/impostor-engine.js",
        "/server/index.js",
      ]) {
        const response = await fetch(`http://localhost:${port}${route}`);
        // Recién clonado aún no hay partidas guardadas: sale la portada.
        if (!fs.existsSync("." + route)) {
          assert.match(await response.text(), /<div id="root">/);
          continue;
        }
        assert.equal(
          response.status,
          403,
          route + " must remain server-only even in development",
        );
      }
    } finally {
      for (const socket of clients) socket.disconnect();
      await stop();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);
