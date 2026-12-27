// Puerta de entrada de Trivial y de Cartas contra la Humanidad.
import React from "react";
import Trivial from "./Trivial.jsx";
import Cartas from "./Cartas.jsx";

export default function PartyGames({ room, act }) {
  const s = room?.state;
  if (!s) return null;
  if (s.stale)
    return (
      <div style={{ padding: "18vh 24px", textAlign: "center" }}>
        <p>Esta partida se guardó con una versión anterior del juego.</p>
        {room.host === room.me ? (
          <button
            type="button"
            style={{ minHeight: 48, padding: "0 22px", font: "inherit" }}
            onClick={() => act({ type: "restart" })}
          >
            Empezar otra con el mismo grupo
          </button>
        ) : (
          <p>El anfitrión puede empezar otra.</p>
        )}
      </div>
    );
  return s.type === "trivial" ? (
    <Trivial room={room} act={act} />
  ) : (
    <Cartas room={room} act={act} />
  );
}
