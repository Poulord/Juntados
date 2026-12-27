import React from "react";
import Invite from "../Invite.jsx";
import Tapa from "./tapas.jsx";
import { aforo } from "../catalog.js";
import { Peon, colores } from "./dibujos.jsx";

export default function Sala({
  room,
  game,
  origin,
  connected,
  busy,
  notify,
  onStart,
  onOption,
  onLeave,
  onClose,
}) {
  const [min, max] = aforo(game) || [1, Infinity],
    n = room.players.length,
    faltan = Math.max(0, min - n),
    manda = room.host === room.me,
    anfitrion = room.players.find((p) => p.id === room.host)?.name || "Alguien";
  const huecos = Math.max(faltan, n < max && n >= min ? 1 : 0);
  const estado = faltan
    ? faltan === 1
      ? "Falta una persona para poder empezar"
      : `Faltan ${faltan} personas para poder empezar`
    : n >= max
      ? "Mesa llena"
      : max === Infinity
        ? "Ya podéis empezar"
        : `Ya podéis empezar. ${max - n === 1 ? "Cabe una persona más" : `Caben ${max - n} más`}`;
  return (
    <div className={manda ? "sala" : "sala invitado"}>
      <div className="room-header">
        <div className="sala-caja">
          <Tapa id={room.game} />
        </div>
        <div>
          <p className="sala-juego">
            {game?.name}
            {!connected && <span role="status"> · Reconectando…</span>}
          </p>
          <h1>
            <span className="sala-sala">Sala </span>
            <span className="room-code">{room.code}</span>
          </h1>
        </div>
        <button
          className="button ghost"
          onClick={manda ? onClose : onLeave}
          disabled={!manda && busy}
        >
          {manda ? "Cerrar la sala" : "Salir"}
        </button>
      </div>
      <Invite code={room.code} origin={origin} notify={notify} />
      <section className="llegada" aria-labelledby="llegada-titulo">
        <h2 id="llegada-titulo" role="status">
          {estado}
        </h2>
        <ul className="fichas">
          {room.players.map((p, i) => (
            <li key={p.id} className={p.online ? "" : "ausente"}>
              <svg viewBox="-38 -102 76 124" aria-hidden="true">
                <Peon
                  color={colores[i % colores.length]}
                  cara={i}
                  corona={p.id === room.host}
                />
              </svg>
              <strong>{p.name}</strong>
              <span>
                {[
                  p.id === room.me && "tú",
                  p.id === room.host && "anfitrión",
                  !p.online && "sin conexión",
                ]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </li>
          ))}
          {Array.from({ length: huecos }, (_, i) => (
            <li key={"hueco" + i} className="hueco">
              <svg viewBox="-38 -102 76 124" aria-hidden="true">
                <path d="M-13-34C-13-20-29-10-29 8H-34V19H34V8H29C29-10 13-20 13-37A23 23 0 1 0-13-37Z" />
              </svg>
              <span>{faltan ? "falta" : "por si viene alguien"}</span>
            </li>
          ))}
        </ul>
        {game?.opciones && (
          <div className="ajustes">
            {game.opciones.map((o) => (
              <div key={o.id} role="group" aria-label={o.nombre}>
                <b>{o.nombre}</b>
                <span>
                  {o.valores.map(([v, texto]) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={room.options?.[o.id] === v}
                      disabled={!manda || busy}
                      onClick={() => onOption(o.id, v)}
                    >
                      {texto}
                    </button>
                  ))}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="salida">
          {manda ? (
            <>
              <button
                className="button primary grande"
                disabled={busy || !connected || faltan > 0}
                aria-describedby="motivo"
                onClick={onStart}
              >
                Empezar
              </button>
              <p id="motivo">
                {!connected
                  ? "Sin conexión. En cuanto vuelva, podrás empezar."
                  : faltan
                    ? `Hacen falta ${min} como mínimo y ${n === 1 ? "de momento solo estás tú" : `sois ${n}`}.`
                    : "Una vez empezada, ya no entra nadie más."}
              </p>
            </>
          ) : (
            <p className="espera" role="status">
              {faltan
                ? `Cuando estéis todos, ${anfitrion} dará la salida.`
                : `Esperando a que ${anfitrion} le dé a empezar.`}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
