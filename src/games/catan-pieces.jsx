import React from "react";

/* Piezas de Catan con volumen. Se dibujan proyectando prismas: la luz llega
   desde la izquierda, así que la tapa es clara y la cara derecha, oscura. */
export function tone(hex, k) {
  const to = k > 0 ? 255 : 0;
  return (
    "#" +
    [1, 3, 5]
      .map((i) => {
        const n = parseInt(hex.slice(i, i + 2), 16);
        return Math.round(n + (to - n) * Math.abs(k))
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}
// x hacia la derecha y al frente, y hacia la izquierda y al frente, z arriba.
const iso = ([x, y, z]) =>
  `${((x - y) * 0.87).toFixed(1)} ${((x + y) * 0.45 - z).toFixed(1)}`;
const Face = ({ p, fill }) => (
  <path d={`M${p.map(iso).join("L")}Z`} fill={fill} />
);
const INK = "#33241a";

function House({ color, x = 0, y = 0, w, d, h, roof }) {
  const x1 = x - w / 2,
    x2 = x + w / 2,
    y1 = y - d / 2,
    y2 = y + d / 2,
    top = h + roof;
  // Tejado a dos aguas con la cumbrera a lo largo de x.
  return (
    <>
      <Face
        fill={tone(color, -0.12)}
        p={[
          [x1, y2, 0],
          [x2, y2, 0],
          [x2, y2, h],
          [x1, y2, h],
        ]}
      />
      <Face
        fill={tone(color, -0.42)}
        p={[
          [x2, y2, 0],
          [x2, y1, 0],
          [x2, y1, h],
          [x2, y, top],
          [x2, y2, h],
        ]}
      />
      <Face
        fill={tone(color, 0.1)}
        p={[
          [x1, y1, h],
          [x2, y1, h],
          [x2, y, top],
          [x1, y, top],
        ]}
      />
      <Face
        fill={tone(color, 0.32)}
        p={[
          [x1, y2, h],
          [x2, y2, h],
          [x2, y, top],
          [x1, y, top],
        ]}
      />
    </>
  );
}
function Tower({ color, x, y, w, h, roof }) {
  const a = w / 2,
    peak = [x, y, h + roof],
    c = (i, j, z) => [x + i * a, y + j * a, z];
  return (
    <>
      <Face
        fill={tone(color, -0.12)}
        p={[c(-1, 1, 0), c(1, 1, 0), c(1, 1, h), c(-1, 1, h)]}
      />
      <Face
        fill={tone(color, -0.42)}
        p={[c(1, 1, 0), c(1, -1, 0), c(1, -1, h), c(1, 1, h)]}
      />
      <Face
        fill={tone(color, 0.32)}
        p={[c(-1.15, 1.15, h), c(1.15, 1.15, h), peak]}
      />
      <Face
        fill={tone(color, -0.18)}
        p={[c(1.15, 1.15, h), c(1.15, -1.15, h), peak]}
      />
    </>
  );
}
const solid = { stroke: INK, strokeWidth: 1.3, strokeLinejoin: "round" };
export function Settlement3D({ color }) {
  return (
    <g {...solid}>
      <ellipse cx="3" cy="3" rx="16" ry="7" fill="#0003" stroke="none" />
      <House color={color} w={17} d={14} h={8} roof={9} />
      <path
        d="M-7.500 3.200v-6l3.500 1.800v6z"
        fill={tone(color, -0.6)}
        stroke="none"
      />
    </g>
  );
}
export function City3D({ color }) {
  return (
    <g {...solid}>
      <ellipse cx="3" cy="5" rx="23" ry="9" fill="#0003" stroke="none" />
      <Tower color={color} x={-12} y={3} w={12} h={19} roof={11} />
      <House color={color} x={5} y={0} w={20} d={14} h={9} roof={8} />
      <path
        d="M-20-2.200v-5l3 1.500v5zM0 6.300V0l3.500 1.800v6.300z"
        fill={tone(color, -0.6)}
        stroke="none"
      />
    </g>
  );
}
// Listón apoyado sobre el camino. Recibe el ángulo del tramo en la pantalla.
export function Road3D({ color, angle, length = 32 }) {
  const t = (angle * Math.PI) / 180,
    u = [Math.cos(t), Math.sin(t)],
    n = [-u[1], u[0]],
    w = 4,
    h = 5,
    base = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([i, j]) => [
      (u[0] * i * length) / 2 + n[0] * j * w,
      (u[1] * i * length) / 2 + n[1] * j * w,
    ]),
    path = (list) =>
      `M${list.map((q) => q.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;
  return (
    <g {...solid}>
      <path
        d={path(base.map(([x, y]) => [x + 2.5, y + 2.5]))}
        fill="#0003"
        stroke="none"
      />
      {base.map((a, i) => {
        const b = base[(i + 1) % 4];
        // Solo se ven los costados que miran hacia abajo.
        if (a[0] - b[0] <= 0.5) return null;
        return (
          <path
            key={i}
            d={path([a, b, [b[0], b[1] - h], [a[0], a[1] - h]])}
            fill={tone(color, -0.42)}
          />
        );
      })}
      <path
        d={path(base.map(([x, y]) => [x, y - h]))}
        fill={tone(color, 0.18)}
      />
    </g>
  );
}
export function Robber3D() {
  return (
    <g>
      <defs>
        <linearGradient id="ct-robber" x1="0" x2="1">
          <stop offset="0" stopColor="#55515c" />
          <stop offset=".35" stopColor="#8b8794" />
          <stop offset=".6" stopColor="#3f3b46" />
          <stop offset="1" stopColor="#1d1b21" />
        </linearGradient>
        <radialGradient id="ct-robber-head" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#a5a1ae" />
          <stop offset=".45" stopColor="#56525d" />
          <stop offset="1" stopColor="#1d1b21" />
        </radialGradient>
      </defs>
      <ellipse cx="4" cy="15" rx="17" ry="6" fill="#0004" />
      <g stroke="#17151a" strokeWidth="1.300">
        <path d="M-13 10v4q0 5 13 5t13-5v-4z" fill="url(#ct-robber)" />
        <ellipse cy="10" rx="13" ry="5" fill="#6d6976" />
        <path
          d="M-9 10q-2-12 4-21h10q6 9 4 21-9 4-18 0z"
          fill="url(#ct-robber)"
        />
        <ellipse cy="-10" rx="7.500" ry="2.800" fill="#6d6976" />
        <circle cy="-18" r="8.500" fill="url(#ct-robber-head)" />
      </g>
    </g>
  );
}

/* Un objeto por materia: es la referencia de cada terreno y de cada puerto. */
const outline = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: "round" };
export const emblem = {
  wood: (
    <g {...outline}>
      <path fill="#7b5535" d="M-4 9h8v9q-4 2-8 0z" />
      <path fill="#3f7350" d="M-17 10L0-9 17 10Q0 17-17 10z" />
      <path fill="#548a62" d="M-13-1L0-17 13-1Q0 5-13-1z" />
      <path fill="#6ea277" d="M-9-11L0-24 9-11Q0-6-9-11z" />
      <path
        fill="#0002"
        stroke="none"
        d="M0-24L9-11 5-9 13-1 6 1.500 17 10 5 13.500z"
      />
    </g>
  ),
  brick: (
    <g {...outline}>
      {[
        [-10, 9],
        [10, 9],
        [0, -4],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path fill="#c9775a" d="M-11-3v8L5 9V1z" />
          <path fill="#8f4a35" d="M5 1v8l6-5v-8z" />
          <path fill="#e3a285" d="M-11-3l6-5L11-4 5 1z" />
        </g>
      ))}
    </g>
  ),
  sheep: (
    <g {...outline}>
      <path
        stroke="#4a4038"
        strokeWidth="3.500"
        d="M-8 8v8M-2 9v8M6 9v8M11 7v8"
      />
      <path
        fill="#fbf7ea"
        d="M-15 6q-6-4-2-9-2-7 6-8 4-6 10-3 7-4 11 2 7 1 5 8 3 6-3 9-4 5-10 3-7 4-11 0-4 1-6-2z"
      />
      <path
        fill="#0001"
        stroke="none"
        d="M-15 6q12 3 28-10 5 5-1 9-4 5-10 3-7 4-11 0-4 1-6-2z"
      />
      <path fill="#5c5047" d="M10-9q7-3 11 3 1 7-3 9-6 0-8-6z" />
      <path fill="#5c5047" d="M10-8l-5-1 4 5z" />
      <circle cx="17" cy="-4" r="1.200" fill="#fff" stroke="none" />
    </g>
  ),
  wheat: (
    <g {...outline}>
      <path
        fill="none"
        stroke="#a9803a"
        strokeWidth="2.200"
        d="M0 17V-8M-3 17Q-3 2-11-5M3 17Q3 2 11-5"
      />
      {[
        [0, -12, 0],
        [-12, -9, -28],
        [12, -9, 28],
      ].map(([x, y, a]) => (
        <g
          key={x}
          transform={`translate(${x} ${y}) rotate(${a})`}
          fill="#e9c866"
        >
          <path d="M0-12q4 4 0 9-4-5 0-9z" />
          <path d="M-1-3q-7-1-6-7 6 0 6 7zM1-3q7-1 6-7-6 0-6 7z" />
          <path
            fill="#d3aa48"
            d="M-1 4q-7-1-6-7 6 0 6 7zM1 4q7-1 6-7-6 0-6 7z"
          />
        </g>
      ))}
      <path fill="#b4583f" d="M-6 7q6 3 12 0v4q-6 3-12 0z" />
    </g>
  ),
  ore: (
    <g {...outline}>
      <path fill="#8f9aa6" d="M-20 14L-6-19 4-4 9-11 21 13Q0 19-20 14z" />
      <path
        fill="#6a7683"
        stroke="none"
        d="M-6-19L4-4 0 16-3 4zM9-11l12 24-9 2z"
      />
      <path fill="#fbfbf8" d="M-6-19l-6 14 4-2 3 4 3-4 4 1z" />
      <path fill="#b9c4ce" d="M-14 15l5-8 8 1 2 8q-8 2-15-1z" />
      <path fill="#8f9aa6" stroke="none" d="M-1 8l2 8-6 .5z" />
    </g>
  ),
  desert: (
    <g {...outline}>
      <path fill="#d9bd84" d="M-21 15Q-6 4 7 12t15 3Q0 21-21 15z" />
      <path
        fill="#6f9a70"
        d="M-4 13v-28q0-6 4-6t4 6v13h4v-7q0-4 3-4t3 4v9q0 4-4 4H4v9q-4 2-8 0z"
      />
      <path fill="#6f9a70" d="M-4 4h-5q-4 0-4-4v-6q0-3 3-3t3 3v4h3z" />
      <path stroke="#4f7551" strokeWidth="1.400" fill="none" d="M0-16v26" />
    </g>
  ),
};
