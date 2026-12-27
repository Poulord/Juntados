// Registro de motores. Cada juego nuevo vive en src/games/<id>/engine.js y exporta
// { min, max, create(players, options), reduce(state, action, playerId, players), project(state, playerId) }.
// Si tiene reloj, también wakeAt(state): el servidor le mandará { type: "@wake" } a esa hora.
import { createCatan, reduceCatan, projectCatan } from "./catan-engine.js";
import {
  createImpostor,
  reduceImpostor,
  projectImpostor,
} from "./impostor-engine.js";
import { createParty, reduceParty, projectParty } from "./party-engine.js";
import fs from "node:fs";

const party = (game, min, max) => ({
  min,
  max,
  create: (players) => createParty(game, players),
  reduce: reduceParty,
  project: projectParty,
});
export const engines = {
  catan: {
    min: 3,
    max: 4,
    create: (players, { goal } = {}) => createCatan(players, { goal }),
    reduce: reduceCatan,
    project: projectCatan,
  },
  impostor: {
    min: 3,
    max: 10,
    create: createImpostor,
    reduce: reduceImpostor,
    project: projectImpostor,
  },
  trivial: party("trivial", 2, 6),
  cartas: party("cartas", 3, 10),
};
for (const id of [
  "uno",
  "poker",
  "bingo",
  "mus",
  "caballos",
  "monopoly",
  "tres",
  "cuatro",
  "flota",
  "simon",
  "quien",
  "tabu",
  "patata",
  "verdad",
  "stratego",
  "cluedo",
  "intelect",
  "trenes",
  "escape",
]) {
  const file = new URL(`./${id}/engine.js`, import.meta.url);
  if (fs.existsSync(file)) engines[id] = (await import(file.href)).default;
}
