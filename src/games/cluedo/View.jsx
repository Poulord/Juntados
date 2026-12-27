import React, { useEffect, useMemo, useRef, useState } from "react";
import Mesa, { Encaja, Hoja, nombreDe } from "../mesa/Mesa.jsx";
import { Peon } from "../../home/dibujos.jsx";
import {
  ANCHO,
  ARMAS,
  CARTAS,
  GENTE,
  SALAS,
  alcance,
  carta,
  esPasillo,
  salaDe,
} from "./caso.js";
import { Dibujo, Naipe } from "./Dibujos.jsx";
import "./style.css";

const C = 40,
  SUELO = {
    cocina: "#F7D9A8",
    comedor: "#E9A07A",
    invernadero: "#BDE3B0",
    biblioteca: "#D8B48A",
    patio: "#CDE8EE",
    musica: "#F6B9C9",
    bodega: "#B9A99A",
    salon: "#F3C95B",
    despacho: "#A9C6E8",
  },
  genteDe = (id) => GENTE.find((g) => g.id === id);
const PASILLOS = Array.from({ length: ANCHO * ANCHO }, (_, i) => [
  i % ANCHO,
  Math.floor(i / ANCHO),
]).filter(([x, y]) => esPasillo(x, y));

function Dado({ n }) {
  const p = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  }[n];
  return (
    <svg
      viewBox="0 0 50 50"
      className="cl-dado"
      role="img"
      aria-label={`Dado: ${n}`}
    >
      <rect x="3" y="3" width="44" height="44" rx="10" />
      {p.map((k) => (
        <circle
          key={k}
          cx={12 + (k % 3) * 13}
          cy={12 + Math.floor(k / 3) * 13}
          r="4.500"
        />
      ))}
    </svg>
  );
}

function Plano({ s, id, va, ir }) {
  const activa = va && new Set(va.casillas);
  const mias = s.ficha[id];
  // Las fichas de una misma sala se reparten en fila.
  const lugar = (q) => {
    const sala = salaDe(s.sitio[q]);
    if (!sala) {
      const [x, y] = s.sitio[q].split(",").map(Number);
      return [(x + 0.5) * C, (y + 0.86) * C, 0.42];
    }
    const juntas = GENTE.filter((g) => s.sitio[g.id] === sala.id),
      i = juntas.findIndex((g) => g.id === q);
    return [
      (sala.x + 2.5) * C + (i - (juntas.length - 1) / 2) * 33,
      (sala.y + 4.75) * C,
      0.62,
    ];
  };
  // Con el dedo no se acierta en una baldosa: vale la más cercana de las posibles.
  function cerca(e) {
    if (!va) return;
    const r = e.currentTarget.getBoundingClientRect(),
      x = ((e.clientX - r.left) / r.width) * ANCHO,
      y = ((e.clientY - r.top) / r.height) * ANCHO,
      sala = SALAS.find(
        (t) => x >= t.x && y >= t.y && x < t.x + t.w && y < t.y + t.h,
      );
    if (sala) {
      if (va.salas.includes(sala.id)) ir(sala.id);
      return;
    }
    const [mejor] = va.casillas
      .map((k) => {
        const [a, b] = k.split(",").map(Number);
        return [k, Math.hypot(a + 0.5 - x, b + 0.5 - y)];
      })
      .sort((a, b) => a[1] - b[1]);
    if (mejor && mejor[1] < 1.4) ir(mejor[0]);
  }
  const tecla = (a) => ({
    role: "button",
    tabIndex: 0,
    onKeyDown: (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        ir(a);
      }
    },
  });
  return (
    <svg
      viewBox={`0 0 ${ANCHO * C} ${ANCHO * C}`}
      className="cl-plano"
      onClick={cerca}
    >
      <rect width={ANCHO * C} height={ANCHO * C} rx="14" fill="#17130F" />
      {PASILLOS.map(([x, y]) => {
        const k = `${x},${y}`,
          si = activa?.has(k);
        return (
          <rect
            key={k}
            x={x * C + 1.5}
            y={y * C + 1.5}
            width={C - 3}
            height={C - 3}
            rx="5"
            className={
              "cl-baldosa" + (si ? " cl-llega" : (x + y) % 2 ? " cl-otra" : "")
            }
            {...(si
              ? {
                  ...tecla(k),
                  "aria-label": `Pasillo, casilla ${x + 1}, ${y + 1}`,
                }
              : {})}
          />
        );
      })}
      {SALAS.map((r) => {
        const si = va?.salas.includes(r.id),
          armas = ARMAS.filter((a) => s.armas[a.id] === r.id);
        return (
          <g
            key={r.id}
            className={"cl-sala" + (si ? " cl-llega" : va ? " cl-lejos" : "")}
            {...(si
              ? { ...tecla(r.id), "aria-label": `Entrar en ${r.nombre}` }
              : {})}
          >
            <rect
              x={r.x * C + 4}
              y={r.y * C + 4}
              width={r.w * C - 8}
              height={r.h * C - 8}
              rx="12"
              fill={SUELO[r.id]}
              className="cl-suelo"
            />
            <svg x={r.x * C + 52} y={r.y * C + 36} width="96" height="96">
              <Dibujo id={r.id} />
            </svg>
            <text x={(r.x + 2.5) * C} y={r.y * C + 32} className="cl-rotulo">
              {r.nombre}
            </text>
            {armas.map((a, i) => (
              <svg
                key={a.id}
                x={r.x * C + (i % 2 ? 150 : 8)}
                y={r.y * C + 44 + Math.floor(i / 2) * 46}
                width="42"
                height="42"
              >
                <title>{a.nombre}</title>
                <Dibujo id={a.id} />
              </svg>
            ))}
            {r.pasadizo && (
              <g
                transform={`translate(${r.x * C + (r.x ? 168 : 12)} ${r.y * C + 160})`}
              >
                <title>Pasadizo a {salaDe(r.pasadizo).nombre}</title>
                <rect width="22" height="28" rx="3" fill="#17130F" />
                <path
                  d="M5 8H17M5 14H17M5 20H17"
                  stroke="#C98B5A"
                  strokeWidth="3"
                />
              </g>
            )}
            {r.puertas.map(([x, y]) => {
              // Escalón entre la sala y su baldosa.
              const h = y >= r.y && y < r.y + r.h,
                px = h ? (x < r.x ? r.x * C : (r.x + r.w) * C) : (x + 0.5) * C,
                py = h ? (y + 0.5) * C : y < r.y ? r.y * C : (r.y + r.h) * C;
              return (
                <rect
                  key={x + "," + y}
                  x={px - (h ? 6 : 15)}
                  y={py - (h ? 15 : 6)}
                  width={h ? 12 : 30}
                  height={h ? 30 : 12}
                  rx="3"
                  className="cl-puerta"
                />
              );
            })}
          </g>
        );
      })}
      {GENTE.map((g) => {
        const [x, y, e] = lugar(g.id),
          juega = s.orden.some((p) => s.ficha[p] === g.id);
        return (
          <g
            key={g.id}
            className={"cl-ficha" + (g.id === mias ? " cl-mia" : "")}
            style={{ transform: `translate(${x}px, ${y}px)` }}
            opacity={juega ? 1 : 0.75}
          >
            <title>{g.nombre}</title>
            <g transform={`scale(${e})`}>
              {g.id === mias && (
                <ellipse cx="0" cy="8" rx="40" ry="15" className="cl-foco" />
              )}
              <Peon color={g.color} cara={GENTE.indexOf(g)} />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

const SIGUE = { undefined: "x", x: "?", "?": "v", v: undefined };
const SIGNO = { x: "✕", "?": "?", v: "✓" };
function Libreta({ s, id, act }) {
  const [notas, setNotas] = useState(s.notas),
    pend = useRef(null);
  useEffect(
    () => () => {
      if (pend.current) {
        clearTimeout(pend.current.t);
        act({ type: "notas", notas: pend.current.n });
      }
    },
    [],
  );
  function marca(c, p) {
    const n = { ...notas, [c]: { ...notas[c], [p]: SIGUE[notas[c]?.[p]] } };
    setNotas(n);
    clearTimeout(pend.current?.t);
    pend.current = {
      n,
      t: setTimeout(() => {
        pend.current = null;
        act({ type: "notas", notas: n });
      }, 900),
    };
  }
  const visto = (c) => s.vistas.find((v) => v.carta === c)?.de;
  return (
    <div className="cl-libreta">
      <table>
        <thead>
          <tr>
            <th>
              <span className="cl-oculto">Carta</span>
            </th>
            {s.orden.map((p) => (
              <th key={p} title={nombreDe(s, p, id)}>
                <i style={{ background: genteDe(s.ficha[p]).color }} />
                <span>{p === id ? "Tú" : nombreDe(s, p).slice(0, 5)}</span>
              </th>
            ))}
          </tr>
        </thead>
        {[
          ["quien", "¿Quién?"],
          ["arma", "¿Con qué?"],
          ["sala", "¿Dónde?"],
        ].map(([tipo, t]) => (
          <tbody key={tipo}>
            <tr className="cl-tipo">
              <th colSpan={s.orden.length + 1}>{t}</th>
            </tr>
            {CARTAS.filter((c) => c.tipo === tipo).map((c) => {
              const mia = s.mano.includes(c.id),
                de = mia ? id : visto(c.id),
                manual = Object.values(notas[c.id] || {}).includes("v");
              return (
                <tr key={c.id} className={de || manual ? "cl-tachada" : ""}>
                  <th>
                    <Dibujo id={c.id} />
                    <span>{c.nombre}</span>
                  </th>
                  {s.orden.map((p) => {
                    const fijo = de
                        ? p === de
                          ? "v"
                          : "x"
                        : p === id
                          ? "x"
                          : null,
                      m = fijo || notas[c.id]?.[p];
                    return (
                      <td key={p}>
                        <button
                          type="button"
                          disabled={!!fijo}
                          className={
                            "cl-m-" +
                            (m === "?" ? "q" : m || "o") +
                            (fijo ? " cl-fijo" : "")
                          }
                          aria-label={`${c.nombre}, ${nombreDe(s, p, id)}: ${{ x: "no la tiene", v: "la tiene", "?": "duda" }[m] || "sin marcar"}`}
                          onClick={() => marca(c.id, p)}
                        >
                          {SIGNO[m]}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function Elegir({ s, tipo, valor, pon }) {
  return (
    <div
      className="cl-elegir"
      role="group"
      aria-label={
        { quien: "Persona", arma: "Objeto", sala: "Habitación" }[tipo]
      }
    >
      {CARTAS.filter((c) => c.tipo === tipo).map((c) => {
        const sabida =
          s.mano.includes(c.id) || s.vistas.some((v) => v.carta === c.id);
        return (
          <button
            key={c.id}
            type="button"
            aria-pressed={valor === c.id}
            className={sabida ? "cl-sabida" : ""}
            onClick={() => pon(c.id)}
          >
            <Naipe id={c.id} />
          </button>
        );
      })}
    </div>
  );
}
function Formulario({ s, sala, acusa, enviar, cerrar }) {
  const [v, setV] = useState({ sala }),
    pon = (t) => (x) => setV((o) => ({ ...o, [t]: x })),
    listo = v.quien && v.arma && v.sala;
  return (
    <Hoja
      titulo={acusa ? "Acusación final" : `Sospecha en: ${carta(sala).nombre}`}
      cerrar={cerrar}
    >
      <p>
        {acusa
          ? "Si aciertas los tres, ganas. Si fallas uno, dejas de investigar."
          : "La persona y el objeto vendrán a esta habitación. Las que ya conoces salen apagadas."}
      </p>
      <h3>¿Quién ha sido?</h3>
      <Elegir s={s} tipo="quien" valor={v.quien} pon={pon("quien")} />
      <h3>¿Con qué?</h3>
      <Elegir s={s} tipo="arma" valor={v.arma} pon={pon("arma")} />
      {acusa && (
        <>
          <h3>¿Dónde?</h3>
          <Elegir s={s} tipo="sala" valor={v.sala} pon={pon("sala")} />
        </>
      )}
      <div className="cl-enviar">
        <button
          type="button"
          className="mz-boton"
          disabled={!listo}
          onClick={() => enviar(v)}
        >
          {listo
            ? acusa
              ? `Acusar a ${carta(v.quien).nombre}`
              : "Preguntar a la mesa"
            : "Elige una de cada"}
        </button>
      </div>
    </Hoja>
  );
}
const Trio = ({ trio }) => (
  <div className="cl-trio">
    {trio.map((c) => (
      <Naipe key={c} id={c} />
    ))}
  </div>
);

export default function Cluedo({ room, act }) {
  const s = room.state,
    id = room.me,
    mio = s.turn === id,
    fin = s.phase === "finished",
    fuera = s.fallaron.includes(id),
    [hoja, setHoja] = useState(null),
    [visto, setVisto] = useState(null),
    q = (p) => nombreDe(s, p, id),
    sala = salaDe(s.sitio[s.ficha[id]]),
    enseno = s.phase === "ensena" && s.sospecha.responde === id,
    puedeSospechar =
      mio &&
      sala &&
      !s.sospecho &&
      (s.phase === "sala" || (s.phase === "tira" && s.arrastrado)),
    va = useMemo(
      () =>
        mio && s.phase === "mueve"
          ? alcance(s.sitio[s.ficha[id]], s.dados[0] + s.dados[1])
          : null,
      [s.seq],
    );
  // La carta que te enseñan se ve grande una vez.
  useEffect(() => {
    if (s.last?.type === "ensena" && s.sospecha?.por === id && s.sospecha.carta)
      setVisto(s.sospecha.carta);
  }, [s.seq]);
  useEffect(
    () => setHoja((h) => (h === "libreta" ? h : null)),
    [s.phase, s.turn],
  );
  const acciones = (
    <div className="cl-acciones">
      {enseno ? (
        <>
          <p>
            <b>{q(s.sospecha.por)}</b> sospecha. Enséñale una en secreto:
          </p>
          <div className="cl-mano">
            {s.mano
              .filter((c) => s.sospecha.trio.includes(c))
              .map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => act({ type: "ensena", carta: c })}
                >
                  <Naipe id={c} />
                </button>
              ))}
          </div>
        </>
      ) : mio && !fin ? (
        <div className="mz-fila">
          {s.phase === "tira" && (
            <button className="mz-boton" onClick={() => act({ type: "tira" })}>
              Tirar los dados
            </button>
          )}
          {s.phase === "tira" && sala?.pasadizo && (
            <button
              className="mz-boton mz-claro"
              onClick={() => act({ type: "pasadizo" })}
            >
              Pasadizo: {salaDe(sala.pasadizo).nombre}
            </button>
          )}
          {puedeSospechar && (
            <button className="mz-boton" onClick={() => setHoja("sospecha")}>
              Sospechar
            </button>
          )}
          {["fin", "sala"].includes(s.phase) && (
            <button
              className="mz-boton mz-claro"
              onClick={() => act({ type: "fin" })}
            >
              Pasar turno
            </button>
          )}
          {s.phase !== "ensena" && (
            <button
              className="mz-boton cl-acusar"
              onClick={() => setHoja("acusa")}
            >
              Acusar
            </button>
          )}
        </div>
      ) : null}
      {s.dados && !fin && (
        <div className="cl-dados" key={s.dados.join() + s.turn}>
          {s.dados.map((n, i) => (
            <Dado key={i} n={n} />
          ))}
        </div>
      )}
    </div>
  );
  return (
    <Mesa
      room={room}
      act={act}
      juego="cluedo"
      miTurno={mio || enseno}
      compacto={s.orden.length > 4}
      esperando={
        fin ? [] : [s.phase === "ensena" ? s.sospecha.responde : s.turn]
      }
      pista={
        fin
          ? "Caso cerrado"
          : enseno
            ? "Enseña una carta"
            : s.phase === "ensena"
              ? `${q(s.sospecha.responde)} elige qué carta enseñar`
              : mio
                ? {
                    tira: s.arrastrado
                      ? "Te han traído: sospecha o tira"
                      : "Tira los dados",
                    mueve: `Te mueves hasta ${s.dados?.[0] + s.dados?.[1]} pasos`,
                    sala: "Sospecha o pasa",
                    fin: "Pasa el turno o acusa",
                  }[s.phase]
                : `Investiga ${q(s.turn)}`
      }
      botones={
        <>
          <button
            type="button"
            className="cl-solo-movil"
            onClick={() => setHoja("libreta")}
          >
            Libreta
          </button>
          <button type="button" onClick={() => setHoja("diario")}>
            Diario
          </button>
        </>
      }
      asientos={s.orden.map((p) => ({
        id: p,
        color: genteDe(s.ficha[p]).color,
        activo: s.phase === "ensena" ? s.sospecha.responde === p : s.turn === p,
        fuera: s.fallaron.includes(p),
        nota: s.fallaron.includes(p) ? "ya acusó" : genteDe(s.ficha[p]).nombre,
      }))}
      avisar={(n) => {
        const e = n.last;
        if (e?.type === "tira") return { sonido: "ficha" };
        if (e?.type === "entra")
          return `${q(e.player)}: ${e.pasadizo ? "por el pasadizo a" : "entra en"} ${salaDe(e.sala).nombre}`;
        if (e?.type === "sospecha")
          return {
            texto: `¿${carta(e.trio[0]).nombre}, con ${carta(e.trio[1]).nombre.toLowerCase()}?${e.responde ? "" : " ¡Nadie lo desmiente!"}`,
            tono: e.responde ? "normal" : "fiesta",
            sonido: "ficha",
          };
        if (e?.type === "ensena" && e.a !== id)
          return `${q(e.player)} le enseña una carta a ${q(e.a)}`;
        if (e?.type === "acusa" && !e.acierta)
          return {
            texto: `${q(e.player)} acusa… ¡y no era!`,
            tono: "mal",
            sonido: "mal",
          };
        return null;
      }}
      final={
        fin && {
          titulo: s.ganador
            ? s.ganador === id
              ? "¡Caso resuelto!"
              : `${q(s.ganador)} resuelve el caso`
            : "El culpable se escapa",
          texto: `${carta(s.sobre.quien).nombre}, con: ${carta(s.sobre.arma).nombre.toLowerCase()}. En: ${carta(s.sobre.sala).nombre.toLowerCase()}.`,
          ganadores: s.ganador ? [s.ganador] : [],
          orden: [...s.orden]
            .sort((a, b) => (b === s.ganador) - (a === s.ganador))
            .map((p) => ({
              id: p,
              color: genteDe(s.ficha[p]).color,
              texto:
                p === s.ganador
                  ? "Dio con todo"
                  : s.fallaron.includes(p)
                    ? "Acusó mal"
                    : "",
            })),
        }
      }
      ayuda={
        <>
          <p>
            Hay un sobre con tres cartas: quién fue, con qué y dónde. El resto
            está repartido.
          </p>
          <ol>
            <li>
              Tira y muévete por los pasillos. Entrar en una habitación gasta un
              paso.
            </li>
            <li>
              Dentro, sospecha de alguien y de un objeto. La habitación es donde
              estás.
            </li>
            <li>
              Por orden, quien tenga una de esas cartas te enseña una. Solo la
              ves tú. Si nadie tiene ninguna, vas por buen camino.
            </li>
            <li>
              Tacha en la libreta. Cuando lo sepas, acusa: solo hay un intento.
            </li>
          </ol>
          <h3>Atajos</h3>
          <p>
            Las esquinas se comunican por pasadizos: se usan en vez de tirar. Si
            te arrastran a otra habitación, puedes sospechar allí sin tirar.
          </p>
          <h3>La libreta</h3>
          <p>
            Toca una casilla para cambiar entre ✕ (no la tiene), ? (duda) y ✓
            (la tiene). Lo que ya sabes seguro se marca solo.
          </p>
          <p className="mz-ejemplo">
            Si fallas la acusación dejas de investigar, pero sigues enseñando
            cartas.
          </p>
        </>
      }
    >
      <div className="cl-mesa">
        <Encaja ratio={1} max={900}>
          <Plano s={s} id={id} va={va} ir={(a) => act({ type: "mueve", a })} />
        </Encaja>
        <aside className="cl-lado">
          {acciones}
          <div className="cl-ancho">
            <Libreta s={s} id={id} act={act} />
          </div>
          {fuera && !fin && (
            <p className="cl-aviso">Ya acusaste. Te toca enseñar cartas.</p>
          )}
          {!enseno && (
            <div className="cl-mano cl-tuyas" aria-label="Tus cartas">
              {s.mano.map((c) => (
                <Naipe key={c} id={c} />
              ))}
            </div>
          )}
        </aside>
      </div>
      {visto && (
        <div
          className="cl-ensenada"
          role="dialog"
          aria-label="Carta que te enseñan"
        >
          <p>{q(s.sospecha.responde)} te enseña:</p>
          <Naipe id={visto} />
          <button className="mz-boton" autoFocus onClick={() => setVisto(null)}>
            Apuntado
          </button>
        </div>
      )}
      {(hoja === "sospecha" || hoja === "acusa") && (
        <Formulario
          s={s}
          sala={hoja === "acusa" ? undefined : sala?.id}
          acusa={hoja === "acusa"}
          cerrar={() => setHoja(null)}
          enviar={(v) => {
            act({ type: hoja, ...v });
            setHoja(null);
          }}
        />
      )}
      {hoja === "libreta" && (
        <Hoja titulo="Tu libreta" cerrar={() => setHoja(null)}>
          <Libreta s={s} id={id} act={act} />
        </Hoja>
      )}
      {hoja === "diario" && (
        <Hoja titulo="Diario del caso" cerrar={() => setHoja(null)}>
          {!s.diario.length && <p>Todavía no ha sospechado nadie.</p>}
          <div className="cl-diario">
            {[...s.diario].reverse().map((d, i) => (
              <div key={s.diario.length - i}>
                <p>
                  <b>{q(d.por)}</b> {d.acusa ? "acusó:" : "sospechó:"}
                </p>
                <Trio trio={d.trio} />
                <p>
                  {d.acusa
                    ? d.acierta
                      ? "Acertó."
                      : "Falló."
                    : (d.pasan.length
                        ? `No tenían nada: ${d.pasan.map(q).join(", ")}. `
                        : "") +
                      (d.responde
                        ? `Enseñó carta: ${q(d.responde)}.`
                        : "Nadie enseñó carta.")}
                </p>
              </div>
            ))}
          </div>
        </Hoja>
      )}
    </Mesa>
  );
}
