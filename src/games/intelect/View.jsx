import React, { useEffect, useState } from "react";
import Mesa, { Encaja, Hoja, colorDe, nombreDe } from "../mesa/Mesa.jsx";
import { suena } from "../mesa/sonido.js";
import { useDrag } from "../drag.js";
import {
  CENTRO,
  FICHAS,
  N,
  NOMBRE_PREMIO,
  PREMIO,
  lee,
  valor,
} from "./letras.js";
import "./style.css";

const Ficha = ({ letra, comodin, className = "" }) => (
  <span
    className={
      "in-ficha " + (comodin || letra === "*" ? "in-comodin " : "") + className
    }
  >
    {letra === "*" ? (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 5L24 15 35 16 27 23 30 34 20 28 10 34 13 23 5 16 16 15Z" />
      </svg>
    ) : (
      letra
    )}
    {letra !== "*" && <small>{valor(letra, comodin)}</small>}
  </span>
);
export default function Intelect({ room, act }) {
  const s = room.state,
    id = room.me,
    fin = s.phase === "finished",
    mio = s.turn === id && s.phase === "juega",
    // El atril conserva el orden que le da cada cual.
    [orden, setOrden] = useState(() => s.atril.map((_, k) => k)),
    [puestas, setPuestas] = useState([]),
    [cogida, setCogida] = useState(null),
    [comodin, setComodin] = useState(null),
    [cambio, setCambio] = useState(null),
    [hoja, setHoja] = useState(null),
    q = (p) => nombreDe(s, p, id),
    prop = s.propuesta,
    clave = s.atril.join("");
  useEffect(() => {
    setOrden(s.atril.map((_, k) => k));
    setPuestas([]);
    setCogida(null);
    setCambio(null);
  }, [clave]);
  // Si otra persona ocupa la casilla mientras ensayas, la ficha vuelve al atril.
  useEffect(() => {
    setPuestas((l) => l.filter((f) => !s.tablero[f.i]));
  }, [s.seq]);
  const jugada = puestas.length ? lee(s.tablero, puestas) : null;
  function pon(k, i) {
    if (s.tablero[i] || s.phase === "vota" || fin) return;
    const letra = s.atril[k],
      otra = puestas.find((f) => f.i === i && f.k !== k),
      antes = puestas.find((f) => f.k === k);
    if (otra) return;
    setCogida(null);
    suena.ficha();
    if (letra === "*" && !antes) return setComodin({ k, i });
    setPuestas((l) => [
      ...l.filter((f) => f.k !== k),
      { k, i, letra: antes?.letra || letra, comodin: letra === "*" },
    ]);
  }
  const quita = (k) => {
    setPuestas((l) => l.filter((f) => f.k !== k));
    setCogida(null);
  };
  const { ghost, start, tap } = useDrag({
    onDrop(k, zona) {
      if (zona?.startsWith("c")) pon(k, +zona.slice(1));
      else if (zona === "atril") quita(k);
    },
  });
  const libres = orden.filter((k) => !puestas.some((f) => f.k === k)),
    visibles = new Map(
      (prop ? prop.puestas : puestas).map((f) => [f.i, { ...f, nueva: true }]),
    ),
    miVoto = prop?.votos[id];
  return (
    <Mesa
      room={room}
      act={act}
      juego="intelect"
      miTurno={mio || (prop && prop.por !== id && miVoto == null)}
      esperando={
        fin
          ? []
          : prop
            ? s.orden.filter((p) => p !== prop.por && prop.votos[p] == null)
            : [s.turn]
      }
      pista={
        fin
          ? "Se acabaron las fichas"
          : prop
            ? prop.por === id
              ? "La mesa decide si vale"
              : miVoto == null
                ? "¿Existe esa palabra?"
                : "Faltan votos"
            : mio
              ? s.rechazo?.por === id
                ? "No ha colado. Prueba otra"
                : Object.keys(s.tablero).length
                  ? "Forma una palabra"
                  : "Empieza cruzando la estrella"
              : `Piensa ${q(s.turn)}. Puedes ir probando`
      }
      tiempo={
        <span
          className="in-bolsa"
          aria-label={`Quedan ${s.bolsa} letras en la bolsa`}
        >
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <path d="M20 18Q4 34 8 48Q12 56 30 56T52 48Q56 34 40 18Z" />
            <path d="M18 18H42M20 18L16 6Q24 10 30 5Q36 10 44 6L40 18" />
          </svg>
          <b>{s.bolsa}</b>
        </span>
      }
      botones={
        <button type="button" onClick={() => setHoja("jugadas")}>
          Jugadas
        </button>
      }
      asientos={s.orden.map((p) => ({
        id: p,
        activo: s.turn === p,
        marca: s.puntos[p],
        nota: `${s.cuantas[p]} fichas`,
      }))}
      avisar={(n) => {
        const e = n.last;
        if (e?.type === "vale")
          return {
            texto: `¡${e.palabra}! +${e.puntos}`,
            tono: "bien",
            sonido: "bien",
          };
        if (e?.type === "tumbada")
          return {
            texto: `«${e.palabra}» no cuela`,
            tono: "mal",
            sonido: "mal",
          };
        if (e?.type === "cambia") return `${q(e.player)} cambia ${e.n}`;
        if (e?.type === "pasa") return `${q(e.player)} pasa`;
        return null;
      }}
      final={
        fin && {
          titulo:
            s.ganadores.length > 1
              ? "¡Empate de sabios!"
              : s.ganadores[0] === id
                ? "¡Qué labia!"
                : `Gana ${q(s.ganadores[0])}`,
          ganadores: s.ganadores,
          orden: [...s.orden]
            .sort((a, b) => s.puntos[b] - s.puntos[a])
            .map((p) => ({
              id: p,
              texto: `${s.puntos[p]} puntos${s.resta[p] ? ` (−${s.resta[p]} en fichas)` : ""}`,
            })),
        }
      }
      ayuda={
        <>
          <ol>
            <li>
              Arrastra letras al tablero, en una sola línea. También vale tocar
              letra y casilla.
            </li>
            <li>
              Tiene que tocar alguna palabra de la mesa. La primera pasa por la
              estrella.
            </li>
            <li>
              La mesa vota si vale. Solo se tumba si más de la mitad dice que
              no.
            </li>
            <li>Sumas las letras de todas las palabras que formes.</li>
          </ol>
          <h3>Casillas</h3>
          <div className="in-leyenda">
            {Object.entries(NOMBRE_PREMIO).map(([t, n]) => (
              <span key={t} className={"in-casilla in-" + t}>
                {n}
              </span>
            ))}
          </div>
          <p>Solo cuentan la vez que las estrenas.</p>
          <h3>Tu turno</h3>
          <p>
            Puedes formar palabra, cambiar letras (mientras queden siete en la
            bolsa) o pasar.
          </p>
          <h3>Final</h3>
          <p>
            Cuando alguien se queda sin letras y la bolsa está vacía. A cada
            cual se le restan las suyas, y quien acaba se las suma. También se
            acaba si todos pasan dos veces.
          </p>
          <p className="mz-ejemplo">
            Acordad antes de empezar si valen los plurales, los verbos
            conjugados y los nombres de pueblo.
          </p>
        </>
      }
      pie={
        !fin && (
          <div className="in-pie">
            {prop ? (
              <div className="in-voto">
                <p>
                  <b>{q(prop.por)}</b>{" "}
                  {prop.palabras.map((p) => p.texto).join(" + ")}
                  <strong>{prop.puntos}</strong>
                </p>
                {prop.por === id ? (
                  <button
                    className="mz-boton mz-claro"
                    onClick={() => act({ type: "retira" })}
                  >
                    Mejor la retiro
                  </button>
                ) : miVoto == null ? (
                  <div className="mz-fila">
                    <button
                      className="mz-boton in-si"
                      onClick={() => act({ type: "vota", si: true })}
                    >
                      Vale
                    </button>
                    <button
                      className="mz-boton in-no"
                      onClick={() => act({ type: "vota", si: false })}
                    >
                      Eso no existe
                    </button>
                  </div>
                ) : (
                  <p>Has votado {miVoto ? "que vale" : "que no"}</p>
                )}
              </div>
            ) : (
              <>
                <div className="in-atril" data-drop="atril">
                  {(cambio ? orden : libres).map((k) => (
                    <button
                      key={k}
                      type="button"
                      className={
                        cambio?.includes(k)
                          ? "in-fuera"
                          : cogida === k
                            ? "in-cogida"
                            : ""
                      }
                      aria-pressed={cambio ? cambio.includes(k) : cogida === k}
                      aria-label={
                        s.atril[k] === "*" ? "Comodín" : `Letra ${s.atril[k]}`
                      }
                      onPointerDown={(e) => !cambio && start(e, k)}
                      onClick={tap(() =>
                        cambio
                          ? setCambio((l) =>
                              l.includes(k)
                                ? l.filter((x) => x !== k)
                                : [...l, k],
                            )
                          : setCogida(cogida === k ? null : k),
                      )}
                    >
                      <Ficha letra={s.atril[k]} />
                    </button>
                  ))}
                </div>
                <div className="mz-fila">
                  {cambio ? (
                    <>
                      <button
                        className="mz-boton"
                        disabled={!cambio.length}
                        onClick={() => {
                          act({
                            type: "cambia",
                            letras: cambio.map((k) => s.atril[k]),
                          });
                          setCambio(null);
                        }}
                      >
                        {cambio.length
                          ? `Cambiar ${cambio.length}`
                          : "Marca las que cambias"}
                      </button>
                      <button
                        className="mz-boton mz-claro"
                        onClick={() => setCambio(null)}
                      >
                        Mejor no
                      </button>
                    </>
                  ) : puestas.length ? (
                    <>
                      <button
                        className="mz-boton"
                        disabled={!mio || !!jugada?.error}
                        onClick={() =>
                          act({
                            type: "pon",
                            fichas: puestas.map(({ i, letra, comodin }) => ({
                              i,
                              letra,
                              comodin,
                            })),
                          })
                        }
                      >
                        {jugada?.error || `Jugar por ${jugada.puntos}`}
                      </button>
                      <button
                        className="mz-boton mz-claro"
                        onClick={() => setPuestas([])}
                      >
                        Recoger
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="mz-boton mz-claro"
                        onClick={() => {
                          suena.toque();
                          setOrden((o) =>
                            [...o].sort(() => Math.random() - 0.5),
                          );
                        }}
                      >
                        Revolver
                      </button>
                      {mio && (
                        <>
                          <button
                            className="mz-boton mz-claro"
                            disabled={s.bolsa < 7}
                            onClick={() => setCambio([])}
                          >
                            Cambiar
                          </button>
                          <button
                            className="mz-boton mz-claro"
                            onClick={() => act({ type: "pasa" })}
                          >
                            Pasar
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )
      }
    >
      <Encaja ratio={1} max={760}>
        {(w) => (
          <div className="in-tablero" style={{ fontSize: w / N }}>
            {Array.from({ length: N * N }, (_, i) => {
              const fija = s.tablero[i],
                nueva = visibles.get(i),
                f = fija || nueva,
                premio = PREMIO[i],
                donde = `fila ${Math.floor(i / N) + 1}, columna ${(i % N) + 1}`;
              return (
                <button
                  key={i}
                  type="button"
                  data-drop={"c" + i}
                  tabIndex={cogida != null || nueva ? 0 : -1}
                  className={"in-casilla" + (premio ? " in-" + premio : "")}
                  aria-label={
                    f
                      ? `${f.letra}, ${donde}`
                      : `${NOMBRE_PREMIO[premio] || "Vacía"}, ${donde}`
                  }
                  onPointerDown={(e) => nueva && !prop && start(e, nueva.k)}
                  onClick={tap(() => {
                    if (cogida != null) pon(cogida, i);
                    else if (nueva && !prop) quita(nueva.k);
                  })}
                >
                  {f ? (
                    <Ficha
                      letra={f.letra}
                      comodin={f.comodin}
                      className={
                        nueva
                          ? "in-nueva"
                          : s.ultima.includes(i)
                            ? "in-ultima"
                            : ""
                      }
                    />
                  ) : i === CENTRO ? (
                    <svg viewBox="0 0 40 40" aria-hidden="true">
                      <path d="M20 5L24 15 35 16 27 23 30 34 20 28 10 34 13 23 5 16 16 15Z" />
                    </svg>
                  ) : (
                    premio && (
                      <span aria-hidden="true">
                        {premio[0] === "p" ? "P" : "L"}×{premio[1]}
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </div>
        )}
      </Encaja>
      {ghost && (
        <div
          className="mz-fantasma in-vuela"
          style={{ left: ghost.x, top: ghost.y }}
        >
          <Ficha
            letra={
              puestas.find((f) => f.k === ghost.item)?.letra ||
              s.atril[ghost.item]
            }
            comodin={s.atril[ghost.item] === "*"}
          />
        </div>
      )}
      {comodin && (
        <Hoja
          titulo="¿Qué letra será el comodín?"
          cerrar={() => setComodin(null)}
        >
          <div className="in-letras">
            {Object.keys(FICHAS)
              .filter((l) => l !== "*")
              .sort((a, b) => a.localeCompare(b, "es"))
              .map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => {
                    setPuestas((x) => [
                      ...x.filter((f) => f.k !== comodin.k),
                      { ...comodin, letra: l, comodin: true },
                    ]);
                    setComodin(null);
                  }}
                >
                  <Ficha letra={l} comodin />
                </button>
              ))}
          </div>
        </Hoja>
      )}
      {hoja && (
        <Hoja titulo="Palabras jugadas" cerrar={() => setHoja(null)}>
          {!s.historial.length && <p>Todavía ninguna.</p>}
          <ol className="in-historial">
            {[...s.historial].reverse().map((h, i) => (
              <li key={s.historial.length - i}>
                <i style={{ background: colorDe(s, h.por) }} />
                <span>
                  <b>{h.palabras.join(" + ")}</b> {q(h.por)}
                </span>
                <strong>{h.puntos}</strong>
              </li>
            ))}
          </ol>
        </Hoja>
      )}
    </Mesa>
  );
}
