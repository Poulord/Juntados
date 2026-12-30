import React, { useEffect, useMemo, useRef, useState } from "react";
import Mesa, { Hoja, colorDe, nombreDe } from "../mesa/Mesa.jsx";
import { suena } from "../mesa/sonido.js";
import { useSize } from "../uno/kit.jsx";
import {
  ALTO,
  ANCHO,
  CIUDADES,
  COLORES,
  PUNTOS,
  RUTAS,
  TINTES,
  billete,
  pagos,
  punto,
  ruta,
} from "./mapa.js";
import "./style.css";

const linea = (l) =>
  "M" +
  l
    .map(([a, b]) =>
      punto(a, b)
        .map((n) => n.toFixed(1))
        .join(" "),
    )
    .join("L");
const COSTA = [
  [-1.45, 43.7],
  [-1.78, 43.37],
  [-2.2, 43.36],
  [-2.7, 43.45],
  [-3.1, 43.42],
  [-3.6, 43.54],
  [-4.5, 43.46],
  [-5.1, 43.53],
  [-5.85, 43.68],
  [-6.5, 43.6],
  [-7, 43.6],
  [-7.6, 43.8],
  [-8, 43.75],
  [-8.4, 43.5],
  [-8.9, 43.33],
  [-9.3, 43.05],
  [-9.2, 42.7],
  [-8.95, 42.45],
  [-8.95, 42],
  [-8.75, 41.2],
  [-8.85, 40.6],
  [-8.95, 40.1],
  [-9.15, 39.6],
  [-9.45, 39.35],
  [-9.55, 38.75],
  [-9.25, 38.45],
  [-8.85, 38.4],
  [-8.85, 37.9],
  [-9.05, 37],
  [-8.3, 37.05],
  [-7.9, 36.92],
  [-7.4, 37.15],
  [-6.9, 37.13],
  [-6.45, 36.8],
  [-6.35, 36.45],
  [-6, 36.15],
  [-5.6, 35.98],
  [-5.3, 36.13],
  [-5, 36.42],
  [-4.4, 36.65],
  [-3.7, 36.68],
  [-2.75, 36.66],
  [-2.15, 36.7],
  [-1.85, 37],
  [-1.55, 37.38],
  [-1.1, 37.5],
  [-0.68, 37.6],
  [-0.62, 38.05],
  [-0.35, 38.3],
  [0.25, 38.73],
  [-0.1, 38.98],
  [-0.28, 39.4],
  [0.12, 40],
  [0.5, 40.45],
  [0.9, 40.7],
  [0.75, 40.88],
  [1.25, 41.05],
  [2.2, 41.2],
  [2.85, 41.65],
  [3.25, 41.95],
  [3.3, 42.3],
  [3.08, 42.55],
  [3.05, 42.95],
  [3.6, 43.3],
  [4.6, 43.5],
  [4.6, 44.4],
  [-1.25, 44.4],
];
const ISLAS = [
  [
    [2.35, 39.6],
    [2.75, 39.88],
    [3.15, 39.95],
    [3.45, 39.68],
    [3.1, 39.28],
    [2.7, 39.42],
  ],
  [
    [3.8, 40.02],
    [4.2, 40.05],
    [4.25, 39.85],
    [3.9, 39.92],
  ],
  [
    [1.25, 39],
    [1.55, 39.1],
    [1.6, 38.92],
    [1.3, 38.83],
  ],
];
const PIRINEO = [
  [-1.78, 43.37],
  [-1.4, 43.05],
  [-0.6, 42.85],
  [0.7, 42.78],
  [1.6, 42.5],
  [2.3, 42.42],
  [3.2, 42.42],
];
const RAYA = [
  [-8.85, 41.87],
  [-8.15, 42.05],
  [-7.2, 41.87],
  [-6.55, 41.75],
  [-6.2, 41.57],
  [-6.85, 41],
  [-6.85, 40.3],
  [-7.05, 39.65],
  [-7.3, 39.35],
  [-7.05, 38.9],
  [-7.3, 38.45],
  [-7, 38.1],
  [-7.5, 37.55],
  [-7.4, 37.15],
];
// Cada color tiene su dibujo: se distingue sin ver los colores.
const SIGNO = {
  rojo: "M0-7L7 6H-7Z",
  azul: "M-6-6H6V6H-6Z",
  verde: "M0-7A7 7 0 1 1-.1-7Z",
  amarillo: "M0-8L2.5-2.500 8-2 4 2 5.500 8 0 5-5.500 8-4 2-8-2-2.500-2.500Z",
  naranja: "M0-8L8 0 0 8-8 0Z",
  rosa: "M0 7C-14-3-6-10 0-4 6-10 14-3 0 7Z",
  negro: "M-7-7L-3-7 0-3 3-7 7-7 3 0 7 7 3 7 0 3-3 7-7 7-3 0Z",
  blanco: "M-8-3H-3V-8H3V-3H8V3H3V8H-3V3H-8Z",
};
const tintaDe = (c) => (["negro", "azul"].includes(c) ? "#fff" : "#17130F");

function Carta({ color, className = "" }) {
  const loco = color === "loco";
  return (
    <svg
      viewBox="0 0 100 64"
      className={"tr-carta " + className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="tr-iris" x1="0" x2="1">
          {["rojo", "naranja", "amarillo", "verde", "azul", "rosa"].map(
            (c, i) => (
              <stop key={c} offset={i / 5} stopColor={TINTES[c]} />
            ),
          )}
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="96"
        height="60"
        rx="8"
        fill={loco ? "url(#tr-iris)" : TINTES[color]}
        stroke="#17130F"
        strokeWidth="4"
      />
      <g stroke="#17130F" strokeWidth="2.500" strokeLinejoin="round">
        {loco ? (
          <>
            <path d="M22 42V26H52V18H76V42Z" fill="#fff" />
            <path d="M28 26V15H37V26" fill="#17130F" />
            <path d="M58 23H70V31H58Z" fill="#8FD3F4" />
            <path d="M22 42L13 48H28Z" fill="#EE4B2B" />
            <path d="M32 11q-3-6 4-6t5-1" fill="none" />
          </>
        ) : (
          <>
            <path d="M18 24Q50 14 82 24V42H18Z" fill="#fff" />
            <path d="M25 28H35V36H25ZM65 28H75V36H65Z" fill="#8FD3F4" />
          </>
        )}
        {[30, 48, 66].map((x) => (
          <circle
            key={x}
            cx={x}
            cy="46"
            r="6"
            fill="#17130F"
            stroke="#fff"
            strokeWidth="1.500"
          />
        ))}
      </g>
      {!loco && (
        <g transform="translate(50 32) scale(1.15)">
          <path
            d={SIGNO[color]}
            fill={TINTES[color]}
            stroke="#17130F"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}
const NOMBRE = (c) => (c === "loco" ? "locomotora" : c);

function trazo(r) {
  const A = CIUDADES[r.a],
    B = CIUDADES[r.b],
    d = Math.hypot(B.x - A.x, B.y - A.y),
    ux = (B.x - A.x) / d,
    uy = (B.y - A.y) / d,
    off = r.lado * 9.5,
    hueco = (d - 22) / r.n;
  return {
    ang: (Math.atan2(uy, ux) * 180) / Math.PI,
    largo: hueco - 3,
    A: [A.x - uy * off, A.y + ux * off],
    B: [B.x - uy * off, B.y + ux * off],
    vagones: Array.from({ length: r.n }, (_, i) => {
      const t = 11 + hueco * (i + 0.5);
      return [A.x + ux * t - uy * off, A.y + uy * t + ux * off];
    }),
  };
}
const TRAZOS = Object.fromEntries(RUTAS.map((r) => [r.id, trazo(r)]));
const dista = (x, y, [ax, ay], [bx, by]) => {
  const t = Math.max(
    0,
    Math.min(
      1,
      ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) /
        ((bx - ax) ** 2 + (by - ay) ** 2),
    ),
  );
  return Math.hypot(ax + t * (bx - ax) - x, ay + t * (by - ay) - y);
};

function Mapa({ s, puede, marcadas, planes, elegida, elegir }) {
  return (
    <svg
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      className="tr-mapa"
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect(),
          x = ((e.clientX - b.left) / b.width) * ANCHO,
          y = ((e.clientY - b.top) / b.height) * ALTO,
          // Con el dedo vale acercarse: gana el tramo libre más próximo.
          margen = Math.max(13, (20 / b.width) * ANCHO),
          [r] = RUTAS.map((r) => [
            r,
            dista(x, y, TRAZOS[r.id].A, TRAZOS[r.id].B),
          ])
            .filter(([, d]) => d < margen)
            .sort((a, b) => a[1] - b[1]);
        elegir(r?.[0].id || null);
      }}
    >
      <rect width={ANCHO} height={ALTO} fill="#4FB0C6" />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.45"
      >
        {[
          [30, 330],
          [22, 560],
          [800, 640],
          [905, 560],
          [610, 725],
          [700, 520],
          [40, 130],
          [930, 300],
          [330, 20],
        ].map(([x, y]) => (
          <path key={x} d={`M${x} ${y}q9-9 18 0t18 0 18 0`} />
        ))}
      </g>
      <path d={linea(COSTA) + "Z"} className="tr-orilla" />
      <path d={linea(COSTA) + "Z"} className="tr-tierra" />
      <path d={linea([...PIRINEO, ...COSTA.slice(-7)]) + "Z"} fill="#CDBB95" />
      <path
        d={linea([...COSTA.slice(18, 32), ...[...RAYA].reverse()]) + "Z"}
        fill="#DCE6B4"
      />
      {ISLAS.map((l, i) => (
        <path key={i} d={linea(l) + "Z"} className="tr-tierra" />
      ))}
      <g className="tr-montes">
        {[
          [640, 128],
          [690, 134],
          [740, 140],
          [330, 98],
          [280, 104],
          [400, 318],
          [365, 326],
          [470, 628],
          [505, 622],
          [560, 306],
          [300, 520],
        ].map(([x, y]) => (
          <path
            key={x + "," + y}
            d={`M${x - 20} ${y}L${x} ${y - 28}L${x + 20} ${y}Z`}
          />
        ))}
      </g>
      <g
        transform="translate(835 690)"
        stroke="#17130F"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <path d="M-34 12H34L22 28H-22Z" fill="#EE4B2B" />
        <path d="M-4 8V-40L-30 8ZM2 8V-32L26 8Z" fill="#fff" />
      </g>
      <g
        transform="translate(70 690)"
        stroke="#17130F"
        strokeWidth="3"
        strokeLinejoin="round"
      >
        <circle r="34" fill="#fff" />
        <path d="M0-28L8 0 0 28-8 0Z" fill="#EE4B2B" />
        <path d="M-8 0H8L0 28Z" fill="#17130F" />
      </g>
      <text x="800" y="70" className="tr-pais">
        Francia
      </text>
      {RUTAS.map((r) => {
        const t = TRAZOS[r.id],
          de = s.rutas[r.id],
          color = de
            ? colorDe(s, de)
            : r.color === "gris"
              ? "#B8B1A6"
              : TINTES[r.color],
          cerrada = !de && !puede(r, true);
        return (
          <g
            key={r.id}
            className={
              "tr-ruta" +
              (de ? " tr-tomada" : "") +
              (elegida === r.id ? " tr-elegida" : "") +
              (puede(r) ? " tr-puede" : "") +
              (cerrada ? " tr-cerrada" : "") +
              (s.last?.type === "ocupa" && s.last.ruta === r.id
                ? " tr-nueva"
                : "")
            }
          >
            <title>
              {`${CIUDADES[r.a].nombre} – ${CIUDADES[r.b].nombre}, ${r.n} vagones, ${r.color}${de ? ", de " + nombreDe(s, de) : ""}`}
            </title>
            {t.vagones.map(([x, y], i) => (
              <g
                key={i}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${t.ang.toFixed(1)})`}
              >
                {de ? (
                  <g className="tr-vagon">
                    <rect
                      x={-t.largo / 2}
                      y="-9"
                      width={t.largo}
                      height="18"
                      rx="5"
                      fill={color}
                      stroke="#17130F"
                      strokeWidth="3.500"
                    />
                    <path
                      d={`M${-t.largo / 2 + 6} 0H${t.largo / 2 - 6}`}
                      stroke="#fff"
                      strokeWidth="4.500"
                      strokeLinecap="round"
                    />
                  </g>
                ) : (
                  <>
                    <rect
                      x={-t.largo / 2}
                      y="-7"
                      width={t.largo}
                      height="14"
                      rx="3"
                      fill={color}
                      stroke="#17130F"
                      strokeWidth="2"
                    />
                    {r.color !== "gris" && (
                      <path
                        d={SIGNO[r.color]}
                        transform="scale(.55)"
                        fill={tintaDe(r.color)}
                        opacity="0.75"
                      />
                    )}
                  </>
                )}
              </g>
            ))}
          </g>
        );
      })}
      {planes.map((id) => {
        const { a, b } = billete(id),
          [A, B] = [CIUDADES[a], CIUDADES[b]],
          // Una curva suave: así no se confunde con las vías.
          x = (A.x + B.x) / 2 + (B.y - A.y) * 0.14,
          y = (A.y + B.y) / 2 - (B.x - A.x) * 0.14;
        return (
          <path
            key={id}
            d={`M${A.x} ${A.y}Q${x} ${y} ${B.x} ${B.y}`}
            className="tr-plan"
          />
        );
      })}
      {Object.entries(CIUDADES).map(([k, c]) => {
        const d = {
          n: [0, -15, "middle"],
          s: [0, 28, "middle"],
          e: [15, 6, "start"],
          o: [-15, 6, "end"],
        }[c.lado];
        return (
          <g
            key={k}
            className={"tr-ciudad" + (marcadas.has(k) ? " tr-meta" : "")}
          >
            <circle cx={c.x} cy={c.y} r={marcadas.has(k) ? 13 : 9} />
            <text x={c.x + d[0]} y={c.y + d[1]} textAnchor={d[2]}>
              {c.nombre}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Billete({ id, ok, puntos, pulsado, tocar, mostrar }) {
  const b = billete(id),
    Caja = tocar ? "button" : "div";
  return (
    <Caja
      type={tocar ? "button" : undefined}
      className={
        "tr-billete" +
        (ok ? " tr-cumplido" : ok === false && mostrar ? " tr-fallido" : "")
      }
      aria-pressed={tocar ? pulsado : undefined}
      onClick={tocar}
    >
      <span>
        {CIUDADES[b.a].nombre}
        <svg viewBox="0 0 40 12" aria-hidden="true">
          <path d="M2 6H34M29 2L35 6 29 10" />
        </svg>
        {CIUDADES[b.b].nombre}
      </span>
      <b>{puntos ?? b.puntos}</b>
    </Caja>
  );
}

export default function Trenes({ room, act }) {
  const s = room.state,
    id = room.me,
    fin = s.phase === "finished",
    mio = s.phase === "juega" && s.turn === id && !s.oferta,
    [sel, setSel] = useState(null),
    [zoom, setZoom] = useState(false),
    [hoja, setHoja] = useState(null),
    [quiero, setQuiero] = useState([]),
    [recogida, setRecogida] = useState(false),
    [caja, tam] = useSize(),
    rollo = useRef(null),
    q = (p) => nombreDe(s, p, id),
    r = sel && ruta(sel);
  useEffect(() => {
    setQuiero([]);
    setRecogida(false);
  }, [s.oferta?.join()]);
  useEffect(() => {
    if (sel && s.rutas[sel]) setSel(null);
  }, [s.seq]);
  // `solo`: si el tramo sigue abierto para mí, tenga o no las cartas.
  const puede = (x, solo) => {
    if (s.rutas[x.id] || fin) return false;
    if (
      x.par &&
      s.rutas[x.par] &&
      (s.orden.length < 4 || s.rutas[x.par] === id)
    )
      return false;
    if (s.vagones[id] < x.n) return false;
    return solo || (mio && !s.robada && pagos(x, s.mano).length > 0);
  };
  const marcadas = useMemo(
    () =>
      new Set(
        [
          ...s.billetes.filter((b) => !b.ok).map((b) => b.id),
          ...(s.oferta || []),
        ].flatMap((b) => [billete(b).a, billete(b).b]),
      ),
    [s.seq],
  );
  const w = Math.min(tam.w, (tam.h * ANCHO) / ALTO) * (zoom ? 2.3 : 1);
  useEffect(() => {
    const el = rollo.current;
    if (!zoom || !el) return;
    const c = r ? CIUDADES[r.a] : CIUDADES.mad;
    el.scrollTo(
      (c.x / ANCHO) * w - tam.w / 2,
      (c.y / ALTO) * ((w * ALTO) / ANCHO) - tam.h / 2,
    );
  }, [zoom]);
  const minimo = s.phase === "billetes" ? 2 : 1,
    formas = r && puede(r) ? pagos(r, s.mano) : [],
    llevo = r
      ? r.color === "gris"
        ? Math.max(...COLORES.map((c) => s.mano[c] || 0)) + (s.mano.loco || 0)
        : (s.mano[r.color] || 0) + (s.mano.loco || 0)
      : 0;
  return (
    <Mesa
      room={room}
      act={act}
      juego="trenes"
      miTurno={mio || (!!s.oferta && !fin)}
      compacto={s.orden.length > 3}
      esperando={fin ? [] : s.phase === "billetes" ? s.eligiendo : [s.turn]}
      pista={
        fin
          ? "Fin de trayecto"
          : s.oferta
            ? `Elige billetes: al menos ${minimo === 1 ? "uno" : "dos"}`
            : s.phase === "billetes"
              ? "Los demás eligen billetes"
              : mio
                ? s.robada
                  ? "Coge otra carta"
                  : s.quedan != null
                    ? "¡Tu último turno!"
                    : "Roba cartas, ocupa un tramo o pide billetes"
                : `Juega ${q(s.turn)}${s.quedan != null ? ". Última vuelta" : ""}`
      }
      asientos={s.orden.map((p) => ({
        id: p,
        activo: s.phase === "billetes" ? s.eligiendo.includes(p) : s.turn === p,
        marca: s.puntos[p],
        nota: (
          <span
            className="tr-nota"
            aria-label={`${s.vagones[p]} vagones y ${s.cartas[p]} cartas`}
          >
            <svg viewBox="0 0 24 16" aria-hidden="true">
              <path d="M2 2H22V11H2Z" />
              <circle cx="7" cy="12.500" r="2.500" />
              <circle cx="17" cy="12.500" r="2.500" />
            </svg>
            {s.vagones[p]}
            <svg viewBox="0 0 24 16" aria-hidden="true">
              <path d="M7 1H17V15H7Z" transform="rotate(12 12 8)" />
            </svg>
            {s.cartas[p]}
          </span>
        ),
      }))}
      avisar={(n, a) => {
        const e = n.last,
          out = [];
        if (e?.type === "ocupa") {
          const t = ruta(e.ruta);
          out.push({
            texto: `${q(e.player)}: ${CIUDADES[t.a].nombre} – ${CIUDADES[t.b].nombre}, +${e.puntos}`,
            tono: "bien",
            sonido: "bien",
          });
          const hecho = n.billetes.find(
            (b) => b.ok && a.billetes.some((x) => x.id === b.id && !x.ok),
          );
          if (hecho && !fin)
            out.push({
              texto: "¡Billete cumplido!",
              tono: "fiesta",
              sonido: "gana",
            });
        }
        if (e?.type === "roba") out.push({ sonido: "ficha" });
        if (n.barrido) out.push("Tres locomotoras: cartas nuevas");
        if (n.quedan != null && a.quedan == null && !fin)
          out.push({ texto: "¡Última vuelta!", tono: "fiesta" });
        return out;
      }}
      botones={
        fin && (
          <button type="button" onClick={() => setHoja("cuentas")}>
            Cuentas
          </button>
        )
      }
      final={
        fin && {
          titulo:
            s.ganadores.length > 1
              ? "Llegan a la vez"
              : s.ganadores[0] === id
                ? "¡Ganas el viaje!"
                : `Gana ${q(s.ganadores[0])}`,
          texto: "En «Cuentas» está el detalle de billetes y recorridos.",
          ganadores: s.ganadores,
          orden: s.clasificacion.map((p) => ({
            id: p,
            texto: `${s.puntos[p]} puntos`,
          })),
        }
      }
      ayuda={
        <>
          <p>
            Une las ciudades de tus billetes antes de que te quiten el tramo.
          </p>
          <ol>
            <li>
              <b>Robar:</b> dos cartas, de las visibles o del mazo. Una
              locomotora a la vista cuenta como las dos.
            </li>
            <li>
              <b>Ocupar:</b> toca un tramo y paga tantas cartas de su color como
              vagones tenga. Los grises admiten cualquier color, pero todas
              iguales.
            </li>
            <li>
              <b>Billetes:</b> pide tres y quédate al menos con uno.
            </li>
          </ol>
          <p>La locomotora vale por cualquier color.</p>
          <h3>Puntos por tramo</h3>
          <div className="tr-tabla">
            {PUNTOS.slice(1).map((p, i) => (
              <span key={i}>
                <b>{i + 1}</b> {p}
              </span>
            ))}
          </div>
          <p>
            Los billetes cumplidos suman y los demás restan. La línea seguida
            más larga da 10 más.
          </p>
          <h3>Final</h3>
          <p>
            Cuando alguien se queda con dos vagones o menos, hay un último turno
            para cada persona.
          </p>
          <p className="mz-ejemplo">
            Con dos o tres personas, en las vías dobles solo se usa una. Nadie
            puede ocupar las dos.
          </p>
        </>
      }
    >
      <div
        className={
          "tr-mesa" + (s.oferta && !fin && recogida ? " tr-mirando" : "")
        }
      >
        <div className="tr-marco" ref={caja}>
          <div className={"tr-rollo" + (zoom ? " tr-cerca" : "")} ref={rollo}>
            {w > 0 && (
              <div style={{ width: w, height: (w * ALTO) / ANCHO }}>
                <Mapa
                  s={s}
                  puede={puede}
                  marcadas={marcadas}
                  planes={s.oferta && !fin ? quiero : []}
                  elegida={sel}
                  elegir={(x) => {
                    if (x) suena.toque();
                    setSel(x);
                  }}
                />
              </div>
            )}
          </div>
          <button
            type="button"
            className="tr-lupa"
            aria-label={zoom ? "Ver el mapa entero" : "Acercar el mapa"}
            onClick={() => setZoom(!zoom)}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="17" cy="17" r="11" />
              <path d={"M25 25L35 35M11 17H23" + (zoom ? "" : "M17 11V23")} />
            </svg>
          </button>
          {r && (
            <div className="tr-pago" role="dialog" aria-label="Tramo elegido">
              <p>
                <b>
                  {CIUDADES[r.a].nombre} – {CIUDADES[r.b].nombre}
                </b>{" "}
                {r.n} {r.n === 1 ? "vagón" : "vagones"}, +{PUNTOS[r.n]}
              </p>
              {s.rutas[r.id] ? (
                <p>Es de {q(s.rutas[r.id])}.</p>
              ) : !puede(r, true) ? (
                <p>
                  {s.vagones[id] < r.n
                    ? "No te quedan vagones."
                    : "Esta vía ya no se puede usar."}
                </p>
              ) : formas.length ? (
                <div className="mz-fila">
                  {formas.map((f) => (
                    <button
                      key={f.color}
                      type="button"
                      className="tr-forma"
                      aria-label={`Pagar con ${f.normales} de ${NOMBRE(f.color)} y ${f.locos} locomotoras`}
                      onClick={() => {
                        act({ type: "ocupa", ruta: r.id, color: f.color });
                        setSel(null);
                      }}
                    >
                      {f.normales > 0 && (
                        <span>
                          <Carta color={f.color} />
                          <b>{f.normales}</b>
                        </span>
                      )}
                      {f.locos > 0 && (
                        <span>
                          <Carta color="loco" />
                          <b>{f.locos}</b>
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p>
                  {llevo >= r.n
                    ? s.robada
                      ? "Primero coge la segunda carta."
                      : "Ya tienes las cartas. Espera tu turno."
                    : `Te ${r.n - llevo === 1 ? "falta 1 carta" : `faltan ${r.n - llevo} cartas`} ${r.color === "gris" ? "del mismo color" : `de ${r.color}`}.`}
                </p>
              )}
              <button
                type="button"
                className="tr-cierra"
                aria-label="Cerrar"
                onClick={() => setSel(null)}
              >
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M4 4L16 16M16 4L4 16" />
                </svg>
              </button>
            </div>
          )}
        </div>
        {!fin && (
          <aside className="tr-lado">
            <div className={"tr-mercado" + (mio ? " tr-activo" : "")}>
              {s.abiertas.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  disabled={!mio || (s.robada && c === "loco")}
                  aria-label={`Coger carta: ${NOMBRE(c)}`}
                  onClick={() => act({ type: "roba", i })}
                >
                  <Carta color={c} key={c + s.mazo} className="tr-llega" />
                </button>
              ))}
              <button
                type="button"
                className="tr-mazo"
                disabled={!mio || !s.mazo}
                aria-label={`Robar del mazo, quedan ${s.mazo}`}
                onClick={() => act({ type: "roba", i: "mazo" })}
              >
                <b>{s.mazo}</b>
                <span>Mazo</span>
              </button>
            </div>
            <div className="tr-mano" aria-label="Tus cartas">
              {[...COLORES, "loco"].map((c) => (
                <span
                  key={c}
                  className={
                    (s.mano[c] ? "" : "tr-sin ") +
                    (r && (r.color === c || c === "loco") ? "tr-sirve" : "")
                  }
                >
                  <Carta color={c} />
                  <b>{s.mano[c] || 0}</b>
                </span>
              ))}
            </div>
            <div className="tr-billetes">
              {s.billetes.map((b) => (
                <Billete key={b.id} {...b} />
              ))}
            </div>
            <div className="tr-botones">
              <button
                type="button"
                className="mz-boton mz-claro tr-ver"
                onClick={() => setHoja("billetes")}
              >
                Mis billetes ({s.billetes.filter((b) => b.ok).length}/
                {s.billetes.length})
              </button>
              <button
                type="button"
                className="mz-boton mz-claro"
                disabled={!mio || s.robada || !s.pila}
                onClick={() => act({ type: "pide" })}
              >
                Pedir billetes
              </button>
              {mio && !s.mazo && !s.abiertas.length && (
                <button
                  type="button"
                  className="mz-boton"
                  onClick={() => act({ type: "pasa" })}
                >
                  Pasar
                </button>
              )}
            </div>
          </aside>
        )}
      </div>
      {s.oferta && !fin && (
        <div
          className={"tr-oferta" + (recogida ? " tr-recogida" : "")}
          role={recogida ? "group" : "dialog"}
          aria-label="Elige billetes"
        >
          {!recogida && <h2>¿Adónde vas?</h2>}
          <div>
            {s.oferta.map((b) => (
              <Billete
                key={b}
                id={b}
                pulsado={quiero.includes(b)}
                tocar={() =>
                  setQuiero((l) =>
                    l.includes(b) ? l.filter((x) => x !== b) : [...l, b],
                  )
                }
              />
            ))}
          </div>
          <div className="tr-decide">
            <button
              type="button"
              className="mz-boton mz-claro"
              aria-expanded={!recogida}
              onClick={() => setRecogida(!recogida)}
            >
              {recogida ? "Agrandar" : "Ver el mapa"}
            </button>
            <button
              className="mz-boton"
              disabled={quiero.length < Math.min(minimo, s.oferta.length)}
              onClick={() => act({ type: "queda", billetes: quiero })}
            >
              {quiero.length < minimo
                ? `Elige al menos ${minimo === 1 ? "uno" : "dos"}`
                : `Quedarme con ${quiero.length}`}
            </button>
          </div>
        </div>
      )}
      {hoja === "billetes" && (
        <Hoja titulo="Tus billetes" cerrar={() => setHoja(null)}>
          <div className="tr-lista">
            {s.billetes.map((b) => (
              <Billete key={b.id} {...b} />
            ))}
          </div>
          <p>
            Los verdes ya están cumplidos. Los demás restan sus puntos si acaba
            la partida así.
          </p>
        </Hoja>
      )}
      {hoja === "cuentas" && (
        <Hoja titulo="Las cuentas" cerrar={() => setHoja(null)}>
          {s.clasificacion.map((p) => {
            const d = s.detalle[p];
            return (
              <section key={p} className="tr-cuenta">
                <h3>
                  <i style={{ background: colorDe(s, p) }} />
                  {q(p)}: {d.total}
                </h3>
                <p>
                  Tramos {d.tramos}. Línea más larga: {d.larga}
                  {d.premio ? " (+10)" : ""}.
                </p>
                <div className="tr-lista">
                  {d.billetes.map((b) => (
                    <Billete
                      key={b.id}
                      id={b.id}
                      ok={b.ok}
                      mostrar
                      puntos={(b.ok ? "+" : "−") + b.puntos}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </Hoja>
      )}
    </Mesa>
  );
}
