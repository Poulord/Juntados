import React from "react";
import Mesa, { Encaja } from "../mesa/Mesa.jsx";
import { avisar, final, pista } from "../raya/comun.jsx";
import "./style.css";

const Aspa = () => (
  <path d="M24 25Q48 46 77 76M76 23Q53 48 25 78" pathLength="100" />
);
const Aro = () => (
  <path
    d="M55 21C32 17 19 33 21 52C22 71 36 82 54 79C74 76 82 61 79 45C76 29 66 20 47 23"
    pathLength="100"
  />
);
export default function Tres({ room, act }) {
  const s = room.state,
    id = room.me,
    mio = s.phase === "play" && s.turn === id,
    marca = (who) => (who === s.players[0].id ? <Aspa /> : <Aro />),
    clase = (who) => (who === s.players[0].id ? "tr-aspa" : "tr-aro"),
    centro = (i) => [(i % 3) * 100 + 50, Math.floor(i / 3) * 100 + 50];
  // La raya va de extremo a extremo, no por el orden en que se comprobó.
  const extremos = s.raya && [...s.raya].sort((a, b) => a - b);
  return (
    <Mesa
      room={room}
      act={act}
      juego="tres"
      miTurno={mio}
      pista={pista(s, id, "tiza en una casilla vacía")}
      esperando={s.phase === "play" ? [s.turn] : []}
      avisar={(n) => avisar(n, id)}
      asientos={s.players.map((p) => ({
        id: p.id,
        activo: s.phase === "play" && s.turn === p.id,
        marca: s.puntos[p.id],
        nota: p.id === s.players[0].id ? "juega con aspas" : "juega con aros",
      }))}
      final={final(s, id, (n) => `${n} ${n === 1 ? "punto" : "puntos"}`)}
      ayuda={
        <>
          <p>
            Pon tres marcas tuyas seguidas: en fila, en columna o en diagonal.
            Una marca puesta ya no se mueve.
          </p>
          <ul>
            <li>Ganar vale 2 puntos y empatar, 1.</li>
            <li>Cada partida la empieza una persona distinta.</li>
            <li>Si se llena la pizarra sin raya, son tablas.</li>
          </ul>
          <p className="mz-ejemplo">
            Si el otro tiene dos seguidas y el tercer hueco libre, tápalo ya. Y
            mejor aún: busca una jugada que amenace por dos sitios a la vez.
          </p>
        </>
      }
      pie={
        <div className="mz-fila tr-repisa">
          <span>
            Partida {s.partida}
            {s.serie > 1 ? ` de ${s.serie}` : ""}
          </span>
          {s.phase === "pausa" && (
            <button className="mz-boton" onClick={() => act({ type: "otra" })}>
              Borrar y otra
            </button>
          )}
          <i className="tr-tiza" />
          <i className="tr-tiza tr-rosa" />
          <i className="tr-borrador" />
        </div>
      }
    >
      <Encaja ratio={1} max={640} className="tr-pizarra">
        <svg viewBox="0 0 300 300" className="tr-tablero">
          <path
            className="tr-rejilla"
            d="M101 12Q97 150 103 289M199 10Q203 140 197 288M11 102Q150 97 289 101M12 199Q140 203 288 198"
          />
          {s.board.map((who, i) => (
            <g
              key={i}
              transform={`translate(${(i % 3) * 100} ${Math.floor(i / 3) * 100})`}
              className={who ? clase(who) : ""}
            >
              {who && marca(who)}
            </g>
          ))}
          {extremos && (
            <path
              className="tr-ganadora"
              pathLength="100"
              d={`M${centro(extremos[0])}L${centro(extremos[2])}`}
            />
          )}
        </svg>
        <div className="tr-casillas">
          {s.board.map((who, i) => (
            <button
              key={i}
              disabled={!mio || !!who}
              className={clase(id)}
              aria-label={`Fila ${Math.floor(i / 3) + 1}, columna ${(i % 3) + 1}: ${who ? (who === s.players[0].id ? "aspa" : "aro") : "vacía"}`}
              onClick={() => act({ type: "pon", casilla: i })}
            >
              {mio && !who && <svg viewBox="0 0 100 100">{marca(id)}</svg>}
            </button>
          ))}
        </div>
      </Encaja>
    </Mesa>
  );
}
