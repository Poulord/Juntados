import React, { useEffect, useRef, useState } from "react";
import Mesa, { Encaja, Hoja, nombreDe, useBorrador } from "../mesa/Mesa.jsx";
import { useDrag } from "../drag.js";
import { LAGOS, TIPOS, destinos, formacion } from "./engine.js";
import "./style.css";

const TONOS = [
  { nombre: "rojo", claro: "#EE4B2B", oscuro: "#A32A12" },
  { nombre: "azul", claro: "#2E7DD1", oscuro: "#174A86" },
];
const s2 = {
  stroke: "#17130F",
  strokeWidth: 3,
  strokeLinejoin: "round",
  strokeLinecap: "round",
};
// Un busto distinto por rango; se reconocen por el gorro aunque no se lea el número.
const GORROS = {
  10: (
    <>
      <path d="M18 25Q30 6 42 25Z" fill="#FFC629" />
      <path d="M10 26Q30 16 50 26Q30 33 10 26Z" fill="#17130F" />
      <path d="M30 10V2M26 5h8" fill="none" />
    </>
  ),
  9: (
    <>
      <path d="M16 26Q30 8 44 26Z" fill="#fff" />
      <path d="M10 27H50" />
      <path
        d="M30 9l2 5 5 0-4 3 2 5-5-3-5 3 2-5-4-3 5 0z"
        fill="#FFC629"
        strokeWidth="1.500"
      />
    </>
  ),
  8: (
    <>
      <path d="M15 26V14H45V26Z" fill="#FFC629" />
      <path d="M10 27H50" />
      <path d="M30 14V4Q38 4 36 11" fill="#EE4B2B" />
    </>
  ),
  7: (
    <>
      <path d="M14 26Q14 12 30 12T46 26Z" fill="#7F8F5A" />
      <path d="M10 27H50" />
    </>
  ),
  6: (
    <>
      <path d="M13 26L18 13H42L47 26Z" fill="#17130F" />
      <path d="M20 20H40" stroke="#FFC629" />
    </>
  ),
  5: (
    <>
      <path d="M14 26Q16 13 30 13T46 26Z" fill="#8E5BC0" />
      <path d="M46 26H54" />
    </>
  ),
  4: (
    <>
      <path d="M12 24Q28 8 48 20Q46 27 12 27Z" fill="#2FA36B" />
    </>
  ),
  3: (
    <>
      <path d="M14 27Q14 10 30 10T46 27Z" fill="#F58A1F" />
      <circle cx="30" cy="17" r="5" fill="#FFF3B0" />
    </>
  ),
  2: (
    <>
      <path d="M10 26Q30 20 50 26Q30 31 10 26Z" fill="#C98B5A" />
      <path d="M20 24Q21 11 30 13T40 24Z" fill="#C98B5A" />
    </>
  ),
  1: (
    <>
      <path d="M9 27Q30 19 51 27Q30 33 9 27Z" fill="#17130F" />
      <path d="M18 25L22 10H38L42 25Z" fill="#17130F" />
      <path d="M20 20H40" stroke="#EE4B2B" />
    </>
  ),
};
export function Figura({ tipo }) {
  if (tipo === "B")
    return (
      <svg viewBox="0 0 60 64" aria-hidden="true">
        <g {...s2}>
          <circle cx="29" cy="38" r="19" fill="#17130F" />
          <path
            d="M38 21Q42 10 51 14"
            fill="none"
            stroke="#C98B5A"
            strokeWidth="4"
          />
          <path
            d="M51 6l2 5 5 1-4 4 1 5-5-3-4 2 1-5-3-4 5 0z"
            fill="#FFC629"
            strokeWidth="2"
          />
        </g>
        <path
          d="M18 33Q21 25 29 25"
          fill="none"
          stroke="#fff"
          strokeWidth="3.500"
          strokeLinecap="round"
        />
      </svg>
    );
  if (tipo === "F")
    return (
      <svg viewBox="0 0 60 64" aria-hidden="true">
        <g {...s2}>
          <path d="M14 60V6" strokeWidth="5" />
          <path d="M15 8Q30 0 38 9T56 9V32Q46 40 36 32T15 32Z" fill="#FFC629" />
          <path
            d="M34 13l2 5 6 0-5 4 2 6-5-4-6 4 2-6-4-4 6 0z"
            fill="#fff"
            strokeWidth="2"
          />
        </g>
      </svg>
    );
  const n = +tipo;
  return (
    <svg viewBox="0 0 60 64" aria-hidden="true">
      <g {...s2}>
        <path d="M6 66Q8 48 24 47H36Q52 48 54 66Z" fill="#fff" />
        <path d="M22 48l8 9 8-9" fill="none" />
        <circle cx="30" cy="34" r="14" fill="#F6CBA4" />
        {n >= 7 && (
          <path
            d="M30 40Q23 36 18 41Q25 46 30 42Q35 46 42 41Q37 36 30 40Z"
            fill="#5B3A26"
            strokeWidth="2"
          />
        )}
        {n < 7 && (
          <path d="M25 41Q30 45 35 41" fill="none" strokeWidth="2.500" />
        )}
        {n === 1 && (
          <path d="M17 31H43V37Q36 39 31 34H29Q24 39 17 37Z" fill="#17130F" />
        )}
        {GORROS[tipo]}
      </g>
      {n !== 1 && (
        <g fill="#17130F">
          <circle cx="25" cy="33" r="2.200" />
          <circle cx="35" cy="33" r="2.200" />
        </g>
      )}
    </svg>
  );
}
const Dorso = () => (
  <svg viewBox="0 0 60 64" aria-hidden="true">
    <path
      d="M30 8L52 18V34Q50 52 30 60Q10 52 8 34V18Z"
      fill="none"
      stroke="#ffffff88"
      strokeWidth="4"
    />
    <path
      d="M30 20l4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z"
      fill="#ffffff88"
    />
  </svg>
);
export const Pieza = ({ f, tono, className = "" }) => (
  <span
    className={"st-pieza " + className + (f.tipo ? "" : " st-tapada")}
    style={{ "--c": tono.claro, "--o": tono.oscuro }}
  >
    {f.tipo ? <Figura tipo={f.tipo} /> : <Dorso />}
    {f.tipo && <b>{f.tipo === "B" || f.tipo === "F" ? "" : f.tipo}</b>}
  </span>
);
const nota = (f) =>
  f.tipo
    ? `${TIPOS[f.tipo].nombre}${+f.tipo ? " " + f.tipo : ""}`
    : "pieza enemiga";
const coord = (at) => "ABCDEFGHIJ"[at % 10] + (10 - Math.floor(at / 10));

function Tablero({ children }) {
  return (
    <>
      <svg viewBox="0 0 1000 1000" className="st-suelo" aria-hidden="true">
        <rect width="1000" height="1000" fill="#A8C66C" />
        {Array.from({ length: 100 }, (_, i) =>
          (i + Math.floor(i / 10)) % 2 ? (
            <rect
              key={i}
              x={(i % 10) * 100}
              y={Math.floor(i / 10) * 100}
              width="100"
              height="100"
              fill="#9ABB5C"
            />
          ) : null,
        )}
        {[200, 600].map((x) => (
          <g key={x} transform={`translate(${x} 400)`}>
            <path
              d="M22 60Q10 8 80 14T170 24Q200 70 184 130T110 188T24 168Q0 110 22 60Z"
              fill="#EBD28C"
              stroke="#17130F"
              strokeWidth="6"
            />
            <path
              d="M40 66Q32 28 86 32T158 42Q180 80 166 124T108 170T42 152Q22 108 40 66Z"
              fill="#3AA3CF"
            />
            <path
              d="M60 80q13-11 26 0t26 0M88 122q13-11 26 0t26 0"
              fill="none"
              stroke="#fff"
              strokeWidth="7"
              strokeLinecap="round"
            />
          </g>
        ))}
        {[
          [60, 440],
          [480, 540],
          [940, 470],
          [520, 430],
          [70, 560],
          [945, 575],
        ].map(([x, y], i) => (
          <path
            key={i}
            d={`M${x - 14} ${y}q4-20 6-24q3 14 8 18q3-16 8-20q0 14 6 26z`}
            fill="#4F8A3C"
          />
        ))}
      </svg>
      {children}
    </>
  );
}

function Colocar({ s, id, act, sala }) {
  const [orden, setOrden, olvida] = useBorrador(sala + "-stratego", formacion),
    [sel, setSel] = useState(null),
    tono = TONOS[s.lado],
    cambia = (a, b) => {
      const n = [...orden];
      [n[a], n[b]] = [n[b], n[a]];
      setOrden(n);
      setSel(null);
    },
    drag = useDrag({
      onDrop: (i, z) => z != null && +z !== i && cambia(i, +z),
    }),
    listo = s.listos.includes(id);
  return (
    <>
      <Encaja ratio={10 / 4.6} max={980} className="st-campamento">
        <div className="st-formar">
          {orden.map((t, i) => (
            <button
              key={i}
              data-drop={i}
              disabled={listo}
              className={sel === i ? "st-sel" : ""}
              aria-label={`${TIPOS[t].nombre}, fila ${Math.floor(i / 10) + 1}, columna ${(i % 10) + 1}`}
              onPointerDown={(e) => drag.start(e, i)}
              onClick={drag.tap(() =>
                sel == null
                  ? setSel(i)
                  : sel === i
                    ? setSel(null)
                    : cambia(sel, i),
              )}
            >
              <Pieza f={{ tipo: t }} tono={tono} />
            </button>
          ))}
        </div>
      </Encaja>
      {drag.ghost && (
        <div
          className="mz-fantasma st-arrastra"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
        >
          <Pieza f={{ tipo: orden[drag.ghost.item] }} tono={tono} />
        </div>
      )}
      <div className="mz-pie mz-fila">
        <p className="st-dice">
          {sel != null
            ? `${TIPOS[orden[sel]].nombre}. Toca otra para cambiarlas de sitio`
            : listo
              ? "Ejército formado"
              : "Arriba está el enemigo. Cambia de sitio las que quieras"}
        </p>
        {!listo && (
          <>
            <button
              className="mz-boton mz-claro"
              onClick={() => setOrden(formacion())}
            >
              Otra formación
            </button>
            <button
              className="mz-boton"
              onClick={() => {
                olvida();
                act({ type: "listo", orden });
              }}
            >
              ¡A formar!
            </button>
          </>
        )}
      </div>
    </>
  );
}
export default function Stratego({ room, act }) {
  const s = room.state,
    id = room.me,
    rival = s.players.find((p) => p.id !== id),
    mio = s.phase === "batalla" && s.turn === id,
    fin = s.phase === "finished",
    [sel, setSel] = useState(null),
    [caidas, setCaidas] = useState(false),
    [duelo, setDuelo] = useState(null),
    visto = useRef(s.seq),
    // Cada cual ve su ejército abajo.
    gira = (at) => (s.lado === 0 ? at : 99 - at),
    ficha = s.fichas.find((f) => f.id === sel),
    posibles = mio && ficha ? destinos(s.fichas, ficha) : [],
    tonoDe = (p) => TONOS[s.lados.indexOf(p)];
  useEffect(() => {
    if (visto.current === s.seq) return;
    visto.current = s.seq;
    setSel(null);
    if (!s.choque) return setDuelo(null);
    setDuelo(s.choque);
    const t = setTimeout(() => setDuelo(null), 2600);
    return () => clearTimeout(t);
  }, [s.seq]);
  const drag = useDrag({
    onDrop: (f, z) => {
      if (
        z != null &&
        destinos(
          s.fichas,
          s.fichas.find((x) => x.id === f),
        ).includes(+z)
      )
        act({ type: "mueve", ficha: f, a: +z });
      else setSel(null);
    },
  });
  function toca(at) {
    const f = s.fichas.find((x) => x.at === at);
    if (posibles.includes(at)) return act({ type: "mueve", ficha: sel, a: at });
    if (f?.lado === s.lado && mio) setSel(f.id === sel ? null : f.id);
  }
  const quedan = (lado) => 40 - s.caidas.filter((c) => c.lado === lado).length;
  return (
    <Mesa
      room={room}
      act={act}
      juego="stratego"
      miTurno={mio || (s.phase === "colocar" && !s.listos.includes(id))}
      pista={
        s.phase === "colocar"
          ? s.listos.includes(id)
            ? `${rival.name} sigue formando`
            : "Forma tu ejército en secreto"
          : fin
            ? "Batalla terminada"
            : mio
              ? ficha
                ? posibles.length
                  ? `${nota(ficha)}: elige adónde va`
                  : `${nota(ficha)}: no puede moverse`
                : "Mueve una pieza"
              : `Mueve ${rival.name}…`
      }
      esperando={
        s.phase === "colocar"
          ? s.players.filter((p) => !s.listos.includes(p.id)).map((p) => p.id)
          : [s.turn]
      }
      asientos={s.players.map((p) => ({
        id: p.id,
        color: tonoDe(p.id).claro,
        activo:
          s.phase === "colocar" ? !s.listos.includes(p.id) : s.turn === p.id,
        marca: quedan(s.lados.indexOf(p.id)),
        nota:
          s.phase === "colocar"
            ? s.listos.includes(p.id)
              ? "listo"
              : "formando"
            : "piezas en pie",
      }))}
      botones={
        s.phase !== "colocar" && (
          <button type="button" onClick={() => setCaidas(true)}>
            Bajas
          </button>
        )
      }
      avisar={(n) => {
        const e = n.last;
        if (e?.empieza)
          return {
            texto: "¡Al ataque! Empieza el rojo",
            tono: "fiesta",
            sonido: "turno",
          };
        if (e?.type === "choque") return { sonido: "boom" };
        if (e?.type === "mueve") return { sonido: "ficha" };
        return null;
      }}
      final={
        fin &&
        !duelo && {
          titulo:
            s.ganador == null
              ? "Tablas"
              : s.ganador === id
                ? "¡Victoria!"
                : `Vence ${rival.name}`,
          texto:
            s.motivo === "bandera"
              ? "La bandera ha caído."
              : "Ya no quedan piezas que puedan moverse.",
          ganadores: s.ganador ? [s.ganador] : [],
          orden: [...s.players]
            .sort((a, b) => (b.id === s.ganador) - (a.id === s.ganador))
            .map((p) => ({
              id: p.id,
              color: tonoDe(p.id).claro,
              texto: `${quedan(s.lados.indexOf(p.id))} en pie`,
            })),
        }
      }
      ayuda={
        <>
          <p>
            Captura la bandera enemiga. Tú ves tus piezas; las del rival, solo
            por detrás.
          </p>
          <ol>
            <li>Coloca tus 40 piezas. Empieza el rojo.</li>
            <li>
              En tu turno mueves una pieza una casilla, en recto. Los lagos no
              se cruzan.
            </li>
            <li>
              Si entras donde hay un enemigo, se descubren los dos y gana el
              número más alto. Con el mismo, caen ambos.
            </li>
          </ol>
          <h3>Las especiales</h3>
          <div className="st-guia">
            {[
              ["F", "Si te la quitan, pierdes. No se mueve."],
              [
                "B",
                "No se mueve y elimina a quien la ataque, menos al minador.",
              ],
              ["3", "El minador desactiva bombas."],
              [
                "2",
                "El explorador corre en recto todo lo que quiera, y puede atacar al llegar.",
              ],
              ["1", "La espía vence al mariscal solo si ataca ella."],
              ["10", "El mariscal gana a todos los demás."],
            ].map(([t, x]) => (
              <div key={t}>
                <Pieza f={{ tipo: t }} tono={TONOS[0]} />
                <p>
                  <b>{TIPOS[t].nombre}.</b> {x}
                </p>
              </div>
            ))}
          </div>
          <p>
            No puedes ir y volver entre las mismas dos casillas más de tres
            veces seguidas. Quien se quede sin movimientos, pierde.{" "}
            {s.memoria
              ? "Las piezas descubiertas se quedan a la vista."
              : "Jugáis de memoria: tras cada choque, las piezas se vuelven a tapar."}
          </p>
          <p className="mz-ejemplo">
            Una pieza que no se ha movido en toda la partida huele a bomba.
            Manda un explorador barato antes que tu general.
          </p>
        </>
      }
    >
      {s.phase === "colocar" ? (
        <Colocar s={s} id={id} act={act} sala={room.code} />
      ) : (
        <Encaja ratio={1} max={900}>
          <div className="st-tablero">
            <Tablero>
              {s.jugada &&
                [s.jugada.de, s.jugada.a].map((at) => (
                  <i
                    key={at}
                    className="st-huella"
                    style={{
                      left: (gira(at) % 10) * 10 + "%",
                      top: Math.floor(gira(at) / 10) * 10 + "%",
                    }}
                  />
                ))}
              {Array.from({ length: 100 }, (_, v) => {
                const at = gira(v),
                  f = s.fichas.find((x) => x.at === at);
                if (LAGOS.includes(at)) return null;
                return (
                  <button
                    key={v}
                    data-drop={at}
                    className={
                      "st-casilla" +
                      (posibles.includes(at) ? " st-puede" : "") +
                      (sel != null && f?.id === sel ? " st-elegida" : "")
                    }
                    style={{
                      left: (v % 10) * 10 + "%",
                      top: Math.floor(v / 10) * 10 + "%",
                    }}
                    aria-label={`${coord(v)}: ${f ? (f.lado === s.lado ? "tu " : "") + nota(f) : "vacía"}`}
                    onPointerDown={(e) => {
                      if (mio && f?.lado === s.lado) {
                        setSel(f.id);
                        drag.start(e, f.id);
                      }
                    }}
                    onClick={drag.tap(() => {
                      // El toque ya la seleccionó al apoyar el dedo.
                      if (f?.lado === s.lado) return;
                      toca(at);
                    })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toca(at);
                      }
                    }}
                  />
                );
              })}
              {s.fichas.map((f) => {
                const v = gira(f.at);
                return (
                  <span
                    key={f.id}
                    className={
                      "st-en" +
                      (drag.ghost?.item === f.id ? " st-cogida" : "") +
                      (f.lado !== s.lado && f.movida ? " st-movida" : "")
                    }
                    style={{
                      transform: `translate(${(v % 10) * 100}%, ${Math.floor(v / 10) * 100}%)`,
                      zIndex: Math.floor(v / 10) + 1,
                    }}
                  >
                    <Pieza f={f} tono={TONOS[f.lado]} />
                  </span>
                );
              })}
            </Tablero>
            {duelo && (
              <button
                type="button"
                className={
                  "st-duelo st-" +
                  duelo.r +
                  (duelo.r === "igual"
                    ? ""
                    : (duelo.lado === s.lado) === (duelo.r !== "pierde")
                      ? " st-bien"
                      : " st-mal")
                }
                onClick={() => setDuelo(null)}
              >
                <span className="st-ataca">
                  <Pieza f={{ tipo: duelo.ataca }} tono={TONOS[duelo.lado]} />
                </span>
                <b>
                  {
                    {
                      gana: `${TIPOS[duelo.ataca].nombre} vence`,
                      pierde:
                        duelo.defiende === "B"
                          ? "¡Era una bomba!"
                          : `${TIPOS[duelo.defiende].nombre} aguanta`,
                      igual: "Caen los dos",
                      bandera: "¡La bandera!",
                    }[duelo.r]
                  }
                </b>
                <span className="st-defiende">
                  <Pieza
                    f={{ tipo: duelo.defiende }}
                    tono={TONOS[1 - duelo.lado]}
                  />
                </span>
              </button>
            )}
          </div>
        </Encaja>
      )}
      {s.phase !== "colocar" &&
        [s.lado, 1 - s.lado].map((l, k) => (
          <div key={l} className={"st-lateral st-lateral-" + k}>
            <h3>{k ? rival.name : "Tus bajas"}</h3>
            <div>
              {[...s.caidas]
                .filter((c) => c.lado === l)
                .sort((a, b) => (+b.tipo || 0) - (+a.tipo || 0))
                .map((c, i) => (
                  <Pieza key={i} f={c} tono={TONOS[l]} />
                ))}
            </div>
          </div>
        ))}
      {drag.ghost && s.phase === "batalla" && (
        <div
          className="mz-fantasma st-arrastra"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
        >
          <Pieza
            f={s.fichas.find((f) => f.id === drag.ghost.item) || {}}
            tono={TONOS[s.lado]}
          />
        </div>
      )}
      {caidas && (
        <Hoja titulo="Bajas de la batalla" cerrar={() => setCaidas(false)}>
          {[s.lado, 1 - s.lado].map((l) => (
            <div key={l}>
              <h3>{l === s.lado ? "Tus bajas" : `Bajas de ${rival.name}`}</h3>
              <div className="st-bajas">
                {Object.keys(TIPOS)
                  .sort((a, b) => (+b || 0) - (+a || 0))
                  .map((t) => {
                    const n = s.caidas.filter(
                      (c) => c.lado === l && c.tipo === t,
                    ).length;
                    return (
                      <span key={t} className={n ? "" : "st-ninguna"}>
                        <Pieza f={{ tipo: t }} tono={TONOS[l]} />
                        <small>
                          {n} de {TIPOS[t].n}
                        </small>
                      </span>
                    );
                  })}
              </div>
            </div>
          ))}
        </Hoja>
      )}
    </Mesa>
  );
}
