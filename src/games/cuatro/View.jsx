import React, { useState } from "react";
import Mesa, { Encaja } from "../mesa/Mesa.jsx";
import { Cara } from "../../home/dibujos.jsx";
import { caida } from "../raya/reglas.js";
import { avisar, final, pista } from "../raya/comun.jsx";
import "./style.css";

const TONOS = [
  ["#EE4B2B", "#B22F16"],
  ["#FFC629", "#CF9000"],
];
const Ficha = ({ tono, cara }) => (
  <g>
    <circle r="43" cy="3" fill={tono[1]} />
    <circle r="43" fill={tono[0]} />
    <circle r="33" fill="none" stroke={tono[1]} strokeWidth="4" />
    <path
      d="M-28-20Q-14-36 6-34"
      fill="none"
      stroke="#fff"
      strokeWidth="6"
      strokeLinecap="round"
      opacity=".6"
    />
    <g transform="translate(0 4) scale(1.35)">
      <Cara tipo={cara} />
    </g>
  </g>
);
export default function Cuatro({ room, act }) {
  const s = room.state,
    id = room.me,
    mio = s.phase === "play" && s.turn === id,
    [sobre, setSobre] = useState(null),
    n = (who) => (who === s.players[0].id ? 0 : 1);
  return (
    <Mesa
      room={room}
      act={act}
      juego="cuatro"
      miTurno={mio}
      pista={pista(s, id, "suelta la ficha en una columna")}
      esperando={s.phase === "play" ? [s.turn] : []}
      avisar={(x) => avisar(x, id)}
      asientos={s.players.map((p, i) => ({
        id: p.id,
        color: TONOS[i][0],
        activo: s.phase === "play" && s.turn === p.id,
        marca: s.puntos[p.id],
        nota: `a ${s.serie} ${s.serie === 1 ? "victoria" : "victorias"}`,
      }))}
      final={final(
        s,
        id,
        (v) => `${v} ${v === 1 ? "victoria" : "victorias"}`,
        (p) => TONOS[n(p)][0],
      )}
      ayuda={
        <>
          <p>
            Conecta cuatro fichas tuyas seguidas en horizontal, vertical o
            diagonal.
          </p>
          <ul>
            <li>La ficha cae siempre hasta el hueco libre más bajo.</li>
            <li>Una columna llena no admite más.</li>
            <li>
              Los empates no dan victoria, pero cambia quién empieza la
              siguiente.
            </li>
          </ul>
          <p className="mz-ejemplo">
            Antes de soltar, mira qué hueco dejas encima: a veces tu jugada es
            justo el escalón que le faltaba al otro.
          </p>
        </>
      }
      pie={
        s.phase === "pausa" && (
          <div className="mz-fila">
            <button className="mz-boton" onClick={() => act({ type: "otra" })}>
              Vaciar y otra
            </button>
          </div>
        )
      }
    >
      <Encaja ratio={760 / 790} max={760}>
        <svg viewBox="-30 -110 760 790" className="cu-juego" aria-hidden="true">
          <defs>
            <mask id="cu-agujeros">
              <rect x="-30" y="-10" width="760" height="640" fill="#fff" />
              {s.board.map((_, i) => (
                <circle
                  key={i}
                  cx={(i % 7) * 100 + 50}
                  cy={Math.floor(i / 7) * 100 + 50}
                  r="39"
                  fill="#000"
                />
              ))}
            </mask>
          </defs>
          <path d="M-22 40V670M722 40V670" className="cu-patas" />
          <rect x="-12" y="4" width="724" height="604" rx="26" fill="#123F78" />
          {s.board.map(
            (who, i) =>
              who && (
                <g
                  key={s.partida + "-" + i}
                  className="cu-cae"
                  style={{
                    "--desde": -(Math.floor(i / 7) * 100 + 160) + "px",
                    animationDuration: 0.25 + Math.floor(i / 7) * 0.07 + "s",
                  }}
                >
                  <g
                    transform={`translate(${(i % 7) * 100 + 50} ${Math.floor(i / 7) * 100 + 50})`}
                    className={
                      s.raya
                        ? s.raya.includes(i)
                          ? "cu-gana"
                          : "cu-apagada"
                        : ""
                    }
                  >
                    <Ficha
                      tono={TONOS[n(who)]}
                      cara={s.raya?.includes(i) ? 1 : (i * 5 + n(who)) % 6}
                    />
                    {(s.raya ? s.raya.includes(i) : s.ultima === i) && (
                      <circle r="37" className="cu-marca" />
                    )}
                  </g>
                </g>
              ),
          )}
          <g mask="url(#cu-agujeros)">
            <rect
              x="-22"
              y="0"
              width="744"
              height="620"
              rx="30"
              fill="#2E7DD1"
              stroke="#17130F"
              strokeWidth="7"
            />
            <path d="M-4 20Q0 10 14 8H686" className="cu-brillo" />
          </g>
          {s.board.map((_, i) => (
            <circle
              key={i}
              cx={(i % 7) * 100 + 50}
              cy={Math.floor(i / 7) * 100 + 50}
              r="40"
              className="cu-borde"
            />
          ))}
          {mio && sobre != null && (
            <g transform={`translate(${sobre * 100 + 50} -56)`}>
              <Ficha tono={TONOS[n(id)]} cara={3} />
            </g>
          )}
        </svg>
        <div className="cu-columnas">
          {Array.from({ length: 7 }, (_, x) => (
            <button
              key={x}
              disabled={!mio || caida(s.board, 7, 6, x) < 0}
              aria-label={`Columna ${x + 1}, ${s.board.filter((c, i) => c && i % 7 === x).length} fichas`}
              onMouseEnter={() => setSobre(x)}
              onMouseLeave={() => setSobre(null)}
              onFocus={() => setSobre(x)}
              onClick={() => act({ type: "pon", columna: x })}
            />
          ))}
        </div>
      </Encaja>
    </Mesa>
  );
}
