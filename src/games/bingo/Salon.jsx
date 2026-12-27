import React from "react";

const INK = "#20140f";
const RINGS = [
  "#e23d2e",
  "#f39a1f",
  "#f2c81e",
  "#5fae3a",
  "#199a8b",
  "#2c7bd0",
  "#5151b8",
  "#c04a96",
  "#8a5a3a",
];
export const ring = (n) => RINGS[Math.min(8, Math.floor(n / 10))];
export function Bola({ n, className = "" }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={"bg-ball " + className}
      role="img"
      aria-label={"Bola " + n}
    >
      <circle
        cx="50"
        cy="50"
        r="47"
        fill={ring(n)}
        stroke={INK}
        strokeWidth="4"
      />
      <circle
        cx="50"
        cy="50"
        r="31"
        fill="#fff"
        stroke={INK}
        strokeWidth="2.500"
      />
      <text
        x="50"
        y="50"
        dy=".36em"
        textAnchor="middle"
        className="bg-figure"
        fontSize={n > 9 ? 39 : 44}
        fill={INK}
      >
        {n}
      </text>
      {/^(6|9|66|68|86|89|90|60)$/.test(n) && (
        <path d="M38 70h24" stroke={INK} strokeWidth="4" />
      )}
      <path
        d="M19 36q8-17 24-22"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        opacity=".75"
      />
    </svg>
  );
}
// Bombo de alambre: da vueltas cada vez que sale una bola.
export function Bombo({ left, turn }) {
  const inside = [
    [40, 98, 12],
    [62, 106, 45],
    [86, 108, 33],
    [109, 102, 71],
    [52, 84, 84],
    [76, 90, 5],
    [99, 85, 58],
    [122, 87, 27],
    [66, 72, 66],
    [89, 70, 19],
  ];
  const shown = left ? Math.max(1, Math.round((left / 90) * inside.length)) : 0;
  return (
    <svg viewBox="0 0 164 160" className="bg-drum" aria-hidden="true">
      <path
        d="M22 154l24-78M142 154l-24-78M12 154h140"
        stroke={INK}
        strokeWidth="11"
        strokeLinecap="round"
      />
      <path
        d="M22 154l24-78M142 154l-24-78M12 154h140"
        stroke="#b5762f"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle
        cx="82"
        cy="70"
        r="58"
        fill="#fff5"
        stroke={INK}
        strokeWidth="8"
      />
      <g key={"b" + turn} className="bg-tumble">
        {inside.slice(0, shown).map(([x, y, n]) => (
          <g key={n}>
            <circle
              cx={x}
              cy={y - 4}
              r="13"
              fill={ring(n)}
              stroke={INK}
              strokeWidth="2.500"
            />
            <circle cx={x} cy={y - 4} r="7" fill="#fff" />
          </g>
        ))}
      </g>
      <g
        key={"w" + turn}
        className="bg-whirl"
        fill="none"
        stroke="#d9a441"
        strokeWidth="3.500"
      >
        <circle cx="82" cy="70" r="58" />
        <ellipse cx="82" cy="70" rx="20" ry="58" />
        <ellipse cx="82" cy="70" rx="42" ry="58" />
        <path d="M24 70h116M32 42h100M32 98h100" />
      </g>
      <circle
        cx="82"
        cy="70"
        r="8"
        fill="#e23d2e"
        stroke={INK}
        strokeWidth="3"
      />
      <path
        d="M140 70h14v-20"
        stroke={INK}
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle
        cx="154"
        cy="46"
        r="7"
        fill="#e23d2e"
        stroke={INK}
        strokeWidth="3"
      />
    </svg>
  );
}
export const MARKS = {
  garbanzo: "Garbanzos",
  rotulador: "Rotulador",
  chapa: "Chapas",
};
export function Marca({ kind, seed = 0 }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className="bg-mark"
      aria-hidden="true"
      style={{ transform: `rotate(${(seed * 67) % 360}deg)` }}
    >
      {kind === "garbanzo" && (
        <>
          <path
            d="M20 7c4 0 5 3 9 5 6 4 6 16-2 20-7 4-19 2-21-7S11 7 20 7z"
            fill="#e0ab57"
            stroke={INK}
            strokeWidth="2"
          />
          <path
            d="M20 9q-3 9 2 14M11 17q3-4 6-5"
            stroke="#8b5a22"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {kind === "rotulador" && (
        <path
          d="M6 9l28 23M33 8L8 33M7 20l27-3"
          stroke="#d3202b"
          strokeWidth="6"
          strokeLinecap="round"
          opacity=".78"
        />
      )}
      {kind === "chapa" && (
        <>
          <path
            d="M20 3l4 3 5-1 2 4 5 2-1 5 3 4-3 4 1 5-5 2-2 4-5-1-4 3-4-3-5 1-2-4-5-2 1-5-3-4 3-4-1-5 5-2 2-4 5 1z"
            fill="#2c7bd0"
            stroke={INK}
            strokeWidth="2"
          />
          <circle
            cx="20"
            cy="20"
            r="9"
            fill="#fff"
            stroke={INK}
            strokeWidth="1.500"
          />
          <path
            d="M15 21l4 4 6-9"
            stroke="#e23d2e"
            strokeWidth="3"
            fill="none"
          />
        </>
      )}
    </svg>
  );
}
export const Fichas = ({ n }) => (
  <span className="bg-coins">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="10.500"
        fill="#f2b51e"
        stroke={INK}
        strokeWidth="2"
      />
      <circle
        cx="12"
        cy="12"
        r="5.500"
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeDasharray="3 2.200"
      />
    </svg>
    {n}
    <span className="bg-sr"> fichas</span>
  </span>
);
// Motes de toda la vida y alguno de la casa.
export const MOTES = {
  1: "el primero de la fila",
  7: "el de la suerte",
  11: "las dos velas",
  13: "que nadie se asuste",
  15: "la niña bonita",
  22: "los dos patitos",
  33: "la edad de Cristo",
  44: "las dos sillitas",
  55: "los guardias civiles",
  69: "sin comentarios",
  77: "las banderas de Italia",
  88: "las dos calabazas",
  90: "el abuelo",
};
