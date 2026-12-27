import React, { useEffect, useState } from "react";
import Mesa, { Hoja, nombreDe } from "../mesa/Mesa.jsx";
import { suena } from "../mesa/sonido.js";
import { GENTE, PREGUNTAS } from "./gente.js";
import Retrato from "./Retrato.jsx";
import "./style.css";

const grupos = [...new Set(PREGUNTAS.map((p) => p.grupo))];
export default function Quien({ room, act }) {
  const s = room.state,
    id = room.me,
    rival = s.players.find((p) => p.id !== id),
    mio = s.phase === "play" && s.turn === id,
    fin = s.phase === "finished",
    elijo = s.phase === "elegir" && s.mio == null,
    [abajo, setAbajo] = useState(s.bajados),
    [hoja, setHoja] = useState(null),
    [senala, setSenala] = useState(false),
    ultima = s.preguntas[id].at(-1),
    q = ultima && PREGUNTAS.find((p) => p.id === ultima.cual),
    // Las que ya no cuadran con la última respuesta y siguen en pie.
    sobran = q
      ? GENTE.map((p, i) => i).filter(
          (i) => q.si(GENTE[i]) !== ultima.si && !abajo.includes(i),
        )
      : [];
  useEffect(() => setAbajo(s.bajados), [s.partida, s.phase]);
  // Se baja al momento en tu pantalla y se guarda cuando dejas de tocar.
  useEffect(() => {
    if (s.phase !== "play") return;
    if (
      abajo.length === s.bajados.length &&
      abajo.every((i) => s.bajados.includes(i))
    )
      return;
    const t = setTimeout(() => act({ type: "baja", quienes: abajo }), 450);
    return () => clearTimeout(t);
  });
  function toca(i) {
    if (elijo) return setHoja({ secreto: i });
    if (s.phase !== "play") return;
    if (senala) return setHoja({ adivina: i });
    suena.ficha();
    setAbajo(abajo.includes(i) ? abajo.filter((x) => x !== i) : [...abajo, i]);
  }
  return (
    <Mesa
      room={room}
      act={act}
      juego="quien"
      miTurno={mio || elijo}
      pista={
        elijo
          ? "Elige a quién tendrá que adivinar"
          : s.phase === "elegir"
            ? `${rival.name} está eligiendo`
            : s.phase === "play"
              ? mio
                ? senala
                  ? "Toca a quien crees que es"
                  : "Pregunta o adivina"
                : `Pregunta ${rival.name}. Tú puedes bajar fichas`
              : `Era ${GENTE[s.suyo].nombre}`
      }
      esperando={
        s.phase === "elegir"
          ? s.players.filter((p) => !s.elegidos.includes(p.id)).map((p) => p.id)
          : s.phase === "play"
            ? [s.turn]
            : []
      }
      asientos={s.players.map((p) => ({
        id: p.id,
        activo:
          s.phase === "play" ? s.turn === p.id : !s.elegidos.includes(p.id),
        marca: s.puntos[p.id],
        nota:
          p.id === id
            ? `te quedan ${24 - abajo.length}`
            : `le quedan ${s.quedan[p.id]}`,
      }))}
      avisar={(n) => {
        const e = n.last;
        if (e?.empieza) return "¡A preguntar!";
        if (e?.type === "pregunta") {
          const texto = PREGUNTAS.find((x) => x.id === e.cual).texto;
          return e.player === id
            ? {
                texto: `${texto} ${e.si ? "¡Sí!" : "No"}`,
                tono: e.si ? "bien" : "mal",
                sonido: e.si ? "bien" : "mal",
              }
            : `${rival.name}: «${texto}» ${e.si ? "Sí" : "No"}`;
        }
        if (e?.type === "adivina")
          return {
            texto:
              (e.player === id ? "Dices" : rival.name + " dice") +
              ` ${GENTE[e.quien].nombre}… ` +
              (e.acierta ? "¡y sí que era!" : "y no era"),
            tono: (e.player === id) === e.acierta ? "fiesta" : "mal",
            sonido: (e.player === id) === e.acierta ? "bien" : "mal",
          };
        return null;
      }}
      final={
        fin && {
          titulo: s.ganador === id ? "¡Caso cerrado!" : `Gana ${rival.name}`,
          texto: `${rival.name} escondía a ${GENTE[s.suyo].nombre}.`,
          ganadores: [s.ganador],
          orden: [...s.players]
            .sort((a, b) => s.puntos[b.id] - s.puntos[a.id])
            .map((p) => ({ id: p.id, texto: `${s.puntos[p.id]} ganadas` })),
        }
      }
      ayuda={
        <>
          <p>
            Descubre a quién ha escondido el otro antes de que descubra al tuyo.
          </p>
          <ol>
            <li>Elige en secreto a uno de los 24.</li>
            <li>
              En tu turno, haz una pregunta de sí o no. La respuesta la da el
              juego, así que nadie se equivoca.
            </li>
            <li>
              Baja a quienes ya no cuadren, tocándolos. Otro toque los levanta.
            </li>
          </ol>
          <p>
            En vez de preguntar puedes gastar el turno en adivinar. Si aciertas,
            ganas. Si no, pierdes esa partida.
          </p>
          <p className="mz-ejemplo">
            «¿Lleva gafas?» «No.» Fuera todos los que las lleven. Las mejores
            preguntas son las que parten el grupo por la mitad.
          </p>
        </>
      }
      pie={
        <div className="qu-pie">
          <div className="qu-mio">
            {s.mio != null ? (
              <>
                <Retrato p={GENTE[s.mio]} i={s.mio} />
                <span>
                  <span className="qu-escondes">
                    Escondes a <b>{GENTE[s.mio].nombre}</b>
                  </span>
                  {q && s.phase === "play" && (
                    <span className="qu-ultima">
                      {q.corto}
                      <b className={ultima.si ? "qu-si" : ""}>
                        {ultima.si ? "Sí" : "No"}
                      </b>
                    </span>
                  )}
                </span>
              </>
            ) : (
              <span>¿A quién escondes?</span>
            )}
          </div>
          <div className="mz-fila">
            {elijo && (
              <button
                className="mz-boton mz-claro"
                onClick={() =>
                  act({
                    type: "secreto",
                    quien: Math.floor(Math.random() * 24),
                  })
                }
              >
                Uno al azar
              </button>
            )}
            {s.phase === "play" && sobran.length > 0 && (
              <button
                className="mz-boton mz-claro"
                onClick={() => {
                  suena.ficha();
                  setAbajo([...abajo, ...sobran]);
                }}
              >
                Bajar {sobran.length}
              </button>
            )}
            {mio && (
              <>
                <button
                  className="mz-boton mz-claro"
                  aria-pressed={senala}
                  onClick={() => setSenala(!senala)}
                >
                  {senala ? "Mejor no" : "Ya lo sé"}
                </button>
                <button
                  className="mz-boton"
                  onClick={() => setHoja("preguntas")}
                >
                  Preguntar
                </button>
              </>
            )}
          </div>
        </div>
      }
    >
      <ul className={"qu-tablero" + (senala && mio ? " qu-senala" : "")}>
        {GENTE.map((p, i) => {
          const baja = abajo.includes(i) && !elijo;
          return (
            <li key={p.nombre}>
              <button
                className={
                  "qu-ficha" +
                  (baja ? " qu-baja" : "") +
                  (s.suyo === i ? " qu-era" : "")
                }
                aria-label={p.nombre + (baja ? ", descartado" : "")}
                aria-pressed={baja}
                onClick={() => toca(i)}
              >
                <span className="qu-cara">
                  <Retrato p={p} i={i} />
                  <b>{p.nombre}</b>
                </span>
                <span className="qu-dorso" aria-hidden="true">
                  ?
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {s.phase === "pausa" && (
        <div className="qu-revela" role="status">
          <h2>
            {s.ganador === id
              ? "Esta la ganas tú"
              : `Esta la gana ${rival.name}`}
          </h2>
          <div>
            {[
              [`${rival.name} escondía a`, s.suyo],
              ["Tú escondías a", s.mio],
            ].map(([t, n]) => (
              <p key={t}>
                <Retrato p={GENTE[n]} i={n} />
                <span>{t}</span>
                <b>{GENTE[n].nombre}</b>
              </p>
            ))}
          </div>
          <button className="mz-boton" onClick={() => act({ type: "otra" })}>
            Otra ronda
          </button>
        </div>
      )}
      {hoja === "preguntas" && mio && (
        <Hoja titulo="¿Qué preguntas?" cerrar={() => setHoja(null)}>
          {grupos.map((g) => (
            <div key={g}>
              <h3>{g}</h3>
              <div className="qu-preguntas">
                {PREGUNTAS.filter((p) => p.grupo === g).map((p) => {
                  const hecha = s.preguntas[id].find((x) => x.cual === p.id);
                  return (
                    <button
                      key={p.id}
                      disabled={!!hecha}
                      aria-label={p.texto}
                      onClick={() => {
                        setHoja(null);
                        act({ type: "pregunta", cual: p.id });
                      }}
                    >
                      {p.corto}
                      {hecha && <small>{hecha.si ? "sí" : "no"}</small>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </Hoja>
      )}
      {hoja?.secreto != null && elijo && (
        <Hoja titulo={GENTE[hoja.secreto].nombre} cerrar={() => setHoja(null)}>
          <div className="qu-duda">
            <Retrato p={GENTE[hoja.secreto]} i={hoja.secreto} />
            <p>
              {rival.name} tendrá que adivinar que es{" "}
              {GENTE[hoja.secreto].nombre}. Después ya no se cambia.
            </p>
            <button
              className="mz-boton"
              onClick={() => {
                act({ type: "secreto", quien: hoja.secreto });
                setHoja(null);
              }}
            >
              Lo escondo
            </button>
          </div>
        </Hoja>
      )}
      {hoja?.adivina != null && mio && (
        <Hoja
          titulo={`¿Es ${GENTE[hoja.adivina].nombre}?`}
          cerrar={() => setHoja(null)}
        >
          <div className="qu-duda">
            <Retrato p={GENTE[hoja.adivina]} i={hoja.adivina} />
            <p>Si aciertas, ganas. Si no, la partida es para {rival.name}.</p>
            <button
              className="mz-boton"
              onClick={() => {
                act({ type: "adivina", quien: hoja.adivina });
                setHoja(null);
                setSenala(false);
              }}
            >
              Sí, es {GENTE[hoja.adivina].nombre}
            </button>
          </div>
        </Hoja>
      )}
    </Mesa>
  );
}
