// Caballitos de madera pintada, vasos y toldo de la caseta.
import React from "react";
import { Pip } from "../shared/Espanola.jsx";

const INK = "#2a1714";
export const HORSES = {
  oros: {
    name: "Calderilla",
    coat: "#f6bd2e",
    cloth: "#c22a30",
    mane: "#fff5dc",
  },
  copas: { name: "Vermú", coat: "#d8413a", cloth: "#fff1cf", mane: "#5a1418" },
  espadas: {
    name: "Navaja",
    coat: "#4d95d6",
    cloth: "#fff1cf",
    mane: "#16375f",
  },
  bastos: {
    name: "Garrotín",
    coat: "#4fa65a",
    cloth: "#f6bd2e",
    mane: "#174a26",
  },
};
export function Caballo({ suit, className = "" }) {
  const h = HORSES[suit];
  return (
    <svg
      viewBox="-4 -6 128 106"
      className={className}
      aria-hidden="true"
      stroke={INK}
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M55 62h7v38h-7z" fill="#e9c27a" />
      <path d="M55 72l7-5M55 82l7-5M55 92l7-5" stroke="#c22a30" />
      <path d="M26 44q-16-6-23 7-2 8-7 11 15 5 20-7 3-6 10-4z" fill={h.mane} />
      <path d="M36 58L25 74l-12 3 1 8 17 0 18-20z" fill={h.coat} />
      <path d="M13 77l1 8 7 0 0-9z" fill={INK} />
      <path d="M82 58l12 13-7 10 7 5 12-15-13-18z" fill={h.coat} />
      <path d="M87 81l7 5 5-6-8-5z" fill={INK} />
      <path
        d="M23 47q3-13 26-10 16 2 28-3 6-13 14-23l2-13 9 9 16 19-4 10-13-2-9 5q-2 15-9 23-7 9-27 7-21 3-29-2-8-6-4-20z"
        fill={h.coat}
      />
      <path d="M30 60l-13 9-13-2-3 8 20 5 21-14z" fill={h.coat} />
      <path d="M4 67l-3 8 8 2 2-9z" fill={INK} />
      <path d="M78 60q14 3 25-6l9 5 4-7-13-7q-13 8-26 7z" fill={h.coat} />
      <path d="M103 54l9 5 4-7-7-4z" fill={INK} />
      <path
        d="M94 0q-13 4-17 17-4 8-7 18 10 0 14-9 5-11 14-15z"
        fill={h.mane}
      />
      <circle cx="101" cy="16" r="2.2" fill={INK} />
      <path d="M113 25l-3 1M104 33l5-15-9-10" fill="none" strokeWidth="2" />
      <path d="M41 36q12 3 25 0l2 25q-15 5-29 0z" fill={h.cloth} />
      <Pip suit={suit} x={53.5} y={51} size={21} />
      <path d="M46 37q-3-15 11-22l11 6-8 17z" fill={h.coat} />
      <path d="M52 17l13 5-1 7-14-5z" fill={h.cloth} />
      <path d="M61 21l19 5 5-3 2 5-6 4-21-3z" fill={h.coat} />
      <circle cx="67" cy="9" r="8" fill="#f3c79c" />
      <path d="M58 8q1-12 11-10 7 1 7 9l7 2-1 3z" fill={h.cloth} />
      <circle cx="71" cy="11" r="1.2" fill={INK} strokeWidth="1" />
    </svg>
  );
}
export function Vaso({ className = "", full = true }) {
  return (
    <svg viewBox="0 0 28 34" className={className} aria-hidden="true">
      <path
        d="M3 3h22l-3 28H6z"
        fill={full ? "#fffaf0" : "none"}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {full && <path d="M5 12h18l-2 17H7z" fill="#f6a92e" />}
      {full && <path d="M4.5 12h19" stroke="#fff" strokeWidth="3" />}
    </svg>
  );
}
export function Ficha({ className = "" }) {
  return (
    <svg viewBox="0 0 34 34" className={className} aria-hidden="true">
      <circle
        cx="17"
        cy="17"
        r="15"
        fill="#c22a30"
        stroke={INK}
        strokeWidth="2.4"
      />
      <circle
        cx="17"
        cy="17"
        r="11"
        fill="none"
        stroke="#fff1cf"
        strokeWidth="4"
        strokeDasharray="5 4"
      />
    </svg>
  );
}
