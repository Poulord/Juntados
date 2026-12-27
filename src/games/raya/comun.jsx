import { nombreDe } from "../mesa/Mesa.jsx";
export const rival = (s, id) => s.players.find((p) => p.id !== id);
export function pista(s, id, que) {
  if (s.phase === "finished") return "Serie terminada";
  if (s.phase === "pausa")
    return s.ganador
      ? s.ganador === id
        ? "Esta la ganas tú"
        : `Esta la gana ${nombreDe(s, s.ganador)}`
      : "Tablas. Nadie se la lleva";
  return s.turn === id ? `Te toca: ${que}` : `Piensa ${nombreDe(s, s.turn)}…`;
}
export function avisar(s, id) {
  const e = s.last;
  if (e?.type === "raya")
    return s.phase === "finished"
      ? null
      : e.player === id
        ? { texto: "¡Raya! Es tuya", tono: "bien", sonido: "bien" }
        : {
            texto: `Raya de ${nombreDe(s, e.player)}`,
            tono: "mal",
            sonido: "mal",
          };
  if (e?.type === "tablas") return { texto: "¡Tablas!", sonido: "mal" };
  if (e?.type === "otra")
    return `Partida ${s.partida}. ${s.turn === id ? "Empiezas tú" : `Empieza ${nombreDe(s, s.turn)}`}`;
  return e?.type === "pon" ? { sonido: "ficha" } : null;
}
export function final(s, id, texto, tono) {
  const orden = [...s.players].sort((a, b) => s.puntos[b.id] - s.puntos[a.id]),
    igual = s.puntos[orden[0].id] === s.puntos[orden[1].id];
  return {
    titulo: igual
      ? "Empate"
      : orden[0].id === id
        ? "¡Has ganado!"
        : `Gana ${orden[0].name}`,
    texto: igual ? "Ni para ti ni para mí." : null,
    ganadores: igual ? orden.map((p) => p.id) : [orden[0].id],
    orden: orden.map((p) => ({
      id: p.id,
      color: tono?.(p.id),
      texto: texto(s.puntos[p.id]),
    })),
  };
}
