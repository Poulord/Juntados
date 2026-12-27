// Marco de las mesas nuevas: barra, asientos, avisos del centro, ayuda y final.
// Cada juego pone sus colores con variables --mz-* en su propio style.css.
import React, { useEffect, useRef, useState } from "react";
import { Peon } from "../../home/dibujos.jsx";
import { Sheet, useSize } from "../uno/kit.jsx";
import { callado, callar, suena } from "./sonido.js";
import "./mesa.css";

export const COLORES = [
  "#EE4B2B",
  "#2E7DD1",
  "#FFC629",
  "#2FA36B",
  "#FF9EC4",
  "#8E5BC0",
  "#F58A1F",
  "#5EC8D8",
  "#B9D645",
  "#C98B5A",
  "#FFFFFF",
  "#9AA5B1",
];
export const colorDe = (s, id) =>
  COLORES[s.players.findIndex((p) => p.id === id) % COLORES.length];
export const nombreDe = (s, id, yo) =>
  id === yo ? "Tú" : s.players.find((p) => p.id === id)?.name || "";

// Avisos del centro. Los de una jugada nueva quitan los que quedaban de la anterior.
function useAvisos(ms) {
  const [lista, pon] = useState([]),
    n = useRef(0),
    ahora = lista[0];
  useEffect(() => {
    if (!ahora) return;
    const t = setTimeout(() => pon((l) => l.slice(1)), ms);
    return () => clearTimeout(t);
  }, [ahora?.key]);
  return [
    ahora,
    (l) => l.length && pon(l.map((a) => ({ ...a, key: ++n.current }))),
  ];
}
// Guarda lo que aún no se ha enviado (una colocación, por ejemplo) por si se recarga la página.
export function useBorrador(clave, crea) {
  const k = "juntamos-borrador-" + clave,
    [v, setV] = useState(() => {
      try {
        return JSON.parse(sessionStorage.getItem(k)) || crea();
      } catch {
        return crea();
      }
    });
  useEffect(() => {
    try {
      sessionStorage.setItem(k, JSON.stringify(v));
    } catch {}
  }, [v]);
  const borra = () => {
    try {
      sessionStorage.removeItem(k);
    } catch {}
  };
  return [v, setV, borra];
}

// La cara de cada persona, siempre la misma en toda la partida.
export function Muneco({ s, id, color, corona, className = "" }) {
  const i = s.players.findIndex((p) => p.id === id);
  return (
    <svg
      className={"mz-muneco " + className}
      viewBox="-38 -102 76 124"
      aria-hidden="true"
    >
      <Peon color={color || colorDe(s, id)} cara={i} corona={corona} />
    </svg>
  );
}

// El hueco disponible, con la proporción que pida el tablero.
export function Encaja({ ratio, className = "", max = 2000, children }) {
  const [ref, size] = useSize(),
    w = Math.min(size.w, size.h * ratio, max);
  return (
    <div className={"mz-hueco " + className} ref={ref}>
      {w > 0 && (
        <div className="mz-encaja" style={{ width: w, height: w / ratio }}>
          {typeof children === "function" ? children(w) : children}
        </div>
      )}
    </div>
  );
}

// `quedan` son los milisegundos que faltaban al llegar el estado: así no importa la hora del móvil.
export function useCuenta(quedan, clave) {
  const fin = useRef(0),
    antes = useRef(null),
    [, pinta] = useState(0);
  if (antes.current !== clave) {
    antes.current = clave;
    fin.current = quedan == null ? 0 : performance.now() + quedan;
  }
  useEffect(() => {
    if (quedan == null) return;
    const t = setInterval(() => pinta((n) => n + 1), 200);
    return () => clearInterval(t);
  }, [clave, quedan == null]);
  return quedan == null ? null : Math.max(0, fin.current - performance.now());
}
export function Reloj({ ms, total }) {
  const s = Math.ceil(ms / 1000),
    r = 21,
    c = 2 * Math.PI * r;
  return (
    <span
      className={"mz-reloj" + (s <= 10 ? " mz-prisa" : "")}
      role="timer"
      aria-label={`Quedan ${s} segundos`}
    >
      <svg viewBox="0 0 50 50" aria-hidden="true">
        <circle cx="25" cy="25" r={r} />
        <circle
          cx="25"
          cy="25"
          r={r}
          className="mz-aguja"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, ms / total))}
          transform="rotate(-90 25 25)"
        />
      </svg>
      <b>{s > 99 ? Math.ceil(s / 60) + "′" : s}</b>
    </span>
  );
}

export function Hoja({ titulo, cerrar, children }) {
  return (
    <Sheet title={titulo} close={cerrar} className="mz-hoja">
      {children}
    </Sheet>
  );
}

const confeti = Array.from({ length: 36 }, (_, i) => ({
  left: ((i * 37) % 100) + "%",
  background: COLORES[i % 8],
  animationDelay: (i % 12) * 0.13 + "s",
  animationDuration: 2.2 + (i % 5) * 0.4 + "s",
}));
// Final con las figuras en su podio. `orden`: [{ id, texto }] de mejor a peor.
function Final({ s, yo, titulo, texto, orden = [], ganadores = [], cerrar }) {
  return (
    <div className="mz-final" role="dialog" aria-label="Final de la partida">
      {ganadores.length > 0 && (
        <div className="mz-confeti" aria-hidden="true">
          {confeti.map((c, i) => (
            <i key={i} style={c} />
          ))}
        </div>
      )}
      <div className="mz-final-caja">
        <h2>{titulo}</h2>
        {texto && <p>{texto}</p>}
        <ul className="mz-podio">
          {orden.map((o, i) => (
            <li
              key={o.id}
              className={ganadores.includes(o.id) ? "mz-gana" : ""}
              style={{ "--alto": Math.max(8, 54 - i * 15) + "px" }}
            >
              <Muneco
                s={s}
                id={o.id}
                color={o.color}
                corona={ganadores.includes(o.id)}
              />
              <b>{nombreDe(s, o.id, yo)}</b>
              <span>{o.texto}</span>
            </li>
          ))}
        </ul>
        <button type="button" className="mz-boton" onClick={cerrar}>
          Ver la mesa
        </button>
      </div>
    </div>
  );
}

/* asientos: [{ id, marca, nota, activo, fuera, color }]
   avisar(s, antes): qué decir en el centro cuando cambia la partida. Texto, { texto, tono, sonido } o null.
   esperando: ids a los que espera la mesa; si alguno no está, el anfitrión puede jugar por él. */
export default function Mesa({
  room,
  act,
  juego,
  pista,
  miTurno,
  asientos,
  avisar,
  esperando = [],
  ayuda,
  botones,
  pie,
  final,
  tiempo,
  compacto,
  children,
}) {
  const s = room.state,
    yo = room.me,
    antes = useRef(null),
    [aviso, di] = useAvisos(1700),
    [hoja, setHoja] = useState(false),
    [mudo, setMudo] = useState(callado),
    [visto, setVisto] = useState(false),
    fin = s.phase === "finished";
  useEffect(() => {
    const old = antes.current;
    antes.current = s;
    if (!old || old.seq === s.seq) return;
    // Otra partida en la misma sala: se empieza a contar de nuevo.
    if (s.seq < old.seq) {
      setVisto(false);
      return;
    }
    const a = avisar?.(s, old);
    const lista = []
      .concat(a || [])
      .map((x) => (typeof x === "string" ? { texto: x } : x));
    di(lista.filter((x) => x.texto));
    lista.forEach((x) => suena[x.sonido]?.());
    if (fin && old.phase !== "finished") suena.gana();
  }, [s]);
  const eraMio = useRef(miTurno);
  useEffect(() => {
    if (miTurno && !eraMio.current && !fin) suena.turno();
    eraMio.current = miTurno;
  }, [miTurno]);
  const ausente = esperando.find(
    (id) => id !== yo && !room.players.find((p) => p.id === id)?.online,
  );
  return (
    <section className={`mz mz-${juego}`}>
      <div className="mz-barra">
        <p
          className={"mz-pista" + (miTurno && !fin ? " mz-tuyo" : "")}
          aria-live="polite"
        >
          {pista}
        </p>
        {tiempo}
        {!fin && ausente && room.host === yo && (
          <button
            type="button"
            onClick={() => act({ type: "cover", player: ausente })}
          >
            {nombreDe(s, ausente)} no está: seguir
          </button>
        )}
        {fin && visto && (
          <button type="button" onClick={() => setVisto(false)}>
            Resultado
          </button>
        )}
        {botones}
        <button
          type="button"
          className="mz-icono"
          aria-label={mudo ? "Activar el sonido" : "Quitar el sonido"}
          aria-pressed={mudo}
          onClick={() => {
            callar(!mudo);
            setMudo(!mudo);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9H8L13 4V20L8 15H3Z" />
            {mudo ? (
              <path d="M16 9L22 15M22 9L16 15" />
            ) : (
              <path d="M16 9Q18 12 16 15M19 6Q23 12 19 18" />
            )}
          </svg>
        </button>
        <button type="button" onClick={() => setHoja(true)}>
          Ayuda
        </button>
      </div>
      {asientos && (
        <ul className={"mz-asientos" + (compacto ? " mz-compacto" : "")}>
          {asientos.map((a) => {
            const fuera =
              room.players.find((p) => p.id === a.id)?.online === false;
            return (
              <li
                key={a.id}
                className={
                  (a.activo && !fin ? "mz-activo " : "") +
                  (a.fuera ? "mz-eliminado" : "")
                }
                style={{ "--su": a.color || colorDe(s, a.id) }}
              >
                <Muneco s={s} id={a.id} color={a.color} />
                <span>
                  <b>{nombreDe(s, a.id, yo)}</b>
                  <small>{fuera ? "sin conexión" : a.nota}</small>
                </span>
                {a.marca != null && <strong>{a.marca}</strong>}
              </li>
            );
          })}
        </ul>
      )}
      <div className="mz-centro">
        {children}
        {aviso && (
          <div
            className={"mz-aviso mz-" + (aviso.tono || "normal")}
            key={aviso.key}
            role="status"
          >
            {aviso.texto}
          </div>
        )}
      </div>
      {pie && <div className="mz-pie">{pie}</div>}
      {fin && !visto && final && (
        <Final s={s} yo={yo} {...final} cerrar={() => setVisto(true)} />
      )}
      {hoja && (
        <Hoja titulo="Cómo se juega" cerrar={() => setHoja(false)}>
          {ayuda}
        </Hoja>
      )}
    </section>
  );
}
