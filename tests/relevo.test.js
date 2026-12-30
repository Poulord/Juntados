import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { io } from "socket.io-client";

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
test(
  "si el servidor se reinicia y el anfitrión no vuelve, otra persona toma el mando",
  { timeout: 20000 },
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "juntamos-relevo-")),
      port = 43000 + Math.floor(Math.random() * 5000),
      url = `http://localhost:${port}`,
      sockets = [];
    let child;
    async function arranca() {
      child = spawn(process.execPath, ["server/index.js", "--production"], {
        env: {
          ...process.env,
          PORT: String(port),
          DATA_DIR: dir,
          HOST_GRACE_MS: "300",
        },
        stdio: "ignore",
      });
      for (let n = 0; n < 100; n++) {
        try {
          if ((await fetch(url + "/api/health")).ok) return;
        } catch {}
        await espera(60);
      }
      throw Error("El servidor no arranca");
    }
    const para = () =>
      new Promise((r) => {
        child.once("exit", r);
        child.kill();
      });
    async function entra(event, payload) {
      const s = io(url, { transports: ["websocket"], reconnection: false }),
        yo = { s };
      sockets.push(s);
      s.on("room", (room) => (yo.room = room));
      await new Promise((ok, no) => {
        s.on("connect", ok);
        s.on("connect_error", no);
      });
      const res = await s.timeout(4000).emitWithAck(event, payload);
      assert.equal(res.ok, true);
      return Object.assign(yo, { session: res.session, room: res.room });
    }
    try {
      await arranca();
      const ana = await entra("create", { game: "tres", name: "Ana" }),
        beto = await entra("join", { code: ana.session.code, name: "Beto" });
      assert.equal(beto.room.host, ana.session.id);
      for (const s of sockets) s.disconnect();
      await para();
      await arranca();
      const vuelve = await entra("resume", beto.session);
      assert.equal(vuelve.room.host, ana.session.id);
      await espera(700);
      assert.equal(vuelve.room.host, beto.session.id);
    } finally {
      for (const s of sockets) s.disconnect();
      await para();
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
);
