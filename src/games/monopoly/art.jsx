// Recortables propios: fichas, emblemas de ciudad, dados, billetes y edificios.
import React from "react";
import { GROUPS } from "./board.js";

const INK = "#14202b";
export const TOKEN_NAMES = {
  botijo: "Botijo",
  sardina: "Sardina",
  paloma: "Paloma",
  pimiento: "Pimiento",
  sifon: "Sifón",
  gato: "Gato",
  paraguas: "Paraguas",
  guitarra: "Guitarra",
};
export const TOKEN_COLORS = {
  botijo: "#e2603a",
  sardina: "#3f8fd6",
  paloma: "#c9b6e4",
  pimiento: "#35a35a",
  sifon: "#2ec4c6",
  gato: "#ffb51f",
  paraguas: "#f277a8",
  guitarra: "#b98a5a",
};
const SHAPES = {
  botijo: (
    <>
      <path d="M17 15q7-9 14 0" fill="none" strokeWidth="3.5" />
      <path d="M10 14l7 5M38 12l-7 7" strokeWidth="5" />
      <path d="M24 16c10 0 15 7 15 13 0 7-6 11-15 11S9 36 9 29c0-6 5-13 15-13z" />
      <path d="M12 27h24" stroke="#fff" strokeWidth="2.4" />
    </>
  ),
  sardina: (
    <>
      <path d="M4 24c7-10 22-12 31-2l9-8v20l-9-8C26 36 11 34 4 24z" />
      <circle cx="13" cy="22" r="1.8" fill={INK} />
      <path d="M20 18q4 6 0 12M27 18q4 6 0 12" fill="none" />
    </>
  ),
  paloma: (
    <>
      <path d="M10 14c4-6 13-5 14 3 9 0 14 4 20 2-2 11-10 18-20 18-9 0-13-6-12-14l-7-3z" />
      <path d="M22 24q9 0 14-1-5 9-14 6z" fill="#fff" />
      <circle cx="16" cy="15" r="1.7" fill={INK} />
      <path d="M22 37v6M28 37v6" />
    </>
  ),
  pimiento: (
    <>
      <path d="M24 13c3-3 13-3 14 5 1 9-8 24-15 24S9 28 10 19c1-8 10-9 14-6z" />
      <path d="M24 14c0-5 2-8 6-9" fill="none" strokeWidth="4" />
      <path d="M16 20q-1 7 4 13" fill="none" stroke="#fff" strokeWidth="2.6" />
    </>
  ),
  sifon: (
    <>
      <path d="M19 12h11l1 5c5 3 6 7 6 11v14H12V28c0-4 1-8 6-11z" />
      <path d="M18 12V6h12l8 5v4l-8-3z" fill="#fff" />
      <path d="M13 29h23" stroke="#fff" strokeWidth="3" />
    </>
  ),
  gato: (
    <>
      <path d="M12 42c-2-9 1-14 4-17-5-5-4-12-3-19l7 5h7l7-5c1 8 1 14-4 19 5 4 7 10 5 17z" />
      <path d="M35 40c8 0 9-7 6-12" fill="none" strokeWidth="4" />
      <path d="M18 17v2M28 17v2M21 22h4" fill="none" strokeWidth="2.6" />
    </>
  ),
  paraguas: (
    <>
      <path d="M24 24v14q0 5 5 5t5-5" fill="none" strokeWidth="3.4" />
      <path d="M4 25C5 12 14 6 24 6s19 6 20 19q-5-5-10 0-5-5-10 0-5-5-10 0-5-5-10 0z" />
      <path d="M24 6q-9 8-10 19M24 6q9 8 10 19" fill="none" />
    </>
  ),
  guitarra: (
    <>
      <path d="M27 21L40 6l4 4-14 14" />
      <path d="M13 23c4-6 9-4 12-5l6 6c-1 3 1 8-5 12 0 6-6 9-12 7S5 34 7 30s3-4 6-7z" />
      <circle cx="21" cy="29" r="3.6" fill={INK} />
    </>
  ),
};
// Ficha dentro de un SVG mayor: centrada en 0,0.
export function TokenShape({ token, size = 48 }) {
  return (
    <g transform={`scale(${size / 48}) translate(-24 -24)`}>
      <g
        stroke="#fff"
        fill="#fff"
        strokeWidth="9"
        strokeLinejoin="round"
        strokeLinecap="round"
        className="mp-halo"
      >
        {SHAPES[token]}
      </g>
      <g
        stroke={INK}
        fill={TOKEN_COLORS[token]}
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {SHAPES[token]}
      </g>
    </g>
  );
}
export function Token({ token, size = 40, className = "" }) {
  return (
    <svg
      className={"mp-token " + className}
      width={size}
      height={size}
      viewBox="-29 -29 58 58"
      aria-hidden="true"
    >
      <TokenShape token={token} />
    </svg>
  );
}
// Emblemas de 24×24, para no depender del color.
export const EMBLEMS = {
  albacete:
    "M10 22l1-10h3l1 10zM12 11L4 5l2-2 7 7 7-7 2 2-8 7 7 7-2 2-7-8-6 7-2-2z",
  gijon:
    "M1 9q3-5 6 0t6 0 6 0 4-1v4q-3 4-5 0t-6 0-6 0-5 0zM1 17q3-5 6 0t6 0 6 0 4-1v4q-3 4-5 0t-6 0-6 0-5 0z",
  zaragoza: "M4 22V10l2-6 2 6v3q4-5 8 0v-3l2-6 2 6v12h-5v-4q-3-4-6 0v4z",
  cadiz: "M3 16h18l-3 6H6zM11 2h2v13h-2zM14 4q7 4 6 10h-6zM10 6v8H4q1-5 6-8z",
  valencia: "M12 7a8 8 0 1 0 .1 0zM12 7q0-5 6-5 0 5-6 5z",
  sevilla: "M12 21L1 9Q12-3 23 9zM12 21l-1-14h2z",
  bilbao:
    "M1 19h22v3H1zM2 19Q3 5 12 5t10 14h-3Q18 8 12 8T5 19zM8 9h2v10H8zM14 9h2v10h-2z",
  donosti: "M12 22L2 13Q0 7 5 6q1-4 7-4t7 4q5 1 3 7z",
};
export function Emblem({ group, size = 24, color = "#fff" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={EMBLEMS[group]} fill={color} />
    </svg>
  );
}
// Toldo a rayas con remate de ondas. `side`: hacia dónde caen las ondas.
export function awningPath(w, h, waves) {
  const step = w / waves;
  let d = `M0 0H${w}V${h - 6}`;
  for (let i = 0; i < waves; i++) d += `a${step / 2} 7 0 0 1 ${-step} 0`;
  return d + "Z";
}
export function Awning({ w, h, waves = 6, color, uid }) {
  const step = w / waves;
  return (
    <>
      <clipPath id={uid}>
        <path d={awningPath(w, h, waves)} />
      </clipPath>
      <g clipPath={`url(#${uid})`}>
        <rect width={w} height={h + 4} fill={color} />
        {Array.from({ length: Math.floor(waves / 2) }, (_, i) => (
          <rect
            key={i}
            x={(i * 2 + 1) * step}
            width={step}
            height={h + 4}
            fill="#fff"
            opacity=".28"
          />
        ))}
      </g>
      <path
        d={awningPath(w, h, waves)}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </>
  );
}
export function House({ hotel, size = 20 }) {
  return hotel ? (
    <g
      transform={`scale(${size / 20})`}
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M2 20V2h9v4h8v14z" fill="#ff5a4a" />
      <path
        d="M5 6h3M5 10h3M5 14h3M14 10h2M14 14h2"
        stroke="#fff"
        strokeWidth="2.4"
      />
    </g>
  ) : (
    <g
      transform={`scale(${size / 20})`}
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M3 20V10l7-7 7 7v10z" fill="#fff" />
      <path d="M1 11l9-9 9 9z" fill="#3ecf7a" />
      <path d="M8 20v-5h4v5z" fill={INK} stroke="none" />
    </g>
  );
}
export function Houses({ level, size = 22 }) {
  if (!level) return null;
  const n = level === 5 ? 1 : level;
  return (
    <svg
      className="mp-houses"
      width={n * size * 1.1}
      height={size}
      viewBox={`-1 -1 ${n * 23} 23`}
      role="img"
      aria-label={level === 5 ? "Hotel" : `${n} ${n > 1 ? "casas" : "casa"}`}
    >
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`translate(${i * 22} 0)`}>
          <House hotel={level === 5} />
        </g>
      ))}
    </svg>
  );
}
const PIPS = {
  1: [[25, 25]],
  2: [
    [14, 14],
    [36, 36],
  ],
  3: [
    [13, 13],
    [25, 25],
    [37, 37],
  ],
  4: [
    [14, 14],
    [36, 14],
    [14, 36],
    [36, 36],
  ],
  5: [
    [14, 14],
    [36, 14],
    [25, 25],
    [14, 36],
    [36, 36],
  ],
  6: [
    [14, 12],
    [36, 12],
    [14, 25],
    [36, 25],
    [14, 38],
    [36, 38],
  ],
};
export function Die({ value, tint = "#fff" }) {
  return (
    <svg className="mp-die" viewBox="0 0 58 60" aria-hidden="true">
      <path d="M7 8l45-3 4 47-46 5z" fill={INK} />
      <path
        d="M3 4l46-2 3 46-46 4z"
        fill={tint}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <g transform="translate(2.5 2)">
        {PIPS[value].map(([x, y]) => (
          <circle key={x + "-" + y} cx={x} cy={y} r="4.7" fill={INK} />
        ))}
      </g>
    </svg>
  );
}
const NOTE_COLORS = {
  500: "#c78bff",
  100: "#ffc93c",
  50: "#ff8f6b",
  20: "#5cc8ff",
  10: "#8fdc7a",
  5: "#ffb0cf",
  1: "#e6e9ee",
};
export const NOTES = [500, 100, 50, 20, 10, 5, 1];
export function Note({ value }) {
  return (
    <svg className="mp-note" viewBox="0 0 76 42" aria-hidden="true">
      <path
        d="M2 3l72-1 0 37-72 1z"
        fill={NOTE_COLORS[value]}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M46 36V20l5-6 5 6v-9h9v25z" fill="#fff" opacity=".6" />
      <text x="8" y="28" fontSize="20" className="mp-note-n">
        {value}
      </text>
    </svg>
  );
}
export function Icon({ name }) {
  const d = {
    trato: "M3 8h13l-4-5 9 7-9 7 4-5H3zM21 17H9l3 4-9-6 9-5-3 4h12z",
    ayuda: "M8 8q0-5 5-5t5 5q0 3-4 5v3h-3v-4q4-2 4-4t-2-2-2 2zM11 18h3v3h-3z",
    historia: "M4 3h16v4H4zM4 10h16v4H4zM4 17h10v4H4z",
    lupa: "M10 2a8 8 0 1 0 5 14l5 6 2-2-6-5A8 8 0 0 0 10 2zm0 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
    cerrar: "M5 3l7 6 7-6 2 2-6 7 6 7-2 2-7-6-7 6-2-2 6-7-6-7z",
    cartera: "M2 6l17-3v3h3v15H2zm13 6v4h7v-4z",
  }[name];
  return (
    <svg className="mp-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
export const colorOf = (q) =>
  GROUPS[q.group]?.color || (q.kind === "station" ? "#3b4654" : "#7d8b99");
