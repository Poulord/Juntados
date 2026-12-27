// Lo que repiten los motores de los juegos nuevos. Módulo puro: sirve en servidor y pruebas.
export function assert(ok, message) {
  if (!ok) throw new Error(message);
}
export const azar = (n) => Math.floor(Math.random() * n);
export const elige = (list) => list[azar(list.length)];
export function baraja(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = azar(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const nombre = (s, id) => s.players.find((p) => p.id === id)?.name || "";
export const siguiente = (list, id) =>
  list[(list.indexOf(id) + 1) % list.length];
export const entero = (n, min, max) =>
  Number.isInteger(n) && n >= min && n <= max;

/* Envuelve las reglas de un juego.
   - acciones: { tipo(s, a, id) } modifican una copia; s.last cuenta lo ocurrido a la mesa.
   - auto(s, id): qué haría la mesa por alguien ausente (acción o null). Lo pide el anfitrión con «cover».
   - wakeAt(s) y despierta(s): juegos con reloj. */
export function motor({
  min,
  max,
  crear,
  acciones,
  proyectar,
  auto,
  wakeAt,
  despierta,
}) {
  function apply(s, a, id) {
    assert(
      typeof a?.type === "string" && Object.hasOwn(acciones, a.type),
      "Acción desconocida.",
    );
    acciones[a.type](s, a, id);
  }
  return {
    min,
    max,
    ...(wakeAt && { wakeAt }),
    create(players, options = {}) {
      assert(
        players.length >= min && players.length <= max,
        min === max
          ? `Hacen falta ${min} personas.`
          : `Pueden jugar de ${min} a ${max} personas.`,
      );
      return {
        seq: 0,
        last: null,
        host: players[0].id,
        players: players.map(({ id, name }) => ({ id, name })),
        ...crear(
          players.map((p) => p.id),
          options,
        ),
      };
    },
    reduce(original, a, id) {
      const s = structuredClone(original);
      if (a?.type === "@wake") {
        // Un despertar que llega pronto o tarde no debe romper nada.
        if (s.phase === "finished" || !despierta) return original;
        despierta(s);
        s.seq++;
        return s;
      }
      assert(
        s.players.some((p) => p.id === id),
        "No estás en esta partida.",
      );
      assert(s.phase !== "finished", "La partida ha terminado.");
      s.last = null;
      if (a?.type === "cover") {
        assert(s.host === id, "Solo el anfitrión puede hacer esto.");
        const next = auto?.(s, a.player);
        assert(next, "Ahora mismo la partida no espera a esa persona.");
        apply(s, next, a.player);
        s.last = { ...s.last, cubre: a.player };
      } else apply(s, a, id);
      s.seq++;
      return s;
    },
    project: (s, id) => proyectar(structuredClone(s), id),
  };
}
