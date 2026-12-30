import test from "node:test";
import assert from "node:assert/strict";
import { hueco } from "../server/store.js";

const MIN = 60000,
  sala = (minutos) => ({ updated: Date.now() - minutos * MIN });

test("con sitio libre no se toca ninguna sala", () => {
  const rooms = { a: sala(300) };
  assert.equal(
    hueco(rooms, 2, () => false),
    true,
  );
  assert.deepEqual(Object.keys(rooms), ["a"]);
});
test("al llenarse cae la sala vacía más antigua, nunca una con gente", () => {
  const rooms = { conGente: sala(600), vieja: sala(90), menosVieja: sala(40) };
  assert.equal(
    hueco(rooms, 3, (code) => code === "conGente"),
    true,
  );
  assert.deepEqual(Object.keys(rooms), ["conGente", "menosVieja"]);
});
test("si todas están en uso o recién dejadas no se abre otra", () => {
  const rooms = { conGente: sala(600), reciente: sala(5) };
  assert.equal(
    hueco(rooms, 2, (code) => code === "conGente"),
    false,
  );
  assert.equal(Object.keys(rooms).length, 2);
});
