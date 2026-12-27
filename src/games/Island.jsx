import React, { memo } from "react";
import { RESOURCE_NAMES } from "./catan-engine.js";
export const COLORS = ["#dc3527", "#2f73e8", "#ff9d1e", "#fbfaf5"];
export const colorOf = (s, id) =>
  COLORS[s.players.findIndex((p) => p.id === id)];
const LAND = {
  wood: ["#2f7a48", "#1f5a37"],
  brick: ["#c9673d", "#a04a29"],
  sheep: ["#9ccb4c", "#76ab36"],
  wheat: ["#f3c23f", "#d99a22"],
  ore: ["#8b9bab", "#667687"],
  desert: ["#ecd08d", "#d3ae66"],
};
const at = (list, draw) =>
  list.map(([x, y, k = 1], i) => (
    <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
      {draw}
    </g>
  ));
const symbol = {
  wood: (
    <>
      <path fill="#5a371d" d="M-2 8h4v6h-4z" />
      <path fill="#0f3d25" d="M0-16L9-3H5l7 12h-24l7-12h-4z" />
      <path fill="#2d8a50" d="M0-16L-9-3h4l-7 12h9z" />
    </>
  ),
  brick: (
    <>
      <path fill="#e98a5b" d="M-13 0l6-4H7L1 0z" />
      <path fill="#b0452a" d="M-13 0H1v8h-14z" />
      <path fill="#7f2d18" d="M1 0l6-4v8L1 8z" />
      <path fill="#f09a6c" d="M-4-8l5-3h12L8-8z" />
      <path fill="#c04f31" d="M-4-8H8v7H-4z" />
      <path fill="#8b341d" d="M8-8l5-3v7L8-1z" />
    </>
  ),
  sheep: (
    <>
      <path stroke="#3a3324" strokeWidth="2" d="M-5 4v6M4 4v6" />
      <path
        fill="#fffdf2"
        d="M-9 3q-5-5 0-8 2-5 7-3 5-3 8 1 6 1 4 7-2 5-8 4-7 2-11-1z"
      />
      <ellipse cx="11" cy="-3" rx="4" ry="5" fill="#3a3324" />
    </>
  ),
  wheat: (
    <>
      <path
        fill="none"
        stroke="#a86a0e"
        strokeWidth="2"
        d="M0 12V-4M0 12Q-3 2-7-4M0 12Q3 2 7-4"
      />
      <path
        fill="#fff0a8"
        stroke="#a86a0e"
        strokeWidth=".8"
        d="M0-15q4 6 0 12-4-6 0-12zM-8-13q5 4 2 11-6-4-2-11zM8-13q-5 4-2 11 6-4 2-11z"
      />
      <path stroke="#c23f22" strokeWidth="2.500" d="M-4 4h8" />
    </>
  ),
  ore: (
    <>
      <path fill="#4a5868" d="M-18 12L-3-16 4-6l4-5 12 23z" />
      <path fill="#6d7e90" d="M-18 12L-3-16-1 12z" />
      <path fill="#fff" d="M-3-16l-6 11 4-2 3 4 3-4 3 1z" />
    </>
  ),
};
const layouts = {
  wood: [
    [0, -30, 0.85],
    [-14, -21, 0.8],
    [15, -22, 0.8],
    [-31, -8],
    [30, -9],
    [-24, 13],
    [25, 12],
    [-34, 15, 0.65],
    [35, 13, 0.65],
    [-10, 30, 0.75],
    [9, 31, 0.8],
  ],
  brick: [
    [-3, -24, 0.95],
    [-27, 1],
    [27, 3],
    [2, 32, 0.8],
  ],
  sheep: [
    [-5, -26, 0.95],
    [-28, 2, 0.9],
    [27, -5, 0.95],
    [16, 29, 0.7],
    [-14, 31, 0.65],
  ],
  wheat: [
    [0, -26, 0.95],
    [-17, -17, 0.75],
    [18, -17, 0.75],
    [-29, 4],
    [29, 4],
    [-13, 30, 0.7],
    [13, 30, 0.7],
  ],
  ore: [
    [0, -24, 0.95],
    [-26, 6, 0.85],
    [27, 6, 0.85],
    [0, 33, 0.55],
  ],
};
const ground = {
  wood: "M-40 10Q-10-6 40 8M-34 26Q0 14 30 28",
  brick: "M-42-4Q-14-22 6-6T42-8M-40 20Q-12 8 12 22T40 16",
  sheep: "M-42 2Q-18-14 4-2T42-4M-36 24Q-8 10 34 24",
  wheat: "M-42-14L42-24M-42-2L42-12M-42 10L42 0M-40 22L42 12M-26 34L34 26",
  ore: "M-40 22Q-20 12 0 24T40 20",
  desert: "M-40-6Q-18-22 4-8T42-10M-42 14Q-14-2 10 14T42 10M-24 32Q0 20 26 32",
};
// El terreno no cambia en toda la partida: se dibuja una vez.
const Land = memo(function Land({ board }) {
  const shape = (t) =>
    t.vertices
      .map((v) => `${board.vertices[v].x},${board.vertices[v].y}`)
      .join(" ");
  return (
    <g pointerEvents="none">
      <g fill="none" strokeLinejoin="round">
        {board.tiles.map((t) => (
          <polygon
            key={t.id}
            points={shape(t)}
            stroke="#8fdde0"
            strokeOpacity=".35"
            strokeWidth="44"
          />
        ))}
        {board.tiles.map((t) => (
          <polygon
            key={t.id}
            points={shape(t)}
            stroke="#f0dba4"
            strokeWidth="18"
          />
        ))}
      </g>
      {board.ports.map((p, i) => {
        const { x, y, a, b } = harbor(board, p);
        return (
          <g key={i}>
            <path
              d={`M${a.x} ${a.y}L${x} ${y}L${b.x} ${b.y}`}
              fill="none"
              stroke="#7a4b26"
              strokeWidth="5"
              strokeDasharray="4 1.5"
            />
          </g>
        );
      })}
      {board.tiles.map((t) => (
        <g key={t.id}>
          <polygon
            points={shape(t)}
            fill={LAND[t.resource][0]}
            stroke="#f0dba4"
            strokeWidth="4"
          />
          <g transform={`translate(${t.x} ${t.y})`}>
            <path
              d={ground[t.resource]}
              fill="none"
              stroke={LAND[t.resource][1]}
              strokeWidth={t.resource === "wheat" ? 4 : 5}
              strokeLinecap="round"
              opacity=".75"
            />
            {t.resource === "desert" ? (
              <g fill="#5b8a4a" stroke="#3b6331" strokeWidth="1">
                <path d="M16 10V-14q3-5 6 0v6h5v-7q3-3 5 0v11H22v14z" />
                <path d="M-27 24V8q2-4 5 0v4h4V7q2-3 4 0v9h-8v8z" />
              </g>
            ) : (
              at(layouts[t.resource], symbol[t.resource])
            )}
          </g>
        </g>
      ))}
      {board.ports.map((p, i) => {
        const { x, y } = harbor(board, p);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <title>
              {p.kind === "any"
                ? "Puerto: 3 iguales por 1"
                : `Puerto: 2 de ${RESOURCE_NAMES[p.kind]} por 1`}
            </title>
            <circle
              r="21"
              fill={p.kind === "any" ? "#fff" : LAND[p.kind][0]}
              stroke="#5c3618"
              strokeWidth="3"
            />
            {p.kind === "any" ? (
              <path
                d="M0-15v13M-7-9H7M-9-3q0 7 9 8 9-1 9-8"
                fill="none"
                stroke="#2d5f83"
                strokeWidth="2.800"
                strokeLinecap="round"
              />
            ) : (
              <g transform="translate(0 -5) scale(.78)">{symbol[p.kind]}</g>
            )}
            <rect x="-14" y="7" width="28" height="13" rx="4" fill="#5c3618" />
            <text y="17" textAnchor="middle" fontSize="11" fill="#fff">
              {p.kind === "any" ? "3:1" : "2:1"}
            </text>
          </g>
        );
      })}
    </g>
  );
});
function harbor(board, p) {
  const [a, b] = p.vertices.map((v) => board.vertices[v]),
    mx = (a.x + b.x) / 2,
    my = (a.y + b.y) / 2,
    d = Math.hypot(mx, my);
  return { a, b, x: mx + (mx / d) * 33, y: my + (my / d) * 33 };
}
export function placements(s, id, kind) {
  const { vertices, edges } = s.board,
    reaches = (v) => vertices[v].edges.some((e) => s.roads[e] === id);
  const legalVertex = (v) => {
    const b = s.buildings[v];
    if (kind === "city") return b?.owner === id && b.type === "settlement";
    if (kind !== "settlement" || b) return false;
    const near = vertices[v].edges.some((e) =>
      edges[e].vertices.some((n) => n !== v && s.buildings[n]),
    );
    return !near && (s.phase === "setup-settlement" || reaches(v));
  };
  const legalEdge = (e) =>
    kind === "road" &&
    !s.roads[e.id] &&
    (s.phase === "setup-road"
      ? e.vertices.includes(s.setupVertex)
      : e.vertices.some((v) =>
          s.buildings[v] ? s.buildings[v].owner === id : reaches(v),
        ));
  return { legalVertex, legalEdge };
}
// Lugar legal más cercano al punto de la pantalla donde se suelta una pieza.
export function nearest(svg, s, id, kind, { x, y }) {
  const matrix = svg?.getScreenCTM();
  if (!matrix) return null;
  const p = svg.createSVGPoint();
  p.x = x;
  p.y = y;
  const q = p.matrixTransform(matrix.inverse()),
    { legalVertex, legalEdge } = placements(s, id, kind);
  const spots =
    kind === "road"
      ? s.board.edges.filter(legalEdge).map((e) => {
          const [a, b] = e.vertices.map((v) => s.board.vertices[v]);
          return { edge: e.id, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        })
      : s.board.vertices
          .filter((v) => legalVertex(v.id))
          .map((v) => ({ vertex: v.id, x: v.x, y: v.y }));
  let best = null,
    gap = 42;
  for (const spot of spots) {
    const d = Math.hypot(spot.x - q.x, spot.y - q.y);
    if (d < gap) [best, gap] = [spot, d];
  }
  return best;
}
const action = (active, label, run) =>
  active
    ? {
        className: "ct-hit",
        role: "button",
        tabIndex: 0,
        "aria-label": label,
        onClick: run,
        onKeyDown: (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            run();
          }
        },
      }
    : { pointerEvents: "none" };

export default function Island({ s, me, kind, hover, send, zoom, svgRef }) {
  const { legalVertex, legalEdge } = placements(s, me, kind),
    rolled = s.dice && !["roll"].includes(s.phase) ? s.dice[0] + s.dice[1] : 0;
  return (
    <svg
      ref={svgRef}
      className="ct-board"
      style={{ width: zoom * 100 + "%", height: zoom * 100 + "%" }}
      viewBox="-272 -258 544 516"
      role="group"
      aria-label="Tablero"
    >
      <Land board={s.board} />
      {s.board.tiles.map((t) => {
        const target = kind === "robber" && s.robber !== t.id,
          thief = s.robber === t.id,
          hot = t.number === rolled && !thief,
          label = `${RESOURCE_NAMES[t.resource]}${t.number ? " " + t.number : ""}`;
        return (
          <g
            key={t.id}
            {...action(target, "Mover el ladrón a " + label, () =>
              send({ type: "robber", tile: t.id }),
            )}
          >
            <polygon
              className={target ? "ct-target-tile" : undefined}
              points={t.vertices
                .map((v) => `${s.board.vertices[v].x},${s.board.vertices[v].y}`)
                .join(" ")}
              fill="transparent"
            />
            {t.number > 0 && (
              <g
                transform={`translate(${t.x} ${t.y + 4})`}
                className={hot ? "ct-hot" : undefined}
              >
                <g className="ct-token">
                  <circle cy="1.500" r="16" fill="#0004" />
                  <circle
                    r="16"
                    fill="#fff6dc"
                    stroke={hot ? "#fff" : "#8a5a2c"}
                    strokeWidth={hot ? 3.5 : 1.5}
                  />
                  <text
                    y="4"
                    textAnchor="middle"
                    fontSize={[6, 8].includes(t.number) ? 18 : 16}
                    fill={[6, 8].includes(t.number) ? "#c8261b" : "#2a211b"}
                  >
                    {t.number}
                  </text>
                  {Array.from(
                    { length: 6 - Math.abs(7 - t.number) },
                    (_, i, n = 6 - Math.abs(7 - t.number)) => (
                      <circle
                        key={i}
                        cx={(i - (n - 1) / 2) * 4}
                        cy="9.500"
                        r="1.400"
                        fill={[6, 8].includes(t.number) ? "#c8261b" : "#2a211b"}
                      />
                    ),
                  )}
                </g>
              </g>
            )}
            {thief && (
              <g transform={`translate(${t.x + (t.number ? 19 : 0)} ${t.y})`}>
                <title>Ladrón: este terreno no produce</title>
                <g className="ct-drop">
                  <ellipse cy="17" rx="13" ry="4" fill="#0005" />
                  <path
                    d="M-11 17q0-7 4-9-5-13 1-19a7 7 0 1 1 12 0q6 6 1 19 4 2 4 9z"
                    fill="#2c2a30"
                    stroke="#fff"
                    strokeWidth="1.800"
                  />
                  <path fill="#fff" d="M-4-16h3v2h-3zM1-16h3v2H1z" />
                </g>
              </g>
            )}
          </g>
        );
      })}
      {s.board.edges.map((e) => {
        const owner = s.roads[e.id],
          active = legalEdge(e);
        if (!owner && !active) return null;
        const [a, b] = e.vertices.map((v) => s.board.vertices[v]),
          angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI,
          over = hover?.edge === e.id;
        return (
          <g
            key={e.id + (owner ? "x" : "")}
            transform={`translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2}) rotate(${angle})`}
            {...action(active, "Carretera en el tramo " + e.id, () =>
              send({ type: "road", edge: e.id }),
            )}
          >
            {active && (
              <rect x="-21" y="-17" width="42" height="34" fill="transparent" />
            )}
            <rect
              className={owner ? "ct-drop" : over ? "" : "ct-pulse"}
              x="-17"
              y={over ? -7 : -5}
              width="34"
              height={over ? 14 : 10}
              rx="3"
              fill={owner ? colorOf(s, owner) : over ? colorOf(s, me) : "#fff"}
              fillOpacity={owner || over ? 1 : 0.85}
              stroke="#23150c"
              strokeWidth="2"
              strokeDasharray={owner || over ? undefined : "4 3"}
            />
          </g>
        );
      })}
      {s.board.vertices.map((v) => {
        const b = s.buildings[v.id],
          active = legalVertex(v.id);
        if (!b && !active) return null;
        const over = hover?.vertex === v.id,
          color = b && colorOf(s, b.owner);
        return (
          <g
            key={v.id + (b?.type || "")}
            transform={`translate(${v.x} ${v.y})`}
            {...action(
              active,
              (kind === "city" ? "Ciudad" : "Poblado") + " en el cruce " + v.id,
              () => send({ type: kind, vertex: v.id }),
            )}
          >
            {active && <circle r="22" fill="transparent" />}
            {active && (
              <circle
                className={over ? "" : "ct-pulse"}
                r={b ? 19 : over ? 14 : 9}
                fill={over ? colorOf(s, me) : "#fff"}
                fillOpacity={b && !over ? 0.55 : 0.9}
                stroke="#23150c"
                strokeWidth="2"
                strokeDasharray={over ? undefined : "4 3"}
              />
            )}
            {b && (
              <g
                className="ct-drop"
                stroke="#23150c"
                strokeWidth="1.800"
                strokeLinejoin="round"
              >
                <title>
                  {(b.type === "city" ? "Ciudad de " : "Poblado de ") +
                    s.players.find((p) => p.id === b.owner).name}
                </title>
                {b.type === "city" ? (
                  <>
                    <path fill={color} d="M-14 11V-1H0v-9l7-7 7 7v21z" />
                    <path fill="#0003" stroke="none" d="M-13 0H0v10h-13z" />
                  </>
                ) : (
                  <>
                    <path fill={color} d="M-9 9V-3l9-9 9 9V9z" />
                    <path fill="#0003" stroke="none" d="M0-11l8 8V8H0z" />
                  </>
                )}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
