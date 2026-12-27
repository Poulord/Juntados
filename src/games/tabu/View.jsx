import React from "react";
import Mesa, { Muneco, Reloj, nombreDe, useCuenta } from "../mesa/Mesa.jsx";
import "./style.css";

export const EQUIPOS = [
  { nombre: "Los Loros", color: "#2FA36B" },
  { nombre: "Las Cotorras", color: "#EE4B2B" },
];
const Loro = ({ color, abierto }) => (
  <svg viewBox="0 0 120 130" className="tb-loro" aria-hidden="true">
    <g
      stroke="#17130F"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M44 104L30 127M58 108L52 128" fill="none" />
      <path d="M22 60Q10 100 34 124Q40 96 52 88Z" fill="#2E7DD1" />
      <path
        d="M30 48Q30 10 64 10Q98 12 96 50Q94 104 54 110Q28 100 30 48Z"
        fill={color}
      />
      <path d="M38 56Q62 60 62 82Q58 98 48 102Q32 86 38 56Z" fill="#FFC629" />
      <path d="M50 12Q42 0 34 6Q42 8 42 18M60 10Q56-4 46 0" fill="none" />
      <circle cx="74" cy="36" r="13" fill="#fff" />
      <path d="M90 34Q116 32 112 58Q104 50 90 50Z" fill="#17130F" />
      <path
        d={
          abierto
            ? "M88 58Q104 60 102 72Q90 72 84 62Z"
            : "M88 50Q104 50 104 60Q94 62 86 56Z"
        }
        fill="#17130F"
      />
    </g>
    <circle cx="77" cy="36" r="5" fill="#17130F" />
  </svg>
);
export default function Tabu({ room, act }) {
  const s = room.state,
    id = room.me,
    explico = s.explica === id,
    miTurno = s.miEquipo === s.turno,
    fin = s.phase === "finished",
    ms = useCuenta(s.quedan, s.numero + s.phase),
    quien = nombreDe(s, s.explica, id);
  const pista = {
    equipos: "Elegid equipo",
    listo: explico ? "Explicas tú. ¿Lista la voz?" : `Va a explicar ${quien}`,
    corre: explico
      ? "¡Explica sin decir las de abajo!"
      : miTurno
        ? `¡Adivina! Explica ${quien}`
        : `Vigila a ${quien}: si dice una, ¡tabú!`,
    resumen: "Se acabó el tiempo",
    finished: "Fin de la partida",
  }[s.phase];
  const marcador = s.phase !== "equipos" && (
    <div className="tb-marcador">
      {EQUIPOS.map((e, i) => (
        <div
          key={i}
          className={!fin && s.turno === i ? "tb-va" : ""}
          style={{ "--eq": e.color }}
        >
          <Loro
            color={e.color}
            abierto={s.phase === "corre" && s.turno === i}
          />
          <span>
            <b>{e.nombre}</b>
            <small>
              {s.equipos[i].map((p) => nombreDe(s, p, id)).join(", ")}
            </small>
          </span>
          <strong>{s.puntos[i]}</strong>
        </div>
      ))}
    </div>
  );
  return (
    <Mesa
      room={room}
      act={act}
      juego="tabu"
      miTurno={explico || (s.phase === "corre" && miTurno)}
      pista={pista}
      tiempo={ms != null && <Reloj ms={ms} total={s.segundos * 1000} />}
      esperando={s.phase === "listo" ? [s.explica] : []}
      avisar={(n) => {
        const e = n.last;
        if (e?.type === "acierto")
          return { texto: `¡${e.palabra}!`, tono: "bien", sonido: "bien" };
        if (e?.type === "tabu")
          return { texto: "¡TABÚ!", tono: "mal", sonido: "mal" };
        if (e?.type === "paso")
          return { texto: `Pasa: ${e.palabra}`, sonido: "toque" };
        if (e?.type === "tiempo")
          return { texto: "¡Tiempo!", tono: "fiesta", sonido: "boom" };
        if (n.phase === "listo" && n.prorroga) return "Empate: ¡otra ronda!";
        return null;
      }}
      final={
        fin && {
          titulo: `¡Ganan ${EQUIPOS[s.ganador].nombre}!`,
          texto: `${s.puntos[s.ganador]} a ${s.puntos[1 - s.ganador]}`,
          ganadores: s.equipos[s.ganador],
          orden: [...s.equipos[s.ganador], ...s.equipos[1 - s.ganador]]
            .slice(0, 8)
            .map((p) => {
              const e = s.equipos[0].includes(p) ? 0 : 1;
              return {
                id: p,
                color: EQUIPOS[e].color,
                texto: EQUIPOS[e].nombre,
              };
            }),
        }
      }
      ayuda={
        <>
          <p>
            Una persona explica y su equipo adivina. Hay palabras que no se
            pueden decir.
          </p>
          <ol>
            <li>
              Quien explica ve la palabra en su móvil y las prohibidas debajo.
            </li>
            <li>
              Su equipo grita respuestas. Si alguien la dice, quien explica
              pulsa «¡Acertada!».
            </li>
            <li>
              El otro equipo ve la tarjeta y vigila. Si se cuela una prohibida,
              pulsa «¡Tabú!».
            </li>
          </ol>
          <ul>
            <li>Acierto: un punto para el equipo que explica.</li>
            <li>
              Tabú: un punto para el otro equipo.{" "}
              {s.suave ? "Pasar no resta." : "Pasar, también."}
            </li>
            <li>Nada de gestos, rimas, iniciales ni trozos de la palabra.</li>
          </ul>
          <p className="mz-ejemplo">
            Para «paraguas», sin decir lluvia ni agua: «Lo llevas en la mano por
            encima de la cabeza cuando hace mal tiempo».
          </p>
        </>
      }
    >
      {marcador}
      {s.phase === "equipos" ? (
        <div className="tb-equipos">
          {EQUIPOS.map((e, i) => (
            <button
              key={i}
              style={{ "--eq": e.color }}
              onClick={() => act({ type: "cambia", equipo: i })}
              disabled={s.miEquipo === i}
            >
              <Loro color={e.color} />
              <h2>{e.nombre}</h2>
              <span className="tb-gente">
                {s.equipos[i].map((p) => (
                  <span key={p}>
                    <Muneco s={s} id={p} color={e.color} />
                    {nombreDe(s, p, id)}
                  </span>
                ))}
              </span>
              <small>
                {s.miEquipo === i ? "Este es tu equipo" : "Toca para cambiarte"}
              </small>
            </button>
          ))}
          <div className="mz-fila">
            {room.host === id ? (
              <button
                className="mz-boton"
                disabled={s.equipos.some((e) => e.length < 2)}
                onClick={() => act({ type: "empieza" })}
              >
                {s.equipos.some((e) => e.length < 2)
                  ? "Mínimo dos por equipo"
                  : "Así está bien"}
              </button>
            ) : (
              <p>Cuando estéis, {nombreDe(s, room.host)} da la salida.</p>
            )}
          </div>
        </div>
      ) : (
        <div className="tb-escena">
          {s.phase === "listo" && (
            <div
              className="tb-carta tb-dorso"
              style={{ "--eq": EQUIPOS[s.turno].color }}
            >
              <Loro color={EQUIPOS[s.turno].color} abierto />
              <h2>{explico ? "Te toca explicar" : `Explica ${quien}`}</h2>
              <p>
                {miTurno
                  ? `Adivináis vosotros. Tenéis ${s.segundos} segundos.`
                  : `Adivinan ${EQUIPOS[s.turno].nombre}. Tú vigilas las prohibidas.`}
              </p>
              {explico && (
                <button
                  className="mz-boton"
                  onClick={() => act({ type: "dale" })}
                >
                  ¡Que corra el reloj!
                </button>
              )}
            </div>
          )}
          {s.phase === "corre" &&
            (s.carta ? (
              <div
                className="tb-carta"
                key={s.carta.id}
                style={{ "--eq": EQUIPOS[s.turno].color }}
              >
                <h2>{s.carta.palabra}</h2>
                <ul>
                  {s.carta.tabu.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div
                className="tb-carta tb-dorso"
                style={{ "--eq": EQUIPOS[s.turno].color }}
              >
                <Loro color={EQUIPOS[s.turno].color} abierto />
                <h2>¡Di lo que se te ocurra!</h2>
                <p>Lo que valga lo marca {quien}.</p>
              </div>
            ))}
          {s.phase === "corre" && s.carta && (
            <div className="tb-habla" aria-hidden="true">
              <Loro color={EQUIPOS[s.turno].color} abierto />
            </div>
          )}
          {s.phase === "corre" && s.carta && (
            <div className="mz-fila">
              {explico ? (
                <>
                  <button
                    className="mz-boton mz-claro"
                    onClick={() => act({ type: "paso", carta: s.carta.id })}
                  >
                    {s.suave ? "Paso" : "Paso (+1 a ellos)"}
                  </button>
                  <button
                    className="mz-boton tb-si"
                    onClick={() => act({ type: "acierto", carta: s.carta.id })}
                  >
                    ¡Acertada!
                  </button>
                </>
              ) : (
                <button
                  className="mz-boton tb-bocina"
                  onClick={() => act({ type: "tabu", carta: s.carta.id })}
                >
                  ¡TABÚ!
                </button>
              )}
            </div>
          )}
          {["resumen", "finished"].includes(s.phase) && (
            <>
              <div
                className="tb-carta tb-dorso"
                style={{ "--eq": EQUIPOS[s.turno].color }}
              >
                <h2>
                  {((n) => `${n} ${n === 1 ? "acertada" : "acertadas"}`)(
                    s.jugadas.filter((j) => j.como === "acierto").length,
                  )}
                </h2>
                <ul className="tb-resumen">
                  {s.jugadas.map((j, i) => (
                    <li key={i} className={"tb-" + j.como}>
                      {j.palabra}
                      <small>
                        {
                          { acierto: "bien", tabu: "tabú", paso: "pasada" }[
                            j.como
                          ]
                        }
                      </small>
                    </li>
                  ))}
                  {!s.jugadas.length && <li>Ni una. Ha pasado un ángel.</li>}
                </ul>
              </div>
              {!fin && (
                <button
                  className="mz-boton"
                  onClick={() => act({ type: "sigue" })}
                >
                  Siguiente turno
                </button>
              )}
            </>
          )}
        </div>
      )}
    </Mesa>
  );
}
