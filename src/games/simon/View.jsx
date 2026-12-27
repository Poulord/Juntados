import React, { useEffect, useRef, useState } from "react";
import Mesa, { Encaja, Reloj, nombreDe, useCuenta } from "../mesa/Mesa.jsx";
import { tono } from "../mesa/sonido.js";
import "./style.css";

const TECLAS = [
  {
    nombre: "verde, estrella",
    color: "#1F7A4E",
    luz: "#8BF5B8",
    hz: 392,
    x: 132,
    y: 132,
  },
  {
    nombre: "rojo, corazón",
    color: "#B53419",
    luz: "#FF9A80",
    hz: 330,
    x: 368,
    y: 132,
  },
  {
    nombre: "azul, luna",
    color: "#1F5C9E",
    luz: "#9BD0FF",
    hz: 262,
    x: 132,
    y: 368,
  },
  {
    nombre: "amarillo, sol",
    color: "#C4930F",
    luz: "#FFF0A6",
    hz: 196,
    x: 368,
    y: 368,
  },
];
const DIBUJOS = [
  "M0-36L10-12L36-11L16 6L23 32L0 17L-23 32L-16 6L-36-11L-10-12Z",
  "M0 32C-46 0-34-32-14-30Q-3-29 0-16Q3-29 14-30C34-32 46 0 0 32Z",
  "M8-35A35 35 0 1 0 34 12A28 28 0 0 1 8-35Z",
  "M0-20A20 20 0 1 1-.1-20ZM-4-38h8v11h-8zM-4 27h8v11h-8zM27-4h11v8H27zM-38-4h11v8h-11zM16-22l8-8 6 6-8 8zM-30 24l8-8 6 6-8 8zM16 22l6-6 8 8-6 6zM-30-24l6-6 8 8-6 6z",
];
const PETALOS = [
  "M242 40A210 210 0 0 0 40 242H142A108 108 0 0 1 242 142Z",
  "M258 40A210 210 0 0 1 460 242H358A108 108 0 0 0 258 142Z",
  "M242 460A210 210 0 0 1 40 258H142A108 108 0 0 0 242 358Z",
  "M258 460A210 210 0 0 0 460 258H358A108 108 0 0 1 258 358Z",
];
export default function Simon({ room, act }) {
  const s = room.state,
    id = room.me,
    mio = s.turn === id,
    [luz, setLuz] = useState(null),
    // Al recargar a media ronda se sigue por donde ibas.
    [lista, setLista] = useState(() =>
      s.phase === "repite" ? s.serie.slice(0, s.pulsadas) : [],
    ),
    envio = useRef({}),
    vista = useRef(""),
    apaga = useRef(0),
    ms = useCuenta(s.phase === "repite" ? s.quedan : null, s.seq),
    fin = s.phase === "finished";
  function enciende(c, dura) {
    clearTimeout(apaga.current);
    setLuz(null);
    requestAnimationFrame(() => setLuz(c));
    tono(TECLAS[c].hz, dura, "triangle", 0.2);
    apaga.current = setTimeout(() => setLuz(null), dura * 0.8);
  }
  // La demostración: la ven y la oyen todos a la vez.
  const ronda = s.serie.length + "·" + s.tanda;
  // Entre turnos y partidas no puede quedar nada pulsado de antes.
  useEffect(() => {
    if (["mira", "repite"].includes(s.phase)) return;
    vista.current = "";
    setLista([]);
  }, [s.phase]);
  useEffect(() => {
    if (s.phase !== "mira" || vista.current === ronda) return;
    vista.current = ronda;
    setLista([]);
    s.serie.forEach((c, i) =>
      setTimeout(() => enciende(c, s.paso * 0.72), 620 + i * s.paso),
    );
  }, [ronda, s.phase]);
  // Lo que pulsa otra persona también se enciende en tu mesa.
  useEffect(() => {
    if (!mio && s.last?.color != null) enciende(s.last.color, 200);
  }, [s.seq]);
  // Se puede pulsar más deprisa de lo que contesta la red: se manda la lista hasta que cuadre.
  envio.current = { lista, s, act, mio };
  useEffect(() => {
    const t = setInterval(() => {
      const { lista, s, act, mio } = envio.current;
      if (mio && s.phase === "repite" && lista.length > s.pulsadas)
        act({ type: "pulsa", lista, ronda: s.serie.length });
    }, 90);
    return () => clearInterval(t);
  }, []);
  const libre = mio && s.phase === "repite" && lista.length < s.serie.length;
  const pulsa = (c) => {
    if (!libre) return;
    enciende(c, 220);
    setLista((l) => [...l, c]);
  };
  useEffect(() => {
    const f = (e) => {
      const c = "1234".indexOf(e.key);
      if (c >= 0) pulsa(c);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  });
  const mejor = (p) => Math.max(0, ...s.marcas[p]),
    marcado = (p) => {
      const { marca, extra } = s.final[p];
      return (
        `${marca} ${marca === 1 ? "color" : "colores"}` +
        (extra == null ? "" : ` y ${extra} en el desempate`)
      );
    };
  return (
    <Mesa
      room={room}
      act={act}
      juego="simon"
      miTurno={mio && !fin}
      compacto={s.players.length > 4}
      tiempo={
        ms != null &&
        !fin && <Reloj ms={Math.min(ms, s.limite)} total={s.limite} />
      }
      pista={
        fin
          ? "Se acabó"
          : s.phase === "listo"
            ? mio
              ? "Te toca. Dale al centro"
              : `Va ${nombreDe(s, s.turn)}`
            : s.phase === "mira"
              ? "Mira y escucha…"
              : mio
                ? "Ahora tú: repítela"
                : `Repite ${nombreDe(s, s.turn)}…`
      }
      esperando={s.phase === "listo" ? [s.turn] : []}
      asientos={s.players.map((p) => ({
        id: p.id,
        activo: s.turn === p.id,
        marca: mejor(p.id),
        nota: s.desempate
          ? s.orden.includes(p.id)
            ? "desempata"
            : ""
          : `${Math.min(s.intentos, s.marcas[p.id].length + (s.turn === p.id ? 1 : 0))} de ${s.intentos}`,
      }))}
      avisar={(n) => {
        const e = n.last;
        if (e?.type === "fallo")
          return [
            {
              texto: `${e.motivo === "tiempo" ? "¡Tiempo!" : "¡Uy, no era!"} ${e.marca} ${e.marca === 1 ? "color" : "colores"}`,
              tono: "mal",
              sonido: "mal",
            },
            e.desempate && { texto: "¡Desempate!", tono: "fiesta" },
          ].filter(Boolean);
        return null;
      }}
      final={
        fin && {
          titulo:
            s.players.length === 1
              ? `Tu marca: ${s.final[id].marca}`
              : s.ganadores.length > 1
                ? "¡Memoria compartida!"
                : s.ganadores[0] === id
                  ? "¡Qué memoria!"
                  : `Gana ${nombreDe(s, s.ganadores[0])}`,
          ganadores: s.ganadores,
          orden: [...s.players]
            .sort(
              (a, b) =>
                s.ganadores.includes(b.id) - s.ganadores.includes(a.id) ||
                s.final[b.id].marca - s.final[a.id].marca ||
                (s.final[b.id].extra ?? -1) - (s.final[a.id].extra ?? -1),
            )
            .map((p) => ({ id: p.id, texto: marcado(p.id) })),
        }
      }
      ayuda={
        <>
          <ol>
            <li>Mira qué colores se encienden y en qué orden.</li>
            <li>Repítelos desde el principio.</li>
            <li>Si aciertas, la secuencia crece un color más.</li>
          </ol>
          <p>
            Fallas si pulsas otro color o si tardas más de {s.limite / 1000}{" "}
            segundos. Cuenta la secuencia más larga que completes.
          </p>
          <p className="mz-ejemplo">
            Cada color tiene su dibujo y su nota. Mucha gente se la aprende
            tarareándola. Con teclado: 1, 2, 3 y 4.
          </p>
        </>
      }
    >
      <Encaja ratio={1} max={660}>
        <svg viewBox="0 0 500 500" className="si-juguete">
          <ellipse cx="250" cy="268" rx="240" ry="232" fill="#0b0a09" />
          <circle
            cx="250"
            cy="250"
            r="240"
            fill="#2b2622"
            stroke="#17130f"
            strokeWidth="6"
          />
          {TECLAS.map((t, i) => (
            <g
              key={i}
              role="button"
              tabIndex={libre ? 0 : -1}
              aria-label={t.nombre}
              aria-disabled={!libre}
              className={
                "si-tecla" +
                (luz === i ? " si-luz" : "") +
                (libre ? " si-libre" : "")
              }
              onPointerDown={() => pulsa(i)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pulsa(i);
                }
              }}
            >
              <path d={PETALOS[i]} fill={luz === i ? t.luz : t.color} />
              <path
                d={DIBUJOS[i]}
                className="si-dibujo"
                transform={`translate(${t.x} ${t.y}) scale(1.15)`}
              />
            </g>
          ))}
          <circle cx="250" cy="250" r="96" fill="#17130f" />
        </svg>
        <div className="si-centro">
          {s.phase === "listo" && mio ? (
            <button
              className="mz-boton"
              onClick={() => act({ type: "empieza" })}
            >
              Empezar
            </button>
          ) : (
            <>
              <b>{fin ? "Fin" : s.serie.length || "–"}</b>
              {s.phase === "repite" && (
                <span aria-hidden="true">
                  {s.serie.map((_, i) => (
                    <i
                      key={i}
                      className={
                        i < Math.max(s.pulsadas, mio ? lista.length : 0)
                          ? "si-hecho"
                          : ""
                      }
                    />
                  ))}
                </span>
              )}
            </>
          )}
        </div>
      </Encaja>
    </Mesa>
  );
}
