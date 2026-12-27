import React, { useEffect, useRef, useState } from "react";
import Mesa, { Encaja, Muneco, colorDe, nombreDe } from "../mesa/Mesa.jsx";
import { tono } from "../mesa/sonido.js";
import "./style.css";

// Cuanto más tiempo lleva dando vueltas, más roja. Nunca dice cuánto falta.
const mezcla = (a, b, t) =>
  "#" +
  [1, 3, 5]
    .map((i) =>
      Math.round(
        parseInt(a.slice(i, i + 2), 16) * (1 - t) +
          parseInt(b.slice(i, i + 2), 16) * t,
      )
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
export function Patata({ calor = 0, boom }) {
  const c =
    calor < 0.5
      ? mezcla("#D9A15B", "#F58A1F", calor * 2)
      : mezcla("#F58A1F", "#E4281B", calor * 2 - 1);
  return (
    <svg viewBox="-80 -90 160 160" className="pa-patata" aria-hidden="true">
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        opacity={0.25 + calor * 0.75}
      >
        {[-30, 0, 30].map((x, i) => (
          <path
            key={x}
            className="pa-humo"
            style={{ animationDelay: -i * 0.4 + "s" }}
            d={`M${x}-52q-9-9 0-17t0-17`}
          />
        ))}
      </g>
      <g
        stroke="#17130F"
        strokeWidth="6"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d="M-56 8Q-64-30-26-42Q10-58 42-36Q72-14 58 24Q44 58 0 56Q-46 56-56 8Z"
          fill={c}
        />
        <path d="M-36-22Q-26-32-14-34" fill="none" stroke="#fff" opacity=".6" />
        <path
          d="M-40 26l7 4M40-18l6 5M28 38l8-3M-6 44l8 1"
          fill="none"
          strokeWidth="4"
        />
        {boom ? (
          <path
            d="M-26-10l12 12M-14-10l-12 12M12-10l12 12M24-10L12 2M-12 24Q0 10 14 24"
            fill="none"
          />
        ) : calor > 0.55 ? (
          <>
            <path d="M-28-14l14 6M26-14l-14 6" fill="none" />
            <circle cx="0" cy="20" r="9" fill="#17130F" />
          </>
        ) : (
          <path d="M-14 14Q0 28 14 14" fill="none" />
        )}
      </g>
      {!boom && (
        <g fill="#17130F">
          <circle cx="-19" cy="0" r="6" />
          <circle cx="19" cy="0" r="6" />
        </g>
      )}
      {calor > 0.4 && !boom && (
        <path
          d="M50-30q12 14 0 20q-12-6 0-20z"
          fill="#8FD3F4"
          stroke="#17130F"
          strokeWidth="4"
        />
      )}
    </svg>
  );
}
export default function PatataCaliente({ room, act }) {
  const s = room.state,
    id = room.me,
    mia = s.phase === "corre" && s.tiene === id,
    fin = s.phase === "finished",
    desde = useRef(0),
    clave = useRef(""),
    [, late] = useState(0),
    [frena, setFrena] = useState(false);
  if (clave.current !== s.seq) {
    clave.current = s.seq;
    desde.current = performance.now() - s.caliente;
  }
  const calor =
    s.phase === "corre"
      ? Math.min(1, (performance.now() - desde.current) / 52000)
      : fin || s.phase === "boom"
        ? 1
        : 0;
  // Tictac: cada vez más rápido según el calor, no según lo que falte.
  useEffect(() => {
    if (s.phase !== "corre") return;
    let t;
    const tic = () => {
      const c = Math.min(1, (performance.now() - desde.current) / 52000);
      tono(c > 0.7 ? 980 : 760, 40, "square", 0.05);
      late((n) => n + 1);
      t = setTimeout(tic, 900 - 620 * c);
    };
    t = setTimeout(tic, 500);
    return () => clearTimeout(t);
  }, [s.phase, s.ronda]);
  useEffect(() => {
    if (!s.quema) return setFrena(false);
    setFrena(true);
    const t = setTimeout(() => setFrena(false), s.quema + 60);
    return () => clearTimeout(t);
  }, [s.seq]);
  const n = s.orden.length,
    sitio = (p) => {
      const a =
        (2 * Math.PI * (s.orden.indexOf(p) - s.orden.indexOf(id))) / n +
        Math.PI / 2;
      return [50 + 40 * Math.cos(a), 47 + 37 * Math.sin(a)];
    },
    quien = s.phase === "corre" ? s.tiene : s.quemado,
    [px, py] = quien ? sitio(quien) : [50, 47],
    // La patata queda un poco hacia el centro, delante de quien la tiene.
    lugar =
      quien && s.phase !== "listo"
        ? [px + (50 - px) * 0.52, py + (47 - py) * 0.52]
        : [50, 47];
  return (
    <Mesa
      room={room}
      act={act}
      juego="patata"
      miTurno={mia}
      pista={
        s.phase === "listo"
          ? "La patata está en el horno"
          : fin
            ? "Se acabó la patata"
            : s.phase === "boom"
              ? s.quemado === id
                ? "¡Te ha explotado!"
                : `¡Le ha explotado a ${nombreDe(s, s.quemado)}!`
              : mia
                ? "¡La tienes tú! Acierta para pasarla"
                : `La tiene ${nombreDe(s, s.tiene)}`
      }
      esperando={s.phase === "corre" ? [s.tiene] : []}
      avisar={(x) => {
        const e = x.last;
        if (e?.type === "enciende")
          return {
            texto: `Ronda ${x.ronda}. ${e.player === id ? "¡La tienes tú!" : `Empieza ${nombreDe(x, e.player)}`}`,
            sonido: "turno",
          };
        if (e?.type === "pasa")
          return { sonido: e.a === id ? "turno" : "ficha" };
        if (e?.type === "falla")
          return e.player === id
            ? { texto: `Era: ${e.buena}`, tono: "mal", sonido: "mal" }
            : null;
        if (e?.type === "boom")
          return {
            texto: e.fuera
              ? `¡BUM! ${nombreDe(x, e.player)} queda fuera`
              : `¡BUM! ${nombreDe(x, e.player, id)}`,
            tono: "mal",
            sonido: "boom",
          };
        return null;
      }}
      final={
        fin && {
          titulo:
            s.ganadores.length > 1
              ? "¡Manos de amianto!"
              : s.ganadores[0] === id
                ? "¡Ni una quemadura!"
                : `Gana ${nombreDe(s, s.ganadores[0])}`,
          ganadores: s.ganadores,
          orden: [...s.orden]
            .sort((a, b) =>
              s.modo === "rondas"
                ? s.vidas[a] - s.vidas[b]
                : s.vidas[b] - s.vidas[a] ||
                  s.caidos.indexOf(a) - s.caidos.indexOf(b),
            )
            .filter((p, i) => i < 5 || p === id)
            .map((p) => ({
              id: p,
              texto:
                s.modo === "rondas"
                  ? `${s.vidas[p]} ${s.vidas[p] === 1 ? "explosión" : "explosiones"}`
                  : s.vidas[p]
                    ? `${s.vidas[p]} ${s.vidas[p] === 1 ? "vida" : "vidas"}`
                    : "fuera",
            })),
        }
      }
      ayuda={
        <>
          <p>La patata va pasando de mano en mano. Explota sin avisar.</p>
          <ol>
            <li>
              Si la tienes, te sale una pregunta. Acierta y pasa a la siguiente
              persona.
            </li>
            <li>Si fallas, te quemas un segundo y te cae otra pregunta.</li>
            <li>
              El reloj no se para nunca. A quien le explote,{" "}
              {s.modo === "rondas"
                ? "se apunta una explosión"
                : "pierde una vida"}
              .
            </li>
          </ol>
          <p>
            Aguanta entre 30 y 60 segundos, y nadie sabe cuánto.{" "}
            {s.modo === "rondas"
              ? "Son diez rondas y gana quien menos explosiones se lleve."
              : "Gana quien quede con vidas."}
          </p>
          <p className="mz-ejemplo">
            Que esté roja solo quiere decir que lleva rato dando vueltas. Puede
            reventar ya o aguantar cinco pases más.
          </p>
        </>
      }
      pie={
        s.phase === "listo" ? (
          <div className="mz-fila">
            {room.host === id ? (
              <button
                className="mz-boton"
                onClick={() => act({ type: "empieza" })}
              >
                Sacarla del horno
              </button>
            ) : (
              <p>{nombreDe(s, room.host)} la saca del horno.</p>
            )}
          </div>
        ) : (
          s.pregunta && (
            <div
              className={"pa-pregunta" + (mia ? " pa-mia" : "")}
              key={s.pregunta.n}
            >
              <h2>{s.pregunta.texto}</h2>
              <div className={s.pregunta.tf ? "pa-dos" : ""}>
                {s.pregunta.opciones.map((o, i) => (
                  <button
                    key={i}
                    disabled={!mia || frena}
                    onClick={() =>
                      act({ type: "responde", n: s.pregunta.n, opcion: i })
                    }
                  >
                    {o}
                  </button>
                ))}
              </div>
              {mia && (
                <button
                  type="button"
                  className="pa-paso"
                  disabled={frena}
                  onClick={() =>
                    act({ type: "responde", n: s.pregunta.n, opcion: null })
                  }
                >
                  No la sé, otra
                </button>
              )}
            </div>
          )
        )
      }
    >
      <Encaja ratio={1.5} max={860} className="pa-hueco">
        <div className="pa-corro">
          <div className="pa-mesa" />
          {s.orden.map((p) => {
            const [x, y] = sitio(p),
              fuera = s.modo === "vidas" && !s.vidas[p];
            return (
              <div
                key={p}
                className={
                  "pa-sitio" +
                  (s.tiene === p && s.phase === "corre" ? " pa-tiene" : "") +
                  (fuera ? " pa-fuera" : "")
                }
                style={{ left: x + "%", top: y + "%" }}
              >
                <Muneco
                  s={s}
                  id={p}
                  color={fuera ? "#8d8680" : colorDe(s, p)}
                />
                <b>{nombreDe(s, p, id)}</b>
                <span
                  aria-label={
                    s.modo === "rondas"
                      ? `${s.vidas[p]} explosiones`
                      : `${s.vidas[p]} vidas`
                  }
                >
                  {s.modo === "rondas"
                    ? `${s.vidas[p]} bum`
                    : Array.from({ length: s.vidas[p] }, (_, i) => (
                        <svg key={i} viewBox="0 0 20 18" aria-hidden="true">
                          <path d="M10 17C-6 6 4-3 10 4C16-3 26 6 10 17Z" />
                        </svg>
                      ))}
                </span>
              </div>
            );
          })}
          <div
            className={
              "pa-vuela" + (s.phase === "boom" || fin ? " pa-boom" : "")
            }
            style={{
              left: lugar[0] + "%",
              top: lugar[1] + "%",
              "--temblor": 0.6 - calor * 0.48 + "s",
            }}
          >
            {(s.phase === "boom" || fin) && (
              <svg
                viewBox="-100 -100 200 200"
                className="pa-estallido"
                aria-hidden="true"
              >
                <path
                  d={
                    "M" +
                    Array.from({ length: 28 }, (_, i) => {
                      const a = (i * Math.PI) / 14,
                        r = i % 2 ? 58 : 96;
                      return `${r * Math.cos(a)} ${r * Math.sin(a)}`;
                    }).join("L") +
                    "Z"
                  }
                  fill="#FFC629"
                  stroke="#17130F"
                  strokeWidth="6"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            <Patata calor={calor} boom={s.phase === "boom" || fin} />
          </div>
        </div>
      </Encaja>
    </Mesa>
  );
}
