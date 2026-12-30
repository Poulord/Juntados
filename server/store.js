import fs from "node:fs";
import path from "node:path";
export const MAX_AGE = 24 * 60 * 60 * 1000;
// Hace sitio para una sala más: si están todas ocupadas, quita la más antigua
// que lleve media hora sin nadie. Devuelve false si no hay ninguna así.
export function hueco(rooms, max, conGente, now = Date.now()) {
  const codes = Object.keys(rooms);
  if (codes.length < max) return true;
  const libre = codes
    .filter((c) => !conGente(c) && now - rooms[c].updated > 30 * 60 * 1000)
    .sort((a, b) => rooms[a].updated - rooms[b].updated)[0];
  if (!libre) return false;
  delete rooms[libre];
  return true;
}
export function createStore(directory) {
  fs.mkdirSync(directory, { recursive: true });
  const file = path.join(directory, "rooms.json");
  let rooms = {};
  if (fs.existsSync(file)) {
    try {
      rooms = JSON.parse(fs.readFileSync(file, "utf8"));
    } catch (e) {
      throw Error("No se puede leer el guardado de salas: " + e.message);
    }
  }
  function save() {
    const temp = file + ".tmp";
    fs.writeFileSync(temp, JSON.stringify(rooms), { mode: 0o600 });
    fs.renameSync(temp, file);
  }
  function prune(now = Date.now()) {
    let changed = false;
    for (const [code, room] of Object.entries(rooms)) {
      if (
        now - room.updated > MAX_AGE ||
        (room.finishedAt && now - room.finishedAt > 120000)
      ) {
        delete rooms[code];
        changed = true;
      }
    }
    if (changed) save();
  }
  prune();
  return { rooms, save, prune };
}
