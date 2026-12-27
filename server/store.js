import fs from "node:fs";
import path from "node:path";
export const MAX_AGE = 24 * 60 * 60 * 1000;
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
