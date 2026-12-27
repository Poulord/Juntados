import React from "react";

export const VALUES = [5000, 1000, 500, 100, 25, 5, 1];
const PAINT = {
  1: ["#f4efe2", "#7d8791", "#1a1614"],
  5: ["#cf2636", "#fff", "#fff"],
  25: ["#1f8a4c", "#fff", "#fff"],
  100: ["#22201f", "#f0c14b", "#fff"],
  500: ["#1f5fbf", "#fff", "#fff"],
  1000: ["#f0b429", "#1a1614", "#1a1614"],
  5000: ["#e8662a", "#1a1614", "#1a1614"],
};
export const money = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ".");
// Ficha vista desde arriba, con su valor.
export function Ficha({ value }) {
  const [base, edge, ink] = PAINT[value];
  return (
    <svg viewBox="0 0 60 60" className="pk-chip" aria-hidden="true">
      <circle
        cx="30"
        cy="30"
        r="28"
        fill={base}
        stroke="#0008"
        strokeWidth="2"
      />
      <circle
        cx="30"
        cy="30"
        r="24"
        fill="none"
        stroke={edge}
        strokeWidth="7"
        strokeDasharray="12.570 12.560"
      />
      <circle
        cx="30"
        cy="30"
        r="18"
        fill={base}
        stroke={edge}
        strokeWidth="1.500"
      />
      <text
        x="30"
        y="30"
        dy=".36em"
        textAnchor="middle"
        fontFamily="Rubik, Arial, sans-serif"
        fontWeight="800"
        fontSize={value > 999 ? 14 : value > 99 ? 16 : 19}
        fill={ink}
      >
        {value > 999 ? value / 1000 + "K" : value}
      </text>
    </svg>
  );
}
// Montones de canto: la cantidad se ve antes de leerla.
// Con `spread` se cambia parte en fichas menores, como quien tiene su montón delante.
export function Pila({ amount, columns = 3, spread }) {
  const stacks = [];
  let rest = amount;
  for (const value of VALUES) {
    let n = Math.floor(rest / value);
    if (spread && n && value > 5 && stacks.length < columns - 1) n--;
    rest -= n * value;
    if (n && stacks.length < columns) stacks.push([value, Math.min(n, 7)]);
  }
  const tall = Math.max(1, ...stacks.map(([, n]) => n)),
    h = 18 + tall * 6;
  return (
    <svg
      viewBox={`0 0 ${stacks.length * 34 || 34} ${h}`}
      style={{ width: stacks.length * 25 || 25 }}
      className="pk-pile"
      aria-hidden="true"
    >
      {stacks.map(([value, n], c) => {
        const [base, edge] = PAINT[value];
        return Array.from({ length: n }, (_, i) => {
          const y = h - 11 - i * 6,
            x = c * 34 + 17;
          return (
            <g key={value + "-" + i}>
              <path
                d={`M${x - 15} ${y - 5}v5a15 8 0 0 0 30 0v-5z`}
                fill={base}
                stroke="#0009"
                strokeWidth="1"
              />
              <path
                d={`M${x - 9} ${y + 1}v5.500M${x} ${y + 3}v5M${x + 9} ${y + 1}v5.500`}
                stroke={edge}
                strokeWidth="4"
              />
              <ellipse
                cx={x}
                cy={y - 5}
                rx="15"
                ry="8"
                fill={base}
                stroke="#0009"
                strokeWidth="1"
              />
              <ellipse
                cx={x}
                cy={y - 5}
                rx="10"
                ry="5"
                fill="none"
                stroke={edge}
                strokeWidth="1.500"
              />
            </g>
          );
        });
      })}
    </svg>
  );
}
const LOOKS = [
  ["#e8b68c", "visor", "#1f8a4c"],
  ["#8d5a3b", "cowboy", "#d9a441"],
  ["#f3cba5", "hood", "#5a6b7b"],
  ["#c98a5e", "beret", "#cf2636"],
  ["#f0c29b", "top", "#26211f"],
  ["#a56b45", "cap", "#1f5fbf"],
  ["#eebd92", "curls", "#8a3b1c"],
  ["#d9a177", "fedora", "#7b5a3a"],
];
const HATS = {
  visor: "M14 27q16-13 32 0l8 5q-24-6-48 0z",
  cowboy: "M2 25q12 5 17 1 1-19 11-13 10-6 11 13 5 4 17-1-6 12-28 12T2 25z",
  beret: "M12 27Q6 12 28 9q24-2 22 13l-4 5q-17-6-34 0zM29 4h4v6h-4z",
  top: "M17 24V3h26v21l10 3v5H7v-5z",
  cap: "M14 28q0-19 16-19t16 19l11 5q-14 3-27-3-8-3-16-2z",
  curls:
    "M12 36q-7-8 0-14 0-10 9-10 8-8 17-1 11-1 11 10 7 6 0 14-4-10-10-9-9-5-17 0-7 0-10 10z",
  fedora: "M18 24q1-17 12-13 11-4 12 13l13 4q-25 9-50 0z",
};
// Cara de póker: gafas y ni un gesto.
export function Jugador({ i }) {
  const [skin, hat, tint] = LOOKS[i % LOOKS.length];
  return (
    <svg viewBox="0 0 60 60" className="pk-face" aria-hidden="true">
      <g stroke="#1a1614" strokeWidth="2.400" strokeLinejoin="round">
        {hat === "hood" && <path d="M6 60q-2-54 24-54t24 54z" fill={tint} />}
        <path d="M14 34q0-17 16-17t16 17q0 21-16 21T14 34z" fill={skin} />
        {HATS[hat] && <path d={HATS[hat]} fill={tint} />}
        <path
          d="M15 34h30v4q-1 6-7 6-5 0-6-6h-4q-1 6-6 6-6 0-7-6z"
          fill="#1a1614"
        />
      </g>
      <path d="M19 37l4-1M36 37l4-1" stroke="#fff" strokeWidth="1.800" />
      <path d="M25 49h10" stroke="#1a1614" strokeWidth="2.400" />
    </svg>
  );
}
