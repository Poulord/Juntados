import React, { memo } from "react";
import { RESOURCE_NAMES } from "./catan-engine.js";
import {
  City3D,
  Road3D,
  Robber3D,
  Settlement3D,
  emblem,
  tone,
} from "./catan-pieces.jsx";
export const COLORS = ["#d8453a", "#3f78d8", "#f0952b", "#f7f4ec"];
export const colorOf = (s, id) =>
  COLORS[s.players.findIndex((p) => p.id === id)];
// Colores apagados: lo que tiene que destacar es el objeto y las piezas.
const LAND = {
  wood: "#86a98a",
  brick: "#d3a088",
  sheep: "#bdd29b",
  wheat: "#ecd9a2",
  ore: "#b6c0c9",
  desert: "#ebe1c5",
};
// El terreno no cambia en toda la partida: se dibuja una vez.
const Land = memo(function Land({ board }) {
  const shape = (t, k = 1) =>
    t.vertices
      .map((v) => board.vertices[v])
      .map(({ x, y }) => `${t.x + (x - t.x) * k},${t.y + (y - t.y) * k}`)
      .join(" ");
  const layer = (props) => (
    <g fill="none" strokeLinejoin="round" {...props}>
      {board.tiles.map((t) => (
        <polygon key={t.id} points={shape(t)} />
      ))}
    </g>
  );
  return (
    <g pointerEvents="none">
      {layer({ stroke: "#d5edec", strokeOpacity: 0.3, strokeWidth: 44 })}
      {board.ports.map((p, i) => {
        const { x, y, a, b } = harbor(board, p);
        return (
          <path
            key={i}
            d={`M${a.x} ${a.y}L${x} ${y}L${b.x} ${b.y}`}
            fill="none"
            stroke="#8b6a4b"
            strokeWidth="5"
            strokeDasharray="4 1.5"
          />
        );
      })}
      {/* La isla tiene canto: la misma silueta, más oscura y más abajo. */}
      {layer({
        stroke: "#a98b62",
        fill: "#a98b62",
        strokeWidth: 16,
        transform: "translate(0 9)",
      })}
      {layer({ stroke: "#eedfb9", fill: "#eedfb9", strokeWidth: 16 })}
      {board.tiles.map((t) => (
        <g key={t.id}>
          <polygon
            points={shape(t, 0.96)}
            fill={tone(LAND[t.resource], -0.2)}
          />
          <polygon
            points={shape(t, 0.93)}
            fill={LAND[t.resource]}
            transform="translate(0 -1.5)"
          />
          <g
            transform={`translate(${t.x} ${t.y + (t.number ? 14 : 0)}) scale(${t.number ? 0.92 : 1.15})`}
          >
            <ellipse cx="2" cy="16" rx="20" ry="5" fill="#0002" />
            {emblem[t.resource]}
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
            <circle cy="3" r="21" fill="#5f4630" />
            <circle
              r="21"
              fill={p.kind === "any" ? "#f7f4ea" : LAND[p.kind]}
              stroke="#5f4630"
              strokeWidth="2.500"
            />
            {p.kind === "any" ? (
              <path
                d="M0-15v13M-7-9H7M-9-3q0 7 9 8 9-1 9-8"
                fill="none"
                stroke="#41677f"
                strokeWidth="2.800"
                strokeLinecap="round"
              />
            ) : (
              <g transform="translate(0 -5) scale(.6)">{emblem[p.kind]}</g>
            )}
            <rect x="-14" y="7" width="28" height="13" rx="4" fill="#5f4630" />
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
  // De atrás hacia delante, para que las piezas altas tapen a las del fondo.
  const { vertices, edges } = s.board,
    depth = (e) => vertices[e.vertices[0]].y + vertices[e.vertices[1]].y,
    rows = [...vertices].sort((a, b) => a.y - b.y),
    paths = [...edges].sort((a, b) => depth(a) - depth(b));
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
              fill={thief ? "#2b2630" : "transparent"}
              fillOpacity={thief ? 0.32 : undefined}
            />
            {t.number > 0 && (
              <g
                transform={`translate(${t.x} ${t.y - 22})`}
                className={hot ? "ct-hot" : undefined}
              >
                <g className="ct-token">
                  <circle cy="4" r="14.500" fill="#a98b62" />
                  <circle
                    r="14.500"
                    fill={hot ? "#ffe08a" : "#fdf6e3"}
                    stroke={hot ? "#fff" : "#8f6f4a"}
                    strokeWidth={hot ? 3.5 : 1.5}
                  />
                  <text
                    y="3.500"
                    textAnchor="middle"
                    fontSize={[6, 8].includes(t.number) ? 17 : 15}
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
                        cy="8.500"
                        r="1.300"
                        fill={[6, 8].includes(t.number) ? "#c8261b" : "#2a211b"}
                      />
                    ),
                  )}
                </g>
              </g>
            )}
            {thief && (
              <g transform={`translate(${t.x + 25} ${t.y + 2}) scale(.88)`}>
                <title>Ladrón: este terreno no produce</title>
                <g className="ct-drop">
                  <Robber3D />
                </g>
              </g>
            )}
          </g>
        );
      })}
      {paths.map((e) => {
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
            {owner || over ? (
              <g transform={`rotate(${-angle})`}>
                <g className={owner ? "ct-drop" : undefined}>
                  <Road3D color={colorOf(s, owner || me)} angle={angle} />
                </g>
              </g>
            ) : (
              <rect
                className="ct-pulse"
                x="-17"
                y="-5"
                width="34"
                height="10"
                rx="3"
                fill="#fff"
                fillOpacity=".85"
                stroke="#33241a"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
            )}
          </g>
        );
      })}
      {rows.map((v) => {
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
                stroke="#33241a"
                strokeWidth="2"
                strokeDasharray={over ? undefined : "4 3"}
              />
            )}
            {b && (
              <g className="ct-drop">
                <title>
                  {(b.type === "city" ? "Ciudad de " : "Poblado de ") +
                    s.players.find((p) => p.id === b.owner).name}
                </title>
                {b.type === "city" ? (
                  <City3D color={color} />
                ) : (
                  <Settlement3D color={color} />
                )}
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
