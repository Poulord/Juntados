import React, { useEffect, useRef, useState } from "react";
import { Peon } from "../../home/dibujos.jsx";
import Mesa, { Hoja, colorDe, nombreDe, useCuenta } from "../mesa/Mesa.jsx";
import { suena } from "../mesa/sonido.js";
import { useDrag } from "../drag.js";
import { OBJETOS, SALAS } from "./datos.js";
import { Objeto } from "./Dibujos.jsx";
import { Cocina, Cuarto, Linterna, Maquinas, SITIOS } from "./Escenas.jsx";
import Cerca, { titulo } from "./Cerca.jsx";
import "./style.css";

const ESCENAS = {
  cocina: Cocina,
  cuarto: Cuarto,
  maquinas: Maquinas,
  linterna: Linterna,
};
const SUELTOS = ["iman", "cuerda", "lata", "abrelatas"];
const reloj = (ms) => {
  const t = Math.ceil(ms / 1000);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
};
const Candado = () => (
  <svg viewBox="0 0 20 22" aria-hidden="true" className="es-cerrojo">
    <path d="M5 10V7a5 5 0 0 1 10 0V10" fill="none" />
    <path d="M3 10H17V20H3Z" />
  </svg>
);

function Prologo({ s, manda, act }) {
  return (
    <div className="es-prologo">
      <h2>El faro de Punta Perdida</h2>
      <ol>
        <li>
          <svg viewBox="0 0 200 130" aria-hidden="true">
            <rect width="200" height="130" fill="#16304F" />
            <path
              d="M0 104q12-7 25 0t25 0 25 0 25 0 25 0 25 0 25 0 25 0V130H0Z"
              fill="#2E7DD1"
            />
            <g stroke="#17130F" strokeWidth="4" strokeLinejoin="round">
              <path d="M86 40H114L122 112H78Z" fill="#fff" />
              <path d="M83 62H117L119 80H81Z" fill="#EE4B2B" />
              <path d="M88 20H112V40H88Z" fill="#5B524A" />
              <path d="M82 20L100 6 118 20Z" fill="#EE4B2B" />
            </g>
          </svg>
          Noche de temporal. El faro se ha apagado y Anselmo, el farero, no
          aparece.
        </li>
        <li>
          <svg viewBox="0 0 200 130" aria-hidden="true">
            <rect width="200" height="130" fill="#1F5C8A" />
            <path
              d="M150 130L164 70 182 96 200 60V130ZM0 130V96L18 80 34 130Z"
              fill="#17130F"
            />
            <g stroke="#17130F" strokeWidth="4" strokeLinejoin="round">
              <path d="M44 82H128L112 108H60Z" fill="#EE4B2B" />
              <path d="M66 82V60H104V82Z" fill="#fff" />
              <path d="M84 60V40H98V60Z" fill="#FFC629" />
            </g>
          </svg>
          El Santa Rita viene hacia las rocas sin ver nada.
        </li>
        <li>
          <svg viewBox="-20 -8 200 130" aria-hidden="true">
            <rect x="-20" y="-8" width="200" height="130" fill="#FFC629" />
            {[0, 1, 2].map((i) => (
              <Peon
                key={i}
                transform={`translate(${32 + i * 48} 98)`}
                color={["#EE4B2B", "#2E7DD1", "#FF9EC4"][i]}
                cara={[3, 1, 4][i]}
              />
            ))}
          </svg>
          {s.players.length > 1 ? "Solo estáis vosotros." : "Solo estás tú."}{" "}
          Hay que encender esa luz.
        </li>
      </ol>
      <p>
        Toca todo lo que veas. Lo que alguien coge, lo tenéis todos.{" "}
        {s.minutos
          ? `Tenéis ${s.minutos} minutos.`
          : "Sin reloj: a vuestro ritmo."}
      </p>
      {manda ? (
        <button className="mz-boton" onClick={() => act({ type: "empieza" })}>
          Entrar en el faro
        </button>
      ) : (
        <p>
          <b>{nombreDe(s, s.host)} abre la puerta.</b>
        </p>
      )}
    </div>
  );
}

export default function Escape({ room, act }) {
  const s = room.state,
    id = room.me,
    fin = s.phase === "finished",
    sala = s.donde[id],
    [cerca, setCerca] = useState(null),
    [mano, setMano] = useState(null),
    [hoja, setHoja] = useState(null),
    [brilla, setBrilla] = useState(false),
    [marca, setMarca] = useState(null),
    rollo = useRef(null),
    ms = useCuenta(s.quedan, s.seq),
    atasco = useCuenta(s.atascos[cerca] ?? null, s.seq + "·" + cerca),
    Escena = ESCENAS[sala],
    solos = s.players.length === 1;
  useEffect(() => {
    setCerca(null);
    setMarca(null);
    const el = rollo.current;
    // En el móvil la sala es más ancha que la pantalla: se empieza por el centro.
    if (el) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  }, [sala, s.phase === "intro"]);
  useEffect(() => {
    if (mano && !s.inventario.includes(mano)) setMano(null);
  }, [s.seq]);
  useEffect(() => {
    if (s.last?.type !== "senala" || s.last.player === id) return;
    setMarca({ ...s.last, k: s.seq });
    const t = setTimeout(() => setMarca(null), 7000);
    return () => clearTimeout(t);
  }, [s.seq]);
  const ir = (x) => {
    setMano(null);
    if (x !== sala) act({ type: "ir", sala: x });
  };
  function usa(objeto, en) {
    setMano(null);
    if (en.startsWith("obj-")) {
      const b = en.slice(4);
      if (b !== objeto) act({ type: "combina", a: objeto, b });
    } else
      act({
        type: "usa",
        objeto,
        en: en === "lente" && objeto === "bombilla" ? "lampara" : en,
      });
  }
  function toca(x) {
    if (s.phase !== "juego") return;
    if (mano) return usa(mano, x);
    suena.toque();
    if (SUELTOS.includes(x)) return act({ type: "coge", objeto: x });
    if (x === "volver") return ir(sala === "linterna" ? "maquinas" : "cocina");
    if (x === "puerta" && s.hecho.puerta) return ir("cuarto");
    if (x === "trampilla" && s.hecho.trampilla) return ir("maquinas");
    if (x === "escalera" && s.hecho.generador) return ir("linterna");
    setCerca(x);
  }
  const drag = useDrag({ onDrop: (o, zona) => zona && usa(o, zona) });
  const progreso =
    s.hasta === undefined && ms != null && s.minutos
      ? 1 - ms / (s.minutos * 60000)
      : s.hecho.senal
        ? 0
        : 0.4;
  return (
    <Mesa
      room={room}
      act={act}
      juego="escape"
      miTurno={false}
      pista={
        s.phase === "intro"
          ? "Una noche de temporal…"
          : fin
            ? s.gana
              ? "¡El faro vuelve a brillar!"
              : "Se quedó a oscuras"
            : mano
              ? `${OBJETOS[mano].nombre}: ¿dónde lo usas?`
              : SALAS[sala]
      }
      tiempo={
        ms != null &&
        !fin && (
          <span
            className={"es-reloj" + (ms < 300000 ? " es-prisa" : "")}
            role="timer"
            aria-label="Tiempo que queda"
          >
            {reloj(ms)}
          </span>
        )
      }
      botones={
        s.phase === "juego" && (
          <>
            <button
              type="button"
              onClick={() => {
                setBrilla(true);
                setTimeout(() => setBrilla(false), 2200);
              }}
            >
              Mirar
            </button>
            <button type="button" onClick={() => setHoja("pistas")}>
              Pistas
            </button>
          </>
        )
      }
      avisar={(n) => {
        const e = n.last,
          q = nombreDe(n, e?.player);
        if (e?.type === "fallo")
          return {
            texto: e.player === id ? "No es eso" : `${q} prueba… y no`,
            tono: "mal",
            sonido: "mal",
          };
        if (e?.type === "resuelto" || e?.type === "abre")
          return {
            texto: `${q} ${e.texto}`,
            tono: e.type === "abre" ? "fiesta" : "bien",
            sonido: "bien",
          };
        if (e?.type === "hallazgo")
          return { texto: `${q} ${e.texto}`, sonido: "ficha" };
        if (e?.type === "senala" && e.player !== id)
          return {
            texto: `${q}: ¡mirad esto en ${SALAS[e.sala].toLowerCase()}!`,
            sonido: "turno",
          };
        if (e?.type === "tarde") return { sonido: "boom" };
        return null;
      }}
      final={
        fin && {
          titulo: s.gana ? "¡Luz!" : "El Santa Rita pasó de largo",
          texto: s.gana
            ? `El Santa Rita vira a tiempo. Habéis tardado ${reloj(s.tardaron)}${s.pedidas ? `, con ${s.pedidas === 1 ? "una pista" : `${s.pedidas} pistas`}` : " y sin pedir pistas"}. ${s.libre ? "Fuera de tiempo, pero encendido. " : ""}¿Y Anselmo? Iba a bordo: había bajado a por sardinas.`
            : "Esta vez no ha podido ser. Las claves cambian en cada partida, así que podéis volver a intentarlo.",
          ganadores: s.gana ? s.players.map((p) => p.id) : [],
          orden: s.players.map((p) => ({ id: p.id, texto: "" })),
        }
      }
      ayuda={
        <>
          <p>
            Encended el faro antes de que el barco llegue a las rocas. Jugáis
            todos en el mismo equipo.
          </p>
          <ol>
            <li>Toca las cosas para mirarlas de cerca o cogerlas.</li>
            <li>Lo que cojáis aparece abajo, para todo el equipo.</li>
            <li>
              Toca un objeto y luego dónde usarlo. También puedes arrastrarlo.
            </li>
            <li>Dos objetos se pueden unir: toca uno y después el otro.</li>
          </ol>
          <h3>¿Atascados?</h3>
          <p>
            «Mirar» ilumina todo lo que se puede tocar. En «Pistas» hay tres
            ayudas por acertijo, de menos a más. Cada una suma un minuto a la
            marca final.
          </p>
          <p className="mz-ejemplo">
            Repartíos: cada persona puede estar en una sala distinta. «Que lo
            vean todos» señala algo a los demás.
          </p>
          {room.host === id && s.phase === "juego" && (
            <button
              className="mz-boton mz-claro"
              onClick={() => act({ type: "rendirse" })}
            >
              Dejar la misión
            </button>
          )}
        </>
      }
    >
      {s.phase === "intro" ? (
        <Prologo s={s} manda={room.host === id} act={act} />
      ) : (
        <>
          <nav className="es-salas" aria-label="Salas">
            {Object.entries(SALAS).map(([k, n]) => {
              const abierta = s.salas.includes(k);
              return (
                <button
                  key={k}
                  type="button"
                  aria-current={k === sala ? "page" : undefined}
                  disabled={!abierta}
                  onClick={() => ir(k)}
                >
                  {abierta ? n : <Candado />}
                  {!solos && (
                    <span>
                      {s.players
                        .filter((p) => s.donde[p.id] === k)
                        .map((p) => (
                          <i
                            key={p.id}
                            title={p.name}
                            style={{ background: colorDe(s, p.id) }}
                          />
                        ))}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <div
            className={
              "es-rollo" +
              (brilla ? " es-mira" : "") +
              (mano ? " es-usando" : "")
            }
            ref={rollo}
          >
            <svg viewBox="0 0 1000 640" className="es-escena" key={sala}>
              <Escena
                s={s}
                toca={toca}
                cerca={Math.max(0, Math.min(1, progreso))}
              />
              {s.players
                .filter((p) => p.id !== id && s.donde[p.id] === sala)
                .map((p, i) => (
                  <g
                    key={p.id}
                    transform={`translate(${[600, 330, 690, 250, 790][i]} 622) scale(.62)`}
                    pointerEvents="none"
                  >
                    <Peon
                      color={colorDe(s, p.id)}
                      cara={s.players.indexOf(p)}
                    />
                  </g>
                ))}
              {marca?.sala === sala && SITIOS[marca.sitio] && (
                <g
                  transform={`translate(${SITIOS[marca.sitio].join(" ")})`}
                  pointerEvents="none"
                >
                  <circle r="56" className="es-aqui" />
                </g>
              )}
            </svg>
          </div>
          <div className="es-bolsa" aria-label="Objetos del equipo">
            {s.inventario.length ? (
              s.inventario.map((o) => (
                <button
                  key={o}
                  type="button"
                  data-drop={"obj-" + o}
                  aria-pressed={mano === o}
                  aria-label={OBJETOS[o].nombre}
                  onPointerDown={(e) => drag.start(e, o)}
                  onClick={drag.tap(() => {
                    suena.toque();
                    if (mano && mano !== o) usa(mano, "obj-" + o);
                    else setMano(mano === o ? null : o);
                  })}
                >
                  <Objeto id={o} />
                </button>
              ))
            ) : (
              <p>
                {s.cogidos.length
                  ? "Mochila vacía. A mirar por ahí."
                  : "Aún no lleváis nada. Id tocando cosas."}
              </p>
            )}
            {mano && <p className="es-dice">{OBJETOS[mano].texto}</p>}
          </div>
        </>
      )}
      {drag.ghost && (
        <div
          className="mz-fantasma es-vuela"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
        >
          <Objeto id={drag.ghost.item} />
        </div>
      )}
      {cerca && s.phase === "juego" && (
        <Hoja titulo={titulo(cerca)} cerrar={() => setCerca(null)}>
          <div className="es-cerca">
            {atasco > 0 ? (
              <p className="es-atasco">
                Se ha atascado de tanto forzarlo. Vuelve en{" "}
                {Math.ceil(atasco / 1000)} s.
              </p>
            ) : (
              <Cerca id={cerca} s={s} act={act} />
            )}
            {!solos && (
              <button
                type="button"
                className="es-avisa"
                onClick={() => {
                  act({ type: "senala", sala, sitio: cerca });
                  setCerca(null);
                }}
              >
                Que lo vean todos
              </button>
            )}
          </div>
        </Hoja>
      )}
      {hoja === "pistas" && (
        <Hoja titulo="Pistas" cerrar={() => setHoja(null)}>
          <p>
            Cada pista suma un minuto a vuestra marca.{" "}
            {s.pedidas ? `Lleváis ${s.pedidas}.` : "No lleváis ninguna."}
          </p>
          <div className="es-pistas">
            {s.pedibles.map((p) => (
              <section key={p.id}>
                <h3>{p.nombre}</h3>
                {(s.ayudas[p.id] || []).map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
                {p.n < 3 && (
                  <button
                    className="mz-boton mz-claro"
                    onClick={() => act({ type: "pista", acertijo: p.id })}
                  >
                    {["Una ayudita", "Otra más clara", "Casi la solución"][p.n]}
                  </button>
                )}
              </section>
            ))}
            {!s.pedibles.length && (
              <p>
                No queda nada pendiente de lo que tenéis a la vista. Mirad qué
                objetos lleváis.
              </p>
            )}
          </div>
        </Hoja>
      )}
      {s.phase === "tarde" && (
        <div className="es-tarde" role="dialog" aria-label="Se acabó el tiempo">
          <h2>¡Se acabó el tiempo!</h2>
          <p>
            El Santa Rita ha dado media vuelta por los pelos. Podéis seguir sin
            reloj y acabar lo que empezasteis.
          </p>
          <div className="mz-fila">
            <button className="mz-boton" onClick={() => act({ type: "libre" })}>
              Seguir sin reloj
            </button>
            {room.host === id && (
              <button
                className="mz-boton mz-claro"
                onClick={() => act({ type: "rendirse" })}
              >
                Dejarlo aquí
              </button>
            )}
          </div>
        </div>
      )}
    </Mesa>
  );
}
