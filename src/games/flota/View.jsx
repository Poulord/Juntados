import React, { useEffect, useRef, useState } from "react";
import Mesa, { Encaja, useBorrador } from "../mesa/Mesa.jsx";
import { useDrag } from "../drag.js";
import { BARCOS, LADO, cabe, casillas, flotaAzar } from "./engine.js";
import "./style.css";

const LETRAS = "ABCDEFGHIJ";
const lugar = (c) => LETRAS[c % LADO] + (Math.floor(c / LADO) + 1);

// Los barcos, vistos desde arriba. Cada casilla mide 40.
export function Barco({ i, caido }) {
  const L = BARCOS[i].largo * 40,
    casco = `M8 6H${L - 20}Q${L - 5} 12 ${L - 3} 20Q${L - 5} 28 ${L - 20} 34H8Q3 20 8 6Z`;
  return (
    <g className={"fl-barco" + (caido ? " fl-caido" : "")}>
      <path d={casco} transform="translate(2 4)" className="fl-sombra" />
      <path
        d={casco}
        fill={["#9fb0bd", "#b7c3cc", "#5f7382", "#c9d2d8", "#ee4b2b"][i]}
      />
      {i === 0 && (
        <>
          <path d={`M14 20H${L - 22}`} className="fl-pista" />
          <rect x="92" y="8" width="34" height="10" rx="2" fill="#6b7d8a" />
          <path
            d="M40 24l14 4-14 4 4-4zM70 24l14 4-14 4 4-4zM148 24l14 4-14 4 4-4z"
            fill="#fff"
          />
        </>
      )}
      {i === 1 &&
        [30, 62, 104].map((x) => (
          <g key={x}>
            <path
              d={`M${x} 17h20M${x} 23h20`}
              stroke="#17130f"
              strokeWidth="3"
            />
            <circle cx={x} cy="20" r="9" fill="#7f909c" />
          </g>
        ))}
      {i === 2 && (
        <>
          <ellipse cx="56" cy="20" rx="19" ry="8" fill="#43525e" />
          <circle cx="60" cy="20" r="4" fill="#ffc629" />
          <path d="M8 6L2 1M8 34l-6 5" strokeWidth="4" />
        </>
      )}
      {i === 3 && (
        <>
          <rect x="26" y="11" width="46" height="18" rx="4" fill="#fff" />
          <circle cx="40" cy="20" r="5" fill="#ee4b2b" />
          <circle cx="58" cy="20" r="5" fill="#ee4b2b" />
        </>
      )}
      {i === 4 && (
        <>
          <path d="M20 12h22l8 8-8 8H20z" fill="#fff" />
          <path d="M38 14l7 6-7 6z" fill="#8fd3f4" />
        </>
      )}
      {caido && (
        <g className="fl-humo">
          <path d={`M${L / 2 - 4} 2l7 11-9 7 10 9-6 9`} className="fl-grieta" />
          {[0.25, 0.5, 0.75].map((x, k) => (
            <circle
              key={k}
              cx={L * x}
              cy="14"
              r={9 + k * 2}
              style={{ animationDelay: k * -0.7 + "s" }}
            />
          ))}
        </g>
      )}
    </g>
  );
}
const enSitio = (b) =>
  `translate(${b.x * 40 + (b.v ? 40 : 0)} ${b.y * 40})${b.v ? " rotate(90)" : ""}`;

function Mar({ barcos, tiros = [], ultimo, fantasma, children, etiqueta }) {
  return (
    <svg viewBox="-22 -22 424 424" className="fl-mar" aria-label={etiqueta}>
      <rect x="-22" y="-22" width="424" height="424" rx="12" fill="#f2c879" />
      <rect width="400" height="400" fill="#2f93c4" />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          className="fl-ola"
          style={{ animationDelay: -(i % 7) * 0.6 + "s" }}
          d={`M${(i * 83) % 370} ${((i * 47) % 380) + 12}q7-7 14 0t14 0`}
        />
      ))}
      <path
        className="fl-red"
        d={Array.from(
          { length: 11 },
          (_, i) => `M${i * 40} 0V400M0 ${i * 40}H400`,
        ).join("")}
      />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} className="fl-letra">
          <text x={i * 40 + 20} y="-6">
            {LETRAS[i]}
          </text>
          <text x="-11" y={i * 40 + 26}>
            {i + 1}
          </text>
        </g>
      ))}
      {fantasma && (
        <g transform={enSitio(fantasma)} opacity=".45">
          <Barco i={fantasma.i} />
        </g>
      )}
      {barcos.map(
        (b, i) =>
          b && (
            <g key={i} transform={enSitio(b)}>
              <Barco i={i} caido={b.hundido} />
            </g>
          ),
      )}
      {tiros.map(({ c, da }) => (
        <g
          key={c}
          transform={`translate(${(c % LADO) * 40 + 20} ${Math.floor(c / LADO) * 40 + 20})`}
          className={c === ultimo ? "fl-ultimo" : ""}
        >
          {da ? (
            <path
              className="fl-fuego"
              d="M0-18L5-8 15-12 10-2 18 5 8 7 6 17-1 10-10 16-9 6-18 3-9-3-13-13-4-8Z"
            />
          ) : (
            <g className="fl-agua">
              <circle r="11" />
              <circle r="4.500" fill="#fff" />
            </g>
          )}
        </g>
      ))}
      {children}
    </svg>
  );
}

function Colocar({ s, id, act, sala }) {
  const caja = useRef(null),
    [flota, setFlota, olvida] = useBorrador(sala + "-flota", flotaAzar),
    [sel, setSel] = useState(null),
    [sombra, setSombra] = useState(null),
    agarre = useRef(0);
  // Mueve el barco de la mano a la casilla que hay debajo del dedo.
  function donde(i, p) {
    const r = caja.current.getBoundingClientRect(),
      lado = r.width / 424,
      b = flota[i],
      cx = Math.floor(((p.x - r.left) / lado - 22) / 40),
      cy = Math.floor(((p.y - r.top) / lado - 22) / 40),
      largo = BARCOS[i].largo,
      tope = (n, max) => Math.max(0, Math.min(max, n));
    if (cx < -1 || cy < -1 || cx > LADO || cy > LADO) return null;
    return {
      x: tope(cx - (b.v ? 0 : agarre.current), LADO - (b.v ? 1 : largo)),
      y: tope(cy - (b.v ? agarre.current : 0), LADO - (b.v ? largo : 1)),
      v: b.v,
    };
  }
  const drag = useDrag({
    onDrop: (i, _z, p) => {
      const n = donde(i, p);
      setSombra(null);
      if (n && cabe(flota, i, n))
        setFlota(flota.map((b, j) => (j === i ? n : b)));
    },
    onHover: (i, p) => {
      const n = i == null ? null : donde(i, p);
      setSombra(n && cabe(flota, i, n) ? { ...n, i } : null);
    },
  });
  function gira(i) {
    setSel(i);
    const b = flota[i],
      largo = BARCOS[i].largo,
      v = !b.v;
    // Si girado no cabe ahí, busca el hueco más cercano.
    const huecos = [];
    for (let y = 0; y < LADO; y++)
      for (let x = 0; x < LADO; x++)
        if (cabe(flota, i, { x, y, v }))
          huecos.push({ x, y, v, d: Math.abs(x - b.x) + Math.abs(y - b.y) });
    huecos.sort((a, c) => a.d - c.d);
    if (huecos[0]) {
      const { d, ...n } = huecos[0];
      setFlota(flota.map((o, j) => (j === i ? n : o)));
    }
    return largo;
  }
  function empuja(e, i) {
    const d = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (!d) return;
    e.preventDefault();
    const n = { ...flota[i], x: flota[i].x + d[0], y: flota[i].y + d[1] };
    if (cabe(flota, i, n)) setFlota(flota.map((o, j) => (j === i ? n : o)));
  }
  if (s.mapas[id].listo)
    return (
      <>
        <Encaja ratio={1} max={620}>
          <Mar barcos={s.mapas[id].barcos} />
        </Encaja>
        <p className="mz-pie fl-espera">Flota lista. Esperando al enemigo…</p>
      </>
    );
  return (
    <>
      <Encaja ratio={1} max={620}>
        <div ref={caja} className="fl-caja">
          <Mar
            barcos={flota.map((b, i) => (drag.ghost?.item === i ? null : b))}
            fantasma={sombra}
          />
          {flota.map((b, i) => {
            const largo = BARCOS[i].largo;
            return (
              <button
                key={i}
                className={"fl-asa" + (sel === i ? " fl-sel" : "")}
                aria-label={`${BARCOS[i].nombre}, ${largo} casillas, en ${lugar(b.y * LADO + b.x)}. Toca para girar, flechas para mover`}
                style={{
                  left: ((b.x * 40 + 22) / 424) * 100 + "%",
                  top: ((b.y * 40 + 22) / 424) * 100 + "%",
                  width: (((b.v ? 1 : largo) * 40) / 424) * 100 + "%",
                  height: (((b.v ? largo : 1) * 40) / 424) * 100 + "%",
                }}
                onPointerDown={(e) => {
                  const r = e.currentTarget.getBoundingClientRect(),
                    f = b.v
                      ? (e.clientY - r.top) / r.height
                      : (e.clientX - r.left) / r.width;
                  agarre.current = Math.min(largo - 1, Math.floor(f * largo));
                  drag.start(e, i);
                }}
                onKeyDown={(e) => empuja(e, i)}
                onClick={drag.tap(() => gira(i))}
              />
            );
          })}
        </div>
      </Encaja>
      {drag.ghost && (
        <svg
          className="mz-fantasma"
          style={{ left: drag.ghost.x, top: drag.ghost.y }}
          width={flota[drag.ghost.item].v ? 40 : 200}
          height={flota[drag.ghost.item].v ? 200 : 40}
          viewBox={flota[drag.ghost.item].v ? "0 0 40 200" : "0 0 200 40"}
        >
          <g
            transform={
              flota[drag.ghost.item].v ? "translate(40 0) rotate(90)" : ""
            }
          >
            <Barco i={drag.ghost.item} />
          </g>
        </svg>
      )}
      <div className="mz-pie mz-fila">
        <button
          className="mz-boton mz-claro"
          onClick={() => setFlota(flotaAzar())}
        >
          Al azar
        </button>
        <button
          className="mz-boton"
          onClick={() => {
            olvida();
            act({ type: "listo", flota });
          }}
        >
          ¡Zarpamos!
        </button>
      </div>
    </>
  );
}

export default function Flota({ room, act }) {
  const s = room.state,
    id = room.me,
    otro = s.players.find((p) => p.id !== id),
    mio = s.phase === "batalla" && s.turn === id,
    fin = s.phase === "finished",
    suyo = s.mapas[otro.id],
    tuyo = s.mapas[id],
    [ver, setVer] = useState("suyo"),
    ultimo = s.last?.casilla != null ? s.last : null,
    vivos = (m) => 5 - m.barcos.filter((b) => b?.hundido).length;
  // En el móvil solo cabe un mar: se enseña el que importa en cada turno.
  useEffect(() => {
    const t = setTimeout(() => setVer(mio || fin ? "suyo" : "tuyo"), 1300);
    return () => clearTimeout(t);
  }, [mio, fin]);
  return (
    <Mesa
      room={room}
      act={act}
      juego="flota"
      miTurno={mio || (s.phase === "colocar" && !tuyo.listo)}
      pista={
        s.phase === "colocar"
          ? tuyo.listo
            ? `${otro.name} sigue colocando`
            : "Arrastra tus barcos. Un toque los gira"
          : fin
            ? "Batalla terminada"
            : mio
              ? s.modo === "rafaga"
                ? `Dispara: te quedan ${s.quedan}`
                : "Dispara a una casilla"
              : `Apunta ${otro.name}…`
      }
      esperando={
        s.phase === "colocar"
          ? s.players.filter((p) => !s.mapas[p.id].listo).map((p) => p.id)
          : [s.turn]
      }
      asientos={s.players.map((p) => ({
        id: p.id,
        activo: s.phase === "colocar" ? !s.mapas[p.id].listo : s.turn === p.id,
        marca: vivos(s.mapas[p.id]),
        nota:
          s.phase === "colocar"
            ? s.mapas[p.id].listo
              ? "lista"
              : "colocando"
            : "barcos a flote",
      }))}
      avisar={(n) => {
        const e = n.last;
        if (e?.empieza) return "¡Comienza la batalla!";
        if (e?.type === "agua")
          return { texto: `${lugar(e.casilla)}: agua`, sonido: "agua" };
        if (e?.type === "tocado")
          return {
            texto: `${lugar(e.casilla)}: ¡tocado!`,
            tono: e.player === id ? "bien" : "mal",
            sonido: "boom",
          };
        if (e?.type === "hundido")
          return {
            texto: `¡${BARCOS[e.barco].nombre} a pique!`,
            tono: e.player === id ? "fiesta" : "mal",
            sonido: "boom",
          };
        return null;
      }}
      final={
        fin && {
          titulo: s.ganador === id ? "¡Mar conquistado!" : `Gana ${otro.name}`,
          ganadores: [s.ganador],
          orden: [...s.players]
            .sort((a, b) => (b.id === s.ganador) - (a.id === s.ganador))
            .map((p) => ({
              id: p.id,
              texto: `${vivos(s.mapas[p.id])} barcos a flote`,
            })),
        }
      }
      ayuda={
        <>
          <p>
            Encuentra y hunde los cinco barcos del rival antes de que caigan los
            tuyos.
          </p>
          <ol>
            <li>
              Arrastra tus barcos por el mar. Un toque los gira. Pueden tocarse,
              pero no pisarse.
            </li>
            <li>Por turnos, toca una casilla del mar enemigo.</li>
            <li>
              «Agua» es fallo. «Tocado», has dado. «Hundido», ese barco ya no
              vuelve.
            </li>
          </ol>
          <p>
            {s.modo === "rafaga"
              ? "Jugáis con ráfagas: cada turno tienes tantos disparos como barcos te queden."
              : "Un disparo por turno, aciertes o no."}
          </p>
          <p className="mz-ejemplo">
            La lancha mide 2, así que con disparar a una casilla sí y otra no,
            como en un tablero de ajedrez, acabas dando con todo.
          </p>
        </>
      }
    >
      {s.phase === "colocar" ? (
        <Colocar s={s} id={id} act={act} sala={room.code} />
      ) : (
        <>
          <div className="fl-pestanas" role="group" aria-label="Qué mar ver">
            <button
              aria-pressed={ver === "suyo"}
              onClick={() => setVer("suyo")}
            >
              Mar enemigo
            </button>
            <button
              aria-pressed={ver === "tuyo"}
              onClick={() => setVer("tuyo")}
            >
              Mi flota
            </button>
          </div>
          <div className={"fl-mares fl-ver-" + ver}>
            <div className="fl-enemigo">
              <h3>Mar de {otro.name}</h3>
              <Encaja ratio={1} max={640}>
                <Mar
                  barcos={suyo.barcos}
                  tiros={suyo.tiros}
                  ultimo={ultimo?.player === id ? ultimo.casilla : null}
                />
                <div className={"fl-casillas" + (mio ? " fl-apunta" : "")}>
                  {Array.from({ length: LADO * LADO }, (_, c) => {
                    const t = suyo.tiros.find((x) => x.c === c);
                    return (
                      <button
                        key={c}
                        disabled={!mio || !!t}
                        aria-label={`${lugar(c)}${t ? (t.da ? ", tocado" : ", agua") : ""}`}
                        onClick={() => act({ type: "disparo", casilla: c })}
                      />
                    );
                  })}
                </div>
              </Encaja>
            </div>
            <div className="fl-propio">
              <h3>Tu flota</h3>
              <Encaja ratio={1} max={640}>
                <Mar
                  barcos={tuyo.barcos}
                  tiros={tuyo.tiros}
                  ultimo={
                    ultimo && ultimo.player !== id ? ultimo.casilla : null
                  }
                />
              </Encaja>
            </div>
          </div>
          <ul className="fl-lista" aria-label={`Barcos de ${otro.name}`}>
            {BARCOS.map((b, i) => (
              <li key={i} className={suyo.barcos[i]?.hundido ? "fl-abajo" : ""}>
                <svg
                  viewBox={`0 0 ${b.largo * 40} 42`}
                  style={{ width: b.largo * 21 }}
                  role="img"
                  aria-label={`${b.nombre}${suyo.barcos[i]?.hundido ? ", hundido" : ""}`}
                >
                  <Barco i={i} />
                </svg>
              </li>
            ))}
          </ul>
        </>
      )}
    </Mesa>
  );
}
